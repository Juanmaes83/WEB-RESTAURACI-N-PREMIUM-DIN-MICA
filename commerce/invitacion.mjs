/* La invitación en un enlace (C33): las reglas que comparten el servidor, la página del invitado, el Studio y el ensayo. Sin red y sin página.
   Quién viene y sus alergias solo lo ve el dueño del local. Ver docs/INVITACIONES.md */
import {VENUES} from './fiesta.mjs';
import {ALLERGEN_KEYS} from './allergens.mjs';
const B='assets/biblioteca/celebraciones/';
export const PHOTOS=Object.freeze({...Object.fromEntries(Object.entries(VENUES).map(([k,v])=>[k,v.photo])),tarta:B+'tarta-en-barra.webp',cata:B+'tres-copas.webp'});
export const MAX_EXTRA=12,MAX_STEPS=3,MAX_OPTIONS=10,LOOKS=Object.freeze(Object.keys(PHOTOS)),KINDS=Object.freeze(['boda','cumple','empresa','cata']);
const text=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),DAY=/^\d{4}-\d{2}-\d{2}$/,ID=/^[a-z0-9-]{1,40}$/;
const slug=s=>text(s,60).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,34),suyo=(v,vistos)=>{const b=slug(v)||'x';let id=b,n=2;while(vistos.has(id))id=b+'-'+n++;vistos.add(id);return id};
export const isDay=v=>DAY.test(v||'')&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export const dayText=(d,lang='es')=>isDay(d)?new Date(d+'T12:00:00Z').toLocaleDateString(lang==='en'?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
/* lo que elige cada persona (E1): hasta tres apartados con sus platos. `allergens` es una lista confirmada por el local, o null si no lo ha dicho: nunca se da por bueno «sin alérgenos» */
export function chooseFrom(raw){const ids=new Set();return (Array.isArray(raw)?raw:[]).map(s=>{const label=text(s?.label,60),vistos=new Set(),nombres=new Set();
  const options=(Array.isArray(s?.options)?s.options:[]).map(o=>({label:text(o?.label,60),allergens:Array.isArray(o?.allergens)?ALLERGEN_KEYS.filter(k=>o.allergens.includes(k)):null})).filter(o=>o.label&&!nombres.has(o.label.toLowerCase())&&nombres.add(o.label.toLowerCase())).slice(0,MAX_OPTIONS).map(o=>({id:suyo(o.label,vistos),...o}));
  return label&&options.length>1?{id:suyo(label,ids),label,options}:null}).filter(Boolean).slice(0,MAX_STEPS)}
/* de un menú para grupos del Studio (M13), lo que se elige de uno en uno. El suplemento no viaja al invitado: se le dice al dueño */
export const chooseFromMenu=t=>(t?.steps||[]).filter(s=>s.max===1&&s.options.length>1).slice(0,MAX_STEPS).map(s=>({label:s.label,options:s.options.filter(o=>!o.soldOut).slice(0,MAX_OPTIONS).map(o=>({label:o.label,allergens:o.confirmed?[...o.allergens]:null,deltaMinor:o.deltaMinor}))}));
/* lo elegido por cada persona: la primera es quien contesta; lo que falta queda sin elegir */
export function picksFrom(raw,people){const l=Array.isArray(raw)?raw:[];if(!l.some(p=>p&&typeof p==='object'&&Object.keys(p).length))return [];
  return Array.from({length:people},(_,i)=>Object.fromEntries(Object.entries(l[i]&&typeof l[i]==='object'?l[i]:{}).filter(([k,v])=>ID.test(k)&&ID.test(String(v||''))).slice(0,MAX_STEPS)))}
/* cuántos de cada plato. Quien no ha elegido, o eligió algo que ya no está, cuenta como «sin elegir» */
export function tally(replies,choose){const y=(Array.isArray(replies)?replies:[]).filter(r=>r.coming);return (choose||[]).map(s=>{const n=new Map(s.options.map(o=>[o.id,0]));let none=0;
  for(const r of y)for(let i=0;i<=(r.extra||0);i++){const v=r.picks?.[i]?.[s.id];if(n.has(v))n.set(v,n.get(v)+1);else none++}return {id:s.id,label:s.label,options:s.options.map(o=>({...o,n:n.get(o.id)})),none}})}
/* lo que se enseña con el enlace: solo estos campos, recortados */
// Solo información común. Conservar los saltos de línea, nunca HTML.
const publicLines=value=>typeof value==='string'?value.slice(0,600).split(/\r?\n/).map(x=>text(x,600)).filter(Boolean).join('\n'):'';
export function contentFrom(raw){const c=raw&&typeof raw==='object'?raw:{};return {title:text(c.title,80),hosts:text(c.hosts,80),time:/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time||'')?c.time:'',place:text(c.place,120),note:text(c.note,400),menu:text(c.menu,400),
  lacre:['burdeos','oliva'].includes(c.lacre)?c.lacre:'',
  iniciales:typeof c.iniciales==='string'?Array.from(c.iniciales.toUpperCase().replace(/[^\p{L}]/gu,'')).slice(0,3).join(''):'',
  programa:publicLines(c.programa),faq:publicLines(c.faq),
  look:LOOKS.includes(c.look)?c.look:'comedor',kind:KINDS.includes(c.kind)?c.kind:'',choose:chooseFrom(c.choose),house:text(c.house,80),brand:/^#[0-9a-f]{6}$/i.test(c.brand||'')?c.brand:null}}
/* la respuesta de un invitado → {ok, reply} o {ok:false, field}. Quien no viene no lleva acompañantes ni alergias */
export function replyFrom(b){
  const name=text(b?.name,60),coming=b?.coming,extra=coming?Number(b?.extra??0):0,diet=coming?text(b?.diet,300):'';
  if(typeof coming!=='boolean')return {ok:false,field:'coming'};if(!name)return {ok:false,field:'name'};
  if(!Number.isInteger(extra)||extra<0||extra>MAX_EXTRA)return {ok:false,field:'extra'};if(diet&&b?.consent!==true)return {ok:false,field:'consent'};
  return {ok:true,reply:{name,coming,extra,diet,consent:!!diet,picks:coming?picksFrom(b?.picks,1+extra):[]}};
}
export function summary(replies){const l=Array.isArray(replies)?replies:[],y=l.filter(r=>r.coming);return {people:y.reduce((n,r)=>n+1+(r.extra||0),0),yes:y.length,no:l.length-y.length,diets:y.filter(r=>r.diet)}}
