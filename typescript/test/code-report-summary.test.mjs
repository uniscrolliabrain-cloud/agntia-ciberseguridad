import test from 'node:test';
import assert from 'node:assert/strict';
import {reportSummary} from '../dist/report-summary.js';
const id='a'.repeat(32);
const report={schema_version:1,id,tenant_id:'tenantA',source_hash:'b'.repeat(64),security_guarantee:false,truncated:true,coverage_status:'declared_scope_complete',review_status:'not_reviewed',summary:{jobs:1,findings:0,failed_or_not_completed:0},jobs:[{}],findings:[],evidence:[{id:'c'.repeat(32),private:'not projected'}]};
test('summary is scoped and conservative',()=>{
 const s=reportSummary(report,'tenantA',id);
 assert.equal(s.coverage_status,'incomplete_or_unknown');
 assert.equal(s.security_guarantee,false);
 assert.equal(s.review_status,'not_reviewed');
 assert.equal(JSON.stringify(s).includes('not projected'),false);
 assert.throws(()=>reportSummary(report,'tenantB',id));
 assert.throws(()=>reportSummary({...report,security_guarantee:true},'tenantA',id));
 assert.throws(()=>reportSummary({...report,jobs:[]},'tenantA',id));
});
