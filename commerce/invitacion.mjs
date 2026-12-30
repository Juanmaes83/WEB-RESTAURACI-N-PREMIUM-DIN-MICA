/* La invitación en un enlace (C33): las reglas que comparten el servidor, la página del invitado, el Studio y el ensayo. Sin red y sin página.
   Quién viene y sus alergias solo lo ve el dueño del local. Ver docs/INVITACIONES.md */
export const MAX_EXTRA=12,LOOKS=Object.freeze(['comedor','salon','jardin']);
const text=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),DAY=/^\d{4}-\d{2}-\d{2}$/;
export const isDay=v=>DAY.test(v||'')&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export const dayText=(d,lang='es')=>isDay(d)?new Date(d+'T12:00:00Z').toLocaleDateString(lang==='en'?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
/* lo que se enseña con el enlace: solo estos campos, recortados */
export function contentFrom(raw){const c=raw&&typeof raw==='object'?raw:{};return {title:text(c.title,80),hosts:text(c.hosts,80),time:/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time||'')?c.time:'',place:text(c.place,120),note:text(c.note,400),menu:text(c.menu,400),
  look:LOOKS.includes(c.look)?c.look:'comedor',house:text(c.house,80),brand:/^#[0-9a-f]{6}$/i.test(c.brand||'')?c.brand:null}}
/* la respuesta de un invitado → {ok, reply} o {ok:false, field}. Quien no viene no lleva acompañantes ni alergias */
export function replyFrom(b){
  const name=text(b?.name,60),coming=b?.coming,extra=coming?Number(b?.extra??0):0,diet=coming?text(b?.diet,300):'';
  if(typeof coming!=='boolean')return {ok:false,field:'coming'};if(!name)return {ok:false,field:'name'};
  if(!Number.isInteger(extra)||extra<0||extra>MAX_EXTRA)return {ok:false,field:'extra'};if(diet&&b?.consent!==true)return {ok:false,field:'consent'};
  return {ok:true,reply:{name,coming,extra,diet,consent:!!diet}};
}
export function summary(replies){const l=Array.isArray(replies)?replies:[],y=l.filter(r=>r.coming);return {people:y.reduce((n,r)=>n+1+(r.extra||0),0),yes:y.length,no:l.length-y.length,diets:y.filter(r=>r.diet)}}
