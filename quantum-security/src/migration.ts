import type {Risk,MigrationProposal} from './contracts.ts';
export function propose(risk:Risk):MigrationProposal {
 return {risk,status:'requires-review',action:risk.priority==='migration-candidate'?'Determine whether key establishment or signature; evaluate supported ML-KEM or ML-DSA/SLH-DSA protocol profile; test interoperability and rollback.':'Validate configuration and evidence before proposing changes.'};
}
