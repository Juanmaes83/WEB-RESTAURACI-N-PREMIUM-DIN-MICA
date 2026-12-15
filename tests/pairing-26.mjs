/* Ficha 26 · Maridaje desde la Bodega — modelo puro (sin navegador).
   node tests/pairing-26.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const P=require('../restaurant-pairing.js');
const CM=require('../class36-cellar-model.js');

const dishes=[{id:'arroz',name:'Arroz'},{id:'postre',name:'Postre'}];
const cellar=CM.normalize({enabled:true,pairing:{enabled:true},wines:[
  {id:'a',name:'Albariño',type:'blanco',glass:'5 €',bottle:'22 €',dishes:['arroz'],reasons:{arroz:'La acidez limpia el arroz',postre:'no marida'}},
  {id:'b',name:'Godello',type:'blanco',glass:'7,50 €',bottle:'30 €',dishes:['arroz']},
  {id:'c',name:'Verdejo',type:'blanco',glass:'6 €',bottle:'26 €',dishes:['arroz']},
  {id:'d',name:'Moscatel',type:'dulce',glass:'4 €',dishes:['postre']},
  {id:'e',name:'Sin precio',type:'tinto',dishes:['arroz']}
]},dishes);

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};

ok('precio: «7,50 €» → 7.5 y sin cifra → null',()=>{assert.equal(P.price('7,50 €'),7.5);assert.equal(P.price('18'),18);assert.equal(P.price('Consultar'),null)});
ok('el modelo guarda el motivo solo para platos que marida',()=>{const a=cellar.wines.find(w=>w.id==='a');assert.deepEqual(a.reasons,{arroz:'La acidez limpia el arroz'})});
ok('maridaje apagado por defecto',()=>assert.equal(CM.normalize({},dishes).pairing.enabled,false));
ok('dos bebidas de precios distintos: la más asequible y la más alta, por copa',()=>{
  const s=P.suggest('arroz',{wines:cellar.wines,group:2});
  assert.deepEqual(s.map(x=>[x.id,x.serving,x.price]),[['a','copa',5],['b','copa',7.5]]);
  assert.equal(s[0].reason,'La acidez limpia el arroz');
});
ok('grupo de 3 o más → botella',()=>{
  const s=P.suggest('arroz',{wines:cellar.wines,group:4});
  assert.deepEqual(s.map(x=>[x.id,x.serving,x.price]),[['a','botella',22],['b','botella',30]]);
});
ok('un vino agotado desaparece de la recomendación (lista de la ficha 06)',()=>{
  const s=P.suggest('arroz',{wines:cellar.wines,group:2,unavailable:['bodega:a:copa']});
  assert.deepEqual(s.map(x=>x.id),['c','b']);
});
ok('si el pedido está publicado manda su criterio',()=>{
  const s=P.suggest('arroz',{wines:cellar.wines,group:2,orderable:id=>id!=='bodega:b:copa'});
  assert.deepEqual(s.map(x=>x.id),['a','c']);
});
ok('sin precio en el formato del grupo se ofrece el otro',()=>{
  const s=P.suggest('postre',{wines:cellar.wines,group:4});
  assert.deepEqual(s.map(x=>[x.id,x.serving]),[['d','copa']]);
});
ok('todo agotado → sin sugerencia',()=>{
  const s=P.suggest('arroz',{wines:cellar.wines,group:2,unavailable:['bodega:a:copa','bodega:b:copa','bodega:c:copa','bodega:a:botella','bodega:b:botella','bodega:c:botella']});
  assert.deepEqual(s,[]);
});
ok('una sola bebida o precios iguales → una sola sugerencia',()=>{
  const s=P.suggest('arroz',{wines:[{id:'x',name:'X',glass:'5',dishes:['arroz']},{id:'y',name:'Y',glass:'5',dishes:['arroz']}],group:2});
  assert.equal(s.length,1);
});
console.log(`PASS ficha 26 · modelo de maridaje · ${n}/${n}`);
