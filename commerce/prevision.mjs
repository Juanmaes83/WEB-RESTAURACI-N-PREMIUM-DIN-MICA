/* F59 · Previsión: cuánta gente se espera en los próximos siete días, y de dónde sale (2/1/2027). Puro, sin red.
   Se mira cada uno de los ocho días iguales de antes (ocho viernes para un viernes): cuántos había reservados A ESTAS ALTURAS y cuántos vinieron al final.
   Lo que se espera = lo reservado ya + lo que suele faltar por llegar (la mediana). De menos a más: el peor y el mejor de esos días.
   · Con menos de tres días buenos no se calcula: se dice lo reservado y qué falta.
   · Un día sin nadie apuntado no cuenta: no se sabe si se cerró o si no se apuntó. Con reservas sin cerrar, tampoco: no se sabe si vinieron.
   · Cada noche se dice también qué habría dicho la víspera y cuántos vinieron. Ver docs/PREVISION.md */
import {DAYS,shift,weekday} from './insights.mjs';
export const SEMANAS=8,MINIMO=3,DIAS=7,TRAMOS=['manana','mediodia','noche'];
const DIA=86400000,CORTE={manana:720,mediodia:1020,noche:1740},min=s=>{const [a,b]=String(s).split(':').map(Number);return a*60+b};
/* la madrugada es de la noche de antes: una reserva a las 0:30 del sábado es de la noche del viernes */
export const tramo=(dia,hora)=>{const m=min(hora);return m<300?{dia:shift(dia,-1),tramo:'noche'}:{dia,tramo:m<CORTE.manana?'manana':m<CORTE.mediodia?'mediodia':'noche'}};
const suma=(l,f)=>l.reduce((s,x)=>s+f(x),0);
export const mediana=l=>{const s=[...l].sort((a,b)=>a-b),i=s.length>>1;return s.length%2?s[i]:Math.round((s[i-1]+s[i])/2)};

/* filas: {d:'AAAA-MM-DD', h:'HH:MM', n, a: cuándo se hizo (ms), fin:'si'|'no'|'?', c: cuándo se cayó (ms)} */
export function indice(filas){const m=new Map();for(const f of filas){const t=tramo(f.d,f.h),k=t.dia+'|'+t.tramo;if(!m.has(k))m.set(k,[]);m.get(k).push(f)}return m}
const vivas=(l,t)=>suma(l.filter(f=>f.a<=t&&!(f.fin==='no'&&f.c<=t)),f=>f.n),vino=l=>suma(l.filter(f=>f.fin==='si'),f=>f.n);

export function previsto(m,dia,tr,t){
  const ya=vivas(m.get(dia+'|'+tr)||[],t),base=[];let abiertos=0;
  for(let w=1;w<=SEMANAS;w++){
    const d=shift(dia,-7*w),l=m.get(d+'|'+tr)||[];if(l.some(f=>f.fin==='?')){abiertos++;continue}
    const v=vino(l);if(v)base.push({dia:d,antes:vivas(l,t-7*w*DIA),vino:v});
  }
  const mas=base.map(b=>b.vino-b.antes),r={ya,base,abiertos};
  return base.length<MINIMO?r:{...r,mas:mediana(mas),total:Math.max(0,ya+mediana(mas)),desde:Math.max(0,ya+Math.min(...mas)),hasta:Math.max(0,ya+Math.max(...mas))};
}

/* lo que dice el horario publicado, ya pasado por normalizeSites: las horas vienen en minutos. null si ningún local lo ha escrito */
function abre(sites,dia){
  const con=sites.filter(s=>DAYS.some(k=>s.hours[k]?.length)||s.exceptions.size);if(!con.length)return null;
  const R=con.flatMap(s=>s.exceptions.has(dia)?s.exceptions.get(dia):s.hours[weekday(dia)]||[]).map(([x,y])=>[x,y<=x?y+1440:y]);
  /* media hora suelta no es un servicio: cerrar a las 17:15 no abre la noche */
  return TRAMOS.filter((t,i)=>{const de=i?CORTE[TRAMOS[i-1]]:300;return R.some(([x,y])=>Math.min(y,CORTE[t])-Math.max(x,de)>=45)});
}

export function prevision({reservas=[],pedidos=[],sites=[],hoy,ahora,minuto=0}){
  const P=indice(reservas),O=indice(pedidos),dias=[];
  for(let i=0;i<DIAS;i++){
    const dia=shift(hoy,i),ab=abre(sites,dia),servicios=[];
    for(const t of TRAMOS){
      const g=previsto(P,dia,t,ahora),p=previsto(O,dia,t,ahora),pasado=i===0&&minuto>=CORTE[t];
      if(!(g.ya||p.ya)&&(ab?!ab.includes(t):!(g.base.length||p.base.length)))continue;
      servicios.push({tramo:t,...g,...(pasado?{pasado:true,vino:vino(P.get(dia+'|'+t)||[])}:{}),pedidos:{ya:p.ya,...(p.total===undefined?{}:{total:p.total})}});
    }
    dias.push({dia,cerrado:!!ab&&!ab.length&&!servicios.length,servicios});
  }
  /* ¿acierta? Lo que habría dicho la víspera a esta misma hora, solo con lo que se sabía entonces */
  const prueba=[];
  for(let i=1;i<=7;i++)for(const t of TRAMOS){
    const dia=shift(hoy,-i),l=P.get(dia+'|'+t)||[];if(l.some(f=>f.fin==='?')||!vino(l))continue;
    const g=previsto(P,dia,t,ahora-(i+1)*DIA);if(g.total!==undefined)prueba.push({dia,tramo:t,dijo:g.total,vino:vino(l)});
  }
  return {dias,prueba,error:prueba.length<MINIMO?null:Math.round(suma(prueba,x=>Math.abs(x.dijo-x.vino))/prueba.length)};
}
