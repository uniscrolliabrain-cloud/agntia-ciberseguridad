import {scanText} from './scanner.ts';
import {inventory} from './cbom.ts';
import {assess} from './risk.ts';
import {propose} from './migration.ts';
import {initialVerification} from './verification.ts';
export function auditText(path:string,source:string){
 const cbom=inventory(scanText(path,source));
 return {productionEnabled:false,cbom,proposals:cbom.findings.map(assess).map(propose),verification:initialVerification()};
}
