/* M13 · segundo tramo (22/12): el plato montado entra en la bolsa, viaja al servidor con sus elecciones (nunca con su
   precio), el servidor lo recalcula con la plantilla publicada SOLO con CONFIGURADOR_TEST, y cocina lee los pasos.
   node tests/m13-pedido.mjs — datos ficticios, sin red. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as K from '../commerce/configurator.mjs';
import {adapterFor,addConfigToBag} from '../commerce/configurator-order.mjs';
import {serverLines} from '../online-checkout.mjs';
import {memoryQuotes,requestBody} from '../commerce/quote.mjs';
import {normalizeSites} from '../commerce/locations.mjs';
import {normalizePromos,memoryRedemptions} from '../commerce/promotions.mjs';
import {pricingFromSnapshot} from '../server/quotes.mjs';
import {prepLines} from '../commerce/kitchen-board.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const T=K.normalizeTemplate(PASTA_DEMO);
const PICKS=[{stepId:'base',optionId:'rigatoni'},{stepId:'salsa',optionId:'carbonara'},{stepId:'extras',optionId:'parmesano'}];
const LINE=K.configLine(T,PICKS,2,true);   /* 900+50+200+150+250 = 1550 la unidad */
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m}};

const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const SITES=()=>normalizeSites([{id:'local-a',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:5,hours:WEEK([['00:00','23:59']]),postcodes:['03001']}]);
const CATS=(configs)=>new Map([['local-a',{revision:7,currency:'EUR',items:new Map([['p1',{priceMinor:1200,orderable:true,name:'Arroz'}]]),offers:new Map(),...(configs?{configs}:{})}]]);
let clock=new Date('2026-12-22T20:30:00+01:00').getTime();
const svc=configs=>memoryQuotes({catalogs:CATS(configs),sites:SITES(),promos:normalizePromos([]),taxPercent:10,redemptions:memoryRedemptions(),booked:new Map(),now:()=>clock});
const REQ=lines=>({locationId:'local-a',revision:7,mode:'pickup',lines,contact:{name:'Cliente ficticio',phone:'600000000'}});
const ON=new Map([[T.id,T]]);

ok('plantillas publicadas: solo con el módulo encendido; ids repetidos o rotos fuera',()=>{
  assert.deepEqual(K.templatesFrom({}),[]);
  assert.deepEqual(K.templatesFrom({modules:{configurator:{enabled:false,templates:[PASTA_DEMO]}}}),[]);
  const l=K.templatesFrom({modules:{configurator:{templates:[PASTA_DEMO,PASTA_DEMO,{id:''},{id:'x',steps:[]}]}}});
  assert.deepEqual(l.map(t=>t.id),['monta-tu-pasta']);
});

ok('la bolsa: precio desde la plantilla, líneas de cocina en la bolsa, misma elección suma, agotado sale entera',()=>{
  let list=[T];const a=adapterFor(()=>list);
  const p=a.price({...LINE,unitMinor:1});
  assert.equal(p.unit,15.5);assert.equal(p.name,'Monta tu pasta');
  assert.ok(p.labels.includes('Salsa: Carbonara'));assert.ok(p.labels.some(x=>/^Alérgenos: Gluten, Huevos, Lácteos/.test(x)));
  assert.deepEqual(a.components(LINE),[]);                                  /* no consume platos de la carta */
  assert.deepEqual(a.sanitize(LINE).key,LINE.key);
  /* el local sube la revisión: la misma elección sigue valiendo y se rehace con la revisión nueva */
  list=[K.normalizeTemplate({...PASTA_DEMO,revision:2})];assert.equal(a.sanitize(LINE).revision,2);
  /* la carbonara se agota: la línea sale entera, nunca medio plato */
  const sold=structuredClone(PASTA_DEMO);sold.steps[1].options[1].soldOut=true;list=[K.normalizeTemplate(sold)];
  assert.equal(a.sanitize(LINE),null);assert.equal(a.price(LINE),null);
  list=[];assert.equal(a.sanitize(LINE),null);                              /* plantilla retirada */
  assert.equal(a.sanitize({...LINE,v:2}).v,2);                              /* versión futura: se guarda sin cobrar */
  const s=mem(),key='restaurant-order:lumina';
  s.setItem(key,JSON.stringify({bag:[{key:'p1',dishId:'p1',extras:[],qty:1}],mode:'pickup'}));
  addConfigToBag(s,key,LINE);const r=addConfigToBag(s,key,LINE);
  const v=JSON.parse(s.getItem(key));assert.equal(v.mode,'pickup');assert.equal(v.bag.length,2);
  assert.equal(v.bag[1].qty,4);assert.equal(r.count,5);
});

ok('al pagar viajan plantilla, elecciones y sugerencia; nunca un precio',()=>{
  const l=serverLines([{type:'config',...LINE,unit:0.01,total:0.02},{dishId:'p1',qty:1},{type:'raro',qty:1}]);
  assert.deepEqual(l,[{kind:'config',id:'monta-tu-pasta',qty:2,picks:LINE.picks,suggestion:true},{kind:'item',id:'p1',qty:1}]);
  const b=requestBody(REQ([{...l[0],unitMinor:1,priceMinor:1,picks:[...LINE.picks,{stepId:'x'}]}]));
  assert.deepEqual(b.lines,[{kind:'config',id:'monta-tu-pasta',qty:2,picks:LINE.picks,suggestion:true}]);
});

ok('servidor encendido: recalcula con la plantilla (1550 × 2), guarda pasos y alérgenos para cocina',()=>{
  const p=svc(ON).create(REQ([...serverLines([{type:'config',...LINE}]),{kind:'item',id:'p1',qty:1}]));
  assert.equal(p.status,201,JSON.stringify(p));
  const c=p.quote.lines.find(l=>l.kind==='config');
  assert.equal(c.unitMinor,1550);assert.equal(c.totalMinor,3100);assert.equal(p.quote.breakdown.itemsMinor,4300);
  assert.equal(c.key,LINE.key);assert.equal(c.name,'Monta tu pasta');
  assert.deepEqual(c.detail.slice(0,4),['Pasta: Rigatoni','Salsa: Carbonara','Extras: Parmesano','Acompañamiento: Limonada de la casa']);
  assert.deepEqual(c.allergens,{list:['gluten','huevos','lacteos'],status:'confirmed'});
});

ok('servidor apagado (sin CONFIGURADOR_TEST): el plato montado no tiene precio → 422; el resto del pedido no cambia',()=>{
  const p=svc(null).create(REQ(serverLines([{type:'config',...LINE}])));
  assert.equal(p.status,422);assert.equal(p.reason,'unknown-item');
  assert.equal(svc(null).create(REQ([{kind:'item',id:'p1',qty:1}])).status,201);
});

ok('elección imposible, agotada o incompleta → 422; otra elección, otro digest',()=>{
  const s=svc(ON);
  const bad=s.create(REQ([{kind:'config',id:T.id,qty:1,picks:[{stepId:'base',optionId:'sin-gluten'},{stepId:'salsa',optionId:'carbonara'}]}]));
  assert.equal(bad.status,422);assert.equal(bad.reason,'not-orderable');
  assert.equal(s.create(REQ([{kind:'config',id:T.id,qty:1,picks:[{stepId:'base',optionId:'rigatoni'}]}])).status,422);
  assert.equal(s.create(REQ([{kind:'config',id:'otra',qty:1,picks:PICKS}])).reason,'unknown-item');
  const sold=structuredClone(PASTA_DEMO);sold.steps[2].options[1].soldOut=true;
  assert.equal(svc(new Map([[T.id,K.normalizeTemplate(sold)]])).create(REQ([{kind:'config',id:T.id,qty:1,picks:PICKS}])).status,422);
  const a=s.create(REQ([{kind:'config',id:T.id,qty:1,picks:PICKS}])).quote;
  const b=s.create(REQ([{kind:'config',id:T.id,qty:1,picks:[...PICKS.slice(0,2),{stepId:'extras',optionId:'guindilla'}]}])).quote;
  assert.notEqual(a.digest,b.digest);assert.equal(a.breakdown.itemsMinor,1300);assert.equal(b.breakdown.itemsMinor,1200);
});

ok('carta publicada: las plantillas solo entran en el catálogo del servidor con el interruptor encendido',()=>{
  const snap=projectModel.normalize({config:{dishes:[{id:'p1',name:'Arroz',price:'12 €'}],
    modules:{order:{enabled:true},configurator:{templates:[PASTA_DEMO]},storefront:{locations:[{id:'centro',timezone:'Europe/Madrid',currency:'EUR',hours:WEEK([['00:00','23:59']])}]}}}});
  const off=pricingFromSnapshot(snap,{version:1}),on=pricingFromSnapshot(snap,{version:1,configurator:true});
  assert.equal(off.catalogs.get('centro').configs.size,0);
  assert.equal(on.catalogs.get('centro').configs.get('monta-tu-pasta').baseMinor,900);
});

ok('cocina: una línea con su nota de pasos y alérgenos; un menú se sigue abriendo en sus platos',()=>{
  const p=prepLines([{kind:'config',id:T.id,name:'Monta tu pasta',qty:2,detail:['Pasta: Rigatoni','Salsa: Carbonara','Alérgenos: Gluten']},
    {kind:'combo',id:'m',name:'Menú',qty:1,choices:[{itemId:'p1',name:'Arroz'}]}]);
  assert.deepEqual(p,[{id:T.id,name:'Monta tu pasta',qty:2,note:'Pasta: Rigatoni · Salsa: Carbonara · Alérgenos: Gluten'},{id:'p1',name:'Arroz',qty:1,from:'Menú'}]);
});

console.log(`m13-pedido: ${n}/${n} PASS`);
