import { evaluateConfiguration } from "./config-evaluation.js";

export interface CyberExecutionContext {
  tenantId: string; actorId: string; idempotencyKey: string; signal: AbortSignal;
}
type ReadCapability = "assets.read" | "findings.read" | "jobs.read";
export interface GovernedReadResult {
  tenantId: string; actorId: string; capability: ReadCapability;
  delegationId: string; resourceId: string; items: readonly unknown[];
  securityGuarantee: false;
}
/** Trusted host port: reuse the existing CyberSdkBridge and identity resolver.
 * Never accept a credential, resource selector or delegation from model input. */
export interface CyberPackagePorts {
  read(ctx: CyberExecutionContext, capability: ReadCapability): Promise<GovernedReadResult>;
}
export const CONFIGURATION_CAPABILITY_ID = "security.configuration.evaluate" as const;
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
const common = {kind:"tool" as const,permissions:[],cost:{},retryable:false,compensatable:false,tags:["security","child-repository"]};
export function createCyberCapabilityPackage(ports: CyberPackagePorts) {
  if(typeof ports?.read !== "function") throw Error("SECURITY_HOST_PORT_REQUIRED");
  const capabilities = [
    {...common,id:CONFIGURATION_CAPABILITY_ID,version:"1.0.0",name:"Evaluate supplied security configuration",
      description:"Evaluate five declared configuration controls offline. Unknown observations remain unknown; no live inspection or security guarantee.",
      inputs:{schema:snapshotSchema},outputs:{schema:{type:"object",required:["schema_version","ruleset","input_digest","checks","status","security_guarantee","result_digest"],properties:{schema_version:{const:1},ruleset:{const:"configuration-baseline-v1"},input_digest:{type:"string",pattern:"^[a-f0-9]{64}$"},checks:{type:"array",minItems:5,maxItems:5},status:{enum:["findings","incomplete","pass"]},security_guarantee:{const:false},result_digest:{type:"string",pattern:"^[a-f0-9]{64}$"}}}},
      preconditions:["Host authorizes the supplied configuration snapshot"],sideEffects:[],risk:"low" as const,idempotency:"idempotent" as const,requiresApproval:false},
    ...readSpecs.map(([id])=>({...common,id,version:"2.0.0",name:id,description:"Read a server-selected security resource through a one-use delegation.",
      inputs:{schema:emptySchema},outputs:{},preconditions:["Current host authorization and exact one-use delegation"],
      risk:"medium" as const,sideEffects:[{kind:"read" as const,target:"security",reversible:true},{kind:"external_write" as const,target:"security-delegation",reversible:false}],
      requiresApproval:true,idempotency:"at-most-once" as const}))
  ];
  function checkContext(ctx:CyberExecutionContext) {
    ctx.signal.throwIfAborted();
    if(!ctx.tenantId?.trim() || !ctx.actorId?.trim() || !ctx.idempotencyKey?.trim()) throw Error("SECURITY_CONTEXT_REQUIRED");
  }
  type Executor = (input:unknown,ctx:CyberExecutionContext)=>Promise<{outcome:"confirmed";output:unknown;externalRef?:string}>;
  const executors:Record<string,Executor> = {
    [CONFIGURATION_CAPABILITY_ID]:async(input,ctx)=>{
      checkContext(ctx);
      const output=await evaluateConfiguration(input);
      ctx.signal.throwIfAborted();
      return {outcome:"confirmed",output};
    }
  };
  for(const [id,capability] of readSpecs) executors[id]=async(input,ctx)=>{
    checkContext(ctx);
    if(!input || typeof input!=="object" || Array.isArray(input) || Reflect.ownKeys(input).length!==0) throw Error("SECURITY_CLOSED_INPUT");
    const result=await ports.read(ctx,capability);
    ctx.signal.throwIfAborted();
    if(result.tenantId!==ctx.tenantId || result.actorId!==ctx.actorId || result.capability!==capability ||
      result.securityGuarantee!==false || !/^[a-f0-9]{32}$/.test(result.delegationId) ||
      !/^[a-f0-9]{32}$/.test(result.resourceId) || !Array.isArray(result.items) || result.items.length>1000)
      throw Error("SECURITY_RESULT_SCOPE");
    return {outcome:"confirmed",output:result,externalRef:result.delegationId};
  };
  return {manifest:{packageName:"@agntia/ciberseguridad",version:"0.1.0-alpha.3",contractVersion:1 as const,origin:"agntia-ciberseguridad",capabilities},executors};
}
