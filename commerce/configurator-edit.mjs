/* M13 · editor de plantillas (23/12) — modelo puro (sin DOM) del formulario del Studio.
   Piedra: el contrato de `commerce/configurator.mjs` (normalizeTemplate). Esculpido para que un local edite su plato
   para montar sin ayuda técnica: textos y euros en vez de JSON, errores en español que dicen dónde y qué falta.

   Reglas:
   · Los ids de pasos y opciones salen del texto la PRIMERA vez y ya no cambian, aunque se renombre la opción: las
     líneas de la bolsa y de los pedidos los guardan.
   · Guardar una plantilla que cambia sube su revisión; la bolsa rehace las líneas con la vigente (revalidate).
   · Un alérgeno sin confirmar no impide guardar: el cliente ve «pendiente de confirmar por el local», nunca «sin alérgenos».
   Se guarda en `modules.configurator` = {enabled, templates:[…]}. Nada se publica desde aquí. */
import {normalizeTemplate,ALLERGENS,ALLERGEN_LABELS} from './configurator.mjs';

export const KEY='modules.configurator';
const txt=v=>String(v??'').trim();
const slug=s=>txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const clone=v=>JSON.parse(JSON.stringify(v??null));

/* «9,50», «9.5», «9,50 €», «» → céntimos (0 vale: opción sin suplemento); raro o negativo → null */
export function eurosToMinor(v){
  const s=txt(v).replace(/€|eur(os)?/gi,'').replace(/^\+/,'').trim();
  if(!s)return 0;
  const m=s.match(/^(\d{1,4})(?:[.,](\d{1,2}))?$/);
  return m?Number(m[1])*100+Number((m[2]||'0').padEnd(2,'0')):null;
}
export const minorToEuros=m=>Number.isInteger(m)?(m/100).toFixed(2).replace('.',','):'';
export const euros=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});

/* id nuevo a partir de un texto, sin chocar con los que ya hay */
export function uid(base,taken,fallback='opcion'){
  const s=slug(base)||fallback;let id=s,i=2;
  while(taken.has(id))id=`${s}-${i++}`;
  taken.add(id);return id;
}

export function blankTemplate(takenIds=[]){
  const id=uid('Plato para montar',new Set(takenIds),'plato');
  return {id,revision:1,name:'Plato para montar',baseMinor:0,
    steps:[{id:'',label:'Base',min:1,max:1,options:[{id:'',label:'',deltaMinor:0,allergens:[],confirmed:false}]}],suggestion:null};
}
export const blankOption=()=>({id:'',label:'',deltaMinor:0,allergens:[],confirmed:false});
export const blankStep=()=>({id:'',label:'',min:1,max:1,options:[blankOption()]});

/* pone id a los pasos y opciones nuevos (sin id) desde su texto; los que ya tienen id se quedan como están */
export function withIds(t){
  const d=clone(t);
  const steps=new Set((d.steps||[]).map(s=>s.id).filter(Boolean));
  const opts=new Set([...(d.steps||[]).flatMap(s=>(s.options||[]).map(o=>o.id)),d.suggestion?.id].filter(Boolean));
  for(const s of d.steps||[]){
    if(!s.id)s.id=uid(s.label,steps,'paso');
    for(const o of s.options||[])if(!o.id)o.id=uid(o.label,opts,'opcion');
  }
  if(d.suggestion&&!d.suggestion.id)d.suggestion.id=uid(d.suggestion.label,opts,'sugerencia');
  return d;
}

/* lo que impide guardar, en palabras del local */
export function editErrors(t){
  const e=[];const say=(where,text)=>e.push({where,text});
  if(!txt(t?.name))say('name','Ponle nombre al plato.');
  if(!Number.isInteger(t?.baseMinor)||t.baseMinor<0)say('base','El precio base no se entiende. Escribe por ejemplo 9,00.');
  const steps=Array.isArray(t?.steps)?t.steps:[];
  if(!steps.length)say('steps','Añade al menos un paso (por ejemplo «Base»).');
  const labels=new Map();
  steps.forEach((s,i)=>{
    const sn=txt(s.label)||`Paso ${i+1}`;
    if(!txt(s.label))say(`step:${i}`,`El paso ${i+1} no tiene nombre.`);
    const os=Array.isArray(s.options)?s.options:[];
    if(!os.length)say(`step:${i}`,`«${sn}» no tiene opciones.`);
    os.forEach((o,j)=>{
      if(!txt(o.label))say(`opt:${i}:${j}`,`En «${sn}», la opción ${j+1} no tiene nombre.`);
      if(!Number.isInteger(o.deltaMinor)||o.deltaMinor<0)say(`opt:${i}:${j}`,`En «${sn}», el suplemento de «${txt(o.label)||j+1}» no se entiende.`);
      const k=slug(o.label);if(k){if(labels.has(k))say(`opt:${i}:${j}`,`«${txt(o.label)}» está repetida: cada opción, una sola vez.`);labels.set(k,1)}
    });
    const min=s.min|0,max=s.max|0,free=os.filter(o=>!o.soldOut).length;
    if(max<1)say(`step:${i}`,`En «${sn}», el máximo debe ser 1 o más.`);
    if(min>max)say(`step:${i}`,`En «${sn}», el mínimo (${min}) es mayor que el máximo (${max}).`);
    if(os.length&&max>os.length)say(`step:${i}`,`En «${sn}», el máximo (${max}) es mayor que las opciones que hay (${os.length}).`);
    if(os.length&&min>free)say(`step:${i}`,`En «${sn}» hay que elegir ${min} y ${free===1?'solo queda 1':'solo quedan '+free} sin agotar: nadie podría pedirlo.`);
  });
  if(t?.suggestion){
    if(!txt(t.suggestion.label))say('suggestion','La sugerencia no tiene nombre (o quítala).');
    if(!Number.isInteger(t.suggestion.deltaMinor)||t.suggestion.deltaMinor<0)say('suggestion','El precio de la sugerencia no se entiende.');
  }
  return e;
}

/* lo que se puede guardar pero el cliente verá como aviso */
export function editWarnings(t){
  const opts=[...(t?.steps||[]).flatMap(s=>s.options||[]),...(t?.suggestion?[t.suggestion]:[])];
  const pending=opts.filter(o=>txt(o.label)&&!o.confirmed).map(o=>txt(o.label));
  return pending.length?[`Alérgenos sin confirmar en: ${pending.join(', ')}. El cliente verá «pendiente de confirmar por el local».`]:[];
}

/* el precio más bajo posible (base + lo más barato de cada paso obligatorio), para «desde …» */
export function fromMinor(t){
  return (t?.steps||[]).reduce((sum,s)=>{
    const ds=(s.options||[]).filter(o=>!o.soldOut).map(o=>o.deltaMinor|0).sort((a,b)=>a-b);
    return sum+ds.slice(0,Math.max(0,s.min|0)).reduce((a,b)=>a+b,0);
  },t?.baseMinor|0);
}
/* alérgenos que PUEDEN salir según lo que se elija */
export function possibleAllergens(t){
  const all=new Set((t?.steps||[]).flatMap(s=>(s.options||[]).flatMap(o=>o.allergens||[])));
  return ALLERGENS.filter(a=>all.has(a)).map(a=>ALLERGEN_LABELS[a]);
}

/* lo que solo es imagen no cambia la revisión: así no se rehacen las bolsas ni las claves por una foto */
const sinFotos=t=>{const d=clone(t);delete d.manos;for(const o of [...d.steps.flatMap(s=>s.options),...(d.suggestion?[d.suggestion]:[])])delete o.pic;return JSON.stringify({...d,revision:0})};
/* guardar una plantilla en la lista: valida, pone ids, normaliza y sube la revisión si cambia */
export function commit(list,draft){
  const errors=editErrors(draft);
  if(errors.length)return {ok:false,errors};
  const t=normalizeTemplate(withIds(draft));
  if(!t)return {ok:false,errors:[{where:'all',text:'La plantilla no se puede guardar así.'}]};
  const prev=(Array.isArray(list)?list:[]).map(normalizeTemplate).filter(Boolean);
  const old=prev.find(x=>x.id===t.id);
  if(old){const same=sinFotos(old)===sinFotos(t);t.revision=same?old.revision:Math.max(t.revision,old.revision+1)}
  const out=old?prev.map(x=>x.id===t.id?t:x):[...prev,t];
  return {ok:true,template:t,templates:out,changed:!old||t.revision!==old.revision||JSON.stringify(old)!==JSON.stringify(t)};
}
export function removeTemplate(list,id){return (Array.isArray(list)?list:[]).filter(t=>t?.id!==id)}
