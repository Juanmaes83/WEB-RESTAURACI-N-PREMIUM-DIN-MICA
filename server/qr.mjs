/* M03 · QR dinámico por mesa y local (en rama, sin fusionar).
   POST /api/quotes {restaurantId, action:'qr', code} → {projectId, label, destination, url}.
   El papel lleva /q.html?c=<código>&r=<local>: el código no cambia; el destino se cambia desde Studio.
   Destinos cerrados, siempre páginas propias del local (sin redirecciones abiertas). Cada resolución
   deja un escaneo registrado (restaurant_qr_resolve, solo service_role). */
import {identificador,rutaFicha} from '../commerce/acciones-ficha.mjs';
import {moduleOn} from './encendido.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const CODE=/^[0-9a-f]{16}$/;   /* 16 hex, lo pone la base */
export const DESTINATIONS=Object.freeze(['carta','opinion','cuenta','mesa']);

/* Interruptor (Lote B, 22/12): apagado por defecto y nunca en Producción. Sin él, la ruta no resuelve
   (q.html abre la carta), no hay avisos de mesa y Studio no enseña los paneles. Las tablas siguen siendo candidatas. */
export const qrEnabled=(env=process.env,id)=>moduleOn('RESTAURANT_QR_TEST',id,env);

export function destinationUrl(destination,projectId,code){
  if(!UUID.test(String(projectId||'')))return null;
  const id=encodeURIComponent(projectId);
  /* M08 · la pantalla de mesa es el único destino que lleva el código: sin él no se sabe qué mesa llama */
  if(destination==='mesa'&&CODE.test(String(code||'')))return `/mesa.html?r=${id}&c=${code}`;
  if(destination==='opinion')return `/opinion.html?r=${id}`;
  if(destination==='cuenta')return `/cuenta.html?r=${id}`;
  return `/?restaurantSite=${id}&carta=lectura`;
}

/* la dirección que va impresa: fija para siempre */
export function printedUrl(origin,code,projectId){
  const u=new URL('/q.html',origin);u.searchParams.set('c',code);u.searchParams.set('r',projectId);
  return u.toString();
}

export function qrService({rpc,fichaDisponible}){
  return {async resolve(code,restaurantId){
    if(!CODE.test(String(code||'')))return {status:422,ok:false,reason:'code'};
    if(!UUID.test(String(restaurantId||'')))return {status:422,ok:false,reason:'restaurant'};
    /* la base solo resuelve (y registra el escaneo) si el código es de ese local: el papel lleva los dos */
    const r=await rpc('restaurant_qr_resolve',{p_code:code,p_restaurant:restaurantId});
    if(!r||r.projectId!==restaurantId)return {status:404,ok:false,reason:'unknown'};
    if(!r.published)return {status:404,ok:false,reason:'unpublished'};
    /* mesa retirada: siempre la carta del local; el escaneo puede no anotarse (tope), pero el QR abre igual */
    if(!r.retired&&fichaDisponible&&r.destination?.startsWith('accion:')){
      const slug=r.destination.slice(7);
      if(identificador(slug)&&await fichaDisponible(slug)){
        return {status:200,ok:true,projectId:r.projectId,label:r.label,destination:'accion',
          url:rutaFicha(r.projectId,slug,{source:'mesa',content:'qr'})};
      }
    }
    const destination=!r.retired&&DESTINATIONS.includes(r.destination)?r.destination:'carta';
    return {status:200,ok:true,projectId:r.projectId,label:r.label,destination,url:destinationUrl(destination,r.projectId,code)};
  }};
}
