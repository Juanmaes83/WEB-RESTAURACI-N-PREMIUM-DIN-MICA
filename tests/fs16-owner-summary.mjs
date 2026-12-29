/* FS16 · resumen del propietario sobre el libro de la ficha 56. node tests/fs16-owner-summary.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {emptyLedger,ingest,reconcile} from '../integrations/pos-ledger.mjs';
import {summarize,series} from '../commerce/owner-summary.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const D='2026-12-16';
const sale=(id,total,o={})=>({eventId:id,source:'tpv:demo',type:'sale',restaurantId:'lumina',businessDate:D,currency:'EUR',total,
  lines:[{productId:o.product||'dish-01',qty:1,amount:total}],...o});
const CATS=new Map([['dish-01','Platos'],['vino-1','Bodega']]);
const MAP={products:{'dish-01':'dish-01','vino-1':'vino-1'}};          /* ids del TPV → carta */

ok('caso de la guía: 2000 + 3000, devolución parcial de 500, pago fallido y aviso repetido → neto 4500, media 2250',()=>{
  let L=emptyLedger();
  L=ingest(L,[sale('s1',2000),sale('s2',3000),
    {eventId:'r1',source:'tpv:demo',type:'refund',refundOf:'s2',restaurantId:'lumina',businessDate:D,currency:'EUR',total:500,lines:[{productId:'dish-01',qty:1,amount:500}]},
    sale('s1',2000)]);                                     /* aviso repetido: el libro lo cuenta como duplicado */
  /* el pago fallido no llega al libro como venta: no existe evento de venta */
  const s=summarize({ledger:L,restaurantId:'lumina',businessDate:D,cutoff:'2026-12-17T05:00:00+01:00',categories:CATS});
  assert.equal(L.duplicates,1);
  assert.deepEqual([s.salesMinor,s.refundsMinor,s.netMinor,s.orders,s.avgTicketMinor],[5000,500,4500,2,2250]);
  assert.equal(s.refundCount,1);assert.deepEqual(s.sources,['tpv:demo']);assert.equal(s.cutoff,'2026-12-17T05:00:00+01:00');
});

ok('la venta del proveedor y su reflejo en el TPV se cuentan una vez (manda el TPV)',()=>{
  let L=emptyLedger();
  L=ingest(L,[sale('p1',3880,{source:'tpv:pagos',orderRef:'R1'}),sale('t1',3880,{orderRef:'R1'}),sale('t2',1000)]);
  const s=summarize({ledger:L,restaurantId:'lumina',businessDate:D});
  assert.equal(s.salesMinor,4880);assert.equal(s.orders,2);assert.ok(s.sources.includes('tpv:demo'));
});

const back=(id,refundOf,total,o={})=>({eventId:id,source:'tpv:demo',type:'refund',refundOf,restaurantId:'lumina',businessDate:D,currency:'EUR',total,
  lines:[{productId:'dish-01',qty:1,amount:total}],...o});
/* el servidor (server/pos.mjs) mete los pedidos web en el libro a mano: `ingest` solo admite tpv: y reservas: */
const day=(...ev)=>{const ledger=emptyLedger();for(const e of ev)ledger.events[e.source+'|'+e.eventId]={raw:e,e};
  const s=summarize({ledger,restaurantId:'lumina',businessDate:D});return [s.salesMinor,s.refundsMinor,s.netMinor,s.refundCount]};
const WEB={source:'online:pedidos'};

ok('la devolución que anotan la web y el TPV se resta una vez',()=>{
  const both=[sale('w1',3000,{...WEB,orderRef:'A'}),sale('t1',3000,{orderRef:'A'})];
  assert.deepEqual(day(...both,back('w1-dev','w1',3000,WEB),back('t2','t1',3000)),[3000,3000,0,1]);
  assert.deepEqual(day(back('t2','t1',3000),back('w1-dev','w1',3000,WEB),...both),[3000,3000,0,1],'en cualquier orden de llegada');
  assert.deepEqual(day(...both,back('w1-dev','w1',3000,WEB)),[3000,3000,0,1],'solo la web');
  assert.deepEqual(day(...both,back('t2','t1',3000)),[3000,3000,0,1],'solo el TPV');
  assert.deepEqual(day(...both,back('w1-dev','w1',1500,WEB),back('t2','t1',500),back('t3','t1',700)),[3000,1500,1500,1],'parciales: manda el lado que más ha devuelto');
  assert.deepEqual(day(...both,back('t2','t1',500),back('t3','t1',700)),[3000,1200,1800,2],'dos parciales del mismo lado se suman');
});

ok('devoluciones de pedidos distintos, o sin pedido web, se restan todas',()=>{
  assert.deepEqual(day(sale('w1',3000,{...WEB,orderRef:'A'}),sale('w2',2000,{...WEB,orderRef:'B'}),back('w1-dev','w1',3000,WEB),back('w2-dev','w2',2000,WEB)),[5000,5000,0,2]);
  assert.deepEqual(day(sale('t1',3000),sale('t2',2000),back('r1','t1',1000),back('r2','t2',1000)),[5000,2000,3000,2]);
});

ok('un día solo con devoluciones no inventa un ticket medio',()=>{
  const s=summarize({ledger:ingest(emptyLedger(),[back('r1','ayer',1000)]),restaurantId:'lumina',businessDate:D});
  assert.equal(s.netMinor,-1000);assert.equal(s.avgTicketMinor,null);assert.equal(s.table.rows.find(r=>r[0]==='Ticket medio')[1],'—');
});

ok('«sin datos» no es cero: el resumen y la serie dan null',()=>{
  const s=summarize({ledger:emptyLedger(),restaurantId:'lumina',businessDate:D});
  assert.equal(s.status,'no-data');assert.equal(s.netMinor,null);assert.equal(s.avgTicketMinor,null);
  let L=ingest(emptyLedger(),[sale('s1',2000)]);
  assert.deepEqual(series({ledger:L,restaurantId:'lumina',days:['2026-12-15',D]}),[{date:'2026-12-15',netMinor:null},{date:D,netMinor:2000}]);
});

ok('interacciones y simulaciones aparte: nunca se suman al dinero',()=>{
  const L=ingest(emptyLedger(),[sale('s1',2000)]);
  const s=summarize({ledger:L,restaurantId:'lumina',businessDate:D,interactions:{clicks:120,quotes:9,simulated:4},inPreparation:3});
  assert.equal(s.netMinor,2000);assert.equal(s.interactions.quotes,9);assert.match(s.interactions.note,/no son ventas/);assert.equal(s.inPreparation,3);
});

ok('mezcla por categoría (lo no mapeado, aparte) y tabla accesible con textos',()=>{
  const L=ingest(emptyLedger(),[sale('s1',3000),sale('s2',1000,{product:'vino-1'}),sale('s3',500,{product:'externo-9'})],MAP);
  const s=summarize({ledger:L,restaurantId:'lumina',businessDate:D,categories:CATS});
  assert.deepEqual(s.mix.map(m=>[m.category,m.minor,m.share]),[['Platos',3000,66.7],['Bodega',1000,22.2],['Sin categoría',500,11.1]]);
  assert.deepEqual(s.table.head,['Concepto','Importe']);
  assert.ok(s.table.rows.every(r=>r.every(c=>typeof c==='string')));
  assert.match(s.table.rows.find(r=>r[0]==='Ticket medio')[1],/15,00/);
});

ok('otra sede no se mezcla; la conciliación con el cierre Z sigue siendo la de la ficha 56',()=>{
  const L=ingest(emptyLedger(),[sale('s1',2000),sale('m1',9000,{restaurantId:'marea'})],MAP);
  assert.equal(summarize({ledger:L,restaurantId:'lumina',businessDate:D}).salesMinor,2000);
  const z=reconcile(L,{businessDate:D,restaurantId:'lumina',sales:2000,refunds:0,tickets:1,refundTickets:0});
  assert.equal(z.match,true);
});

console.log(`PASS FS16 · panel del propietario (modelo) · ${n}/${n}`);
