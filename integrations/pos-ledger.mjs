/* FICHA 56 — INTERFAZ CON TPV Y RESERVAS EXTERNAS · libro de eventos y conciliación

   Contrato documentado en docs/INTERFAZ-TPV-56.md. Este módulo es PURO (Node y navegador):
   no recibe nada por red. El servidor que reciba los avisos del TPV (un proxy del local, como
   el de reservas de Class 41) solo tiene que llamar a `verifySignature`, `ingest` y `reconcile`.

   Identificadores:
     restaurantId  el del Project State (p. ej. 'lumina')
     productId     el id del plato o bebida de la carta ('dish-01', 'bodega:alb:copa')
     eventId       el del TPV, único por origen → (source, eventId) es la clave de idempotencia
   Los ids del TPV se traducen con `mapping.products[externo] = interno` y
   `mapping.restaurants[externo] = interno`. Un producto sin traducir NO se descarta: se
   apunta y aparece en la conciliación como diferencia.

   Importes SIEMPRE en céntimos enteros (sin decimales flotantes).
*/
export const TYPES=Object.freeze(['sale','refund','reservation']);
export const RESERVATION_STATUS=Object.freeze(['confirmed','pending','cancelled','seated','no_show']);

const isInt=n=>Number.isInteger(n);
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));

/* Valida un aviso del TPV o del sistema de reservas. Devuelve la lista de errores. */
export function validate(e){
  const errors=[];
  if(!e||typeof e!=='object')return ['El aviso no es un objeto.'];
  if(!e.eventId)errors.push('Falta eventId.');
  if(!e.source||!/^(tpv|reservas):[a-z0-9-]+$/.test(e.source))errors.push('source debe ser «tpv:proveedor» o «reservas:proveedor».');
  if(!TYPES.includes(e.type))errors.push(`type debe ser ${TYPES.join(', ')}.`);
  if(!e.restaurantId)errors.push('Falta restaurantId.');
  if(!isDay(e.businessDate))errors.push('businessDate debe ser AAAA-MM-DD (el día de negocio del TPV).');
  if(e.type==='sale'||e.type==='refund'){
    if(e.currency!=='EUR')errors.push('Solo se admite EUR.');
    if(!Array.isArray(e.lines)||!e.lines.length)errors.push('Faltan las líneas.');
    else e.lines.forEach((l,i)=>{
      if(!l.productId)errors.push(`Línea ${i+1}: falta productId.`);
      if(!isInt(l.qty)||l.qty<=0)errors.push(`Línea ${i+1}: qty debe ser un entero positivo.`);
      if(!isInt(l.amount)||l.amount<0)errors.push(`Línea ${i+1}: amount en céntimos enteros, no negativo.`);
    });
    if(!isInt(e.total)||e.total<0)errors.push('total en céntimos enteros, no negativo.');
    else if(Array.isArray(e.lines)&&e.lines.every(l=>isInt(l.amount))&&e.lines.reduce((s,l)=>s+l.amount,0)!==e.total)errors.push('total no coincide con la suma de las líneas.');
    if(e.type==='refund'&&!e.refundOf)errors.push('Una devolución debe indicar refundOf (eventId de la venta).');
  }
  if(e.type==='reservation'){
    if(!e.ref)errors.push('Falta ref de la reserva.');
    if(!RESERVATION_STATUS.includes(e.status))errors.push(`status debe ser ${RESERVATION_STATUS.join(', ')}.`);
    if(!isInt(e.party)||e.party<1)errors.push('party debe ser un entero ≥ 1.');
  }
  return errors;
}

export const emptyLedger=()=>({events:{},rejected:[],duplicates:0,unmapped:{}});
const key=e=>`${e.source}|${e.eventId}`;

/* Traduce ids externos a los del Project State */
export function mapEvent(e,mapping={}){
  const products=mapping.products||{},restaurants=mapping.restaurants||{};
  const out={...e,restaurantId:restaurants[e.restaurantId]||e.restaurantId};
  if(Array.isArray(e.lines))out.lines=e.lines.map(l=>({...l,externalId:l.productId,productId:products[l.productId]||null}));
  return out;
}

/* Añade avisos de forma IDEMPOTENTE: reprocesar el mismo día no duplica nada.
   Un aviso repetido con contenido distinto NO sobrescribe: se rechaza como conflicto. */
export function ingest(ledger,events,mapping={}){
  const L={events:{...ledger.events},rejected:[...ledger.rejected],duplicates:ledger.duplicates,unmapped:{...ledger.unmapped}};
  for(const raw of events){
    const errors=validate(raw);
    if(errors.length){L.rejected.push({eventId:raw?.eventId??null,errors});continue}
    const k=key(raw);
    if(L.events[k]){
      if(JSON.stringify(L.events[k].raw)===JSON.stringify(raw))L.duplicates++;
      else L.rejected.push({eventId:raw.eventId,errors:['Conflicto: mismo eventId con contenido distinto. No se sobrescribe.']});
      continue;
    }
    const e=mapEvent(raw,mapping);
    (e.lines||[]).filter(l=>!l.productId).forEach(l=>{L.unmapped[l.externalId]=(L.unmapped[l.externalId]||0)+1});
    L.events[k]={raw,e};
  }
  return L;
}

/* Totales del día de negocio según el libro */
export function dayTotals(ledger,businessDate,restaurantId){
  const t={sales:0,refunds:0,net:0,tickets:0,refundTickets:0,reservations:{}};
  for(const {e} of Object.values(ledger.events)){
    if(e.businessDate!==businessDate||(restaurantId&&e.restaurantId!==restaurantId))continue;
    if(e.type==='sale'){t.sales+=e.total;t.tickets++}
    else if(e.type==='refund'){t.refunds+=e.total;t.refundTickets++}
    else if(e.type==='reservation')t.reservations[e.status]=(t.reservations[e.status]||0)+1;
  }
  t.net=t.sales-t.refunds;
  return t;
}

/* Conciliación con el cierre (Z) del TPV. Cada diferencia queda identificada.
   posClose = {businessDate, restaurantId, sales, refunds, tickets, refundTickets, eventIds?:[…]} */
export function reconcile(ledger,posClose){
  const t=dayTotals(ledger,posClose.businessDate,posClose.restaurantId);
  const differences=[];
  for(const f of ['sales','refunds','tickets','refundTickets'])
    if(isInt(posClose[f])&&posClose[f]!==t[f])differences.push({kind:'importe',field:f,tpv:posClose[f],libro:t[f],diff:posClose[f]-t[f]});
  if(Array.isArray(posClose.eventIds)){
    const mine=new Set(Object.values(ledger.events).filter(({e})=>e.businessDate===posClose.businessDate&&e.type!=='reservation').map(({e})=>e.eventId));
    const theirs=new Set(posClose.eventIds);
    for(const id of theirs)if(!mine.has(id))differences.push({kind:'falta_en_libro',eventId:id});
    for(const id of mine)if(!theirs.has(id))differences.push({kind:'no_esta_en_tpv',eventId:id});
  }
  for(const {e} of Object.values(ledger.events)){
    if(e.businessDate!==posClose.businessDate)continue;
    for(const l of e.lines||[])if(!l.productId)differences.push({kind:'producto_sin_mapear',eventId:e.eventId,externalId:l.externalId});
    if(e.type==='refund'&&!Object.values(ledger.events).some(x=>x.e.eventId===e.refundOf&&x.e.type==='sale'))
      differences.push({kind:'devolucion_sin_venta',eventId:e.eventId,refundOf:e.refundOf});
  }
  return {businessDate:posClose.businessDate,match:differences.length===0,totals:t,differences};
}

/* Una reserva externa en el MISMO formato que devuelve el adaptador de Class 41
   (book/request → {ref,status}), para que fichas 21 y 56 compartan identificadores. */
export function toReservation(e){
  if(e.type!=='reservation')return null;
  return {ref:e.ref,status:e.status,date:e.businessDate,time:e.time||null,party:e.party,source:e.source,restaurantId:e.restaurantId};
}

/* Firma HMAC-SHA256 del cuerpo, en hex. El secreto vive en el servidor, nunca en el navegador. */
async function hmacHex(secret,body){
  const enc=new TextEncoder();
  const k=await globalThis.crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=await globalThis.crypto.subtle.sign('HMAC',k,enc.encode(body));
  return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export async function sign(secret,body){return 'sha256='+await hmacHex(secret,body)}
export async function verifySignature(secret,body,header){
  if(!secret||typeof header!=='string'||!header.startsWith('sha256='))return false;
  const expected=await sign(secret,body);
  if(expected.length!==header.length)return false;
  let d=0;for(let i=0;i<expected.length;i++)d|=expected.charCodeAt(i)^header.charCodeAt(i);
  return d===0;
}
