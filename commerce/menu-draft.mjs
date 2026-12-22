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
const isHeading=l=>l.length<=40&&!/\d/.test(l)&&(l===l.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]/.test(l)||/:$/.test(l));

/* una línea de plato: nombre, descripción opcional tras « - » o «: », y precio(s) */
function parseItem(line){
  const prices=[...line.matchAll(PRICE)].map(m=>toMinor(m[1]||m[2]||m[3])).filter(v=>v!==null);
  let rest=line.replace(PRICE,' ').replace(/\s{2,}/g,' ').trim().replace(/[-–—:,.]+$/,'').trim();
  if(!prices.length&&MARKET_TAIL.test(rest)&&rest.replace(MARKET_TAIL,'').trim())rest=rest.replace(MARKET_TAIL,'').trim();
  let name=rest,description='';
  const cut=rest.match(/^(.{2,60}?)\s+[-–—:]\s+(.+)$/);if(cut){name=cut[1].trim();description=cut[2].trim()}
  const flags=[];
  if(!prices.length)flags.push(DAILY.test(line)?'plato-del-dia':'precio-ilegible');
  if(prices.length>1)flags.push('varios-precios');
  if(/\d/.test(name)&&!prices.length)flags.push('revisar-texto');
  return {name:name.slice(0,80),description:description.slice(0,240),priceMinor:prices.length===1?prices[0]:prices.length>1?prices[prices.length-1]:null,
    prices,flags};
}

export function parseMenuText(text){
  const lines=String(text||'').split(/\r?\n/).map(clean).filter(l=>l&&!NOISE.test(l));
  const sections=[];let cur=null;
  const section=title=>{cur={title,items:[]};sections.push(cur)};
  for(let i=0;i<lines.length;i++){
    const l=lines[i];
    if(isHeading(l)){section(l.replace(/:$/,'').trim());continue}
    if(!cur)section('Carta');
    /* descripción en la línea siguiente, sin precio y en minúscula: se une al plato anterior */
    const prev=cur.items[cur.items.length-1];
    if(prev&&!prev.description&&!PRICE.test(l)&&/^[a-záéíóúñ(]/.test(l)){PRICE.lastIndex=0;prev.description=l.slice(0,240);continue}
    PRICE.lastIndex=0;
    cur.items.push(parseItem(l));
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
