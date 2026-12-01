import test from 'node:test';
import assert from 'node:assert/strict';
import {CyberClient} from '../dist/client.js';
const origin='http://127.0.0.1:8911';
const correlationId='12345678-1234-4234-8234-123456789abc';
test('host correlation stays scoped to client',async()=>{
 const seen=[];
 const options={baseUrl:origin,approvedOrigins:[origin],tenantId:'tenantA',credential:()=> 'synthetic-token-'+'x'.repeat(32),fetch:async(_url,opts)=>{
 seen.push(opts.headers['X-Correlation-ID']);
 return new Response(JSON.stringify({items:[],next_cursor:null}),{headers:{'content-type':'application/json'}});
 }};
 const scoped=new CyberClient({...options,correlationId});
 await scoped.assets();await scoped.assets();
 const independent=new CyberClient(options);await independent.assets();
 assert.deepEqual(seen.slice(0,2),[correlationId,correlationId]);
 assert.notEqual(seen[2],correlationId);
 assert.throws(()=>new CyberClient({...options,correlationId:'invalid\nheader'}),e=>e.kind==='validation');
});
