import test from 'node:test';
import assert from 'node:assert/strict';
import {projectRetest} from '../dist/retest-projection.js';
const id='a'.repeat(32),hash='b'.repeat(64);
const fields={merge_enabled:false,deploy_enabled:false,candidate_artifact:'private_directory_not_git_branch',finding_id:hash,expected_finding_revision:2,resource_id:id,snapshot_id:id,source_content_hash:hash,candidate_hash:hash,source_finding_changed:false,verified_fixed:false,retest:{candidate_id:id,candidate_hash:hash,source_snapshot_id:id,status:'no_findings'}};
const record={schema_version:1,id,tenant_id:'tenantA',kind:'remediation',external_action:false,revision:4,state:'retest_passed_fixture',record_hash:hash,fields};
test('retest is bound to candidate and does not certify source',()=>{
 const p=projectRetest(record,'tenantA',id);
 assert.equal(p.retest_status,'no_findings');
 assert.equal(p.verified_fixed,false);
 assert.equal(projectRetest({...record,state:'reconciliation_required'},'tenantA',id).retest_status,'not_confirmed');
 for(const retest of [{...fields.retest,candidate_hash:'c'.repeat(64)},{...fields.retest,source_snapshot_id:'d'.repeat(32)},{...fields.retest,status:'error'}]){
 assert.throws(()=>projectRetest({...record,fields:{...fields,retest}},'tenantA',id));
 }
});
