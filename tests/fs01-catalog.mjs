/* FS01 · Carta comercial — modelo puro. Datos ficticios.  node tests/fs01-catalog.mjs
   Dos locales A y B comparten el identificador de plato «p1» con precios distintos. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildCatalog,filterCatalog,normalizeText,formatPrice} from '../commerce/catalog.mjs';
const model=createRequire(import.meta.url)('../class32-order-model.js');

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const freeze=o=>{if(o&&typeof o==='object'){Object.freeze(o);Object.values(o).forEach(freeze)}return o};

const cellar={enabled:true,wines:[{id:'agua',name:'Agua mineral',glass:'2,5',bottle:''}]};
const A=freeze({
  locationId:'local-a',revision:7,currency:'EUR',
  dishes:[
    {id:'p1',name:'Pizza de rúcula',short:'Rúcula fresca y parmesano',ingredients:'tomate · mozzarella · rúcula',category:'Pizzas',price:'18'},
    {id:'p2',name:'Pizza blanca',short:'Sin tomate, con ricotta',category:'Pizzas',price:'15'},
    {id:'p3',name:'Plato del chef',short:'Solo en sala',category:'Principales',price:'30',enabled:false},
    {id:'p4',name:'Pescado del día',short:'Según lonja',category:'Principales',price:''},
    {id:'p5',name:'Lasaña de verduras',short:'Ración media o entera',category:'Principales',price:''},
    {id:'p6',name:'Pan de la casa',short:'Masa madre',price:'0'}
  ],
  order:{unavailable:['p2'],variants:[{dishId:'p5',options:[{id:'media',label:'Media',price:9},{id:'entera',label:'Entera',price:16}]}]},
  drinks:model.drinks(cellar)
});
const B=freeze({
  locationId:'local-b',revision:3,currency:'EUR',
  dishes:[{id:'p1',name:'Pizza de rúcula',short:'Rúcula y burrata',category:'Pizzas',price:'21'}],
  order:{},drinks:[]
});
const a=buildCatalog(A,model), b=buildCatalog(B,model);
const byId=(c,id)=>c.items.find(i=>i.id===id);

ok('contrato: local, revisión y moneda; importes en céntimos enteros',()=>{
  assert.equal(a.locationId,'local-a');assert.equal(a.revision,7);assert.equal(a.currency,'EUR');
  assert.equal(byId(a,'p1').priceMinor,1800);assert.ok(Number.isInteger(byId(a,'p1').priceMinor));
});
ok('un plato oculto no entra en la carta',()=>assert.equal(byId(a,'p3'),undefined));
ok('agotado conserva su ficha pero no se puede comprar',()=>{
  const p=byId(a,'p2');assert.equal(p.status,'sold_out');assert.equal(p.priceMinor,1500);assert.equal(p.orderable,false);
});
ok('sin precio = «Consultar»; un cero explícito es distinto',()=>{
  const ask=byId(a,'p4');assert.equal(ask.status,'ask');assert.equal(ask.priceMinor,null);
  assert.equal(formatPrice(ask,'EUR'),'Consultar');
  const zero=byId(a,'p6');assert.equal(zero.priceMinor,0);assert.equal(zero.status,'available');
  assert.notEqual(formatPrice(zero,'EUR'),'Consultar');
});
ok('con variantes: «desde» el precio menor y opciones',()=>{
  const p=byId(a,'p5');assert.equal(p.hasOptions,true);assert.equal(p.fromPrice,true);assert.equal(p.priceMinor,900);
  assert.match(formatPrice(p,'EUR'),/^Desde 9,00/);
});
ok('categorías: orden editorial, «Platos» para la que no tiene nombre y bebidas aparte',()=>{
  assert.deepEqual(a.categories.map(c=>c.label),['Pizzas','Principales','Platos','Bodega']);
  assert.equal(byId(a,'p6').categoryId,'platos');
  assert.equal(a.items.filter(i=>i.drink).length,1);
  assert.equal(a.categories.find(c=>c.id==='pizzas').count,2);
});
ok('búsqueda sin tilde, por nombre, descripción o categoría',()=>{
  assert.deepEqual(filterCatalog(a,{query:'rucula'}).map(i=>i.id),['p1']);
  assert.deepEqual(filterCatalog(a,{query:'  RÚCULA  '}).map(i=>i.id),['p1']);
  assert.deepEqual(filterCatalog(a,{query:'ricotta'}).map(i=>i.id),['p2']);
  assert.ok(filterCatalog(a,{query:'principales'}).some(i=>i.id==='p4'));
  assert.equal(normalizeText('Lasaña'),'lasana');
});
ok('texto y categoría se aplican juntos; vacíos sin error',()=>{
  assert.deepEqual(filterCatalog(a,{query:'pizza',category:'pizzas'}).map(i=>i.id),['p1','p2']);
  assert.deepEqual(filterCatalog(a,{query:'pizza',category:'principales'}),[]);
  assert.deepEqual(filterCatalog(a,{query:'zzz'}),[]);
  assert.equal(filterCatalog(a,{}).length,a.items.length);
  assert.equal(filterCatalog(a,{category:'no-existe'}).length,0);
});
ok('aislamiento: el mismo id en A y B conserva el precio de cada local',()=>{
  assert.equal(byId(a,'p1').priceMinor,1800);assert.equal(byId(b,'p1').priceMinor,2100);
  assert.equal(b.items.length,1);assert.ok(!filterCatalog(b,{query:'blanca'}).length);
});
ok('un id repetido en el mismo local bloquea la publicación',()=>{
  const dup=buildCatalog({...A,dishes:[...A.dishes,{id:'p1',name:'Otra',price:'9'}]},model);
  assert.equal(dup.ok,false);assert.deepEqual(dup.errors,[{code:'duplicate-id',id:'p1'}]);
  assert.equal(a.ok,true);assert.deepEqual(a.errors,[]);
});
ok('las traducciones se indexan pero la categoría conserva su id estable',()=>{
  const en=buildCatalog({...A,translations:{p1:{name:'Rocket pizza',category:'Pizzas EN'}}},model);
  assert.equal(byId(en,'p1').name,'Rocket pizza');assert.equal(byId(en,'p1').categoryId,'pizzas');
  assert.deepEqual(filterCatalog(en,{query:'rocket'}).map(i=>i.id),['p1']);
});
ok('no muta los datos del Studio',()=>{assert.equal(A.dishes.length,6);assert.ok(Object.isFrozen(A.order))});

console.log(`PASS FS01 · modelo de carta comercial · ${n}/${n}`);
