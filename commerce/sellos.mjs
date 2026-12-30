/* C5 · La tarjeta de sellos (29/12/2026). Modelo puro, sin red ni DOM: lo usan el servidor, «Mi cuenta» y el Studio.
   No es otro libro: son movimientos de reward_moves con program='sellos'. 1 sello = 1 punto de ese programa.
   · Un sello por día y cliente. El día del local va de 5 de la mañana a 5 de la mañana: una cena que acaba a la una es un solo día.
   · Cada sello guarda cuántos hacían falta cuando se dio. Si el local sube el número, quien ya tiene sellos conserva el suyo.
   modules.sellos = {enabled, goal, prize, prizeEn, since}   (since: desde qué día cuentan los pedidos de la web) */
export const PROGRAM='sellos',GOALS=Object.freeze([5,6,7,8,9,10,11,12]),EXPIRY_DAYS=365;
const DAY=864e5,text=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n),isDay=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||''));

/* sin premio escrito o sin fecha de inicio no hay tarjeta: nunca se promete algo que el local no ha escrito */
export function normalizeCard(raw){
  const o=raw&&typeof raw==='object'?raw:{},goal=Number(o.goal);
  return {enabled:o.enabled===true,goal:GOALS.includes(goal)?goal:10,prize:text(o.prize,60),prizeEn:text(o.prizeEn,60),since:isDay(o.since)?o.since:''};
}
export function cardFrom(config){
  const c=normalizeCard(config?.modules?.sellos);
  if(!c.enabled||!c.prize||!c.since)return null;
  const zone=config?.modules?.storefront?.locations?.[0]?.timezone;
  return {...c,timezone:validZone(zone)?zone:'Europe/Madrid'};
}
function validZone(z){try{return !!z&&!!new Intl.DateTimeFormat('en',{timeZone:z})}catch{return false}}
export function localDay(ms,timezone='Europe/Madrid'){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ms-5*36e5)).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
export const stampEvent=day=>'dia:'+day,stampRules=(goal,from)=>`sellos@${goal}:${from}`;
const goalOf=m=>{const n=Number(/^sellos@(\d+)/.exec(m.rules||'')?.[1]);return GOALS.includes(n)?n:null};

/* lo que queda de cada sello: lo gastado, devuelto o caducado consume primero los más antiguos */
export function left(moves){
  let spent=-moves.filter(m=>m.kind!=='earn').reduce((s,m)=>s+m.points,0);
  return moves.filter(m=>m.kind==='earn').sort((a,b)=>String(a.at).localeCompare(String(b.at))).map(m=>{const use=Math.min(Math.max(0,spent),m.points);spent-=use;return {...m,left:m.points-use}});
}
/* pedidos de la web terminados → qué sellos faltan y cuáles hay que retirar por devolución completa */
export function fromOrders(orders,moves,card){
  const good=new Map(),gone=new Set();
  for(const o of orders||[]){
    const at=Date.parse(o.at),day=Number.isFinite(at)?localDay(at,card.timezone):'';if(!day||!(o.paidMinor-(o.deliveryMinor||0)>0))continue;
    if((o.refundedMinor||0)>=o.paidMinor)gone.add(day);else good.set(day,Math.max(good.get(day)||0,at));
  }
  const has=(kind,event)=>moves.some(m=>m.kind===kind&&m.event===event);
  return {
    add:[...good].filter(([day])=>day>=card.since&&!has('earn',stampEvent(day))).map(([day,at])=>({day,at})),
    /* solo los que dio un pedido, y con la devolución a la vista: el que puso una persona en el local no se quita */
    drop:moves.filter(m=>m.kind==='earn'&&/:web$/.test(m.rules||'')&&m.event.startsWith('dia:')&&gone.has(m.event.slice(4))&&!good.has(m.event.slice(4))&&!has('reverse',m.event)).map(m=>m.event)
  };
}
/* lo que se enseña al cliente y al local */
export function cardView(moves,card,now){
  const live=left(moves).filter(m=>m.left>0),stamps=Math.max(0,moves.reduce((s,m)=>s+m.points,0));
  const goal=Math.min(card.goal,...live.map(goalOf).filter(Boolean)),rewards=Math.floor(stamps/goal);
  const next=live.filter(m=>m.expiresAt).sort((a,b)=>String(a.expiresAt).localeCompare(String(b.expiresAt)))[0];
  return {stamps,goal,rewards,filled:rewards?goal:stamps,toGo:rewards?0:goal-stamps,extra:rewards?stamps-goal:0,
    today:moves.some(m=>m.kind==='earn'&&m.event===stampEvent(localDay(now,card.timezone))),
    prize:card.prize,prizeEn:card.prizeEn,expiresAt:next?.expiresAt||null};
}
/* los días de los sellos que siguen valiendo, del más antiguo al más nuevo: con ellos se marca la tabla de «Marcado a Fuego» */
export const visitDays=moves=>left(moves).filter(m=>m.left>0&&m.event.startsWith('dia:')).map(m=>m.event.slice(4)).sort();
