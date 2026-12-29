// Exhaustive parity of all 3^5 supported observations, including digests.
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {evaluateConfiguration} from "@agntia/ciberseguridad/config-evaluation";
const fields=["mfa_required","tls_required","public_admin_access","audit_logging_enabled","backups_encrypted"];
const cases=Array.from({length:3**fields.length},(_,i)=>{
 const snapshot={schema_version:1};
 for(const field of fields){snapshot[field]=[false,true,null][i%3];i=Math.floor(i/3);}
 return snapshot;
});
const python=spawnSync(process.env.PYTHON || "python",["-c",[
 "import json,sys",
 "from agntia_ciberseguridad.config_evaluation import evaluate_configuration",
 "print(json.dumps([evaluate_configuration(x).model_dump(mode='json') for x in json.load(sys.stdin)]))"
].join("\n")],{cwd:fileURLToPath(new URL("../../",import.meta.url)),input:JSON.stringify(cases),encoding:"utf8",maxBuffer:4*1024*1024});
if(python.error || python.status!==0) throw Error(python.error?.message || python.stderr || "PYTHON_PARITY_FAILED");
const expected=JSON.parse(python.stdout);
assert.equal(expected.length,cases.length);
for(let i=0;i<cases.length;i++) assert.deepEqual(await evaluateConfiguration(cases[i]),expected[i],"snapshot "+i);
console.log(JSON.stringify({cases:cases.length,parity:"PASS",includes:["checks","status","input_digest","result_digest","security_guarantee"]}));
