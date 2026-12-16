/* FS04 · notas por línea, variante obligatoria y «Consultar» en el modelo de pedido (Class 32).
   node tests/fs04-line-notes.mjs — sin navegador, datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const M=createRequire(import.meta.url)('../class32-order-model.js');

let n=0;const t=(name,fn)=>{fn();n++;console.log('PASS',name)};
const cfg=M.normalize({enabled:true,
  commonExtras:[{id:'queso',label:'Queso extra',price:'1,50'}],
  variants:{p1:[{id:'media',label:'Media',price:'9'},{id:'entera',label:'Entera',price:'16'}]},
  unavailable:['queso-agotado']});
const dishes=[{id:'p1',name:'Pizza de rúcula',price:'16'},{id:'b1',name:'Burger',price:'12'},{id:'c1',name:'Caviar',price:'según mercado'}];
const cat=M.catalog(dishes,cfg);

t('sin nota la clave es la de siempre (bolsas guardadas siguen valiendo)',()=>{
  assert.equal(M.lineKey('b1',['queso']),'b1|queso');
  assert.equal(M.lineKey('b1',['queso'],'',''),'b1|queso');
  assert.equal(M.lineKey('b1',['queso'],'','   '),'b1|queso');
  const bag=M.add([],{dishId:'b1'});
  assert.deepEqual(bag,[{key:'b1',dishId:'b1',extras:[],qty:1}]);
});

t('la nota se limpia: una línea, sin control, máximo 200',()=>{
  assert.equal(M.lineNote('  sin\ncebolla\t ,  por favor '),'sin cebolla , por favor');
  assert.equal(M.lineNote('x'.repeat(260)).length,M.NOTE_MAX);
  assert.equal(M.NOTE_MAX,200);
});

t('dos líneas iguales con instrucciones distintas son dos líneas',()=>{
  let bag=M.add([],{dishId:'b1',note:'sin cebolla'});
  bag=M.add(bag,{dishId:'b1',note:'muy hecha'});
  bag=M.add(bag,{dishId:'b1',note:'sin cebolla'});
  assert.equal(bag.length,2);
  assert.equal(bag.find(l=>l.note==='sin cebolla').qty,2);
  assert.notEqual(bag[0].key,bag[1].key);
});

t('cada línea se edita por separado; si coincide con otra, se juntan',()=>{
  let bag=M.add([],{dishId:'b1',note:'sin cebolla'});
  bag=M.add(bag,{dishId:'b1',note:'muy hecha'});
  const k=bag.find(l=>l.note==='muy hecha').key;
  bag=M.setNote(bag,k,'poco hecha');
  assert.deepEqual(bag.map(l=>l.note).sort(),['poco hecha','sin cebolla']);
  bag=M.setQty(bag,bag.find(l=>l.note==='poco hecha').key,3);
  assert.equal(bag.find(l=>l.note==='poco hecha').qty,3);
  assert.equal(bag.find(l=>l.note==='sin cebolla').qty,1);
  bag=M.setNote(bag,bag.find(l=>l.note==='poco hecha').key,'sin cebolla');
  assert.equal(bag.length,1);assert.equal(bag[0].qty,4);
  bag=M.setNote(bag,bag[0].key,'');
  assert.equal(bag[0].key,'b1');assert.equal('note' in bag[0],false);
});

t('sanitize y totales conservan la nota; el texto del pedido la muestra en su línea',()=>{
  let bag=M.add([],{dishId:'b1',note:'sin cebolla',extras:['queso']});
  bag=M.add(bag,{dishId:'b1'});
  const tt=M.totals(bag,cat,cfg);
  assert.equal(tt.lines.length,2);
  assert.equal(tt.lines[0].note,'sin cebolla');
  assert.equal(tt.subtotal,25.5);
  const txt=M.orderText(tt,cfg,{note:'Llamar al llegar'});
  assert.match(txt,/Burger — 13,50\s€\n   \+ Queso extra\n   · sin cebolla/);
  assert.match(txt,/Llamar al llegar/);
  /* la nota general sigue separada de las notas de línea */
  assert.equal(txt.split('sin cebolla').length,2);
});

t('variante obligatoria sin elegir bloquea añadir',()=>{
  assert.deepEqual(M.canAdd(cat,{dishId:'p1',requireVariant:true},cfg),{ok:false,reason:'variant-required'});
  assert.equal(M.canAdd(cat,{dishId:'p1',variant:'media',requireVariant:true},cfg).ok,true);
  /* sin la opción se mantiene el comportamiento de siempre (primera variante) */
  assert.equal(M.canAdd(cat,{dishId:'p1'},cfg).ok,true);
});

t('extra agotado o ajeno bloquea añadir y dice cuál',()=>{
  const c2=M.normalize({...cfg,commonExtras:[{id:'queso',label:'Queso',price:'1'},{id:'trufa',label:'Trufa',price:'4'}],unavailable:['trufa']});
  const cat2=M.catalog(dishes,c2);
  assert.deepEqual(M.canAdd(cat2,{dishId:'b1',extras:['trufa']},c2),{ok:false,reason:'extra-unavailable',extra:'trufa'});
  assert.equal(M.canAdd(cat2,{dishId:'b1',extras:['inventado']},c2).reason,'extra-unavailable');
  assert.equal(M.canAdd(cat2,{dishId:'b1',extras:['queso']},c2).ok,true);
});

t('un plato sin precio válido queda «a consultar» y no se añade',()=>{
  assert.equal(cat.get('c1').orderable,false);
  assert.equal(M.canAdd(cat,{dishId:'c1'},cfg).reason,'ask');
  assert.equal(M.totals(M.add([],{dishId:'c1'}),cat,cfg).lines.length,0);
  assert.equal(M.canAdd(cat,{dishId:'nada'},cfg).reason,'missing');
});

console.log(`PASS FS04 · notas por línea y ficha comprable (modelo) · ${n}/${n}`);
