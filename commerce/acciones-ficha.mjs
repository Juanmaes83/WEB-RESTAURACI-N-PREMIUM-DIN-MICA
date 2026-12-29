import {codigoValido} from './acciones-referidos.mjs';
// AR06 · Las etiquetas describen el enlace, nunca identifican al visitante.
export const fuentes=['instagram','facebook','whatsapp','tiktok','google','youtube','mesa','web'];
export const contenidos=['anuncio','aviso','recordatorio','resultado','qr','invitacion','respuesta'];
const slugValido=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const identificador=x=>typeof x==='string'&&slugValido.test(x);
function etiqueta(valor,permitidas){
  const v=typeof valor==='string'?valor.trim().toLowerCase():'';
  return permitidas.includes(v)?v:'desconocido';
}
export function origenSeguro(origen){
  return {source:etiqueta(origen?.source,fuentes),content:etiqueta(origen?.content,contenidos)};
}
export function leerEnlace(search){
  const params=new URLSearchParams(search);
  const unico=k=>params.getAll(k).length===1?params.get(k):null;
  const restaurantId=unico('r'),slug=unico('a');
  if(!identificador(restaurantId)||!identificador(slug))return null;
  const invitacion=unico('i');
  return {restaurantId,slug,origen:origenSeguro({source:unico('utm_source'),content:unico('utm_content')}),...(codigoValido(invitacion)?{invitacion}:{})};
}
// La misma página tras entrar con la cuenta: conserva la invitación.
export const rutaPropia=ref=>rutaFicha(ref.restaurantId,ref.slug,ref.origen,ref.invitacion);
export function rutaFicha(restaurantId,slug,origen,invitacion){
  if(!identificador(restaurantId)||!identificador(slug))return '';
  const {source,content}=origenSeguro(origen);
  return '/accion.html?'+new URLSearchParams({r:restaurantId,a:slug,utm_source:source,utm_content:content,...(codigoValido(invitacion)?{i:invitacion}:{})});
}

// Lista cerrada de textos que el responsable autoriza para la web.
export const camposPublicos={organizador:120,requisitos:450,privacidad:1200,contacto:180,resolucion:500,reclamacion:500};
export function validarFicha(a,activar){
  const ficha={};
  for(const [key,limit] of Object.entries(camposPublicos)){
    const value=a.ficha?.[key]??'';
    if(typeof value!=='string'||value.length>limit||(activar&&!value.trim()))return null;
    ficha[key]=value.trim();
  }
  if([a.titulo,a.premio,a.criterios,a.bases,a.reglas,...Object.values(ficha)].some(x=>x?.includes('@')))return null;
  return ficha;
}
