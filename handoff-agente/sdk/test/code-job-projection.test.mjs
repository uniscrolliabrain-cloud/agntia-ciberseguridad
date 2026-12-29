import test from 'node:test';
import assert from 'node:assert/strict';
import {projectJob} from '../dist/job-projection.js';
const id='a'.repeat(32);
const base={id,tenant_id:'tenantA',revision:1,tool:'gitleaks',result_hash:null};
test('all lifecycle states preserve uncertainty and deny automatic retry',()=>{
 for(const [state,phase] of Object.entries({pending:'queued',running:'executing',completed:'completed',partial:'partial',failed:'failed',cancelled:'cancelled',blocked:'blocked',reconciliation_required:'uncertain'})){
 const p=projectJob({...base,state},'tenantA',id);
 assert.equal(p.phase,phase);
 assert.equal(p.terminal,!['pending','running'].includes(state));
 assert.equal(p.reconciliation_required,state==='reconciliation_required');
 assert.equal(p.automatic_retry,false);
 assert.equal(p.security_guarantee,false);
 }
 assert.throws(()=>projectJob({...base,state:'completed'},'tenantB',id));
 assert.throws(()=>projectJob({...base,state:'completed'},'tenantA','b'.repeat(32)));
 assert.throws(()=>projectJob({...base,state:'safe'},'tenantA',id));
});
