from datetime import datetime, timezone, timedelta
import unittest
from agntia_ciberseguridad.adapters.common import InvalidReport
from agntia_ciberseguridad.findings.normalize import normalize
from agntia_ciberseguridad.sbom import build, diff
from agntia_ciberseguridad.risk import effective

class DataIntegrityTests(unittest.TestCase):
    def test_sbom_duplicate_ref_rejected(self):
        item={'id':'a'*64,'purl':'pkg:pypi/demo@1','name':'demo','version':'1','ecosystem':'PyPI'}
        with self.assertRaisesRegex(ValueError,'Duplicate SBOM'):
            build([item,{**item,'id':'b'*64}],'a'*32)

    def test_sbom_duplicate_identity_rejected_in_both_inputs(self):
        item={'id':'a','name':'demo'}
        for old,new in (([item,item],[]),([],[item,item])):
            with self.assertRaisesRegex(ValueError,'Duplicate component'):
                diff(old,new)
        self.assertEqual(diff([item],[])['not_observed'],[item])

    def test_normalization_rejects_conflicting_duplicates_in_either_order(self):
        job={'id':'a'*32,'tenant_id':'tenantA','asset_id':'b'*32,'snapshot_id':'c'*32,'tool':'gitleaks','policy_hash':'d'*64}
        item={'rule_id':'rule-test','path':'file.py','start_line':1,'severity':'low'}
        base={'tool':'gitleaks','tool_version':'8.30.1','policy_hash':job['policy_hash']}
        high={**item,'severity':'high'}
        self.assertEqual(len(normalize(job,{**base,'findings':[item,item]})),1)
        for findings in ([item,high],[high,item]):
            with self.assertRaisesRegex(InvalidReport,'Conflicting duplicate'):
                normalize(job,{**base,'findings':findings})
        foreign={**job,'tenant_id':'tenantB'}
        self.assertNotEqual(normalize(job,{**base,'findings':[item]})[0]['finding_id'],
                            normalize(foreign,{**base,'findings':[item]})[0]['finding_id'])

    def test_risk_replay_and_unknown_preserved(self):
        instant=datetime(2026,12,10,tzinfo=timezone.utc)
        record={'state':'accepted_risk','severity':'unknown','exception':{'expires_at':instant.isoformat()},
                'context':{'exposure':'public','sensitivity':'sensitive'}}
        one=effective(record,instant)
        self.assertEqual(one,effective(record,instant))
        self.assertEqual(one['state'],'suspected')
        self.assertIsNone(one['risk']['score'])
        self.assertEqual(one['risk']['priority'],'needs_context')
        self.assertEqual(one['risk']['exploitation'],'unknown')
        self.assertEqual(record['state'],'accepted_risk')
        self.assertEqual(effective(record,instant-timedelta(seconds=1))['state'],'accepted_risk')
