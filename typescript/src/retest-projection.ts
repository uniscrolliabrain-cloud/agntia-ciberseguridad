import {object,str} from './contracts.js';
import {projectRemediation} from './remediation-projection.js';

export function projectRetest(value:unknown,expectedTenant:string,expectedRecord:string){
 const p=projectRemediation(value,expectedTenant,expectedRecord);
 const f=object(object(value).fields);
 const finished=p.state==='retest_passed_fixture'||p.state==='retest_failed';
 if(!finished)return {...p,retest_status:'not_confirmed',source_finding_changed:false as const};
 const r=object(f.retest);
 if(!p.candidate_hash||r.candidate_id!==p.id||r.candidate_hash!==p.candidate_hash||
 r.source_snapshot_id!==p.snapshot_id||f.source_finding_changed!==false||f.verified_fixed!==false)throw Error('contract');
 const status=str(r.status,/^[a-z_]{1,64}$/);
 if((status==='no_findings')!==(p.state==='retest_passed_fixture'))throw Error('contract');
 return {...p,retest_status:status,source_finding_changed:false as const};
}
