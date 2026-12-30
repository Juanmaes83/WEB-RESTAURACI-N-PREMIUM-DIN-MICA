/* Próximas noches (EX12, 30/12/2026): el cartel público de las noches especiales de un local. Puro: sin red ni DOM.
   Lo usan el servidor (lo publicado) y el Studio (el borrador), para que digan lo mismo. El estado lo calcula la pieza de Codex (labs/campanas-eventos).
   No es la invitación privada (commerce/invitacion.mjs): aquí no hay invitados, respuestas ni datos de nadie.
   Guarda en `modules.noches`: {lista:[{id,on,es,en,fecha,foto,completo,programa:[{hora,es,en}],ids:[plato]}]}. Ver docs/PROXIMAS-NOCHES.md */
import {poster} from '../labs/campanas-eventos/engine.mjs';
import {PHOTOS} from './invitacion.mjs';
import {platos,nombreLocal} from './experiencias.mjs';
export {nombreLocal};
export const TOPE=Object.freeze({noches:8,programa:6,platos:6});
/* fotos de nuestra biblioteca, o la del primer plato elegido, que es del local */
export const FOTOS=PHOTOS;
const FECHA=/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?(?:Z|[+-]\d\d:\d\d)$/,HORA=/^([01]\d|2[0-3]):[0-5]\d$/,ID=/^[a-z0-9-]{1,40}$/;
const txt=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'',lista=v=>Array.isArray(v)?v:[];
export const zonaDe=config=>{const z=config?.modules?.storefront?.timezone;try{new Intl.DateTimeFormat('es',{timeZone:z||'x'});return z}catch{return 'Europe/Madrid'}};

/* lo guardado, saneado: lo desconocido se ignora */
export function ajustes(raw){
  const vistos=new Set();
  return {lista:lista(raw?.lista).filter(n=>n&&ID.test(n.id||'')&&!vistos.has(n.id)&&vistos.add(n.id)).slice(0,TOPE.noches).map(n=>({
    id:n.id,on:n.on===true,es:txt(n.es,80),en:txt(n.en,80),fecha:FECHA.test(n.fecha||'')&&Number.isFinite(Date.parse(n.fecha))?n.fecha:'',
    foto:n.foto==='plato'||Object.hasOwn(FOTOS,n.foto||'')?n.foto:'',completo:n.completo===true,
    programa:lista(n.programa).slice(0,TOPE.programa).map(l=>({hora:HORA.test(l?.hora||'')?l.hora:'',es:txt(l?.es,90),en:txt(l?.en,90)})),
    ids:[...new Set(lista(n.ids).filter(x=>typeof x==='string'&&x))].slice(0,TOPE.platos)}))};
}
/* cada noche como la pide el cartel, y qué le falta: '' si se puede enseñar */
export function revisa(config,{now=new Date(),...opts}={}){
  const a=ajustes(config?.modules?.noches),{menu}=platos(config,opts),por=new Map(menu.map(d=>[d.id,d])),zona=zonaDe(config);
  return {menu,zona,noches:a.lista.map(n=>{
    const ids=n.ids.filter(id=>por.has(id)),image=n.foto==='plato'?ids.map(id=>por.get(id).image).find(Boolean)||null:n.foto?'/'+FOTOS[n.foto]:null;
    const evento={id:n.id,es:n.es,en:n.en||n.es,zona,fecha:n.fecha,estado:n.completo?'completo':'proximo',image,
      programa:n.programa.filter(l=>l.hora&&l.es).sort((x,y)=>orden(x.hora)-orden(y.hora)).map(l=>({...l,en:l.en||l.es})),ids};
    const falta=!n.es?'nombre':!n.fecha?'fecha':poster(evento,now).state==='terminado'?'pasada':'';
    return {on:n.on,falta,evento};
  })};
}
/* el programa de una noche cruza las doce: la 01:00 va detrás de las 23:00 */
const orden=h=>{const m=+h.slice(0,2)*60+ +h.slice(3);return m<360?m+1440:m};
export const publicas=r=>r.noches.filter(n=>n.on&&!n.falta).map(n=>n.evento).sort((a,b)=>Date.parse(a.fecha)-Date.parse(b.fecha));
