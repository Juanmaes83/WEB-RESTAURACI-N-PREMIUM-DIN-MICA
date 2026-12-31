/* La web viva del evento (C49, fase 1): qué momento es, qué se puede hacer y cuál es la primera acción. Reglas puras: ni red, ni página, ni base.
   Recibe la hora y lo que ya está permitido; nunca decide permisos. Ver docs/WEB-VIVA-EVENTO-IMPLEMENTACION.md */
export const FASES=Object.freeze(['before','during','after']);
/* los trozos que puede llevar la web. Lo que no esté en esta lista, no sale */
export const BLOQUES=Object.freeze({save:['before'],rsvp:['before'],answer:['before'],program:['before','during','after'],guide:['before','during'],myTable:['during'],camera:['during'],voice:['during','after'],reveal:['after'],album:['after'],book:['after']});
export const LLEGADA=90*6e4;
/* inicio incluido, fin excluido. Con una fecha que no se entiende, no hay web: se queda la invitación de siempre */
export function fase({startsAt,endsAt,expiresAt},now){const [a,b,c]=[startsAt,endsAt,expiresAt].map(x=>Date.parse(x));if(![a,b,c,now].every(Number.isFinite)||!(a<b&&b<c))return '';return now<a?'before':now<b?'during':now<c?'after':'ended'}
/* tiene: {save,rsvp,answer,program,guide,myTable,camera,voice,reveal,album,book}, cada uno ya permitido para quien mira. mine: su respuesta, o null */
export function webDe({startsAt,endsAt,expiresAt},now,{tiene={},mine=null,avance=false}={}){
  const phase=fase({startsAt,endsAt,expiresAt},now);if(!phase)return null;const base={phase,serverNow:new Date(now).toISOString(),nextChangeAt:{before:startsAt,during:endsAt,after:expiresAt}[phase]||null,primary:null,blocks:[]};
  if(phase==='ended')return base;
  if(avance)return phase==='before'&&tiene.save?{...base,primary:'save',blocks:['save']}:base;
  const no=mine?.coming===false,blocks=Object.keys(BLOQUES).filter(k=>tiene[k]===true&&BLOQUES[k].includes(phase)&&!(k==='rsvp'&&mine)&&!(k==='answer'&&!mine)&&!(no&&k!=='answer')&&!(k==='reveal'&&tiene.album));
  const orden=no?[]:{before:mine?['program','guide']:['rsvp','guide','program'],during:now-Date.parse(startsAt)<LLEGADA?['myTable','program','camera']:['camera','program','myTable'],after:['album','reveal','book']}[phase];
  return {...base,primary:orden.find(k=>blocks.includes(k))||null,blocks};
}
/* los seis momentos del ensayo, dos por fase. La fiesta tiene siempre la misma fecha: lo que se mueve es el reloj */
export const MOMENTOS=Object.freeze({reserva:'before',invitacion:'before',llegada:'during',fiesta:'during',noche:'after',recuerdos:'after'});
export const momentoDe=q=>Object.hasOwn(MOMENTOS,q.get('momento')||'')?q.get('momento'):'invitacion';
export const horaDe=(k,{startsAt,endsAt},hoy)=>({llegada:Date.parse(startsAt)+10*6e4,fiesta:Date.parse(startsAt)+235*6e4,noche:Date.parse(endsAt)+8*36e5,recuerdos:Date.parse(endsAt)+40*36e5})[k]??hoy;
