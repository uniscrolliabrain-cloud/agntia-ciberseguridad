import type {Finding,Inventory} from './contracts.ts';
export function inventory(findings:Finding[]):Inventory {
 return {schemaVersion:1,coverage:'partial',findings:[...findings].sort((a,b)=>a.path.localeCompare(b.path)||a.line-b.line||a.algorithm.localeCompare(b.algorithm))};
}
