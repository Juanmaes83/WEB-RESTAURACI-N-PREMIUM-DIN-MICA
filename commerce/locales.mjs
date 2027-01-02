/* F54 · Tus locales: cómo está cada uno ahora mismo, para el dueño que tiene varios (2/1/2027). Puro, sin red.
   Cada local se cuenta con su horario y su zona. Nunca se suma uno con otro. Ver docs/TUS-LOCALES.md */
import {localParts,serviceDay} from './locations.mjs';
import {DAYS,shift,weekday} from './insights.mjs';
export const TOPE=24,DIAS=7;
const hhmm=m=>{m=((m%1440)+1440)%1440;return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};

/* ¿abierto? Junta las sedes y los tramos pegados (23:59 y 0:00): → {abierto, hasta} · {abierto:false, abre:{dias, hora}} · null si nadie ha escrito el horario */
export function puerta(sites,now){
  const con=sites.filter(s=>DAYS.some(k=>s.hours[k]?.length)||s.exceptions.size);if(!con.length)return null;
  const T=[];for(const s of con){const {date,minutes}=localParts(now,s.timezone);for(let i=-1;i<=DIAS;i++){const d=shift(date,i);for(const [a,b] of s.exceptions.has(d)?s.exceptions.get(d):s.hours[weekday(d)]||[])T.push([i*1440+a-minutes,i*1440+(b<=a?b+1440:b)-minutes,minutes])   /* normalizeSites da las horas en minutos */}}
  T.sort((a,b)=>a[0]-b[0]);const J=[];for(const t of T){const u=J.at(-1);if(u&&t[0]<=u[1]+1)u[1]=Math.max(u[1],t[1]);else J.push([...t])}
  const ya=J.find(([a,b])=>a<=0&&b>0);if(ya)return ya[1]-ya[0]>=1440*2?{abierto:true,siempre:true}:{abierto:true,hasta:hhmm(ya[1]+ya[2])};
  const luego=J.find(([a])=>a>0);return luego?{abierto:false,abre:{dias:Math.floor((luego[0]+luego[2])/1440),hora:hhmm(luego[0]+luego[2])}}:{abierto:false};
}
export const color=x=>/^#[0-9a-f]{6}$/i.test(x||'')?x.toLowerCase():'';
export const diaDe=(sites,now)=>sites[0]?serviceDay(sites[0],now):localParts(now,'Europe/Madrid').date;

/* d: lo que dice la base de ese local, con «minutos» ya contados por ella. Los avisos van de más a menos urgente */
export function estado({id,nombre,tono,sites=[],version=0,publicada=null,d={},now}){
  const tz=sites[0]?.timezone||'Europe/Madrid',hoy=diaDe(sites,now),{date,minutes}=localParts(now,tz),p=puerta(sites,now),n=x=>Number(x)||0,avisos=[],pon=(clase,k,x={})=>k>0&&avisos.push({clase,n:k,...x});
  pon('llaman',n(d.llaman),{min:n(d.llamanMin)});pon('tarde',n(d.tarde));pon('confirmar',n(d.confirmar));
  if(!publicada)avisos.push({clase:'sinweb',n:1});else if(version>publicada)avisos.push({clase:'cambios',n:1});
  const por=new Map((d.dias||[]).map(x=>[x.d,n(x.n)]));
  return {id,nombre:String(nombre||'').trim().slice(0,80),tono:color(tono),hora:hhmm(minutes),noche:minutes<420||minutes>=1200,puerta:p,hoy,fecha:date,
    gente:n(d.gente),faltan:n(d.faltan),llega:d.llega||null,pedidos:n(d.pedidos),avisos,urge:avisos.some(a=>['llaman','tarde','confirmar'].includes(a.clase)),
    dias:Array.from({length:DIAS},(_,i)=>{const x=shift(hoy,i);return {d:x,n:por.get(x)||0}})};
}
