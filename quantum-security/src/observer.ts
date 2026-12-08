import type {Inventory} from './contracts.ts';
export function diffInventory(previous:Inventory,current:Inventory) {
 const key=(f:Inventory['findings'][number])=>JSON.stringify([f.path,f.line,f.algorithm]);
 const old=new Set(previous.findings.map(key)); const next=new Set(current.findings.map(key));
 return {added:current.findings.filter(f=>!old.has(key(f))),removed:previous.findings.filter(f=>!next.has(key(f))),coverage:'partial' as const};
}
