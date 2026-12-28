import { evaluateConfiguration } from "./config-evaluation.js";

export const PACKAGE_VERSION = "0.1.0-alpha.7" as const;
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
