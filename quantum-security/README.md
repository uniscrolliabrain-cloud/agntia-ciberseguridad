# Agntia Quantum Security — scaffold 0.1
Independent TypeScript prototype. No production protection, deployment or remote scanning. Run with Node 24: `npm test`, `npm run audit -- path/to/authorized-fixture.ts`. No dependencies yet; use pnpm if preferred.
## Pipeline
Scanner -> partial inventory -> risk triage -> review-only migration proposal -> verification status -> observer diff.
The scanner is lexical, not semantic; false positives and false negatives are expected. The inventory is an internal model, not a CycloneDX-compliant CBOM. Never publish customer results in this public repository.
## Next development
1. Authenticated tenant/asset authorization and scope enforcement at service boundary; local CLI is operator-only.
2. AST, dependency, certificate and configuration collectors with coverage and evidence hashes; CycloneDX CBOM export.
3. Risk based on confidentiality lifetime, protocol, exposure and asset criticality.
4. Integrate maintained provider (Node/OpenSSL or vetted library); FIPS 203/204/205 profiles, known-answer and interoperability tests. No custom cryptography.
5. Versioned migration plans, approval, staging, rollback; never automatically rewrite cryptographic code.
6. Durable tenant-isolated observer and report API; integrate with existing Python service and AgntiaPro kernel only after review.
7. Commercial deliverables: discovery report, migration roadmap, recurring drift monitoring. No certification claims.
References: https://csrc.nist.gov/pubs/fips/203/final ; https://csrc.nist.gov/pubs/fips/204/final ; https://csrc.nist.gov/pubs/fips/205/final
Tests supplied but not executed by the GitHub authoring connector. No merge or deployment.
