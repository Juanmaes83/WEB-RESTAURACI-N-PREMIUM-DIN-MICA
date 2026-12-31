/* FS12 · Bandeja de pedidos — CONTRATO y ADAPTADOR EN MEMORIA (sin red).

   El panel real por sede va en el servidor con permisos (FS08, ficha 05) y recibe las órdenes
   del evento de preparación de FS11. Fichas 39, 45 y 56 (TPV). Aquí se fija qué debe cumplir
   (docs/FOOD-STUDIO.md, FS12 y §9, PATCH /api/staff/orders/{id}):

   · Versión de la orden + transiciones permitidas: si la versión cambió, 409. Dos personas
     aceptan la misma orden: solo una transición persiste.
   · Rol y sede en cada cambio (commerce/access.mjs): cocina cambia estados de su sede, no
     cancela ni ve correo, teléfono ni dirección completa (solo código postal y notas de cocina).
   · Los menús se desglosan para preparar SIN multiplicar el importe.
   · Fecha comercial en la hora de la sede (un pedido de las 00:30 cuenta en el día anterior
     si el local tiene ese corte), búsqueda, filtros y aviso de retraso respecto a la hora prometida.
   · Tiempo real: si se corta, se recupera desde el último evento confirmado y se muestra la
     hora de sincronización.
   · TPV: un fallo deja la venta en cola de reintento; reintentar no crea una segunda venta.

   Preparación: pending → accepted → preparing → ready → picked_up (recogida)
                                               ready → out_for_delivery → delivered (reparto)
   cancelled solo por responsable (no por cocina). */
import {authorize} from './access.mjs';
import {localParts} from './locations.mjs';

const NEXT={pending:['accepted','cancelled'],accepted:['preparing','cancelled'],preparing:['ready','cancelled'],
  ready:['picked_up','out_for_delivery'],out_for_delivery:['delivered'],picked_up:[],delivered:[],cancelled:[]};
const text=v=>String(v??'').trim();
const norm=s=>text(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* fecha comercial: el día local, salvo que la hora esté antes del corte (por defecto 05:00) */
export function businessDate(instant,tz,cutoffMinutes=300){
  const p=localParts(instant,tz);
  if(p.minutes>=cutoffMinutes)return p.date;
  const d=new Date(p.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);
}
/* líneas para preparar: un menú se abre en sus platos; el importe sigue siendo el de la línea */
export function prepLines(lines){
  const out=[];
  for(const l of lines||[]){
    if(l.kind==='combo'){for(const c of l.choices||[])out.push({id:c.itemId,name:c.name||c.itemId,qty:(l.qty|0)*((c.qty|0)||1),from:l.name||l.id,...(c.st?{st:c.st}:{})})}
    else if(l.kind==='config')out.push({id:l.id,name:l.name||l.id,qty:l.qty|0,...(Array.isArray(l.detail)&&l.detail.length?{note:l.detail.join(' · ')}:{}),...(l.st?{st:l.st}:{})});   /* M13: pasos y alérgenos */
    else out.push({id:l.id,name:l.name||l.id,qty:l.qty|0,...(l.note?{note:l.note}:{}),...(l.st?{st:l.st}:{})});   /* st: C39, la prepara la barra */
  }
  return out;
}
export const allowed=(from,to,mode)=>(NEXT[from]||[]).includes(to)&&!(mode==='pickup'&&to==='out_for_delivery')&&!(mode==='delivery'&&to==='picked_up');

/* vista según rol: cocina no ve datos de contacto ni dirección completa */
export function project(order,role){
  const base={id:order.id,ref:order.ref,locationId:order.locationId,version:order.version,status:order.status,mode:order.mode,
    promisedAt:order.promisedAt,businessDate:order.businessDate,prep:prepLines(order.lines),kitchenNote:order.kitchenNote||'',
    ...(order.mode==='pickup'&&order.address?.mesa?{mesa:order.address.mesa}:{})};   /* C9: a qué mesa va; cocina lo necesita */
  if(role==='kitchen')return {...base,...(order.mode==='delivery'?{postcode:order.address?.postcode||''}:{})};
  return {...base,totalMinor:order.totalMinor,currency:order.currency,contact:{...order.contact},...(order.address&&!base.mesa?{address:{...order.address}}:{})};
}

export function memoryBoard({orgId,sites,now=()=>Date.now(),epochs=new Map(),pos=null}){
  const orders=new Map(),events=[],posQueue=[],posDone=new Set();
  const tzOf=id=>sites.find(s=>s.id===id)?.timezone||'Europe/Madrid';
  const roleOf=(actor,loc)=>actor?.roles?.[loc];
  const emit=(o,type,actor)=>{events.push({seq:events.length+1,at:new Date(now()).toISOString(),orderId:o.id,locationId:o.locationId,type,status:o.status,version:o.version,actor:actor?.userId||null})};

  function sendToPos(o){
    const key=`sale:${o.id}`;if(posDone.has(key))return;
    try{if(!pos)throw new Error('sin TPV');pos(key,{ref:o.ref,totalMinor:o.totalMinor,currency:o.currency});posDone.add(key)}
    catch(e){if(!posQueue.some(x=>x.key===key))posQueue.push({key,orderId:o.id,error:text(e.message)})}
  }
  return {
    /* llega desde la cola de preparación de FS11 */
    ingest(o){
      if(orders.has(o.id))return false;
      if(!sites.some(s=>s.id===o.locationId))return false;
      const order={...structuredClone(o),orgId,status:'pending',version:1,businessDate:businessDate(Date.parse(o.createdAt||new Date(now()).toISOString()),tzOf(o.locationId))};
      orders.set(o.id,order);emit(order,'ingested',null);sendToPos(order);return true;
    },
    /* PATCH: {expectedVersion, to} */
    transition(actor,id,{expectedVersion,to}){
      const o=orders.get(id);if(!o)return {status:404,ok:false};
      const role=roleOf(actor,o.locationId);
      const perm=to==='cancelled'?'approve':'orders.status';
      const a=authorize(actor,perm,{orgId,locationId:o.locationId,status:to},{now:now(),epochs});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      if(to==='cancelled'&&role==='kitchen')return {status:403,ok:false,reason:'kitchen-cannot-cancel'};
      if(expectedVersion!==o.version)return {status:409,ok:false,reason:'version',version:o.version,status_:o.status};
      if(!allowed(o.status,to,o.mode))return {status:422,ok:false,reason:'transition',from:o.status};
      o.status=to;o.version++;emit(o,'status',actor);
      return {status:200,ok:true,order:project(o,role)};
    },
    /* listado por sede, con búsqueda y filtros; avisos de retraso */
    list(actor,{locationId,q='',status=null,mode=null,date=null}={}){
      const role=roleOf(actor,locationId);
      const a=authorize(actor,'orders.read',{orgId,locationId},{now:now(),epochs});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      const term=norm(q);
      const rows=[...orders.values()].filter(o=>o.locationId===locationId&&(!status||o.status===status)&&(!mode||o.mode===mode)&&(!date||o.businessDate===date)
        &&(!term||norm(o.ref).includes(term)||prepLines(o.lines).some(l=>norm(l.name).includes(term))))
        .sort((x,y)=>x.promisedAt.localeCompare(y.promisedAt))
        .map(o=>{const p=project(o,role);const late=!['picked_up','delivered','cancelled'].includes(o.status)&&now()>Date.parse(o.promisedAt);
          return {...p,late,lateMinutes:late?Math.floor((now()-Date.parse(o.promisedAt))/60000):0}});
      return {status:200,ok:true,rows,syncedAt:new Date(now()).toISOString(),lastSeq:events.length};
    },
    /* recuperación tras un corte del tiempo real: eventos de la sede desde el último confirmado */
    since(actor,locationId,lastSeq){
      const a=authorize(actor,'orders.read',{orgId,locationId},{now:now(),epochs});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      return {status:200,ok:true,events:events.filter(e=>e.seq>lastSeq&&e.locationId===locationId).map(e=>({...e})),syncedAt:new Date(now()).toISOString()};
    },
    /* reintento del TPV: nunca crea una segunda venta */
    retryPos(){const pending=posQueue.splice(0);pending.forEach(p=>sendToPos(orders.get(p.orderId)));return {retried:pending.length,left:posQueue.length}},
    posQueue:()=>structuredClone(posQueue)
  };
}
