import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {createHash} from "node:crypto";
const artifact=resolve(process.argv[2]||"");
if(!process.argv[2]||!artifact.endsWith(".tgz"))throw Error("SDK_TARBALL_REQUIRED");
const artifactSha256=createHash("sha256").update(readFileSync(artifact)).digest("hex");
const expected=process.argv[3];
if(expected!==undefined){
 assert.match(expected,/^[a-f0-9]{64}$/,"Expected external SHA256 must be lowercase hex");
 assert.equal(artifactSha256,expected,"SDK_TARBALL_DIGEST_MISMATCH");
}
const dir=mkdtempSync(join(tmpdir(),"cyber-consumer-"));
function run(args){const r=spawnSync("npm",args,{cwd:dir,encoding:"utf8"});if(r.status!==0)throw Error(r.error?.message||r.stderr||"CONSUMER_FAILED");}
try{
 writeFileSync(join(dir,"package.json"),JSON.stringify({name:"cyber-clean-consumer",version:"0.0.0",private:true,type:"module"}));
 run(["install","--ignore-scripts","--no-audit","--no-fund",artifact]);
 const installed=join(dir,"node_modules/@agntia/ciberseguridad");
 const provenance=JSON.parse(readFileSync(join(installed,"PROVENANCE.json"),"utf8"));
 for(const [path,digest] of Object.entries(provenance.files)){
  assert.match(path,/^(README\.md|package\.json|dist\/[a-zA-Z0-9._-]+)$/);
  assert.equal(createHash("sha256").update(readFileSync(join(installed,path))).digest("hex"),digest);
 }
 const contentDigest=createHash("sha256").update(JSON.stringify({name:provenance.name,version:provenance.version,files:provenance.files})).digest("hex");
 assert.equal(contentDigest,provenance.content_digest);
 // Resolve the public export in the isolated consumer, not a source-tree import.
 writeFileSync(join(dir,"verify.mjs"),`import assert from "node:assert/strict";
import {createCyberCapabilityPackage} from "@agntia/ciberseguridad/capability-package";
const p=createCyberCapabilityPackage({read:async()=>{throw Error("offline only");}});
assert.equal(p.manifest.capabilities.length,45);
assert.equal(p.manifest.version,"0.1.0-alpha.10");
assert.deepEqual(p.manifest.capabilities.map(x=>x.id).sort(),Object.keys(p.executors).sort());
const ctx={tenantId:"fixture",actorId:"fixture",idempotencyKey:"fixture-claim",signal:new AbortController().signal};
const result=await p.executors["security.configuration.evaluate"]({schema_version:1,mfa_required:true,tls_required:true,public_admin_access:false,audit_logging_enabled:null,backups_encrypted:true},ctx);
assert.equal(result.output.status,"incomplete");assert.equal(result.output.security_guarantee,false);
await assert.rejects(p.executors["security.audit.preview"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),profile:"static_read",requests:1,maximum_cost_cents:0},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.scan.secrets"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32),snapshot_hash:"e".repeat(64),expected_grant_revision:1,max_attempts:1,maximum_cost_cents:0},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.metrics.read"]({},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.asset.read"]({asset_id:"a".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.audit.integrity.read"]({},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.job.cancel"]({job_id:"a".repeat(32),expected_revision:0},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.plan"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.submit"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.status.read"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.retest"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32),snapshot_hash:"e".repeat(64),expected_grant_revision:1},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.notebook.read"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.decide"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),proposal_text:"{}"},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.validation.propose"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32),hypothesis_id:"e".repeat(64)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.validation.execute"]({record_id:"c".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.attack.catalog.read"]({},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.lab.run.propose"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),snapshot_id:"d".repeat(32),scenario_id:"synth-static-surface"},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.lab.run.execute"]({record_id:"c".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.coverage.read"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32)},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
await assert.rejects(p.executors["security.pentest.decision.record"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),notebook_hash:"e".repeat(64),proposal_text:"{}"},ctx),/SECURITY_HOST_PORT_UNAVAILABLE/);
const withPort=createCyberCapabilityPackage({read:async()=>{throw Error("offline only");},auditPreview:async()=>({tenantId:"fixture",actorId:"fixture",receiptRef:"c".repeat(32),securityGuarantee:false,output:{status:"preflight_passed",security_scan_executed:false,budget_reserved:false}})});
const preview=await withPort.executors["security.audit.preview"]({asset_id:"a".repeat(32),grant_id:"b".repeat(32),profile:"static_read",requests:1,maximum_cost_cents:0},ctx);
assert.equal(preview.outcome,"confirmed");assert.equal(preview.externalRef,"c".repeat(32));`);
 const result=spawnSync(process.execPath,["verify.mjs"],{cwd:dir,encoding:"utf8"});
 if(result.status!==0)throw Error(result.error?.message||result.stderr||"PUBLIC_IMPORT_FAILED");
 console.log(JSON.stringify({consumer:"PASS",artifactSha256,externalDigestVerified:expected!==undefined,contentDigest}));
}finally{rmSync(dir,{recursive:true,force:true});}
