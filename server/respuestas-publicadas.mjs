/* M12 · Atención 24/7 acotada: respuestas solo con lo PUBLICADO (26/12/2026, dormido).
   Responde preguntas frecuentes de clientes con la carta y la web que el local ya ha publicado: horario, dirección,
   si hay un plato y su precio, reparto o recogida, si se puede reservar, contacto y lo que diga la web (por ejemplo,
   la terraza). Sin IA generativa y sin red: son reglas y búsqueda de texto sobre los datos publicados.
   · Alérgenos, quejas, pagos y reservas concretas: SIEMPRE se derivan a una persona. Como mucho se cita la ficha
     publicada y se pide confirmarlo con el personal.
   · Si el dato no está publicado, se deriva. Nunca se inventa ni se rellena con datos de ejemplo.
   · Sin carta publicada no hay respuestas (404), igual que server/facts.mjs.
   · No hay ningún canal conectado (ni WhatsApp, ni Instagram, ni correo): solo el panel «Probar respuestas» del Studio.
   Interruptor: ATENCION_RESPUESTAS_TEST=1 y nunca en Producción (VERCEL_ENV=production lo ignora).
   Ver docs/M12-RESPUESTAS-PUBLICADAS.md. */
import {moduleOn} from './encendido.mjs';
import {createRequire} from 'node:module';
import {factsFromSnapshot} from './facts.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');

export const respuestasEnabled=(e=process.env,id)=>moduleOn('ATENCION_RESPUESTAS_TEST',id,e);
export const MAX_QUESTION=300;

/* minúsculas, sin tildes ni signos: «¿Abrís el sábado?» → «abris el sabado» */
export const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[^a-z0-9ñ]+/g,' ').replace(/\s+/g,' ').trim();
const has=(q,re)=>re.test(q);
const quote=s=>'«'+s+'»';
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];

/* Lo sensible va primero y gana a todo lo demás. */
const COMPLAINT=/\b(queja\w*|quejar\w*|reclam\w*|denuncia\w*|fatal|horrible|asquero\w*|intoxica\w*|sentado mal|mal servicio|mala atencion|estaba (frio|fria|crudo|cruda|mal|malo|mala)|han tardado|tardais|tarda mucho|no ha llegado|no llego|no me ha llegado|falta(ba)? un|devolver|devolucion|hablar con (una persona|alguien|un humano|el encargado|la encargada|el responsable|la responsable|el dueno|la duena)|encargad[oa]|persona real|humano)\b/;
const PAYMENT=/\b(pag(o|os|ar|ado|ue|o con)|pagu\w*|cobr\w*|tarjeta\w*|bizum|reembols\w*|factura\w*|transferencia|efectivo|paypal|datafono|cargo en|me han cargado|devuelv\w* el dinero|propina\w*)\b/;
const ALLERGY=/\b(alerg\w*|celiac\w*|intoleran\w*|trazas?|sin gluten|sin lactosa|apto para|aptos para|anafila\w*)\b/;
const ALLERGEN_WORDS=/\b(gluten|lactosa|lacteos?|leche|huevos?|marisco|crustaceos?|pescados?|frutos secos|cacahuetes?|soja|sesamo|mostaza|apio|altramuz|altramuces|moluscos?|sulfitos?|nueces|almendras?)\b/;
const CONTAINS=/\b(lleva|llevan|tiene|tienen|contiene|contienen|con)\b/;
const BOOKING=/\b(reserv\w*|mesa|mesas)\b/;
const N='(\\d+|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte)';
const BOOKING_CONCRETE=new RegExp(`\\b${N}\\s+(personas?|comensales|pax|adultos|ninos)\\b|\\bpara\\s+${N}\\b|\\b(hoy|manana|esta noche|este fin de semana|proxim[oa]|a las|cancel\\w*|anul\\w*|cambi\\w*|modific\\w*|mi reserva|confirm\\w*|retras\\w*)\\b|\\b\\d{1,2}([:h.]\\d{2}|h)\\b`);
const DAYS=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
const DAY_RE=/\b(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/;
const DATE_RE=/\b(festivos?|navidad|nochebuena|nochevieja|fin de ano|ano nuevo|reyes|puente|semana santa|\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|\d{1,2}[\/-]\d{1,2})\b/;
const HOURS=/\b(horarios?|hora|horas|abr\w*|abiertos?|abierta|cerr\w*|cierra\w*|cierran)\b/;
const ADDRESS=/\b(direccion|donde|ubicacion|ubicados|como llegar|calle|mapa|localizacion|situados)\b/;
const CONTACT=/\b(telefono|llamar|llamo|contacto|contactar|correo|email|mail|escribir)\b/;
const DELIVERY=/\b(domicilio|reparto|repart\w*|delivery|envio|envios|enviais|para llevar|recoger|recogida|take away)\b/;
const MENU=/\b(carta|menu|platos)\b/;
const TERRACE=/\b(terraza|terrazas|exterior|aire libre|fuera)\b/;
const TERRACE_TEXT=/\b(terraza|terrazas|terrace|al aire libre|exterior)\b/;
const PRICE=/\b(precio|precios|cuesta|cuestan|cuanto|vale|valen|sale|euros?)\b/;
const OFFER=/\b(teneis|tienen|tienes|hay|haceis|hacen|servis|sirven|ofreceis|quedan?)\b/;
const STOP=new Set('de del la las el los con al a y o en sin su sus un una unos unas para por plato platos nuestro nuestra casa estilo'.split(' '));

const stem=w=>w.length>4&&w.endsWith('es')?w.slice(0,-2):w.length>3&&w.endsWith('s')?w.slice(0,-1):w;
const tokens=s=>norm(s).split(' ').filter(w=>w.length>=3&&!STOP.has(w)).map(stem);

/* Platos cuyo nombre aparece en la pregunta: gana el que más palabras comparte (empates: todos). */
export function matchDishes(menu,question){
  const q=new Set(tokens(question));
  let best=0,found=[];
  for(const d of menu||[]){
    const t=tokens(d.name);if(!t.length)continue;
    const hit=t.filter(w=>q.has(w)).length;
    if(!hit)continue;
    const score=hit/t.length+hit;
    if(score>best){best=score;found=[d]}else if(score===best)found.push(d);
  }
  return found.slice(0,5);
}

/* Textos que la web publicada enseña al cliente (no medios, ni ajustes de movimiento): etiqueta + texto. */
const SECTIONS={hero:'Portada',philosophy:'Filosofía',origin:'Origen',atmosphere:'Atmósfera',chef:'Chef',visit:'Visita'};
export function publishedTexts(config){
  const out=[];
  for(const [key,label] of Object.entries(SECTIONS)){
    const s=config?.[key];if(!s||typeof s!=='object')continue;
    for(const [field,v] of Object.entries(s)){
      const vals=Array.isArray(v)?v:[v];
      for(const x of vals)if(typeof x==='string'&&x.trim()&&!/url$/i.test(field))
        out.push({label,field,text:x.replace(/\s+/g,' ').trim().slice(0,300)});
    }
  }
  return out;
}

function weekdayIn(tz,now){
  try{
    const w=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:tz||'Europe/Madrid'}).format(now);
    return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(w);
  }catch{return -1}
}
const dayLine=h=>h.ranges.length?`${h.day}: ${h.ranges.join(' y ')}`:`${h.day}: cerrado`;

export function answerQuestion(facts,question,{texts=[],now=new Date()}={}){
  const raw=String(question||'').replace(/\s+/g,' ').trim();
  const q=norm(raw);
  const v=facts?.version?` (versión ${facts.version})`:'';
  const SRC_MENU='Carta publicada'+v;
  const links=facts?.links||{};
  const derive=(reason,text,sources=[],link='')=>({kind:'derive',reason,text:text+' Esto lo responde una persona del equipo.',sources,link:link||links.contact||''});
  const answer=(reason,text,sources,link='')=>({kind:'answer',reason,text,sources,link});
  if(!q)return derive('empty','No hay pregunta.');
  if(raw.length>MAX_QUESTION)return derive('too-long','La pregunta es demasiado larga para responderla sola.');

  const dishes=matchDishes(facts.menu,raw);

  /* 1 · Quejas y petición de una persona */
  if(has(q,COMPLAINT))return derive('complaint','Sentimos lo ocurrido. Las quejas y reclamaciones no se responden automáticamente.');
  /* 2 · Pagos, cobros, facturas y devoluciones */
  if(has(q,PAYMENT))return derive('payment','Los pagos, cobros, facturas y devoluciones no se responden automáticamente.');
  /* 3 · Alérgenos: como mucho, la ficha publicada, y siempre a confirmar con el personal */
  if(has(q,ALLERGY)||(has(q,ALLERGEN_WORDS)&&has(q,CONTAINS)&&!has(q,PRICE))){
    if(!dishes.length)return derive('allergen','Los alérgenos se confirman siempre con el personal antes de pedir.',[]);
    const lines=dishes.map(d=>d.allergens.length
      ?`La ficha publicada de ${quote(d.name)} declara: ${list(d.allergens)}.`
      :`La ficha publicada de ${quote(d.name)} no indica alérgenos; eso no garantiza que no los tenga.`);
    return derive('allergen',lines.join(' ')+' Por seguridad, confírmalo con el personal antes de pedir.',
      dishes.map(d=>`${SRC_MENU} · alérgenos de ${quote(d.name)}`));
  }
  /* 4 · Reservas concretas (personas, día, hora, cambios o cancelaciones) */
  if(has(q,BOOKING)&&(has(q,BOOKING_CONCRETE)||has(q,DAY_RE)||has(q,DATE_RE))){
    const where=links.reserve?` Puedes pedirla en ${links.reserve}.`:'';
    return derive('booking','Las reservas concretas, sus cambios y cancelaciones no se confirman automáticamente.'+where,
      links.reserve?['Web publicada · enlace de reserva']:[],links.reserve);
  }

  /* 5 · Plato y precio */
  const wantsPrice=has(q,PRICE),wantsDish=wantsPrice||has(q,OFFER);
  const other=has(q,HOURS)||has(q,ADDRESS)||has(q,CONTACT)||has(q,DELIVERY)||has(q,TERRACE)||has(q,BOOKING);
  if(dishes.length&&(wantsDish||!other)){
    const lines=dishes.map(d=>{
      const p=d.price?` cuesta ${d.price}`:' aparece sin precio publicado';
      return `${quote(d.name)}${p}${d.description?` (${d.description})`:''}.`;
    });
    const missing=wantsPrice&&dishes.some(d=>!d.price);
    if(missing&&dishes.every(d=>!d.price))
      return derive('missing',`${quote(dishes[0].name)} está en la carta, pero sin precio publicado.`,[`${SRC_MENU} · ${quote(dishes[0].name)}`]);
    return answer('dish',`Sí, en la carta: ${lines.join(' ')}`,dishes.map(d=>`${SRC_MENU} · ${quote(d.name)}`),links.menu);
  }
  if(wantsPrice&&!other)return derive('missing','No encuentro ese plato o precio en la carta publicada.',[SRC_MENU]);

  /* 6 · Horario (un día concreto, hoy, mañana o la semana) */
  if(has(q,HOURS)){
    const locs=(facts.locations||[]).filter(l=>l.hours?.some(h=>h.ranges.length));
    if(has(q,DATE_RE)){
      const closed=[...new Set((facts.locations||[]).flatMap(l=>l.closedDates||[]))];
      return derive('missing','El horario de festivos o fechas concretas no está publicado con detalle.'+
        (closed.length?` Días cerrados publicados: ${closed.slice(0,5).join(', ')}.`:''),closed.length?[SRC_MENU+' · días cerrados']:[]);
    }
    if(!locs.length){
      if(facts.visit?.service)return answer('hours',`La web publicada indica este horario de servicio: ${facts.visit.service}.`,['Web publicada · Visita · servicio']);
      return derive('missing','El horario no está publicado.');
    }
    const m=q.match(DAY_RE);
    const lines=locs.map(l=>{
      let idx=m?DAYS.indexOf(m[1].replace(/s$/,'')):-1;
      if(idx<0&&/\bhoy\b/.test(q))idx=weekdayIn(l.timezone,now);
      if(idx<0&&/\bmanana\b/.test(q)){const t=weekdayIn(l.timezone,now);idx=t<0?-1:(t+1)%7}
      const body=idx>=0?dayLine(l.hours[idx]):l.hours.map(dayLine).join('; ');
      return (locs.length>1||l.name?`${l.name}: `:'')+body+'.';
    });
    return answer('hours',lines.join(' '),locs.map(l=>`${SRC_MENU} · horario de ${quote(l.name)}`));
  }
  /* 7 · Dirección */
  if(has(q,ADDRESS)){
    const locs=(facts.locations||[]).filter(l=>l.address);
    if(locs.length)return answer('address',locs.map(l=>`${l.name}: ${l.address}.`).join(' '),locs.map(l=>`${SRC_MENU} · dirección de ${quote(l.name)}`));
    if(facts.visit?.address)return answer('address',`Estamos en ${facts.visit.address}.`,['Web publicada · Visita · dirección']);
    return derive('missing','La dirección no está publicada.');
  }
  /* 8 · Reparto y recogida (la cobertura por código postal se comprueba al pedir) */
  if(has(q,DELIVERY)){
    const locs=facts.locations||[];
    if(!locs.length)return derive('missing','El reparto y la recogida no están publicados.');
    const lines=locs.map(l=>`${l.name}: ${l.delivery?'hace reparto':'sin reparto'} y ${l.pickup?'tiene recogida en el local':'sin recogida'}.`);
    return answer('delivery',lines.join(' ')+(links.order?` La cobertura y las horas se comprueban al pedir en ${links.order}.`:''),
      locs.map(l=>`${SRC_MENU} · modalidades de ${quote(l.name)}`),links.order);
  }
  /* 9 · Contacto */
  if(has(q,CONTACT)){
    if(facts.visit?.contact)return answer('contact',`Contacto publicado: ${facts.visit.contact}.`,['Web publicada · Visita · contacto']);
    return derive('missing','El contacto no está publicado.');
  }
  /* 10 · Terraza: solo si la web publicada la menciona, y citándola */
  if(has(q,TERRACE)){
    const hit=texts.filter(t=>TERRACE_TEXT.test(norm(t.text))).slice(0,2);
    if(!hit.length)return derive('missing','La web publicada no dice nada de terraza.');
    return answer('terrace',`La web publicada lo menciona: ${hit.map(t=>quote(t.text)).join(' · ')}. Si necesitas mesa fuera, pídelo al reservar.`,
      hit.map(t=>`Web publicada · ${t.label}`),links.reserve);
  }
  /* 11 · ¿Se puede reservar? (en general) */
  if(has(q,BOOKING)){
    if(links.reserve)return answer('reserve',`Sí, puedes reservar en ${links.reserve}.`,['Web publicada · enlace de reserva'],links.reserve);
    return derive('missing','No hay enlace de reserva publicado.');
  }
  /* 12 · Carta */
  if(has(q,MENU)){
    const n=(facts.menu||[]).length;
    if(!n)return derive('missing','No hay platos activos en la carta publicada.');
    return answer('menu',`La carta publicada tiene ${n} ${n===1?'plato':'platos'}${links.menu?`: ${links.menu}`:''}.`,[SRC_MENU],links.menu);
  }
  /* 13 · Cualquier otra cosa: no se sabe, y no se inventa */
  return derive('missing','No tengo ese dato publicado.');
}

/* rpc(nombre,args) → jsonb. Lee la carta PUBLICADA como server/facts.mjs; nunca un borrador. */
export function respuestasService({rpc,restaurantId,baseUrl,now}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  return {async ask(question){
    if(typeof question!=='string'||!question.trim())return {status:422,ok:false,reason:'question'};
    if(question.length>MAX_QUESTION)return {status:413,ok:false,reason:'too-long'};
    const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});
    if(!c?.publication?.snapshot)return {status:404,ok:false,reason:'unpublished'};
    const snapshot=c.publication.snapshot;
    const facts=factsFromSnapshot(snapshot,{version:c.publication.version,restaurantId,baseUrl});
    const texts=publishedTexts(projectModel.toRuntime(snapshot).config||{});
    return {status:200,ok:true,answer:answerQuestion(facts,question,{texts,now:now||new Date()})};
  }};
}
