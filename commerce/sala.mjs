/* Lote E (28/12/2026) · qué puede enseñar «La pantalla del local» y con qué juega «Mientras esperas».
   Funciones puras: las usan el servidor, la página, el Studio y las pruebas. Sin datos de clientes ni borradores.
   modules.sala = {pantalla:{enabled,dishes[],seconds,sign,signEn,lang}, juegos:{enabled}} */
import {buildCatalog} from './catalog.mjs';
import {PHOTOS,initials} from './invitacion.mjs';
export const MENU_TRUST=24*36e5;            /* sin hablar con el servidor, la carta se cree un día como mucho */
export const SECONDS=[6,30],MOST=24;
const clean=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
export function normalizeSala(m){
  const p=m?.pantalla||{},s=Math.round(Number(p.seconds));
  return {pantalla:{enabled:p.enabled===true,dishes:[...new Set((Array.isArray(p.dishes)?p.dishes:[]).map(x=>String(x).slice(0,120)))].slice(0,MOST),
    seconds:Number.isFinite(s)&&s?Math.min(SECONDS[1],Math.max(SECONDS[0],s)):9,sign:clean(p.sign,44),signEn:clean(p.signEn,44),lang:['es','en','both'].includes(p.lang)?p.lang:'es'},
    juegos:{enabled:m?.juegos?.enabled===true}};
}
/* de la configuración PUBLICADA: platos a la venta, con foto y sin agotar. El nombre en inglés sale del catálogo si está */
export function salaFrom(config,orderModel){
  const mods=config?.modules||{},sala=normalizeSala(mods.sala),raw=(config?.dishes||[]).filter(d=>d&&d.enabled!==false&&d.id),price=new Map(raw.map(d=>[d.id,clean(d.price,24)]));
  const cat=lang=>buildCatalog({locationId:'sala',revision:0,currency:'EUR',dishes:raw,pizzas:[],drinks:[],order:mods.order,admin:mods.storefront?.catalog||null,lang},orderModel).items;
  const en=new Map(cat('en').map(i=>[i.id,i.name])),dishes=cat('es').filter(i=>i.image&&i.status!=='sold_out').map(i=>({id:i.id,name:clean(i.name,64),nameEn:clean(en.get(i.id)||i.name,64),price:price.get(i.id)||'',image:i.image})).slice(0,80);
  const b=config?.brand||{};
  return {name:clean(b.name,60),accent:/^#[0-9a-f]{6}$/i.test(b.accent||'')?b.accent:null,dishes,...sala};
}
/* el instante en que acaba ese día en la hora del local */
export function dayEnd(day,tz='Europe/Madrid'){
  const goal=Date.parse(day+'T00:00:00Z')+864e5;let t=goal;
  for(let i=0;i<3;i++){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(t).map(x=>[x.type,x.value]));t-=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-goal}
  return t;
}
/* la hora del servidor, sin fiarse del reloj de la tele. Nunca va hacia atrás: ante la duda, algo caduca antes y no después */
export function serverClock({wall=()=>Date.now(),tick=()=>performance.now(),off=0,last=0}={}){
  let at=null,seen=last;
  return {set(ms){off=ms-wall();at=[ms,tick()];seen=ms},now(){const t=Math.max(seen,wall()+off,at?at[0]+tick()-at[1]:0);seen=t;return t},save:()=>({off,last:seen})};
}
/* lo que se puede enseñar AHORA. data: respuesta del servidor, con at = hora en que la dio */
export function onAir(data,now){
  if(!data)return {dishes:[],board:null,events:[]};
  const fresh=now-data.at<MENU_TRUST,all=data.dishes||[],pick=data.pantalla?.dishes||[];
  const chosen=pick.length?pick.map(id=>all.find(d=>d.id===id)).filter(Boolean):all;
  return {dishes:fresh?chosen.slice(0,MOST):[],board:data.board&&now<data.board.until?data.board:null,events:(data.events||[]).filter(e=>now<e.until)};
}
/* el orden: el evento de hoy primero y cada tres platos, la pizarra cada tres platos y el letrero al cerrar la vuelta. Sin nada vigente, solo la marca */
export function playlist(data,now){
  const {dishes,board,events}=onAir(data,now),out=[];let e=0;const fiesta=k=>{if(events.length){const x=events[e++%events.length];out.push({kind:'event',key:'event:'+k,event:x})}};if(!dishes.length&&!board&&!events.length)return [{kind:'sign',key:'sign',alone:true}];
  if(events.length<2)fiesta('0');else events.forEach((x,i)=>fiesta(String(i)));
  dishes.forEach((d,i)=>{out.push({kind:'dish',key:'dish:'+d.id,dish:d});if(board&&i%3===2)out.push({kind:'board',key:'board:'+i});if(i%3===2&&i<dishes.length-1)fiesta('d'+i)});
  if(board&&!out.some(s=>s.kind==='board'))out.push({kind:'board',key:'board:0'});
  out.push({kind:'sign',key:'sign'});return out;
}
export const still=(s,data,now)=>playlist(data,now).some(x=>x.kind===s.kind&&(s.kind!=='dish'||x.key===s.key)&&!!x.alone===!!s.alone&&(x.kind!=='dish'||(x.dish.name===s.dish.name&&x.dish.price===s.dish.price&&x.dish.image===s.dish.image))&&(x.kind!=='event'||JSON.stringify(x.event)===JSON.stringify(s.event)));
/* lo que la tele puede decir de un evento: lo que ya va en la portada de su invitación */
export const eventCard=(content,until)=>({title:content.title,seal:initials(content),hosts:content.hosts,time:content.time,place:content.place,kind:content.kind,image:content.photo||PHOTOS[content.look]||PHOTOS.comedor,color:content.color||content.brand||null,until});
export const menuUrl=(origin,id)=>`${origin}/?restaurantSite=${encodeURIComponent(id)}&carta=lectura`;
export const screenUrl=(origin,id)=>`${origin}/pantalla.html?r=${encodeURIComponent(id)}`;
