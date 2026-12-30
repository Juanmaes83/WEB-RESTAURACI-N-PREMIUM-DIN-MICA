/* C34 · E2 y E3: quién ve qué del mismo evento, la llegada y lo que va unido a él. Reglas puras: las usan el servidor, la página, el Studio y las pruebas.
   Quien organiza no ve alergias. La puerta solo sabe si hay una. A cocina le llegan con su plato y su nombre, y nada más. Ver docs/INVITACIONES.md */
import {contentFrom,picksFrom} from './invitacion.mjs';
import {tablesFrom} from './evento-mesas.mjs';
export const MOST=20,BATCH=50;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'',whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const mesas=x=>{const l=tablesFrom(x.tables,1+(x.extra||0));return l.length?{tables:l}:{}};
const edad=g=>g.age==='menor'||g.age==='bebe';
export const QUOTE=/^f_[A-Za-z0-9_-]{16,40}$/;
/* el dueño pega el enlace entero o solo su código */
export const quoteFrom=v=>{const s=String(v||'').trim();if(QUOTE.test(s))return s;try{const p=new URL(s).searchParams.get('p')||'';return QUOTE.test(p)?p:''}catch{return ''}};
/* las marcas que llegan de la puerta → la lista limpia, o null si algo no cuadra */
export function marksFrom(raw){
  if(!Array.isArray(raw)||raw.length>BATCH)return null;const out=[];
  for(const m of raw){const id=String(m?.id||'').toLowerCase(),at=Number(m?.at),name=text(m?.name,60);if(!UUID.test(id)||!whole(m?.n,0,MOST)||!whole(at,1e12,1e14-1))return null;out.push({id,n:m.n,at,...(name?{name}:{})})}
  return out;
}
/* lo que sale del servidor para cada papel. Se vuelve a filtrar aquí: si la base mandase algo de más, no pasa */
export function boardFrom(r,role){
  const c=contentFrom(r.content),org=role==='organizer';if(role==='kitchen')return {invitation:c,event:r.event,open:r.open===true,day:r.day,now:Number(r.now)||0,replies:(r.replies||[]).map(x=>{const al=!!x.diet||(x.guests||[]).some(g=>g.diet);
    return {coming:true,extra:x.extra||0,...mesas(x),diet:text(x.diet,300),name:al?text(x.name,60):'',picks:picksFrom(x.picks,1+(x.extra||0)),guests:(x.guests||[]).map(g=>({name:g.diet?text(g.name,60):'',diet:text(g.diet,150),...(edad(g)?{age:g.age}:{})}))}})};
  return {invitation:c,event:r.event,closes:r.closes,capacity:r.capacity??null,open:r.open===true,day:r.day,now:Number(r.now)||0,
    ...(org?{units:(r.units||[]).map(u=>({label:text(u.label,60),seats:u.seats??null,answer:typeof u.answer==='boolean'?u.answer:null}))}:{}),
    replies:(r.replies||[]).map(x=>({id:x.id,name:text(x.name,60),coming:x.coming===true,extra:x.extra||0,arrived:x.arrived||0,door:x.door===true,...mesas(x),...(org?{picks:x.coming?picksFrom(x.picks,1+(x.extra||0)):[],guests:(x.guests||[]).map(g=>({name:text(g.name,60),...(edad(g)?{age:g.age}:{})})),ride:text(x.ride,6),song:text(x.song,100)}:{at:Number(x.at)||0,alert:x.alert===true})}))};
}
/* cuántos se esperan, cuántos han llegado y cuántos vinieron sin avisar */
export function arrivals(replies){
  const l=Array.isArray(replies)?replies:[];return l.reduce((s,r)=>{const n=r.coming?1+(r.extra||0):0;s.expected+=n;s.arrived+=r.arrived||0;s.extra+=Math.max(0,(r.arrived||0)-n);return s},{expected:0,arrived:0,extra:0});
}
/* la cola de la puerta encima de lo que dice el servidor: para cada persona gana la marca más nueva */
export function withQueue(replies,queue){
  const l=(replies||[]).map(r=>({...r})),by=new Map(l.map(r=>[r.id,r]));
  for(const m of queue||[]){const r=by.get(m.id);if(r){if(m.at>=(r.at||0)){r.arrived=m.n;r.at=m.at;r.pending=true}}else if(m.name){const n={id:m.id,name:m.name,coming:false,extra:0,arrived:m.n,at:m.at,door:true,alert:false,pending:true};by.set(m.id,n);l.push(n)}}
  return l;
}
/* de cada persona solo hace falta enviar la última marca, pero el nombre de quien se añadió no se puede perder */
export function enqueue(queue,mark){const old=(queue||[]).find(q=>q.id===mark.id),name=mark.name||old?.name;return [...(queue||[]).filter(q=>q.id!==mark.id),{id:mark.id,n:mark.n,at:Math.max(mark.at,(old?.at||0)+1),...(name?{name}:{})}]}
/* la hoja de cocina: cada alergia con su nombre y lo que ha elegido esa persona */
export function alergias(replies,choose){const plato=(r,i)=>(choose||[]).map(s=>s.options.find(o=>o.id===r.picks?.[i]?.[s.id])?.label).filter(Boolean);
  return (replies||[]).flatMap(r=>[...(r.diet?[{name:r.name,diet:r.diet,platos:plato(r,0),grupo:r.extra>0,...(r.tables?.[0]?{mesa:r.tables[0]}:{})}]:[]),...(r.guests||[]).flatMap((g,i)=>g.diet?[{name:g.name||'',con:r.name,diet:g.diet,platos:plato(r,i+1),...(g.age?{age:g.age}:{}),...(r.tables?.[i+1]?{mesa:r.tables[i+1]}:{})}]:[])])}
/* el presupuesto unido frente a la gente que ya ha dicho que sí */
export const compare=(quote,people)=>!quote?null:people===quote.people?'same':people>quote.people?'more':'less';
