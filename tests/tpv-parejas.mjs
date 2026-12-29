/* Parejas TPV ↔ carta: reglas puras. node tests/tpv-parejas.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {remap,pairList,mergePairs,plain,FUERA} from '../integrations/pos-parejas.mjs';
import {ingest,emptyLedger,mapEvent} from '../integrations/pos-ledger.mjs';
import {salesFrom,concentration} from '../commerce/insights.mjs';
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const src='tpv:demo',CARD=[{id:'p1',name:'Arroz meloso',price:'18 €'},{id:'p2',name:'Croquetas',price:'9 €'},{id:'p3',name:'Croquetas',price:'12 €'},{id:'bodega:v1:copa',name:'Viña Ficticia · Copa',price:'4 €'}];
const sale=(id,lines,o={})=>({eventId:id,source:src,type:'sale',restaurantId:'l',businessDate:'2026-12-20',currency:'EUR',lines,total:lines.reduce((s,l)=>s+l.amount,0),...o});
const L=(productId,qty,amount,name)=>({productId,qty,amount,...(name?{name}:{})}),C=products=>({source:src,mapping:{products}});

ok('la pareja de hoy vale para lo ya recibido, y quitarla también',()=>{
  const e=mapEvent(sale('1',[L('0143',1,1800)]),{});assert.equal(e.lines[0].productId,null);
  const f=remap(e,C({'0143':'p1'}));assert.equal(f.lines[0].productId,'p1');assert.equal(f.lines[0].amount,1800);
  assert.equal(remap(f,C({})).lines[0].productId,null);assert.equal(e.lines[0].productId,null,'no toca el original');
});
ok('el mismo código de otro TPV no se toca',()=>{
  const e={...mapEvent(sale('1',[L('0143',1,1800)]),{products:{'0143':'viejo'}}),source:'tpv:antiguo'};
  assert.equal(remap(e,C({'0143':'p1'})).lines[0].productId,'viejo');assert.equal(remap(e,null),e);
});
ok('códigos con nombres internos de JavaScript no rompen nada',()=>{
  const e={source:src,lines:[{externalId:'constructor',productId:null},{externalId:'__proto__',productId:null}]};
  assert.deepEqual(remap(e,C({})).lines.map(l=>l.productId),[null,null]);
  assert.equal(pairList([{raw:sale('1',[L('constructor',1,100)])}],C({}),CARD).items[0].state,'pending');
  const m=mergePairs({},JSON.parse('{"__proto__":"p1"}'),CARD);assert.ok(m.ok);assert.equal(Object.getOwnPropertyNames(m.products)[0],'__proto__');
});
ok('lista: suma lo vendido, ordena por importe y se queda con el último precio y nombre',()=>{
  const r=pairList([{raw:sale('1',[L('A',2,3600,'Arroz'),L('B',1,900,'Pan')])},{raw:sale('2',[L('A',1,1900,'ARROZ MELOSO')],{businessDate:'2026-12-22'})},
    {raw:{...sale('3',[L('B',1,900)]),type:'refund',refundOf:'1'}}],C({B:FUERA}),CARD);
  assert.deepEqual(r.items.map(p=>[p.code,p.units,p.minor,p.unitMinor,p.name,p.state]),[['A',3,5500,1900,'ARROZ MELOSO','pending'],['B',1,900,900,'Pan','out']]);
  assert.equal(r.items[0].hint,'p1');assert.equal(r.items[1].hint,undefined);
});
ok('no sugiere si hay dos platos que se llaman igual, ni por parecido',()=>{
  const r=pairList([{raw:sale('1',[L('A',1,900,'croquetas'),L('B',1,900,'Arroz')])}],C({}),CARD);
  assert.deepEqual(r.items.map(p=>p.hint),[undefined,undefined]);assert.equal(plain('  Piñón & Jamón '),'pinon jamon');
});
ok('otro TPV y los avisos sin productos se dicen, no se mezclan',()=>{
  const r=pairList([{raw:sale('1',[L('A',1,900)],{source:'tpv:otro'})},{raw:sale('2',[L('square:venta',1,900)])},{raw:{type:'reservation',source:'reservas:x'}}],C({}),CARD);
  assert.deepEqual([r.items.length,r.others,r.totals],[0,['tpv:otro'],true]);
});
ok('guardar: solo cambia lo que llega; no admite platos que no existen',()=>{
  assert.deepEqual(mergePairs({A:'p1',B:'p2'},{A:null,C:'bodega:v1:copa',D:FUERA},CARD).products,{B:'p2',C:'bodega:v1:copa',D:FUERA});
  assert.deepEqual(mergePairs({A:'retirado'},{A:'retirado'},CARD).products,{A:'retirado'},'lo ya guardado se conserva aunque el plato se retire');
  assert.deepEqual(mergePairs({},{A:'retirado'},CARD),{ok:false,errors:['A']});
  for(const bad of [null,[],{},'x',{'':'p1'},{A:{}},{A:7}])assert.equal(mergePairs({},bad,CARD).ok,false,JSON.stringify(bad));
  assert.equal(pairList([{raw:sale('1',[L('A',1,900)])}],C({A:'retirado'}),CARD).items[0].state,'gone');
});
ok('un vino vendido en el TPV sale con su nombre en el informe',()=>{
  const e={...sale('1',[L('A',1,400)]),lines:[{productId:'bodega:v1:copa',externalId:'A',name:'Viña',qty:1,amount:400}]};
  const c=concentration({sales:salesFrom({pos:[{d:'2026-12-20',type:'sale',e}]}),from:'2026-12-01',to:'2026-12-31'});assert.equal(c.rows[0].name,'Viña');
});
ok('el libro sigue aceptando líneas con nombre',()=>assert.equal(ingest(emptyLedger(),[sale('1',[L('A',1,900,'Pan')])]).rejected.length,0));
console.log(`PASS parejas del TPV (reglas) · ${n}/${n}`);
