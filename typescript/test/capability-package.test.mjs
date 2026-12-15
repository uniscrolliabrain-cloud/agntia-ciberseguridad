import assert from "node:assert/strict";
import { test } from "node:test";
import { createCyberCapabilityPackage, CONFIGURATION_CAPABILITY_ID } from "@agntia/ciberseguridad/capability-package";
const snapshot={schema_version:1,mfa_required:true,tls_required:true,public_admin_access:false,audit_logging_enabled:null,backups_encrypted:true};
const ctx=()=>({tenantId:"tenant-a",actorId:"actor-a",idempotencyKey:"claim-a",signal:new AbortController().signal});
const ids=["security.assets.read","security.findings.read","security.jobs.read"];
const good=(c,capability)=>({tenantId:c.tenantId,actorId:c.actorId,capability,delegationId:"a".repeat(32),resourceId:"b".repeat(32),items:[],securityGuarantee:false});
test("manifest and executors match, pure evaluation never calls host",async()=>{
 let calls=0;const p=createCyberCapabilityPackage({read:async()=>{calls++;throw Error("unexpected");}});
 assert.deepEqual(p.manifest.capabilities.map(x=>x.id).sort(),Object.keys(p.executors).sort());
 const a=await p.executors[CONFIGURATION_CAPABILITY_ID](snapshot,ctx());
 const b=await p.executors[CONFIGURATION_CAPABILITY_ID](snapshot,ctx());
 assert.deepEqual(a,b);assert.equal(a.output.status,"incomplete");assert.equal(a.output.security_guarantee,false);assert.equal(calls,0);
 await assert.rejects(p.executors[CONFIGURATION_CAPABILITY_ID]({...snapshot,tenantId:"other"},ctx()),/CONFIG_INVALID/);
});
test("reads use exact governed port and cannot accept a resource or identity",async()=>{
 let calls=0;const p=createCyberCapabilityPackage({read:async(c,cap)=>{calls++;return good(c,cap);}});
 for(const id of ids){
  const c=ctx();const result=await p.executors[id]({},c);
  assert.equal(result.externalRef,"a".repeat(32));assert.equal(result.output.capability,id.slice("security.".length));
  const spec=p.manifest.capabilities.find(x=>x.id===id);assert.equal(spec.requiresApproval,true);assert.equal(spec.retryable,false);assert.equal(spec.idempotency,"at-most-once");
  await assert.rejects(p.executors[id]({resourceId:"x"},c),/SECURITY_CLOSED_INPUT/);
 }
 assert.equal(calls,3);
});
test("scope mismatches, missing claims and cancellation fail closed",async()=>{
 let calls=0;const p=createCyberCapabilityPackage({read:async(c,cap)=>{calls++;return {...good(c,cap),tenantId:"other"};}});
 await assert.rejects(p.executors[ids[0]]({},ctx()),/SECURITY_RESULT_SCOPE/);
 await assert.rejects(p.executors[ids[0]]({},{...ctx(),idempotencyKey:" "}),/SECURITY_CONTEXT_REQUIRED/);
 const ctrl=new AbortController();ctrl.abort();
 await assert.rejects(p.executors[ids[0]]({},{...ctx(),signal:ctrl.signal}));
 assert.equal(calls,1);
});
