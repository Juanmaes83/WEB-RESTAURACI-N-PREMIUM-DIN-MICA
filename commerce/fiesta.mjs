/* D2 · Tu fiesta, antes de pagarla (28/12/2026). Modelo puro, sin DOM: lo usan la página, el Studio y el servidor.
   · Las salas y las mesas son para VERLO. El importe sale solo de M13 (commerce/configurator.mjs): menú × personas, con sus suplementos.
   · Nada de aquí reserva una mesa ni cobra.
   modules.fiesta = {enabled, rooms:[{key,name,max,photo,floor}], menus:[ids de plantillas M13], days, min, contact, extras:[{key,name,minor,per}], propuestas} */
import {normalizeTemplate,templatesFrom,quote,orderPicks,available} from './configurator.mjs';
export {normalizeTemplate,quote,orderPicks,available};
export const MAX_PEOPLE=200,ROUND=10,LONG=20,MAX_EXTRAS=8,STYLES=['round','long'];
const text=(v,n)=>String(v??'').trim().slice(0,n),whole=(v,a,b,d)=>{const n=Number(v);return Number.isInteger(n)&&n>=a&&n<=b?n:d};
/* fotos y suelos de la plataforma: siempre con «Imagen orientativa» */
export const VENUES=Object.freeze({comedor:{photo:'assets/momentos/sala-ancha.webp',floor:'assets/biblioteca/momentos-horas-grupos/suelo-comedor.webp',meters:5},
  salon:{photo:'assets/biblioteca/momentos-oficio/sala-noche.webp',floor:'assets/biblioteca/momentos-horas-grupos/suelo-salon.webp',meters:6},
  jardin:{photo:'assets/biblioteca/momentos-oficio/terraza-olivo.webp',floor:'assets/biblioteca/momentos-horas-grupos/suelo-jardin.webp',meters:7}});
export function normalizeParty(raw){
  const o=raw&&typeof raw==='object'?raw:{},rooms=(Array.isArray(o.rooms)?o.rooms:[]).slice(0,6).map(r=>({name:text(r?.name,40),max:whole(r?.max,2,MAX_PEOPLE,null),look:Object.hasOwn(VENUES,r?.look)?r.look:'comedor'})).filter(r=>r.name&&r.max);
  const contact=text(o.contact,120);
  /* B33 · extras con precio cerrado, por persona o de una vez. Dos con la misma clave no conviven */
  const seen=new Set(),extras=(Array.isArray(o.extras)?o.extras:[]).slice(0,MAX_EXTRAS).map(x=>({key:/^[a-z0-9]{1,16}$/.test(x?.key||'')?x.key:'',name:text(x?.name,60),minor:whole(x?.minor,1,5e6,0),per:x?.per==='persona'?'persona':'total'})).filter(x=>x.key&&x.name&&x.minor&&!seen.has(x.key)&&seen.add(x.key));
  return {enabled:o.enabled===true,rooms,menus:(Array.isArray(o.menus)?o.menus:[]).map(m=>text(m,60)).filter(Boolean).slice(0,6),days:whole(o.days,1,90,15),min:whole(o.min,2,MAX_PEOPLE,2),
    contact:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)||/^\+?[\d\s().-]{9,20}$/.test(contact)?contact:'',...(extras.length?{extras}:{}),...(o.propuestas===true?{propuestas:true}:{})};
}
/* lo que se puede ofrecer: sin sala o sin menú publicado no hay página */
export function partyFrom(config){
  const p=normalizeParty(config?.modules?.fiesta),menus=templatesFrom(config).filter(m=>!p.menus.length||p.menus.includes(m.id));
  if(!p.propuestas)delete p.extras;
  return p.enabled&&p.rooms.length&&menus.length?{...p,menus}:null;
}
export const mostPeople=p=>Math.max(...p.rooms.map(r=>r.max));
/* petición del navegador → presupuesto. Cualquier precio que venga en ella se ignora */
export function partyQuote(party,raw={}){
  const people=Number(raw.people),bad=reason=>({ok:false,reason});
  if(!Number.isInteger(people)||people<party.min||people>mostPeople(party))return {ok:false,reason:'people',min:party.min,max:mostPeople(party)};
  const room=party.rooms[Number.isInteger(raw.room)?raw.room:-1];if(!room)return bad('room');if(people>room.max)return {ok:false,reason:'room-small',max:room.max};
  const m=party.menus.find(x=>x.id===raw.menu);if(!m)return bad('menu');
  const picks=orderPicks(m,raw.picks),q=quote(m,picks,people,false);if(!q.ok)return {ok:false,reason:'picks',errors:q.errors};
  const lines=[{label:m.name,each:m.baseMinor,total:m.baseMinor*people}];
  for(const k of picks){const o=m.steps.find(s=>s.id===k.stepId).options.find(x=>x.id===k.optionId);if(o.deltaMinor)lines.push({label:o.label,each:o.deltaMinor,total:o.deltaMinor*people})}
  const extras=[...new Set(Array.isArray(raw.extras)?raw.extras:[])].map(k=>(party.extras||[]).find(x=>x.key===k));if(extras.includes(undefined))return bad('extras');
  let each=q.unitMinor,fixed=0;for(const x of (party.extras||[]).filter(x=>extras.includes(x))){const once=x.per==='total';once?fixed+=x.minor:each+=x.minor;lines.push({label:x.name,each:x.minor,total:once?x.minor:x.minor*people,...(once?{once}:{})})}
  return {ok:true,quote:{people,room:room.name,roomIndex:party.rooms.indexOf(room),style:STYLES.includes(raw.style)?raw.style:'round',menu:m.id,menuName:m.name,revision:m.revision,picks,
    chosen:m.steps.map(s=>({label:s.label,options:picks.filter(k=>k.stepId===s.id).map(k=>s.options.find(x=>x.id===k.optionId).label)})),lines,eachMinor:each,totalMinor:each*people+fixed,...(extras.length?{extras:extras.map(x=>x.key),fixedMinor:fixed}:{}),allergens:q.allergens,days:party.days}};
}
/* un presupuesto guardado, mirado hoy: vigente, caducado, o la carta ha cambiado */
export function standing(saved,party,now=Date.now()){
  const fresh=party?partyQuote(party,{...saved.quote,room:saved.quote.roomIndex}):{ok:false,reason:'menu'};
  const state=now>=Date.parse(saved.expiresAt)?'expired':!fresh.ok?'gone':fresh.quote.totalMinor!==saved.quote.totalMinor||fresh.quote.menuName!==saved.quote.menuName||fresh.quote.room!==saved.quote.room?'changed':'current';
  return {state,today:fresh.ok?fresh.quote.totalMinor:null};
}
/* plano, en metros. Mesas redondas de hasta 10 (1,8 m) o largas de hasta 20 (0,6 m por persona). Nadie queda solo en una mesa */
export function tablePlan(people,style='round',ratio=1.4){
  const n=Math.max(0,Math.min(MAX_PEOPLE,Math.floor(people))),per=style==='long'?LONG:ROUND,k=Math.ceil(n/per),tables=[],seats=[];if(!k)return {tables,seats,box:[0,0,1,1]};
  const size=i=>Math.floor(n/k)+(i<n%k?1:0),R=.9,cw=style==='long'?Math.ceil(size(0)/2)*.62+1.5:3.05,ch=style==='long'?2.75:2.9;
  let best=null;for(let c=1;c<=k;c++){const r=Math.ceil(k/c),w=c*cw,h=r*ch,s=Math.min(ratio/w,1/h);if(!best||s>best.s*1.001)best={c,r,s}}
  for(let i=0,row=0;i<k;row++){const inRow=Math.min(best.c,k-i);
    for(let q=0;q<inRow;q++,i++){const m=size(i),x=(q-(inRow-1)/2)*cw,y=(row-(best.r-1)/2)*ch;
      if(style==='long'){const per2=Math.ceil(m/2),len=per2*.62+.2;tables.push({x,y,w:len,h:.92,n:m});for(let s=0;s<m;s++){const side=s%2?1:-1,at=(Math.floor(s/2)-(per2-1)/2)*.62;seats.push({x:x+at,y:y+side*.46,a:side>0?0:Math.PI,t:i})}}
      else{tables.push({x,y,r:R,n:m});for(let s=0;s<m;s++){const a=s/m*Math.PI*2+Math.PI/2*(m%2);seats.push({x:x+Math.sin(a)*R,y:y+Math.cos(a)*R,a:-a,t:i})}}}}
  const xs=tables.flatMap(q=>[q.x-(q.r||q.w/2),q.x+(q.r||q.w/2)]),ys=tables.flatMap(q=>[q.y-(q.r||q.h/2),q.y+(q.r||q.h/2)]);
  return {tables,seats,box:[Math.min(...xs)-.85,Math.min(...ys)-.85,Math.max(...xs)+.85,Math.max(...ys)+.85]};
}
