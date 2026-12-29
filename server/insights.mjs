/* F1 · «Pregúntale a tu restaurante» en el servidor (lote F, 28/12/2026, dormido). Solo el dueño, por POST /api/pos.
     {action:'insights', endDate}            → las seis respuestas (commerce/insights.mjs)
     {action:'insights-costs', vat, costs}   → guarda los costes que cambian y devuelve cómo quedan
   Al navegador solo viajan las respuestas: ni pedidos sueltos ni clientes. Base candidata: supabase/candidates/owner_insights.sql.
   Interruptor INSIGHTS_TEST=1, nunca en Producción. Ver docs/PREGUNTALE-A-TU-RESTAURANTE.md */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import {normalizeSites} from '../commerce/locations.mjs';
import {answers,normalizeCosts,normalizeVat,shift,WEEKS} from '../commerce/insights.mjs';
import {pairsEnabled} from './pos.mjs';
import {remap,FUERA} from '../integrations/pos-parejas.mjs';
export const insightsEnabled=(env=process.env,id)=>moduleOn('INSIGHTS_TEST',id,env);
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
const today=(tz,now)=>new Intl.DateTimeFormat('en-CA',{timeZone:tz}).format(new Date(now));
export function insightsService({rpc,restaurantId,now=Date.now}){
  const config=async()=>{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:new Date(now()).toISOString()});return c?.publication?.snapshot?projectModel.toRuntime(c.publication.snapshot).config||{}:{}},off={status:503,ok:false,reason:'unavailable'};
  return {
    async read({endDate}={}){
      if(!isDay(endDate))return {status:422,ok:false,reason:'endDate'};
      /* si la carta no se puede leer, se dice: sin ella los días cerrados parecerían días sin ventas */
      const cfg=await config().catch(()=>null);if(!cfg)return off;
      const sites=normalizeSites(cfg.modules?.storefront?.locations),day=today(sites[0]?.timezone||'Europe/Madrid',now());
      /* el día de hoy va a medias: contarlo haría flojo al día en que se mira */
      const end=endDate>=day?shift(day,-1):endDate;
      const data=await rpc('owner_sales',{p_restaurant:restaurantId,p_from:shift(end,-(WEEKS*7-1)),p_to:end}).catch(()=>null);
      /* el TPV habla con sus códigos: se leen con las parejas de hoy. Lo que no es un plato (una bolsa) no entra en las preguntas de platos */
      if(data?.pos?.length&&pairsEnabled(process.env,restaurantId)){const c=await rpc('pos_connection',{p_restaurant:restaurantId}).catch(()=>null);
        data.pos=data.pos.map(x=>{const e=remap(x.e,c);return {...x,e:{...e,lines:(e.lines||[]).filter(l=>l.productId!==FUERA)}}})}
      return data?{status:200,ok:true,...answers({data,config:cfg,sites,end})}:off;
    },
    async costs({vat,costs}={}){
      const v=normalizeVat(vat),cfg=await config().catch(()=>null);if(!cfg)return off;
      const c=normalizeCosts(costs,(cfg.dishes||[]).map(d=>d.id));
      if(v===null)return {status:422,ok:false,reason:'vat'};
      if(!c.ok)return {status:422,ok:false,reason:'costs',errors:c.errors};
      const r=await rpc('owner_costs_set',{p_restaurant:restaurantId,p_vat:v,p_costs:c.costs}).catch(()=>null);
      return r?{status:200,ok:true,...r}:off;
    }
  };
}
