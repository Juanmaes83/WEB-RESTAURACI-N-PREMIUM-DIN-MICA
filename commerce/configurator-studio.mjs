/* M13 · editor de plantillas «plato para montar» en el Studio (panel Pedido) — 23/12, DORMIDO.
   Entra en el Studio NORMAL (class4-runtime-guard.js, como M04), sin depender de ?tienda=ensayo: al abrir el Studio se
   pregunta al servidor («configurador-status»: CONFIGURADOR_TEST=1 y nunca en Producción) y solo entonces se descarga.
   Con ?tienda=ensayo lo monta la tienda de ensayo, con la misma pregunta fuera de localhost. Formulario en español, sin JSON: nombre, precio base, pasos con
   «elige de … a …», opciones con suplemento, los 14 alérgenos, «confirmado por el local», «agotado» y «no combina con»,
   y una sugerencia final opcional. Guarda `modules.configurator` en el borrador del Studio; no publica nada.
   Todo el cálculo y las reglas salen de commerce/configurator-edit.mjs. */
import * as E from './configurator-edit.mjs';
import {ALLERGENS,ALLERGEN_LABELS,normalizeTemplate} from './configurator.mjs';
import {PASTA_DEMO,BOL_DEMO} from '../configurador-demo.mjs';
import * as BOL from './bol-studio.mjs';

const W=globalThis,D=globalThis.document;
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const write=v=>W.RestaurantStudioConfig.patch({[E.KEY]:v},{immediate:true});
const NIL='00000000-0000-4000-8000-000000000000';
function h(tag,attrs={},...kids){
  const n=D.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else if(k==='value')n.value=v;else if(k==='checked')n.checked=!!v;else n.setAttribute(k,v===true?'':v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}

/* la llave del servidor: en localhost basta ?tienda=ensayo (pruebas); fuera, CONFIGURADOR_TEST y nunca Producción */
export async function enabled({loc=W.location,fetchImpl=W.fetch?.bind(W)}={}){
  if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname))return true;
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:W.RestaurantLocal?.id()||NIL,action:'configurador-status'})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}catch{return false}
}

export function mount(panel){
  if(!panel||panel.querySelector('.fs-m13-admin'))return null;
  const box=h('section',{class:'fs-admin fs-m13-admin','aria-labelledby':'fs-m13-title','data-m13-editor':''});
  const status=h('p',{class:'fs-admin-status',role:'status'});
  const errs=h('ul',{class:'fs-m13-errors',role:'alert','data-m13-errors':''});
  const body=h('div',{class:'fs-m13-body'});
  const pick=h('select',{'aria-label':'Plantilla','data-m13-pick':''});
  const on=h('input',{type:'checkbox','data-m13-on':''});
  box.append(h('h4',{class:'fs-admin-title',id:'fs-m13-title'},'Platos para montar'),
    h('p',{class:'fs-admin-help'},'El cliente elige paso a paso (base, salsa, extras…) y ve el precio y los alérgenos al momento. Aquí lo preparas tú: sin código. Se guarda en el borrador del Studio; nada se publica desde aquí.'),
    h('label',{class:'fs-admin-feat'},on,' Platos para montar activos en la carta'),
    h('div',{class:'fs-admin-actions'},pick,
      h('button',{type:'button','data-m13-new':'',onclick:()=>start(E.blankTemplate(list().map(t=>t.id)))},'Plantilla nueva'),
      h('button',{type:'button','data-m13-demo':'',onclick:()=>start({...E.clone(PASTA_DEMO),id:E.uid(PASTA_DEMO.id,new Set(list().map(t=>t.id)),'plato')})},'Desde el ejemplo «Monta tu pasta»')),
    body,errs,status);
  panel.append(box);

  const cfg=()=>get(E.KEY)||{};
  const list=()=>(Array.isArray(cfg().templates)?cfg().templates:[]).map(normalizeTemplate).filter(Boolean);
  let draft=null,dirty=false,confirmDel=false,bol=false;
  const say=t=>{status.textContent=t};
  const showErrors=list=>errs.replaceChildren(...list.map(e=>h('li',{'data-where':e.where},e.text)));
  /* si ya se enseñaron errores, se recalculan al editar: nunca queda a la vista uno que ya se arregló */
  const touch=()=>{dirty=true;confirmDel=false;renderPreview();
    if(errs.childElementCount){const left=E.editErrors(draft);showErrors(left);if(!left.length)say('Ya se puede guardar.')}};
  function start(t){draft=E.clone(t);dirty=!list().some(x=>x.id===t.id);confirmDel=false;errs.replaceChildren();render();say(dirty?'Plantilla nueva: complétala y pulsa «Guardar plantilla».':'')}

  /* nombres accesibles por posición («Paso 2, opción 1 · suplemento»): no cambian al escribir el nombre */
  function money(value,label,visible,onset){
    const i=h('input',{inputmode:'decimal',value:E.minorToEuros(value),'aria-label':label,placeholder:'0,00',class:'fs-m13-money'});
    i.onchange=()=>{const v=E.eurosToMinor(i.value);if(v===null){say(`${visible}: no se entiende. Escribe por ejemplo 1,50.`);i.focus();return}onset(v);i.value=E.minorToEuros(v);touch()};
    return h('label',{class:'fs-m13-field'},visible+' (€) ',i);
  }
  function text(value,label,onset,cls='fs-m13-text'){
    const i=h('input',{value:value||'','aria-label':label,class:cls});i.oninput=()=>{onset(i.value);touch()};return i;
  }
  function allergenBox(o,where){
    const d=h('details',{class:'fs-m13-allergens'});
    const n=()=>o.allergens.length?o.allergens.map(a=>ALLERGEN_LABELS[a]).join(', '):'ninguno marcado';
    const sum=h('summary',{},`Alérgenos: ${n()}`);d.append(sum);
    for(const a of ALLERGENS){const c=h('input',{type:'checkbox',value:a,checked:o.allergens.includes(a),'aria-label':`${where} · ${ALLERGEN_LABELS[a]}`});
      c.onchange=()=>{o.allergens=c.checked?[...new Set([...o.allergens,a])]:o.allergens.filter(x=>x!==a);sum.textContent=`Alérgenos: ${n()}`;touch()};
      d.append(h('label',{},c,' '+ALLERGEN_LABELS[a]))}
    return d;
  }
  function flag(o,key,label,where){const c=h('input',{type:'checkbox',checked:!!o[key],'aria-label':`${where} · ${label.toLowerCase()}`});c.onchange=()=>{o[key]=c.checked;touch()};return h('label',{class:'fs-m13-flag'},c,' '+label)}
  function excludesBox(o,si,where){
    const others=draft.steps.flatMap((s,i)=>i===si?[]:(s.options||[]).filter(x=>x.id).map(x=>({id:x.id,label:x.label||x.id,step:s.label})));
    if(!others.length)return null;
    o.excludes=Array.isArray(o.excludes)?o.excludes:[];
    const d=h('details',{class:'fs-m13-excludes'},h('summary',{},`No combina con: ${o.excludes.length?o.excludes.map(id=>others.find(x=>x.id===id)?.label||id).join(', '):'—'}`));
    for(const x of others){const c=h('input',{type:'checkbox',checked:o.excludes.includes(x.id),'aria-label':`${where} · no combina con ${x.label}`});
      c.onchange=()=>{o.excludes=c.checked?[...new Set([...o.excludes,x.id])]:o.excludes.filter(v=>v!==x.id);touch()};
      d.append(h('label',{},c,` ${x.label} (${x.step})`))}
    return d;
  }
  function optionRow(s,si,o,oi){
    const where=`Paso ${si+1}, opción ${oi+1}`;
    return h('li',{class:'fs-m13-option','data-m13-option':o.id||`nueva-${si}-${oi}`},
      h('label',{class:'fs-m13-field'},`Opción ${oi+1} `,text(o.label,`${where} · nombre`,v=>{o.label=v})),
      money(o.deltaMinor,`${where} · suplemento`,'Suplemento',v=>{o.deltaMinor=v}),
      allergenBox(o,where),flag(o,'confirmed','Alérgenos confirmados por el local',where),flag(o,'soldOut','Agotado hoy',where),
      excludesBox(o,si,where),bol&&draft.manos?BOL.foto(h,o,s.label,where,touch):null,
      h('button',{type:'button',class:'fs-m13-del','aria-label':`Quitar ${where.toLowerCase()}`,onclick:()=>{s.options.splice(oi,1);touch();render()}},'Quitar opción'));
  }
  function stepBox(s,si){
    const num=(key,label)=>{const i=h('input',{type:'number',min:'0',max:'20',value:String(s[key]|0),'aria-label':`Paso ${si+1} · ${label.toLowerCase()}`,class:'fs-m13-num'});
      i.onchange=()=>{s[key]=Math.max(0,Math.round(Number(i.value)||0));touch()};return i};
    return h('fieldset',{class:'fs-m13-step','data-m13-step':s.id||`nuevo-${si}`},
      h('legend',{},`Paso ${si+1}`),
      h('label',{class:'fs-m13-field'},'Nombre del paso ',text(s.label,`Paso ${si+1} · nombre`,v=>{s.label=v})),
      h('p',{class:'fs-m13-range'},'El cliente elige de ',num('min','Mínimo'),' a ',num('max','Máximo'),' (0 = opcional)'),
      h('ol',{class:'fs-m13-options'},s.options.map((o,oi)=>optionRow(s,si,o,oi))),
      h('div',{class:'fs-admin-actions'},
        h('button',{type:'button','data-m13-add-option':'',onclick:()=>{s.options.push(E.blankOption());touch();render()}},'Añadir opción'),
        si>0?h('button',{type:'button',onclick:()=>{[draft.steps[si-1],draft.steps[si]]=[draft.steps[si],draft.steps[si-1]];touch();render()}},'Subir paso'):null,
        h('button',{type:'button',class:'fs-m13-del','aria-label':`Quitar el paso ${si+1}`,onclick:()=>{draft.steps.splice(si,1);touch();render()}},'Quitar paso')));
  }
  const preview=h('p',{class:'fs-m13-preview','data-m13-preview':'',role:'note'});
  function renderPreview(){
    if(!draft){preview.textContent='';return}
    const w=E.editWarnings(draft),al=E.possibleAllergens(draft);
    preview.textContent=`Así lo verá el cliente: «${draft.name||'sin nombre'}», desde ${E.euros(E.fromMinor(draft))}. Alérgenos posibles: ${al.length?al.join(', '):'ninguno marcado'}.${w.length?' '+w.join(' '):''}${dirty?' · Cambios sin guardar.':''}`;
  }
  function suggestionBox(){
    const has=!!draft.suggestion;
    const c=h('input',{type:'checkbox',checked:has,'data-m13-sug-on':''});
    c.onchange=()=>{draft.suggestion=c.checked?{id:'',label:'',deltaMinor:0,allergens:[],confirmed:false}:null;touch();render()};
    const f=h('fieldset',{class:'fs-m13-suggestion'},h('legend',{},'Sugerencia final (opcional)'),
      h('label',{class:'fs-admin-feat'},c,' Proponer un extra al final, una sola vez (por ejemplo una bebida)'));
    if(has){const o=draft.suggestion;o.allergens=o.allergens||[];
      f.append(h('label',{class:'fs-m13-field'},'Nombre ',text(o.label,'Sugerencia · nombre',v=>{o.label=v})),money(o.deltaMinor,'Sugerencia · precio','Precio',v=>{o.deltaMinor=v}),
        allergenBox(o,'Sugerencia'),flag(o,'confirmed','Alérgenos confirmados por el local','Sugerencia'))}
    return f;
  }
  function render(){
    const l=list();on.checked=cfg().enabled!==false&&l.length>0;
    pick.replaceChildren(h('option',{value:''},l.length?'Elige una plantilla…':'Aún no hay plantillas'),...l.map(t=>h('option',{value:t.id},`${t.name} (rev. ${t.revision})`)));
    pick.value=draft&&l.some(t=>t.id===draft.id)?draft.id:'';
    if(!draft){body.replaceChildren(h('p',{class:'fs-admin-help'},'Crea una plantilla nueva o parte del ejemplo.'));return}
    draft.steps=Array.isArray(draft.steps)?draft.steps:[];
    for(const s of draft.steps){s.options=Array.isArray(s.options)?s.options:[];for(const o of s.options)o.allergens=Array.isArray(o.allergens)?o.allergens:[]}
    const del=h('button',{type:'button',class:'fs-m13-del','data-m13-remove':'',onclick:()=>{
      if(!list().some(t=>t.id===draft.id)){draft=null;dirty=false;render();say('Plantilla descartada.');return}
      if(!confirmDel){confirmDel=true;del.textContent='Pulsa otra vez para quitarla de la carta';return}
      const rest=E.removeTemplate(cfg().templates,draft.id);write({...cfg(),enabled:cfg().enabled!==false&&rest.length>0,templates:rest});
      const n=draft.name;draft=null;dirty=false;render();say(`«${n}» quitada del borrador. Las bolsas que la tuvieran la retiran solas.`)}},'Quitar esta plantilla');
    body.replaceChildren(
      h('label',{class:'fs-m13-field'},'Nombre del plato ',text(draft.name,'Nombre del plato',v=>{draft.name=v},'fs-m13-text fs-m13-name')),
      money(draft.baseMinor,'Precio base del plato','Precio base',v=>{draft.baseMinor=v}),
      ...(bol?[BOL.casilla(h,draft,touch,render)]:[]),
      ...draft.steps.map(stepBox),
      h('div',{class:'fs-admin-actions'},h('button',{type:'button','data-m13-add-step':'',onclick:()=>{draft.steps.push(E.blankStep());touch();render()}},'Añadir paso')),
      suggestionBox(),preview,
      h('div',{class:'fs-admin-actions'},h('button',{type:'button',class:'fs-admin-save','data-m13-save':'',onclick:save},'Guardar plantilla'),del));
    renderPreview();
  }
  function save(){
    const r=E.commit(cfg().templates,draft);
    showErrors(r.ok?[]:r.errors);
    if(!r.ok){say(`No se ha guardado: ${r.errors.length===1?'hay 1 cosa':'hay '+r.errors.length+' cosas'} que arreglar.`);errs.querySelector('li')?.scrollIntoView?.({block:'nearest'});return}
    write({...cfg(),enabled:true,templates:r.templates});
    draft=E.clone(r.template);dirty=false;render();
    say(r.changed?`«${r.template.name}» guardada (revisión ${r.template.revision}). Se verá en la carta al publicar.`:'Sin cambios que guardar.');
  }
  pick.onchange=()=>{const t=list().find(x=>x.id===pick.value);if(t)start(t)};
  on.onchange=()=>{const c=cfg();write({...c,enabled:on.checked,templates:c.templates||[]});say(on.checked?'Platos para montar activos (en el borrador).':'Platos para montar apagados (en el borrador).')};
  render();
  /* «Monta tu bol» (28/12): solo si el servidor lo tiene encendido se ven la casilla, las fotos y su ejemplo */
  BOL.encendido().then(si=>{if(!si||!box.isConnected)return;bol=true;box.querySelector('[data-m13-demo]').after(h('button',{type:'button','data-bol-demo':'',onclick:()=>start({...E.clone(BOL_DEMO),id:E.uid(BOL_DEMO.id,new Set(list().map(t=>t.id)),'plato')})},'Desde el ejemplo «Monta tu bol»'));if(draft)render()});
  return {get draft(){return draft}};
}

/* verified: quien llama ya preguntó al servidor (el Studio normal, class4-runtime-guard.js) */
export async function attach(opts={}){
  if(!opts.verified&&!(await enabled(opts)))return false;
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  if(find()){mount(find());return true}
  const mo=new MutationObserver(()=>{const p=find();if(p){mount(p);mo.disconnect()}});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),30000);
  return true;
}
