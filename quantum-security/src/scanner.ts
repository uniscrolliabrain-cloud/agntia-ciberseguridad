import type {Finding, Algorithm} from './contracts.ts';
const rules: [Algorithm,RegExp][] = [
 ['RSA', /\b(?:RSA|RS256|RS384|RS512|RSA-OAEP)\b/i],
 ['ECC', /\b(?:ECDSA|ECDH|ES256|X25519|Ed25519|secp256k1)\b/i],
 ['ML-KEM', /\bML-KEM(?:-\d+)?\b/i],
 ['ML-DSA', /\bML-DSA(?:-\d+)?\b/i],
 ['SLH-DSA', /\bSLH-DSA\b/i],
 ['AES', /\bAES(?:-\d+)?\b/i]
];
export function scanText(path:string, source:string):Finding[] {
 return source.split(/\r?\n/).flatMap((line,i)=>rules.filter(([,r])=>r.test(line)).map(([algorithm])=>({path,line:i+1,algorithm,confidence:'candidate' as const})));
}
