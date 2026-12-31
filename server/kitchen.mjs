/* FS08 + FS12 en el servidor: bandeja de cocina por sede con permisos del equipo.
   Reutiliza el contrato: authorize() de commerce/access.mjs y allowed/project/businessDate de
   commerce/kitchen-board.mjs. La base (supabase/migrations/20261216190000_kitchen_fs12.sql) guarda los pedidos
   cobrados, hace la transición atómica por versión y numera los eventos para recuperar el tiempo real.
   El actor se construye en cada petición con los roles vigentes: revocar un rol surte efecto inmediato. */
import {notaLimpia} from '../commerce/quote.mjs';
import {authorize} from '../commerce/access.mjs';
import {allowed,project,businessDate} from '../commerce/kitchen-board.mjs';
import {conPuesto,partes} from '../commerce/puestos.mjs';   /* C39 */

const text=v=>String(v??'').trim();
const norm=s=>text(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const DONE=['picked_up','delivered','cancelled'];
/* fila de la base → forma del contrato */
const fromRow=k=>({id:k.order_id,ref:k.ref,locationId:k.location_id,version:k.version,status:k.status,mode:k.mode,
  promisedAt:new Date(k.promised_at).toISOString(),businessDate:String(k.business_date).slice(0,10),lines:k.lines||[],
  contact:k.contact||{},...(k.address?{address:k.address}:{}),kitchenNote:k.kitchen_note||'',totalMinor:k.total_minor,currency:k.currency,...(k.parts?{parts:k.parts}:{})});

/* presupuesto confirmado (FS10) → líneas para cocina (los menús se abren en project()/prepLines) */
function ingestRow(p,{tzOf,puestos}){
  const q=p.quote||{},b=p.body||{};
  const loc=text(q.locationId||b.locationId),mesa=text(b.mesa?.label).slice(0,40);   /* C9: la mesa viaja donde iría la dirección; un pedido de mesa no tiene */
  return {orderId:p.orderId,locationId:loc,mode:q.mode==='delivery'?'delivery':'pickup',
    promisedAt:q.slot||p.createdAt,businessDate:businessDate(Date.parse(q.slot||p.createdAt),tzOf(loc)),
    lines:conPuesto((q.lines||[]).map(l=>({kind:l.kind,id:l.id,name:l.name||l.id,qty:l.qty|0,...(l.choices?{choices:l.choices}:{}),
      ...(Array.isArray(l.detail)&&l.detail.length?{detail:l.detail.slice(0,12).map(x=>text(x).slice(0,160))}:{})})),puestos?.bar||new Set()),
    contact:q.contact||b.contact||{},...(q.address?{address:q.address}:mesa?{address:{mesa}}:{}),kitchenNote:notaLimpia(b.kitchenNote)};
}

export function kitchenService({rpc,restaurantId,tzOf=()=>'Europe/Madrid',sites=[],puestos=null,now=()=>Date.now()}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  async function actorOf(user){
    if(!user?.id)return {kind:'anon'};
    const roles=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{};
    return {kind:'staff',userId:user.id,orgId:restaurantId,roles,mfaAt:user.aal==='aal2'?now():null};
  }
  const vista=(o,role)=>({...project(o,role),...(puestos&&partes(o).length?{puestos:partes(o)}:{})});   /* C39: solo si está encendido y el pedido tiene las dos partes */
  const can=(actor,action,res)=>authorize(actor,action,{orgId:restaurantId,...res},{now:now()});
  return {
    /* outbox de FS11 → bandeja (idempotente) */
    async ingest(){
      const pending=await rpc('kitchen_pending',{p_restaurant:restaurantId})||[];
      if(!pending.length)return 0;
      return rpc('kitchen_ingest',{p_restaurant:restaurantId,p_rows:pending.map(p=>ingestRow(p,{tzOf,puestos}))});
    },
    async list(user,{locationId,q='',status=null,mode=null,date=null}={}){
      const actor=await actorOf(user),a=can(actor,'orders.read',{locationId});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      await this.ingest();
      const role=actor.roles[locationId]||actor.roles['*'];
      const {rows,lastSeq}=await rpc('kitchen_list',{p_restaurant:restaurantId,p_location:locationId});
      const term=norm(q);
      const out=rows.map(fromRow).filter(o=>(!status||o.status===status)&&(!mode||o.mode===mode)&&(!date||o.businessDate===date)
        &&(!term||norm(o.ref).includes(term)||o.lines.some(l=>norm(l.name).includes(term)||(l.choices||[]).some(c=>norm(c.name).includes(term)))))
        .map(o=>{const late=!DONE.includes(o.status)&&now()>Date.parse(o.promisedAt);
          return {...vista(o,role),late,lateMinutes:late?Math.floor((now()-Date.parse(o.promisedAt))/60000):0}});
      return {status:200,ok:true,rows:out,syncedAt:new Date(now()).toISOString(),lastSeq:Number(lastSeq)};
    },
    /* PATCH /api/staff/orders/{id} · {expectedVersion, to} */
    async transition(user,orderId,{expectedVersion,to}){
      const actor=await actorOf(user);
      let row=await rpc('kitchen_get',{p_restaurant:restaurantId,p_order:text(orderId)});
      if(!row){await this.ingest();row=await rpc('kitchen_get',{p_restaurant:restaurantId,p_order:text(orderId)})}   /* recién cobrado */
      if(!row)return {status:404,ok:false};
      const o=fromRow(row),role=actor.roles?.[o.locationId]||actor.roles?.['*'];
      const a=can(actor,to==='cancelled'?'approve':'orders.status',{locationId:o.locationId,status:to});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      if(to==='cancelled'&&role==='kitchen')return {status:403,ok:false,reason:'kitchen-cannot-cancel'};
      if(expectedVersion!==o.version)return {status:409,ok:false,reason:'version',version:o.version,status_:o.status};
      if(!allowed(o.status,to,o.mode))return {status:422,ok:false,reason:'transition',from:o.status};
      const r=await rpc('kitchen_transition',{p_restaurant:restaurantId,p_order:o.id,p_expected:expectedVersion,p_to:to,p_actor:user.id});
      return r.ok?{status:200,ok:true,order:vista(fromRow(r.order),role)}:r;
    },
    /* C39 · una parte del pedido: la barra o la cocina. No hace falta la versión del pedido: se compara el estado de esa parte */
    async part(user,orderId,{station,from,to}){
      if(!puestos)return {status:404,ok:false,reason:'puestos'};
      const actor=await actorOf(user),row=await rpc('kitchen_get',{p_restaurant:restaurantId,p_order:text(orderId)});
      if(!row)return {status:404,ok:false};
      const o=fromRow(row),role=actor.roles?.[o.locationId]||actor.roles?.['*'],ids=partes(o).map(x=>x.id);
      const a=can(actor,'orders.status',{locationId:o.locationId,status:to});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      if(!ids.includes(station))return {status:422,ok:false,reason:'station'};
      const r=await rpc('kitchen_part',{p_restaurant:restaurantId,p_order:o.id,p_station:station,p_from:text(from),p_to:text(to),p_stations:ids,p_actor:user.id});
      return r.ok?{status:200,ok:true,order:vista(fromRow(r.order),role)}:r;
    },
    /* sedes que esta persona puede ver (para el selector de la bandeja) */
    async locations(user){
      const actor=await actorOf(user);if(actor.kind!=='staff')return {status:401,ok:false,reason:'anonymous'};
      const keys=Object.keys(actor.roles||{});
      if(!keys.length)return {status:403,ok:false,reason:'other-location'};
      const rows=sites.filter(s=>keys.includes('*')||keys.includes(s.id)).map(s=>({id:s.id,name:s.name||s.id,role:actor.roles[s.id]||actor.roles['*']}));
      return {status:200,ok:true,locations:rows,...(puestos?{puestos:{categories:puestos.categories}}:{})};
    },
    /* equipo (solo el dueño): listar, añadir por email, retirar */
    async team(user,{op,email,locationId,role,userId}={}){
      const actor=await actorOf(user);
      if(actor.kind!=='staff')return {status:401,ok:false,reason:'anonymous'};
      if(actor.roles['*']!=='owner')return {status:403,ok:false,reason:'owner-only'};
      if(op==='add'){
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text(email)))return {status:422,ok:false,reason:'email'};
        const loc=text(locationId)||'*';
        if(loc!=='*'&&!sites.some(s=>s.id===loc))return {status:422,ok:false,reason:'location'};
        const r=await rpc('staff_grant',{p_restaurant:restaurantId,p_email:text(email),p_location:loc,p_role:text(role)});
        if(!r.ok)return r;
      }else if(op==='remove'){
        const r=await rpc('staff_revoke',{p_restaurant:restaurantId,p_user:text(userId),p_location:text(locationId)});
        if(!r.ok)return r;
      }
      return {status:200,ok:true,team:await rpc('staff_list',{p_restaurant:restaurantId})||[]};
    },
    /* tras un corte del tiempo real: eventos de la sede desde el último confirmado */
    async since(user,locationId,lastSeq){
      const actor=await actorOf(user),a=can(actor,'orders.read',{locationId});
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      const events=await rpc('kitchen_since',{p_restaurant:restaurantId,p_location:locationId,p_seq:Number(lastSeq)||0});
      return {status:200,ok:true,events,syncedAt:new Date(now()).toISOString()};
    }
  };
}
