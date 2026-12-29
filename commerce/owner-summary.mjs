/* FS16 · Panel del propietario — MODELO del resumen (puro, sin red).

   Reutiliza el libro de la ficha 56 (`integrations/pos-ledger.mjs`: ingest, dayTotals, reconcile).
   El panel visible necesita datos reales: el libro lo alimentan el TPV y los avisos de pago en
   el servidor (05, 56) y los pedidos en preparación vienen de FS12. Aquí se fija la cuenta:

   · Resumen por sede, moneda y fecha comercial, con sus FUENTES y la hora de CORTE.
   · Ventas y devoluciones separadas de las interacciones (clics, presupuestos, simulaciones):
     estas se informan aparte y nunca se suman al dinero.
   · Política propuesta (a acordar con el local): cuentan las órdenes cobradas; las devoluciones
     parciales se descuentan del neto y se muestran aparte; un pago fallido no es venta; un aviso
     repetido no suma (idempotencia del libro).
   · La venta que llega del proveedor de pago y su reflejo en el TPV comparten `orderRef`: se
     cuenta una vez (manda el TPV).
   · Su devolución, igual: si la anotan los dos, se resta una vez.
   · «Sin datos» (null) es distinto de cero.
   · Ticket medio = neto / órdenes cobradas. Serie temporal y mezcla por categoría, más una
     tabla accesible (encabezados y filas en texto). */
import {dayTotals} from '../integrations/pos-ledger.mjs';

const fmtDay=d=>d;
/* eventos de venta y devolución del día, sin doble conteo proveedor/TPV */
function dayEvents(ledger,businessDate,restaurantId){
  const all=Object.values(ledger.events).map(x=>x.e).filter(e=>e.businessDate===businessDate&&(!restaurantId||e.restaurantId===restaurantId)&&e.type!=='reservation');
  const byRef=new Map();const out=[];
  for(const e of all){
    if(e.type==='sale'&&e.orderRef){
      const prev=byRef.get(e.orderRef);
      if(prev){if(e.source.startsWith('tpv:')&&!prev.source.startsWith('tpv:')){out[out.indexOf(prev)]=e;byRef.set(e.orderRef,e)}continue}
      byRef.set(e.orderRef,e);
    }
    out.push(e);
  }
  return onceRefunds(out,all);
}
/* la devolución que anotan la web y el TPV también se resta una sola vez. Misma regla que «Tu semana»
   (commerce/insights.mjs): por pedido manda el lado que más ha devuelto, y dentro de un lado las parciales se suman */
function onceRefunds(out,all){
  const refOf=e=>e.orderRef||all.find(x=>x.type==='sale'&&x.source===e.source&&x.eventId===e.refundOf)?.orderRef;
  const byRef=new Map();
  for(const e of out)if(e.type==='refund'){const ref=refOf(e);if(!ref)continue;
    const sides=byRef.get(ref)||byRef.set(ref,new Map()).get(ref);sides.set(e.source,[...(sides.get(e.source)||[]),e])}
  const drop=new Set(),sum=l=>l.reduce((s,e)=>s+e.total,0);
  for(const sides of byRef.values()){
    const [,...rest]=[...sides].sort(([a,x],[b,y])=>sum(y)-sum(x)||b.startsWith('tpv:')-a.startsWith('tpv:'));
    for(const [,l] of rest)for(const e of l)drop.add(e);
  }
  return drop.size?out.filter(e=>!drop.has(e)):out;
}

export function summarize({ledger,restaurantId,businessDate,currency='EUR',cutoff,sources=[],categories=new Map(),inPreparation=null,interactions=null}){
  const ev=dayEvents(ledger,businessDate,restaurantId);
  const sales=ev.filter(e=>e.type==='sale'),refunds=ev.filter(e=>e.type==='refund');
  const base={restaurantId,businessDate,currency,cutoff:cutoff||null,sources:[...new Set([...sources,...ev.map(e=>e.source)])].sort(),
    inPreparation:Number.isInteger(inPreparation)?inPreparation:null,
    interactions:interactions?{...interactions,note:'Interacciones: no son ventas ni se suman al importe.'}:null};
  if(!sales.length&&!refunds.length)return {...base,status:'no-data',salesMinor:null,refundsMinor:null,netMinor:null,orders:null,avgTicketMinor:null,mix:[],table:null};
  const salesMinor=sales.reduce((s,e)=>s+e.total,0),refundsMinor=refunds.reduce((s,e)=>s+e.total,0);
  const netMinor=salesMinor-refundsMinor,orders=sales.length;
  const mix=new Map();
  for(const e of sales)for(const l of e.lines||[]){const c=categories.get(l.productId)||'Sin categoría';mix.set(c,(mix.get(c)||0)+l.amount)}
  const mixRows=[...mix].map(([category,minor])=>({category,minor,share:salesMinor?Math.round(minor/salesMinor*1000)/10:0})).sort((a,b)=>b.minor-a.minor);
  const eur=m=>new Intl.NumberFormat('es-ES',{style:'currency',currency}).format(m/100);
  return {...base,status:'ok',salesMinor,refundsMinor,netMinor,orders,refundCount:refunds.length,
    avgTicketMinor:orders?Math.round(netMinor/orders):null,mix:mixRows,
    table:{caption:`Resumen del ${fmtDay(businessDate)} · ${restaurantId}`,head:['Concepto','Importe'],
      rows:[['Ventas cobradas',eur(salesMinor)],['Devoluciones',eur(-refundsMinor)],['Neto',eur(netMinor)],['Órdenes cobradas',String(orders)],['Ticket medio',orders?eur(Math.round(netMinor/orders)):'—']]}};
}
/* serie de días: null donde no hay datos (no cero) */
export function series({ledger,restaurantId,days}){
  return days.map(d=>{const t=dayTotals(ledger,d,restaurantId);const has=t.tickets||t.refundTickets;return {date:d,netMinor:has?summarize({ledger,restaurantId,businessDate:d}).netMinor:null}});
}
