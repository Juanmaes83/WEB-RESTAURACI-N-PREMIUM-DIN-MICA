/* FS10 · contrato de presupuesto (adaptador en memoria, sin red). node tests/fs10-quote.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {memoryQuotes,requestBody} from '../commerce/quote.mjs';
import {normalizeSites} from '../commerce/locations.mjs';
import {normalizePromos,memoryRedemptions} from '../commerce/promotions.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const BASE={timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:2,hours:WEEK([['13:00','16:00'],['20:00','23:30']])};
const SITES=()=>normalizeSites([
  {...BASE,id:'local-a',postcodes:['03001'],delivery:{enabled:true,postcodes:['03001'],feeMinor:299}},
  {...BASE,id:'local-b',postcodes:['03540'],delivery:{enabled:true,postcodes:['03540']}}]);   /* B: reparto sin tarifa */
const CATS=()=>new Map([
  ['local-a',{revision:7,currency:'EUR',items:new Map([['p1',{priceMinor:1200,orderable:true,name:'Arroz'}],['agotado',{priceMinor:900,orderable:false}]]),
    offers:new Map([['menu-1',{priceMinor:2190,orderable:true,name:'Menú del día'}]])}],
  ['local-b',{revision:3,currency:'EUR',items:new Map([['solo-b',{priceMinor:500,orderable:true}]]),offers:new Map()}]]);
const PROMOS=normalizePromos([{code:'PRUEBA5',kind:'fixed',valueMinor:500},{code:'UNAVEZ',kind:'fixed',valueMinor:200,maxUses:1}]);
let clock=new Date('2026-12-16T20:30:00+01:00').getTime();
const svc=(o={})=>memoryQuotes({catalogs:o.catalogs||CATS(),sites:o.sites||SITES(),promos:PROMOS,taxPercent:10,redemptions:o.red||memoryRedemptions(),booked:o.booked||new Map(),now:()=>clock,...o.extra});
const MENU={locationId:'local-a',revision:7,mode:'pickup',lines:[{kind:'combo',id:'menu-1',qty:2}],coupon:'prueba5',contact:{name:'Cliente ficticio',phone:'600000000'}};

ok('ejemplo de la guía: 2 menús de 2190 − 500 = 3880 en recogida; con reparto 4179',()=>{
  const s=svc();
  const p=s.create(MENU);assert.equal(p.status,201);
  assert.deepEqual([p.quote.breakdown.itemsMinor,p.quote.breakdown.discountMinor,p.quote.breakdown.deliveryMinor,p.quote.breakdown.totalMinor],[4380,500,0,3880]);
  assert.equal(p.quote.currency,'EUR');assert.equal(p.quote.revision,7);assert.match(p.quote.id,/^q_/);
  assert.equal(p.quote.expiresAt,new Date(clock+600000).toISOString());
  const d=s.create({...MENU,mode:'delivery',address:{street:'Calle Ficticia 1',postcode:'03001'}});
  assert.equal(d.quote.breakdown.totalMinor,4179);assert.equal(d.quote.breakdown.deliveryMinor,299);
});

ok('pasar de reparto a recogida quita tarifa y dirección de la solicitud; precios del cliente se ignoran',()=>{
  const b=requestBody({...MENU,mode:'pickup',address:{street:'Calle Ficticia 1',postcode:'03001'},deliveryFeeMinor:0,
    lines:[{kind:'combo',id:'menu-1',qty:2,priceMinor:1}],contact:{name:'X',dni:'00000000T',phone:'600'}});
  assert.equal('address' in b,false);assert.equal('deliveryFeeMinor' in b,false);
  assert.deepEqual(b.lines,[{kind:'combo',id:'menu-1',qty:2}]);assert.deepEqual(Object.keys(b.contact).sort(),['name','phone']);
  const p=svc().create({...MENU,lines:[{kind:'combo',id:'menu-1',qty:2,priceMinor:1}],coupon:null});
  assert.equal(p.quote.breakdown.itemsMinor,4380);assert.equal('address' in p.quote,false);
});

ok('una tarifa desconocida bloquea el reparto (422); sin dirección también',()=>{
  const s=svc();
  const r=s.create({locationId:'local-b',revision:3,mode:'delivery',lines:[{id:'solo-b',qty:1}],contact:{phone:'600'},address:{street:'C/ Ficticia',postcode:'03540'}});
  assert.equal(r.status,422);assert.equal(r.reason,'no-fee');
  assert.equal(s.create({...MENU,mode:'delivery'}).reason,'address');
  assert.equal(s.create({...MENU,mode:'delivery',address:{street:'C/ Ficticia',postcode:'03002'}}).reason,'no-delivery-zone');
});

ok('elecciones imposibles: cantidad, artículo desconocido, agotado, de otro local o sin contacto (422)',()=>{
  const s=svc();
  for(const qty of [0,-1,1.5,'2',51])assert.equal(s.create({...MENU,lines:[{kind:'combo',id:'menu-1',qty}]}).reason,'qty',String(qty));
  assert.equal(s.create({...MENU,lines:[{id:'nada',qty:1}]}).reason,'unknown-item');
  assert.equal(s.create({...MENU,lines:[{id:'agotado',qty:1}]}).reason,'not-orderable');
  assert.equal(s.create({...MENU,lines:[{id:'solo-b',qty:1}]}).reason,'unknown-item');      /* aislamiento por sede */
  assert.equal(s.create({...MENU,contact:{}}).reason,'contact');
  assert.equal(s.create({...MENU,lines:[]}).reason,'empty');
});

ok('revisión del catálogo distinta al crear: 409 con la revisión vigente',()=>{
  const r=svc().create({...MENU,revision:6});assert.equal(r.status,409);assert.equal(r.reason,'revision');assert.equal(r.revision,7);
});

ok('cambia el precio antes de confirmar: 409 con diferencias; aceptar el digest nuevo confirma',()=>{
  const cats=CATS(),s=svc({catalogs:cats});
  const p=s.create(MENU);
  cats.get('local-a').offers.set('menu-1',{priceMinor:2290,orderable:true});cats.get('local-a').revision=8;
  const c=s.confirm(p.quote.id,{accept:p.quote.digest});
  assert.equal(c.status,409);assert.equal(c.reason,'changed');
  assert.deepEqual(c.diff.lines,[{id:'menu-1',fromMinor:2190,toMinor:2290}]);
  assert.deepEqual(c.diff.totalMinor,{from:3880,to:4080});assert.deepEqual(c.diff.revision,{from:7,to:8});
  const c2=s.confirm(p.quote.id,{accept:c.quote.digest});
  assert.equal(c2.status,200);assert.equal(c2.confirmation.totalMinor,4080);
});

ok('franja llena al confirmar: 409 y la siguiente libre; sin aceptar no se reserva nada',()=>{
  const booked=new Map(),s=svc({booked});
  const p=s.create({...MENU,coupon:null});
  const slot=p.quote.slot;assert.equal(slot,new Date('2026-12-16T21:00:00+01:00').toISOString());   /* 20:30 + 20 → 20:50 → 21:00 */
  booked.set('local-a',new Map([[slot,2]]));
  const c=s.confirm(p.quote.id,{accept:p.quote.digest});
  assert.equal(c.status,409);assert.equal(c.diff.slot.to,new Date('2026-12-16T21:15:00+01:00').toISOString());
  assert.equal(booked.get('local-a').get(slot),2);
  const c2=s.confirm(p.quote.id,{accept:c.quote.digest});assert.equal(c2.status,200);
  assert.equal(booked.get('local-a').get(c.diff.slot.to),1);
});

ok('caducado: 410 y no se canjea ni reserva',()=>{
  const red=memoryRedemptions(),s=svc({red});
  const p=s.create(MENU);clock+=11*60000;
  assert.equal(s.confirm(p.quote.id,{accept:p.quote.digest}).status,410);assert.equal(red.count('PRUEBA5'),0);
  clock-=11*60000;
});

ok('cupón de un uso: dos presupuestos, solo el primero lo canjea; confirmar dos veces no duplica',()=>{
  const red=memoryRedemptions(),booked=new Map(),s=svc({red,booked});
  const a=s.create({...MENU,coupon:'UNAVEZ'}),b=s.create({...MENU,coupon:'UNAVEZ'});
  assert.equal(a.status,201);assert.equal(b.status,201);
  const ca=s.confirm(a.quote.id,{accept:a.quote.digest});assert.equal(ca.status,200);
  assert.deepEqual(s.confirm(a.quote.id,{accept:a.quote.digest}),ca);
  assert.equal(red.count('UNAVEZ'),1);
  const cb=s.confirm(b.quote.id,{accept:b.quote.digest});
  assert.equal(cb.status,422);assert.equal(cb.reason,'coupon');        /* al recalcular ya está usado: no se aplica y se avisa */
  assert.equal(red.count('UNAVEZ'),1);
  const slots=[...booked.get('local-a').values()].reduce((x,y)=>x+y,0);assert.equal(slots,1);
});

ok('cupón inexistente: 422 con el motivo; el presupuesto no se crea',()=>{
  const r=svc().create({...MENU,coupon:'NOEXISTE'});assert.equal(r.status,422);assert.equal(r.reason,'coupon');assert.equal(r.detail.reason,'unknown');
});

console.log(`PASS FS10 · resumen y presupuesto (contrato en memoria) · ${n}/${n}`);
