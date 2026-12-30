/* Dominio y hosting · fase 0: la web PUBLICADA de un restaurante, visible en público (sin sesión).
   POST /api/quotes {restaurantId, action:'site'} → {projectId, version, snapshot, media:{ref:urlFirmada}}.
   Solo la última versión publicada (site_publication); las fotos del bucket privado se sirven con URLs firmadas
   de 1 hora y solo si pertenecen a ese restaurante. */
import {accesosEnabled} from './accesos.mjs';
import {moduleOn} from './encendido.mjs';
import {groups} from '../kitchen-review.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const {sinInternos}=require('../studio-movil-datos.js');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const SIGN_SECONDS=3600;

/* referencias «<restaurante>/<objeto>» de la configuración (mismos sitios que lee el editor) */
export function mediaRefs(config,projectId){
  const refs=new Set();
  for(const a of [...Object.values(config?.media||{}),...(config?.dishes||[])]){
    const ref=a?.cloudPath;if(typeof ref!=='string')continue;
    const [scope,object,...extra]=ref.split('/');
    if(scope===projectId&&UUID.test(object||'')&&!extra.length)refs.add(ref);
  }
  return [...refs];
}

/* firma en bloque contra Storage: POST /storage/v1/object/sign/restaurant-drafts {expiresIn, paths} */
export function storageSigner({url,secretKey,fetchImpl=globalThis.fetch,bucket='restaurant-drafts',seconds=SIGN_SECONDS}){
  return async paths=>{
    if(!paths.length)return {};
    const auth=String(secretKey).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${secretKey}`};
    const r=await fetchImpl(`${url}/storage/v1/object/sign/${bucket}`,{method:'POST',
      headers:{apikey:secretKey,...auth,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:seconds,paths})});
    if(!r.ok)return {};
    const out={};
    for(const x of await r.json().catch(()=>[]))if(x?.path&&x.signedURL&&!x.error)out[x.path]=`${url}/storage/v1${x.signedURL}`;
    return out;
  };
}

export function siteService({rpc,sign=async()=>({}),reviews}){
  return {
    /* C31 · solo la lista de agotados de la última publicación: ni la carta entera, ni fotos, ni nada interno */
    async agotados(restaurantId){
      if(!UUID.test(String(restaurantId||'')))return {status:422,ok:false,reason:'restaurant'};
      const p=await rpc('site_publication',{p_restaurant:restaurantId});
      if(!p?.snapshot)return {status:404,ok:false,reason:'unpublished'};
      const l=projectModel.toRuntime(p.snapshot).config?.modules?.order?.unavailable;
      return {status:200,ok:true,version:p.version,agotados:(Array.isArray(l)?l:[]).filter(x=>typeof x==='string'&&x.length<=160).slice(0,600)};
    },
    async site(restaurantId){
    if(!UUID.test(String(restaurantId||'')))return {status:422,ok:false,reason:'restaurant'};
    const p=await rpc('site_publication',{p_restaurant:restaurantId});
    if(!p?.snapshot)return {status:404,ok:false,reason:'unpublished'};
    const config=projectModel.toRuntime(p.snapshot).config||{};
    const media=await sign(mediaRefs(config,p.projectId)).catch(()=>({}));
    const result={status:200,ok:true,projectId:p.projectId,version:p.version,snapshot:sinInternos(p.snapshot),media};   /* existencias y lotes son de la casa */
    if(moduleOn('MARCA_TEST',restaurantId))result.marca=true;
    if(moduleOn('COMPARTIR_PLATO_TEST',restaurantId))result.compartir=true;
    if(moduleOn('CARTA_REACCIONA_TEST',restaurantId))result.reacciona=true;
    if(accesosEnabled(process.env,restaurantId))result.accesos=true;   /* la web no pregunta nada más si está dormido */
    if((reviews??moduleOn('RESTAURANT_KITCHEN_REVIEW_TEST',restaurantId))&&UUID.test(p.projectId)&&Number.isSafeInteger(p.version)&&p.version>0){
      result.kitchen=[];
      try{
        const rows=await rpc('restaurant_kitchen_public',{p_project:p.projectId,p_version:p.version});
        if(Array.isArray(rows))result.kitchen=rows.filter(r=>typeof r?.id==='string'&&typeof r.date==='string'
          && Number.isFinite(Date.parse(r.date)) && Object.entries(groups).every(([k,opts])=>
            Array.isArray(r[k])&&r[k].every(v=>opts.slice(1).includes(v))))
          .map(({id,date,contains,traces,diets})=>({id,date,contains,traces,diets}));
      }catch{ /* Sin dictamen disponible, la carta sigue pendiente. */ }
    }
    return result;
  }};
}
