/* Ficha 56 en el servidor: avisos firmados del TPV / reservas y conciliación con el cierre Z.
   Reutiliza integrations/pos-ledger.mjs (validate, mapEvent, reconcile, toReservation, verifySignature).
   El TPV del local llama a POST /api/pos?restaurant=<id> con X-Signature: sha256=<HMAC del cuerpo>. */
import {moduleOn} from './encendido.mjs';
import {validate,mapEvent,reconcile,toReservation,verifySignature,emptyLedger} from '../integrations/pos-ledger.mjs';
import {randomBytes} from 'node:crypto';
import {summarize} from '../commerce/owner-summary.mjs';
import {remap,pairList,mergePairs} from '../integrations/pos-parejas.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js'),orderModel=require('../class32-order-model.js');

const text=v=>String(v??'').trim();
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(text(s));

/* M20 dormida (Lote D, 22/12/2026): owner_week es candidata; sin WEEK_SUMMARY_TEST=1, o en Producción, la ruta no existe. */
export const weekEnabled=(env=process.env,id)=>moduleOn('WEEK_SUMMARY_TEST',id,env);
/* Parejas TPV ↔ carta (29/12/2026), dormida: sin TPV_PAREJAS_TEST=1, o en Producción si el local no está en la lista, la ruta no existe. */
export const pairsEnabled=(env=process.env,id)=>moduleOn('TPV_PAREJAS_TEST',id,env);
export function posService({rpc,restaurantId}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  /* la carta PUBLICADA: platos y, si hay Bodega, sus copas y botellas */
  const card=async()=>{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:new Date().toISOString()});if(!c?.publication?.snapshot)return null;
    const cfg=projectModel.toRuntime(c.publication.snapshot).config||{};
    return [...(cfg.dishes||[]).filter(d=>text(d.id)&&text(d.name)).map(d=>({id:text(d.id),name:text(d.name),price:text(d.price),group:text(d.category)})),
      ...orderModel.drinks(cfg.modules?.cellar).map(d=>({id:d.id,name:d.name,price:d.price,group:'bodega'}))]};
  /* pos_day trae las ventas de los 90 días anteriores: con el día de mañana entra todo lo de hoy, sea cual sea el huso */
  const recent=()=>rpc('pos_day',{p_restaurant:restaurantId,p_date:new Date(Date.now()+864e5).toISOString().slice(0,10)});
  return {
    /* aviso entrante del TPV (sin sesión: lo autentica la firma) */
    async event(raw,signature){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});
      if(!c)return {status:404,ok:false,reason:'not-connected'};
      if(!await verifySignature(c.secret,raw,signature))return {status:401,ok:false,reason:'signature'};
      let e;try{e=JSON.parse(raw)}catch{return {status:422,ok:false,reason:'json'}}
      const errors=validate(e);
      if(errors.length)return {status:422,ok:false,reason:'invalid',errors};
      const mapped=mapEvent(e,c.mapping);
      const r=await rpc('pos_ingest',{p_restaurant:restaurantId,p_raw:e,p_mapped:mapped});
      const unmapped=(mapped.lines||[]).filter(l=>!l.productId).map(l=>l.externalId);
      return {...r,...(unmapped.length?{unmapped}:{}),...(e.type==='reservation'&&r.ok?{reservation:toReservation(mapped)}:{})};
    },
    /* aviso de Square ya verificado y traducido (server/square.mjs): mismo libro, misma idempotencia */
    async ingestTranslated(e){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});
      if(!c)return {status:404,ok:false,reason:'not-connected'};
      const errors=validate(e);if(errors.length)return {status:422,ok:false,reason:'invalid',errors};
      return rpc('pos_ingest',{p_restaurant:restaurantId,p_raw:e,p_mapped:mapEvent(e,c.mapping)});
    },
    /* dueño: crear o actualizar el enlace. El secreto nuevo se devuelve UNA vez. */
    async connect({source,mapping,rotate}={}){
      if(!/^(tpv|reservas):[a-z0-9-]+$/.test(text(source)))return {status:422,ok:false,reason:'source'};
      const prev=await rpc('pos_connection',{p_restaurant:restaurantId}),was=prev?.mapping||{},src=text(source);
      /* sin `mapping` no se borra lo emparejado. Al cambiar de TPV sus códigos se guardan aparte y vuelven si se vuelve a él */
      const {archive={},...now}=was,m=mapping&&typeof mapping==='object'?{products:mapping.products||{},restaurants:mapping.restaurants||{}}
        :!prev||prev.source===src?was:{...(archive[src]||{}),archive:{...archive,[prev.source]:now}};
      const secret=!prev||rotate?'pos_'+randomBytes(24).toString('hex'):'';
      const r=await rpc('pos_connect',{p_restaurant:restaurantId,p_source:text(source),p_secret:secret,p_mapping:m});
      return {status:200,ok:true,...r,...(secret?{secret}:{})};
    },
    async status(){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});
      return {status:200,ok:true,connected:!!c,...(c?{source:c.source,mapping:c.mapping,updatedAt:c.updated_at}:{}),...(pairsEnabled(process.env,restaurantId)?{pairs:true}:{})};
    },
    /* dueño: qué ha vendido el TPV en 90 días y con qué plato de la carta va cada código */
    async pairs(){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});if(!c)return {status:404,ok:false,reason:'not-connected'};
      const catalog=await card();if(!catalog)return {status:409,ok:false,reason:'unpublished'};
      return {status:200,ok:true,source:c.source,catalog,...pairList(await recent()||[],c,catalog)};
    },
    async savePairs(changes){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});if(!c)return {status:404,ok:false,reason:'not-connected'};
      const catalog=await card();if(!catalog)return {status:409,ok:false,reason:'unpublished'};
      const m=mergePairs(c.mapping?.products||{},changes,catalog);if(!m.ok)return {status:422,ok:false,reason:'pairs',errors:m.errors};
      await rpc('pos_connect',{p_restaurant:restaurantId,p_source:c.source,p_secret:'',p_mapping:{...(c.mapping||{}),products:m.products}});
      return this.pairs();
    },
    /* FS16 · resumen del día para el dueño: TPV (libro de la ficha 56) + pedidos online cobrados (FS11), sin doble
       conteo por ref; en preparación (FS12) y presupuestos aparte (interacciones, no dinero). «Sin datos» ≠ cero. */
    async summary({businessDate,now=Date.now()}={}){
      if(!isDay(businessDate))return {status:422,ok:false,reason:'businessDate'};
      const [rows,day]=await Promise.all([rpc('pos_day',{p_restaurant:restaurantId,p_date:businessDate}),rpc('owner_day',{p_restaurant:restaurantId,p_date:businessDate})]);
      const ledger=emptyLedger();
      for(const {raw,e} of rows||[])if(e.businessDate===businessDate)ledger.events[raw.source+'|'+raw.eventId]={raw,e:{...e,restaurantId}};
      for(const o of day?.online||[]){
        const base={source:'online:pedidos',restaurantId,businessDate,currency:o.currency,orderRef:o.ref};
        ledger.events['online|'+o.ref]={raw:{},e:{...base,eventId:o.ref,type:'sale',total:o.totalMinor,lines:[{productId:'online',qty:1,amount:o.totalMinor}]}};
        if(o.refundedMinor>0)ledger.events['online-r|'+o.ref]={raw:{},e:{...base,orderRef:undefined,eventId:o.ref+'-dev',type:'refund',refundOf:o.ref,total:o.refundedMinor,lines:[{productId:'online',qty:1,amount:o.refundedMinor}]}};
      }
      const s=summarize({ledger,restaurantId,businessDate,cutoff:new Date(now).toISOString(),
        categories:new Map([['online','Pedidos online']]),inPreparation:day?Number(day.inPreparation):null,
        interactions:day?{quotes:Number(day.quotes)}:null});
      return {...s,state:s.status,status:200,ok:true};   /* state: 'ok' | 'no-data' */
    },
    /* M20 · la semana frente a la anterior, solo con lo registrado (función candidata owner_week) */
    async week({endDate}={}){
      if(!isDay(endDate))return {status:422,ok:false,reason:'endDate'};
      const w=await rpc('owner_week',{p_restaurant:restaurantId,p_end:endDate}).catch(()=>null);
      return w?{status:200,ok:true,...w}:{status:503,ok:false,reason:'unavailable'};
    },
    /* dueño: conciliar el día con el cierre Z del TPV; cada diferencia identificada */
    async reconcile(close={}){
      if(!isDay(close.businessDate))return {status:422,ok:false,reason:'businessDate'};
      const rows=await rpc('pos_day',{p_restaurant:restaurantId,p_date:close.businessDate})||[];
      const c=pairsEnabled(process.env,restaurantId)?await rpc('pos_connection',{p_restaurant:restaurantId}):null;
      const ledger=emptyLedger();
      for(const {raw,e} of rows)ledger.events[raw.source+'|'+raw.eventId]={raw,e:remap(e,c)};
      return {status:200,ok:true,...reconcile(ledger,{...close,restaurantId:undefined})};
    }
  };
}
