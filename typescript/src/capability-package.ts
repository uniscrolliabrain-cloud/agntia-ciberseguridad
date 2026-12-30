import { evaluateConfiguration } from "./config-evaluation.js";

export const PACKAGE_VERSION = "0.1.0-alpha.10" as const;
export interface CyberExecutionContext {
  tenantId: string; actorId: string; idempotencyKey: string; signal: AbortSignal;
}
type ReadCapability = "assets.read" | "findings.read" | "jobs.read";
export interface GovernedReadResult {
  tenantId: string; actorId: string; capability: ReadCapability;
  delegationId: string; resourceId: string; items: readonly unknown[];
  securityGuarantee: false;
}
export interface CyberPortResult {
  tenantId: string; actorId: string; receiptRef: string;
  output: Record<string, unknown>; securityGuarantee: false;
}

export interface AuditPreviewInput {
  asset_id: string; grant_id: string; profile: "static_read";
  requests: number; maximum_cost_cents: 0;
}
export interface AuditSubmitInput {
  schema_version?: 1; asset_id: string; grant_id: string; snapshot_id: string;
  snapshot_hash: string; expected_grant_revision: number;
  profile?: "static_read"; tool: "gitleaks" | "osv" | "semgrep" | "trivy";
  max_attempts: number; maximum_cost_cents: 0;
}
export interface EvidenceReadInput { evidence_id: string; }
export interface AssetReadInput { asset_id: string; }
export interface GrantReadInput { grant_id: string; }
export interface SnapshotReadInput { snapshot_id: string; }
export interface FindingHistoryReadInput { finding_id: string; limit: number; after?: string; }
export interface ReportReadInput { report_id: string; }
export interface JobCancelInput { job_id: string; expected_revision: number; }
export interface NotesProposeInput {
  resource_id: string; category: "review_required" | "remediation_candidate";
  text: string; flow_ids?: string[];
}
export interface AssetRegisterInput {
  target_ref: string; kind: "repository" | "directory" | "image" | "web";
  display_name: string;
}
export interface IncidentTimelineReadInput { record_id: string; }
export interface PrivacyReviewTarget { evidence_id: string; expected_revision: number; }
export interface PrivacyReviewInput {
  action: "restrict" | "release_restriction" | "delete" | "export_metadata";
  targets: PrivacyReviewTarget[]; legal_basis_ref: string; purpose_ref: string;
}
export interface PrivacyBreachPrepareInput {
  resource_id: string; owner_ref: string; detected_at: string; awareness_at?: string;
  personal_data?: "unknown" | "yes" | "no";
  breach_confirmed?: "unknown" | "yes" | "no";
  gdpr_role?: "unknown" | "controller" | "processor" | "both";
  risk?: "unknown" | "unlikely" | "risk" | "high";
  affected_count?: number; category_refs?: string[];
}
export interface FindingsTriageInput {
  finding_id: string; expected_finding_revision: number;
  action: "confirm" | "false_positive" | "accept_risk" | "suppress" | "mark_remediated" | "verify_fixed" | "set_context";
  reason: string; evidence_ids: string[]; expires_at?: string; retest_job_id?: string; owner_ref?: string;
  due_at?: string; exposure?: "unknown" | "internal" | "public";
  sensitivity?: "unknown" | "ordinary" | "sensitive";
}
export interface FraudMessageInput {
  sender: string; reply_to?: string; claimed_url?: string;
  new_payment_destination_claimed?: boolean;
  authentication_results_claim?: "not_provided" | "pass" | "fail";
  evidence_ref: string;
}
export interface IncidentOpenInput {
  resource_id: string; owner_ref: string;
  severity?: "unknown" | "low" | "medium" | "high" | "critical";
  event_sequences?: number[]; finding_ids?: string[];
  evidence_ids: string[]; case_key: string;
}
export interface RemediationProposeInput {
  snapshot_id: string; finding_id: string; expected_finding_revision: number;
  rule: "remove_synthetic_canary" | "remove_fixture_eval";
  source_license_ref: string;
}
export interface ReportGenerateInput {
  asset_id?: string; job_ids?: string[]; owner_ref?: string;
  start?: string; end?: string;
}
export type PentestTool = "gitleaks" | "osv" | "semgrep" | "trivy";
export interface PentestPlanInput {
  asset_id: string; grant_id: string; snapshot_id: string; tools?: readonly PentestTool[];
}
export interface PentestStatusInput { asset_id: string; grant_id: string; }
export interface PentestRetestInput {
  asset_id: string; grant_id: string; snapshot_id: string; snapshot_hash: string;
  expected_grant_revision: number; max_attempts?: number; maximum_cost_cents: 0;
  finding_ids?: readonly string[];
}
export interface PentestNotebookInput {
  asset_id: string; grant_id: string; snapshot_id?: string;
}
export interface PentestDecisionInput {
  asset_id: string; grant_id: string; snapshot_id?: string; snapshot_hash?: string;
  expected_grant_revision?: number; proposal_text: string;
}
export interface PentestValidationProposeInput {
  asset_id: string; grant_id: string; snapshot_id: string; hypothesis_id: string;
}
export interface PentestValidationExecuteInput { record_id: string; }
export interface PentestLabRunProposeInput {
  asset_id: string; grant_id: string; snapshot_id: string; scenario_id: string;
}
export interface PentestLabRunExecuteInput { record_id: string; }
export interface PentestCoverageInput { asset_id: string; grant_id: string; }
export interface PentestDecisionRecordInput {
  asset_id: string; grant_id: string; snapshot_id?: string; snapshot_hash?: string;
  expected_grant_revision?: number; notebook_hash: string; proposal_text: string;
}

/** Trusted host ports: reuse CyberSdkBridge, the existing client and server-side
 * identity resolver. Never accept a credential, resource selector or delegation
 * from model input. A missing port fails closed before any dispatch. */
export interface CyberPackagePorts {
  read(ctx: CyberExecutionContext, capability: ReadCapability): Promise<GovernedReadResult>;
  auditPreview?(ctx: CyberExecutionContext, input: AuditPreviewInput): Promise<CyberPortResult>;
  auditSubmit?(ctx: CyberExecutionContext, input: AuditSubmitInput): Promise<CyberPortResult>;
  fraudEvaluate?(ctx: CyberExecutionContext, input: FraudMessageInput): Promise<CyberPortResult>;
  incidentOpen?(ctx: CyberExecutionContext, input: IncidentOpenInput): Promise<CyberPortResult>;
  remediationPropose?(ctx: CyberExecutionContext, input: RemediationProposeInput): Promise<CyberPortResult>;
  reportGenerate?(ctx: CyberExecutionContext, input: ReportGenerateInput): Promise<CyberPortResult>;
  evidenceRead?(ctx: CyberExecutionContext, input: EvidenceReadInput): Promise<CyberPortResult>;
  metricsRead?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  notesPropose?(ctx: CyberExecutionContext, input: NotesProposeInput): Promise<CyberPortResult>;
  assetRegister?(ctx: CyberExecutionContext, input: AssetRegisterInput): Promise<CyberPortResult>;
  incidentTimelineRead?(ctx: CyberExecutionContext, input: IncidentTimelineReadInput): Promise<CyberPortResult>;
  privacyReview?(ctx: CyberExecutionContext, input: PrivacyReviewInput): Promise<CyberPortResult>;
  privacyBreachPrepare?(ctx: CyberExecutionContext, input: PrivacyBreachPrepareInput): Promise<CyberPortResult>;
  findingsTriage?(ctx: CyberExecutionContext, input: FindingsTriageInput): Promise<CyberPortResult>;
  assetRead?(ctx: CyberExecutionContext, input: AssetReadInput): Promise<CyberPortResult>;
  grantRead?(ctx: CyberExecutionContext, input: GrantReadInput): Promise<CyberPortResult>;
  snapshotRead?(ctx: CyberExecutionContext, input: SnapshotReadInput): Promise<CyberPortResult>;
  findingHistoryRead?(ctx: CyberExecutionContext, input: FindingHistoryReadInput): Promise<CyberPortResult>;
  reportRead?(ctx: CyberExecutionContext, input: ReportReadInput): Promise<CyberPortResult>;
  integrityRead?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  budgetRead?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  governanceSourcesRead?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  agentManifestsRead?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  jobCancel?(ctx: CyberExecutionContext, input: JobCancelInput): Promise<CyberPortResult>;
  pentestPlan?(ctx: CyberExecutionContext, input: PentestPlanInput): Promise<CyberPortResult>;
  pentestSubmit?(ctx: CyberExecutionContext, input: PentestPlanInput): Promise<CyberPortResult>;
  pentestStatus?(ctx: CyberExecutionContext, input: PentestStatusInput): Promise<CyberPortResult>;
  pentestRetest?(ctx: CyberExecutionContext, input: PentestRetestInput): Promise<CyberPortResult>;
  pentestNotebook?(ctx: CyberExecutionContext, input: PentestNotebookInput): Promise<CyberPortResult>;
  pentestDecide?(ctx: CyberExecutionContext, input: PentestDecisionInput): Promise<CyberPortResult>;
  pentestValidationPropose?(ctx: CyberExecutionContext, input: PentestValidationProposeInput): Promise<CyberPortResult>;
  pentestValidationExecute?(ctx: CyberExecutionContext, input: PentestValidationExecuteInput): Promise<CyberPortResult>;
  pentestAttackCatalog?(ctx: CyberExecutionContext, input: Record<string, never>): Promise<CyberPortResult>;
  pentestLabRunPropose?(ctx: CyberExecutionContext, input: PentestLabRunProposeInput): Promise<CyberPortResult>;
  pentestLabRunExecute?(ctx: CyberExecutionContext, input: PentestLabRunExecuteInput): Promise<CyberPortResult>;
  pentestCoverage?(ctx: CyberExecutionContext, input: PentestCoverageInput): Promise<CyberPortResult>;
  pentestDecisionRecord?(ctx: CyberExecutionContext, input: PentestDecisionRecordInput): Promise<CyberPortResult>;
}

export const CONFIGURATION_CAPABILITY_ID = "security.configuration.evaluate" as const;
export const AUDIT_PREVIEW_CAPABILITY_ID = "security.audit.preview" as const;
export const AUDIT_SUBMIT_CAPABILITY_ID = "security.audit.submit" as const;
export const FRAUD_EVALUATE_CAPABILITY_ID = "security.fraud.message.evaluate" as const;
export const INCIDENT_OPEN_CAPABILITY_ID = "security.incident.open" as const;
export const REMEDIATION_PROPOSE_CAPABILITY_ID = "security.remediation.propose" as const;
export const REPORT_GENERATE_CAPABILITY_ID = "security.report.generate" as const;
export const EVIDENCE_READ_CAPABILITY_ID = "security.evidence.read" as const;
export const METRICS_READ_CAPABILITY_ID = "security.metrics.read" as const;
export const NOTES_PROPOSE_CAPABILITY_ID = "security.notes.propose" as const;
export const ASSET_REGISTER_CAPABILITY_ID = "security.assets.register" as const;
export const INCIDENT_TIMELINE_READ_CAPABILITY_ID = "security.incident.timeline.read" as const;
export const PRIVACY_REVIEW_CAPABILITY_ID = "security.privacy.review" as const;
export const PRIVACY_BREACH_PREPARE_CAPABILITY_ID = "security.privacy.breach.prepare" as const;
export const FINDINGS_TRIAGE_CAPABILITY_ID = "security.findings.triage" as const;
export const SCAN_SECRETS_CAPABILITY_ID = "security.scan.secrets" as const;
export const SCAN_DEPENDENCIES_CAPABILITY_ID = "security.scan.dependencies" as const;
export const SCAN_SOURCE_CAPABILITY_ID = "security.scan.source" as const;
export const SCAN_CONTAINER_CAPABILITY_ID = "security.scan.container" as const;
export const ASSET_READ_CAPABILITY_ID = "security.asset.read" as const;
export const GRANT_READ_CAPABILITY_ID = "security.grant.read" as const;
export const SNAPSHOT_READ_CAPABILITY_ID = "security.snapshot.read" as const;
export const FINDINGS_HISTORY_READ_CAPABILITY_ID = "security.findings.history.read" as const;
export const REPORT_READ_CAPABILITY_ID = "security.report.read" as const;
export const AUDIT_INTEGRITY_READ_CAPABILITY_ID = "security.audit.integrity.read" as const;
export const BUDGET_READ_CAPABILITY_ID = "security.budget.read" as const;
export const GOVERNANCE_SOURCES_READ_CAPABILITY_ID = "security.governance.sources.read" as const;
export const AGENT_MANIFESTS_READ_CAPABILITY_ID = "security.agent.manifests.read" as const;
export const JOB_CANCEL_CAPABILITY_ID = "security.job.cancel" as const;
export const PENTEST_PLAN_CAPABILITY_ID = "security.pentest.plan" as const;
export const PENTEST_SUBMIT_CAPABILITY_ID = "security.pentest.submit" as const;
export const PENTEST_STATUS_CAPABILITY_ID = "security.pentest.status.read" as const;
export const PENTEST_RETEST_CAPABILITY_ID = "security.pentest.retest" as const;
export const PENTEST_NOTEBOOK_CAPABILITY_ID = "security.pentest.notebook.read" as const;
export const PENTEST_DECIDE_CAPABILITY_ID = "security.pentest.decide" as const;
export const PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID = "security.pentest.validation.propose" as const;
export const PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID = "security.pentest.validation.execute" as const;
export const PENTEST_ATTACK_CATALOG_CAPABILITY_ID = "security.pentest.attack.catalog.read" as const;
export const PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID = "security.pentest.lab.run.propose" as const;
export const PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID = "security.pentest.lab.run.execute" as const;
export const PENTEST_COVERAGE_CAPABILITY_ID = "security.pentest.coverage.read" as const;
export const PENTEST_DECISION_RECORD_CAPABILITY_ID = "security.pentest.decision.record" as const;
const JOB_STATES = ["pending","running","completed","partial","failed","cancelled","blocked","reconciliation_required"] as const;

const readSpecs = [
  ["security.assets.read", "assets.read"],
  ["security.findings.read", "findings.read"],
  ["security.jobs.read", "jobs.read"],
] as const;
const scanSpecs = [
  [SCAN_SECRETS_CAPABILITY_ID, "gitleaks", "Scan an authorized snapshot for secrets with the pinned Gitleaks adapter"],
  [SCAN_DEPENDENCIES_CAPABILITY_ID, "osv", "Scan an authorized snapshot for vulnerable dependencies with the pinned OSV adapter"],
  [SCAN_SOURCE_CAPABILITY_ID, "semgrep", "Scan an authorized snapshot with the pinned Semgrep rules"],
  [SCAN_CONTAINER_CAPABILITY_ID, "trivy", "Scan an authorized image or IaC snapshot with the pinned Trivy adapter"],
] as const;
const fields = ["mfa_required","tls_required","public_admin_access","audit_logging_enabled","backups_encrypted"] as const;
const emptySchema = {type:"object",properties:{},additionalProperties:false};
const snapshotSchema = {type:"object",additionalProperties:false,
  required:["schema_version",...fields],properties:{schema_version:{const:1},
    ...Object.fromEntries(fields.map(field=>[field,{type:["boolean","null"]}]))}};
const idSchema = {type:"string",pattern:"^[a-f0-9]{32}$"};
const hashSchema = {type:"string",pattern:"^[a-f0-9]{64}$"};
const opaqueSchema = {type:"string",pattern:"^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$"};
const common = {kind:"tool" as const,permissions:[],cost:{},retryable:false,compensatable:false,tags:["security","child-repository"]};
const write = (target: string) => [{kind:"write" as const,target,reversible:false}];
const readEffect = (target: string) => [{kind:"read" as const,target,reversible:true}];
const receiptSchema = {type:"object",required:["receiptRef","securityGuarantee"],
  properties:{receiptRef:idSchema,securityGuarantee:{const:false}}};
const portOutput = (properties: Record<string, unknown>, required: string[] = []) => ({
  ...receiptSchema, required: [...receiptSchema.required, ...required],
  properties: {...receiptSchema.properties, ...properties},
});

const previewSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","profile","requests","maximum_cost_cents"],
  properties:{asset_id:idSchema,grant_id:idSchema,profile:{const:"static_read"},
    requests:{type:"integer",minimum:1,maximum:1000},maximum_cost_cents:{const:0}}};
const submitSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","tool","max_attempts","maximum_cost_cents"],
  properties:{schema_version:{const:1},asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,
    snapshot_hash:hashSchema,expected_grant_revision:{type:"integer",minimum:0},
    profile:{const:"static_read"},tool:{enum:["gitleaks","osv","semgrep","trivy"]},
    max_attempts:{type:"integer",minimum:1,maximum:3},maximum_cost_cents:{const:0}}};
const scanSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","max_attempts","maximum_cost_cents"],
  properties:{schema_version:{const:1},asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,
    snapshot_hash:hashSchema,expected_grant_revision:{type:"integer",minimum:0},
    profile:{const:"static_read"},max_attempts:{type:"integer",minimum:1,maximum:3},maximum_cost_cents:{const:0}}};
const evidenceReadSchema = {type:"object",additionalProperties:false,required:["evidence_id"],properties:{evidence_id:idSchema}};
const assetReadSchema = {type:"object",additionalProperties:false,required:["asset_id"],properties:{asset_id:idSchema}};
const grantReadSchema = {type:"object",additionalProperties:false,required:["grant_id"],properties:{grant_id:idSchema}};
const snapshotReadSchema = {type:"object",additionalProperties:false,required:["snapshot_id"],properties:{snapshot_id:idSchema}};
const reportReadSchema = {type:"object",additionalProperties:false,required:["report_id"],properties:{report_id:idSchema}};
const findingHistorySchema = {type:"object",additionalProperties:false,required:["finding_id"],
  properties:{finding_id:hashSchema,limit:{type:"integer",minimum:1,maximum:100},after:idSchema}};
const jobCancelSchema = {type:"object",additionalProperties:false,required:["job_id","expected_revision"],
  properties:{job_id:idSchema,expected_revision:{type:"integer",minimum:0}}};
const incidentTimelineSchema = {type:"object",additionalProperties:false,required:["record_id"],properties:{record_id:idSchema}};
const notesProposeSchema = {type:"object",additionalProperties:false,required:["resource_id","category","text"],
  properties:{resource_id:idSchema,category:{enum:["review_required","remediation_candidate"]},
    text:{type:"string",minLength:5,maxLength:500},flow_ids:{type:"array",maxItems:5,items:idSchema}}};
const assetRegisterSchema = {type:"object",additionalProperties:false,required:["target_ref","kind","display_name"],
  properties:{target_ref:opaqueSchema,kind:{enum:["repository","directory","image","web"]},
    display_name:{type:"string",minLength:2,maxLength:160}}};
const privacyReviewSchema = {type:"object",additionalProperties:false,
  required:["action","targets","legal_basis_ref","purpose_ref"],
  properties:{action:{enum:["restrict","release_restriction","delete","export_metadata"]},
    targets:{type:"array",minItems:1,maxItems:10,items:{type:"object",additionalProperties:false,
      required:["evidence_id","expected_revision"],properties:{evidence_id:idSchema,expected_revision:{type:"integer",minimum:0}}}},
    legal_basis_ref:opaqueSchema,purpose_ref:opaqueSchema}};
const privacyBreachSchema = {type:"object",additionalProperties:false,
  required:["resource_id","owner_ref","detected_at"],
  properties:{resource_id:idSchema,owner_ref:opaqueSchema,detected_at:{type:"string"},
    awareness_at:{type:"string"},personal_data:{enum:["unknown","yes","no"]},
    breach_confirmed:{enum:["unknown","yes","no"]},
    gdpr_role:{enum:["unknown","controller","processor","both"]},
    risk:{enum:["unknown","unlikely","risk","high"]},
    affected_count:{type:"integer",minimum:0,maximum:100000000},
    category_refs:{type:"array",maxItems:10,items:opaqueSchema}}};
const findingsTriageSchema = {type:"object",additionalProperties:false,
  required:["finding_id","expected_finding_revision","action","reason","evidence_ids"],
  properties:{finding_id:hashSchema,expected_finding_revision:{type:"integer",minimum:0},
    action:{enum:["confirm","false_positive","accept_risk","suppress","mark_remediated","verify_fixed","set_context"]},
    reason:{type:"string",minLength:5,maxLength:1000},
    evidence_ids:{type:"array",minItems:1,maxItems:20,items:idSchema},
    expires_at:{type:"string"},retest_job_id:idSchema,owner_ref:opaqueSchema,due_at:{type:"string"},
    exposure:{enum:["unknown","internal","public"]},
    sensitivity:{enum:["unknown","ordinary","sensitive"]}}};
const fraudSchema = {type:"object",additionalProperties:false,required:["sender","evidence_ref"],
  properties:{sender:{type:"string",minLength:3,maxLength:320},
    reply_to:{type:"string",maxLength:320},claimed_url:{type:"string",maxLength:2048},
    new_payment_destination_claimed:{type:"boolean"},
    authentication_results_claim:{enum:["not_provided","pass","fail"]},
    evidence_ref:opaqueSchema}};
const incidentSchema = {type:"object",additionalProperties:false,
  required:["resource_id","owner_ref","evidence_ids","case_key"],
  properties:{resource_id:idSchema,owner_ref:opaqueSchema,
    severity:{enum:["unknown","low","medium","high","critical"]},
    event_sequences:{type:"array",maxItems:20,items:{type:"integer",minimum:0,maximum:100000}},
    finding_ids:{type:"array",maxItems:20,items:hashSchema},
    evidence_ids:{type:"array",minItems:1,maxItems:20,items:idSchema},
    case_key:opaqueSchema}};
const remediationSchema = {type:"object",additionalProperties:false,
  required:["snapshot_id","finding_id","expected_finding_revision","rule","source_license_ref"],
  properties:{snapshot_id:idSchema,finding_id:hashSchema,
    expected_finding_revision:{type:"integer",minimum:0},
    rule:{enum:["remove_synthetic_canary","remove_fixture_eval"]},source_license_ref:opaqueSchema}};
const reportSchema = {type:"object",additionalProperties:false,
  properties:{asset_id:idSchema,job_ids:{type:"array",maxItems:50,items:idSchema},
    owner_ref:opaqueSchema,start:{type:"string"},end:{type:"string"}}};
const pentestPlanSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,
    tools:{type:"array",minItems:1,maxItems:4,uniqueItems:true,
      items:{enum:["gitleaks","osv","semgrep","trivy"]}}}};
const pentestStatusSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id"],properties:{asset_id:idSchema,grant_id:idSchema}};
const pentestRetestSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,snapshot_hash:hashSchema,
    expected_grant_revision:{type:"integer",minimum:0},max_attempts:{type:"integer",minimum:1,maximum:3},
    maximum_cost_cents:{const:0},finding_ids:{type:"array",maxItems:50,uniqueItems:true,items:hashSchema}}};
const pentestNotebookSchema = {type:"object",additionalProperties:false,required:["asset_id","grant_id"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema}};
const pentestDecisionSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","proposal_text"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,snapshot_hash:hashSchema,
    expected_grant_revision:{type:"integer",minimum:0},proposal_text:{type:"string",maxLength:16384}}};
const pentestValidationProposeSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id","hypothesis_id"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,hypothesis_id:hashSchema}};
const pentestValidationExecuteSchema = {type:"object",additionalProperties:false,
  required:["record_id"],properties:{record_id:idSchema}};
const pentestLabRunProposeSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","snapshot_id","scenario_id"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,
    scenario_id:{type:"string",pattern:"^[a-z0-9-]{1,64}$"}}};
const pentestLabRunExecuteSchema = {type:"object",additionalProperties:false,
  required:["record_id"],properties:{record_id:idSchema}};
const pentestCoverageSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id"],properties:{asset_id:idSchema,grant_id:idSchema}};
const pentestDecisionRecordSchema = {type:"object",additionalProperties:false,
  required:["asset_id","grant_id","notebook_hash","proposal_text"],
  properties:{asset_id:idSchema,grant_id:idSchema,snapshot_id:idSchema,snapshot_hash:hashSchema,
    expected_grant_revision:{type:"integer",minimum:0},notebook_hash:hashSchema,
    proposal_text:{type:"string",maxLength:16384}}};

export function createCyberCapabilityPackage(ports: CyberPackagePorts) {
  if(typeof ports?.read !== "function") throw Error("SECURITY_HOST_PORT_REQUIRED");
  const capabilities = [
    {...common,id:CONFIGURATION_CAPABILITY_ID,version:"1.0.0",name:"Evaluate supplied security configuration",
      description:"Evaluate five declared configuration controls offline. Unknown observations remain unknown; no live inspection or security guarantee.",
      inputs:{schema:snapshotSchema},outputs:{schema:{type:"object",required:["schema_version","ruleset","input_digest","checks","status","security_guarantee","result_digest"],properties:{schema_version:{const:1},ruleset:{const:"configuration-baseline-v1"},input_digest:hashSchema,checks:{type:"array",minItems:5,maxItems:5},status:{enum:["findings","incomplete","pass"]},security_guarantee:{const:false},result_digest:hashSchema}}},
      preconditions:["Host authorizes the supplied configuration snapshot"],sideEffects:[],risk:"low" as const,idempotency:"idempotent" as const,requiresApproval:false},
    ...readSpecs.map(([id])=>({...common,id,version:"2.0.0",name:id,description:"Read a server-selected security resource through a one-use delegation.",
      inputs:{schema:emptySchema},outputs:{},preconditions:["Current host authorization and exact one-use delegation"],
      risk:"medium" as const,sideEffects:[{kind:"read" as const,target:"security",reversible:true},{kind:"external_write" as const,target:"security-delegation",reversible:false}],
      requiresApproval:true,idempotency:"at-most-once" as const})),
    ...scanSpecs.map(([id,_tool,description])=>({...common,id,version:"1.0.0",name:id,
      description: description+". Submits a bounded zero-cost durable job; no retry, no external target and no security guarantee.",
      inputs:{schema:scanSchema},outputs:{schema:portOutput({state:{type:"string"},replayed:{type:"boolean"}},["state","replayed"])},
      preconditions:["Current host authorization, approved grant, verified snapshot and pinned server tool policy"],
      sideEffects:write("audit-job"),risk:"medium" as const,requiresApproval:true,idempotency:"idempotent" as const})),
    {...common,id:AUDIT_PREVIEW_CAPABILITY_ID,version:"1.0.0",name:"Preflight an authorized static audit",
      description:"Validate scope, grant and target with an existing server authorizer. No scanner runs and no budget is reserved.",
      inputs:{schema:previewSchema},outputs:{schema:portOutput({status:{const:"preflight_passed"},security_scan_executed:{const:false},budget_reserved:{const:false}})},
      preconditions:["Current host authorization, approved grant and server-selected asset"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"audit-preflight",reversible:true}],
      requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:AUDIT_SUBMIT_CAPABILITY_ID,version:"1.0.0",name:"Submit an authorized static audit job",
      description:"Admit a bounded zero-cost audit job through the existing server when release gates allow it. Idempotency key comes from the host context, never from the prompt.",
      inputs:{schema:submitSchema},outputs:{schema:portOutput({state:{type:"string"},replayed:{type:"boolean"}},["state","replayed"])},
      preconditions:["Current host authorization, approved grant, verified snapshot and tool policy"],
      risk:"medium" as const,sideEffects:write("audit-job"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:ASSET_READ_CAPABILITY_ID,version:"1.0.0",name:"Read one registered asset",
      description:"Read the minimized public record of one server-selected tenant asset. No target location, credential or content is returned.",
      inputs:{schema:assetReadSchema},outputs:{schema:portOutput({schema_version:{const:1},id:idSchema,tenant_id:opaqueSchema,target_ref:opaqueSchema,kind:{type:"string"},display_name:{type:"string"},state:{type:"string"},revision:{type:"integer",minimum:0},created_at:{type:"string"}},["id","kind","state","revision"])},
      preconditions:["Current host authorization and tenant-scoped asset"],
      risk:"low" as const,sideEffects:readEffect("asset"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:GRANT_READ_CAPABILITY_ID,version:"1.0.0",name:"Read one work grant",
      description:"Read one tenant-scoped work grant record with its state and proposal hash. No audit is started and no scope is widened.",
      inputs:{schema:grantReadSchema},outputs:{schema:portOutput({id:idSchema,asset_id:idSchema,state:{type:"string"},revision:{type:"integer",minimum:0},proposal_hash:hashSchema,expires_at:{type:"string"}},["id","asset_id","state","revision","proposal_hash"])},
      preconditions:["Current host authorization and tenant-scoped grant"],
      risk:"low" as const,sideEffects:readEffect("grant"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:SNAPSHOT_READ_CAPABILITY_ID,version:"1.0.0",name:"Read a verified snapshot manifest",
      description:"Read the manifest of one tenant snapshot after server-side integrity verification. Returns metadata and hashes, not file content.",
      inputs:{schema:snapshotReadSchema},outputs:{schema:portOutput({id:idSchema,asset_id:idSchema,grant_id:idSchema,manifest_hash:hashSchema,content_hash:hashSchema,coverage:{type:"string"},files:{type:"array",maxItems:20000}},["id","manifest_hash","content_hash","coverage","files"])},
      preconditions:["Current host authorization and intact tenant-scoped snapshot"],
      risk:"low" as const,sideEffects:readEffect("snapshot-manifest"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:FINDINGS_HISTORY_READ_CAPABILITY_ID,version:"1.0.0",name:"Read finding observation history",
      description:"Read a bounded history of observations for one tenant finding. Observations are not proof of exploitation or verified remediation.",
      inputs:{schema:findingHistorySchema},outputs:{schema:portOutput({finding:{type:"object"},observations:{type:"array",maxItems:100},next_cursor:{type:["string","null"]},notice:{type:"string"}},["finding","observations"])},
      preconditions:["Current host authorization and existing tenant-scoped finding"],
      risk:"low" as const,sideEffects:readEffect("finding-history"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:REPORT_READ_CAPABILITY_ID,version:"1.0.0",name:"Read an immutable report",
      description:"Read one existing redacted report. Coverage can be incomplete and no universal security guarantee is made.",
      inputs:{schema:reportReadSchema},outputs:{schema:portOutput({id:idSchema,security_guarantee:{const:false},coverage_status:{type:"string"},summary:{type:"object"}},["id","security_guarantee","coverage_status","summary"])},
      preconditions:["Current host authorization and existing tenant-scoped report"],
      risk:"low" as const,sideEffects:readEffect("report"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:AUDIT_INTEGRITY_READ_CAPABILITY_ID,version:"1.0.0",name:"Verify local audit chain integrity",
      description:"Run the existing local audit hash-chain verification for the tenant. Local integrity only; no external anchor is claimed.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({valid:{type:"boolean"},checked_events:{type:"integer",minimum:0}},["valid","checked_events"])},
      preconditions:["Current host authorization for the selected tenant"],
      risk:"low" as const,sideEffects:readEffect("audit-integrity"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:BUDGET_READ_CAPABILITY_ID,version:"1.0.0",name:"Read tenant budget summary",
      description:"Read the existing tenant budget summary. No reservation, settlement, provider call or plan change occurs.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({tenant_id:opaqueSchema,status:{type:"string"},currency:{const:"EUR"},security_controls_degraded:{const:false}},["status","currency","security_controls_degraded"])},
      preconditions:["Current host authorization for the selected tenant"],
      risk:"low" as const,sideEffects:readEffect("budget-summary"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:GOVERNANCE_SOURCES_READ_CAPABILITY_ID,version:"1.0.0",name:"Read dated legal source catalogue",
      description:"Read the curated legal source catalogue with its review date and bundle hash. Informational only: no compliance evaluation or verdict is produced.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({version:{type:"string"},observed_on:{type:"string"},review_valid_until:{type:"string"},source_bundle_hash:hashSchema,legal_certification:{const:false}},["version","review_valid_until","source_bundle_hash","legal_certification"])},
      preconditions:["Current host authorization for the selected tenant"],
      risk:"low" as const,sideEffects:readEffect("legal-source-catalogue"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:AGENT_MANIFESTS_READ_CAPABILITY_ID,version:"1.0.0",name:"Read agent manifest metadata",
      description:"Read the bounded list of agent manifests visible to the caller. No manifest is created, approved or delegated.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({manifests:{type:"array",maxItems:100},coverage:{type:"string"},general_executor:{const:false}},["manifests","coverage","general_executor"])},
      preconditions:["Current host authorization for the selected tenant"],
      risk:"low" as const,sideEffects:readEffect("agent-manifests"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:JOB_CANCEL_CAPABILITY_ID,version:"1.0.0",name:"Request cancellation of a job",
      description:"Request cancellation of one tenant-scoped job with its expected revision. Cancellation is cooperative; no retry and no external target.",
      inputs:{schema:jobCancelSchema},outputs:{schema:portOutput({id:idSchema,state:{type:"string"},revision:{type:"integer",minimum:0},cancel_requested:{type:"boolean"},result_hash:{type:["string","null"]}},["id","state","revision","cancel_requested"])},
      preconditions:["Current host authorization, expected job revision and approved cancellation policy"],
      risk:"medium" as const,sideEffects:write("audit-job"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:EVIDENCE_READ_CAPABILITY_ID,version:"1.0.0",name:"Read evidence custody metadata",
      description:"Read minimized metadata, hashes and custody state for one server-selected evidence item. No original content, no download and no security guarantee.",
      inputs:{schema:evidenceReadSchema},outputs:{schema:portOutput({id:idSchema,state:{type:"string"},revision:{type:"integer",minimum:0},redacted_sha256:hashSchema})},
      preconditions:["Current host authorization and tenant-scoped evidence item"],
      risk:"low" as const,sideEffects:readEffect("evidence-metadata"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:METRICS_READ_CAPABILITY_ID,version:"1.0.0",name:"Read tenant operations summary",
      description:"Read the existing bounded operations summary: job states, queue lag, coverage status and telemetry availability. No raw logs or secrets.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({tenant_id:opaqueSchema,coverage_status:{type:"string"},security_guarantee:{const:false}})},
      preconditions:["Current host authorization for the selected tenant"],
      risk:"low" as const,sideEffects:readEffect("operations-summary"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:INCIDENT_TIMELINE_READ_CAPABILITY_ID,version:"1.0.0",name:"Read incident timeline metadata",
      description:"Read one existing incident governance record with workflow state and hashed source references. No containment or notification is performed.",
      inputs:{schema:incidentTimelineSchema},outputs:{schema:portOutput({id:idSchema,kind:{const:"incident"},record_hash:hashSchema})},
      preconditions:["Current host authorization and existing tenant-scoped incident record"],
      risk:"low" as const,sideEffects:readEffect("governance-record"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:FRAUD_EVALUATE_CAPABILITY_ID,version:"1.0.0",name:"Evaluate a supplied message for fraud signals",
      description:"Normalize domains and record offline signals only. No link is visited, no message is sent, no payment or account action occurs, and identity is not determined.",
      inputs:{schema:fraudSchema},outputs:{schema:{...receiptSchema,required:["receiptRef","securityGuarantee","kind","state","signals"],
        properties:{...receiptSchema.properties,kind:{const:"fraud"},state:{const:"proposed"},signals:{type:"array",items:{type:"string"}},verdict:{const:"not_determined"}}}},
      preconditions:["Host selects the tenant and records the message as untrusted evidence"],
      risk:"low" as const,sideEffects:write("governance-record"),requiresApproval:false,idempotency:"at-most-once" as const},
    {...common,id:INCIDENT_OPEN_CAPABILITY_ID,version:"1.0.0",name:"Open an incident case from scoped evidence",
      description:"Create an incident case with idempotent case key and notification not evaluated. No containment, notification or external action occurs.",
      inputs:{schema:incidentSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,kind:{const:"incident"},workflow_state:{const:"detected"}}}},
      preconditions:["Host authorizes the tenant and references to existing tenant assets/evidence"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PRIVACY_REVIEW_CAPABILITY_ID,version:"1.0.0",name:"Prepare a privacy rights request for human review",
      description:"Create a privacy rights request record over tenant-scoped evidence. Execution is not started, backups are not reconciled and notification is not sent.",
      inputs:{schema:privacyReviewSchema},outputs:{schema:portOutput({id:idSchema,kind:{const:"privacy_request"},state:{const:"proposed"},record_hash:hashSchema})},
      preconditions:["Current host authorization and tenant-scoped evidence revisions"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:PRIVACY_BREACH_PREPARE_CAPABILITY_ID,version:"1.0.0",name:"Prepare a breach record for human review",
      description:"Record a breach preparation case with explicit unknown facts. No notification is sent and no legal deadline is inferred automatically.",
      inputs:{schema:privacyBreachSchema},outputs:{schema:portOutput({id:idSchema,kind:{const:"breach"},state:{const:"proposed"},record_hash:hashSchema})},
      preconditions:["Current host authorization and an existing tenant-scoped asset owner"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:REMEDIATION_PROPOSE_CAPABILITY_ID,version:"1.0.0",name:"Propose a supervised remediation plan",
      description:"Prepare a remediation plan for an authorized synthetic fixture. Candidate stays private; merge and deploy stay disabled.",
      inputs:{schema:remediationSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,kind:{const:"remediation"},merge_enabled:{const:false},deploy_enabled:{const:false}}}},
      preconditions:["Host authorizes the tenant, snapshot, finding and lab fixture scope"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:ASSET_REGISTER_CAPABILITY_ID,version:"1.0.0",name:"Register a configured asset",
      description:"Register one asset already configured for the tenant in server settings. No target, URL or credential comes from model input.",
      inputs:{schema:assetRegisterSchema},outputs:{schema:portOutput({id:idSchema,target_ref:opaqueSchema,kind:{type:"string"},state:{const:"registered"}})},
      preconditions:["Current host authorization and a server-configured target reference"],
      risk:"medium" as const,sideEffects:write("asset"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:NOTES_PROPOSE_CAPABILITY_ID,version:"1.0.0",name:"Propose a local review note",
      description:"Propose a zero-cost local review note bound to one server-selected resource and a host-held one-use delegation. No external effect occurs.",
      inputs:{schema:notesProposeSchema},outputs:{schema:portOutput({id:idSchema,state:{const:"proposed"},external_effect:{const:false},proposal_hash:hashSchema})},
      preconditions:["Current host authorization and host-held one-use notes.propose delegation"],
      risk:"medium" as const,sideEffects:write("effect-proposal"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:FINDINGS_TRIAGE_CAPABILITY_ID,version:"1.0.0",name:"Propose a finding triage decision",
      description:"Propose a human-reviewed finding action with expiry windows and reviewed evidence references. The proposal is not approved or applied automatically.",
      inputs:{schema:findingsTriageSchema},outputs:{schema:portOutput({id:idSchema,state:{const:"proposed"},proposal_hash:hashSchema})},
      preconditions:["Current host authorization, current finding revision and reviewed evidence"],
      risk:"medium" as const,sideEffects:write("review-proposal"),requiresApproval:true,idempotency:"at-most-once" as const},
    {...common,id:REPORT_GENERATE_CAPABILITY_ID,version:"1.0.0",name:"Generate a scoped security report",
      description:"Build an immutable, redacted report from existing jobs and evidence. Coverage can be incomplete; no universal security guarantee is made.",
      inputs:{schema:reportSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,coverage_status:{type:"string"},security_guarantee:{const:false}}}},
      preconditions:["Host selects the tenant and bounded report scope"],
      risk:"low" as const,sideEffects:write("report-artifact"),requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_PLAN_CAPABILITY_ID,version:"1.0.0",name:"Plan an autonomous static pentest campaign",
      description:"Order the allowed static scanners for an authorized asset, grant and snapshot. Read-only: no job, no scanner and no budget reservation.",
      inputs:{schema:pentestPlanSchema},outputs:{schema:portOutput({schema_version:{const:1},execution_gate:{enum:["open","blocked"]},plan_hash:hashSchema,steps:{type:"array",minItems:1,maxItems:4},security_guarantee:{const:false}},["schema_version","execution_gate","plan_hash","steps"])},
      preconditions:["Current host authorization, approved grant, verified snapshot and static_read profile only"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-plan",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_SUBMIT_CAPABILITY_ID,version:"1.0.0",name:"Submit the next static pentest step",
      description:"Admit the next pending scanner job through the existing queue when the server release gate allows it. The idempotency key and scope come from the host context, never from the prompt.",
      inputs:{schema:pentestPlanSchema},outputs:{schema:portOutput({schema_version:{const:1},plan_hash:hashSchema,step:{type:"object"},job:{type:"object"},security_guarantee:{const:false}},["schema_version","plan_hash","step","job"])},
      preconditions:["Current host authorization, approved grant, verified snapshot, pinned tool policy and host idempotency key"],
      risk:"medium" as const,sideEffects:write("audit-job"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_STATUS_CAPABILITY_ID,version:"1.0.0",name:"Read static pentest campaign status",
      description:"Read bounded jobs, findings and validation hypotheses for one authorized asset and grant. Hypotheses are never confirmed exploitation and confirmed_exploitable is always zero.",
      inputs:{schema:pentestStatusSchema},outputs:{schema:portOutput({schema_version:{const:1},summary:{type:"object"},hypotheses:{type:"array",maxItems:50},next_actions:{type:"array"},security_guarantee:{const:false},autonomous_exploitation:{const:false}},["schema_version","summary","hypotheses"])},
      preconditions:["Current host authorization for tenant-scoped findings and jobs"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-status",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_RETEST_CAPABILITY_ID,version:"1.0.0",name:"Submit retest jobs for remediated findings",
      description:"Admit bounded zero-cost retest jobs for remediated findings against a newer verified snapshot. A retest job does not verify the fix by itself.",
      inputs:{schema:pentestRetestSchema},outputs:{schema:portOutput({schema_version:{const:1},count:{type:"integer",minimum:0,maximum:50},retest_jobs:{type:"array",maxItems:50},security_guarantee:{const:false}},["schema_version","count","retest_jobs"])},
      preconditions:["Current host authorization, approved grant, newer verified snapshot and remediated findings"],
      risk:"medium" as const,sideEffects:write("audit-job"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_NOTEBOOK_CAPABILITY_ID,version:"1.0.0",name:"Read the campaign notebook for an untrusted planner",
      description:"Build a minimized server-side notebook of scope, budget, steps, findings and allowed actions. No side effects and no target location or credential.",
      inputs:{schema:pentestNotebookSchema},outputs:{schema:portOutput({schema_version:{const:1},notebook_hash:hashSchema,allowed_actions:{type:"array",maxItems:5},security_guarantee:{const:false}},["schema_version","notebook_hash","allowed_actions"])},
      preconditions:["Current host authorization and tenant-scoped asset and grant"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-notebook",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_DECIDE_CAPABILITY_ID,version:"1.0.0",name:"Validate an untrusted model proposal against server state",
      description:"Parse one closed JSON proposal from untrusted model text and validate the requested action against server state. No side effects: the host calls the typed capability named in the decision.",
      inputs:{schema:pentestDecisionSchema},outputs:{schema:portOutput({schema_version:{const:1},decision:{enum:["execute","stop","needs_context","rejected"]},accepted:{type:"boolean"},requires_human_approval:{type:"boolean"},next_call:{type:["object","null"]},side_effects:{const:false},security_guarantee:{const:false}},["schema_version","decision","accepted","requires_human_approval","next_call"])},
      preconditions:["Current host authorization; model text is untrusted and carries no identity, target or scope"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-decision",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID,version:"1.0.0",name:"Propose a controlled lab validation of a pentest hypothesis",
      description:"Create a proposed governance record to test one server hypothesis on a synthetic lab twin. The server requires lab_mode, an allowlisted asset and a current hypothesis; a different human must review with reviewed evidence before execution. No network, no real credentials and no target code execution.",
      inputs:{schema:pentestValidationProposeSchema},outputs:{schema:portOutput({schema_version:{const:1},kind:{const:"pentest_validation"},state:{enum:["proposed","reviewed","executed_lab","stale_origin"]},revision:{type:"integer",minimum:0},record_hash:hashSchema,fields:{type:"object"}},["kind","state","revision","record_hash","fields"])},
      preconditions:["Current host authorization, current hypothesis, server lab_mode and allowlisted asset"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID,version:"1.0.0",name:"Execute a human-reviewed lab validation probe",
      description:"Run pure offline probes on the verified snapshot after a separate human reviewer approves the proposal with reviewed evidence. The server enforces a human principal, a current review and the lab allowlist. Results are synthetic_lab_only and never confirm production exploitation.",
      inputs:{schema:pentestValidationExecuteSchema},outputs:{schema:portOutput({schema_version:{const:1},kind:{const:"pentest_validation"},state:{const:"executed_lab"},revision:{type:"integer",minimum:0},record_hash:hashSchema,fields:{type:"object"}},["kind","state","revision","record_hash","fields"])},
      preconditions:["Current host authorization, separate human review with reviewed evidence, server lab_mode and allowlisted asset"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_ATTACK_CATALOG_CAPABILITY_ID,version:"1.0.0",name:"Read the synthetic lab attack catalog",
      description:"Read the declarative catalog of allowed synthetic lab techniques and scenarios. No probe runs, no network primitive and no exploit payload exists; production exploitation is never confirmed.",
      inputs:{schema:emptySchema},outputs:{schema:portOutput({schema_version:{const:1},policy_version:{type:"string"},catalog_hash:hashSchema,technique_count:{type:"integer",minimum:0,maximum:50},scenario_count:{type:"integer",minimum:0,maximum:10},lab_only:{const:true},external_network:{const:false},active_network_executed:{const:false},production_exploitation_confirmed:{const:false},security_guarantee:{const:false}},["schema_version","policy_version","catalog_hash","technique_count","scenario_count"])},
      preconditions:["Current host authorization for the selected tenant"],risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-attack-catalog",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID,version:"1.0.0",name:"Propose a closed synthetic lab scenario run",
      description:"Create a proposed governance record to run one closed synthetic scenario on a verified snapshot twin. The server requires lab_mode, an allowlisted asset and human review with reviewed evidence before execution. No network, no real credentials and no target code execution.",
      inputs:{schema:pentestLabRunProposeSchema},outputs:{schema:portOutput({schema_version:{const:1},kind:{const:"pentest_lab_run"},state:{enum:["proposed","reviewed","executed_lab","stale_origin"]},revision:{type:"integer",minimum:0},record_hash:hashSchema,fields:{type:"object"}},["kind","state","revision","record_hash","fields"])},
      preconditions:["Current host authorization, server lab_mode and allowlisted asset"],risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID,version:"1.0.0",name:"Execute a human-reviewed synthetic lab scenario",
      description:"Run pure offline probes for one closed scenario over the verified snapshot twin after a separate human reviewer approves with reviewed evidence. Results are synthetic_lab_only; active network execution and production exploitation stay false.",
      inputs:{schema:pentestLabRunExecuteSchema},outputs:{schema:portOutput({schema_version:{const:1},kind:{const:"pentest_lab_run"},state:{const:"executed_lab"},revision:{type:"integer",minimum:0},record_hash:hashSchema,fields:{type:"object"}},["kind","state","revision","record_hash","fields"])},
      preconditions:["Current host authorization, separate human review with reviewed evidence, server lab_mode and allowlisted asset"],risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"idempotent" as const},
    {...common,id:PENTEST_COVERAGE_CAPABILITY_ID,version:"1.0.0",name:"Read partial pentest coverage and impact summary",
      description:"Read a server-built coverage and impact projection for one authorized campaign. Coverage is partial and static-only; active network, exploit payloads and production impact are not executed.",
      inputs:{schema:pentestCoverageSchema},outputs:{schema:portOutput({schema_version:{const:1},coverage_status:{const:"partial_static_and_synthetic_lab_only"},report_digest:hashSchema,impact:{type:"object"},security_guarantee:{const:false},side_effects:{const:false}},["schema_version","coverage_status","report_digest","impact"])},
      preconditions:["Current host authorization for tenant-scoped findings and jobs"],risk:"low" as const,sideEffects:[{kind:"read" as const,target:"pentest-coverage",reversible:true}],requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:PENTEST_DECISION_RECORD_CAPABILITY_ID,version:"1.0.0",name:"Record a validated planner decision in canonical memory",
      description:"Recompute the closed decision from untrusted model text and persist only hashes, action and reason codes in the governance store. No raw reason text, no target, no command and no automatic execution.",
      inputs:{schema:pentestDecisionRecordSchema},outputs:{schema:portOutput({schema_version:{const:1},kind:{const:"pentest_decision"},state:{const:"proposed"},revision:{type:"integer",minimum:0},record_hash:hashSchema,fields:{type:"object"}},["kind","state","revision","record_hash","fields"])},
      preconditions:["Current host authorization, current notebook hash and untrusted model text"],risk:"low" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"idempotent" as const},
  ];

  function checkContext(ctx:CyberExecutionContext) {
    ctx.signal.throwIfAborted();
    if(!ctx.tenantId?.trim() || !ctx.actorId?.trim() || !ctx.idempotencyKey?.trim()) throw Error("SECURITY_CONTEXT_REQUIRED");
  }
  type Executor = (input:unknown,ctx:CyberExecutionContext)=>Promise<{outcome:"confirmed";output:unknown;externalRef?:string}>;
  const ID=/^[a-f0-9]{32}$/, HASH=/^[a-f0-9]{64}$/, OPAQUE=/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
  const isObject=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
  function closed(input:unknown, allowed: readonly string[]) {
    if(!isObject(input)) throw Error("SECURITY_CLOSED_INPUT");
    const keys=Reflect.ownKeys(input);
    if(keys.some(k=>typeof k!=="string"||!allowed.includes(k))) throw Error("SECURITY_CLOSED_INPUT");
    for(const key of keys){
      const descriptor=Object.getOwnPropertyDescriptor(input,key);
      if(!descriptor?.enumerable || !Object.hasOwn(descriptor,"value")) throw Error("SECURITY_CLOSED_INPUT");
    }
    return input;
  }
  function text(value:unknown,min:number,max:number){if(typeof value!=="string"||value.length<min||value.length>max)throw Error("SECURITY_INPUT_INVALID");return value;}
  function id(value:unknown){if(typeof value!=="string"||!ID.test(value))throw Error("SECURITY_INPUT_INVALID");return value;}
  function hash(value:unknown){if(typeof value!=="string"||!HASH.test(value))throw Error("SECURITY_INPUT_INVALID");return value;}
  function opaque(value:unknown){if(typeof value!=="string"||!OPAQUE.test(value))throw Error("SECURITY_INPUT_INVALID");return value;}
  function integer(value:unknown,min:number,max:number){if(!Number.isInteger(value)||(value as number)<min||(value as number)>max)throw Error("SECURITY_INPUT_INVALID");return value as number;}
  function timestamp(value:unknown){if(typeof value!=="string"||value.length>40||!/(Z|[+-]\d{2}:\d{2})$/.test(value)||!Number.isFinite(Date.parse(value)))throw Error("SECURITY_INPUT_INVALID");return value;}
  function list<T>(value:unknown,min:number,max:number,parse:(v:unknown)=>T):T[]{
    if(!Array.isArray(value)||value.length<min||value.length>max)throw Error("SECURITY_INPUT_INVALID");
    return value.map(parse);
  }
  function optional<T>(value:unknown,parse:(v:unknown)=>T):T|undefined{return value===undefined?undefined:parse(value);}
  function portResult(result:unknown,ctx:CyberExecutionContext){
    if(!isObject(result)) throw Error("SECURITY_RESULT_INVALID");
    if(result.tenantId!==ctx.tenantId || result.actorId!==ctx.actorId ||
      result.securityGuarantee!==false || typeof result.receiptRef!=="string" || !ID.test(result.receiptRef) ||
      !isObject(result.output)) throw Error("SECURITY_RESULT_SCOPE");
    return {output:result.output,externalRef:result.receiptRef};
  }
  function requirePort<T>(port:T|undefined):T { if(typeof port!=="function") throw Error("SECURITY_HOST_PORT_UNAVAILABLE"); return port; }
  function submitRequest(value:Record<string,unknown>,tool:AuditSubmitInput["tool"]):AuditSubmitInput{
    if(value.schema_version!==undefined&&value.schema_version!==1) throw Error("SECURITY_INPUT_INVALID");
    if(value.profile!==undefined&&value.profile!=="static_read") throw Error("SECURITY_INPUT_INVALID");
    if(value.maximum_cost_cents!==0) throw Error("SECURITY_INPUT_INVALID");
    const maxAttempts=integer(value.max_attempts,1,3);
    const expectedRevision=integer(value.expected_grant_revision,0,Number.MAX_SAFE_INTEGER);
    const snapshotHash=hash(value.snapshot_hash);
    return {schema_version:1 as const,asset_id:id(value.asset_id),grant_id:id(value.grant_id),snapshot_id:id(value.snapshot_id),
      snapshot_hash:snapshotHash,expected_grant_revision:expectedRevision,profile:"static_read" as const,
      tool,max_attempts:maxAttempts,maximum_cost_cents:0 as const};
  }
  function checkSubmissionOutput(result:unknown,ctx:CyberExecutionContext){
    const output=isObject(result)?result.output:undefined;
    if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||typeof output.replayed!=="boolean") throw Error("SECURITY_RESULT_INVALID");
    return portResult(result,ctx);
  }

  const PENTEST_TOOLS=["gitleaks","osv","semgrep","trivy"] as const;
  const PENTEST_STEP_STATES=["ready_to_submit","ready_but_release_gate_blocked","already_submitted","budget_exhausted"] as const;
  const PENTEST_ACTIONS=["plan","submit_next","retest","status","stop"] as const;
  const PENTEST_DECISIONS=["execute","stop","needs_context","rejected"] as const;
  const PENTEST_NEXT=["security.pentest.plan","security.pentest.submit","security.pentest.status.read","security.pentest.retest"] as const;
  const PENTEST_VALIDATION_STATES=["proposed","reviewed","executed_lab","stale_origin"] as const;
  const PENTEST_LAB_OUTCOMES=["lab_reproduced","lab_not_reproduced","lab_inconclusive","lab_refused_non_synthetic"] as const;
  const PENTEST_LAB_RUN_STATES=PENTEST_VALIDATION_STATES;
  const PENTEST_CATALOG_TECHNIQUE=/^AGT-[A-Z]{3}-[0-9]{3}$/;
  const PENTEST_SCENARIO=/^[a-z0-9-]{1,64}$/;
  function pentestTool(value:unknown):PentestTool{
    if(typeof value!=="string"||!PENTEST_TOOLS.includes(value as PentestTool))throw Error("SECURITY_INPUT_INVALID");
    return value as PentestTool;
  }
  function pentestPlanRequest(value:Record<string,unknown>):PentestPlanInput{
    const tools=optional(value.tools,v=>{const items=list(v,1,4,pentestTool);if(new Set(items).size!==items.length)throw Error("SECURITY_INPUT_INVALID");return items;});
    return {asset_id:id(value.asset_id),grant_id:id(value.grant_id),snapshot_id:id(value.snapshot_id),
      ...(tools===undefined?{}:{tools})};
  }
  function pentestJob(value:unknown,tenantId:string,assetId:string,grantId:string,snapshotId:string){
    if(!isObject(value)||typeof value.id!=="string"||!ID.test(value.id)||value.tenant_id!==tenantId||
      value.asset_id!==assetId||value.grant_id!==grantId||value.snapshot_id!==snapshotId||
      typeof value.replayed!=="boolean"||!JOB_STATES.includes(String(value.state) as typeof JOB_STATES[number])) throw Error("SECURITY_RESULT_INVALID");
    return value;
  }
  const executors:Record<string,Executor> = {
    [CONFIGURATION_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);
      const output=await evaluateConfiguration(input);
      ctx.signal.throwIfAborted();
      return {outcome:"confirmed",output};
    },
    [AUDIT_PREVIEW_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.auditPreview);
      const value=closed(input,["asset_id","grant_id","profile","requests","maximum_cost_cents"]);
      if(value.profile!=="static_read"||value.maximum_cost_cents!==0||!Number.isInteger(value.requests)||(value.requests as number)<1||(value.requests as number)>1000) throw Error("SECURITY_INPUT_INVALID");
      const request={asset_id:id(value.asset_id),grant_id:id(value.grant_id),profile:"static_read" as const,requests:value.requests as number,maximum_cost_cents:0 as const};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      if(!isObject(result?.output)||result.output.status!=="preflight_passed"||result.output.security_scan_executed!==false||result.output.budget_reserved!==false) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [AUDIT_SUBMIT_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.auditSubmit);
      if(!/^[A-Za-z0-9_-]{8,100}$/.test(ctx.idempotencyKey)) throw Error("SECURITY_CONTEXT_REQUIRED");
      const value=closed(input,["schema_version","asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","profile","tool","max_attempts","maximum_cost_cents"]);
      if(!["gitleaks","osv","semgrep","trivy"].includes(String(value.tool))) throw Error("SECURITY_INPUT_INVALID");
      const request=submitRequest(value,value.tool as AuditSubmitInput["tool"]);
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      return {outcome:"confirmed",...checkSubmissionOutput(result,ctx)};
    },
    [EVIDENCE_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.evidenceRead);
      const value=closed(input,["evidence_id"]);const evidenceId=id(value.evidence_id);
      const result=await port(ctx,{evidence_id:evidenceId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==evidenceId||output.tenant_id!==ctx.tenantId||
        typeof output.media_type!=="string"||typeof output.state!=="string"||
        !["quarantined","unreviewed","reviewed","purge_pending","deleted"].includes(output.state)||
        typeof output.legal_hold!=="boolean"||!Number.isInteger(output.revision)||(output.revision as number)<0||
        typeof output.redacted_sha256!=="string"||!HASH.test(output.redacted_sha256)||!Number.isInteger(output.redacted_bytes)||(output.redacted_bytes as number)<0||
        typeof output.custodian_ref!=="string"||typeof output.legal_basis_ref!=="string") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [METRICS_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.metricsRead);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.tenant_id!==ctx.tenantId||output.security_guarantee!==false||
        !["not_tested","incomplete","recorded_scope_only"].includes(String(output.coverage_status))||
        !isObject(output.job_states)||Object.keys(output.job_states).length>12||
        Object.values(output.job_states).some(v=>typeof v!=="number"||!Number.isInteger(v)||v<0)||
        !(output.queue_lag_seconds===null||(typeof output.queue_lag_seconds==="number"&&Number.isFinite(output.queue_lag_seconds)&&output.queue_lag_seconds>=0))||
        !isObject(output.telemetry)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [NOTES_PROPOSE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.notesPropose);
      const value=closed(input,["resource_id","category","text","flow_ids"]);
      if(!["review_required","remediation_candidate"].includes(String(value.category))) throw Error("SECURITY_INPUT_INVALID");
      const request:NotesProposeInput={resource_id:id(value.resource_id),category:value.category as NotesProposeInput["category"],text:text(value.text,5,500)};
      const flowIds=optional(value.flow_ids,v=>list(v,0,5,id));
      if(flowIds!==undefined) request.flow_ids=flowIds;
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.resource_id!==request.resource_id||
        output.category!==request.category||output.state!=="proposed"||output.external_effect!==false||
        output.revision!==0||typeof output.proposal_hash!=="string"||!HASH.test(output.proposal_hash)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [ASSET_REGISTER_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.assetRegister);
      const value=closed(input,["target_ref","kind","display_name"]);
      if(!["repository","directory","image","web"].includes(String(value.kind))) throw Error("SECURITY_INPUT_INVALID");
      const name=text(value.display_name,2,160);if(/[\x00-\x1f\x7f]/.test(name))throw Error("SECURITY_INPUT_INVALID");
      const request:AssetRegisterInput={target_ref:opaque(value.target_ref),kind:value.kind as AssetRegisterInput["kind"],display_name:name};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.tenant_id!==ctx.tenantId||
        output.target_ref!==request.target_ref||output.kind!==request.kind||output.display_name!==request.display_name||
        output.state!=="registered"||output.revision!==0) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [INCIDENT_TIMELINE_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.incidentTimelineRead);
      const value=closed(input,["record_id"]);const recordId=id(value.record_id);
      const result=await port(ctx,{record_id:recordId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==recordId||output.tenant_id!==ctx.tenantId||output.kind!=="incident"||
        !isObject(output.fields)||!["detected","triaged","contained","recovering","resolved"].includes(String(output.fields.workflow_state))||
        output.external_action!==false||typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PRIVACY_REVIEW_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.privacyReview);
      const value=closed(input,["action","targets","legal_basis_ref","purpose_ref"]);
      if(!["restrict","release_restriction","delete","export_metadata"].includes(String(value.action))) throw Error("SECURITY_INPUT_INVALID");
      const targets=list(value.targets,1,10,(item)=>{
        const target=closed(item,["evidence_id","expected_revision"]);
        return {evidence_id:id(target.evidence_id),expected_revision:integer(target.expected_revision,0,Number.MAX_SAFE_INTEGER)};
      });
      const request:PrivacyReviewInput={action:value.action as PrivacyReviewInput["action"],targets,legal_basis_ref:opaque(value.legal_basis_ref),purpose_ref:opaque(value.purpose_ref)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.tenant_id!==ctx.tenantId||
        output.kind!=="privacy_request"||output.state!=="proposed"||!isObject(output.fields)||
        output.fields.execution_status!=="not_executed"||output.fields.backups_reconciled!==false||
        output.external_action!==false||typeof output.record_hash!=="string"||!HASH.test(output.record_hash)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PRIVACY_BREACH_PREPARE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.privacyBreachPrepare);
      const value=closed(input,["resource_id","owner_ref","detected_at","awareness_at","personal_data","breach_confirmed","gdpr_role","risk","affected_count","category_refs"]);
      const tri=(v:unknown)=>["unknown","yes","no"].includes(String(v))?v as "unknown"|"yes"|"no":(()=>{throw Error("SECURITY_INPUT_INVALID");})();
      const request:PrivacyBreachPrepareInput={resource_id:id(value.resource_id),owner_ref:opaque(value.owner_ref),detected_at:timestamp(value.detected_at)};
      if(value.awareness_at!==undefined) request.awareness_at=timestamp(value.awareness_at);
      if(value.personal_data!==undefined) request.personal_data=tri(value.personal_data);
      if(value.breach_confirmed!==undefined) request.breach_confirmed=tri(value.breach_confirmed);
      if(value.gdpr_role!==undefined){if(!["unknown","controller","processor","both"].includes(String(value.gdpr_role)))throw Error("SECURITY_INPUT_INVALID");request.gdpr_role=value.gdpr_role as PrivacyBreachPrepareInput["gdpr_role"];}
      if(value.risk!==undefined){if(!["unknown","unlikely","risk","high"].includes(String(value.risk)))throw Error("SECURITY_INPUT_INVALID");request.risk=value.risk as PrivacyBreachPrepareInput["risk"];}
      if(value.affected_count!==undefined) request.affected_count=integer(value.affected_count,0,100000000);
      const categories=optional(value.category_refs,v=>list(v,0,10,opaque));
      if(categories!==undefined) request.category_refs=categories;
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.tenant_id!==ctx.tenantId||
        output.kind!=="breach"||output.state!=="proposed"||!isObject(output.fields)||output.fields.notification_sent!==false||
        typeof output.fields.source_bundle_hash!=="string"||!HASH.test(output.fields.source_bundle_hash)||
        output.external_action!==false||typeof output.record_hash!=="string"||!HASH.test(output.record_hash)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [ASSET_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.assetRead);
      const value=closed(input,["asset_id"]);const assetId=id(value.asset_id);
      const result=await port(ctx,{asset_id:assetId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.id!==assetId||output.tenant_id!==ctx.tenantId||
        output.target_ref===undefined||opaque(output.target_ref)!==output.target_ref||
        !["repository","directory","image","web"].includes(String(output.kind))||
        typeof output.display_name!=="string"||!["registered","disabled"].includes(String(output.state))||
        !Number.isInteger(output.revision)||(output.revision as number)<0||typeof output.created_at!=="string") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [GRANT_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.grantRead);
      const value=closed(input,["grant_id"]);const grantId=id(value.grant_id);
      const result=await port(ctx,{grant_id:grantId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==grantId||output.tenant_id!==ctx.tenantId||
        typeof output.asset_id!=="string"||!ID.test(output.asset_id)||
        !["proposed","approved","revoked"].includes(String(output.state))||
        !Number.isInteger(output.revision)||(output.revision as number)<0||
        typeof output.proposal_hash!=="string"||!HASH.test(output.proposal_hash)||typeof output.expires_at!=="string") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [SNAPSHOT_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.snapshotRead);
      const value=closed(input,["snapshot_id"]);const snapshotId=id(value.snapshot_id);
      const result=await port(ctx,{snapshot_id:snapshotId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==snapshotId||output.tenant_id!==ctx.tenantId||
        typeof output.asset_id!=="string"||!ID.test(output.asset_id)||
        typeof output.grant_id!=="string"||!ID.test(output.grant_id)||
        typeof output.manifest_hash!=="string"||!HASH.test(output.manifest_hash)||
        typeof output.content_hash!=="string"||!HASH.test(output.content_hash)||
        !["partial","captured_local_files"].includes(String(output.coverage))||
        !Array.isArray(output.files)||output.files.length>20000||output.files.some(f=>!isObject(f))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [FINDINGS_HISTORY_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.findingHistoryRead);
      const value=closed(input,["finding_id","limit","after"]);const findingId=hash(value.finding_id);
      const limit=value.limit===undefined?50:integer(value.limit,1,100);
      const after=optional(value.after,id);
      const result=await port(ctx,{finding_id:findingId,limit,...(after===undefined?{}:{after})});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||!isObject(output.finding)||output.finding.id!==findingId||typeof output.finding.state!=="string"||
        !Array.isArray(output.observations)||output.observations.length>100||output.observations.some(o=>!isObject(o))||
        !(output.next_cursor===null||(typeof output.next_cursor==="string"&&ID.test(output.next_cursor)))||
        typeof output.notice!=="string") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [REPORT_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.reportRead);
      const value=closed(input,["report_id"]);const reportId=id(value.report_id);
      const result=await port(ctx,{report_id:reportId});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==reportId||output.tenant_id!==ctx.tenantId||
        output.security_guarantee!==false||typeof output.coverage_status!=="string"||!isObject(output.summary)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [AUDIT_INTEGRITY_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.integrityRead);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.valid!=="boolean"||
        !Number.isInteger(output.checked_events)||(output.checked_events as number)<0) throw Error("SECURITY_RESULT_INVALID");
      if(output.valid){
        if(typeof output.last_hash!=="string"||!HASH.test(output.last_hash)) throw Error("SECURITY_RESULT_INVALID");
      }else if(!Number.isInteger(output.failure_sequence)||(output.failure_sequence as number)<0) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [BUDGET_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.budgetRead);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.tenant_id!==ctx.tenantId||
        !["not_configured","policy_changed","frozen","exhausted","warning","available"].includes(String(output.status))||
        output.currency!=="EUR"||output.security_controls_degraded!==false) throw Error("SECURITY_RESULT_INVALID");
      if(output.status!=="not_configured"){
        if(typeof output.period!=="string"||output.provider_billing_connected!==false) throw Error("SECURITY_RESULT_INVALID");
        for(const key of ["cap_cents","fixed_commitment_cents","reserve_margin_cents","spent_cents","reserved_cents","available_cents","overrun_cents"])
          if(!Number.isInteger(output[key])||(output[key] as number)<0) throw Error("SECURITY_RESULT_INVALID");
      }
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [GOVERNANCE_SOURCES_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.governanceSourcesRead);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.legal_certification!==false||
        typeof output.source_bundle_hash!=="string"||!HASH.test(output.source_bundle_hash)||
        typeof output.version!=="string"||typeof output.observed_on!=="string"||typeof output.review_valid_until!=="string"||
        !Array.isArray(output.sources)||output.sources.length>50||output.sources.some(s=>!isObject(s))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [AGENT_MANIFESTS_READ_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.agentManifestsRead);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||!Array.isArray(output.manifests)||output.manifests.length>100||
        output.manifests.some(m=>!isObject(m))||typeof output.coverage!=="string"||output.general_executor!==false) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [JOB_CANCEL_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.jobCancel);
      const value=closed(input,["job_id","expected_revision"]);
      const request:JobCancelInput={job_id:id(value.job_id),expected_revision:integer(value.expected_revision,0,Number.MAX_SAFE_INTEGER)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.id!==request.job_id||output.tenant_id!==ctx.tenantId||
        !JOB_STATES.includes(String(output.state) as typeof JOB_STATES[number])||typeof output.tool!=="string"||
        !Number.isInteger(output.revision)||(output.revision as number)<0||typeof output.cancel_requested!=="boolean"||
        !(output.result_hash===null||(typeof output.result_hash==="string"&&HASH.test(output.result_hash)))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [FINDINGS_TRIAGE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.findingsTriage);
      const value=closed(input,["finding_id","expected_finding_revision","action","reason","evidence_ids","expires_at","retest_job_id","owner_ref","due_at","exposure","sensitivity"]);
      if(!["confirm","false_positive","accept_risk","suppress","mark_remediated","verify_fixed","set_context"].includes(String(value.action))) throw Error("SECURITY_INPUT_INVALID");
      const request:FindingsTriageInput={finding_id:hash(value.finding_id),expected_finding_revision:integer(value.expected_finding_revision,0,Number.MAX_SAFE_INTEGER),
        action:value.action as FindingsTriageInput["action"],reason:text(value.reason,5,1000),evidence_ids:list(value.evidence_ids,1,20,id)};
      const expiresAt=optional(value.expires_at,timestamp);if(expiresAt!==undefined) request.expires_at=expiresAt;
      const retest=optional(value.retest_job_id,id);if(retest!==undefined) request.retest_job_id=retest;
      const owner=optional(value.owner_ref,opaque);if(owner!==undefined) request.owner_ref=owner;
      const dueAt=optional(value.due_at,timestamp);if(dueAt!==undefined) request.due_at=dueAt;
      const exposure=optional(value.exposure,v=>{if(!["unknown","internal","public"].includes(String(v)))throw Error("SECURITY_INPUT_INVALID");return v as "unknown"|"internal"|"public";});if(exposure!==undefined) request.exposure=exposure;
      const sensitivity=optional(value.sensitivity,v=>{if(!["unknown","ordinary","sensitive"].includes(String(v)))throw Error("SECURITY_INPUT_INVALID");return v as "unknown"|"ordinary"|"sensitive";});if(sensitivity!==undefined) request.sensitivity=sensitivity;
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.tenant_id!==ctx.tenantId||
        output.finding_id!==request.finding_id||output.state!=="proposed"||output.revision!==0||
        typeof output.proposal_hash!=="string"||!HASH.test(output.proposal_hash)||!isObject(output.payload)||
        output.payload.action!==request.action) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [FRAUD_EVALUATE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.fraudEvaluate);
      const value=closed(input,["sender","reply_to","claimed_url","new_payment_destination_claimed","authentication_results_claim","evidence_ref"]);
      const request:FraudMessageInput={sender:text(value.sender,3,320),
        ...(value.reply_to===undefined?{}:{reply_to:text(value.reply_to,0,320)}),
        ...(value.claimed_url===undefined?{}:{claimed_url:text(value.claimed_url,0,2048)}),
        ...(value.new_payment_destination_claimed===undefined?{}:{new_payment_destination_claimed:(()=>{if(typeof value.new_payment_destination_claimed!=="boolean")throw Error("SECURITY_INPUT_INVALID");return value.new_payment_destination_claimed;})()}),
        ...(value.authentication_results_claim===undefined?{}:{authentication_results_claim:(()=>{if(!["not_provided","pass","fail"].includes(String(value.authentication_results_claim)))throw Error("SECURITY_INPUT_INVALID");return value.authentication_results_claim as FraudMessageInput["authentication_results_claim"];})()}),
        evidence_ref:opaque(value.evidence_ref)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const fields=result?.output?.fields;
      if(result?.output?.kind!=="fraud"||!isObject(fields)||fields.verdict!=="not_determined"||fields.network_visited!==false||fields.payment_or_blocking_action!==false||fields.deepfake!=="not_evaluated") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [INCIDENT_OPEN_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.incidentOpen);
      const value=closed(input,["resource_id","owner_ref","severity","event_sequences","finding_ids","evidence_ids","case_key"]);
      if(!Array.isArray(value.evidence_ids)||value.evidence_ids.length<1||value.evidence_ids.length>20) throw Error("SECURITY_INPUT_INVALID");
      const evidence_ids=value.evidence_ids.map(id);
      const event_sequences=optional(value.event_sequences,(v)=>{if(!Array.isArray(v)||v.length>20||v.some(x=>!Number.isInteger(x)||(x as number)<0||(x as number)>100000))throw Error("SECURITY_INPUT_INVALID");return v as number[];});
      const finding_ids=optional(value.finding_ids,(v)=>{if(!Array.isArray(v)||v.length>20||v.some(x=>typeof x!=="string"||!HASH.test(x)))throw Error("SECURITY_INPUT_INVALID");return v as string[];});
      if(value.severity!==undefined&&!["unknown","low","medium","high","critical"].includes(String(value.severity))) throw Error("SECURITY_INPUT_INVALID");
      if(typeof value.owner_ref!=="string"||!OPAQUE.test(value.owner_ref)||typeof value.case_key!=="string"||!OPAQUE.test(value.case_key)) throw Error("SECURITY_INPUT_INVALID");
      const request:IncidentOpenInput={resource_id:id(value.resource_id),owner_ref:value.owner_ref,evidence_ids,case_key:value.case_key,
        ...(value.severity===undefined?{}:{severity:value.severity as IncidentOpenInput["severity"]}),
        ...(event_sequences===undefined?{}:{event_sequences}),
        ...(finding_ids===undefined?{}:{finding_ids})};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const fields=result?.output?.fields;
      if(result?.output?.kind!=="incident"||!isObject(fields)||fields.workflow_state!=="detected"||fields.regulatory_notification!=="not_evaluated") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [REMEDIATION_PROPOSE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.remediationPropose);
      const value=closed(input,["snapshot_id","finding_id","expected_finding_revision","rule","source_license_ref"]);
      if(!Number.isInteger(value.expected_finding_revision)||(value.expected_finding_revision as number)<0) throw Error("SECURITY_INPUT_INVALID");
      if(!["remove_synthetic_canary","remove_fixture_eval"].includes(String(value.rule))) throw Error("SECURITY_INPUT_INVALID");
      if(typeof value.finding_id!=="string"||!HASH.test(value.finding_id)||typeof value.source_license_ref!=="string"||!OPAQUE.test(value.source_license_ref)) throw Error("SECURITY_INPUT_INVALID");
      const request:RemediationProposeInput={snapshot_id:id(value.snapshot_id),finding_id:value.finding_id,expected_finding_revision:value.expected_finding_revision as number,
        rule:value.rule as RemediationProposeInput["rule"],source_license_ref:value.source_license_ref};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const fields=result?.output?.fields;
      if(result?.output?.kind!=="remediation"||!isObject(fields)||fields.merge_enabled!==false||fields.deploy_enabled!==false) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [REPORT_GENERATE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.reportGenerate);
      const value=closed(input,["asset_id","job_ids","owner_ref","start","end"]);
      const job_ids=optional(value.job_ids,(v)=>{if(!Array.isArray(v)||v.length>50||v.some(x=>typeof x!=="string"||!ID.test(x)))throw Error("SECURITY_INPUT_INVALID");return v as string[];});
      const request:ReportGenerateInput={
        ...(value.asset_id===undefined?{}:{asset_id:id(value.asset_id)}),
        ...(job_ids===undefined?{}:{job_ids}),
        ...(value.owner_ref===undefined?{}:{owner_ref:opaque(value.owner_ref)}),
        ...(value.start===undefined?{}:{start:timestamp(value.start)}),
        ...(value.end===undefined?{}:{end:timestamp(value.end)}),
      };
      if((request.start===undefined)!==(request.end===undefined)) throw Error("SECURITY_INPUT_INVALID");
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=result?.output;
      if(!isObject(output)||typeof output.id!=="string"||!ID.test(output.id)||output.security_guarantee!==false||typeof output.coverage_status!=="string"||!isObject(output.summary)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_PLAN_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestPlan);
      const value=closed(input,["asset_id","grant_id","snapshot_id","tools"]);
      const request=pentestPlanRequest(value);
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.security_guarantee!==false||
        output.autonomous_exploitation!==false||output.tenant_id!==ctx.tenantId||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        output.snapshot_id!==request.snapshot_id||output.profile!=="static_read"||
        !["open","blocked"].includes(String(output.execution_gate))||
        typeof output.plan_hash!=="string"||!HASH.test(output.plan_hash)||
        !Array.isArray(output.steps)||output.steps.length<1||output.steps.length>4||
        output.steps.some(step=>!isObject(step)||typeof step.tool!=="string"||
          !PENTEST_TOOLS.includes(step.tool as PentestTool)||
          (request.tools!==undefined&&!request.tools.includes(step.tool as PentestTool))||
          !PENTEST_STEP_STATES.includes(String(step.status) as typeof PENTEST_STEP_STATES[number])||
          !Number.isInteger(step.order))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_SUBMIT_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestSubmit);
      if(!/^[A-Za-z0-9_-]{8,100}$/.test(ctx.idempotencyKey)) throw Error("SECURITY_CONTEXT_REQUIRED");
      const value=closed(input,["asset_id","grant_id","snapshot_id","tools"]);
      const request=pentestPlanRequest(value);
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const step=isObject(output)?output.step:undefined;
      if(!isObject(output)||output.schema_version!==1||output.security_guarantee!==false||
        typeof output.plan_hash!=="string"||!HASH.test(output.plan_hash)||
        !isObject(step)||typeof step.tool!=="string"||!PENTEST_TOOLS.includes(step.tool as PentestTool)||
        (request.tools!==undefined&&!request.tools.includes(step.tool as PentestTool))||
        !isObject(output.job)) throw Error("SECURITY_RESULT_INVALID");
      pentestJob(output.job,ctx.tenantId,request.asset_id,request.grant_id,request.snapshot_id);
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_STATUS_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestStatus);
      const value=closed(input,["asset_id","grant_id"]);
      const request={asset_id:id(value.asset_id),grant_id:id(value.grant_id)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const summary=isObject(output)?output.summary:undefined;
      if(!isObject(output)||output.schema_version!==1||output.tenant_id!==ctx.tenantId||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        !["open","blocked"].includes(String(output.execution_gate))||
        output.security_guarantee!==false||output.autonomous_exploitation!==false||
        output.validation_is_human_authorized!==true||!isObject(summary)||
        summary.confirmed_exploitable!==0||!Number.isInteger(summary.findings)||(summary.findings as number)<0||
        !Array.isArray(output.hypotheses)||output.hypotheses.length>50||
        output.hypotheses.some(h=>!isObject(h)||h.confirmed!==false||h.exploitation!=="unknown"||
          h.autonomous_validation!==false||h.requires_human_authorized_validation!==true)||
        !Array.isArray(output.next_actions)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_RETEST_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestRetest);
      const value=closed(input,["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","max_attempts","maximum_cost_cents","finding_ids"]);
      if(value.maximum_cost_cents!==undefined&&value.maximum_cost_cents!==0) throw Error("SECURITY_INPUT_INVALID");
      const findingIds=optional(value.finding_ids,v=>{const items=list(v,0,50,hash);if(new Set(items).size!==items.length)throw Error("SECURITY_INPUT_INVALID");return items;});
      const maxAttempts=optional(value.max_attempts,v=>integer(v,1,3));
      const request:PentestRetestInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        snapshot_id:id(value.snapshot_id),snapshot_hash:hash(value.snapshot_hash),
        expected_grant_revision:integer(value.expected_grant_revision,0,Number.MAX_SAFE_INTEGER),
        maximum_cost_cents:0,...(maxAttempts===undefined?{}:{max_attempts:maxAttempts}),
        ...(findingIds===undefined?{}:{finding_ids:findingIds})};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.security_guarantee!==false||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        output.snapshot_id!==request.snapshot_id||!Array.isArray(output.retest_jobs)||
        output.retest_jobs.length>50||output.count!==output.retest_jobs.length||
        output.retest_jobs.some(item=>{
          if(!isObject(item)||typeof item.finding_id!=="string"||!HASH.test(item.finding_id)||
            typeof item.tool!=="string"||!PENTEST_TOOLS.includes(item.tool as PentestTool)||
            (request.finding_ids!==undefined&&!request.finding_ids.includes(item.finding_id))||
            !isObject(item.job)) return true;
          try{pentestJob(item.job,ctx.tenantId,request.asset_id,request.grant_id,request.snapshot_id);}catch{return true;}
          return false;
        })) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_NOTEBOOK_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestNotebook);
      const value=closed(input,["asset_id","grant_id","snapshot_id"]);
      const snapshotId=optional(value.snapshot_id,id);
      const request:PentestNotebookInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        ...(snapshotId===undefined?{}:{snapshot_id:snapshotId})};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.tenant_id!==ctx.tenantId||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        output.security_guarantee!==false||output.autonomous_exploitation!==false||
        typeof output.notebook_hash!=="string"||!HASH.test(output.notebook_hash)||
        !Array.isArray(output.allowed_actions)||output.allowed_actions.length>5||
        output.allowed_actions.some(a=>typeof a!=="string"||!PENTEST_ACTIONS.includes(a as typeof PENTEST_ACTIONS[number]))||
        (request.snapshot_id!==undefined&&(!isObject(output.snapshot)||output.snapshot.snapshot_id!==request.snapshot_id))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_DECIDE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestDecide);
      const value=closed(input,["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","proposal_text"]);
      if(typeof value.proposal_text!=="string"||value.proposal_text.length>16384) throw Error("SECURITY_INPUT_INVALID");
      const snapshotId=optional(value.snapshot_id,id),snapshotHash=optional(value.snapshot_hash,hash);
      const revision=optional(value.expected_grant_revision,v=>integer(v,0,Number.MAX_SAFE_INTEGER));
      const request:PentestDecisionInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        proposal_text:value.proposal_text,
        ...(snapshotId===undefined?{}:{snapshot_id:snapshotId}),
        ...(snapshotHash===undefined?{}:{snapshot_hash:snapshotHash}),
        ...(revision===undefined?{}:{expected_grant_revision:revision})};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||output.tenant_id!==ctx.tenantId||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        output.proposal_not_trusted!==true||output.side_effects!==false||
        output.security_guarantee!==false||output.autonomous_exploitation!==false||
        typeof output.accepted!=="boolean"||typeof output.requires_human_approval!=="boolean"||
        !PENTEST_DECISIONS.includes(String(output.decision) as typeof PENTEST_DECISIONS[number])||
        (output.accepted===false&&output.decision!=="rejected")||
        (output.decision==="execute"&&output.next_call===null)||
        !(output.next_call===null||(isObject(output.next_call)&&
          PENTEST_NEXT.includes(String(output.next_call.capability) as typeof PENTEST_NEXT[number])))||
        (output.action!==null&&(typeof output.action!=="string"||!PENTEST_ACTIONS.includes(output.action as typeof PENTEST_ACTIONS[number])))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_VALIDATION_PROPOSE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestValidationPropose);
      const value=closed(input,["asset_id","grant_id","snapshot_id","hypothesis_id"]);
      const request:PentestValidationProposeInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        snapshot_id:id(value.snapshot_id),hypothesis_id:hash(value.hypothesis_id)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const fields=isObject(output)?output.fields:undefined;
      if(!isObject(output)||output.schema_version!==1||output.kind!=="pentest_validation"||
        output.tenant_id!==ctx.tenantId||typeof output.id!=="string"||!ID.test(output.id)||
        typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0||
        !PENTEST_VALIDATION_STATES.includes(String(output.state) as typeof PENTEST_VALIDATION_STATES[number])||
        !isObject(fields)||fields.asset_id!==request.asset_id||fields.grant_id!==request.grant_id||
        fields.snapshot_id!==request.snapshot_id||fields.hypothesis_id!==request.hypothesis_id||
        fields.target!=="synthetic_lab_twin_only"||fields.external_network!==false||
        fields.real_credentials!==false||fields.requires_human_review!==true||
        fields.human_review_evidence_required!==true||fields.production_impact!=="not_tested") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_VALIDATION_EXECUTE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestValidationExecute);
      const value=closed(input,["record_id"]);
      const request:PentestValidationExecuteInput={record_id:id(value.record_id)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const fields=isObject(output)?output.fields:undefined;
      const probeResult=isObject(fields)?fields.result:undefined;
      if(!isObject(output)||output.schema_version!==1||output.kind!=="pentest_validation"||
        output.tenant_id!==ctx.tenantId||output.id!==request.record_id||
        output.state!=="executed_lab"||typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0||!isObject(fields)||
        !isObject(probeResult)||
        !PENTEST_LAB_OUTCOMES.includes(String(probeResult.outcome) as typeof PENTEST_LAB_OUTCOMES[number])||
        typeof probeResult.result_digest!=="string"||!HASH.test(probeResult.result_digest)||
        fields.result_hash!==probeResult.result_digest||
        probeResult.synthetic_twin_only!==true||probeResult.external_network!==false||
        probeResult.real_credentials_used!==false||probeResult.code_executed_in_host!==false||
        probeResult.production_exploitation_confirmed!==false||probeResult.production_impact!=="not_tested"||
        (probeResult.outcome==="lab_reproduced"
          ? (probeResult.reproduced_in_synthetic_twin!==true||probeResult.confirmation_scope!=="synthetic_lab_only")
          : (probeResult.reproduced_in_synthetic_twin!==false||probeResult.confirmation_scope!=="none"))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_ATTACK_CATALOG_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestAttackCatalog);
      const value=closed(input,[]);if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
      const result=await port(ctx,{});ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      if(!isObject(output)||output.schema_version!==1||typeof output.policy_version!=="string"||
        typeof output.catalog_hash!=="string"||!HASH.test(output.catalog_hash)||
        output.lab_only!==true||output.external_network!==false||output.active_network_executed!==false||
        output.production_exploitation_confirmed!==false||output.security_guarantee!==false||
        !Array.isArray(output.techniques)||output.techniques.length<1||output.techniques.length>50||
        output.techniques.some(t=>!isObject(t)||typeof t.id!=="string"||!PENTEST_CATALOG_TECHNIQUE.test(t.id)||
          typeof t.tactic!=="string"||typeof t.probe!=="string"||t.lab_only!==true||t.network!==false||
          t.real_credentials!==false||t.code_execution!==false||t.destructive!==false||
          t.persistence_or_evasion!==false||t.requires_human_review!==true)||
        !Array.isArray(output.scenarios)||output.scenarios.length<1||output.scenarios.length>10||
        output.scenarios.some(s=>!isObject(s)||typeof s.id!=="string"||!PENTEST_SCENARIO.test(s.id)||
          !Array.isArray(s.probes)||s.probes.length<1||s.execution_mode!=="synthetic_in_memory_probe"||
          s.requires_human_review!==true)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_LAB_RUN_PROPOSE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestLabRunPropose);
      const value=closed(input,["asset_id","grant_id","snapshot_id","scenario_id"]);
      const request:PentestLabRunProposeInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        snapshot_id:id(value.snapshot_id),scenario_id:text(value.scenario_id,1,64)};
      if(!PENTEST_SCENARIO.test(request.scenario_id)) throw Error("SECURITY_INPUT_INVALID");
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const fields=isObject(output)?output.fields:undefined;
      if(!isObject(output)||output.schema_version!==1||output.kind!=="pentest_lab_run"||
        output.tenant_id!==ctx.tenantId||typeof output.id!=="string"||!ID.test(output.id)||
        typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0||
        !PENTEST_LAB_RUN_STATES.includes(String(output.state) as typeof PENTEST_LAB_RUN_STATES[number])||
        !isObject(fields)||fields.asset_id!==request.asset_id||fields.grant_id!==request.grant_id||
        fields.snapshot_id!==request.snapshot_id||fields.scenario_id!==request.scenario_id||
        fields.target!=="synthetic_lab_twin_only"||fields.execution_mode!=="synthetic_in_memory_probe"||
        fields.external_network!==false||fields.active_network_executed!==false||
        fields.real_credentials!==false||fields.destructive!==false||
        fields.requires_human_review!==true||fields.human_review_evidence_required!==true||
        fields.production_impact!=="not_tested") throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_LAB_RUN_EXECUTE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestLabRunExecute);
      const value=closed(input,["record_id"]);
      const request:PentestLabRunExecuteInput={record_id:id(value.record_id)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const fields=isObject(output)?output.fields:undefined;
      const labResult=isObject(fields)?fields.result:undefined;
      if(!isObject(output)||output.schema_version!==1||output.kind!=="pentest_lab_run"||
        output.tenant_id!==ctx.tenantId||output.id!==request.record_id||output.state!=="executed_lab"||
        typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0||!isObject(fields)||
        !isObject(labResult)||!PENTEST_LAB_OUTCOMES.includes(String(labResult.outcome) as typeof PENTEST_LAB_OUTCOMES[number])||
        typeof labResult.result_digest!=="string"||!HASH.test(labResult.result_digest)||
        fields.result_hash!==labResult.result_digest||labResult.execution_mode!=="synthetic_in_memory_probe"||
        labResult.synthetic_twin_only!==true||labResult.external_network!==false||
        labResult.active_network_executed!==false||labResult.real_credentials_used!==false||
        labResult.code_executed_in_host!==false||labResult.production_exploitation_confirmed!==false||
        labResult.production_impact!=="not_tested"||
        (labResult.outcome==="lab_reproduced"
          ? (labResult.reproduced_in_synthetic_twin!==true||labResult.confirmation_scope!=="synthetic_lab_only")
          : (labResult.reproduced_in_synthetic_twin!==false||labResult.confirmation_scope!=="none"))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_COVERAGE_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestCoverage);
      const value=closed(input,["asset_id","grant_id"]);
      const request:PentestCoverageInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id)};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const impact=isObject(output)?output.impact:undefined;
      if(!isObject(output)||output.schema_version!==1||output.tenant_id!==ctx.tenantId||
        output.asset_id!==request.asset_id||output.grant_id!==request.grant_id||
        output.coverage_status!=="partial_static_and_synthetic_lab_only"||
        typeof output.report_digest!=="string"||!HASH.test(output.report_digest)||
        output.security_guarantee!==false||output.side_effects!==false||output.autonomous_exploitation!==false||
        !isObject(impact)||impact.confirmed_exploitable!==0||impact.production_impact!=="not_tested"||
        impact.production_exploitation_confirmed!==false||!Array.isArray(output.tools)||
        !Array.isArray(output.techniques)||!Array.isArray(output.not_executed)) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [PENTEST_DECISION_RECORD_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.pentestDecisionRecord);
      const value=closed(input,["asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","notebook_hash","proposal_text"]);
      if(typeof value.proposal_text!=="string"||value.proposal_text.length>16384) throw Error("SECURITY_INPUT_INVALID");
      const snapshotId=optional(value.snapshot_id,id),snapshotHash=optional(value.snapshot_hash,hash);
      const revision=optional(value.expected_grant_revision,v=>integer(v,0,Number.MAX_SAFE_INTEGER));
      const request:PentestDecisionRecordInput={asset_id:id(value.asset_id),grant_id:id(value.grant_id),
        notebook_hash:hash(value.notebook_hash),proposal_text:value.proposal_text,
        ...(snapshotId===undefined?{}:{snapshot_id:snapshotId}),
        ...(snapshotHash===undefined?{}:{snapshot_hash:snapshotHash}),
        ...(revision===undefined?{}:{expected_grant_revision:revision})};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      const output=isObject(result)?result.output:undefined;
      const fields=isObject(output)?output.fields:undefined;
      const nextCall=isObject(fields)?fields.next_call:undefined;
      if(!isObject(output)||output.schema_version!==1||output.kind!=="pentest_decision"||
        output.tenant_id!==ctx.tenantId||typeof output.id!=="string"||!ID.test(output.id)||
        output.state!=="proposed"||typeof output.record_hash!=="string"||!HASH.test(output.record_hash)||
        !Number.isInteger(output.revision)||(output.revision as number)<0||!isObject(fields)||
        fields.asset_id!==request.asset_id||fields.grant_id!==request.grant_id||
        fields.notebook_hash!==request.notebook_hash||fields.proposal_not_trusted!==true||
        fields.side_effects_of_decision!==false||fields.security_guarantee!==false||
        fields.autonomous_exploitation!==false||typeof fields.accepted!=="boolean"||
        typeof fields.requires_human_approval!=="boolean"||
        typeof fields.proposal_sha256!=="string"||!HASH.test(fields.proposal_sha256)||
        !PENTEST_DECISIONS.includes(String(fields.decision) as typeof PENTEST_DECISIONS[number])||
        (fields.accepted===false&&fields.decision!=="rejected")||
        (fields.action!==null&&(typeof fields.action!=="string"||!PENTEST_ACTIONS.includes(fields.action as typeof PENTEST_ACTIONS[number])))||
        !(fields.next_call===null||(nextCall!==undefined&&isObject(nextCall)&&
          PENTEST_NEXT.includes(String(nextCall.capability) as typeof PENTEST_NEXT[number])))) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
  };
  for(const [id,capability] of readSpecs) executors[id]=async(input,ctx)=>{
    checkContext(ctx);
    const value=closed(input,[]);
    if(Reflect.ownKeys(value).length!==0) throw Error("SECURITY_CLOSED_INPUT");
    const result=await ports.read(ctx,capability);
    ctx.signal.throwIfAborted();
    if(result.tenantId!==ctx.tenantId || result.actorId!==ctx.actorId || result.capability!==capability ||
      result.securityGuarantee!==false || !ID.test(result.delegationId) ||
      !ID.test(result.resourceId) || !Array.isArray(result.items) || result.items.length>1000)
      throw Error("SECURITY_RESULT_SCOPE");
    return {outcome:"confirmed",output:result,externalRef:result.delegationId};
  };
  for(const [capabilityId,tool] of scanSpecs) executors[capabilityId]=async(input,ctx)=>{
    checkContext(ctx);const port=requirePort(ports.auditSubmit);
    if(!/^[A-Za-z0-9_-]{8,100}$/.test(ctx.idempotencyKey)) throw Error("SECURITY_CONTEXT_REQUIRED");
    const value=closed(input,["schema_version","asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","profile","max_attempts","maximum_cost_cents"]);
    const request=submitRequest(value,tool);
    const result=await port(ctx,request);ctx.signal.throwIfAborted();
    return {outcome:"confirmed",...checkSubmissionOutput(result,ctx)};
  };
  return {manifest:{packageName:"@agntia/ciberseguridad",version:PACKAGE_VERSION,contractVersion:1 as const,origin:"agntia-ciberseguridad",capabilities},executors};
}
