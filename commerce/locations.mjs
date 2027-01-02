/* FS09 · Localizador y capacidad — MODELO PURO (sin red, sin navegador, sin servidor).

   Sedes con huso IANA, moneda, horario semanal, excepciones (festivos o cierres), tiempo de
   preparación, modalidades (recogida y reparto), capacidad por franja y zonas de reparto por
   código postal. Primera entrega: búsqueda por código postal → lista con abierta/cerrada,
   próxima hora y motivo cuando no se puede pedir. Recogida y reparto van separados.

   Reglas de la guía (docs/FOOD-STUDIO.md, FS09):
   · Nunca se promete reparto si no hay cobertura, tarifa definida y franja libre.
   · Un tramo que pasa de medianoche (20:00–02:00) pertenece al día en que empieza: un
     festivo el día 25 cierra la noche del 25, no la madrugada del 25 que viene del 24.
   · Las franjas se recorren en instantes UTC y se leen en la hora local de la sede, así el
     cambio de hora no inventa ni repite franjas: 02:30 del último domingo de marzo no existe
     en Europe/Madrid y no se ofrece; la hora repetida de octubre es una franja distinta por
     instante (cada una con su aforo).
   · Solo se ofrecen franjas del día de servicio en curso (`preorderDays: 0` por defecto): un
     local cerrado hoy no promete nada para mañana; dice cuándo vuelve a abrir. Con
     `preorderDays: N` se aceptan encargos hasta N días después.
   · La ocupación (`booked`) es un dato que vendrá del servidor (fichas 05, 21 y 39). Aquí
     es un Map en memoria: clave = instante UTC ISO de la franja.

   Sede (datos ficticios):
   {id, name, timezone:'Europe/Madrid', currency:'EUR', lat, lon,
    postcodes:['03001',…],                        // zona cercana: aparece en la búsqueda de recogida
    pickup:{enabled:true},
    delivery:{enabled:true, postcodes:['03001'], feeMinor:299},
    hours:{mon:[['13:00','16:00'],['20:00','23:30']], …, sat:[['20:00','02:00']]},
    exceptions:[{date:'2026-12-25', closed:true}, {date:'2026-12-31', hours:[['13:00','17:00']]}],
    prepMinutes:20, slotMinutes:15, capacityPerSlot:4} */

export const DAYS=['sun','mon','tue','wed','thu','fri','sat'];
export const REASONS={
  'invalid-postcode':'Escribe un código postal de 5 cifras.',
  'not-covered':'Aún no llegamos a ese código postal.',
  'mode-off':'Este local no ofrece esta modalidad.',
  'no-delivery-zone':'Este local no reparte en ese código postal.',
  'no-fee':'El reparto de este local aún no tiene tarifa: no se puede prometer.',
  'closed-today':'Hoy está cerrado.',
  'full':'Hoy ya no quedan horas libres.',
  'closed-now':'Ahora está cerrado y hoy ya no abre.',
  'no-hours':'Este local no tiene horario publicado.',
  'paused':'La cocina va llena: ahora no entran más pedidos.'
};
const MODES=['pickup','delivery'];
const text=v=>String(v??'').trim();
const hm=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(text(s));if(!m)return NaN;const h=+m[1],mi=+m[2];return h<=24&&mi<60?h*60+mi:NaN};
const pad=n=>String(n).padStart(2,'0');

export function validPostcode(cp){return /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(text(cp))}

/* comprueba un huso IANA sin lanzar */
export function validTimezone(tz){try{new Intl.DateTimeFormat('en-US',{timeZone:tz});return !!text(tz)}catch{return false}}

const fmtCache=new Map();
function fmt(tz){
  if(!fmtCache.has(tz))fmtCache.set(tz,new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short'}));
  return fmtCache.get(tz);
}
/* hora local de un instante: {date:'YYYY-MM-DD', day:'mon', minutes} */
export function localParts(instant,tz){
  const p={};for(const x of fmt(tz).formatToParts(new Date(instant)))p[x.type]=x.value;
  return {date:`${p.year}-${p.month}-${p.day}`,day:p.weekday.toLowerCase().slice(0,3),minutes:(+p.hour%24)*60+ +p.minute};
}
const prevDate=d=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()-1);return t.toISOString().slice(0,10)};
const dayOf=d=>DAYS[new Date(d+'T12:00:00Z').getUTCDay()];

/* normaliza una sede; devuelve {ok, site, errors} */
export function normalizeSite(raw){
  const errors=[],r=raw&&typeof raw==='object'?raw:{};
  const id=text(r.id).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
  if(!id)errors.push('id');
  const timezone=text(r.timezone)||'Europe/Madrid';if(!validTimezone(timezone))errors.push('timezone');
  const ranges=list=>(Array.isArray(list)?list:[]).map(([a,b])=>[hm(a),hm(b)]).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&a!==b);
  const hours={};for(const d of DAYS)hours[d]=ranges(r.hours?.[d]);
  const exceptions=new Map();
  for(const e of Array.isArray(r.exceptions)?r.exceptions:[]){
    const date=text(e?.date);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){errors.push('exception');continue}
    exceptions.set(date,e.closed?[]:ranges(e.hours));
  }
  const fee=r.delivery?.feeMinor;
  /* F39 · el freno de la cocina, si lo hay: lo suma el servidor y caduca solo. Ver docs/RITMO-DE-COCINA.md */
  const fr=r.freno&&Number.isFinite(Date.parse(r.freno.until))?{minutos:[15,30,45].includes(r.freno.minutos)?r.freno.minutos:0,pausa:r.freno.pausa===true,mesas:r.freno.mesas===true,until:new Date(r.freno.until).toISOString()}:null;
  const site={id,name:text(r.name)||id,timezone,currency:text(r.currency).toUpperCase()||'EUR',
    lat:Number.isFinite(+r.lat)&&r.lat!==null&&r.lat!==''?+r.lat:null,lon:Number.isFinite(+r.lon)&&r.lon!==null&&r.lon!==''?+r.lon:null,
    address:text(r.address),
    postcodes:new Set((r.postcodes||[]).map(text).filter(validPostcode)),
    pickup:{enabled:r.pickup?.enabled!==false},
    delivery:{enabled:r.delivery?.enabled===true,postcodes:new Set((r.delivery?.postcodes||[]).map(text).filter(validPostcode)),
      feeMinor:Number.isInteger(fee)&&fee>=0?fee:null},
    hours,exceptions,
    prepMinutes:Math.max(0,Math.round(+r.prepMinutes||0))+(fr?.minutos||0),...(fr?{freno:fr}:{}),
    preorderDays:Math.min(7,Math.max(0,Math.round(+r.preorderDays||0))),
    slotMinutes:[5,10,15,20,30,60].includes(+r.slotMinutes)?+r.slotMinutes:15,
    capacityPerSlot:Number.isInteger(r.capacityPerSlot)&&r.capacityPerSlot>=0?r.capacityPerSlot:Infinity};
  return {ok:!errors.length,site,errors};
}
export function normalizeSites(list){return (Array.isArray(list)?list:[]).map(normalizeSite).filter(x=>x.ok).map(x=>x.site)}

/* tramos que empiezan en una fecha local (con excepciones) */
const rangesFor=(site,date)=>site.exceptions.has(date)?site.exceptions.get(date):site.hours[dayOf(date)]||[];
const hasHours=site=>DAYS.some(d=>site.hours[d].length)||[...site.exceptions.values()].some(r=>r.length);

/* día de servicio del tramo abierto en este instante (fecha local en que empezó) o null si está cerrado.
   Mira los tramos de hoy y los de ayer que cruzan medianoche */
export function openService(site,instant){
  const {date,minutes}=localParts(instant,site.timezone);
  for(const [a,b] of rangesFor(site,date)){if(b>a?minutes>=a&&minutes<b:minutes>=a)return date}
  const y=prevDate(date);
  for(const [a,b] of rangesFor(site,y)){if(b<a&&minutes<b)return y}
  return null;
}
export const isOpenAt=(site,instant)=>openService(site,instant)!==null;
/* F39 · ¿la cocina ha parado la entrada? Devuelve a qué hora local vuelve a abrirse, o null. mesa: solo si el freno también es para las mesas */
export function enPausa(site,instant,mesa=false){const f=site.freno;if(!f?.pausa||(mesa&&!f.mesas)||!(Date.parse(f.until)>new Date(instant).getTime()))return null;const m=localParts(f.until,site.timezone).minutes;return `${Math.floor(m/60)}:${pad(m%60)}`}
/* los minutos de un pedido de mesa: el freno solo cuenta si también es para las mesas */
export const prepDeMesa=site=>site.prepMinutes-(site.freno&&!site.freno.mesas?site.freno.minutos:0);
const addDays=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
/* día de servicio «de hoy»: el del tramo abierto ahora (la madrugada del sábado sigue siendo sábado) o la fecha local */
export const serviceDay=(site,instant)=>openService(site,instant)??localParts(instant,site.timezone).date;
/* ¿está hoy (fecha local) declarado cerrado por excepción? */
export function closedByException(site,instant){const {date}=localParts(instant,site.timezone);return site.exceptions.has(date)&&!site.exceptions.get(date).length}

/* próxima franja libre: recorre instantes UTC alineados con la franja en hora local */
export function nextSlot(site,now,{booked=new Map(),horizonDays=7,lastServiceDay=null}={}){
  const step=site.slotMinutes*60000,t0=new Date(now).getTime()+site.prepMinutes*60000;
  let t=Math.ceil(t0/60000)*60000;
  const end=t0+horizonDays*864e5;
  for(;t<=end;t+=60000){
    const {minutes}=localParts(t,site.timezone);
    if(minutes%site.slotMinutes)continue;
    /* desde la primera alineada, avanzar de franja en franja (el huso puede tener desfase de 30/45 min, por eso no se asume la rejilla UTC) */
    for(;t<=end;t+=step){
      const lp=localParts(t,site.timezone);
      if(lp.minutes%site.slotMinutes){break}           /* cambio de hora desalineó la rejilla: volver a buscar */
      const svc=openService(site,t);
      if(!svc)continue;
      if(lastServiceDay&&svc>lastServiceDay)return null;   /* las franjas van en orden: pasado el límite no hay más */
      const key=new Date(t).toISOString();
      if((booked.get(key)||0)>=site.capacityPerSlot)continue;
      return {start:key,serviceDay:svc,localDate:lp.date,localTime:`${pad(Math.floor(lp.minutes/60))}:${pad(lp.minutes%60)}`,left:site.capacityPerSlot===Infinity?null:site.capacityPerSlot-(booked.get(key)||0)};
    }
  }
  return null;
}

/* último día de servicio que se puede pedir ahora */
export const lastDay=(site,now)=>addDays(serviceDay(site,now),site.preorderDays);
export const withinDays=(site,instant,now)=>{const s=openService(site,instant);return s!==null&&s<=lastDay(site,now)};
/* C10 · las horas libres que se pueden elegir ahora, en orden. El límite son los días que acepta el local; el tope (8 días de 24 h, cada 5 min) solo protege.
   Con un tope de 48 en total, a mediodía no salía la cena si las franjas eran cortas */
export function freeSlots(site,now,{booked=new Map(),max=2304}={}){
  if(enPausa(site,now))return [];
  const out=[],limit=lastDay(site,now);let s=nextSlot(site,now,{booked,lastServiceDay:limit});
  while(s&&out.length<max){out.push(s);s=nextSlot({...site,prepMinutes:0},Date.parse(s.start)+60000,{booked,lastServiceDay:limit})}
  return out;
}

/* qué ofrece una sede para un código y una modalidad, ahora */
export function evaluate(site,{postcode,mode='pickup',now=Date.now(),booked}={}){
  const base={id:site.id,name:site.name,mode,currency:site.currency,open:isOpenAt(site,now),feeMinor:null,nextSlot:null};
  if(!MODES.includes(mode))return {...base,available:false,reason:'mode-off'};
  if(mode==='pickup'&&!site.pickup.enabled)return {...base,available:false,reason:'mode-off'};
  if(mode==='delivery'){
    if(!site.delivery.enabled)return {...base,available:false,reason:'mode-off'};
    if(!site.delivery.postcodes.has(text(postcode)))return {...base,available:false,reason:'no-delivery-zone'};
    if(site.delivery.feeMinor===null)return {...base,available:false,reason:'no-fee'};
    base.feeMinor=site.delivery.feeMinor;
  }
  if(!hasHours(site))return {...base,available:false,reason:'no-hours'};
  const vuelve=enPausa(site,now);if(vuelve)return {...base,available:false,reason:'paused',vuelve};
  const today=serviceDay(site,now),limit=addDays(today,site.preorderDays);
  const slot=nextSlot(site,now,{booked:booked?.get?.(site.id),lastServiceDay:limit});
  if(slot)return {...base,available:true,reason:null,nextSlot:slot,today:slot.serviceDay===today};
  /* ¿por qué no?: festivo, aforo completo o simplemente ya cerró; y cuándo vuelve a abrir (sin prometer plaza) */
  const free=nextSlot({...site,capacityPerSlot:Infinity},now,{lastServiceDay:limit,booked:new Map()});
  const reopen=nextSlot({...site,capacityPerSlot:Infinity},now,{horizonDays:8,booked:new Map()});
  const reason=closedByException(site,now)&&!isOpenAt(site,now)?'closed-today':free?'full':'closed-now';
  return {...base,available:false,reason,reopen:reopen&&reopen.serviceDay>today?{localDate:reopen.localDate,localTime:reopen.localTime}:null};
}

/* búsqueda por código postal. Recogida: sedes cuya zona cercana o reparto incluye el código.
   Reparto: sedes que reparten en ese código (las demás no aparecen como opción de reparto).
   booked: Map siteId → Map(instanteISO → ocupadas) */
export function search(sites,{postcode,mode='pickup',now=Date.now(),booked=new Map()}={}){
  const cp=text(postcode);
  if(!validPostcode(cp))return {ok:false,reason:'invalid-postcode',results:[]};
  const near=sites.filter(s=>mode==='delivery'?s.delivery.postcodes.has(cp)||s.postcodes.has(cp):s.postcodes.has(cp)||s.delivery.postcodes.has(cp));
  if(!near.length)return {ok:false,reason:'not-covered',results:[]};
  const results=near.map(s=>evaluate(s,{postcode:cp,mode,now,booked}))
    .sort((a,b)=>(b.available-a.available)||(a.nextSlot?.start||'').localeCompare(b.nextSlot?.start||'')||a.name.localeCompare(b.name,'es'));
  return {ok:true,reason:results.some(r=>r.available)?null:'none-available',results};
}

/* orden por cercanía SOLO si el visitante dio su ubicación (acción explícita). Sin coordenadas, la sede va al final */
export function byDistance(sites,{lat,lon}){
  const R=6371,rad=x=>x*Math.PI/180;
  const d=s=>{if(s.lat===null||s.lon===null)return Infinity;const dLat=rad(s.lat-lat),dLon=rad(s.lon-lon);
    const h=Math.sin(dLat/2)**2+Math.cos(rad(lat))*Math.cos(rad(s.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  return sites.map(s=>({site:s,km:d(s)})).sort((a,b)=>a.km-b.km);
}
