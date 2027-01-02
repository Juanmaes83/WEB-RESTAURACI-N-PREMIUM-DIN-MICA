/* C9 · Pedir desde la mesa y pagar en el móvil (30/12/2026). Decisión de Juan: se paga al pedir; no se suma a la cuenta.
   POST /api/quotes {restaurantId, action:'mesa-carta', code} → la carta que se puede pedir desde esa mesa, con los precios que cobrará el servidor.
   POST /api/quotes {restaurantId, action:'pedir-mesa-status'} → para el Studio: si está despierta y qué le falta al local.
   · Los precios salen de pricingFromSnapshot (server/quotes.mjs), los mismos del presupuesto y del cobro. Aquí no se calcula ninguno.
   · C46: un plato con tamaños se pide eligiendo uno; los extras son opcionales. El servidor cobra lo elegido y cocina lo lee en el nombre.
   · No necesita tablas nuevas. Dormida: PEDIR_MESA_TEST, y además el QR de mesa encendido. Ver docs/PEDIR-DESDE-LA-MESA.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {qrEnabled} from './qr.mjs';
import {tableService} from './table-calls.mjs';
import {mediaRefs} from './site.mjs';
import {opcionesDe} from './quotes.mjs';
import {buildCatalog} from '../commerce/catalog.mjs';
import {normalizeSites,isOpenAt,enPausa} from '../commerce/locations.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js'),orderModel=require('../class32-order-model.js');
export const pedirMesaEnabled=(e=process.env,id)=>moduleOn('PEDIR_MESA_TEST',id,e)&&qrEnabled(e,id);
const off={status:404,ok:false,reason:'pedir-mesa'};
const FOTO=/^(https:\/\/|\.?\/?assets\/)[^\s"'<>]{1,900}$/,txt=(v,n)=>String(v??'').trim().slice(0,n);

/* el código de la mesa → su nombre, comprobado en la base; null si no existe, está retirada o es de otro local */
export const mesaDe=({rpc,restaurantId})=>async code=>{const r=await tableService({rpc}).table(String(code||''),restaurantId);return r.ok?{code:String(code),label:txt(r.label,40)}:null};

export async function publicada({rpc,restaurantId}){
  const x=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});if(!x?.publication)return null;
  const id=x.publication.projectId||restaurantId,config=projectModel.toRuntime(x.publication.snapshot).config||{};
  return {id,config,snapshot:x.publication.snapshot,sites:normalizeSites(config.modules?.storefront?.locations),version:x.publication.version};
}
/* lo que le falta al local para poder cobrar desde la mesa; vacío = listo */
async function falta({rpc,restaurantId,p,cobro}){
  if(!p)return ['publicar'];const o=p.config.modules?.order||{},f=[];
  if(o.enabled!==true||o.output?.mode!=='online')f.push('pago-online');
  /* el código de la mesa no dice de qué local es: con varios no se adivina */
  if(p.sites.length!==1)f.push(p.sites.length?'varios-locales':'local');
  else if(![...Object.values(p.sites[0].hours),...p.sites[0].exceptions.values()].some(r=>r.length))f.push('horario');
  if(!cobro||(await rpc('connect_get',{p_restaurant:restaurantId}).catch(()=>null))?.chargesEnabled!==true)f.push('cuenta');
  return f;
}
export async function pedirMesaStatus({rpc,restaurantId,cobro=false,env=process.env}){
  if(!pedirMesaEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  return {status:200,ok:true,enabled:true,falta:await falta({rpc,restaurantId,cobro,p:await publicada({rpc,restaurantId})}),...(moduleOn('RONDAS_MESA_TEST',restaurantId,env)?{rondas:true}:{})};
}
export async function mesaCarta({rpc,restaurantId,code,solo=false,cobro=false,sign=async()=>({}),now=Date.now(),env=process.env}){
  if(!pedirMesaEnabled(env,restaurantId))return off;
  const mesa=await mesaDe({rpc,restaurantId})(code);if(!mesa)return {status:404,ok:false,reason:'mesa'};
  const p=await publicada({rpc,restaurantId});
  if((await falta({rpc,restaurantId,p,cobro})).length)return {status:200,ok:true,label:mesa.label,listo:false};   /* al cliente no se le cuenta qué falta */
  if(solo)return {status:200,ok:true,label:mesa.label,listo:true};   /* la pantalla de la mesa solo pregunta si puede ofrecerlo */
  const vuelve=enPausa(p.sites[0],now,true);   /* F39: la cocina ha parado también las mesas */
  const rondas=moduleOn('RONDAS_MESA_TEST',restaurantId,env)?{rondas:true}:{};   /* C47 */
  return {status:200,ok:true,label:mesa.label,listo:true,...rondas,abierto:isOpenAt(p.sites[0],now)&&!vuelve,...(vuelve?{vuelve}:{}),...await cartaDe(p,{sign})};
}
/* la carta publicada, con precio y foto. todo:true añade lo que hoy no se puede pedir: para dividir la cuenta (F60) también vale */
export async function cartaDe(p,{sign=async()=>({}),todo=false}={}){
  const {config,version}=p,site=p.sites[0]||{id:'local',currency:'EUR'},mods=config.modules||{},dishes=config.dishes||[],en=config.i18n?.en?.dishes||{};
  const cat=buildCatalog({locationId:site.id,revision:version,currency:site.currency,dishes,pizzas:[],drinks:orderModel.drinks(mods.cellar),order:mods.order,admin:mods.storefront?.catalog||null,lang:'es'},orderModel);
  const opciones=opcionesDe(config),vende=i=>i.orderable&&i.status==='available';
  const refs=new Map();for(const d of dishes){const r=mediaRefs({dishes:[d]},p.id)[0];if(r)refs.set(d.id,r)}
  const urls=refs.size?await Promise.resolve(sign([...new Set(refs.values())])).catch(()=>({})):{};
  const foto=i=>{const u=refs.has(i.id)?urls[refs.get(i.id)]:i.image;return FOTO.test(String(u||''))?u:''};
  const items=cat.items.filter(i=>i.priceMinor>0).slice(0,400).map(i=>({id:i.id,sec:i.categoryId,name:txt(i.name,120),short:txt(i.short||i.ingredients,240),priceMinor:i.priceMinor,desde:i.fromPrice,foto:foto(i),
    estado:i.status==='sold_out'?'agotado':!vende(i)?'no':i.hasOptions?'elegir':'si',...opciones.get(i.id),
    ...(en[i.id]?{en:{name:txt(en[i.id].name,120),short:txt(en[i.id].short||en[i.id].ingredients,240),sec:txt(en[i.id].category,60)}}:{})})).filter(i=>todo||i.estado!=='no');
  const usadas=new Set(items.map(i=>i.sec));
  return {currency:site.currency,version,
    secciones:cat.categories.filter(c=>usadas.has(c.id)).map(c=>({id:c.id,label:txt(c.label,60)})),items};
}
