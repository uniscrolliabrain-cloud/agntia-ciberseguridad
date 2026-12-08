export interface KemProvider {
 readonly algorithm:'ML-KEM-768';
 generateKeyPair():Promise<{publicKey:Uint8Array;privateKey:Uint8Array}>;
 encapsulate(publicKey:Uint8Array):Promise<{ciphertext:Uint8Array;sharedSecret:Uint8Array}>;
 decapsulate(privateKey:Uint8Array,ciphertext:Uint8Array):Promise<Uint8Array>;
}
export function requireProvider(provider?:KemProvider):KemProvider {
 if(!provider) throw new Error('PQC provider not configured; fail closed');
 return provider;
}
