import test from 'node:test';
import assert from 'node:assert/strict';
import {solve,createCase,shuffle} from '../engine.mjs';
test('Seis casos confirmados, tres pistas, error y solución',()=>{
 for(const caso of ['ajo','limon','azafran','tomate','aceite','chocolate']){
   const p=createCase({caso,dishId:'a',confirmado:true});
   assert.throws(()=>solve({...p,confirmado:false}));
   assert.throws(()=>solve({...p,choices:p.choices.slice(0,2)}));
   assert.equal(solve(p,'otro'),'retry');
   assert.equal(solve(p,caso),'solved');
   assert.equal(new Set(shuffle(p.choices)).size,6);
 }
});
