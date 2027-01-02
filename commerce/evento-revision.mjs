/* Bodas, B29 · Las tres hojas de un plano de mesas (cartel, montaje y cocina): qué dice cada una y si sigue dada por buena. Reglas puras, sin red ni pantalla.
   La hoja se dibuja con lo que sale de aquí, y la marca de «revisada» guarda la huella de eso mismo: si cambia una silla, un plato o una alergia que esa hoja lleva, la marca deja de valer sola.
   La huella no se puede leer: en la invitación no queda escrito ni un nombre ni una alergia de más. Ver docs/BODAS-HOJAS-REVISADAS.md */
import {poster,seated,waiting} from './evento-mesas.mjs';
import {tally} from './invitacion.mjs';
export const HOJAS=Object.freeze(['cartel','montaje','cocina']);
const DIA=/^\d{4}-\d{2}-\d{2}$/,txt=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
/* p: el plano · L: su gente (people) · c: la invitación · event: el día · replies: las respuestas enteras, que solo usa la hoja de cocina */
export function contenido(k,{p,L,c,event,replies=[]}){
  const cab={title:txt(c?.title,80),event:event||'',time:txt(c?.time,5)};
  /* la entrada la lee cualquiera: nombre y mesa, nada más */
  if(k==='cartel')return {...cab,gente:poster(p,L).map(x=>({name:x.name,table:x.table,n:x.n}))};
  const quien=new Map(L.map(x=>[x.key,x])),mesas=p.tables.map(m=>({name:m.name,shape:m.shape,seats:m.seats,sillas:seated(p,m.id)}));
  /* quien monta necesita saber cuántas sillas y dónde va una trona; las alergias, no */
  if(k==='montaje')return {...cab,mesas:mesas.map(m=>({...m,sillas:m.sillas.map(s=>{const x=quien.get(s);return x?{name:x.name,who:x.who,i:x.i,n:x.n,age:x.age}:null})})),faltan:waiting(p,L).length};
  const resp=new Map(replies.map(r=>[r.id,r])),choose=c?.choose||[];
  const come=x=>{const r=resp.get(x.of)||{},g=x.i?r.guests?.[x.i-1]||{}:r;return {coming:true,extra:0,picks:[r.picks?.[x.i]||{}],guests:[],age:x.age,diet:txt(g.diet,300),name:x.name,who:x.who,i:x.i,n:x.n}};
  /* un bebé sin plato no le falta a nadie, igual que en el resumen de la invitación */
  const platos=l=>choose.map(s=>{const t=tally(l,[s])[0],bebes=l.filter(x=>x.age==='bebe'&&!s.options.some(o=>o.id===x.picks[0][s.id])).length;return {label:s.label,l:t.options.filter(o=>o.n).map(o=>({label:o.label,n:o.n})),sin:Math.max(0,t.none-bebes)}}).filter(s=>s.l.length||s.sin);
  const ojo=(x,silla)=>({silla,name:x.name,who:x.who,i:x.i,n:x.n,age:x.age,diet:x.diet,platos:choose.map(s=>s.options.find(o=>o.id===x.picks[0][s.id])?.label).filter(Boolean)});
  const grupo=(nombre,l)=>{const g=l.map(([x,silla])=>[come(x),silla]);return {name:nombre,n:g.length,bebes:g.filter(([x])=>x.age==='bebe').length,platos:platos(g.map(([x])=>x)),alergias:g.filter(([x])=>x.diet).map(([x,silla])=>ojo(x,silla))}};
  const falta=waiting(p,L).map(x=>[x,0]);
  return {...cab,total:platos(L.map(come)),mesas:[...mesas.map(m=>grupo(m.name,m.sillas.map((s,i)=>[quien.get(s),i+1]).filter(([x])=>x))).filter(m=>m.n),...(falta.length?[{...grupo('',falta),faltan:true}]:[])]};
}
/* 53 bits repartidos: basta para saber si algo ha cambiado, y de aquí no se saca lo que decía */
export function huella(x){const s=JSON.stringify(x);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)}
/* lo guardado en la invitación → {cartel:{v,f,h,ok}}; lo que no cuadra, fuera */
export function revisionFrom(raw){const o={};if(raw&&typeof raw==='object')for(const k of HOJAS){const r=raw[k];if(r&&Number.isInteger(r.v)&&r.v>0&&r.v<1000&&DIA.test(r.f||'')&&/^[0-9a-z]{1,12}$/.test(r.h||''))o[k]={v:r.v,f:r.f,h:r.h,ok:r.ok===true}}return o}
/* 'sin' nunca se revisó o se reabrió · 'bien' dice lo mismo que cuando se revisó · 'vieja' ha cambiado desde entonces */
export const estado=(r,x)=>!r||!r.ok?'sin':r.h===huella(x)?'bien':'vieja';
/* dar por buena: la versión solo sube si dice otra cosa que la última vez. Reabrir deja la versión, para que el próximo papel no repita número */
export const revisa=(rev,k,x,hoy)=>{const r=rev[k],h=huella(x);return {...rev,[k]:{v:!r?1:r.h===h?r.v:Math.min(999,r.v+1),f:hoy,h,ok:true}}};
export const reabre=(rev,k)=>rev[k]?{...rev,[k]:{...rev[k],ok:false}}:rev;
