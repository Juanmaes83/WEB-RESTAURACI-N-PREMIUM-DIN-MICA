/* Ficha 56 · Interfaz con TPV — libro idempotente y conciliación.  node tests/pos-ledger-56.mjs
   Datos ficticios. */
import assert from 'node:assert/strict';
import * as P from '../integrations/pos-ledger.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const D='2026-12-15',src='tpv:demo';
const sale=(id,lines)=>({eventId:id,source:src,type:'sale',restaurantId:'tpv-local-7',businessDate:D,currency:'EUR',lines,total:lines.reduce((s,l)=>s+l.amount,0)});
const mapping={restaurants:{'tpv-local-7':'lumina'},products:{'P-GAMBA':'dish-01','P-ATUN':'dish-02','P-ALB-C':'bodega:alb:copa'}};
const day=[
  sale('V1',[{productId:'P-GAMBA',qty:2,amount:5600},{productId:'P-ALB-C',qty:2,amount:1000}]),
  sale('V2',[{productId:'P-ATUN',qty:1,amount:3400}]),
  {eventId:'D1',source:src,type:'refund',refundOf:'V2',restaurantId:'tpv-local-7',businessDate:D,currency:'EUR',lines:[{productId:'P-ATUN',qty:1,amount:3400}],total:3400},
  {eventId:'R1',source:'reservas:demo',type:'reservation',restaurantId:'tpv-local-7',businessDate:D,ref:'BK-1',status:'confirmed',party:4,time:'21:00'}];

await ok('valida importes en céntimos y suma de líneas',()=>{
  assert.deepEqual(P.validate(day[0]),[]);
  assert.match(P.validate({...day[0],total:1}).join(),/no coincide/);
  assert.match(P.validate({...day[0],lines:[{productId:'x',qty:1,amount:12.5}],total:12.5}).join(),/céntimos/);
  assert.match(P.validate({...day[2],refundOf:undefined}).join(),/refundOf/);
});
let L=P.ingest(P.emptyLedger(),day,mapping);
await ok('traduce ids del TPV a los de la carta y del local',()=>{
  const e=Object.values(L.events)[0].e;assert.equal(e.restaurantId,'lumina');assert.deepEqual(e.lines.map(l=>l.productId),['dish-01','bodega:alb:copa']);
});
await ok('reprocesar el día no duplica ventas',()=>{
  const L2=P.ingest(L,day,mapping);
  assert.equal(Object.keys(L2.events).length,4);assert.equal(L2.duplicates,4);
  assert.deepEqual(P.dayTotals(L2,D,'lumina'),P.dayTotals(L,D,'lumina'));
});
await ok('mismo eventId con otro contenido: conflicto, no sobrescribe',()=>{
  const L2=P.ingest(L,[sale('V1',[{productId:'P-GAMBA',qty:1,amount:2800}])],mapping);
  assert.equal(L2.rejected.at(-1).eventId,'V1');assert.match(L2.rejected.at(-1).errors[0],/Conflicto/);
  assert.equal(P.dayTotals(L2,D,'lumina').sales,10000);
});
await ok('el cierre coincide con el TPV',()=>{
  const r=P.reconcile(L,{businessDate:D,restaurantId:'lumina',sales:10000,refunds:3400,tickets:2,refundTickets:1,eventIds:['V1','V2','D1']});
  assert.equal(r.match,true,JSON.stringify(r.differences));assert.equal(r.totals.net,6600);assert.deepEqual(r.totals.reservations,{confirmed:1});
});
await ok('cada diferencia queda identificada',()=>{
  const L2=P.ingest(L,[sale('V3',[{productId:'P-NUEVO',qty:1,amount:900}])],mapping);
  const r=P.reconcile(L2,{businessDate:D,restaurantId:'lumina',sales:10000,refunds:3400,tickets:2,refundTickets:1,eventIds:['V1','V2','D1','V9']});
  const kinds=r.differences.map(d=>d.kind+':'+(d.field||d.eventId));
  assert.deepEqual(kinds.sort(),['falta_en_libro:V9','importe:sales','importe:tickets','no_esta_en_tpv:V3','producto_sin_mapear:V3'].sort());
  assert.equal(r.differences.find(d=>d.field==='sales').diff,-900);
  assert.deepEqual(L2.unmapped,{'P-NUEVO':1});
});
await ok('devolución sin su venta se señala',()=>{
  const L2=P.ingest(P.emptyLedger(),[day[2]],mapping);
  assert.ok(P.reconcile(L2,{businessDate:D,restaurantId:'lumina'}).differences.some(d=>d.kind==='devolucion_sin_venta'));
});
await ok('reserva externa en el formato del adaptador de Class 41',()=>{
  assert.deepEqual(P.toReservation(Object.values(L.events)[3].e),{ref:'BK-1',status:'confirmed',date:D,time:'21:00',party:4,source:'reservas:demo',restaurantId:'lumina'});
});
await ok('firma HMAC: válida, manipulada y sin cabecera',async()=>{
  const body=JSON.stringify(day[0]),h=await P.sign('secreto-ficticio',body);
  assert.equal(await P.verifySignature('secreto-ficticio',body,h),true);
  assert.equal(await P.verifySignature('secreto-ficticio',body.replace('5600','5601'),h),false);
  assert.equal(await P.verifySignature('secreto-ficticio',body,undefined),false);
});
console.log(`PASS ficha 56 · libro del TPV y conciliación · ${n}/${n}`);
