import {build,validateMagicSquare} from '../engine.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
test('34–9999 · 9966 cuadrados y 99660 sumas',()=>{
 for(let n=34;n<=9999;n++){
   const {square,checks}=build(String(n)),flat=square.flat();
   assert.equal(new Set(flat).size,16);
   assert.ok(flat.every(v=>Number.isInteger(v)&&v>0));
   for(const [i,step] of [1,1,1,1,4,4,4,4,5,3].entries()){
     const start=i<4?i*4:i<8?i-4:i===8?0:3;
     const values=[0,1,2,3].map(k=>flat[start+step*k]);
     assert.deepEqual(checks[i].values,values);
     assert.equal(values.reduce((a,b)=>a+b),n);
   }
 }
});
test('Límites y fallo de integridad',()=>{
 for(const bad of ['33','0','034','-34','10000','3.4','34a','',null])assert.equal(build(bad),null);
 const {square}=build('34');
 square[0][0]++;
 assert.equal(validateMagicSquare(square,34).ok,false);
});
import {menuGrid} from '../engine.mjs';
test('Diez menús completos, en orden, sin repetir platos en la tabla',()=>{
  const {cells,lines}=menuGrid([0,1,2,3].map(g=>({items:[0,1,2,3].map(i=>({id:g*4+i}))})));
  assert.equal(new Set(cells.map(c=>c.dish.id)).size,16);
  assert.equal(lines.length,10);
  for(const line of lines)assert.deepEqual(line.map(i=>cells[i].group),[0,1,2,3]);
});
