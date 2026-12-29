/* M13 · Configurador plantilla («monta tu plato») — modelo puro (sin DOM). Importes en céntimos enteros.
   Piedra: FS05 (commerce/combo.mjs), esculpida de «elegir platos de la carta» a «elegir ingredientes con precio
   y alérgenos». Misma regla que FS05: el precio del navegador no es autoridad; se recalcula siempre aquí.

   Plantilla (`modules.configurator.templates[]`):
     {id, revision, name, baseMinor,
      steps:[{id,label,min,max,options:[{id,label,deltaMinor,allergens:[...],confirmed,soldOut,excludes:[ids]}]}],
      suggestion:{id,label,deltaMinor,allergens,confirmed}|null}
   Línea de bolsa (contrato versionado):
     {type:'config', v:1, key, templateId, revision, qty, picks:[{stepId,optionId}], suggestion:boolean}

   Alérgenos: los 14 del Reglamento (UE) 1169/2011. Se calculan SIEMPRE desde las opciones elegidas.
   Si alguna opción elegida no está confirmada por el local, el conjunto sale «pendiente», nunca «sin alérgenos». */

export const CONFIG_VERSION=1;
/* la lista única de los 14 vive en commerce/allergens.mjs (compartida con M04); aquí se reexporta con los nombres de siempre */
import {ALLERGEN_KEYS,ALLERGEN_LABELS} from './allergens.mjs';
export const ALLERGENS=ALLERGEN_KEYS;
export {ALLERGEN_LABELS};

const txt=v=>String(v??'').trim();
const int=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?Math.round(n):d};
const slug=s=>txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const allergensOf=v=>[...new Set((Array.isArray(v)?v:[]).map(slug).filter(a=>ALLERGENS.includes(a)))].sort((a,b)=>ALLERGENS.indexOf(a)-ALLERGENS.indexOf(b));

function normalizeOption(o){
  const id=slug(o?.id);if(!id)return null;
  return {id,label:txt(o.label)||id,deltaMinor:Math.max(0,int(o.deltaMinor)),allergens:allergensOf(o.allergens),
    confirmed:o.confirmed===true,soldOut:o.soldOut===true,excludes:[...new Set((Array.isArray(o.excludes)?o.excludes:[]).map(slug).filter(Boolean))],
    /* foto elegida a mano para «Monta tu bol» (28/12): solo si la hay. No toca precio, alérgenos ni clave */
    ...(slug(o.pic)?{pic:slug(o.pic)}:{})};
}

export function normalizeTemplate(raw){
  if(!raw||typeof raw!=='object')return null;
  const id=slug(raw.id);if(!id)return null;
  const stepIds=new Set(),optionIds=new Set();
  const steps=(Array.isArray(raw.steps)?raw.steps:[]).map(s=>{
    const sid=slug(s?.id);if(!sid||stepIds.has(sid))return null;stepIds.add(sid);
    const options=(Array.isArray(s.options)?s.options:[]).map(normalizeOption)
      .filter(o=>o&&!optionIds.has(o.id)&&optionIds.add(o.id));
    if(!options.length)return null;
    const min=Math.max(0,int(s.min,1)),max=Math.min(options.length,Math.max(1,min,int(s.max,1)));
    return {id:sid,label:txt(s.label)||sid,min:Math.min(min,max),max,options};
  }).filter(Boolean);
  if(!steps.length)return null;
  /* una incompatibilidad declarada en un sentido vale en los dos */
  const all=steps.flatMap(s=>s.options),byId=new Map(all.map(o=>[o.id,o]));
  for(const o of all){o.excludes=o.excludes.filter(x=>byId.has(x)&&x!==o.id);for(const x of o.excludes){const other=byId.get(x);if(!other.excludes.includes(o.id))other.excludes.push(o.id)}}
  const sug=raw.suggestion&&normalizeOption(raw.suggestion);
  return {id,revision:Math.max(1,int(raw.revision,1)),name:txt(raw.name)||id,baseMinor:Math.max(0,int(raw.baseMinor)),steps,
    suggestion:sug&&!optionIds.has(sug.id)?sug:null,
    /* se monta con las manos («Monta tu bol», 28/12). Es solo la forma de elegir */
    ...(raw.manos===true?{manos:true}:{})};
}

/* plantillas publicadas del local: `modules.configurator` = {enabled, templates:[…]}; apagado o vacío → ninguna */
export function templatesFrom(config){
  const c=config?.modules?.configurator;
  if(!c||typeof c!=='object'||c.enabled===false)return [];
  const seen=new Set();
  return (Array.isArray(c.templates)?c.templates:[]).map(normalizeTemplate).filter(t=>t&&!seen.has(t.id)&&seen.add(t.id));
}

/* una línea de la bolsa contra la plantilla VIGENTE (como FS05 con los menús): si la elección sigue valiendo, se rehace
   con la revisión y la clave de hoy; si no, no vale. El precio siempre sale de aquí, nunca de la línea. */
export function revalidate(t,line){
  if(!t||!line||line.type!=='config')return {ok:false,reason:'type'};
  if(int(line.v,1)>CONFIG_VERSION)return {ok:false,reason:'version'};
  if(line.templateId!==t.id)return {ok:false,reason:'stale'};
  return validateLine(t,{...line,revision:t.revision});
}

const find=(t,stepId,optionId)=>t.steps.find(s=>s.id===stepId)?.options.find(o=>o.id===optionId)||null;

/* elecciones en el orden de la plantilla, sin repetir: base de la clave y de la línea */
export function orderPicks(t,picks){
  const pos=new Map(t.steps.map((s,i)=>[s.id,i])),seen=new Set();
  return (Array.isArray(picks)?picks:[]).map(p=>({stepId:slug(p?.stepId),optionId:slug(p?.optionId)}))
    .filter(p=>pos.has(p.stepId)&&p.optionId&&!seen.has(p.stepId+'/'+p.optionId)&&seen.add(p.stepId+'/'+p.optionId))
    .sort((a,b)=>pos.get(a.stepId)-pos.get(b.stepId)||t.steps[pos.get(a.stepId)].options.findIndex(o=>o.id===a.optionId)-t.steps[pos.get(b.stepId)].options.findIndex(o=>o.id===b.optionId));
}

export function selectionErrors(t,picks){
  const list=orderPicks(t,picks),errors=[];
  const chosen=list.map(p=>find(t,p.stepId,p.optionId)).filter(Boolean);
  for(const p of list){
    const o=find(t,p.stepId,p.optionId);
    if(!o){errors.push({stepId:p.stepId,code:'unknown',optionId:p.optionId});continue}
    if(o.soldOut)errors.push({stepId:p.stepId,code:'sold-out',optionId:o.id});
    for(const other of chosen)if(other!==o&&o.excludes.includes(other.id)&&o.id<other.id)errors.push({stepId:p.stepId,code:'incompatible',optionId:o.id,with:other.id});
  }
  for(const s of t.steps){
    const n=list.filter(p=>p.stepId===s.id&&find(t,s.id,p.optionId)).length;
    if(n<s.min)errors.push({stepId:s.id,code:'min',need:s.min-n});
    if(n>s.max)errors.push({stepId:s.id,code:'max',over:n-s.max});
  }
  return errors;
}

/* qué se puede ofrecer ahora en un paso: ni agotado ni incompatible con lo ya elegido */
export function available(t,picks,stepId){
  const chosen=orderPicks(t,picks).map(p=>find(t,p.stepId,p.optionId)).filter(Boolean);
  const s=t.steps.find(x=>x.id===stepId);if(!s)return [];
  return s.options.filter(o=>!o.soldOut&&!chosen.some(c=>c!==o&&c.excludes.includes(o.id)));
}

/* alérgenos del conjunto: unión de las opciones elegidas (y de la sugerencia si se acepta) */
export function allergens(t,picks,withSuggestion=false){
  const opts=orderPicks(t,picks).map(p=>find(t,p.stepId,p.optionId)).filter(Boolean);
  if(withSuggestion&&t.suggestion)opts.push(t.suggestion);
  const list=allergensOf(opts.flatMap(o=>o.allergens));
  const pending=opts.filter(o=>!o.confirmed).map(o=>o.label);
  return {list,labels:list.map(a=>ALLERGEN_LABELS[a]),status:pending.length?'pending':'confirmed',pending};
}

/* la única función de cálculo: la usan la página y el servidor */
export function quote(t,picks,qty=1,withSuggestion=false){
  const q=Math.max(1,int(qty,1)),errors=selectionErrors(t,picks);
  const al=allergens(t,picks,withSuggestion);
  if(errors.length)return {ok:false,unitMinor:null,totalMinor:null,errors,allergens:al};
  let u=orderPicks(t,picks).reduce((s,p)=>s+find(t,p.stepId,p.optionId).deltaMinor,t.baseMinor);
  if(withSuggestion&&t.suggestion&&!t.suggestion.soldOut)u+=t.suggestion.deltaMinor;
  return {ok:true,unitMinor:u,totalMinor:u*q,errors:[],allergens:al};
}

export function configKey(t,picks,withSuggestion=false){
  return `config:${t.id}@${t.revision}|${orderPicks(t,picks).map(p=>p.stepId+'='+p.optionId).join('|')}${withSuggestion&&t.suggestion?'|+'+t.suggestion.id:''}`;
}

export function configLine(t,picks,qty=1,withSuggestion=false){
  const ps=orderPicks(t,picks),sug=!!(withSuggestion&&t.suggestion&&!t.suggestion.soldOut);
  return {type:'config',v:CONFIG_VERSION,key:configKey(t,ps,sug),templateId:t.id,revision:t.revision,qty:Math.max(1,int(qty,1)),picks:ps,suggestion:sug};
}

/* lo que lee cocina: una línea por paso, sin ambigüedad, con los alérgenos del conjunto */
export function kitchenText(t,line){
  const picks=orderPicks(t,line?.picks);
  const rows=t.steps.map(s=>{const os=picks.filter(p=>p.stepId===s.id).map(p=>find(t,s.id,p.optionId)?.label).filter(Boolean);
    return os.length?`${s.label}: ${os.join(', ')}`:s.min?`${s.label}: (falta)`:`${s.label}: sin`});
  if(line?.suggestion&&t.suggestion)rows.push(`Acompañamiento: ${t.suggestion.label}`);
  const al=allergens(t,picks,!!line?.suggestion);
  rows.push(`Alérgenos: ${al.labels.length?al.labels.join(', '):'ninguno declarado'}${al.status==='pending'?' · PENDIENTE de confirmar por el local':''}`);
  return `${Math.max(1,int(line?.qty,1))} × ${t.name}\n${rows.join('\n')}`;
}

/* el servidor recibe una línea del navegador: la revalida contra la plantilla vigente; nunca confía en su precio */
export function validateLine(t,line){
  if(!t||!line||line.type!=='config')return {ok:false,reason:'type'};
  if(int(line.v,1)>CONFIG_VERSION)return {ok:false,reason:'version'};
  if(line.templateId!==t.id||int(line.revision,0)!==t.revision)return {ok:false,reason:'stale'};
  const q=quote(t,line.picks,line.qty,line.suggestion===true);
  return q.ok?{ok:true,unitMinor:q.unitMinor,totalMinor:q.totalMinor,allergens:q.allergens,line:configLine(t,line.picks,line.qty,line.suggestion===true)}
    :{ok:false,reason:'selection',errors:q.errors};
}
