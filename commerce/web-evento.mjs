/* La web viva del evento (C49, fase 1): qué momento es, qué se puede hacer y cuál es la primera acción. Reglas puras: ni red, ni página, ni base.
   Recibe la hora y lo que ya está permitido; nunca decide permisos. Ver docs/WEB-VIVA-EVENTO-IMPLEMENTACION.md */
import {horario} from './programa-evento.mjs';
import {brindisDe} from './brindis.mjs';
export const FASES=Object.freeze(['before','during','after']);
/* los trozos que puede llevar la web. Lo que no esté en esta lista, no sale */
export const BLOQUES=Object.freeze({save:['before'],rsvp:['before'],answer:['before'],program:['before','during','after'],guide:['before','during'],myTable:['during'],camera:['during'],voice:['during','after'],reveal:['after'],album:['during','after'],book:['after']});
export const LLEGADA=90*6e4;
/* inicio incluido, fin excluido. Con una fecha que no se entiende, no hay web: se queda la invitación de siempre */
export function fase({startsAt,endsAt,expiresAt},now){const [a,b,c]=[startsAt,endsAt,expiresAt].map(x=>Date.parse(x));if(![a,b,c,now].every(Number.isFinite)||!(a<b&&b<c))return '';return now<a?'before':now<b?'during':now<c?'after':'ended'}
/* tiene: {save,rsvp,answer,program,guide,myTable,camera,voice,reveal,album,book}, cada uno ya permitido para quien mira. mine: su respuesta, o null */
export function webDe({startsAt,endsAt,expiresAt},now,{tiene={},mine=null,avance=false}={}){
  const phase=fase({startsAt,endsAt,expiresAt},now);if(!phase)return null;const base={phase,serverNow:new Date(now).toISOString(),nextChangeAt:{before:startsAt,during:endsAt,after:expiresAt}[phase]||null,primary:null,blocks:[]};
  if(phase==='ended')return base;
  if(avance)return phase==='before'&&tiene.save?{...base,primary:'save',blocks:['save']}:base;
  const no=mine?.coming===false,blocks=Object.keys(BLOQUES).filter(k=>tiene[k]===true&&BLOQUES[k].includes(phase)&&!(k==='rsvp'&&mine)&&!(k==='answer'&&!mine)&&!(no&&k!=='answer')&&!(k==='reveal'&&tiene.album));
  const orden=no?[]:{before:mine?['program','guide']:['rsvp','guide','program'],during:now-Date.parse(startsAt)<LLEGADA?['myTable','program','camera']:['camera','program','album','myTable'],after:['album','reveal','book']}[phase];
  return {...base,primary:orden.find(k=>blocks.includes(k))||null,blocks};
}
/* los seis momentos del ensayo, dos por fase. La fiesta tiene siempre la misma fecha: lo que se mueve es el reloj */
export const MOMENTOS=Object.freeze({reserva:'before',invitacion:'before',llegada:'during',fiesta:'during',noche:'after',recuerdos:'after'});
export const momentoDe=q=>Object.hasOwn(MOMENTOS,q.get('momento')||'')?q.get('momento'):'invitacion';
export const horaDe=(k,{startsAt,endsAt},hoy)=>({llegada:Date.parse(startsAt)+10*6e4,fiesta:Date.parse(startsAt)+235*6e4,noche:Date.parse(endsAt)+8*36e5,recuerdos:Date.parse(endsAt)+40*36e5})[k]??hoy;

/* ---- fase 2 · la web de verdad ---- */
/* lo que el dueño puede elegir. El álbum va con la cámara: no se elige aparte */
export const ELEGIR=Object.freeze(['program','guide','myTable','camera','voice','book']);
const HORA=/^([01]\d|2[0-3]):[0-5]\d$/;
/* las horas van aparte del día: si la fiesta cambia de fecha, se mueven con ella. Acabar «antes» de empezar es acabar de madrugada */
export function tiempos({start,end},event){
  if(!HORA.test(start||'')||!HORA.test(end||'')||start===end)return null;
  const uno=(inicio,dia)=>horario({zona:'Europe/Madrid',actos:[{id:'w',dia,inicio,fin:'',titulo:'w'}]},event).filas?.[0]?.desde,a=uno(start,0),b=uno(end,end<start?1:0);
  /* la base cuenta días enteros: el día 30 el enlace vale hasta medianoche. Aquí se deja un día más, para que la web no acabe esa tarde y salga en su lugar la invitación antigua */
  /* una hora que ese día no existe o se repite no se adivina */
  return Number.isFinite(a)&&Number.isFinite(b)&&a<b?{startsAt:new Date(a).toISOString(),endsAt:new Date(b).toISOString(),expiresAt:new Date(a+31*864e5).toISOString()}:null;
}
export function configDe(x,event){
  const c={schema:1,audience:x?.audience,start:x?.start,end:x?.end,blocks:ELEGIR.filter(k=>Array.isArray(x?.blocks)&&x.blocks.includes(k))};
  return ['link','family'].includes(c.audience)&&tiempos(c,event)?{ok:true,config:c}:{ok:false};
}
/* lo primero que se le propone: empieza con el primer acto, o con la hora de la invitación, y acaba a la una */
export const porDefecto=c=>({audience:'link',start:c.actos?.[0]?.inicio||(HORA.test(c.time||'')?c.time:'14:00'),end:'01:00',blocks:['program','guide','myTable']});
/* lo que contesta el servidor a quien mira. live: lo publicado; c: la invitación ya filtrada; mine: su respuesta ya filtrada.
   media: lo que dice la base de la cámara y las voces (fase 4), con las partes que esa familia puede usar; null si no se han elegido, están apagadas o no hay cámara puesta */
export function webPublica(live,event,now,{content:c,mine=null,open=false,media:m=null}){
  const T=live&&tiempos(live,event);if(!T||!c)return null;const pone=k=>Array.isArray(live.blocks)&&live.blocks.includes(k),suya=k=>m?.parts?.includes(k)===true,cam=pone('camera')&&m?.camera===true,voz=pone('voice')&&m?.voz===true,book=pone('book')&&/^[0-9a-f-]{36}$/.test(live.book||'')?live.book:'';
  const tiene={save:c.avance===true,rsvp:open,answer:true,program:pone('program')&&!!(c.actos?.length||c.programa||c.faq),guide:pone('guide')&&!!c.guia,myTable:pone('myTable')&&!!mine?.tables?.length,book:!!book,camera:cam&&m.can&&suya('camera'),voice:voz&&m.voice&&suya('voice'),reveal:cam&&!m.revealed,album:cam&&m.revealed&&m.photos>0&&suya('camera')};
  const w=webDe(T,now,{tiene,mine,avance:c.avance===true});if(!w||w.phase==='ended')return null;
  /* al que no viene no se le anuncia lo que no va a tener */
  const va=mine?.coming!==false&&!c.avance;
  const brindis=va&&w.phase==='during'?brindisDe(live.toast,now):null;
  return {revision:live.revision||0,...w,...(brindis?{brindis}:{}),...(va?{next:{during:pone('myTable')||tiene.program||cam&&suya('camera'),after:!!book||cam&&suya('camera'),...(cam&&suya('camera')?{camera:true}:{}),...(book?{book:true}:{})}}:{}),...(va&&cam?{media:{reveal:m.reveal,shots:m.shots,photos:m.photos}}:{}),
    /* quien entra con el enlace general no recibe pase: se le dice dónde está el código */
    ...(va&&cam&&m.can&&!suya('camera')&&w.phase==='during'?{qr:true}:{}),...(book&&w.blocks.includes('book')?{book}:{})};
}
