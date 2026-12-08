import type {Finding,Risk} from './contracts.ts';
export function assess(finding:Finding):Risk {
 const classical=['RSA','ECC'].includes(finding.algorithm);
 return {finding,priority:classical?'migration-candidate':'review',reason:classical?'Potential quantum-vulnerable public-key primitive; confirm actual use and protocol.':'Confirm implementation, parameters, purpose and policy.'};
}
