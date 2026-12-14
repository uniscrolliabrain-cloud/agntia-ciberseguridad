import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {evaluateConfiguration} from '@agntia/ciberseguridad/config-evaluation';
const base={schema_version:1,mfa_required:true,tls_required:true,public_admin_access:false,audit_logging_enabled:true,backups_encrypted:true};
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
const digest=v=>createHash('sha256').update(canonical(v)).digest('hex');
test('public export is deterministic and does not guarantee security',async()=>{
 const result=await evaluateConfiguration(base);
 assert.equal(result.status,'pass');
 assert.equal(result.security_guarantee,false);
 assert.equal(result.input_digest,digest(base));
 const {result_digest,...body}=result;
 assert.equal(result_digest,digest(body));
 assert.deepEqual(result,await evaluateConfiguration(Object.fromEntries(Object.entries(base).reverse())));
});
test('unknown and failure are distinct; malformed facts rejected',async()=>{
 assert.equal((await evaluateConfiguration({...base,mfa_required:null})).status,'incomplete');
 const r=await evaluateConfiguration({...base,mfa_required:null,public_admin_access:true});
 assert.equal(r.status,'findings');
 assert.equal(r.checks[0].status,'unknown');
 assert.equal(r.checks[2].status,'fail');
 await assert.rejects(evaluateConfiguration({...base,tls_required:1}),/CONFIG_INVALID/);
 await assert.rejects(evaluateConfiguration({...base,extra:true}),/CONFIG_INVALID/);
});
