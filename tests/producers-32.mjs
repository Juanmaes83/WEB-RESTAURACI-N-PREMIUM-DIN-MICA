/* Ficha 32 · Productores y procedencia — modelo puro.  node tests/producers-32.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const P=createRequire(import.meta.url)('../restaurant-producers.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const raw={enabled:true,list:[
  {name:'Finca Los Almendros',zone:'Vega Baja',place:'Camino de la Sierra 4, Callosa',placeApproved:false,dishes:['a','b','a']},
  {name:'Lonja de Santa Pola',zone:'Alicante',place:'Muelle pesquero, Santa Pola',placeApproved:true,dishes:['b']},
  {name:'',dishes:['c']}]};
const c=P.normalize(raw);
ok('normaliza: ids, platos sin duplicar, descarta sin nombre',()=>{
  assert.equal(c.list.length,2);assert.equal(c.list[0].id,'finca-los-almendros');assert.deepEqual(c.list[0].dishes,['a','b']);
});
ok('apagado por defecto',()=>assert.equal(P.normalize({}).enabled,false));
ok('ubicación NO autorizada → solo la zona',()=>assert.equal(P.publicPlace(c.list[0]),'Vega Baja'));
ok('ubicación autorizada → la exacta',()=>assert.equal(P.publicPlace(c.list[1]),'Muelle pesquero, Santa Pola'));
ok('un plato con dos productores',()=>assert.deepEqual(P.forDish(c,'b').map(p=>p.id),['finca-los-almendros','lonja-de-santa-pola']));
ok('eliminar productor: el plato sigue y sin enlace roto',()=>{
  const c2=P.remove(c,'lonja-de-santa-pola');
  assert.deepEqual(P.forDish(c2,'b').map(p=>p.id),['finca-los-almendros']);
  assert.deepEqual(P.forDish(P.remove(c2,'finca-los-almendros'),'b'),[]);
});
ok('platos de un productor: solo los activos que existen',()=>{
  const dishes=[{id:'a',name:'A'},{id:'b',name:'B',enabled:false}];
  assert.deepEqual(P.dishesOf(c.list[0],dishes).map(d=>d.id),['a']);
});
ok('ids repetidos se desambiguan',()=>{const d=P.normalize({list:[{name:'X'},{name:'X'}]});assert.notEqual(d.list[0].id,d.list[1].id)});
ok('fotos: solo https, assets o data:image',()=>{
  assert.equal(P.safePhoto('javascript:alert(1)'),'');assert.equal(P.safePhoto('http://x/y.jpg'),'');
  assert.equal(P.safePhoto('assets/p.jpg'),'assets/p.jpg');assert.equal(P.safePhoto('https://x/y.jpg'),'https://x/y.jpg');
});
console.log(`PASS ficha 32 · modelo de productores · ${n}/${n}`);
