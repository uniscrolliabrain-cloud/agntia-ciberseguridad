import { evaluateConfiguration } from "./config-evaluation.js";

export const PACKAGE_VERSION = "0.1.0-alpha.5" as const;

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
}

export const CONFIGURATION_CAPABILITY_ID = "security.configuration.evaluate" as const;
export const AUDIT_PREVIEW_CAPABILITY_ID = "security.audit.preview" as const;
export const AUDIT_SUBMIT_CAPABILITY_ID = "security.audit.submit" as const;
export const FRAUD_EVALUATE_CAPABILITY_ID = "security.fraud.message.evaluate" as const;
export const INCIDENT_OPEN_CAPABILITY_ID = "security.incident.open" as const;
export const REMEDIATION_PROPOSE_CAPABILITY_ID = "security.remediation.propose" as const;
export const REPORT_GENERATE_CAPABILITY_ID = "security.report.generate" as const;

const readSpecs = [
  ["security.assets.read", "assets.read"],
  ["security.findings.read", "findings.read"],
  ["security.jobs.read", "jobs.read"],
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
const receiptSchema = {type:"object",required:["receiptRef","securityGuarantee"],
  properties:{receiptRef:idSchema,securityGuarantee:{const:false}}};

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
    {...common,id:AUDIT_PREVIEW_CAPABILITY_ID,version:"1.0.0",name:"Preflight an authorized static audit",
      description:"Validate scope, grant and target with an existing server authorizer. No scanner runs and no budget is reserved.",
      inputs:{schema:previewSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,status:{const:"preflight_passed"},security_scan_executed:{const:false},budget_reserved:{const:false}}}},
      preconditions:["Current host authorization, approved grant and server-selected asset"],
      risk:"low" as const,sideEffects:[{kind:"read" as const,target:"audit-preflight",reversible:true}],
      requiresApproval:false,idempotency:"idempotent" as const},
    {...common,id:AUDIT_SUBMIT_CAPABILITY_ID,version:"1.0.0",name:"Submit an authorized static audit job",
      description:"Admit a bounded zero-cost audit job through the existing server when release gates allow it. Idempotency key comes from the host context, never from the prompt.",
      inputs:{schema:submitSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,state:{type:"string"},replayed:{type:"boolean"}}}},
      preconditions:["Current host authorization, approved grant, verified snapshot and tool policy"],
      risk:"medium" as const,sideEffects:write("audit-job"),requiresApproval:true,idempotency:"idempotent" as const},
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
    {...common,id:REMEDIATION_PROPOSE_CAPABILITY_ID,version:"1.0.0",name:"Propose a supervised remediation plan",
      description:"Prepare a remediation plan for an authorized synthetic fixture. Candidate stays private; merge and deploy stay disabled.",
      inputs:{schema:remediationSchema},outputs:{schema:{...receiptSchema,properties:{...receiptSchema.properties,kind:{const:"remediation"},merge_enabled:{const:false},deploy_enabled:{const:false}}}},
      preconditions:["Host authorizes the tenant, snapshot, finding and lab fixture scope"],
      risk:"medium" as const,sideEffects:write("governance-record"),requiresApproval:true,idempotency:"at-most-once" as const},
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
  function optional<T>(value:unknown,parse:(v:unknown)=>T):T|undefined{return value===undefined?undefined:parse(value);}
  function portResult(result:unknown,ctx:CyberExecutionContext){
    if(!isObject(result)) throw Error("SECURITY_RESULT_INVALID");
    if(result.tenantId!==ctx.tenantId || result.actorId!==ctx.actorId ||
      result.securityGuarantee!==false || typeof result.receiptRef!=="string" || !ID.test(result.receiptRef) ||
      !isObject(result.output)) throw Error("SECURITY_RESULT_SCOPE");
    return {output:result.output,externalRef:result.receiptRef};
  }
  function requirePort<T>(port:T|undefined):T { if(typeof port!=="function") throw Error("SECURITY_HOST_PORT_UNAVAILABLE"); return port; }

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
      if(result?.output?.status!=="preflight_passed"||result.output.security_scan_executed!==false||result.output.budget_reserved!==false) throw Error("SECURITY_RESULT_INVALID");
      return {outcome:"confirmed",...portResult(result,ctx)};
    },
    [AUDIT_SUBMIT_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);const port=requirePort(ports.auditSubmit);
      if(!/^[A-Za-z0-9_-]{8,100}$/.test(ctx.idempotencyKey)) throw Error("SECURITY_CONTEXT_REQUIRED");
      const value=closed(input,["schema_version","asset_id","grant_id","snapshot_id","snapshot_hash","expected_grant_revision","profile","tool","max_attempts","maximum_cost_cents"]);
      if(value.schema_version!==undefined&&value.schema_version!==1) throw Error("SECURITY_INPUT_INVALID");
      if(value.profile!==undefined&&value.profile!=="static_read") throw Error("SECURITY_INPUT_INVALID");
      if(value.maximum_cost_cents!==0||!Number.isInteger(value.max_attempts)||(value.max_attempts as number)<1||(value.max_attempts as number)>3) throw Error("SECURITY_INPUT_INVALID");
      if(!Number.isInteger(value.expected_grant_revision)||(value.expected_grant_revision as number)<0) throw Error("SECURITY_INPUT_INVALID");
      if(typeof value.snapshot_hash!=="string"||!HASH.test(value.snapshot_hash)) throw Error("SECURITY_INPUT_INVALID");
      if(!["gitleaks","osv","semgrep","trivy"].includes(String(value.tool))) throw Error("SECURITY_INPUT_INVALID");
      const request={schema_version:1 as const,asset_id:id(value.asset_id),grant_id:id(value.grant_id),snapshot_id:id(value.snapshot_id),
        snapshot_hash:value.snapshot_hash,expected_grant_revision:value.expected_grant_revision as number,profile:"static_read" as const,
        tool:value.tool as AuditSubmitInput["tool"],max_attempts:value.max_attempts as number,maximum_cost_cents:0 as const};
      const result=await port(ctx,request);ctx.signal.throwIfAborted();
      if(!isObject(result?.output)||typeof result.output.id!=="string"||!ID.test(result.output.id)||typeof result.output.replayed!=="boolean") throw Error("SECURITY_RESULT_INVALID");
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
        evidence_ref:(()=>{if(typeof value.evidence_ref!=="string"||!OPAQUE.test(value.evidence_ref))throw Error("SECURITY_INPUT_INVALID");return value.evidence_ref;})()};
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
        ...(value.owner_ref===undefined?{}:{owner_ref:(()=>{if(typeof value.owner_ref!=="string"||!OPAQUE.test(value.owner_ref))throw Error("SECURITY_INPUT_INVALID");return value.owner_ref;})()}),
        ...(value.start===undefined?{}:{start:(()=>{if(typeof value.start!=="string"||!/(Z|[+-]\d{2}:\d{2})$/.test(value.start)||!Number.isFinite(Date.parse(value.start)))throw Error("SECURITY_INPUT_INVALID");return value.start;})()}),
        ...(value.end===undefined?{}:{end:(()=>{if(typeof value.end!=="string"||!/(Z|[+-]\d{2}:\d{2})$/.test(value.end)||!Number.isFinite(Date.parse(value.end)))throw Error("SECURITY_INPUT_INVALID");return value.end;})()}),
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
  return {manifest:{packageName:"@agntia/ciberseguridad",version:PACKAGE_VERSION,contractVersion:1 as const,origin:"agntia-ciberseguridad",capabilities},executors};
}
