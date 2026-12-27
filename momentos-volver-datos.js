/* Momentos · lote 5 «Volver» (27/12/2026) · cálculos puros de Marcado a Fuego, La Conserva y El Retorno.
   Sin DOM y sin red. Las fechas se cuentan en la hora del RESTAURANTE. Si falta un dato, se calla; nada se inventa.
   · visits / board: qué visitas del club valen (sin repetir y sin fechas futuras) y en qué tabla y marca caen.
   · make / jar / load / store / ics: qué se guarda en el teléfono, cuándo se abre, cuándo caduca y el aviso para el calendario.
   · poll / tally: en qué punto está la votación y cuántos votos hay, solo si el local los da todos.
   Ver docs/MOMENTOS-LOTE-5.md */
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./momentos-cena-datos.js'):root.MomentosCenaDatos);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosVolverDatos=api;
})(typeof self!=='undefined'?self:this,function(C){
  'use strict';
  const {wall,plus,longDate}=C,txt=(v,n=80)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
  const isDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(+d)&&d.toISOString().slice(0,10)===s};
  const dayNo=s=>Math.round(Date.parse(s+'T00:00:00Z')/864e5),today=(now,tz)=>wall(now||new Date(),tz).date;
  const fullDate=s=>`${longDate(s)} de ${s.slice(0,4)}`,cap=s=>s?s[0].toUpperCase()+s.slice(1):'';

  /* ───────── Marcado a Fuego ───────── */
  /* visitas del club: con fecha de verdad, ya pasadas y cada una una vez (por su id; sin id, una por día) */
  function visits(list,now,tz){
    const t=today(now,tz),seen=new Set(),out=[];
    for(const v of Array.isArray(list)?list:[]){if(!isDate(v?.date)||v.date>t)continue;const k=v.id!=null?'i'+v.id:'d'+v.date;if(seen.has(k))continue;seen.add(k);out.push({id:v.id??null,date:v.date})}
    return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  }
  /* la visita n en su tabla: la 10 completa la primera y la 11 estrena la segunda */
  function board(n,goal=10){const g=Math.max(2,goal|0),c=Math.max(0,n|0),b=c?Math.ceil(c/g):1,marks=c-(b-1)*g;return {board:b,marks,left:g-marks,complete:marks===g,goal:g}}
  const leftText=b=>b.complete?'Tabla completa':b.left===1?'Te falta una visita para completar la tabla':`Te faltan ${b.left} visitas para completar la tabla`;

  /* ───────── La Conserva ───────── */
  const OPEN=30;/* días que el tarro queda abierto; después se borra al leerlo */
  /* mismo día del año siguiente; el 29 de febrero se abre el 28 */
  function anniversary(s){const y=+s.slice(0,4)+1,d=`${y}${s.slice(4)}`;return isDate(d)?d:`${y}-02-28`}
  /* solo fecha, plato y cuántos erais: ni nombre, ni teléfono, ni correo */
  function make(v,now,tz){
    if(!isDate(v?.date)||v.date>today(now,tz))return null;const dish=txt(v.dish,60);if(!dish)return null;
    const p=Number(v.people),s={v:1,date:v.date,dish,people:Number.isInteger(p)&&p>0&&p<=200?p:null};return jar(s,now,tz).phase==='caducado'?null:s;
  }
  function jar(s,now,tz){
    if(!s||s.v!==1||!isDate(s.date)||typeof s.dish!=='string'||!s.dish)return {known:false};
    const t=today(now,tz),opens=anniversary(s.date),until=plus(opens,OPEN),left=dayNo(opens)-dayNo(t),phase=left>0?'cerrado':t<=until?'abierto':'caducado';
    return {known:true,phase,left:Math.max(0,left),opens,until,date:s.date,dish:txt(s.dish,60),people:s.people||null,when:fullDate(s.date),opensText:fullDate(opens),untilText:fullDate(until)};
  }
  const key=id=>'momentos-conserva:'+txt(id,80);
  /* lo caducado o roto se borra al leerlo */
  function load(st,id,now,tz){try{const raw=st.getItem(key(id));if(!raw)return null;let s=null;try{s=JSON.parse(raw)}catch{}const j=jar(s,now,tz);if(j.known&&j.phase!=='caducado')return s;st.removeItem(key(id))}catch{}return null}
  function store(st,id,s){try{st.setItem(key(id),JSON.stringify(s));return st.getItem(key(id))!==null}catch{return false}}
  function drop(st,id){try{st.removeItem(key(id));return st.getItem(key(id))===null}catch{return false}}
  /* aviso para el calendario del propio cliente: no lo manda nadie */
  const esc=s=>txt(s,300).replace(/[\\;,]/g,m=>'\\'+m),fold=l=>{const out=[];let cur='',n=0;for(const ch of l){const b=new TextEncoder().encode(ch).length;if(n+b>74){out.push(cur);cur=' ';n=1}cur+=ch;n+=b}out.push(cur);return out.join('\r\n')};
  function ics(j,{place='',url='',now=new Date()}={}){
    if(!j?.known)return '';const d=s=>s.replace(/-/g,''),st=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),safe=/^https?:\/\/\S+$/.test(url)?url:'';
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Momentos//La Conserva//ES','BEGIN:VEVENT',`UID:conserva-${d(j.date)}-${d(j.opens)}@momentos`,`DTSTAMP:${st}`,`DTSTART;VALUE=DATE:${d(j.opens)}`,`DTEND;VALUE=DATE:${d(plus(j.opens,1))}`,
      `SUMMARY:${esc(`Hace un año: ${j.dish}${place?` en ${place}`:''}`)}`,`DESCRIPTION:${esc(`Tu tarro se abre hoy. Guardaste la visita del ${j.when}.`)}`,...(safe?[`URL:${safe}`]:[]),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT11H','DESCRIPTION:Tu tarro se abre hoy','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
  }

  /* ───────── El Retorno ───────── */
  /* returns:{dish,from} solo existe si el local ha confirmado qué plato vuelve y cuándo: la votación por sí sola no lo decide */
  function poll(o,now,tz){
    const ids=new Set(),dishes=(Array.isArray(o?.dishes)?o.dishes:[]).filter(d=>d?.id&&d.name&&!ids.has(d.id)&&ids.add(d.id)).slice(0,3);if(dishes.length<2)return {known:false,dishes:[]};
    const t=today(now,tz),r=o.returns,won=r&&isDate(r.from)?dishes.find(d=>d.id===r.dish):null;
    if(won)return {known:true,phase:'vuelve',dishes,winner:won,from:r.from,here:r.from<=t,fromText:longDate(r.from)};
    const e=isDate(o.ends)?o.ends:null,left=e?dayNo(e)-dayNo(t):null;
    return {known:true,phase:e&&left<0?'cerrada':'abierta',dishes,ends:e,left,endsText:!e?'':left<0?'Votación cerrada':left===0?'Último día para votar':left===1?'Puedes votar hasta mañana':`Puedes votar hasta el ${longDate(e)}`};
  }
  /* votos: o están los de todos los platos, o no se enseña ninguno */
  function tally(votes,dishes){
    const n=dishes.map(d=>votes&&Object.hasOwn(votes,d.id)?votes[d.id]:null);if(!n.length||!n.every(x=>Number.isInteger(x)&&x>=0))return {known:false};
    const total=n.reduce((a,b)=>a+b,0),max=Math.max(...n);return {known:true,total,rows:dishes.map((d,i)=>({id:d.id,n:n[i],share:total?n[i]/total:0,text:n[i]===1?'1 voto':`${n[i]} votos`})),top:total?dishes.filter((d,i)=>n[i]===max).map(d=>d.id):[]};
  }
  return {visits,board,leftText,anniversary,make,jar,load,store,drop,ics,poll,tally,isDate,fullDate,cap,longDate,OPEN};
});
