import {readFileSync,statSync} from 'node:fs';
import {basename} from 'node:path';
import {auditText} from './audit.ts';
const file=process.argv[2];
if(!file||!statSync(file).isFile()||statSync(file).size>1024*1024) throw new Error('Provide one authorized local text file under 1 MiB');
console.log(JSON.stringify(auditText(basename(file),readFileSync(file,'utf8')),null,2));
