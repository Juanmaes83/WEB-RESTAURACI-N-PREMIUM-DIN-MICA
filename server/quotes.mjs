/* FS10 en el servidor (ficha 05): presupuesto con la carta PUBLICADA del restaurante.
   El precio se calcula aquí con los mismos módulos que pintan la carta (project-model.js → configuración,
   class32-order-model.js + commerce/catalog.mjs → artículos, commerce/locations.mjs → sedes y franjas,
   commerce/promotions.mjs → cupones y desglose) y commerce/quote.mjs (priceQuote). La base guarda y confirma
   en una sola operación (supabase/migrations/20261216170000_quotes_fs10.sql); al confirmar se escribe en
   order_quotes el total que FS11 cobra. Nunca se acepta un precio del navegador. */
import {createRequire} from 'node:module';
import {randomBytes} from 'node:crypto';
import {requestBody,priceQuote,quoteDigest,quoteDiff} from '../commerce/quote.mjs';
import {buildCatalog} from '../commerce/catalog.mjs';
import {normalizeSites,localParts} from '../commerce/locations.mjs';
import {normalizePromos} from '../commerce/promotions.mjs';
import {normalizeOffer,offerActive} from '../commerce/combo.mjs';
import {templatesFrom} from '../commerce/configurator.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const orderModel=require('../class32-order-model.js');
const fail=(status,reason,extra={})=>({status,ok:false,reason,...extra});

/* C46 · los tamaños y extras que se pueden elegir de cada plato, con su precio en céntimos y sin los agotados. Es la única lista: la usan el cobro y la carta de la mesa */
export function opcionesDe(config){
  const o=orderModel.normalize(config?.modules?.order),fuera=new Set(o.unavailable),n=l=>(l||[]).map(x=>({id:x.id,label:x.label,priceMinor:Math.round(x.price*100)})),out=new Map();
  for(const [id,d] of orderModel.catalog(config?.dishes||[],o)){const v=d.variants?.length?n(d.variants):null,vistos=new Set(),x=n(d.extras).filter(e=>!fuera.has(e.id)&&!vistos.has(e.id)&&vistos.add(e.id));if(v||x.length)out.set(id,{...(v?{variants:v}:{}),...(x.length?{extras:x}:{})})}
  return out;
}

/* configuración publicada → lo que el cálculo necesita. Todas las sedes venden la misma carta publicada.
   configurator (M13): solo si el interruptor CONFIGURADOR_TEST lo enciende; si no, un plato montado no tiene precio. */
export function pricingFromSnapshot(snapshot,{version=0,now=Date.now(),configurator=false}={}){
  const config=projectModel.toRuntime(snapshot).config||{};
  const mods=config.modules||{},sf=mods.storefront||{};
  const sites=normalizeSites(sf.locations);
  const checkout=sf.checkout&&typeof sf.checkout==='object'?sf.checkout:{};
  const promos=normalizePromos(checkout.promos);
  const taxPercent=Math.max(0,Number(checkout.taxPercent)||0);
  const combo=mods.composer?.combo||{};
  const configs=new Map(configurator?templatesFrom(config).map(t=>[t.id,t]):[]);
  const catalogs=new Map(),opciones=opcionesDe(config);
  for(const site of sites){
    const cat=buildCatalog({locationId:site.id,revision:version,currency:site.currency,dishes:config.dishes||[],pizzas:[],
      drinks:orderModel.drinks(mods.cellar),order:mods.order,admin:sf.catalog||null,lang:'es'},orderModel);
    const day=localParts(now,site.timezone).date;
    const offers=new Map((combo.enabled===false?[]:(combo.offers||[])).map(normalizeOffer).filter(Boolean)
      .map(o=>[o.id,{priceMinor:o.baseMinor,orderable:offerActive(o,day),name:o.name}]));
    catalogs.set(site.id,{revision:version,currency:site.currency,offers,configs,
      items:new Map(cat.items.map(i=>[i.id,{priceMinor:i.priceMinor,orderable:i.orderable&&i.status==='available',name:i.name,...opciones.get(i.id)}]))});
  }
  return {catalogs,sites,promos,taxPercent};
}

/* rpc(nombre,args) → jsonb (server/orders.mjs: rpcSupabase en Vercel, PGlite en pruebas) */
export function quotesService({rpc,restaurantId,now=null,ttlMs=10*60000,configurator=false,mesaDe=null,club=null,newId=()=>'q_'+randomBytes(12).toString('base64url')}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  const clock=()=>now?now():Date.now();
  async function context(){
    const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:now?new Date(clock()).toISOString():null});
    if(!c?.publication)return null;                                    /* sin versión publicada no se vende */
    const p=pricingFromSnapshot(c.publication.snapshot,{version:c.publication.version,now:clock(),configurator});
    const booked=new Map();
    for(const b of c.bookings||[]){if(!booked.has(b.locationId))booked.set(b.locationId,new Map());booked.get(b.locationId).set(b.slot,b.booked)}
    const used=c.redemptions||{};
    return {...p,booked,usedCount:code=>used[code]||0,now:clock};
  }
  return {
    /* FS09: ocupación real de las franjas por sede (sin datos del cliente: el código postal no se envía;
       la búsqueda se hace en el navegador con estas cifras) */
    async occupancy(){
      const ctx=await context();if(!ctx)return fail(422,'not-published');
      const out={};
      for(const [loc,m] of ctx.booked)out[loc]=Object.fromEntries(m);
      return {status:200,ok:true,booked:out,at:new Date(clock()).toISOString()};
    },
    /* POST /api/quotes */
    async create(raw){
      const body=requestBody(raw);
      /* C9: pedido desde la mesa. El navegador manda el código del QR; el nombre de la mesa sale de la base */
      if(raw?.mesa!=null){const mesa=mesaDe&&await mesaDe(raw.mesa);if(!mesa)return fail(404,'mesa');body.mode='pickup';delete body.address;body.mesa=mesa}
      /* C10: el navegador dice cuántas veces quiere usar sus puntos; el valor, el saldo y de quién son los pone el servidor */
      if(raw?.points){const b=raw.points;if(!club||body.mesa)return fail(422,'points-off');if(!Number.isInteger(b)||b<1||b>99)return fail(422,'points-limit',{max:0});
        const c=await club();if(!c)return fail(401,'session');if(c.balance<b*c.redeem.points)return fail(422,'points-balance',{balance:c.balance});body.points={blocks:b,...c.redeem}}
      const ctx=await context();if(!ctx)return fail(422,'not-published');
      /* M01 · R5: la web publicada no elige local (el selector solo está en ?tienda=ensayo). Con UN solo local,
         es ese; con varios no se adivina (422 location). Un local indicado nunca se cambia. */
      if(!body.locationId&&ctx.sites.length===1)body.locationId=ctx.sites[0].id;
      const cat=ctx.catalogs.get(body.locationId);
      if(cat&&body.revision!==null&&body.revision!==cat.revision)return fail(409,'revision',{revision:cat.revision});
      const r=priceQuote(body,ctx);if(!r.ok)return r;
      const id=newId(),q={...r.q,id,expiresAt:new Date(clock()+ttlMs).toISOString()};
      q.digest=quoteDigest(q);
      await rpc('quotes_save',{p_restaurant:restaurantId,p_id:id,p_body:body,p_quote:q,p_expires:q.expiresAt});
      return {status:201,ok:true,quote:q};
    },
    /* POST /api/quotes/{id}/confirm · accept: el digest que el cliente ha visto */
    async confirm(id,{accept}={}){
      const e=await rpc('quotes_get',{p_restaurant:restaurantId,p_id:String(id||'')});
      if(!e)return fail(404,'not-found');
      if(e.status==='confirmed')return e.result;                         /* repetir no duplica */
      if(clock()>Date.parse(e.expiresAt))return fail(410,'expired');
      const ctx=await context();if(!ctx)return fail(422,'not-published');
      const fresh=priceQuote({...e.body,revision:null,slot:e.quote.slot},ctx);
      if(!fresh.ok)return fresh;
      const nq={...e.quote,...fresh.q,id,expiresAt:e.quote.expiresAt};nq.digest=quoteDigest(nq);
      if(nq.digest!==accept){
        await rpc('quotes_save',{p_restaurant:restaurantId,p_id:id,p_body:e.body,p_quote:nq,p_expires:nq.expiresAt});
        return fail(409,'changed',{diff:quoteDiff(e.quote,nq),quote:nq});
      }
      const site=ctx.sites.find(s=>s.id===nq.locationId);
      const code=nq.breakdown.applied[0]?.code||'';
      const promo=code&&ctx.promos.find(p=>p.code===code);
      const mine=e.body.points?club&&await club():null;
      if(e.body.points&&!mine)return fail(401,'session');
      return rpc(mine?'quotes_confirm_points':'quotes_confirm',{p_restaurant:restaurantId,p_id:id,p_location:nq.locationId,p_slot:nq.slot,
        p_capacity:e.body.mesa?1e6:site.capacityPerSlot,p_coupon:code,p_max_uses:promo?.maxUses||0,p_total:nq.breakdown.totalMinor,
        p_currency:nq.currency,p_mode:nq.mode,
        ...(mine?{p_user:mine.userId,p_program:mine.program,p_points:nq.breakdown.points}:{})});
    }
  };
}
