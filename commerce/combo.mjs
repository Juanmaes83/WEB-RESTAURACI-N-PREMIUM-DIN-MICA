/* FS05 · Menú combinado — modelo puro (sin DOM). Importes en céntimos enteros.

   Oferta (`modules.composer.combo.offers[]`):
     {id, revision, name, period:{from,until}, baseMinor,
      groups:[{id,label,min,max,options:[{itemId,deltaMinor,variant?}]}]}
   Línea de bolsa (contrato versionado):
     {type:'combo', v:1, key, offerId, revision, qty, choices:[{groupId,itemId,variant?,extras?}]}
   Los importes del navegador no son autoridad: el precio se recalcula siempre desde la oferta
   vigente y la carta. La ficha y el constructor usan la misma función: `quote`. */

export const COMBO_VERSION=1;
const txt=v=>String(v??'').trim();
const int=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?Math.round(n):d};
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const slug=s=>txt(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export function normalizeOffer(raw){
  if(!raw||typeof raw!=='object')return null;
  const id=slug(raw.id);if(!id)return null;
  const seen=new Set();
  const groups=(Array.isArray(raw.groups)?raw.groups:[]).map(g=>{
    const gid=slug(g?.id);if(!gid||seen.has(gid))return null;seen.add(gid);
    const opts=[];const ids=new Set();
    (Array.isArray(g.options)?g.options:[]).forEach(o=>{
      const itemId=txt(o?.itemId);const variant=txt(o?.variant);const k=itemId+'@'+variant;
      if(!itemId||ids.has(k))return;ids.add(k);
      opts.push({itemId,deltaMinor:Math.max(0,int(o.deltaMinor)),...(variant?{variant}:{})});
    });
    if(!opts.length)return null;
    const min=Math.max(0,int(g.min,1)),max=Math.max(1,min,int(g.max,1));
    return {id:gid,label:txt(g.label)||gid,min,max,options:opts};
  }).filter(Boolean);
  if(!groups.length)return null;
  const from=ISO.test(txt(raw.period?.from))?txt(raw.period.from):'',until=ISO.test(txt(raw.period?.until))?txt(raw.period.until):'';
  return {id,revision:Math.max(1,int(raw.revision,1)),name:txt(raw.name)||id,
    period:{from,until},baseMinor:Math.max(0,int(raw.baseMinor)),groups};
}

/* vigente un día (AAAA-MM-DD del huso del local) */
export const offerActive=(o,day)=>!!o&&(!o.period.from||day>=o.period.from)&&(!o.period.until||day<=o.period.until);

const optionOf=(g,c)=>g.options.find(o=>o.itemId===c.itemId&&(!o.variant||o.variant===txt(c.variant)));

/* elecciones ordenadas por grupo (orden de la oferta) y por plato: base de la clave */
export function orderChoices(offer,choices){
  const pos=new Map(offer.groups.map((g,i)=>[g.id,i]));
  return (Array.isArray(choices)?choices:[]).filter(c=>c&&pos.has(c.groupId)&&txt(c.itemId)).map(c=>({
    groupId:c.groupId,itemId:txt(c.itemId),...(txt(c.variant)?{variant:txt(c.variant)}:{}),
    ...(Array.isArray(c.extras)&&c.extras.length?{extras:[...new Set(c.extras.map(txt).filter(Boolean))].sort()}:{})
  })).sort((a,b)=>pos.get(a.groupId)-pos.get(b.groupId)||a.itemId.localeCompare(b.itemId)||(a.variant||'').localeCompare(b.variant||''));
}

export function selectionErrors(offer,choices){
  const list=orderChoices(offer,choices),errors=[];
  for(const g of offer.groups){
    const mine=list.filter(c=>c.groupId===g.id);
    mine.forEach(c=>{if(!optionOf(g,c))errors.push({groupId:g.id,code:'not-eligible',itemId:c.itemId})});
    const valid=mine.filter(c=>optionOf(g,c)).length;
    if(valid<g.min)errors.push({groupId:g.id,code:'min',need:g.min-valid});
    if(valid>g.max)errors.push({groupId:g.id,code:'max',over:valid-g.max});
  }
  return errors;
}

/* precio de una unidad del menú: base + suplementos. null si la elección no es válida */
export function unitMinor(offer,choices){
  if(selectionErrors(offer,choices).length)return null;
  return orderChoices(offer,choices).reduce((s,c)=>s+optionOf(offer.groups.find(g=>g.id===c.groupId),c).deltaMinor,offer.baseMinor);
}

/* precio por separado con la misma variante y extras; null si falta algún precio comparable */
export function separateMinor(offer,choices,priceOf){
  let sum=0;
  for(const c of orderChoices(offer,choices)){const p=priceOf(c.itemId,c.variant||'',c.extras||[]);if(!Number.isInteger(p)||p<0)return null;sum+=p}
  return sum;
}

/* la única función de cálculo: la usan la ficha y el constructor */
export function quote(offer,choices,qty,priceOf){
  const q=Math.max(1,int(qty,1)),u=unitMinor(offer,choices);
  if(u===null)return {ok:false,unitMinor:null,totalMinor:null,savingMinor:null,savingTotalMinor:null,errors:selectionErrors(offer,choices)};
  const sep=priceOf?separateMinor(offer,choices,priceOf):null;
  const saving=sep!==null&&sep-u>0?sep-u:null;
  return {ok:true,unitMinor:u,totalMinor:u*q,separateMinor:sep,savingMinor:saving,savingTotalMinor:saving===null?null:saving*q,errors:[]};
}

export function comboKey(offer,choices){
  const parts=orderChoices(offer,choices).map(c=>`${c.groupId}=${c.itemId}${c.variant?'@'+c.variant:''}${c.extras?'+'+c.extras.join('+'):''}`);
  return `combo:${offer.id}@${offer.revision}|${parts.join('|')}`;
}

export function comboLine(offer,choices,qty=1){
  const ch=orderChoices(offer,choices);
  return {type:'combo',v:COMBO_VERSION,key:comboKey(offer,ch),offerId:offer.id,revision:offer.revision,qty:Math.max(1,int(qty,1)),choices:ch};
}

/* adaptador versionado: líneas antiguas (sin type) son platos; combos sin versión → v1;
   tipos desconocidos se conservan marcados, nunca se descartan en silencio */
export function adaptLine(l){
  if(!l||typeof l!=='object')return null;
  if(!l.type)return {...l,type:'dish'};
  if(l.type==='combo'){
    const v=int(l.v,1);
    if(v>COMBO_VERSION)return {...l,unsupported:true};
    return {...l,v:COMBO_VERSION,qty:Math.max(1,int(l.qty,1)),choices:Array.isArray(l.choices)?l.choices:[]};
  }
  return {...l,unsupported:true};
}

/* componentes para descontar existencias: cada unidad repetida cuenta */
export function components(line){
  const out=new Map();
  (line?.choices||[]).forEach(c=>{out.set(c.itemId,(out.get(c.itemId)||0)+Math.max(1,int(line.qty,1)))});
  return [...out].map(([dishId,qty])=>({dishId,qty}));
}

/* ¿entra entero? Si un componente se agota, no entra medio menú: se proponen sustitutos
   del mismo grupo y el cliente tiene que aceptarlos. left(itemId) → unidades o null (sin límite) */
export function availability(offer,choices,qty,left){
  const need=new Map(components({choices:orderChoices(offer,choices),qty}).map(x=>[x.dishId,x.qty]));
  const out=[];
  for(const c of orderChoices(offer,choices)){
    const l=left(c.itemId);
    if(l!==null&&l<need.get(c.itemId)){
      const g=offer.groups.find(x=>x.id===c.groupId);
      const alternatives=g.options.filter(o=>o.itemId!==c.itemId&&(left(o.itemId)===null||left(o.itemId)>=qty)).map(o=>o.itemId);
      out.push({groupId:c.groupId,itemId:c.itemId,alternatives});
    }
  }
  return {ok:!out.length,out};
}

export function substitute(offer,choices,groupId,fromItem,toItem){
  const g=offer.groups.find(x=>x.id===groupId);
  if(!g||!g.options.some(o=>o.itemId===toItem))return orderChoices(offer,choices);
  return orderChoices(offer,(choices||[]).map(c=>c.groupId===groupId&&c.itemId===fromItem?{groupId,itemId:toItem}:c));
}
