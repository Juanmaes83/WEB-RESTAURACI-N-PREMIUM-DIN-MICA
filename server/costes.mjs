/* F58 · Lo que deja cada plato, en el servidor (1/1/2027, dormido con COSTES_TEST). Solo el dueño, por POST /api/pos.
     {action:'costes'}                                → IVA, costes y recetas, con su versión
     {action:'costes-guardar', revision, vat, manual, book} → lo guarda todo junto. El coste de un plato con receta lo calcula el servidor, no quien pide
   Los costes viven en owner_costs (la misma de «Pregúntale a tu restaurante»). Base: supabase/candidates/owner_recipes.sql. Ver docs/COSTE-POR-PLATO.md */
import {moduleOn} from './encendido.mjs';
import {libro,costesDe} from '../commerce/costes.mjs';
import {normalizeVat} from '../commerce/insights.mjs';
export const costesEnabled=(env=process.env,id)=>moduleOn('COSTES_TEST',id,env);
const off={status:503,ok:false,reason:'unavailable'};
const out=r=>{const {ok,errors,...book}=libro(r.book);return {status:200,ok:true,vat:Number(r.vat),costs:r.costs||{},revision:r.revision,book}};
export function costesService({rpc,restaurantId}){
  return {
    async read(){const r=await rpc('owner_recipes_get',{p_restaurant:restaurantId}).catch(()=>null);return r?out(r):off},
    async save({revision,vat,manual,book}={}){
      const v=normalizeVat(vat),b=libro(book),hand={};
      if(v===null||vat===null||vat==='')return {status:422,ok:false,reason:'vat'};
      if(!b.ok)return {status:422,ok:false,reason:'book',errors:b.errors.slice(0,20)};
      if(!Number.isInteger(revision)||revision<0)return {status:422,ok:false,reason:'revision'};
      for(const [id,c] of Object.entries(manual&&typeof manual==='object'&&!Array.isArray(manual)?manual:{}).slice(0,600)){
        if(!id||id.length>160||!(c===null||(Number.isInteger(c)&&c>=0&&c<=100000)))return {status:422,ok:false,reason:'costs',errors:[id.slice(0,160)]};
        hand[id]=c}
      const costs={...hand,...costesDe(b)};
      if(Object.values(costs).some(c=>c>100000))return {status:422,ok:false,reason:'costs',errors:Object.keys(costs).filter(k=>costs[k]>100000)};
      const r=await rpc('owner_recipes_set',{p_restaurant:restaurantId,p_revision:revision,p_vat:v,p_costs:costs,p_book:{ingredientes:b.ingredientes,recetas:b.recetas}}).catch(()=>null);
      if(r?.error==='conflict')return {status:409,ok:false,reason:'conflict'};
      return r?out(r):off;
    }
  };
}
