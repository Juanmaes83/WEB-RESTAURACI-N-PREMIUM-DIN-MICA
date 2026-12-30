import test from 'node:test';
import assert from 'node:assert/strict';
import {match} from '../engine.mjs';
test('preferencias, desempate editorial, agotados y ausencia',()=>{
 const menu=[{tags:['hot'],available:false},{tags:['hot']},{tags:['hot','sweet']}];
 assert.equal(match(menu,['hot','any']),menu[1]);
 assert.equal(match(menu,['hot','sweet']),menu[2]);
 assert.equal(match(menu,['cold']),null);
});
