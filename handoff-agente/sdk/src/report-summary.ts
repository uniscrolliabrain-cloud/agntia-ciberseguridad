import {object,id,tenant,str,integer} from './contracts.js';

export function reportSummary(value:unknown,expectedTenant:string,expectedReport:string){
 const r=object(value);
 if(tenant(r.tenant_id)!==tenant(expectedTenant)||id(r.id)!==id(expectedReport)||
    r.schema_version!==1||r.security_guarantee!==false||
    typeof r.truncated!=='boolean'||
    !['incomplete_or_unknown','declared_scope_complete'].includes(String(r.coverage_status)))throw Error('contract');
 const summary=object(r.summary);
 const jobs=integer(summary.jobs,200),findings=integer(summary.findings,1000);
 const failed=integer(summary.failed_or_not_completed,200);
 if(failed>jobs||!Array.isArray(r.jobs)||r.jobs.length!==jobs||
    !Array.isArray(r.findings)||r.findings.length!==findings||
    !Array.isArray(r.evidence)||r.evidence.length>200)throw Error('contract');
 const evidenceIds=r.evidence.map(e=>id(object(e).id));
 return {schema_version:1 as const,id:expectedReport,tenant_id:expectedTenant,
 source_hash:str(r.source_hash,/^[a-f0-9]{64}$/),
 coverage_status:r.truncated||failed||!jobs?'incomplete_or_unknown':r.coverage_status,
 truncated:r.truncated,security_guarantee:false as const,
 review_status:str(r.review_status),jobs,findings,failed_or_not_completed:failed,
 evidence_ids:evidenceIds};
}
