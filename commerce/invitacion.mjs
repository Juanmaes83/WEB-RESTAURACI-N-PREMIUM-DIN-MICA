/* La invitación en un enlace (C33): las reglas que comparten el servidor, la página del invitado, el Studio y el ensayo. Sin red y sin página.
   Quién viene y sus alergias solo lo ve el dueño del local. Ver docs/INVITACIONES.md */
import {guiaPublica} from './programa-evento.mjs';
import {caminoFrom,enFrom,guiaFrom,ropaFrom} from './invitacion-guia.mjs';
import {VENUES} from './fiesta.mjs';
import {ALLERGEN_KEYS} from './allergens.mjs';
const B='assets/biblioteca/celebraciones/';
export const PHOTOS=Object.freeze({...Object.fromEntries(Object.entries(VENUES).map(([k,v])=>[k,v.photo])),tarta:B+'tarta-en-barra.webp',cata:B+'tres-copas.webp'});
export const MAX_EXTRA=12,MAX_STEPS=3,MAX_OPTIONS=10,LOOKS=Object.freeze(Object.keys(PHOTOS)),KINDS=Object.freeze(['boda','cumple','empresa','cata']);
/* el diseño (E1): cinco papeles, cuatro maneras de abrirla, seis letras de la casa y la carta con una de las pieles de Carta Viva. Una foto solo puede ser de nuestra biblioteca */
export const STYLES=Object.freeze(['papel','noche','cartel','jardin','mantel']),OPENINGS=Object.freeze(['caja','carta','sobre','campana','telon','no']),SKINS=Object.freeze(['gourmet','noir','atelier','editorial','clasico','no']),FONTS=Object.freeze({playfair:'Playfair Display',fraunces:'Fraunces',italiana:'Italiana',serif:'DM Serif Display',bebas:'Bebas Neue',mano:'Caveat'});
const FOTO=/^assets\/(?:[\w-]+\/)+[\w-]+\.(?:webp|jpg|png)$/,HEX=/^#[0-9a-f]{6}$/i;
export const photoFrom=v=>typeof v==='string'&&v.length<=140&&FOTO.test(v)?v:'';
/* negro o blanco, el que más se lea sobre ese color */
export const inkOn=hex=>{const l=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4),y=.2126*l[0]+.7152*l[1]+.0722*l[2];return 1.05/(y+.05)>=(y+.05)/.0563?'#ffffff':'#171210'};
/* la firma hecha con el dedo: trazos en una hoja de 900 × 450, «x,y x,y|x,y…» */
export const firmaFrom=v=>typeof v==='string'&&v.length<=3600&&/^(?:\d{1,3},\d{1,3}(?: \d{1,3},\d{1,3})*)(?:\|\d{1,3},\d{1,3}(?: \d{1,3},\d{1,3})*)*$/.test(v)?v:'';
export const initials=c=>text(c?.seal,3)||text(c?.hosts||c?.title,80).split(/\s+y\s+|\s+/i).filter(w=>/^\p{Lu}/u.test(w)).slice(0,2).map(w=>[...w][0]).join('')||'·';
const text=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),DAY=/^\d{4}-\d{2}-\d{2}$/,ID=/^[a-z0-9-]{1,40}$/;
const slug=s=>text(s,60).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,34),suyo=(v,vistos)=>{const b=slug(v)||'x';let id=b,n=2;while(vistos.has(id))id=b+'-'+n++;vistos.add(id);return id};
/* lo que el evento puede preguntar además de si vienen. Nada sale en el formulario si el dueño no lo ha encendido */
export const ASK=Object.freeze(['menores','cuidados','transporte','cancion']),RIDES=Object.freeze(['','ida','vuelta','todo']);
export const isDay=v=>DAY.test(v||'')&&!Number.isNaN(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export const dayText=(d,lang='es')=>isDay(d)?new Date(d+'T12:00:00Z').toLocaleDateString(lang==='en'?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
/* lo que elige cada persona (E1): hasta tres apartados con sus platos. `allergens` es una lista confirmada por el local, o null si no lo ha dicho: nunca se da por bueno «sin alérgenos» */
export function chooseFrom(raw){const ids=new Set();return (Array.isArray(raw)?raw:[]).map(s=>{const label=text(s?.label,60),vistos=new Set(),nombres=new Set();
  const options=(Array.isArray(s?.options)?s.options:[]).map(o=>({label:text(o?.label,60),allergens:Array.isArray(o?.allergens)?ALLERGEN_KEYS.filter(k=>o.allergens.includes(k)):null,...(photoFrom(o?.photo)?{photo:o.photo}:{})})).filter(o=>o.label&&!nombres.has(o.label.toLowerCase())&&nombres.add(o.label.toLowerCase())).slice(0,MAX_OPTIONS).map(o=>({id:suyo(o.label,vistos),...o}));
  return label&&options.length>1?{id:suyo(label,ids),label,options}:null}).filter(Boolean).slice(0,MAX_STEPS)}
/* de un menú para grupos del Studio (M13), lo que se elige de uno en uno. El suplemento no viaja al invitado: se le dice al dueño */
export const chooseFromMenu=t=>(t?.steps||[]).filter(s=>s.max===1&&s.options.length>1).slice(0,MAX_STEPS).map(s=>({label:s.label,options:s.options.filter(o=>!o.soldOut).slice(0,MAX_OPTIONS).map(o=>({label:o.label,allergens:o.confirmed?[...o.allergens]:null,deltaMinor:o.deltaMinor}))}));
/* lo elegido por cada persona: la primera es quien contesta; lo que falta queda sin elegir */
export function picksFrom(raw,people){const l=Array.isArray(raw)?raw:[];if(!l.some(p=>p&&typeof p==='object'&&Object.keys(p).length))return [];
  return Array.from({length:people},(_,i)=>Object.fromEntries(Object.entries(l[i]&&typeof l[i]==='object'?l[i]:{}).filter(([k,v])=>ID.test(k)&&ID.test(String(v||''))).slice(0,MAX_STEPS)))}
/* cuántos de cada plato. Quien no ha elegido, o eligió algo que ya no está, cuenta como «sin elegir». Un bebé sin plato no le falta a nadie */
export function tally(replies,choose){const y=(Array.isArray(replies)?replies:[]).filter(r=>r.coming);return (choose||[]).map(s=>{const n=new Map(s.options.map(o=>[o.id,0]));let none=0;
  for(const r of y)for(let i=0;i<=(r.extra||0);i++){const v=r.picks?.[i]?.[s.id];if(n.has(v))n.set(v,n.get(v)+1);else if(!i||r.guests?.[i-1]?.age!=='bebe')none++}return {id:s.id,label:s.label,options:s.options.map(o=>({...o,n:n.get(o.id)})),none}})}
/* lo que se enseña con el enlace: solo estos campos, recortados */
export function contentFrom(raw){const c=raw&&typeof raw==='object'?raw:{},ropa=ropaFrom(c.ropa),guia=guiaFrom(c.guia),en=enFrom(c.en),camino=caminoFrom(c.camino),ciudad=text(c.ciudad,60);return {...guiaPublica(c),title:text(c.title,80),hosts:text(c.hosts,80),time:/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time||'')?c.time:'',place:text(c.place,120),note:text(c.note,400),menu:text(c.menu,400),
  look:LOOKS.includes(c.look)?c.look:'comedor',kind:KINDS.includes(c.kind)?c.kind:'',choose:chooseFrom(c.choose),house:text(c.house,80),brand:HEX.test(c.brand||'')?c.brand:null,
  style:STYLES.includes(c.style)?c.style:'papel',open:OPENINGS.includes(c.open)?c.open:c.lacre?'sobre':'no',font:Object.hasOwn(FONTS,c.font||'')?c.font:'playfair',color:HEX.test(c.color||'')?c.color:'',photo:photoFrom(c.photo),seal:text(c.seal||c.iniciales,3),carta:SKINS.includes(c.carta)?c.carta:'no',mano:c.mano===true,firma:firmaFrom(c.firma),ask:ASK.filter(k=>Array.isArray(c.ask)&&c.ask.includes(k)),...(c.avance===true?{avance:true}:{}),...(ciudad?{ciudad}:{}),...(ropa?{ropa}:{}),...(guia?{guia}:{}),...(camino?{camino}:{}),...(en?{en}:{})}}
/* la respuesta de un invitado → {ok, reply} o {ok:false, field}. Quien no viene no lleva acompañantes ni alergias */
export function replyFrom(b){
  const name=text(b?.name,60),coming=b?.coming,extra=coming?Number(b?.extra??0):0,diet=coming?text(b?.diet,300):'';
  if(typeof coming!=='boolean')return {ok:false,field:'coming'};if(!name)return {ok:false,field:'name'};
  if(!Number.isInteger(extra)||extra<0||extra>MAX_EXTRA)return {ok:false,field:'extra'};
  const guests=coming&&Array.isArray(b.guests)?b.guests.slice(0,extra).map(g=>({name:text(g?.name,60),diet:text(g?.diet,150),...(['menor','bebe'].includes(g?.age)?{age:g.age}:{})})):[];
  const needs=coming?text(b?.needs,200):'',song=coming?text(b?.song,100):'',ride=coming&&RIDES.includes(b?.ride)?b.ride:'';
  const sensitive=!!diet||!!needs||guests.some(g=>g.diet);
  if(sensitive&&b?.consent!==true)return {ok:false,field:'consent'};
  return {ok:true,reply:{name,coming,extra,diet,...(guests.length?{guests}:{}),...(needs?{needs}:{}),...(ride?{ride}:{}),...(song?{song}:{}),consent:sensitive,picks:coming?picksFrom(b?.picks,1+extra):[]}};
}
/* lo demás que se ha contado: menores, bebés, quién va en el autobús, canciones y lo que alguien necesita */
export function extras(replies){const y=(Array.isArray(replies)?replies:[]).filter(r=>r.coming&&!r.door),g=y.flatMap(r=>(r.guests||[]).slice(0,r.extra||0)),bus=(...k)=>y.reduce((n,r)=>n+(k.includes(r.ride)?1+(r.extra||0):0),0);
  return {menores:g.filter(x=>x.age==='menor').length,bebes:g.filter(x=>x.age==='bebe').length,ida:bus('ida','todo'),vuelta:bus('vuelta','todo'),canciones:y.filter(r=>r.song).map(r=>({name:r.name,song:r.song})),cuidados:y.filter(r=>r.needs).map(r=>({name:r.name,needs:r.needs}))}}
/* el mismo nombre completo en dos respuestas distintas: puede ser la misma persona contada dos veces. Un nombre suelto («Marta») se repite sin querer y no avisa */
export function repetidos(replies){const m=new Map();for(const r of (Array.isArray(replies)?replies:[]).filter(r=>r.coming))for(const n of new Set([r.name,...(r.guests||[]).slice(0,r.extra||0).map(g=>g.name)].filter(Boolean).map(llano)))if(n.includes(' '))m.set(n,[...(m.get(n)||[]),r]);
  return [...m].filter(([,l])=>l.length>1).map(([n,l])=>({name:[l[0].name,...(l[0].guests||[]).map(g=>g.name)].find(x=>x&&llano(x)===n),en:l.map(r=>r.unit||r.name)}))}
const llano=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
/* a quien se apuntó en la puerta no se le cuenta como respuesta */
export function summary(replies){const l=(Array.isArray(replies)?replies:[]).filter(r=>!r.door),y=l.filter(r=>r.coming);return {people:y.reduce((n,r)=>n+1+(r.extra||0),0),yes:y.length,no:l.length-y.length,diets:y.flatMap(r=>[r,...(r.guests||[]).map((g,i)=>({...g,name:r.name+' · '+(g.name||'#'+(i+2))}))].filter(g=>g.diet))}}
