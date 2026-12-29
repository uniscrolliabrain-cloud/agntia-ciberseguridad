import test from 'node:test';
import assert from 'node:assert/strict';
import {projectRemediation} from '../dist/remediation-projection.js';
const id='a'.repeat(32),hash='b'.repeat(64);
const fields={merge_enabled:false,deploy_enabled:false,candidate_artifact:'private_directory_not_git_branch',finding_id:hash,expected_finding_revision:2,resource_id:id,snapshot_id:id,source_content_hash:hash,candidate_hash:hash,diff_redacted:'private'};
const record={schema_version:1,id,tenant_id:'tenantA',kind:'remediation',external_action:false,revision:3,state:'retest_passed_fixture',record_hash:hash,fields};
test('fixture success is not a verified fix or authority',()=>{
 const p=projectRemediation(record,'tenantA',id);
 assert.equal(p.verified_fixed,false);
 assert.equal(p.execution_authorized,false);
 assert.equal(p.scope,'synthetic_fixture_only');
 assert.equal(JSON.stringify(p).includes('private'),false);
 assert.throws(()=>projectRemediation(record,'tenantB',id));
 assert.throws(()=>projectRemediation({...record,fields:{...fields,merge_enabled:true}},'tenantA',id));
});
