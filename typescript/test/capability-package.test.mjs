import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createCyberCapabilityPackage, CONFIGURATION_CAPABILITY_ID, PACKAGE_VERSION,
  AUDIT_PREVIEW_CAPABILITY_ID, AUDIT_SUBMIT_CAPABILITY_ID, FRAUD_EVALUATE_CAPABILITY_ID,
  INCIDENT_OPEN_CAPABILITY_ID, REMEDIATION_PROPOSE_CAPABILITY_ID, REPORT_GENERATE_CAPABILITY_ID,
  PENTEST_PLAN_CAPABILITY_ID, PENTEST_SUBMIT_CAPABILITY_ID, PENTEST_STATUS_CAPABILITY_ID,
  PENTEST_RETEST_CAPABILITY_ID, PENTEST_NOTEBOOK_CAPABILITY_ID, PENTEST_DECIDE_CAPABILITY_ID,
  PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID, PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID,
  PENTEST_ATTACK_CATALOG_CAPABILITY_ID, PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID,
  PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID, PENTEST_COVERAGE_CAPABILITY_ID,
  PENTEST_DECISION_RECORD_CAPABILITY_ID,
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
 assert.equal(p.manifest.version,PACKAGE_VERSION);assert.equal(p.manifest.version,"0.1.0-alpha.10");
 assert.equal(p.manifest.capabilities.length,45);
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
test("pentest capabilities fail closed without ports and validate server scope",async()=>{
 const assetId="a".repeat(32), grantId="b".repeat(32), snapshotId="d".repeat(32), hash="e".repeat(64), jobId="f".repeat(32);
 const planInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId};
 const statusInput={asset_id:assetId,grant_id:grantId};
 const retestInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,snapshot_hash:hash,expected_grant_revision:1};
 const notebookInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId};
 const decisionInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,snapshot_hash:hash,expected_grant_revision:1,proposal_text:"{\"schema_version\":1,\"action\":\"stop\",\"reason\":\"done for now\"}"};
 const bare=createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap)});
 for(const [id,input] of [[PENTEST_PLAN_CAPABILITY_ID,planInput],[PENTEST_SUBMIT_CAPABILITY_ID,planInput],
  [PENTEST_STATUS_CAPABILITY_ID,statusInput],[PENTEST_RETEST_CAPABILITY_ID,retestInput],
  [PENTEST_NOTEBOOK_CAPABILITY_ID,notebookInput],[PENTEST_DECIDE_CAPABILITY_ID,decisionInput]])
  await assert.rejects(bare.executors[id](input,ctx()),/SECURITY_HOST_PORT_UNAVAILABLE/);
 const job={id:jobId,tenant_id:"tenant-a",asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,tool:"gitleaks",state:"pending",revision:0,result_hash:null,replayed:false};
 const calls=[];
 const full=(overrides={})=>createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap),
  pentestPlan:async(c,input)=>{calls.push(["plan",input]);return receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,profile:"static_read",execution_gate:"open",plan_hash:hash,security_guarantee:false,autonomous_exploitation:false,steps:[{order:1,tool:"gitleaks",intent:"detect_secrets",status:"ready_to_submit"}]});},
  pentestSubmit:async(c,input)=>{calls.push(["submit",input,c.idempotencyKey]);return receipt(c,{schema_version:1,plan_hash:hash,security_guarantee:false,step:{order:1,tool:"gitleaks",status:"ready_to_submit"},job});},
  pentestStatus:async(c,input)=>{calls.push(["status",input]);return receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,execution_gate:"open",security_guarantee:false,autonomous_exploitation:false,validation_is_human_authorized:true,summary:{findings:0,confirmed_exploitable:0},hypotheses:[],next_actions:[]});},
  pentestRetest:async(c,input)=>{calls.push(["retest",input]);return receipt(c,{schema_version:1,security_guarantee:false,asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,count:1,retest_jobs:[{finding_id:hash,tool:"gitleaks",job}]});},
  pentestNotebook:async(c,input)=>{calls.push(["notebook",input]);return receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,security_guarantee:false,autonomous_exploitation:false,notebook_hash:hash,allowed_actions:["plan","status","stop"],snapshot:{snapshot_id:snapshotId,manifest_hash:hash}});},
  pentestDecide:async(c,input)=>{calls.push(["decide",input]);return receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,proposal_not_trusted:true,side_effects:false,security_guarantee:false,autonomous_exploitation:false,accepted:true,decision:"execute",action:"submit_next",requires_human_approval:true,next_call:{capability:"security.pentest.submit",tool:"gitleaks"},reason_codes:["server_state_allows_submit"]});},
  ...overrides});
 const p=full();
 assert.equal((await p.executors[PENTEST_PLAN_CAPABILITY_ID](planInput,ctx())).outcome,"confirmed");
 await assert.rejects(p.executors[PENTEST_PLAN_CAPABILITY_ID]({...planInput,tools:["gitleaks","gitleaks"]},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[PENTEST_PLAN_CAPABILITY_ID]({...planInput,target:"http://169.254.169.254"},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[PENTEST_PLAN_CAPABILITY_ID]({...planInput,tools:["trivy"]},ctx()),/SECURITY_RESULT_INVALID/);
 await p.executors[PENTEST_SUBMIT_CAPABILITY_ID](planInput,ctx());
 assert.equal(calls[2][2],"claim-0001");
 await assert.rejects(p.executors[PENTEST_SUBMIT_CAPABILITY_ID](planInput,{...ctx(),idempotencyKey:"short"}),/SECURITY_CONTEXT_REQUIRED/);
 assert.equal((await p.executors[PENTEST_STATUS_CAPABILITY_ID](statusInput,ctx())).output.summary.confirmed_exploitable,0);
 assert.equal((await p.executors[PENTEST_RETEST_CAPABILITY_ID](retestInput,ctx())).output.count,1);
 await assert.rejects(p.executors[PENTEST_RETEST_CAPABILITY_ID]({...retestInput,maximum_cost_cents:1},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[PENTEST_RETEST_CAPABILITY_ID]({...retestInput,finding_ids:["1".repeat(64)]},ctx()),/SECURITY_RESULT_INVALID/);
 assert.equal((await p.executors[PENTEST_NOTEBOOK_CAPABILITY_ID](notebookInput,ctx())).output.allowed_actions.length,3);
 await assert.rejects(full({pentestNotebook:async(c)=>receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,security_guarantee:false,autonomous_exploitation:false,notebook_hash:hash,allowed_actions:["exploit"]})}).executors[PENTEST_NOTEBOOK_CAPABILITY_ID](notebookInput,ctx()),/SECURITY_RESULT_INVALID/);
 assert.equal((await p.executors[PENTEST_DECIDE_CAPABILITY_ID](decisionInput,ctx())).output.decision,"execute");
 await assert.rejects(p.executors[PENTEST_DECIDE_CAPABILITY_ID]({...decisionInput,command:"rm -rf /"},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[PENTEST_DECIDE_CAPABILITY_ID]({...decisionInput,proposal_text:"x".repeat(16385)},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(full({pentestDecide:async(c)=>receipt(c,{schema_version:1,tenant_id:c.tenantId,asset_id:assetId,grant_id:grantId,proposal_not_trusted:true,side_effects:false,security_guarantee:false,autonomous_exploitation:false,accepted:true,decision:"execute",action:"stop",requires_human_approval:false,next_call:null,reason_codes:[]})}).executors[PENTEST_DECIDE_CAPABILITY_ID](decisionInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestStatus:async(c)=>receipt(c,{schema_version:1,tenant_id:"other",asset_id:assetId,grant_id:grantId,execution_gate:"open",security_guarantee:false,autonomous_exploitation:false,validation_is_human_authorized:true,summary:{findings:0,confirmed_exploitable:0},hypotheses:[],next_actions:[]})}).executors[PENTEST_STATUS_CAPABILITY_ID](statusInput,ctx()),/SECURITY_RESULT_INVALID/);
});
test("pentest lab validation capabilities require human approval and reject drift",async()=>{
 const assetId="a".repeat(32), grantId="b".repeat(32), snapshotId="d".repeat(32), hash="e".repeat(64), recordId="c".repeat(32);
 const proposeInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,hypothesis_id:hash};
 const executeInput={record_id:recordId};
 const bare=createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap)});
 for(const [id,input] of [[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID,proposeInput],[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID,executeInput]])
  await assert.rejects(bare.executors[id](input,ctx()),/SECURITY_HOST_PORT_UNAVAILABLE/);
 const proposed={schema_version:1,id:recordId,kind:"pentest_validation",tenant_id:"tenant-a",revision:0,state:"proposed",record_hash:hash,
  fields:{asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,hypothesis_id:hash,target:"synthetic_lab_twin_only",external_network:false,real_credentials:false,requires_human_review:true,human_review_evidence_required:true,production_impact:"not_tested",result:null}};
 const probe={schema_version:1,outcome:"lab_reproduced",reproduced_in_synthetic_twin:true,confirmation_scope:"synthetic_lab_only",synthetic_twin_only:true,external_network:false,real_credentials_used:false,code_executed_in_host:false,production_exploitation_confirmed:false,production_impact:"not_tested",result_digest:hash};
 const executed={...proposed,revision:2,state:"executed_lab",fields:{...proposed.fields,result:probe,result_hash:hash}};
 const full=(overrides={})=>createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap),
  pentestValidationPropose:async(c,input)=>receipt(c,proposed),
  pentestValidationExecute:async(c,input)=>receipt(c,executed),
  ...overrides});
 const p=full();
 for(const id of [PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID,PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID]){
  const spec=p.manifest.capabilities.find(x=>x.id===id);
  assert.equal(spec.requiresApproval,true);assert.equal(spec.idempotency,"idempotent");
 }
 assert.equal((await p.executors[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID](proposeInput,ctx())).output.state,"proposed");
 await assert.rejects(p.executors[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID]({...proposeInput,target:"http://169.254.169.254"},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID]({...proposeInput,hypothesis_id:"short"},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(full({pentestValidationPropose:async(c)=>receipt(c,{...proposed,tenant_id:"other"})}).executors[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID](proposeInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestValidationPropose:async(c)=>receipt(c,{...proposed,fields:{...proposed.fields,requires_human_review:false}})}).executors[PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID](proposeInput,ctx()),/SECURITY_RESULT_INVALID/);
 assert.equal((await p.executors[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID](executeInput,ctx())).output.fields.result.outcome,"lab_reproduced");
 await assert.rejects(p.executors[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID]({...executeInput,force:true},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(full({pentestValidationExecute:async(c)=>receipt(c,{...executed,state:"reviewed"})}).executors[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID](executeInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestValidationExecute:async(c)=>receipt(c,{...executed,fields:{...executed.fields,result:{...probe,production_exploitation_confirmed:true}}})}).executors[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID](executeInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestValidationExecute:async(c)=>receipt(c,{...executed,fields:{...executed.fields,result_hash:"1".repeat(64)}})}).executors[PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID](executeInput,ctx()),/SECURITY_RESULT_INVALID/);
});
test("pentest attack catalog, lab runs, coverage and decision memory fail closed and validate flags",async()=>{
 const assetId="a".repeat(32), grantId="b".repeat(32), snapshotId="d".repeat(32), hash="e".repeat(64), recordId="c".repeat(32);
 const runInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,scenario_id:"synth-static-surface"};
 const coverageInput={asset_id:assetId,grant_id:grantId};
 const decisionInput={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,notebook_hash:hash,proposal_text:"{\"schema_version\":1,\"action\":\"status\",\"reason\":\"check status\"}"};
 const bare=createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap)});
 for(const [id,input] of [[PENTEST_ATTACK_CATALOG_CAPABILITY_ID,{}],[PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID,runInput],
  [PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID,{record_id:recordId}],[PENTEST_COVERAGE_CAPABILITY_ID,coverageInput],
  [PENTEST_DECISION_RECORD_CAPABILITY_ID,decisionInput]])
  await assert.rejects(bare.executors[id](input,ctx()),/SECURITY_HOST_PORT_UNAVAILABLE/);
 const catalog={schema_version:1,policy_version:"pentest-attack-catalog-v1",catalog_hash:hash,lab_only:true,external_network:false,active_network_executed:false,production_exploitation_confirmed:false,security_guarantee:false,
  techniques:[{id:"AGT-REC-001",tactic:"credential_access",probe:"secret_canary_scan",lab_only:true,network:false,real_credentials:false,code_execution:false,destructive:false,persistence_or_evasion:false,requires_human_review:true}],
  scenarios:[{id:"synth-static-surface",probes:["secret_canary_scan"],execution_mode:"synthetic_in_memory_probe",requires_human_review:true}]};
 const runFields={asset_id:assetId,grant_id:grantId,snapshot_id:snapshotId,scenario_id:"synth-static-surface",target:"synthetic_lab_twin_only",execution_mode:"synthetic_in_memory_probe",external_network:false,active_network_executed:false,real_credentials:false,destructive:false,requires_human_review:true,human_review_evidence_required:true,production_impact:"not_tested",result:null};
 const proposed={schema_version:1,id:recordId,kind:"pentest_lab_run",tenant_id:"tenant-a",revision:0,state:"proposed",record_hash:hash,fields:runFields};
 const labResult={schema_version:1,outcome:"lab_reproduced",execution_mode:"synthetic_in_memory_probe",reproduced_in_synthetic_twin:true,confirmation_scope:"synthetic_lab_only",synthetic_twin_only:true,external_network:false,active_network_executed:false,real_credentials_used:false,code_executed_in_host:false,production_exploitation_confirmed:false,production_impact:"not_tested",result_digest:hash};
 const executed={...proposed,revision:2,state:"executed_lab",fields:{...runFields,result:labResult,result_hash:hash}};
 const coverage={schema_version:1,tenant_id:"tenant-a",asset_id:assetId,grant_id:grantId,coverage_status:"partial_static_and_synthetic_lab_only",report_digest:hash,security_guarantee:false,side_effects:false,autonomous_exploitation:false,tools:[],techniques:[],not_executed:["active_network_scanning"],impact:{confirmed_exploitable:0,production_impact:"not_tested",production_exploitation_confirmed:false}};
 const decisionFields={asset_id:assetId,grant_id:grantId,notebook_hash:hash,proposal_sha256:hash,proposal_not_trusted:true,side_effects_of_decision:false,security_guarantee:false,autonomous_exploitation:false,accepted:true,decision:"execute",action:"status",requires_human_approval:false,next_call:{capability:"security.pentest.status.read"},reason_codes:["read_only_status"]};
 const decisionRecord={schema_version:1,id:recordId,kind:"pentest_decision",tenant_id:"tenant-a",revision:0,state:"proposed",record_hash:hash,fields:decisionFields};
 const full=(overrides={})=>createCyberCapabilityPackage({read:async(c,cap)=>good(c,cap),
  pentestAttackCatalog:async(c)=>receipt(c,catalog),
  pentestLabRunPropose:async(c)=>receipt(c,proposed),
  pentestLabRunExecute:async(c)=>receipt(c,executed),
  pentestCoverage:async(c)=>receipt(c,coverage),
  pentestDecisionRecord:async(c)=>receipt(c,decisionRecord),
  ...overrides});
 const p=full();
 for(const id of [PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID,PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID,PENTEST_DECISION_RECORD_CAPABILITY_ID]){
  const spec=p.manifest.capabilities.find(x=>x.id===id);assert.equal(spec.requiresApproval,true);
 }
 assert.equal((await p.executors[PENTEST_ATTACK_CATALOG_CAPABILITY_ID]({},ctx())).output.lab_only,true);
 assert.equal((await p.executors[PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID](runInput,ctx())).output.state,"proposed");
 assert.equal((await p.executors[PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID]({record_id:recordId},ctx())).output.fields.result.outcome,"lab_reproduced");
 assert.equal((await p.executors[PENTEST_COVERAGE_CAPABILITY_ID](coverageInput,ctx())).output.impact.confirmed_exploitable,0);
 assert.equal((await p.executors[PENTEST_DECISION_RECORD_CAPABILITY_ID](decisionInput,ctx())).output.fields.next_call.capability,"security.pentest.status.read");
 await assert.rejects(p.executors[PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID]({...runInput,scenario_id:"../real"},ctx()),/SECURITY_INPUT_INVALID/);
 await assert.rejects(p.executors[PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID]({...runInput,target:"http://169.254.169.254"},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[PENTEST_ATTACK_CATALOG_CAPABILITY_ID]({probe:true},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(p.executors[PENTEST_DECISION_RECORD_CAPABILITY_ID]({...decisionInput,force:true},ctx()),/SECURITY_CLOSED_INPUT/);
 await assert.rejects(full({pentestAttackCatalog:async(c)=>receipt(c,{...catalog,techniques:[{...catalog.techniques[0],network:true}]})}).executors[PENTEST_ATTACK_CATALOG_CAPABILITY_ID]({},ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestLabRunPropose:async(c)=>receipt(c,{...proposed,fields:{...runFields,active_network_executed:true}})}).executors[PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID](runInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestLabRunExecute:async(c)=>receipt(c,{...executed,fields:{...executed.fields,result:{...labResult,production_exploitation_confirmed:true}}})}).executors[PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID]({record_id:recordId},ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestCoverage:async(c)=>receipt(c,{...coverage,coverage_status:"complete"})}).executors[PENTEST_COVERAGE_CAPABILITY_ID](coverageInput,ctx()),/SECURITY_RESULT_INVALID/);
 await assert.rejects(full({pentestDecisionRecord:async(c)=>receipt(c,{...decisionRecord,fields:{...decisionFields,side_effects_of_decision:true}})}).executors[PENTEST_DECISION_RECORD_CAPABILITY_ID](decisionInput,ctx()),/SECURITY_RESULT_INVALID/);
});
