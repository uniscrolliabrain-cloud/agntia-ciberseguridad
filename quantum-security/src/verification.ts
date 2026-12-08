export interface VerificationResult { status:'not-tested'|'failed'|'passed'; checks:string[]; }
export function initialVerification():VerificationResult {return {status:'not-tested',checks:['known-answer vectors','interoperability','negative cases','rollback','independent review']};}
