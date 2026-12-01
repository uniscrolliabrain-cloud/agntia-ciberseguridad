import {object,id,tenant,str,integer} from './contracts.js';
const hash=(v:unknown)=>str(v,/^[a-f0-9]{64}$/);
export function projectRemediation(value:unknown,expectedTenant:string,expectedRecord:string){
 const r=object(value),f=object(r.fields);
 if(r.schema_version!==1||r.kind!=='remediation'||r.external_action!==false||
 tenant(r.tenant_id)!==tenant(expectedTenant)||id(r.id)!==id(expectedRecord)||
 f.merge_enabled!==false||f.deploy_enabled!==false||
 f.candidate_artifact!=='private_directory_not_git_branch')throw Error('contract');
 const state=str(r.state,/^(proposed|reviewed|building_candidate|candidate_ready|stale_origin|reconciliation_required|retesting|retest_passed_fixture|retest_failed)$/);
 return {schema_version:1 as const,id:expectedRecord,tenant_id:expectedTenant,
 revision:integer(r.revision),state,record_hash:hash(r.record_hash),
 finding_id:hash(f.finding_id),finding_revision:integer(f.expected_finding_revision),
 asset_id:id(f.resource_id),snapshot_id:id(f.snapshot_id),
 source_content_hash:hash(f.source_content_hash),
 candidate_hash:f.candidate_hash===undefined?null:hash(f.candidate_hash),
 scope:'synthetic_fixture_only' as const,execution_authorized:false as const,
 verified_fixed:false as const,merge_enabled:false as const,deploy_enabled:false as const};
}
