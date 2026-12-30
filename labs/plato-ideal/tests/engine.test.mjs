import test from 'node:test';
import assert from 'node:assert/strict';
import {rank} from '../engine.mjs';
import {revisarCarta} from '../../comun/conexion.mjs';
test('27 combinaciones, aproximación, orden y etiquetas',()=>{
 const menu=Array.from({length:6},(_,i)=>({id:String(i),es:'x'+i,en:'x'+i,tags:[i%2?'sweet':'salty',i<3?'hot':'cold',i===0?'light':'rich']}));
 for(const a of ['sweet','salty','any'])for(const b of ['hot','cold','any'])for(const c of ['light','rich','any']){
   const top=rank([{},...menu],[a,b,c]);
   assert.equal(top.length,3);assert.ok(top.every(x=>x.known));
   if(a!=='any')assert.equal(top[0].flags[0],'yes');
   if(b!=='any')assert.equal(top[0].flags[1],'yes');
 }
 assert.equal(rank(menu,['sweet','hot','light'])[0].dish.id,'1');
 assert.equal(rank([{}],['sweet'])[0].flags[0],'unknown');
 assert.equal(revisarCarta(menu,{experience:'EX05'}).avisos.length,0);
 assert.equal(revisarCarta(menu.slice(1),{experience:'EX05'}).avisos.length,1);
});
