import assert from "node:assert/strict";
import {test} from "node:test";
import {createCyberCapabilityPackage} from "@agntia/ciberseguridad/capability-package";

// Executable host-contract fixture, not a second bridge or authority.
// AG11 owns the production adapter and supplies its existing CyberSdkBridge.
function compose(bridge, resolveIdentity) {
 return createCyberCapabilityPackage({async read(ctx, capability) {
  ctx.signal.throwIfAborted();
  const identity=await resolveIdentity(ctx);
  if (!identity || identity.tenantId!==ctx.tenantId || identity.actorId!==ctx.actorId ||
      !identity.agentId?.trim() || !identity.policyRevision?.trim())
   throw Error("SECURITY_IDENTITY_MISMATCH");
  ctx.signal.throwIfAborted();
  const result=await bridge.read(identity,{capability});
  ctx.signal.throwIfAborted();
  return result;
 }});
}
const ctx=()=>({tenantId:"tenant-a",actorId:"actor-a",idempotencyKey:"claim-a",signal:new AbortController().signal});
const identity={tenantId:"tenant-a",actorId:"actor-a",agentId:"pedro",policyRevision:"revision-1"};
const ids=["assets.read","findings.read","jobs.read"];
const result=(i,capability)=>({schemaVersion:"2.0",tenantId:i.tenantId,actorId:i.actorId,capability,delegationId:"a".repeat(32),resourceId:"b".repeat(32),items:[],coverage:"not_reported",securityGuarantee:false});
test("host composition resolves identity on every execution and dispatches exact closed capability",async()=>{
 let resolutions=0,calls=0;
 const p=compose({async read(i,request){calls++;assert.deepEqual(i,identity);assert.deepEqual(Object.keys(request),["capability"]);return result(i,request.capability);}},async()=>{resolutions++;return identity;});
 for(const cap of ids){
  const out=await p.executors["security."+cap]({},ctx());
  assert.equal(out.externalRef,"a".repeat(32));
  assert.equal(out.output.coverage,"not_reported");
 }
 assert.equal(resolutions,3);assert.equal(calls,3);
});
test("host rejects mismatched identity and cancellation during identity resolution before bridge",async()=>{
 let calls=0;
 const bridge={async read(){calls++;throw Error("unexpected");}};
 const execute=compose(bridge,async()=>({...identity,actorId:"other"})).executors["security.assets.read"];
 await assert.rejects(execute({},ctx()),/SECURITY_IDENTITY_MISMATCH/);
 const ctrl=new AbortController();
 const cancelled=compose(bridge,async()=>{ctrl.abort();return identity;}).executors["security.assets.read"];
 await assert.rejects(cancelled({}, {...ctx(),signal:ctrl.signal}));
 assert.equal(calls,0);
});
test("host propagates revocation and uncertain effect without retry or confirmed result",async()=>{
 for(const error of ["SECURITY_PARENT_DENIED","SECURITY_PARENT_REVOKED","reconciliation_required"]){
  let calls=0;
  const execute=compose({async read(){calls++;throw Error(error);}},async()=>identity).executors["security.jobs.read"];
  await assert.rejects(execute({},ctx()),new RegExp(error));
  assert.equal(calls,1);
 }
});
test("cancellation during bridge call suppresses confirmed output; does not retry consumed delegation",async()=>{
 const ctrl=new AbortController();let calls=0;
 const execute=compose({async read(i,request){calls++;ctrl.abort();return result(i,request.capability);}},async()=>identity).executors["security.findings.read"];
 await assert.rejects(execute({}, {...ctx(),signal:ctrl.signal}));
 assert.equal(calls,1);
});
