/* M04 · Alta desde la foto de la carta — primer tramo: del texto de la carta a un borrador revisable.
   Modelo puro (sin DOM). El texto puede venir de un lector de texto (OCR, aún sin decidir) o pegado a mano.
   Reglas de la ficha:
   · nada se inventa: lo que no se lee bien se marca, no se completa;
   · TODOS los alérgenos nacen «sin confirmar» y nunca se adivinan;
   · el borrador es invisible al público (estado 'draft' de FS02) hasta que una persona lo revisa;
   · si la foto es mala (casi nada legible), el flujo lo dice y pide otra en vez de rellenar. */
import {slug} from './catalog.mjs';
import {normalizeAdmin,upsertCategory,setItem,commit} from './catalog-admin.mjs';

/* los 14 alérgenos de la UE: lista única en commerce/allergens.mjs (la misma que usa M13); aquí, con el nombre de siempre */
import {ALLERGEN_LIST} from './allergens.mjs';
export const EU_ALLERGENS=ALLERGEN_LIST;
const ALLERGEN_LABEL=new Map(EU_ALLERGENS);

const PRICE=/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:€|eur(?:os)?\b)|€\s*(\d{1,3}(?:[.,]\d{1,2})?)|(?:^|\s)(\d{1,3}[.,]\d{2})\s*$/gi;
const DAILY=/\b(del d[ií]a|seg[uú]n mercado|s\/m|precio de mercado|consultar)\b/i;
const NOISE=/^[\s\-–—_.·•*=|]+$/;
/* coletilla de precio al final del nombre («Lubina según mercado»): va al precio, no al nombre. «del día» sí es nombre */
const MARKET_TAIL=/[\s\-–—:,(]*(seg[uú]n mercado|s\/m|precio de mercado|consultar)\)?\s*$/i;

const toMinor=s=>{const n=Number(String(s).replace(',','.'));return Number.isFinite(n)&&n>0&&n<1000?Math.round(n*100):null};
const clean=s=>String(s||'').replace(/[\t ]+/g,' ').replace(/\s*[.·…]{2,}\s*/g,' ').trim();
const pricesOf=l=>[...String(l).matchAll(PRICE)].map(m=>toMinor(m[1]||m[2]||m[3])).filter(v=>v!==null);
const hasPrice=l=>pricesOf(l).length>0;
/* letras de las palabras «de verdad» (3 letras o más): lo que distingue un plato o un título de los restos del lector */
const wordLetters=l=>String(l).split(' ').map(t=>t.replace(/[^\p{L}]/gu,'').length).filter(n=>n>=3).reduce((a,n)=>a+n,0);
const longWord=l=>String(l).split(' ').some(t=>t.replace(/[^\p{L}]/gu,'').length>=4);
const heading=l=>l.length<=40&&!/\d/.test(l)&&wordLetters(l)>=5&&(l===l.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]/.test(l)||/:$/.test(l));
/* un título con una letra suelta detrás («POSTRES l», resto del lector): se mira sin ella */
const isHeading=l=>heading(l)||(/^\S+(\s\S+)*\s\p{L}$/u.test(l)&&heading(l.replace(/\s\p{L}$/u,'')));
const headingText=l=>(heading(l)?l:l.replace(/\s\p{L}$/u,'')).replace(/:$/,'').trim();

/* leyenda de alérgenos («Alérgenos: Gluten · Crustáceos · …»): no es un plato y NUNCA se usa para inferir alérgenos */
const ALLERGEN_WORD=/gluten|crust[aá]ceo|huevo|pescado|cacahuete|soja|l[aá]cteo|c[aá]scara|apio|mostaza|s[eé]samo|sulfito|altramu|molusco/gi;
const isLegend=l=>/^al[eé]rgenos\b/i.test(l)||!hasPrice(l)&&new Set((l.match(ALLERGEN_WORD)||[]).map(w=>w.toLowerCase().slice(0,4))).size>=3;

/* REGLAS PARA LO QUE DEVUELVE UN LECTOR DE FOTOS (medidas con el banco sintético assets/m04-cartas/, 26/12).
   Solo quitan restos claros del lector o recolocan lo leído; nunca completan un nombre ni un precio que no está.
   · bordes «|»: un trozo de 3 caracteres o menos a un lado de la raya es resto del margen («E | Tartar…», «… 2.20 | u»);
   · al principio, signos sueltos («— », «=>.») y 1–2 letras sueltas delante de una palabra en mayúscula («E ENTRANTES»,
     «ee Sopa»), salvo artículos y palabras cortas de verdad («La Bomba»);
     un número suelto NO se quita («4 Quesos» es un nombre);
   · detrás de un precio, hasta tres restos de 1–2 caracteres («7.50 Z», «6,00 € 1 E»); al final, signos sueltos;
   · «750€» pegado (sin coma ni espacio) es 7,50 €: el lector pierde la coma; queda marcado «precio-sin-coma» para revisar;
   · tras puntos guía («Bocadillo ..... 650»), el número final de 3–4 cifras también es un precio sin coma. */
const SYM=t=>!/[\p{L}\p{N}€]/u.test(t);
/* 1–2 letras sueltas delante de una palabra en mayúscula («ee Sopa», «mo SUGERENCIAS»), salvo palabras de verdad («La Bomba») */
const SHORT_WORDS=new Set(['al','de','el','en','la','le','lo','mi','ni','no','se','si','su','te','tu','un','ya','yo']);
const junkLead=t=>{const w=t.replace(/[^\p{L}]/gu,'');return !/\d/.test(t)&&(w.length===1||w.length===2&&!SHORT_WORDS.has(w.toLowerCase()))};
function tidy(raw){
  const leader=/[.·…]{3,}/.test(raw);
  let l=clean(raw);
  if(l.includes('|')){
    const parts=l.split('|');
    if(parts.length>1&&parts[0].trim().length<=3)parts.shift();
    if(parts.length>1&&parts[parts.length-1].trim().length<=3)parts.pop();
    l=parts.join(' ').replace(/\s{2,}/g,' ').trim();
  }
  let t=l.split(' ').filter(Boolean);
  while(t.length>1&&(SYM(t[0])||junkLead(t[0])&&(SYM(t[1])||/^\p{Lu}\p{L}{2,}/u.test(t[1]))))t.shift();
  let k=-1;t.forEach((x,i)=>{if(/^(\d{1,4}([.,]\d{1,2})?€?|€)$/.test(x)&&(/[€.,]/.test(x)||t[i+1]==='€'))k=i});
  if(k>=0&&k<t.length-1&&t.length-1-k<=3&&t.slice(k+1).every(x=>x.length<=2&&!/€/.test(x)))t=t.slice(0,k+1);
  while(t.length>1&&SYM(t[t.length-1]))t.pop();
  l=t.join(' ');
  let noComma=false;
  l=l.replace(/(^|[^\d.,])(\d{1,2})(\d{2})€/g,(m,a,b,c)=>{noComma=true;return `${a}${b},${c} €`});
  if(leader&&!hasPrice(l))l=l.replace(/(^|\s)(\d{1,2})(\d{2})$/,(m,a,b,c)=>{noComma=true;return `${a}${b},${c}`});
  return {text:l,noComma};
}

/* una línea de plato: nombre, descripción opcional tras « - » o «: », y precio(s) */
function parseItem(line,{noComma=false}={}){
  const prices=pricesOf(line);
  let rest=line.replace(PRICE,' ').replace(/\s{2,}/g,' ').trim().replace(/[-–—:,.+]+$/,'').trim();
  /* restos de los puntos guía leídos como letras («Agua mineral .e «e «e 1.80»): el nombre acaba antes */
  if(prices.length){const w=rest.split(' ');const i=w.findIndex((x,j)=>j>0&&/^[.«»·•]/.test(x));if(i>0&&wordLetters(w.slice(0,i).join(' '))>=3)rest=w.slice(0,i).join(' ').replace(/[-–—:,.+]+$/,'').trim()}
  if(!prices.length&&MARKET_TAIL.test(rest)&&rest.replace(MARKET_TAIL,'').trim())rest=rest.replace(MARKET_TAIL,'').trim().replace(/[-–—:,.+]+$/,'').trim();
  let name=rest,description='';
  const cut=rest.match(/^(.{2,60}?)\s+[-–—:]\s+(.+)$/);if(cut){name=cut[1].trim();description=cut[2].trim()}
  const flags=[];
  if(!prices.length)flags.push(DAILY.test(line)?'plato-del-dia':'precio-ilegible');
  if(prices.length>1)flags.push('varios-precios');
  if(noComma&&prices.length)flags.push('precio-sin-coma');
  if(/\d/.test(name)&&!prices.length)flags.push('revisar-texto');
  return {name:name.slice(0,80),description:description.slice(0,240),priceMinor:prices.length===1?prices[0]:prices.length>1?prices[prices.length-1]:null,
    prices,flags};
}

/* dos columnas leídas en una sola línea («Salmorejo 7,50 € Secreto ibérico 17,50 €»): si entre dos precios hay otro
   nombre, son dos platos. No se parte si lo de en medio es una ración («Tapa 3 € Ración 9 €», «24 € 22 €»). */
const PORTION=/^(\/|tapa|media|1\/2|raci[oó]n|entera|copa|botella|jarra|ca[ñn]a|peque[ñn]a|grande|individual|para compartir|por persona)\b/i;
function columns(l){
  const ms=[...l.matchAll(PRICE)].filter(m=>toMinor(m[1]||m[2]||m[3])!==null);
  if(ms.length<2)return [l];
  const out=[];let from=0;
  for(let i=0;i<ms.length-1;i++){
    const end=ms[i].index+ms[i][0].length,mid=l.slice(end,ms[i+1].index).trim();
    if(wordLetters(mid)>=3&&!PORTION.test(mid.replace(/^[-–—:,.+\s]+/,''))){out.push(l.slice(from,end).trim());from=end}
  }
  out.push(l.slice(from).trim());
  return out.filter(Boolean);
}

export function parseMenuText(text){
  const lines=String(text||'').split(/\r?\n/).map(tidy).filter(x=>x.text&&!NOISE.test(x.text));
  const sections=[];let cur=null,cols=null,pending=null;
  const section=title=>{cur={title,items:[]};sections.push(cur);return cur};
  /* precio leído en otra línea (foto torcida): va al plato sin precio de al lado y queda marcado para revisar */
  const takePrice=(it,p)=>{it.priceMinor=p;it.prices=[p];it.flags=[...it.flags.filter(f=>f!=='precio-ilegible'&&f!=='revisar-texto'),'precio-en-otra-linea']};
  const lonely=(it)=>it&&it.priceMinor===null&&it.flags.includes('precio-ilegible');
  for(let i=0;i<lines.length;i++){
    const {text:l,noComma}=lines[i];
    if(isLegend(l))continue;
    if(isHeading(l)){
      const title=headingText(l);cols=null;pending=null;
      /* dos títulos en una línea sobre platos a dos columnas («ENTRANTES CARNES»): dos secciones */
      const w=title.split(' ');
      const next=lines.slice(i+1).find(x=>hasPrice(x.text)||longWord(x.text));
      if(w.length===2&&next&&columns(next.text).length===2){const a=section(w[0]),b=section(w[1]);cols=[a,b];cur=a}
      else section(title);
      continue;
    }
    const has=hasPrice(l);
    /* restos del lector sin precio, sin cifras y sin ninguna palabra de 4 letras («E e», «SEE —»): no son platos.
       Con cifras («Cr0q d3») se queda: puede ser un plato mal leído y cuenta para avisar de que la foto es mala */
    if(!has&&(!/\p{L}/u.test(l)||!longWord(l)&&!/\d/.test(l)&&!DAILY.test(l)))continue;
    if(!cur)section('Carta');
    const prev=cur.items[cur.items.length-1];
    /* descripción en la línea siguiente, sin precio y en minúscula: se une al plato anterior */
    if(prev&&!prev.description&&!has&&/^[a-záéíóúñ(]/.test(l)){prev.description=l.replace(/\s\p{Lu}$/u,'').slice(0,240);continue}
    /* solo un precio en la línea */
    if(has&&wordLetters(l.replace(PRICE,' '))<3){
      const p=pricesOf(l);p.length===1&&lonely(prev)?takePrice(prev,p[0]):(pending=p.length===1?p[0]:null);continue;
    }
    const parts=columns(l);
    parts.forEach((part,j)=>{
      const it=parseItem(part,{noComma});
      const target=cols?(j===0?cols[0]:cols[1]):cur;
      if(pending!==null&&lonely(it)){takePrice(it,pending)}
      target.items.push(it);
    });
    pending=null;
  }
  /* platos repetidos (mismo nombre en cualquier sección) */
  const seen=new Map();
  for(const s of sections)for(const it of s.items){const k=slug(it.name);if(!k)continue;
    if(seen.has(k)){it.flags.push('repetido');seen.get(k).flags.includes('repetido')||seen.get(k).flags.push('repetido')}else seen.set(k,it)}
  const items=sections.flatMap(s=>s.items);
  const legible=items.filter(it=>it.priceMinor!==null||it.flags.includes('plato-del-dia')).length;
  const quality=!items.length?'vacia':legible/items.length<0.5?'mala':'ok';
  return {sections:sections.filter(s=>s.items.length),quality,
    message:quality==='vacia'?'No se ha leído ningún plato. Haz otra foto con más luz y la carta entera.':
      quality==='mala'?'Menos de la mitad de los precios se leen bien. Mejor otra foto, más cerca y sin reflejos.':''};
}

/* el borrador que revisa una persona: cada plato con sus marcas y alérgenos «sin confirmar» */
/* startedAt (ms) y photos: para la métrica de la ficha (tiempo de la foto a la carta y correcciones por carta) */
export function draftFromText(text,{menuDate='',startedAt=null,photos=0}={}){
  const p=parseMenuText(text);let n=0;
  const sections=p.sections.map(s=>({id:slug(s.title)||'carta',title:s.title,items:s.items.map(it=>({
    id:`borrador-${++n}`,name:it.name,description:it.description,priceMinor:it.priceMinor,prices:it.prices,flags:it.flags,
    allergens:[],allergensStatus:'sin-confirmar',priceConfirmed:false,removed:false}))}));
  return {quality:p.quality,message:p.message,menuDate:/^\d{4}-\d{2}(-\d{2})?$/.test(menuDate)?menuDate:'',sections,visibility:'draft',
    startedAt:Number.isFinite(startedAt)?startedAt:null,photos:Math.max(0,Math.trunc(Number(photos)||0)),corrections:0};
}

/* cambios de la persona revisora: nunca mutan el borrador.
   Cuenta como CORRECCIÓN cambiar lo que se leyó (nombre, descripción, precio), quitar o recuperar un plato y marcarlo
   «del día». Confirmar precio o alérgenos no es corregir: es la revisión obligatoria. */
export function review(draft,itemId,change){
  let fixed=false;
  const next={...draft,sections:draft.sections.map(s=>({...s,items:s.items.map(it=>{
    if(it.id!==itemId)return it;const x={...it};
    if(typeof change.name==='string')x.name=change.name.trim().slice(0,80);
    if(typeof change.description==='string')x.description=change.description.trim().slice(0,240);
    if(change.priceMinor!==undefined){const v=Number(change.priceMinor);x.priceMinor=Number.isInteger(v)&&v>0?v:null;x.priceConfirmed=x.priceMinor!==null}
    if(change.confirmPrice===true&&x.priceMinor!==null)x.priceConfirmed=true;
    if(Array.isArray(change.allergens)){x.allergens=[...new Set(change.allergens.map(String))].filter(k=>ALLERGEN_LABEL.has(k));x.allergensStatus='confirmado'}
    if(change.keepAllergensUnconfirmed===true){x.allergens=[];x.allergensStatus='sin-confirmar-visible'}
    if(change.removed!==undefined)x.removed=change.removed===true;
    if(change.daily===true){x.flags=[...new Set([...x.flags.filter(f=>f!=='precio-ilegible'),'plato-del-dia'])];x.priceMinor=null;x.priceConfirmed=true}
    fixed=x.name!==it.name||x.description!==it.description||x.priceMinor!==it.priceMinor||x.removed!==it.removed||
      (change.daily===true&&!it.flags.includes('plato-del-dia'));
    return x;})}))};
  return fixed?{...next,corrections:(Number(draft.corrections)||0)+1}:next;
}

/* métrica de la ficha M04: platos que entran, correcciones y segundos desde que se empezó a leer */
export function metrics(draft,now=Date.now()){
  const dishes=draft.sections.reduce((a,s)=>a+s.items.filter(it=>!it.removed).length,0);
  const seconds=Number.isFinite(draft.startedAt)&&now>=draft.startedAt?Math.round((now-draft.startedAt)/1000):null;
  return {dishes,corrections:Number(draft.corrections)||0,seconds,photos:Number(draft.photos)||0,menuDate:draft.menuDate||''};
}

/* ¿se puede publicar? Lista de lo que falta, plato a plato. Sin fecha de la carta no se publica (precios viejos). */
export function blockers(draft){
  const out=[];
  if(draft.quality!=='ok')out.push({code:'foto',message:draft.message||'La lectura no es fiable.'});
  if(!draft.menuDate)out.push({code:'fecha',message:'¿De cuándo es esta carta? Confirma la fecha para no publicar precios viejos.'});
  /* repetidos según lo que queda ahora (quitar o renombrar el duplicado lo resuelve) */
  const count=new Map();
  for(const s of draft.sections)for(const it of s.items)if(!it.removed){const k=slug(it.name);if(k)count.set(k,(count.get(k)||0)+1)}
  for(const s of draft.sections)for(const it of s.items){
    if(it.removed)continue;
    if(!it.name)out.push({code:'nombre',itemId:it.id,message:'Plato sin nombre.'});
    if(it.flags.includes('revisar-texto')&&/\d/.test(it.name))out.push({code:'texto',itemId:it.id,message:`${it.name}: el nombre parece llevar restos del precio; corrígelo.`});
    if(!it.priceConfirmed&&!it.flags.includes('plato-del-dia'))out.push({code:'precio',itemId:it.id,message:`${it.name||'Plato'}: confirma el precio.`});
    if(it.allergensStatus==='sin-confirmar')out.push({code:'alergenos',itemId:it.id,message:`${it.name||'Plato'}: confirma los alérgenos o déjalos marcados «sin confirmar».`});
    if((count.get(slug(it.name))||0)>1)out.push({code:'repetido',itemId:it.id,message:`${it.name}: aparece más de una vez; quita el que sobra o cámbiale el nombre.`});
  }
  return out;
}

/* paso a FS02: platos en estado 'draft' (invisibles). Publicar es otro paso, explícito y con `blockers` vacío. */
export function toCatalog(draft){
  const items=[],dishes=[],categories=[];
  draft.sections.forEach((s,i)=>{
    const live=s.items.filter(it=>!it.removed);if(!live.length)return;
    categories.push({id:s.id,labels:{es:s.title},order:i,archived:false});
    for(const it of live){
      const dishId=`${s.id}-${slug(it.name)||it.id}`.slice(0,80);
      dishes.push({id:dishId,name:it.name,description:it.description,category:s.id,
        price:it.priceMinor===null?'':(it.priceMinor/100).toFixed(2).replace('.',',')+' €',
        allergens:it.allergens,allergensStatus:it.allergensStatus,daily:it.flags.includes('plato-del-dia')});
      items.push({dishId,categoryId:s.id,state:'draft',featured:false});
    }
  });
  return {catalog:{revision:1,categories,items},dishes,menuDate:draft.menuDate};
}

/* «Añadir a la carta» del Studio: solo con `blockers` vacío. Los platos entran OCULTOS en la web
   (`enabled:false`) y en estado 'draft' del catálogo FS02; hacerlos visibles es un paso aparte del dueño.
   No toca los platos que ya había. Guarda el catálogo con su revisión (si otra sesión guardó antes: conflicto). */
export const priceText=minor=>minor===null||minor===undefined?'':(minor/100).toFixed(2).replace('.',',')+' €';
export function allergenText(it){
  if(it.allergensStatus!=='confirmado')return 'Alérgenos sin confirmar: pregunta al equipo';
  return it.allergens.length?it.allergens.map(k=>ALLERGEN_LABEL.get(k)).join(', '):'Sin alérgenos declarados';
}
export function toStudio(draft,{dishes=[],catalog=null}={}){
  const pending=blockers(draft);if(pending.length)return {ok:false,blockers:pending};
  const base=normalizeAdmin(catalog);let admin=base;
  const taken=new Set((dishes||[]).map(d=>d&&d.id).filter(Boolean));const added=[];
  for(const s of draft.sections){
    const live=s.items.filter(it=>!it.removed);if(!live.length)continue;
    const c=upsertCategory(admin,{id:s.id,labels:{es:s.title}});if(!c.ok)continue;admin=c.value;
    for(const it of live){
      let id=`m04-${c.id}-${slug(it.name)}`.slice(0,80),k=2;while(taken.has(id))id=`m04-${c.id}-${slug(it.name)}-${k++}`.slice(0,80);taken.add(id);
      const daily=it.flags.includes('plato-del-dia');
      added.push({id,name:it.name,short:it.description,meta:s.title,price:daily?'Según mercado':priceText(it.priceMinor),
        allergens:allergenText(it),allergenKeys:it.allergensStatus==='confirmado'?[...it.allergens]:[],allergensStatus:it.allergensStatus,
        enabled:false,source:{module:'M04',menuDate:draft.menuDate}});
      const r=setItem(admin,id,{categoryId:c.id,state:'draft',featured:false});if(r.ok)admin=r.value;
    }
  }
  const saved=commit(base,admin,base.revision);
  return {ok:true,dishes:[...(dishes||[]),...added],catalog:saved.value,added:added.length};
}
