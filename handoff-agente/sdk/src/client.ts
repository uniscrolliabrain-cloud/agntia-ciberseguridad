import {asset,budget,closed as wireClosed,delegated,integer as wireInteger,job,object,page,id as wireId,tenant as wireTenant,str as wireStr,JOB_STATES,type Asset,type Budget,type DelegatedRead,type Job,type Page,type RecordValue} from './contracts.js';
export type ErrorKind='auth'|'forbidden'|'not_found'|'validation'|'conflict'|'unavailable'|'timeout'|'contract'|'reconciliation_required'|'unsupported'|'rate_limit';
export class CyberError extends Error{
 readonly kind:ErrorKind;readonly status:number;readonly retryable:boolean;readonly correlationId:string|null;
 constructor(kind:ErrorKind,status:number,retryable=false,correlationId:string|null=null){
  super(`Cyber middleware: ${kind}`);this.name='CyberError';
  this.kind=kind;this.status=status;this.retryable=retryable;this.correlationId=correlationId;
 }
}
function checked<T>(parse:()=>T):T{try{return parse();}catch{throw new CyberError('validation',422);}}
const closed=(...p:Parameters<typeof wireClosed>)=>checked(()=>wireClosed(...p));
const integer=(...p:Parameters<typeof wireInteger>)=>checked(()=>wireInteger(...p));
const id=(v:unknown)=>checked(()=>wireId(v));
const tenant=(v:unknown)=>checked(()=>wireTenant(v));
const str=(...p:Parameters<typeof wireStr>)=>checked(()=>wireStr(...p));
const iso=(v:unknown)=>checked(()=>{const s=wireStr(v);if(s.length>40||!/(?:Z|[+-]\d{2}:\d{2})$/.test(s)||!Number.isFinite(Date.parse(s)))throw Error('contract');return s;});
const hash=(v:unknown)=>checked(()=>wireStr(v,/^[a-f0-9]{64}$/));
const pentestTool=(v:unknown)=>checked(()=>{if(typeof v!=='string'||!['gitleaks','osv','semgrep','trivy'].includes(v))throw Error('contract');return v;});
const pentestTools=(v:unknown)=>v===undefined?undefined:checked(()=>{if(!Array.isArray(v)||v.length<1||v.length>4)throw Error('contract');const items=v.map(pentestTool);if(new Set(items).size!==items.length)throw Error('contract');return items;});
const PENTEST_VALIDATION_STATES=['proposed','reviewed','executed_lab','stale_origin'];
const PENTEST_LAB_OUTCOMES=['lab_reproduced','lab_not_reproduced','lab_inconclusive','lab_refused_non_synthetic'];
function checkPentestPlan(v:unknown,tenantId:string,assetId:string,grantId:string,snapshotId:string,tools:string[]|undefined):RecordValue{
 const r=object(v);const steps=r.steps;
 if(r.schema_version!==1||r.tenant_id!==tenantId||r.asset_id!==assetId||r.grant_id!==grantId||r.snapshot_id!==snapshotId||r.profile!=='static_read'||!['open','blocked'].includes(String(r.execution_gate))||r.security_guarantee!==false||r.autonomous_exploitation!==false||typeof r.plan_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.plan_hash)||!Array.isArray(steps)||steps.length<1||steps.length>4)throw Error('contract');
 for(const item of steps){const step=object(item);if(!Number.isInteger(step.order)||typeof step.tool!=='string'||!['gitleaks','osv','semgrep','trivy'].includes(step.tool)||(tools!==undefined&&!tools.includes(step.tool))||!['ready_to_submit','ready_but_release_gate_blocked','already_submitted','budget_exhausted'].includes(String(step.status)))throw Error('contract');}
 return r;
}
const opaque=(v:unknown)=>checked(()=>wireStr(v,/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/));
type Options={baseUrl:string;approvedOrigins:readonly string[];tenantId:string;credential:()=>string|Promise<string>;timeoutMs?:number;correlationId?:string;fetch?:typeof fetch};
export class CyberClient{
 #url:URL;#tenant:string;#credential:Options['credential'];#fetch:typeof fetch;#timeout:number;#correlationId:string|undefined;
 constructor(options:Options){if(typeof window!=='undefined')throw new CyberError('forbidden',403);let u:URL;try{u=new URL(options.baseUrl);}catch{throw new CyberError('validation',422);}if(!options.approvedOrigins.includes(u.origin)||u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname))))throw new CyberError('validation',422);if(options.correlationId!==undefined&&(typeof options.correlationId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(options.correlationId)))throw new CyberError('validation',422);this.#correlationId=options.correlationId;this.#url=u;this.#tenant=tenant(options.tenantId);this.#credential=options.credential;this.#fetch=options.fetch??fetch;this.#timeout=options.timeoutMs??5000;if(!Number.isInteger(this.#timeout)||this.#timeout<10||this.#timeout>30000)throw new CyberError('validation',422);}
 async #request<T>(method:'GET'|'POST',path:string,parse:(v:unknown)=>T,body?:unknown,extra?:Record<string,string>):Promise<T>{
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),this.#timeout);
  try{const token=await this.#credential();if(!/^[\x21-\x7E]{24,512}$/.test(token))throw new CyberError('auth',401);
   const headers:Record<string,string>={Authorization:`Bearer ${token}`,'X-Correlation-ID':this.#correlationId??crypto.randomUUID(),Accept:'application/json'};if(body!==undefined)headers['Content-Type']='application/json';if(extra)Object.assign(headers,extra);
   const response=await this.#fetch(new URL(`/v1/tenants/${this.#tenant}/${path}`,this.#url),{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',cache:'no-store',signal:controller.signal});
   if(!response.headers.get('content-type')?.includes('application/json'))throw new CyberError('contract',502);
   if(Number(response.headers.get('content-length')??0)>1048576){await response.body?.cancel();throw new CyberError('contract',502);}
   const reader=response.body?.getReader();if(!reader)throw new CyberError('contract',502);let size=0;const chunks:Uint8Array[]=[];
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1048576){await reader.cancel();throw new CyberError('contract',502);}chunks.push(value);}
   const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
   let value:unknown;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw new CyberError('contract',502);}
   if(!response.ok){const e=object(value);const corr=typeof e.correlation_id==='string'&&/^[0-9a-f-]{36}$/.test(e.correlation_id)?e.correlation_id:null;const kind:ErrorKind=e.reconciliation_required===true?'reconciliation_required':response.status===401?'auth':response.status===403?'forbidden':response.status===404?'not_found':response.status===409?'conflict':[400,422].includes(response.status)?'validation':response.status===424?'unsupported':response.status===429?'rate_limit':'unavailable';throw new CyberError(kind,response.status,e.retryable===true,corr);}
   try{return parse(value);}catch{throw new CyberError('contract',502);}
  }catch(e){if(e instanceof CyberError)throw e;throw new CyberError(method==='POST'?'reconciliation_required':controller.signal.aborted?'timeout':'unavailable',controller.signal.aborted?504:503);}finally{clearTimeout(timer);}
 }
 assets(options:unknown={}):Promise<Page<Asset>>{const p=closed(options,['after','limit']);const limit=p.limit===undefined?50:integer(p.limit,100);if(limit<1)throw new CyberError('validation',422);const after=p.after===undefined?'':id(p.after);return this.#request('GET',`assets?limit=${limit}&after=${after}`,v=>{const r=page(v,asset,/^[a-f0-9]{32}$/);if(r.items.some(a=>a.tenant_id!==this.#tenant))throw Error('contract');return r;});}
 job(value:string):Promise<Job>{return this.#request('GET',`jobs/${id(value)}`,v=>{const r=job(v);if(r.tenant_id!==this.#tenant||r.id!==value)throw Error('contract');return r;});}
 budget():Promise<Budget>{return this.#request('GET','budget',v=>{const r=budget(v);if(r.tenant_id!==this.#tenant)throw Error('contract');return r;});}
 outbox(consumerId:string,after=0):Promise<RecordValue>{return this.#request('GET',`outbox?consumer_id=${tenant(consumerId)}&after=${integer(after)}`,v=>{const r=closed(v,['events','next_after','delivery','consumer_id']);if(r.delivery!=='at_least_once'||r.consumer_id!==consumerId)throw Error('contract');if(!Array.isArray(r.events)||r.events.length>100)throw Error('contract');for(const e of r.events){const item=closed(e,['envelope','content_hash']);const env=object(item.envelope);if(env.tenant_id!==this.#tenant)throw Error('contract');id(env.id);integer(env.sequence);str(item.content_hash,/^[a-f0-9]{64}$/);}return r;});}
 ackOutbox(eventId:string,input:{consumer_id:string;content_hash:string}):Promise<{id:string;acknowledged:true;duplicate:boolean}>{const event=id(eventId);const p=closed(input,['consumer_id','content_hash']);tenant(p.consumer_id);str(p.content_hash,/^[a-f0-9]{64}$/);return this.#request('POST',`outbox/${event}/ack`,v=>{const r=closed(v,['id','acknowledged','duplicate']);if(r.id!==event||r.acknowledged!==true||typeof r.duplicate!=='boolean')throw Error('contract');return {id:event,acknowledged:true,duplicate:r.duplicate};},p);}
 findings(options:unknown={}):Promise<Page<RecordValue>>{const p=closed(options,['after','limit']);const limit=p.limit===undefined?50:integer(p.limit,100);if(limit<1)throw new CyberError('validation',422);const after=p.after===undefined?'':str(p.after,/^[a-f0-9]{64}$/);return this.#request('GET',`findings?limit=${limit}&after=${after}`,v=>page(v,x=>{const r=object(x);str(r.id,/^[a-f0-9]{64}$/);id(r.asset_id);str(r.state);integer(r.revision);const risk=object(r.risk);const score=risk.score===null?null:integer(risk.score,100);
const priority=str(risk.priority,/^(P[0-3]|needs_context)$/);
if((score===null)!==(priority==='needs_context')||typeof risk.context_complete!=='boolean'||risk.exploitation!=='unknown')throw Error('contract');
return {id:r.id,asset_id:r.asset_id,state:r.state,severity:str(r.severity,/^(info|low|medium|high|critical|unknown)$/),revision:r.revision,risk:{policy_version:str(risk.policy_version),score,priority,context_complete:risk.context_complete,exposure:str(risk.exposure),exploitation:'unknown'}};},/^[a-f0-9]{64}$/));}
 policy():Promise<RecordValue>{return this.#request('GET','agent/controls',v=>{const r=closed(v,['epoch','controls']);integer(r.epoch);if(!Array.isArray(r.controls)||r.controls.length>1000)throw Error('contract');return r;});}
 report(value:string):Promise<RecordValue>{return this.#request('GET',`reports/${id(value)}`,v=>{const r=object(v);if(r.tenant_id!==this.#tenant||r.id!==value)throw Error('contract');return r;});}
 auditPreview(input:unknown):Promise<RecordValue>{const p=closed(input,['asset_id','grant_id','profile','requests','maximum_cost_cents']);id(p.asset_id);id(p.grant_id);if(p.profile!=='static_read'||p.maximum_cost_cents!==0||integer(p.requests,1000)<1)throw new CyberError('validation',422);return this.#request('POST','audits/preview',v=>{const r=object(v);if(r.asset_id!==p.asset_id||r.grant_id!==p.grant_id||r.status!=='preflight_passed'||r.security_scan_executed!==false||r.budget_reserved!==false)throw Error('contract');return r;},p);}
 governedRead(input:{token:string;capability:'assets.read'|'findings.read'|'jobs.read';resource_id:string}):Promise<DelegatedRead>{const p=closed(input,['token','capability','resource_id']);str(p.token);id(p.resource_id);if(!['assets.read','findings.read','jobs.read'].includes(String(p.capability)))throw new CyberError('validation',422);return this.#request('POST','delegations/use',delegated,p);}
 submitAudit(input:unknown,idempotencyKey:string):Promise<Job&{replayed:boolean}>{
  const p=closed(input,['schema_version','asset_id','grant_id','snapshot_id','snapshot_hash','expected_grant_revision','tool','max_attempts','maximum_cost_cents','profile']);
  if(p.schema_version!==undefined&&p.schema_version!==1)throw new CyberError('validation',422);
  id(p.asset_id);id(p.grant_id);id(p.snapshot_id);str(p.snapshot_hash,/^[a-f0-9]{64}$/);integer(p.expected_grant_revision);
  if(!['gitleaks','osv','semgrep','trivy'].includes(String(p.tool))||p.maximum_cost_cents!==0)throw new CyberError('validation',422);
  if(!Number.isInteger(p.max_attempts)||(p.max_attempts as number)<1||(p.max_attempts as number)>3)throw new CyberError('validation',422);
  if(p.profile!==undefined&&p.profile!=='static_read')throw new CyberError('validation',422);
  if(typeof idempotencyKey!=='string'||!/^[A-Za-z0-9_-]{8,100}$/.test(idempotencyKey))throw new CyberError('validation',422);
  return this.#request('POST','audits',v=>{const r=job(v);const raw=object(v);if(typeof raw.replayed!=='boolean'||r.tenant_id!==this.#tenant)throw Error('contract');return {...r,replayed:raw.replayed};},p,{'Idempotency-Key':idempotencyKey});
 }
 cancelJob(value:string,expectedRevision:number):Promise<Job>{
  const target=id(value);if(!Number.isInteger(expectedRevision)||expectedRevision<0)throw new CyberError('validation',422);
  return this.#request('POST',`jobs/${target}/cancel`,v=>{const r=job(v);if(r.id!==value||r.tenant_id!==this.#tenant)throw Error('contract');return r;},{expected_revision:expectedRevision});
 }
 createManifest(input:unknown):Promise<RecordValue>{
  const p=closed(input,['schema_version','agent_binding','version','artifact_hash','provider','capabilities','resource_ids','data_classification','network','tool_ids','schema_ref']);
  if(p.schema_version!==undefined&&p.schema_version!==1)throw new CyberError('validation',422);
  tenant(p.agent_binding);tenant(p.version);str(p.artifact_hash,/^[a-f0-9]{64}$/);
  if(p.provider!==undefined&&!['self_hosted','external_declared'].includes(String(p.provider)))throw new CyberError('validation',422);
  if(p.data_classification!==undefined&&p.data_classification!=='redacted_metadata')throw new CyberError('validation',422);
  if(p.schema_ref!==undefined&&p.schema_ref!=='agntia.governed-read.v1')throw new CyberError('validation',422);
  if(p.network!==undefined&&(!Array.isArray(p.network)||p.network.length!==0))throw new CyberError('validation',422);
  const capabilities=Array.isArray(p.capabilities)&&p.capabilities.length>=1&&p.capabilities.length<=4&&p.capabilities.every(c=>['assets.read','findings.read','jobs.read','notes.propose'].includes(String(c)))?p.capabilities.map(String):null;
  const resources=Array.isArray(p.resource_ids)&&p.resource_ids.length>=1&&p.resource_ids.length<=20?p.resource_ids.map(r=>id(r)):null;
  const tools=p.tool_ids===undefined?[]:Array.isArray(p.tool_ids)&&p.tool_ids.length<=8?p.tool_ids.map(t=>id(t)):null;
  if(!capabilities||!resources||!tools)throw new CyberError('validation',422);
  return this.#request('POST','agents/manifests',v=>{const r=object(v);id(r.id);if(r.agent_binding!==p.agent_binding||r.state!=='pending_review'||r.revision!==0||typeof r.manifest_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.manifest_hash))throw Error('contract');return r;},
   {schema_version:p.schema_version,agent_binding:p.agent_binding,version:p.version,artifact_hash:p.artifact_hash,provider:p.provider,capabilities,resource_ids:resources,data_classification:p.data_classification,network:[],tool_ids:tools,schema_ref:p.schema_ref});
 }
 approveManifest(value:string,expectedRevision:number):Promise<RecordValue>{
  const target=id(value);if(!Number.isInteger(expectedRevision)||expectedRevision<0)throw new CyberError('validation',422);
  return this.#request('POST',`agents/manifests/${target}/approve`,v=>{const r=object(v);if(r.id!==target||r.state!=='approved'||r.revision!==expectedRevision+1)throw Error('contract');return r;},{expected_revision:expectedRevision});
 }
 issueDelegation(input:unknown):Promise<{id:string;token:string;expires_at:string;one_use:true;executor:'governed_read_only'}>{
  const p=closed(input,['manifest_id','capabilities','resource_ids','expires_at','parent_token']);id(p.manifest_id);
  const capabilities=Array.isArray(p.capabilities)&&p.capabilities.length>=1&&p.capabilities.length<=4&&p.capabilities.every(c=>['assets.read','findings.read','jobs.read','notes.propose'].includes(String(c)))?p.capabilities.map(String):null;
  const resources=Array.isArray(p.resource_ids)&&p.resource_ids.length>=1&&p.resource_ids.length<=20?p.resource_ids.map(r=>id(r)):null;
  if(!capabilities||!resources)throw new CyberError('validation',422);
  const expires=checked(()=>{const s=str(p.expires_at);if(!/(?:Z|[+-]\d{2}:\d{2})$/.test(s)||!Number.isFinite(Date.parse(s)))throw Error('contract');return s;});
  const parent=p.parent_token===undefined?undefined:str(p.parent_token);
  if(parent!==undefined&&(parent.length<50||parent.length>12000))throw new CyberError('validation',422);
  return this.#request('POST','delegations',v=>{const r=closed(v,['id','token','expires_at','one_use','executor']);id(r.id);const token=str(r.token);const returned=str(r.expires_at);
   if(token.length<50||token.length>12000||r.one_use!==true||r.executor!=='governed_read_only'||Date.parse(returned)!==Date.parse(expires))throw Error('contract');
   return {id:r.id as string,token,expires_at:returned,one_use:true as const,executor:'governed_read_only' as const};},
   {manifest_id:p.manifest_id,capabilities,resource_ids:resources,expires_at:expires,...(parent===undefined?{}:{parent_token:parent})});
 }
 revokeDelegation(value:string):Promise<{revoked:true;descendants_invalidated_on_use:true}>{
  const target=id(value);
  return this.#request('POST',`delegations/${target}/revoke`,v=>{const r=closed(v,['revoked','descendants_invalidated_on_use']);if(r.revoked!==true||r.descendants_invalidated_on_use!==true)throw Error('contract');return {revoked:true as const,descendants_invalidated_on_use:true as const};});
 }
 fraudObserve(input:unknown):Promise<RecordValue>{
  const p=closed(input,['sender','reply_to','claimed_url','new_payment_destination_claimed','authentication_results_claim','evidence_ref']);
  if(str(p.sender).length<3||str(p.sender).length>320)throw new CyberError('validation',422);if(p.reply_to!==undefined&&str(p.reply_to).length>320)throw new CyberError('validation',422);if(p.claimed_url!==undefined&&str(p.claimed_url).length>2048)throw new CyberError('validation',422);
  if(p.new_payment_destination_claimed!==undefined&&typeof p.new_payment_destination_claimed!=='boolean')throw new CyberError('validation',422);
  if(p.authentication_results_claim!==undefined&&!['not_provided','pass','fail'].includes(String(p.authentication_results_claim)))throw new CyberError('validation',422);
  tenant(p.evidence_ref);
  return this.#request('POST','fraud/observations',v=>{const r=this.#record(v);if(r.kind!=='fraud'||r.state!=='proposed'||!object(r.fields))throw Error('contract');const f=object(r.fields);if(f.verdict!=='not_determined'||f.network_visited!==false||f.payment_or_blocking_action!==false||f.deepfake!=='not_evaluated')throw Error('contract');return r;},p);
 }
 createIncident(input:unknown):Promise<RecordValue>{
  const p=closed(input,['resource_id','owner_ref','severity','event_sequences','finding_ids','evidence_ids','case_key']);
  id(p.resource_id);tenant(p.owner_ref);tenant(p.case_key);
  if(p.severity!==undefined&&!['unknown','low','medium','high','critical'].includes(String(p.severity)))throw new CyberError('validation',422);
  if(!Array.isArray(p.evidence_ids)||p.evidence_ids.length<1||p.evidence_ids.length>20)throw new CyberError('validation',422);
  const evidence=p.evidence_ids.map(x=>id(x));
  const sequences=p.event_sequences===undefined?undefined:Array.isArray(p.event_sequences)&&p.event_sequences.length<=20&&p.event_sequences.every(x=>Number.isInteger(x)&&(x as number)>=0&&(x as number)<=100000)?p.event_sequences:null;
  const findings=p.finding_ids===undefined?undefined:Array.isArray(p.finding_ids)&&p.finding_ids.length<=20&&p.finding_ids.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))?p.finding_ids:null;
  if(sequences===null||findings===null)throw new CyberError('validation',422);
  return this.#request('POST','incidents',v=>{const r=this.#record(v);const f=object(r.fields);if(r.kind!=='incident'||f.workflow_state!=='detected'||f.regulatory_notification!=='not_evaluated')throw Error('contract');return r;},
   {resource_id:p.resource_id,owner_ref:p.owner_ref,...(p.severity===undefined?{}:{severity:p.severity}),event_sequences:sequences??[],finding_ids:findings??[],evidence_ids:evidence,case_key:p.case_key});
 }
 remediationPlan(input:unknown):Promise<RecordValue>{
  const p=closed(input,['snapshot_id','finding_id','expected_finding_revision','rule','source_license_ref']);
  id(p.snapshot_id);str(p.finding_id,/^[a-f0-9]{64}$/);integer(p.expected_finding_revision);tenant(p.source_license_ref);
  if(!['remove_synthetic_canary','remove_fixture_eval'].includes(String(p.rule)))throw new CyberError('validation',422);
  return this.#request('POST','remediations',v=>{const r=this.#record(v);const f=object(r.fields);if(r.kind!=='remediation'||f.merge_enabled!==false||f.deploy_enabled!==false)throw Error('contract');return r;},p);
 }
 generateReport(input:unknown={}):Promise<RecordValue>{
  const p=closed(input,['asset_id','job_ids','owner_ref','start','end']);
  if(p.asset_id!==undefined)id(p.asset_id);if(p.owner_ref!==undefined)tenant(p.owner_ref);
  if(p.job_ids!==undefined&&(!Array.isArray(p.job_ids)||p.job_ids.length>50||!p.job_ids.every(x=>/^[a-f0-9]{32}$/.test(String(x)))))throw new CyberError('validation',422);
  for(const key of ['start','end'] as const)if(p[key]!==undefined){const s=str(p[key]);if(!/(?:Z|[+-]\d{2}:\d{2})$/.test(s)||!Number.isFinite(Date.parse(s)))throw new CyberError('validation',422);}
  if((p.start===undefined)!==(p.end===undefined))throw new CyberError('validation',422);
  const body={...(p.asset_id===undefined?{}:{asset_id:p.asset_id}),...(p.job_ids===undefined?{}:{job_ids:p.job_ids}),...(p.owner_ref===undefined?{}:{owner_ref:p.owner_ref}),...(p.start===undefined?{}:{start:p.start,end:p.end})};
  return this.#request('POST','reports',v=>{const r=object(v);id(r.id);if(r.tenant_id!==this.#tenant||r.security_guarantee!==false||typeof r.coverage_status!=='string'||!object(r.summary))throw Error('contract');return r;},body);
 }
 evidence(value:string):Promise<RecordValue>{
  const target=id(value);
  return this.#request('GET',`evidence/${target}`,v=>{const r=object(v);if(r.id!==target||r.tenant_id!==this.#tenant||typeof r.media_type!=='string'||typeof r.classification!=='string'||typeof r.state!=='string'||typeof r.redaction_status!=='string'||typeof r.redacted_sha256!=='string'||!/^[a-f0-9]{64}$/.test(r.redacted_sha256)||typeof r.redacted_bytes!=='number'||!Number.isInteger(r.redacted_bytes)||r.redacted_bytes<0||typeof r.legal_hold!=='boolean'||typeof r.created_at!=='string'||typeof r.expires_at!=='string'||typeof r.revision!=='number'||!Number.isInteger(r.revision)||typeof r.custodian_ref!=='string'||typeof r.legal_basis_ref!=='string')throw Error('contract');return r;});
 }
 operations():Promise<RecordValue>{
  return this.#request('GET','operations',v=>{const r=closed(v,['tenant_id','job_states','queue_lag_seconds','coverage_status','security_guarantee','telemetry']);if(r.tenant_id!==this.#tenant||r.security_guarantee!==false||!['not_tested','incomplete','recorded_scope_only'].includes(String(r.coverage_status))||!object(r.job_states)||!object(r.telemetry))throw Error('contract');if(!(r.queue_lag_seconds===null||(typeof r.queue_lag_seconds==='number'&&Number.isFinite(r.queue_lag_seconds)&&r.queue_lag_seconds>=0)))throw Error('contract');for(const count of Object.values(object(r.job_states)))if(typeof count!=='number'||!Number.isInteger(count)||count<0)throw Error('contract');return r;});
 }
 proposeNote(input:unknown):Promise<RecordValue>{
  const p=closed(input,['token','resource_id','category','text','flow_ids','expected_policy_hash']);
  const token=str(p.token);if(token.length<50||token.length>12000)throw new CyberError('validation',422);
  const resource=id(p.resource_id);if(!['review_required','remediation_candidate'].includes(String(p.category)))throw new CyberError('validation',422);
  const note=str(p.text);if(note.length<5||note.length>500)throw new CyberError('validation',422);
  const policy=hash(p.expected_policy_hash);
  const flows=p.flow_ids===undefined?[]:Array.isArray(p.flow_ids)&&p.flow_ids.length<=5?p.flow_ids.map(x=>id(x)):null;if(!flows)throw new CyberError('validation',422);
  const body={token,resource_id:resource,category:p.category,text:note,flow_ids:flows,expected_policy_hash:policy};
  return this.#request('POST','agent/effects/proposals',v=>{const r=object(v);if(typeof r.id!=='string'||!/^[a-f0-9]{32}$/.test(r.id)||r.resource_id!==resource||r.category!==p.category||r.state!=='proposed'||r.external_effect!==false||r.revision!==0||typeof r.proposal_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.proposal_hash))throw Error('contract');return r;},body);
 }
 registerAsset(input:unknown):Promise<Asset>{
  const p=closed(input,['target_ref','kind','display_name']);tenant(p.target_ref);if(!['repository','directory','image','web'].includes(String(p.kind)))throw new CyberError('validation',422);
  const name=str(p.display_name);if(name.length<2||name.length>160||[...name].some(c=>{const code=c.charCodeAt(0);return code<32||code===127;}))throw new CyberError('validation',422);
  return this.#request('POST','assets',v=>{const r=asset(v);if(r.tenant_id!==this.#tenant||r.target_ref!==p.target_ref||r.kind!==p.kind||r.display_name!==name||r.state!=='registered'||r.revision!==0)throw Error('contract');return r;},{target_ref:p.target_ref,kind:p.kind,display_name:name});
 }
 privacyRequest(input:unknown):Promise<RecordValue>{
  const p=closed(input,['action','targets','legal_basis_ref','purpose_ref']);if(!['restrict','release_restriction','delete','export_metadata'].includes(String(p.action)))throw new CyberError('validation',422);
  const legal=opaque(p.legal_basis_ref),purpose=opaque(p.purpose_ref);
  if(!Array.isArray(p.targets)||p.targets.length<1||p.targets.length>10)throw new CyberError('validation',422);
  const targets=p.targets.map(t=>{const x=closed(t,['evidence_id','expected_revision']);return {evidence_id:id(x.evidence_id),expected_revision:integer(x.expected_revision)};});
  return this.#request('POST','privacy/requests',v=>{const r=this.#record(v);const f=object(r.fields);if(r.kind!=='privacy_request'||r.state!=='proposed'||f.execution_status!=='not_executed'||f.backups_reconciled!==false||r.external_action!==false)throw Error('contract');return r;},{action:p.action,targets,legal_basis_ref:legal,purpose_ref:purpose});
 }
 prepareBreach(input:unknown):Promise<RecordValue>{
  const p=closed(input,['resource_id','owner_ref','detected_at','awareness_at','personal_data','breach_confirmed','gdpr_role','risk','affected_count','category_refs']);
  const resource=id(p.resource_id),owner=tenant(p.owner_ref),detected=iso(p.detected_at);
  const body:RecordValue={resource_id:resource,owner_ref:owner,detected_at:detected};
  if(p.awareness_at!==undefined)body.awareness_at=iso(p.awareness_at);
  for(const key of ['personal_data','breach_confirmed'] as const){if(p[key]!==undefined){if(!['unknown','yes','no'].includes(String(p[key])))throw new CyberError('validation',422);body[key]=p[key];}}
  if(p.gdpr_role!==undefined){if(!['unknown','controller','processor','both'].includes(String(p.gdpr_role)))throw new CyberError('validation',422);body.gdpr_role=p.gdpr_role;}
  if(p.risk!==undefined){if(!['unknown','unlikely','risk','high'].includes(String(p.risk)))throw new CyberError('validation',422);body.risk=p.risk;}
  if(p.affected_count!==undefined)body.affected_count=integer(p.affected_count,100000000);
  if(p.category_refs!==undefined){if(!Array.isArray(p.category_refs)||p.category_refs.length>10)throw new CyberError('validation',422);body.category_refs=p.category_refs.map(x=>opaque(x));}
  return this.#request('POST','privacy/breaches',v=>{const r=this.#record(v);const f=object(r.fields);if(r.kind!=='breach'||r.state!=='proposed'||f.notification_sent!==false||typeof f.source_bundle_hash!=='string'||!/^[a-f0-9]{64}$/.test(f.source_bundle_hash)||r.external_action!==false)throw Error('contract');return r;},body);
 }
 proposeReview(input:unknown):Promise<RecordValue>{
  const p=closed(input,['finding_id','expected_finding_revision','action','reason','evidence_ids','expires_at','retest_job_id','owner_ref','due_at','exposure','sensitivity']);
  const finding=hash(p.finding_id);
  if(!Number.isInteger(p.expected_finding_revision)||(p.expected_finding_revision as number)<0)throw new CyberError('validation',422);
  if(!['confirm','false_positive','accept_risk','suppress','mark_remediated','verify_fixed','set_context'].includes(String(p.action)))throw new CyberError('validation',422);
  const reason=str(p.reason);if(reason.length<5||reason.length>1000)throw new CyberError('validation',422);
  if(!Array.isArray(p.evidence_ids)||p.evidence_ids.length<1||p.evidence_ids.length>20)throw new CyberError('validation',422);
  const evidence=p.evidence_ids.map(x=>id(x));
  const body:RecordValue={finding_id:finding,expected_finding_revision:p.expected_finding_revision,action:p.action,reason,evidence_ids:evidence};
  if(p.expires_at!==undefined)body.expires_at=iso(p.expires_at);
  if(p.due_at!==undefined)body.due_at=iso(p.due_at);
  if(p.retest_job_id!==undefined)body.retest_job_id=id(p.retest_job_id);
  if(p.owner_ref!==undefined)body.owner_ref=tenant(p.owner_ref);
  if(p.exposure!==undefined){if(!['unknown','internal','public'].includes(String(p.exposure)))throw new CyberError('validation',422);body.exposure=p.exposure;}
  if(p.sensitivity!==undefined){if(!['unknown','ordinary','sensitive'].includes(String(p.sensitivity)))throw new CyberError('validation',422);body.sensitivity=p.sensitivity;}
  return this.#request('POST','reviews/proposals',v=>{const r=object(v);const payload=object(r.payload);if(typeof r.id!=='string'||!/^[a-f0-9]{32}$/.test(r.id)||r.tenant_id!==this.#tenant||r.finding_id!==finding||r.state!=='proposed'||r.revision!==0||typeof r.proposal_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.proposal_hash)||payload.action!==p.action)throw Error('contract');return r;},body);
 }
 governanceRecord(value:string):Promise<RecordValue>{
  const target=id(value);
  return this.#request('GET',`governance/records/${target}`,v=>{const r=this.#record(v);if(r.id!==target)throw Error('contract');return r;});
 }
 asset(value:string):Promise<Asset>{
  const target=id(value);
  return this.#request('GET',`assets/${target}`,v=>{const r=asset(v);if(r.id!==target||r.tenant_id!==this.#tenant)throw Error('contract');return r;});
 }
 grant(value:string):Promise<RecordValue>{
  const target=id(value);
  return this.#request('GET',`grants/${target}`,v=>{const r=object(v);if(r.id!==target||r.tenant_id!==this.#tenant||!['proposed','approved','revoked'].includes(String(r.state))||integer(r.revision)<0)throw Error('contract');id(r.asset_id);str(r.proposal_hash,/^[a-f0-9]{64}$/);str(r.expires_at);return r;});
 }
 snapshot(value:string):Promise<RecordValue>{
  const target=id(value);
  return this.#request('GET',`snapshots/${target}`,v=>{const r=object(v);if(r.id!==target||r.tenant_id!==this.#tenant||!['partial','captured_local_files'].includes(String(r.coverage)))throw Error('contract');id(r.asset_id);id(r.grant_id);str(r.manifest_hash,/^[a-f0-9]{64}$/);str(r.content_hash,/^[a-f0-9]{64}$/);if(!Array.isArray(r.files)||r.files.length>20000||r.files.some(f=>{try{object(f);return false;}catch{return true;}}))throw Error('contract');return r;});
 }
 findingHistory(findingId:string,options:unknown={}):Promise<RecordValue>{
  const finding=hash(findingId);const p=closed(options,['limit','after']);const limit=p.limit===undefined?50:integer(p.limit,100);if(limit<1)throw new CyberError('validation',422);const after=p.after===undefined?'':id(p.after);
  return this.#request('GET',`findings/${finding}/history?limit=${limit}&after=${after}`,v=>{const r=closed(v,['finding','observations','next_cursor','notice']);const f=object(r.finding);if(f.id!==finding||typeof f.state!=='string')throw Error('contract');if(!Array.isArray(r.observations)||r.observations.length>100)throw Error('contract');if(!(r.next_cursor===null||(typeof r.next_cursor==='string'&&/^[a-f0-9]{32}$/.test(r.next_cursor))))throw Error('contract');if(typeof r.notice!=='string')throw Error('contract');return r;});
 }
 auditIntegrity():Promise<RecordValue>{
  return this.#request('GET','audit/integrity',v=>{const r=closed(v,['valid','checked_events','last_hash','failure_sequence','limitation']);if(typeof r.valid!=='boolean')throw Error('contract');integer(r.checked_events);if(r.valid){str(r.last_hash,/^[a-f0-9]{64}$/);}else{integer(r.failure_sequence);}return r;});
 }
 governanceSources():Promise<RecordValue>{
  return this.#request('GET','governance/sources',v=>{const r=object(v);if(r.legal_certification!==false)throw Error('contract');str(r.source_bundle_hash,/^[a-f0-9]{64}$/);str(r.version);str(r.observed_on);str(r.review_valid_until);if(!Array.isArray(r.sources)||r.sources.length>50)throw Error('contract');return r;});
 }
 agentManifests():Promise<RecordValue>{
  return this.#request('GET','agents',v=>{const r=closed(v,['manifests','coverage','general_executor']);if(!Array.isArray(r.manifests)||r.manifests.length>100||r.general_executor!==false||typeof r.coverage!=='string')throw Error('contract');return r;});
 }
 pentestPlan(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','tools']);const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=id(p.snapshot_id);const tools=pentestTools(p.tools);
  return this.#request('POST','pentest/plans',v=>checkPentestPlan(v,this.#tenant,asset_id,grant_id,snapshot_id,tools),{asset_id,grant_id,snapshot_id,...(tools===undefined?{}:{tools})});
 }
 pentestSubmitNext(input:unknown,idempotencyKey:string):Promise<RecordValue>{
  if(typeof idempotencyKey!=='string'||!/^[A-Za-z0-9_-]{8,100}$/.test(idempotencyKey))throw new CyberError('validation',422);
  const p=closed(input,['asset_id','grant_id','snapshot_id','tools']);const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=id(p.snapshot_id);const tools=pentestTools(p.tools);
  return this.#request('POST','pentest/jobs',v=>{const r=object(v);if(r.schema_version!==1||r.security_guarantee!==false||typeof r.plan_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.plan_hash))throw Error('contract');const step=object(r.step);if(typeof step.tool!=='string'||!['gitleaks','osv','semgrep','trivy'].includes(step.tool)||(tools!==undefined&&!tools.includes(step.tool)))throw Error('contract');const j=object(r.job);id(j.id);if(j.tenant_id!==this.#tenant||j.asset_id!==asset_id||j.grant_id!==grant_id||j.snapshot_id!==snapshot_id||typeof j.replayed!=='boolean'||!JOB_STATES.includes(String(j.state) as typeof JOB_STATES[number]))throw Error('contract');return r;},{asset_id,grant_id,snapshot_id,...(tools===undefined?{}:{tools})},{'Idempotency-Key':idempotencyKey});
 }
 pentestStatus(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id']);const asset_id=id(p.asset_id),grant_id=id(p.grant_id);
  return this.#request('GET',`pentest/status?asset_id=${asset_id}&grant_id=${grant_id}`,v=>{const r=object(v);const s=object(r.summary);if(r.schema_version!==1||r.tenant_id!==this.#tenant||r.asset_id!==asset_id||r.grant_id!==grant_id||!['open','blocked'].includes(String(r.execution_gate))||r.security_guarantee!==false||r.autonomous_exploitation!==false||r.validation_is_human_authorized!==true||s.confirmed_exploitable!==0||!Number.isInteger(s.findings)||(s.findings as number)<0||!Array.isArray(r.hypotheses)||r.hypotheses.length>50||!Array.isArray(r.next_actions))throw Error('contract');return r;});
 }
 pentestRetest(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','snapshot_hash','expected_grant_revision','max_attempts','maximum_cost_cents','finding_ids']);
  const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=id(p.snapshot_id),snapshotHash=hash(p.snapshot_hash);const expected_grant_revision=integer(p.expected_grant_revision,Number.MAX_SAFE_INTEGER);
  const max_attempts=p.max_attempts===undefined?undefined:integer(p.max_attempts,3);if(max_attempts!==undefined&&max_attempts<1)throw new CyberError('validation',422);
  if(p.maximum_cost_cents!==undefined&&p.maximum_cost_cents!==0)throw new CyberError('validation',422);
  const finding_ids=p.finding_ids===undefined?undefined:checked(()=>{if(!Array.isArray(p.finding_ids)||p.finding_ids.length>50)throw Error('contract');const items=p.finding_ids.map(hash);if(new Set(items).size!==items.length)throw Error('contract');return items;});
  const body={asset_id,grant_id,snapshot_id,snapshot_hash:snapshotHash,expected_grant_revision,maximum_cost_cents:0,...(max_attempts===undefined?{}:{max_attempts}),...(finding_ids===undefined?{}:{finding_ids})};
  return this.#request('POST','pentest/retests',v=>{const r=object(v);if(r.schema_version!==1||r.security_guarantee!==false||r.asset_id!==asset_id||r.grant_id!==grant_id||r.snapshot_id!==snapshot_id||!Array.isArray(r.retest_jobs)||r.retest_jobs.length>50||r.count!==r.retest_jobs.length)throw Error('contract');for(const item of r.retest_jobs){const i=object(item);if(typeof i.finding_id!=='string'||!/^[a-f0-9]{64}$/.test(i.finding_id)||(finding_ids!==undefined&&!finding_ids.includes(i.finding_id))||typeof i.tool!=='string'||!['gitleaks','osv','semgrep','trivy'].includes(i.tool))throw Error('contract');const j=object(i.job);id(j.id);if(j.tenant_id!==this.#tenant||j.asset_id!==asset_id||j.grant_id!==grant_id||j.snapshot_id!==snapshot_id||typeof j.replayed!=='boolean'||!JOB_STATES.includes(String(j.state) as typeof JOB_STATES[number]))throw Error('contract');}return r;},body);
 }
 pentestNotebook(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id']);const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=p.snapshot_id===undefined?undefined:id(p.snapshot_id);
  return this.#request('POST','pentest/notebooks',v=>{const r=object(v);if(r.schema_version!==1||r.tenant_id!==this.#tenant||r.asset_id!==asset_id||r.grant_id!==grant_id||r.security_guarantee!==false||r.autonomous_exploitation!==false||typeof r.notebook_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.notebook_hash)||!Array.isArray(r.allowed_actions)||r.allowed_actions.length>5||r.allowed_actions.some(a=>typeof a!=='string'||!['plan','submit_next','retest','status','stop'].includes(a)))throw Error('contract');if(snapshot_id!==undefined&&object(r.snapshot).snapshot_id!==snapshot_id)throw Error('contract');return r;},{asset_id,grant_id,...(snapshot_id===undefined?{}:{snapshot_id})});
 }
 pentestDecide(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','snapshot_hash','expected_grant_revision','proposal_text']);
  const asset_id=id(p.asset_id),grant_id=id(p.grant_id);
  if(typeof p.proposal_text!=='string'||p.proposal_text.length>16384)throw new CyberError('validation',422);
  const snapshot_id=p.snapshot_id===undefined?undefined:id(p.snapshot_id),snapshot_hash=p.snapshot_hash===undefined?undefined:hash(p.snapshot_hash),expected_grant_revision=p.expected_grant_revision===undefined?undefined:integer(p.expected_grant_revision,Number.MAX_SAFE_INTEGER);
  const body={asset_id,grant_id,proposal_text:p.proposal_text,...(snapshot_id===undefined?{}:{snapshot_id}),...(snapshot_hash===undefined?{}:{snapshot_hash}),...(expected_grant_revision===undefined?{}:{expected_grant_revision})};
  return this.#request('POST','pentest/decisions',v=>{const r=object(v);if(r.schema_version!==1||r.tenant_id!==this.#tenant||r.asset_id!==asset_id||r.grant_id!==grant_id||r.proposal_not_trusted!==true||r.side_effects!==false||r.security_guarantee!==false||r.autonomous_exploitation!==false||typeof r.accepted!=='boolean'||typeof r.requires_human_approval!=='boolean'||!['execute','stop','needs_context','rejected'].includes(String(r.decision))||!Array.isArray(r.reason_codes)||!(r.next_call===null||(typeof r.next_call==='object'&&r.next_call!==null&&['security.pentest.plan','security.pentest.submit','security.pentest.status.read','security.pentest.retest'].includes(String((r.next_call as RecordValue).capability)))))throw Error('contract');return r;},body);
 }
 pentestValidationPropose(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','hypothesis_id']);
  const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=id(p.snapshot_id),hypothesis_id=hash(p.hypothesis_id);
  return this.#request('POST','pentest/validations',v=>{
   const r=this.#record(v);
   if(r.schema_version!==1||r.kind!=='pentest_validation'||!PENTEST_VALIDATION_STATES.includes(String(r.state))||typeof r.record_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.record_hash))throw Error('contract');
   const f=object(r.fields);
   if(f.asset_id!==asset_id||f.grant_id!==grant_id||f.snapshot_id!==snapshot_id||f.hypothesis_id!==hypothesis_id||f.target!=='synthetic_lab_twin_only'||f.external_network!==false||f.real_credentials!==false||f.requires_human_review!==true||f.human_review_evidence_required!==true||f.production_impact!=='not_tested')throw Error('contract');
   return r;
  },{asset_id,grant_id,snapshot_id,hypothesis_id});
 }
 pentestValidationExecute(input:unknown):Promise<RecordValue>{
  const p=closed(input,['record_id']);const record_id=id(p.record_id);
  return this.#request('POST',`pentest/validations/${record_id}/execute-lab`,v=>{
   const r=this.#record(v);
   if(r.id!==record_id||r.kind!=='pentest_validation'||r.state!=='executed_lab'||typeof r.record_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.record_hash))throw Error('contract');
   const f=object(r.fields),result=object(f.result);
   if(typeof f.result_hash!=='string'||typeof result.result_digest!=='string'||!/^[a-f0-9]{64}$/.test(result.result_digest)||f.result_hash!==result.result_digest||!PENTEST_LAB_OUTCOMES.includes(String(result.outcome))||
     result.synthetic_twin_only!==true||result.external_network!==false||result.real_credentials_used!==false||result.code_executed_in_host!==false||result.production_exploitation_confirmed!==false||result.production_impact!=='not_tested'||
     (result.outcome==='lab_reproduced'?(result.reproduced_in_synthetic_twin!==true||result.confirmation_scope!=='synthetic_lab_only'):(result.reproduced_in_synthetic_twin!==false||result.confirmation_scope!=='none')))throw Error('contract');
   return r;
  });
 }
 pentestAttackCatalog(input:unknown={}):Promise<RecordValue>{
  const p=closed(input,[]);if(Reflect.ownKeys(p).length!==0)throw new CyberError('validation',422);
  return this.#request('GET','pentest/attack-catalog',v=>{const r=object(v);
   if(r.schema_version!==1||typeof r.policy_version!=='string'||typeof r.catalog_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.catalog_hash)||r.lab_only!==true||r.external_network!==false||r.active_network_executed!==false||r.production_exploitation_confirmed!==false||r.security_guarantee!==false||!Array.isArray(r.techniques)||r.techniques.length<1||r.techniques.length>50||!Array.isArray(r.scenarios)||r.scenarios.length<1||r.scenarios.length>10)throw Error('contract');
   for(const item of r.techniques){const t=object(item);if(typeof t.id!=='string'||!/^AGT-[A-Z]{3}-[0-9]{3}$/.test(t.id)||t.lab_only!==true||t.network!==false||t.real_credentials!==false||t.code_execution!==false||t.destructive!==false||t.persistence_or_evasion!==false||t.requires_human_review!==true)throw Error('contract');}
   return r;});
 }
 pentestLabRunPropose(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','scenario_id']);
  const asset_id=id(p.asset_id),grant_id=id(p.grant_id),snapshot_id=id(p.snapshot_id);
  if(typeof p.scenario_id!=='string'||!/^[a-z0-9-]{1,64}$/.test(p.scenario_id))throw new CyberError('validation',422);
  const scenario_id=p.scenario_id;
  return this.#request('POST','pentest/lab-runs',v=>{const r=this.#record(v);if(r.schema_version!==1||r.kind!=='pentest_lab_run'||!PENTEST_VALIDATION_STATES.includes(String(r.state))||typeof r.record_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.record_hash))throw Error('contract');const f=object(r.fields);if(f.asset_id!==asset_id||f.grant_id!==grant_id||f.snapshot_id!==snapshot_id||f.scenario_id!==scenario_id||f.target!=='synthetic_lab_twin_only'||f.execution_mode!=='synthetic_in_memory_probe'||f.external_network!==false||f.active_network_executed!==false||f.real_credentials!==false||f.destructive!==false||f.requires_human_review!==true||f.human_review_evidence_required!==true||f.production_impact!=='not_tested')throw Error('contract');return r;},{asset_id,grant_id,snapshot_id,scenario_id});
 }
 pentestLabRunExecute(input:unknown):Promise<RecordValue>{
  const p=closed(input,['record_id']);const record_id=id(p.record_id);
  return this.#request('POST',`pentest/lab-runs/${record_id}/execute`,v=>{
   const r=this.#record(v);
   if(r.id!==record_id||r.kind!=='pentest_lab_run'||r.state!=='executed_lab'||typeof r.record_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.record_hash))throw Error('contract');
   const f=object(r.fields),result=object(f.result);
   if(typeof f.result_hash!=='string'||typeof result.result_digest!=='string'||!/^[a-f0-9]{64}$/.test(result.result_digest)||f.result_hash!==result.result_digest||!PENTEST_LAB_OUTCOMES.includes(String(result.outcome))||result.execution_mode!=='synthetic_in_memory_probe'||result.synthetic_twin_only!==true||result.external_network!==false||result.active_network_executed!==false||result.real_credentials_used!==false||result.code_executed_in_host!==false||result.production_exploitation_confirmed!==false||result.production_impact!=='not_tested'||(result.outcome==='lab_reproduced'?(result.reproduced_in_synthetic_twin!==true||result.confirmation_scope!=='synthetic_lab_only'):(result.reproduced_in_synthetic_twin!==false||result.confirmation_scope!=='none')))throw Error('contract');
   return r;
  });
 }
 pentestCoverage(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id']);const asset_id=id(p.asset_id),grant_id=id(p.grant_id);
  return this.#request('POST','pentest/coverage-reports',v=>{const r=object(v);const impact=object(r.impact);if(r.schema_version!==1||r.tenant_id!==this.#tenant||r.asset_id!==asset_id||r.grant_id!==grant_id||r.coverage_status!=='partial_static_and_synthetic_lab_only'||typeof r.report_digest!=='string'||!/^[a-f0-9]{64}$/.test(r.report_digest)||r.security_guarantee!==false||r.side_effects!==false||r.autonomous_exploitation!==false||impact.confirmed_exploitable!==0||impact.production_impact!=='not_tested'||impact.production_exploitation_confirmed!==false||!Array.isArray(r.tools)||!Array.isArray(r.techniques)||!Array.isArray(r.not_executed))throw Error('contract');return r;},{asset_id,grant_id});
 }
 pentestDecisionRecord(input:unknown):Promise<RecordValue>{
  const p=closed(input,['asset_id','grant_id','snapshot_id','snapshot_hash','expected_grant_revision','notebook_hash','proposal_text']);
  const asset_id=id(p.asset_id),grant_id=id(p.grant_id),notebook_hash=hash(p.notebook_hash);
  if(typeof p.proposal_text!=='string'||p.proposal_text.length>16384)throw new CyberError('validation',422);
  const snapshot_id=p.snapshot_id===undefined?undefined:id(p.snapshot_id),snapshot_hash=p.snapshot_hash===undefined?undefined:hash(p.snapshot_hash),expected_grant_revision=p.expected_grant_revision===undefined?undefined:integer(p.expected_grant_revision,Number.MAX_SAFE_INTEGER);
  const body={asset_id,grant_id,notebook_hash,proposal_text:p.proposal_text,...(snapshot_id===undefined?{}:{snapshot_id}),...(snapshot_hash===undefined?{}:{snapshot_hash}),...(expected_grant_revision===undefined?{}:{expected_grant_revision})};
  return this.#request('POST','pentest/decision-records',v=>{const r=this.#record(v);if(r.schema_version!==1||r.kind!=='pentest_decision'||r.state!=='proposed'||typeof r.record_hash!=='string'||!/^[a-f0-9]{64}$/.test(r.record_hash))throw Error('contract');const f=object(r.fields);if(f.asset_id!==asset_id||f.grant_id!==grant_id||f.notebook_hash!==notebook_hash||f.proposal_not_trusted!==true||f.side_effects_of_decision!==false||f.security_guarantee!==false||f.autonomous_exploitation!==false||typeof f.accepted!=='boolean'||typeof f.requires_human_approval!=='boolean'||typeof f.proposal_sha256!=='string'||!/^[a-f0-9]{64}$/.test(f.proposal_sha256)||!['execute','stop','needs_context','rejected'].includes(String(f.decision))||(f.accepted===false&&f.decision!=='rejected')||(f.action!==null&&!['plan','submit_next','retest','status','stop'].includes(String(f.action)))||!(f.next_call===null||(typeof f.next_call==='object'&&f.next_call!==null&&['security.pentest.plan','security.pentest.submit','security.pentest.status.read','security.pentest.retest'].includes(String((f.next_call as RecordValue).capability)))))throw Error('contract');return r;},body);
 }
 #record(v:unknown):RecordValue{
  const r=object(v);id(r.id);if(r.tenant_id!==this.#tenant)throw Error('contract');str(r.kind);integer(r.revision);return r;
 }
}
