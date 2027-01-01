/* C43 · El QR de cada plato (30/12/2026). POST /api/quotes {restaurantId, action:'plato', plato} → ese plato, como está HOY en la web publicada.
   · El papel lleva solo el local y el plato: ni precio ni versión. Por eso no caduca al cambiar el precio.
   · Los alérgenos solo salen si la cocina ha firmado esa versión; si no, la página dice que se pregunte en sala.
   · No necesita tablas. Dormida: QR_PLATO_TEST; apagada, el papel abre la carta del local. Ver docs/QR-DE-CADA-PLATO.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {siteService,mediaRefs} from './site.mjs';
import {groups} from '../kitchen-review.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
export const qrPlatoEnabled=(e=process.env,id)=>moduleOn('QR_PLATO_TEST',id,e);
const FOTO=/^(https:\/\/|\.?\/?assets\/)[^\s"'<>]{1,900}$/,txt=(v,n)=>typeof v==='string'||typeof v==='number'?String(v).replace(/\s+/g,' ').trim().slice(0,n):'';
const ingredientes=v=>txt(Array.isArray(v)?v.filter(x=>typeof x==='string').join(', '):v,400);
export async function plato({rpc,restaurantId,id,sign=async()=>({}),env=process.env}){
  if(!qrPlatoEnabled(env,restaurantId))return {status:404,ok:false,reason:'qr-plato'};
  const s=await siteService({rpc}).site(restaurantId);if(!s.ok)return s;
  const c=projectModel.toRuntime(s.snapshot).config||{},b=c.brand||{},no=new Set(c.modules?.order?.unavailable||[]),all=(c.dishes||[]).filter(d=>d&&txt(d.name,1)&&d.id&&d.enabled!==false&&!d.hidden);
  const marca={name:txt(b.name||b.logoText,60),accent:b.accent,ink:b.ink,paper:b.paper,fontDisplay:b.fontDisplay},d=all.find(x=>String(x.id)===String(id??''));
  const suyo=x=>!!d?.category&&x.category===d.category,mas=[...all.filter(x=>x!==d&&suyo(x)),...all.filter(x=>x!==d&&!suyo(x))].filter(x=>!no.has(x.id)).slice(0,3),ver=[...(d?[d]:[]),...mas];
  const ref=x=>mediaRefs({dishes:[x]},s.projectId)[0],refs=[...new Set(ver.map(ref).filter(Boolean))],urls=refs.length?await Promise.resolve(sign(refs)).catch(()=>({})):{};
  const foto=x=>{const u=ref(x)?urls[ref(x)]:x.image;return FOTO.test(String(u||''))?u:''},en=c.i18n?.en?.dishes||{};
  const otros=mas.map(x=>({id:x.id,name:txt(x.name,120),price:txt(x.price,24),foto:foto(x),...(en[x.id]?.name?{en:{name:txt(en[x.id].name,120)}}:{})}));
  if(!d)return {status:404,ok:false,reason:'plato',marca,mas:otros};
  const k=(s.kitchen||[]).filter(x=>x.id===d.id),con=x=>Object.keys(groups).map(g=>[g,(k[0][g]||[])]).filter(([,v])=>v.length);
  return {status:200,ok:true,version:s.version,marca,
    plato:{id:d.id,name:txt(d.name,120),short:txt(d.short||d.description,400),ingredients:ingredientes(d.ingredients),price:txt(d.price,24),agotado:no.has(d.id),foto:foto(d),
      ...(en[d.id]?{en:{name:txt(en[d.id].name,120),short:txt(en[d.id].short||en[d.id].description,400),ingredients:ingredientes(en[d.id].ingredients)}}:{}),
      alergenos:k.length===1&&ingredientes(d.ingredients||d.recipe)?{date:String(k[0].date).slice(0,10),...Object.fromEntries(con())}:null},
    mas:otros};
}
