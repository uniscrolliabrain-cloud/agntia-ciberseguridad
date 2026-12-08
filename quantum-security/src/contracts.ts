export type Algorithm = 'RSA'|'ECC'|'ML-KEM'|'ML-DSA'|'SLH-DSA'|'AES'|'UNKNOWN';
export interface Finding { path:string; line:number; algorithm:Algorithm; confidence:'candidate'; }
export interface Inventory { schemaVersion:1; findings:Finding[]; coverage:'partial'; }
export interface Scope { tenantId:string; assetId:string; authorizationId:string; }
export interface Risk { finding:Finding; priority:'review'|'migration-candidate'; reason:string; }
export interface MigrationProposal { risk:Risk; action:string; status:'requires-review'; }
