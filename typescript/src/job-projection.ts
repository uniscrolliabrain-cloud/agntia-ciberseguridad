import {job,id,tenant,type Job} from './contracts.js';

const phases = {
 pending:'queued',running:'executing',completed:'completed',
 partial:'partial',failed:'failed',cancelled:'cancelled',
 blocked:'blocked',reconciliation_required:'uncertain'
} as const satisfies Record<Job['state'],string>;

export function projectJob(value:unknown,expectedTenant:string,expectedJob:string){
 const j=job(value);
 if(j.tenant_id!==tenant(expectedTenant)||j.id!==id(expectedJob))throw Error('contract');
 return {schema_version:1 as const,...j,phase:phases[j.state],
 terminal:j.state!=='pending'&&j.state!=='running',
 reconciliation_required:j.state==='reconciliation_required',
 automatic_retry:false as const,
 result_reference_available:j.result_hash!==null,
 security_guarantee:false as const};
}
