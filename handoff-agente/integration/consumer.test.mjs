// MT09: original C8 and bridge, actual installed SDK, synthetic transport only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCandidatePackage,claimFetch} from './candidate.mjs';
import {validateCapabilityPackage} from './domain/capability-package.ts';
import {CyberSdkBridge,createScopedCyberClient} from './security-v2/sdk-adapter.ts';
const ids=['security.assets.read','security.findings.read','security.jobs.read'];
const asset='a'.repeat(32), finding='b'.repeat(64), job='c'.repeat(32), delegation='d'.repeat(32);
const version=process.env.CYBER_C8_SDK_VERSION;
assert.ok(['0.1.0-alpha.2','0.1.0-alpha.3'].includes(version));
const manifest=()=>({packageName:'@agntia/ciberseguridad',version,origin:'agntia-ciberseguridad',contractVersion:1,capabilities:ids.map(id=>({
  id,version:'2.0.0',name:id,description:'Synthetic fixture; no production authority',kind:'tool',inputs:{},outputs:{},
  preconditions:[],sideEffects:[{kind:'external_write',target:'delegation.consume',reversible:false}],
  permissions:[],risk:'high',cost:{},idempotency:'at-most-once',retryable:false,compensatable:false,requiresApproval:true,tags:['test-only'],
}))});
const context=(tenantId='tenantA',signal=new AbortController().signal)=>({tenantId,actorId:'same-actor',idempotencyKey:'synthetic-claim',signal});
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
function fixture({deny=false,wrongGrant=false,wrongResult=false,unknownState=false,revokeAfter=false,abortAfter,loseResponse=false}={}) {
  let dispatched=0,resolved=0,authorized=true;
  const resolveInvocation=async(ctx,id)=>{
    resolved++;
    const identity={tenantId:ctx.tenantId,actorId:ctx.actorId,agentId:'synthetic-agent',policyRevision:'synthetic-policy'};
    const transport=async(url,init)=>{
      dispatched++;
      assert.equal(String(url),'https://cyber.invalid/v1/tenants/'+ctx.tenantId+'/delegations/use');
      assert.equal(init.method,'POST');
      const body=JSON.parse(init.body);
      assert.deepEqual(body,{token:'s'.repeat(60),capability:id.slice(9),resource_id:asset});
      if(abortAfter)abortAfter.abort();
      if(loseResponse)throw Error('synthetic lost response');
      if(revokeAfter)authorized=false;
      const item={id:id===ids[0]?asset:id===ids[1]?finding:job,state:unknownState?'invented':id===ids[0]?'registered':id===ids[1]?'suspected':'partial',tenant_id:wrongResult?'tenant-other':ctx.tenantId,revision:1,secret:'never-project'};
      return response({delegation_id:delegation,data:[item],flows:[],limit:100,security_guarantee:false});
    };
    const client=createScopedCyberClient({baseUrl:'https://cyber.invalid',approvedOrigins:['https://cyber.invalid'],identity,
      credential:async()=>'synthetic-credential-for-ci-only',fetch:claimFetch(ctx.signal,transport)});
    const bridge=new CyberSdkBridge({current:async()=>authorized&&!deny&&ctx.tenantId==='tenantA',
      delegation:async()=>({client,...identity,tenantId:wrongGrant?'tenantB':identity.tenantId,resourceId:asset,oneUseToken:'s'.repeat(60),grantId:'synthetic-grant',expiresAt:'2099-01-01T00:00:00Z'})});
    return {identity,resourceId:asset,bridge};
  };
  return {pkg:createCandidatePackage({manifest:manifest(),validateCapabilityPackage,resolveInvocation}),calls:()=>dispatched,resolved:()=>resolved};
}
test('original C8 parses full synthetic fixture and all three real SDK bridge calls',async()=>{
  const f=fixture();assert.equal(validateCapabilityPackage(f.pkg).capabilities.length,3);
  for(const id of ids){const result=await f.pkg.executors[id]({},context());assert.equal(result.output.capability,id.slice(9));assert.equal(result.output.coverage,'not_reported');assert.equal(result.output.securityGuarantee,false);assert.equal(JSON.stringify(result).includes('never-project'),false);assert.equal(result.externalRef,undefined);}
  assert.equal(f.calls(),3);
});
test('original C8 rejects malformed contracts and extra manifest keys',()=>{
  for(const change of [m=>m.contractVersion=2,m=>m.extra=true,m=>m.capabilities[0].kind='not-a-kind',m=>delete m.capabilities[0].name]){
    const m=manifest();change(m);assert.throws(()=>createCandidatePackage({manifest:m,validateCapabilityPackage,resolveInvocation:async()=>{}}));
  }
});
test('same actor in another tenant is denied by real bridge before transport',async()=>{
  const f=fixture();await assert.rejects(f.pkg.executors[ids[0]]({},context('tenantB')),e=>e.code==='outcome_unknown');assert.equal(f.calls(),0);
});
test('mismatched grant and denied parent do not dispatch',async()=>{
  for(const opts of [{wrongGrant:true},{deny:true}]){const f=fixture(opts);await assert.rejects(f.pkg.executors[ids[0]]({},context()),e=>e.code==='outcome_unknown');assert.equal(f.calls(),0);}
});
test('real bridge rejects mismatched tenant, unknown state and revocation after dispatch',async()=>{
  for(const opts of [{wrongResult:true},{unknownState:true},{revokeAfter:true}]){const f=fixture(opts);await assert.rejects(f.pkg.executors[ids[0]]({},context()),e=>e.code==='outcome_unknown');assert.equal(f.calls(),1);}
});
test('closed input and pre-abort prevent resolving context or transport',async()=>{
  const f=fixture();await assert.rejects(f.pkg.executors[ids[0]]({resourceId:asset},context()),/CLOSED_INPUT/);
  const c=new AbortController();c.abort();await assert.rejects(f.pkg.executors[ids[0]]({},context('tenantA',c.signal)),/ABORT_BEFORE_DISPATCH/);assert.equal(f.resolved(),0);assert.equal(f.calls(),0);
});
test('lost response and post-dispatch abort stay unknown, no retry',async()=>{
  const ac=new AbortController();
  for(const opts of [{loseResponse:true},{abortAfter:ac}]){const f=fixture(opts);await assert.rejects(f.pkg.executors[ids[0]]({},context('tenantA',ac.signal)),e=>e.code==='outcome_unknown');assert.equal(f.calls(),1);}
});
