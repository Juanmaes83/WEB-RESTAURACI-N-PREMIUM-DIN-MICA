/* Dominio y hosting · fase 0: la web PUBLICADA de un restaurante, visible en público (sin sesión).
   POST /api/quotes {restaurantId, action:'site'} → {projectId, version, snapshot, media:{ref:urlFirmada}}.
   Solo la última versión publicada (site_publication); las fotos del bucket privado se sirven con URLs firmadas
   de 1 hora y solo si pertenecen a ese restaurante. */
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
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
export function storageSigner({url,secretKey,fetchImpl=globalThis.fetch,bucket='restaurant-drafts'}){
  return async paths=>{
    if(!paths.length)return {};
    const auth=String(secretKey).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${secretKey}`};
    const r=await fetchImpl(`${url}/storage/v1/object/sign/${bucket}`,{method:'POST',
      headers:{apikey:secretKey,...auth,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:SIGN_SECONDS,paths})});
    if(!r.ok)return {};
    const out={};
    for(const x of await r.json().catch(()=>[]))if(x?.path&&x.signedURL&&!x.error)out[x.path]=`${url}/storage/v1${x.signedURL}`;
    return out;
  };
}

export function siteService({rpc,sign=async()=>({})}){
  return {async site(restaurantId){
    if(!UUID.test(String(restaurantId||'')))return {status:422,ok:false,reason:'restaurant'};
    const p=await rpc('site_publication',{p_restaurant:restaurantId});
    if(!p?.snapshot)return {status:404,ok:false,reason:'unpublished'};
    const config=projectModel.toRuntime(p.snapshot).config||{};
    const media=await sign(mediaRefs(config,p.projectId)).catch(()=>({}));
    return {status:200,ok:true,projectId:p.projectId,version:p.version,snapshot:p.snapshot,media};
  }};
}
