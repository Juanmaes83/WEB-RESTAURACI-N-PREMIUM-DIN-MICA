/* FS02 · Catálogo administrable — modelo puro. Datos ficticios.  node tests/fs02-catalog-admin.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {normalizeAdmin,setItem,upsertCategory,moveCategory,archiveCategory,restoreCategory,commit,adminRows,publicDishes,FEATURED_LIMIT} from '../commerce/catalog-admin.mjs';
import {buildCatalog,filterCatalog} from '../commerce/catalog.mjs';
const require=createRequire(import.meta.url);
const model=require('../class32-order-model.js');
const P=require('../project-model.js');

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const dishes=Object.freeze([
  {id:'p1',name:'Pizza de rúcula',category:'Pizzas',price:'18'},
  {id:'p2',name:'Pizza blanca',category:'Pizzas',price:'15'},
  {id:'p3',name:'Pescado del día',category:'Principales',price:'24'},
  {id:'p4',name:'Tarta de queso',category:'Postres',price:'7'}
]);
let A=upsertCategory({},{labels:{es:'Pizzas',en:'Pizzas'}}).value;
A=upsertCategory(A,{labels:{es:'Principales',en:'Mains'}}).value;
A=upsertCategory(A,{labels:{es:'Postres',en:'Desserts'}}).value;

ok('normaliza: ids estables, sin duplicados, orden compacto',()=>{
  const a=normalizeAdmin({categories:[{id:'Pizzas',labels:{es:'Pizzas'}},{id:'pizzas',labels:{es:'Otra'}},{labels:{es:'Café y té'}}],items:[{dishId:'p1',state:'raro'},{dishId:'p1'}]});
  assert.deepEqual(a.categories.map(c=>[c.id,c.order]),[['pizzas',0],['cafe-y-te',1]]);
  assert.equal(a.items.length,1);assert.equal(a.items[0].state,'published');assert.equal(a.revision,0);
});
ok('etiquetas por idioma y reordenación',()=>{
  assert.equal(A.categories[1].labels.en,'Mains');
  const m=moveCategory(A,'postres',-1).value;
  assert.deepEqual(m.categories.map(c=>c.id),['pizzas','postres','principales']);
  assert.equal(moveCategory(A,'pizzas',-1).ok,false);
});
ok('borrador fuera de la vista pública y del índice de búsqueda',()=>{
  const a=setItem(A,'p2',{state:'draft'}).value;
  assert.deepEqual(publicDishes(a,dishes).map(d=>d.id),['p1','p3','p4']);
  const cat=buildCatalog({locationId:'local-a',dishes,order:{},admin:a},model);
  assert.equal(cat.items.some(i=>i.id==='p2'),false);
  assert.deepEqual(filterCatalog(cat,{query:'blanca'}),[]);
});
ok('archivado tampoco se publica; visibilidad y agotado son independientes',()=>{
  const a=setItem(A,'p3',{state:'archived'}).value;
  assert.equal(publicDishes(a,dishes).some(d=>d.id==='p3'),false);
  const cat=buildCatalog({dishes,order:{unavailable:['p1']},admin:A},model);
  const p1=cat.items.find(i=>i.id==='p1');
  assert.equal(p1.status,'sold_out');assert.equal(p1.orderable,false);assert.equal(p1.priceMinor,1800);
});
ok('archivar una categoría usada exige reasignar los platos',()=>{
  const bad=archiveCategory(A,'postres',{dishes});
  assert.equal(bad.ok,false);assert.equal(bad.error,'reassign-required');assert.deepEqual(bad.used,['p4']);
  assert.equal(archiveCategory(A,'postres',{dishes,reassignTo:'postres'}).ok,false);
  const good=archiveCategory(A,'postres',{dishes,reassignTo:'principales'});
  assert.equal(good.ok,true);assert.deepEqual(good.moved,['p4']);
  const cat=buildCatalog({dishes,order:{},admin:good.value},model);
  assert.equal(cat.items.find(i=>i.id==='p4').categoryId,'principales');
  assert.equal(cat.categories.some(c=>c.id==='postres'),false);
  assert.equal(setItem(good.value,'p1',{categoryId:'postres'}).error,'category-archived');
  assert.equal(restoreCategory(good.value,'postres').value.categories.find(c=>c.id==='postres').archived,false);
  const empty=upsertCategory(A,{labels:{es:'Temporada'}}).value;
  assert.equal(archiveCategory(empty,'temporada',{dishes}).ok,true);
});
ok('vista pública en inglés con el orden del Studio',()=>{
  const a=moveCategory(A,'postres',-2).value;
  const cat=buildCatalog({dishes,order:{},admin:a,lang:'en'},model);
  assert.deepEqual(cat.categories.map(c=>c.label),['Desserts','Pizzas','Mains']);
});
ok(`destacados: como máximo ${FEATURED_LIMIT}`,()=>{
  let a=A;
  for(let i=0;i<FEATURED_LIMIT;i++)a=setItem(a,'d'+i,{featured:true}).value;
  assert.equal(setItem(a,'d9',{featured:true}).error,'featured-limit');
  assert.equal(setItem(a,'d0',{featured:true}).ok,true);
  const cat=buildCatalog({dishes,order:{},admin:setItem(A,'p1',{featured:true}).value},model);
  assert.equal(cat.items.find(i=>i.id==='p1').featured,true);
});
ok('Studio: búsqueda sin tildes, filtros y recuentos',()=>{
  const a=setItem(setItem(A,'p2',{state:'draft'}).value,'p1',{featured:true}).value;
  const r=adminRows(a,dishes,{unavailable:['p3']});
  assert.deepEqual(r.counts,{total:4,draft:1,published:3,archived:0,featured:1,soldOut:1});
  assert.deepEqual(adminRows(a,dishes,{query:'rucula'}).rows.map(x=>x.id),['p1']);
  assert.deepEqual(adminRows(a,dishes,{state:'draft'}).rows.map(x=>x.id),['p2']);
  assert.deepEqual(adminRows(a,dishes,{state:'soldOut',unavailable:['p3']}).rows.map(x=>x.id),['p3']);
  assert.deepEqual(adminRows(a,dishes,{category:'postres'}).rows.map(x=>x.id),['p4']);
});
ok('dos sesiones sobre la misma revisión: conflicto recuperable',()=>{
  const base={...A,revision:4};
  const s1=commit(base,setItem(base,'p1',{state:'draft'}).value,4);
  assert.equal(s1.ok,true);assert.equal(s1.value.revision,5);
  const s2=commit(s1.value,setItem(base,'p3',{featured:true}).value,4);
  assert.equal(s2.ok,false);assert.equal(s2.conflict,true);
  assert.equal(s2.current.revision,5);assert.equal(s2.mine.items.find(i=>i.dishId==='p3').featured,true);
  const retry=commit(s1.value,s2.mine,s2.current.revision);
  assert.equal(retry.ok,true);assert.equal(retry.value.revision,6);
});
ok('cambiar el precio no modifica un pedido ya aceptado',()=>{
  const cfg=model.normalize({});
  const cat1=model.catalog(dishes,cfg);
  const bag=model.add([],{dishId:'p1',qty:2});
  const accepted=model.orderText(model.totals(bag,cat1,cfg),cfg,{});
  const cat2=model.catalog(dishes.map(d=>d.id==='p1'?{...d,price:'21'}:d),cfg);
  assert.match(accepted,/36,00/);assert.match(model.orderText(model.totals(bag,cat2,cfg),cfg,{}),/42,00/);
  assert.match(accepted,/36,00/);
});
ok('Project Model v5: exportar, importar y recargar conservan el catálogo',()=>{
  const value={...setItem(A,'p2',{state:'draft'}).value,revision:3};
  const project=P.normalize({modules:{storefront:{catalog:value}}});
  const back=P.importJSON(P.exportJSON(project));
  const got=(back.project||back).modules.storefront.catalog;
  assert.deepEqual(normalizeAdmin(got),normalizeAdmin(value));
});
ok('no muta la entrada',()=>{const before=JSON.stringify(A);setItem(A,'p1',{state:'draft'});archiveCategory(A,'postres',{dishes,reassignTo:'pizzas'});assert.equal(JSON.stringify(A),before)});

console.log(`PASS FS02 · catálogo administrable · ${n}/${n}`);
