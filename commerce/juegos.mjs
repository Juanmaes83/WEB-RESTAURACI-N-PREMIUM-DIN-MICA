/* C6 · Ruleta, rasca y gana y sorteo (29/12/2026). Modelo puro, sin red ni DOM: lo usan el servidor, «Mi cuenta» y el Studio.
   · Aquí no hay azar. El azar lo pone el servidor (server/juegos.mjs) y lo escribe en la base antes de contestar. El dibujo llega después.
   · Jugar es gratis. Las probabilidades y los premios que quedan están siempre a la vista.
   · Al apuntarse la primera persona, las reglas quedan congeladas en la base: lo que se cambie luego vale para el siguiente juego.
   modules.juegos = {enabled, id, kind, when, from, until, days, prizes:[{id,name,nameEn,chance,stock,valueMinor}], terms, termsEn} */
import {localDay} from './sellos.mjs';
export {localDay};
export const KINDS=Object.freeze(['ruleta','rasca','carta','sorteo']),WHENS=Object.freeze(['visita','dia']),MAX_PRIZES=6,MAX_DAYS=92,ROLLS=10000;
const DAY=864e5,text=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),long=(v,n)=>String(v??'').replace(/\r/g,'').replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,n);
const int=(v,lo,hi,d)=>{const n=Number(v);return v!==''&&v!=null&&Number.isInteger(n)&&n>=lo&&n<=hi?n:d};
const isDay=v=>{const s=String(v||'');return /^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s};
const ID=/^j-[a-z0-9]{8}$/;
export const newGameId=(bytes=crypto.getRandomValues(new Uint8Array(8)))=>'j-'+[...bytes].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join('');

export function normalizeGame(raw){
  const o=raw&&typeof raw==='object'?raw:{};
  return {enabled:o.enabled===true,id:ID.test(String(o.id||''))?o.id:'',kind:KINDS.includes(o.kind)?o.kind:'ruleta',when:WHENS.includes(o.when)?o.when:'visita',
    from:isDay(o.from)?o.from:'',until:isDay(o.until)?o.until:'',days:int(o.days,7,180,30),
    prizes:(Array.isArray(o.prizes)?o.prizes:[]).slice(0,MAX_PRIZES).map((p,i)=>({id:'p'+(i+1),name:text(p?.name,48),nameEn:text(p?.nameEn,48),chance:int(p?.chance,0,100,0),stock:int(p?.stock,0,1000,0),valueMinor:int(p?.valueMinor,0,1e6,0)})),
    terms:long(o.terms,2000),termsEn:long(o.termsEn,2000)};
}
/* qué le falta al juego para poder enseñarse, por orden. Vacío: está completo */
export function problems(raw){
  const g=normalizeGame(raw),out=[],span=g.from&&g.until?(Date.parse(g.until)-Date.parse(g.from))/DAY:-1,draw=g.kind==='sorteo';
  if(!g.prizes.length)out.push('prizes');
  if(g.prizes.some(p=>!p.name))out.push('name');
  if(g.prizes.some(p=>p.stock<1))out.push('stock');
  if(g.prizes.some(p=>p.valueMinor<1))out.push('value');
  if(!draw&&g.prizes.some(p=>p.chance<1))out.push('chance');
  if(!draw&&g.prizes.reduce((s,p)=>s+p.chance,0)>100)out.push('sum');
  if(span<0)out.push('dates');else if(span>MAX_DAYS)out.push('long');
  if(g.terms.length<40)out.push('terms');
  return out;
}
/* sin premios, fechas o bases no hay juego: nunca se enseña a medias */
export function gameFrom(config){
  const g=normalizeGame(config?.modules?.juegos);if(!g.enabled||!g.id||problems(g).length)return null;
  const zone=config?.modules?.storefront?.locations?.[0]?.timezone;return {...g,timezone:validZone(zone)?zone:'Europe/Madrid'};
}
function validZone(z){try{return !!z&&!!new Intl.DateTimeFormat('en',{timeZone:z})}catch{return false}}
export const phase=(g,now)=>{const d=localDay(now,g.timezone);return d<g.from?'soon':d>g.until?'over':'open'};

/* de la tirada (0 a 9999) al premio. Devuelve su id, o null si no toca */
export function prizeOf(rules,roll){let upto=0;for(const p of rules.prizes){upto+=p.chance*ROLLS/100;if(roll<upto)return p.id}return null}

/* los días con derecho a jugar: hoy, o los días en que vino (un sello) o recogió un pedido que no se ha devuelto entero */
export function visitDays(g,{orders=[],stamps=[]},now){
  const today=localDay(now,g.timezone),inside=d=>d>=g.from&&d<=g.until&&d<=today;if(g.when==='dia')return inside(today)?[today]:[];
  const days=new Set();
  for(const o of orders){const at=Date.parse(o.at);if(Number.isFinite(at)&&o.paidMinor-(o.deliveryMinor||0)>0&&(o.refundedMinor||0)<o.paidMinor)days.add(localDay(at,g.timezone))}
  for(const m of stamps)if(m.kind==='earn'&&/^dia:/.test(m.event)&&!stamps.some(x=>x.kind==='reverse'&&x.event===m.event))days.add(m.event.slice(4));
  return [...days].filter(inside).sort();
}
export const eventsFor=(g,days)=>g.kind==='sorteo'?(days.length?['sorteo']:[]):days.map(d=>'dia:'+d);

/* el orden del sorteo se puede repetir: huella de «semilla:papeleta», de menor a mayor. La semilla se enseña al acabar y su huella desde el principio */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
export async function drawOrder(seed,tickets){const rows=await Promise.all([...new Set(tickets)].map(async t=>[await sha(seed+':'+t),t]));return rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(r=>r[1])}
export async function drawWinners(rules,seed,tickets){
  const order=await drawOrder(seed,tickets),all=rules.prizes.flatMap(p=>Array.from({length:p.stock},()=>p.id));
  return order.slice(0,all.length).map((ticket,i)=>({ticket,prize:all[i]}));
}
/* lo que hay que contarle a la gestoría: el valor de los premios ofrecidos y de los entregados */
export function worth(rules,given={}){const sum=f=>rules.prizes.reduce((s,p)=>s+f(p)*p.valueMinor,0);return {offeredMinor:sum(p=>p.stock),givenMinor:sum(p=>given[p.id]||0)}}
