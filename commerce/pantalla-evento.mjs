/* La pantalla de una celebración (C49, fase 3): lo que la tele de la sala puede decir de UNA fiesta, elegida por su enlace. Nunca «la de hoy».
   Reglas puras, para el servidor, la página, el ensayo y las pruebas. De las mesas, solo su nombre, su forma y sus sillas (B53). Sin invitados y sin enlaces de familia. Ver docs/SALA-Y-ESPERA.md */
import {contentFrom} from './invitacion.mjs';
import {enIngles} from './invitacion-guia.mjs';
import {horario} from './programa-evento.mjs';
import {plan} from './evento-mesas.mjs';
import {eventCard} from './sala.mjs';
import {fase,tiempos} from './web-evento.mjs';
import {brindisDe} from './brindis.mjs';
const H=36e5;
/* con «solo familias», la tele se abre tres horas antes y ya; las gracias se quedan tres horas */
export const ANTES=3*H,GRACIAS=3*H,SIN_PERMISO=10*6e4;
/* r: {content, event, web, tables} de la base. null: no hay nada que enseñar ahora */
export function pantallaDe(r,now){
  const T=r?.web&&tiempos(r.web,r.event);if(!T)return null;
  const c=contentFrom(r.content),en=enIngles(c),until=Date.parse(T.endsAt)+GRACIAS,cerrada=r.web.audience!=='link',de=Date.parse(T.startsAt);
  if(!c.title||c.avance||now>=until||cerrada&&now<de-ANTES)return null;
  const {title,seal,hosts,time,place,image,color}=eventCard(c,until),prog=!cerrada&&Array.isArray(r.web.blocks)&&r.web.blocks.includes('program');
  const filas=prog?horario(c,r.event).filas||[]:[],enActo=Object.fromEntries((en.actos||[]).map(a=>[a.id,a.titulo]));
  return {title,titleEn:en.title,seal,hosts,time,place,image,color,house:c.house||'',event:r.event,startsAt:de,endsAt:Date.parse(T.endsAt),until,familia:cerrada,look:c.look,brindis:now>=de&&now<Date.parse(T.endsAt)?brindisDe(r.web.toast,now):null,
    /* B53: con «solo familias» o sin «Mi mesa» en la web, la tele tampoco dice las mesas */
    mesas:cerrada||!r.web.blocks?.includes('myTable')||!Array.isArray(r.tables)?[]:plan({tables:r.tables.map((m,i)=>({...m,id:'t'+i}))},[]).tables.map(({name,shape,seats})=>({name,shape,seats})),
    /* el último acto sin hora de fin dura hasta que acaba la fiesta, también pasada la medianoche */
    actos:filas.map(a=>({desde:a.desde,hasta:a.hasta??Math.max(a.desde+1,Date.parse(T.endsAt)),inicio:a.inicio,titulo:a.titulo,tituloEn:enActo[a.id]||a.titulo,lugar:a.lugar||''}))};
}
/* qué se ve a esta hora: la bienvenida, lo que pasa ahora y lo siguiente, o las gracias */
export function ahoraEn(d,now){
  const f=fase({startsAt:new Date(d.startsAt).toISOString(),endsAt:new Date(d.endsAt).toISOString(),expiresAt:new Date(d.until).toISOString()},now);
  if(f==='before')return {fase:f,es:null,luego:d.actos[0]||null};
  if(f!=='during')return {fase:f,es:null,luego:null};
  /* el último que ha empezado y no ha acabado: si dos se pisan, manda el de ahora */
  return {fase:f,es:d.actos.filter(a=>a.desde<=now&&now<a.hasta).at(-1)||null,luego:d.actos.find(a=>a.desde>now&&a.desde<d.endsAt)||null};
}
export const eventScreenUrl=(origin,r,i)=>`${origin}/pantalla.html?r=${encodeURIComponent(r)}&i=${encodeURIComponent(i)}`;
export const invitadosUrl=(origin,r,i)=>`${origin}/invitacion.html?r=${encodeURIComponent(r)}&i=${encodeURIComponent(i)}`;
