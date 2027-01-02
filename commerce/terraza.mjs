/* F38 · Terraza y tiempo: qué reserva está fuera, si se moja y qué mesa de dentro le va bien (1/1/2027). Puro: lo usan el servidor y el Studio.
   Quien manda al cambiar de mesa es la base (terrace_move). Ver docs/TERRAZA-Y-TIEMPO.md */
import {MINUTOS,clave} from './llegada.mjs';
export const DIAS=9;   /* lo que alcanza MET Norway */
const mins=r=>{const [h,m]=r.time.split(':').map(Number);return Date.parse(r.day+'T00:00:00Z')/6e4+h*60+m};
/* la misma regla que ve el cliente al reservar (class41-reservations-engine.js): llovizna no; lluvia, nieve o tormenta sí */
export const moja=f=>f?.kind==='forecast'&&((f.rain??0)>=50||f.code>=61);
export const mesaDe=(D,nombre)=>D.tables.find(t=>clave(t.name)===clave(nombre));
export const fuera=(D,r)=>!!r.table&&mesaDe(D,r.table)?.kind==='terraza';
/* mesas de dentro donde caben y que nadie tiene en esos 90 minutos; primero la más justa, la barra y el reservado al final. cogidas: {mesa,r} ya propuestas a otros */
export function dentro(D,r,cogidas=[]){
  const choca=t=>[...D.reservas.filter(x=>x.id!==r.id&&x.table).map(x=>({t:clave(x.table),x})),...cogidas.map(c=>({t:clave(c.table),x:c.r}))].some(({t:k,x})=>k===clave(t.name)&&(x.sentado&&x.day===r.day||Math.abs(mins(x)-mins(r))<MINUTOS));
  const pega=t=>t.max-r.party+(r.party<t.min?10:0)+({reservado:30,barra:60}[t.kind]||0);
  return D.tables.filter(t=>t.kind!=='terraza'&&t.max>=r.party&&!choca(t)).sort((a,b)=>pega(a)-pega(b));
}
/* a cada una que se moja, una mesa distinta: los grupos grandes eligen antes, que tienen menos donde caber */
export function propone(D,mojadas){
  const M=new Map(),c=[];for(const r of [...mojadas].sort((a,b)=>b.party-a.party||mins(a)-mins(b))){const t=dentro(D,r,c)[0];M.set(r.id,t?.name||'');if(t)c.push({table:t.name,r})}return M;
}
/* lo que llega del navegador, limpio; null si no vale */
export function cambio(b){const id=String(b?.id??''),de=String(b?.de??'').trim(),a=String(b?.a??'').trim();return /^\d{1,18}$/.test(id)&&de&&a&&de.length<=60&&a.length<=60&&clave(de)!==clave(a)?{id,de,a}:null}
