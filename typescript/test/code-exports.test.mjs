import test from 'node:test';
import assert from 'node:assert/strict';
import * as projections from '@agntia/ciberseguridad/code-projections';
test('public projection surface is closed',()=>{
 assert.deepEqual(Object.keys(projections).sort(),['projectJob','projectRemediation','projectRetest','reportSummary']);
 for(const value of Object.values(projections))assert.equal(typeof value,'function');
});
