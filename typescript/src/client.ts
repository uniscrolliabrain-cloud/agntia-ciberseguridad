import {asset,budget,closed as wireClosed,delegated,integer as wireInteger,job,object,page,id as wireId,tenant as wireTenant,str as wireStr,type Asset,type Budget,type DelegatedRead,type Job,type Page,type RecordValue} from './contracts.js';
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
}
