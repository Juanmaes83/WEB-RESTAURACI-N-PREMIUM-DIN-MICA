import test from 'node:test';
import assert from 'node:assert/strict';
import {solve} from '../engine.mjs';
test('Tres pistas y reintento',()=>{
 const c={es:'x',en:'y'},p={clues:[c,c,c],choices:[{...c,id:'1'},{...c,id:'2'}],answer:'2'};
 assert.throws(()=>solve({...p,clues:[]}));
 assert.equal(solve(p,'1'),'retry');
 assert.equal(solve(p,'2'),'solved');
});
