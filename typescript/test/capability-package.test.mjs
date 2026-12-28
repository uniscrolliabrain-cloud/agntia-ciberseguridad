import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createCyberCapabilityPackage, CONFIGURATION_CAPABILITY_ID, PACKAGE_VERSION,
  AUDIT_PREVIEW_CAPABILITY_ID, AUDIT_SUBMIT_CAPABILITY_ID, FRAUD_EVALUATE_CAPABILITY_ID,
  INCIDENT_OPEN_CAPABILITY_ID, REMEDIATION_PROPOSE_CAPABILITY_ID, REPORT_GENERATE_CAPABILITY_ID,
} from "@agntia/ciberseguridad/capability-package";
const snapshot={schema_version:1,mfa_required:true,tls_required:true,public_admin_access:false,audit_logging_enabled:null,backups_encrypted:true};
const ctx=()=>({tenantId:"tenant-a",actorId:"actor-a",idempotencyKey:"claim-0001",signal:new AbortController().signal});
const ids=["security.assets.read","security.findings.read","security.jobs.read"];
const good=(c,capability)=>({tenantId:c.tenantId,actorId:c.actorId,capability,delegationId:"a".repeat(32),resourceId:"b".repeat(32),items:[],securityGuarantee:false});
const receipt=(ctx,output)=>({tenantId:ctx.tenantId,actorId:ctx.actorId,receiptRef:"c".repeat(32),securityGuarantee:false,output});
const assetId="a".repeat(32), grantId="b".repeat(32), snapshotId="d".repeat(32), hash="e".repeat(64);
const previewInput={asset_id:assetId,grant_id:grantId,profile:"static_read",requests:1,maximum_cost_cents:0};
const submitInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,snapshot_hash:hash,expected_grant_revision:1,tool:"gitleaks",max_attempts:1,maximum_cost_cents:0};
const fraudInput={sender:"support@vendor.invalid",new_payment_destination_claimed:true,authentication_results_claim:"pass",evidence_ref:"synthetic-message"};
const incidentInput={resource_id:assetId,owner_ref:"reviewerA",evidence_ids:[assetId],case_key:"incident-1"};
const remediationInput={snapshot_id:snapshotId,finding_id:hash,expected_finding_revision:0,rule:"remove_synthetic_canary",source_license_ref:"declared-license"};
const fullPorts=(overrides={})=>({
  read:async(c,capability)=>good(c,capability),
  auditPreview:async(c)=>receipt(c,{status:"preflight_passed",security_scan_executed:false,budget_reserved:false}),
  auditSubmit:async(c)=>receipt(c,{id:assetId,replayed:false,state:"blocked"}),
  fraudEvaluate:async(c)=>receipt(c,{kind:"fraud",state:"proposed",fields:{verdict:"not_determined",network_visited:false,payment_or_blocking_action:false,deepfake:"not_evaluated",signals:[]}}),
  incidentOpen:async(c)=>receipt(c,{kind:"incident",fields:{workflow_state:"detected",regulatory_notification:"not_evaluated"}}),
  remediationPropose:async(c)=>receipt(c,{kind:"remediation",fields:{merge_enabled:false,deploy_enabled:false}}),
  reportGenerate:async(c)=>receipt(c,{id:assetId,security_guarantee:false,coverage_status:"incomplete_or_unknown",summary:{jobs:0}}),
  ...overrides,
});

test("manifest and executors match, pure evaluation never calls host",async()=>{
 let calls=0;const p=createCyberCapabilityPackage({read:async()=>{calls++;throw Error("unexpected");}});
 assert.equal(p.manifest.version,PACKAGE_VERSION);assert.equal(p.manifest.version,"0.1.0-alpha.6");
 assert.equal(p.manifest.capabilities.length,22);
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
test("extended capabilities fail closed without a host port before dispatch",async()=>{
 const p=createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap)});
 const cases=[[AUDIT_PREVIEW_CAPABILITY_ID,previewInput],[AUDIT_SUBMIT_CAPABILITY_ID,submitInput],
  [FRAUD_EVALUATE_CAPABILITY_ID,fraudInput],[INCIDENT_OPEN_CAPABILITY_ID,incidentInput],
  [REMEDIATION_PROPOSE_CAPABILITY_ID,remediationInput],[REPORT_GENERATE_CAPABILITY_ID,{}]];
 for(const [id,input] of cases) await assert.rejects(p.executors[id](input,ctx()),/SECURITY_HOST_PORT_UNAVAILABLE/);
});
test("audit preview and submit validate closed inputs, host idempotency and results",async()=>{
 const calls=[];const p=createCyberCapabilityPackage(fullPorts({
  auditPreview:async(c,input)=>{calls.push(["preview",input]);return receipt(c,{status:"preflight_passed",security_scan_executed:false,budget_reserved:false});},
  auditSubmit:async(c,input)=>{calls.push(["submit",input,c.idempotencyKey]);return receipt(c,{id:assetId,replayed:false,state:"blocked"});},
 }));
 const a=await p.executors[AUDIT_PREVIEW_CAPABILITY_ID](previewInput,ctx());
 assert.equal(a.outcome,"confirmed");assert.equal(a.externalRef,"c".repeat(32));
 await assert.rejects(p.executors[AUDIT_PREVIEW_CAPABILITY_ID]({...previewInput,scan:true},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[AUDIT_PREVIEW_CAPABILITY_ID]({...previewInput,profile:"active_lab"},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[AUDIT_PREVIEW_CAPABILITY_ID]({...previewInput,requests:1001},ctx()),/SECURITY_INPUT_INVALID/);
 await p.executors[AUDIT_SUBMIT_CAPABILITY_ID](submitInput,ctx());
 assert.equal(calls[1][2],"claim-0001");
 await assert.rejects(p.executors[AUDIT_SUBMIT_CAPABILITY_ID](submitInput,{...ctx(),idempotencyKey:"short"}),/SECURITY_CONTEXT_REQUIRED/);
 await assert.rejects(p.executors[AUDIT_SUBMIT_CAPABILITY_ID]({...submitInput,maximum_cost_cents:1},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[AUDIT_SUBMIT_CAPABILITY_ID]({...submitInput,max_attempts:4},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[AUDIT_SUBMIT_CAPABILITY_ID]({...submitInput,token:"model-supplied"},ctx()),/SECURITY_CLOSED_INPUT/);
 const bad=createCyberCapabilityPackage(fullPorts({auditPreview:async(c)=>receipt(c,{status:"preflight_passed",security_scan_executed:true,budget_reserved:false})}));
 await assert.rejects(bad.executors[AUDIT_PREVIEW_CAPABILITY_ID](previewInput,ctx()),/SECURITY_RESULT_INVALID/);
});
test("fraud, incident, remediation and report reuse existing ports and reject scope drift",async()=>{
 const p=createCyberCapabilityPackage(fullPorts());
 assert.equal((await p.executors[FRAUD_EVALUATE_CAPABILITY_ID](fraudInput,ctx())).output.kind,"fraud");
 assert.equal((await p.executors[INCIDENT_OPEN_CAPABILITY_ID](incidentInput,ctx())).output.kind,"incident");
 const remediation=await p.executors[REMEDIATION_PROPOSE_CAPABILITY_ID](remediationInput,ctx());
 assert.equal(remediation.output.fields.merge_enabled,false);assert.equal(remediation.output.fields.deploy_enabled,false);
 const report=await p.executors[REPORT_GENERATE_CAPABILITY_ID]({job_ids:[assetId]},ctx());
 assert.equal(report.output.security_guarantee,false);
 await assert.rejects(p.executors[FRAUD_EVALUATE_CAPABILITY_ID]({...fraudInput,action:"send_payment"},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[INCIDENT_OPEN_CAPABILITY_ID]({...incidentInput,evidence_ids:[]},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[REMEDIATION_PROPOSE_CAPABILITY_ID]({...remediationInput,rule:"arbitrary"},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[REPORT_GENERATE_CAPABILITY_ID]({start:"2026-12-01T00:00:00Z"},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[REPORT_GENERATE_CAPABILITY_ID]({url:"http://169.254.169.254"},ctx()),/SECURITY_CLOSED_INPUT/);
 const drifted=createCyberCapabilityPackage(fullPorts({fraudEvaluate:async(c)=>({...receipt(c,{}),tenantId:"other",output:{kind:"fraud",fields:{verdict:"not_determined",network_visited:false,payment_or_blocking_action:false,deepfake:"not_evaluated"}}})}));
 await assert.rejects(drifted.executors[FRAUD_EVALUATE_CAPABILITY_ID](fraudInput,ctx()),/SECURITY_RESULT_SCOPE/);
 const simulated=createCyberCapabilityPackage(fullPorts({reportGenerate:async(c)=>receipt(c,{id:assetId,security_guarantee:true,coverage_status:"complete",summary:{}})}));
 await assert.rejects(simulated.executors[REPORT_GENERATE_CAPABILITY_ID]({},ctx()),/SECURITY_RESULT_INVALID/);
});
