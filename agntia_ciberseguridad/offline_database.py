"""Read-only cache attestation. Download/update is a separate administrator process."""
from datetime import datetime,timezone,timedelta
import hashlib
from pathlib import Path
import re
from .adapters.common import InvalidReport
from .util import digest

def validate_metadata(meta,instant):
    if (not isinstance(meta,dict) or set(meta)-{'sha256','fetched_at','max_age_hours','ecosystems','source','fixture'}
            or not isinstance(meta.get('sha256'),str) or not re.fullmatch('[a-f0-9]{64}',meta['sha256'])):raise InvalidReport('Invalid cache attestation')
    try:when=datetime.fromisoformat(meta.get('fetched_at'))
    except (TypeError,ValueError):raise InvalidReport('Invalid DB timestamp') from None
    hours=meta.get('max_age_hours',24)
    if when.tzinfo is None or type(hours) is not int or not 1<=hours<=168 or when>instant+timedelta(minutes=5):raise InvalidReport('Invalid DB age')
    ecosystems=meta.get('ecosystems',[])
    if not isinstance(ecosystems,list) or not ecosystems or len(ecosystems)>32 or any(not isinstance(e,str) or e not in {'PyPI','npm','Go','Maven','crates.io','NuGet','RubyGems'} for e in ecosystems) or len(set(ecosystems))!=len(ecosystems):raise InvalidReport('Invalid ecosystems')
    return {**meta,'stale':instant-when>timedelta(hours=hours)}

def verify_cache(path,meta,instant):
    validated=validate_metadata(meta,instant)
    root=Path(path)
    if root.is_symlink() or not root.is_dir():raise InvalidReport('Invalid cache directory')
    inventories=[]
    for ecosystem in validated['ecosystems']:
        file=root/'osv-scalibr'/ecosystem/'all.zip'
        if any(p.is_symlink() for p in (root/'osv-scalibr',file.parent,file)) or not file.is_file():raise InvalidReport('Missing offline database')
        if file.stat().st_size>100_000_000:raise InvalidReport('Offline database too large')
        with file.open('rb') as stream:content=stream.read(100_000_001)
        if len(content)>100_000_000:raise InvalidReport('Offline database too large')
        inventories.append({'ecosystem':ecosystem,'sha256':hashlib.sha256(content).hexdigest()})
    if digest(inventories)!=validated['sha256']:raise InvalidReport('Cache hash mismatch')
    return validated
