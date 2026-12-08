import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditText} from '../src/audit.ts';
import {requireProvider} from '../src/providers.ts';
import {diffInventory} from '../src/observer.ts';
test('classical candidate is not a verified vulnerability',()=>{const r=auditText('fixture.ts','const alg = "RS256";');assert.equal(r.proposals[0].risk.priority,'migration-candidate');assert.equal(r.verification.status,'not-tested');assert.equal(r.productionEnabled,false);});
test('provider fails closed',()=>assert.throws(()=>requireProvider()));
test('observer detects additions',()=>assert.equal(diffInventory(auditText('x','').cbom,auditText('x','ECDSA').cbom).added.length,1));
