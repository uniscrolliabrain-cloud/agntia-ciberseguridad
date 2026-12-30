import test from 'node:test';
import assert from 'node:assert/strict';
import {CyberClient} from '../dist/client.js';
const origin='http://127.0.0.1:8911';
const risk={policy_version:'triage-v1',score:null,priority:'needs_context',context_complete:false,exposure:'unknown',exploitation:'unknown'};
const finding={id:'a'.repeat(64),asset_id:'b'.repeat(32),state:'suspected',severity:'unknown',revision:0,risk};
const client=value=>new CyberClient({baseUrl:origin,approvedOrigins:[origin],tenantId:'tenantA',credential:()=> 'synthetic-token-'+'x'.repeat(32),fetch:async()=>new Response(JSON.stringify({items:[value],next_cursor:null}),{headers:{'content-type':'application/json'}})});
test('unknown risk is preserved, not converted to low severity',async()=>{
 const result=await client(finding).findings();
 assert.deepEqual(result.items[0].risk,risk);
 await assert.rejects(client({...finding,risk:{...risk,priority:'P3'}}).findings(),e=>e.kind==='contract');
 await assert.rejects(client({...finding,risk:{...risk,exploitation:'confirmed'}}).findings(),e=>e.kind==='contract');
});
