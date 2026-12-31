/* C46 · agotar un plato al momento, sin volver a publicar. Dormido salvo AGOTADO_YA_TEST. Ver docs/AGOTAR-AL-MOMENTO.md
   Un solo punto: la carta publicada sale de la base por `site_publication` y `quotes_context`. Aquí se le suma lo que se acaba de agotar,
   y así lo saben a la vez la web, el QR, la mesa y el cobro. Si la lectura falla, la carta queda como se publicó. */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {localParts} from '../commerce/locations.mjs';
import {buildCatalog} from '../commerce/catalog.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js'),orderModel=require('../class32-order-model.js');

export const agotadoEnabled=(env,id)=>moduleOn('AGOTADO_YA_TEST',id,env);
const lista=v=>Array.isArray(v)?v:[];
export const suma=(snapshot,ids)=>{const m=snapshot.modules||{},o=m.order||{};return {...snapshot,modules:{...m,order:{...o,unavailable:[...new Set([...lista(o.unavailable),...ids])]}}}};

export function conAgotados(rpc,env=process.env){
  return async(name,args)=>{
    const r=await rpc(name,args),id=args?.p_restaurant,site=name==='site_publication';
    if(!(site||name==='quotes_context')||!id||!agotadoEnabled(env,id))return r;
    const snapshot=site?r?.snapshot:r?.publication?.snapshot;if(!snapshot)return r;
    const ids=lista(await rpc('dish_soldout_now',{p_restaurant:id}).catch(()=>null)).map(x=>x?.id).filter(x=>typeof x==='string');
    if(!ids.length)return r;
    return site?{...r,snapshot:suma(snapshot,ids)}:{...r,publication:{...r.publication,snapshot:suma(snapshot,ids)}};
  };
}
/* «hasta mañana» = las 5 de la madrugada del local: una cena que acaba tarde sigue siendo hoy */
export function hastaManana(now,tz){for(let t=Math.floor(now/60000)*60000+60000,i=0;i<1600;i++,t+=60000)if(localParts(t,tz).minutes===300)return new Date(t).toISOString();return new Date(now+864e5).toISOString()}

const PUEDEN=['owner','manager','editor','kitchen'];
/* rpc: la base tal cual, sin sumar: hace falta distinguir lo que está agotado en la carta de lo que se acaba de agotar */
export function agotadoService({rpc,restaurantId,now=()=>Date.now()}){
  async function lee(user){
    if(!user?.id)return {error:{status:401,ok:false,reason:'session'}};
    const roles=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{};
    if(!Object.values(roles).some(r=>PUEDEN.includes(r)))return {error:{status:403,ok:false,reason:'role'}};
    const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});
    if(!c?.publication?.snapshot)return {error:{status:404,ok:false,reason:'unpublished'}};
    const config=projectModel.toRuntime(c.publication.snapshot).config||{},m=config.modules||{},locales=lista(m.storefront?.locations);
    const cat=buildCatalog({locationId:'local',dishes:config.dishes||[],pizzas:[],drinks:orderModel.drinks(m.cellar),order:m.order,admin:m.storefront?.catalog||null,lang:'es'},orderModel);
    return {cat,locales,tz:locales[0]?.timezone||'Europe/Madrid'};
  }
  const pinta=async x=>{const ya=new Map(lista(await rpc('dish_soldout_now',{p_restaurant:restaurantId})).map(r=>[r.id,r.until]));
    return {status:200,ok:true,locales:x.locales.length,platos:x.cat.items.map(i=>({id:i.id,name:i.name,category:i.category,estado:i.status==='sold_out'?'carta':ya.has(i.id)?'ya':'hay',...(ya.get(i.id)?{until:ya.get(i.id)}:{})}))}};
  return {
    async lista(user){const x=await lee(user);return x.error||pinta(x)},
    async pon(user,{dishId,out,manana}={}){
      const x=await lee(user);if(x.error)return x.error;
      if(typeof out!=='boolean'||!x.cat.items.some(i=>i.id===dishId))return {status:422,ok:false,reason:'dish'};
      const r=await rpc('dish_soldout_set',{p_restaurant:restaurantId,p_dish:dishId,p_out:out,p_until:out&&manana!==false?hastaManana(now(),x.tz):null,p_actor:user.id});
      return r?.ok?pinta(x):r;
    }
  };
}
