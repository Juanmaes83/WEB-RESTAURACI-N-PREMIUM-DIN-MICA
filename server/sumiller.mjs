/* F4 · El sumiller de tres preguntas: POST /api/quotes {restaurantId, action:'sumiller', answers?} con la carta PUBLICADA del local.
   Sin answers: si está despierto y los vinos. Con answers: el resultado, calculado con la carta de este momento (un vino agotado hace un minuto ya no sale; lo agotado es lo que el local marca en el Pedido).
   Solo lee. No guarda qué se ha contestado. Interruptor SUMILLER_TEST, nunca en Producción. */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import cellarModel from '../class36-cellar-model.js';
import {list,budgets,find} from '../commerce/sumiller.mjs';
import {pases} from '../commerce/sumiller-pases.mjs';
export const sumillerEnabled=(e=process.env,id)=>moduleOn('SUMILLER_TEST',id,e);
export async function sumiller({rpc,restaurantId,answers,env=process.env}){
  if(!sumillerEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  if(restaurantId==='00000000-0000-4000-8000-000000000000')return {status:200,ok:true,enabled:true,wines:[]};
  let c;try{c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null})}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  if(!c?.publication)return {status:200,ok:true,enabled:true,name:'',accent:null,wines:[],budgets:{caps:[],glass:false,bottle:false}};
  let g;try{g=projectModel.toRuntime(c.publication.snapshot).config||{}}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  const dishes=(g.dishes||[]).filter(d=>d&&d.enabled!==false),cellar=cellarModel.normalize(g.modules?.cellar,dishes),off=g.modules?.order?.unavailable,wines=list(cellar,dishes,off),b=g.brand||{};
  /* B77 · un vino para cada plato del menú, solo si el dueño lo ha marcado en su Bodega */
  const menus=pases(g,wines,{dishes,off,names:new Map(cellar.wines.map(w=>[w.id,w.name]))});
  return {status:200,ok:true,enabled:true,name:String(b.name||b.logoText||'').trim().slice(0,60),accent:/^#[0-9a-f]{6}$/i.test(String(b.accent||''))?b.accent:null,wines,budgets:budgets(wines),...(menus.length?{menus}:{}),...(answers?{result:find(wines,answers)}:{})};
}
