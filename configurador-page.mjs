/* M13 · página de ensayo «Monta tu plato». Dormida: solo arranca si configurador-ensayo.js la enciende
   (?configurador=ensayo y, fuera de localhost, CONFIGURADOR_TEST en el servidor; nunca en Producción).
   Sin local: no envía pedidos; al confirmar enseña la línea tal como la leería cocina. Todo el cálculo sale del modelo.
   Segundo tramo (22/12): con ?restaurantSite=<id> usa la plantilla PUBLICADA del local (`modules.configurator`) y
   «Añadir al pedido» deja la línea en la bolsa de su carta (la misma de Class 32) y vuelve a la carta de ensayo.
   El precio lo vuelve a calcular el servidor al pedir; sin CONFIGURADOR_TEST no lo acepta (422). */
import * as K from './commerce/configurator.mjs';
import {PASTA_DEMO,BOL_DEMO} from './configurador-demo.mjs';
import {addConfigToBag} from './commerce/configurator-order.mjs';
import {bagKey} from './commerce/repeat-order.mjs';

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const euros=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});

export function start({root=document.getElementById('app'),template=PASTA_DEMO,onAdd=null,marca=null}={}){
  const t=K.normalizeTemplate(template);
  let picks=t.steps.filter(s=>s.min===1&&s.max===1).map(s=>({stepId:s.id,optionId:K.available(t,[],s.id)[0]?.id})).filter(p=>p.optionId);
  let withSug=false,confirmed=null;
  const total=h('span',{class:'total','data-total':''}),go=h('button',{class:'btn',type:'button','data-add':''},'Añadir al pedido');
  const status=h('p',{class:'status',role:'status'});
  const body=h('div',{});

  function toggle(step,opt,checked){
    if(step.max===1)picks=picks.filter(p=>p.stepId!==step.id).concat(checked?[{stepId:step.id,optionId:opt.id}]:[]);
    else picks=checked?picks.concat([{stepId:step.id,optionId:opt.id}]):picks.filter(p=>!(p.stepId===step.id&&p.optionId===opt.id));
    confirmed=null;render();
  }
  function stepView(step){
    const avail=new Set(K.available(t,picks,step.id).map(o=>o.id));
    const mine=new Set(picks.filter(p=>p.stepId===step.id).map(p=>p.optionId));
    const full=step.max>1&&mine.size>=step.max;
    const hint=step.min===0?`Opcional · hasta ${step.max}`:step.max===1?'Elige una':`Elige de ${step.min} a ${step.max}`;
    return h('fieldset',{'data-step':step.id},h('legend',{},`${step.label} · `,h('small',{},hint)),
      step.options.map(o=>{
        const on=mine.has(o.id),off=!avail.has(o.id)&&!on||(!on&&full);
        const why=o.soldOut?'Agotado ahora':!avail.has(o.id)&&!on?'No combina con tu elección':'';
        const input=h('input',{type:step.max===1?'radio':'checkbox',name:step.id,value:o.id,'aria-describedby':`al-${o.id}`});
        input.checked=on;input.disabled=off;input.onchange=()=>toggle(step,o,input.checked);
        const al=o.allergens.length?o.allergens.map(a=>K.ALLERGEN_LABELS[a]).join(', '):'Sin alérgenos declarados';
        return h('label',{class:'opt','data-option':o.id,'data-off':off?'':null},input,
          h('span',{class:'name'},o.label,h('span',{class:'al',id:`al-${o.id}`,'data-pending':o.confirmed?null:''},why||(o.confirmed?al:`${al} · pendiente de confirmar por el local`))),
          h('span',{class:'price'},o.deltaMinor?`+${euros(o.deltaMinor)}`:''));
      }));
  }
  function render(){
    const q=K.quote(t,picks,1,withSug),al=q.allergens;
    total.textContent=q.ok?euros(q.unitMinor):'—';
    go.disabled=!q.ok;
    const alBox=h('section',{class:'allergens','data-status':al.status,'aria-label':'Alérgenos de tu plato'},
      h('strong',{},'Alérgenos de tu plato: '),al.labels.length?al.labels.join(', '):'ninguno declarado',
      al.status==='pending'?h('p',{},`Pendiente de confirmar por el local: ${al.pending.join(', ')}. Pregunta al equipo antes de pedir si tienes alergias.`):null);
    const sug=t.suggestion&&q.ok&&!confirmed?h('fieldset',{'data-suggestion':''},h('legend',{},'¿Algo más?'),
      h('label',{class:'opt'},(()=>{const i=h('input',{type:'checkbox','data-suggestion-check':''});i.checked=withSug;i.onchange=()=>{withSug=i.checked;render()};return i})(),
        h('span',{class:'name'},t.suggestion.label),h('span',{class:'price'},`+${euros(t.suggestion.deltaMinor)}`)),
      h('p',{},'Solo te lo proponemos una vez. Si no lo marcas, no se añade.')):null;
    const missing=q.ok?null:h('p',{'data-missing':''},q.errors.filter(e=>e.code==='min').map(e=>`Falta elegir: ${t.steps.find(s=>s.id===e.stepId).label}.`).join(' '));
    const done=confirmed?h('section',{'data-ticket':''},h('h2',{},'Así lo recibe cocina'),h('pre',{class:'ticket'},K.kitchenText(t,confirmed)),
      h('p',{},'Ensayo: no se ha enviado ningún pedido.'),(()=>{const b=h('button',{class:'btn ghost',type:'button'},'Cambiar mi plato');b.onclick=()=>{confirmed=null;render()};return b})()):null;
    body.replaceChildren(...[...t.steps.map(stepView),alBox,missing,sug,done].filter(Boolean));
  }
  go.onclick=()=>{const v=K.validateLine(t,K.configLine(t,picks,1,withSug));
    if(!v.ok){status.textContent='Revisa tu elección: algo ya no está disponible.';return}
    if(onAdd){try{onAdd(v.line)}catch{status.textContent='No se pudo guardar en la bolsa de este navegador.'}return}
    status.textContent='';confirmed=v.line;render();document.querySelector('[data-ticket]')?.scrollIntoView({block:'center'})};
  root.replaceChildren(h('span',{class:'tag'},onAdd?(limpia()?marca?.nombre||'Monta tu plato':'Ensayo · pedido de prueba'):'Ensayo · sin pedidos reales'),h('h1',{},t.name),
    h('p',{},'Elige paso a paso. El precio y los alérgenos se recalculan con cada elección.'),body,status,
    h('div',{class:'bar'},total,go));
  render();
  return {get picks(){return picks}};
}

/* C4 · la dirección de los clientes: sin la palabra «ensayo», y vuelve a la tienda por la suya */
const limpia=()=>{try{return new URLSearchParams(location.search).get('configurador')==='1'}catch{return false}};
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const loadScript=(src,name)=>window[name]?Promise.resolve(window[name]):new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok(window[name]);s.onerror=ko;document.head.append(s)});
/* la carta publicada del local → su plantilla (la primera, o ?plantilla=<id>) y el camino a su bolsa */
export async function fromSite(rid,{fetchImpl=fetch,want='',storage=localStorage,assign=u=>location.assign(u)}={}){
  const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'site'})}).then(x=>x.json()).catch(()=>null);
  if(!r?.ok||!r.snapshot)return {ok:false,reason:'site'};
  const P=await loadScript('./project-model.js','RestaurantProjectModel');
  const config=P.toRuntime(r.snapshot).config||{};
  const list=K.templatesFrom(config),t=(want&&list.find(x=>x.id===want))||list[0];
  if(!t)return {ok:false,reason:'no-template'};
  const key=bagKey(config.brand?.name);
  return {ok:true,template:t,key,marca:{nombre:config.brand?.name||'',acento:config.brand?.accent||config.theme?.accent||''},onAdd:line=>{addConfigToBag(storage,key,line);assign('/?restaurantSite='+encodeURIComponent(rid)+(limpia()?'&tienda=1':'&tienda=ensayo'))}};
}

if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__CONFIG_TEST__){
  const html=document.documentElement;
  const q=new URLSearchParams(location.search),rid=q.get('restaurantSite')||'';
  /* «Monta tu bol» (28/12): si la plantilla lo pide y el servidor lo tiene encendido (BOL_TEST), se elige con las manos.
     Si algo falla, queda la lista de siempre: el pedido es el mismo. */
  const abre=async o=>{
    if((o.template||{}).manos===true)try{
      const s=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:UUID.test(rid)?rid:'00000000-0000-4000-8000-000000000000',action:'bol-status'})}).then(r=>r.json());
      if(s.enabled===true){
        await loadScript('./dos-idiomas.js','RestaurantIdiomas');const {monta}=await import('./monta-bol.mjs');
        await new Promise((ok,ko)=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'./monta-bol.css',onload:ok,onerror:ko})));
        const nodo=document.getElementById('app');nodo.style.cssText='width:100%;padding:0';nodo.removeAttribute('aria-live');
        const m=monta(nodo,o);html.dataset.bol='on';return m;
      }
    }catch(e){console.warn('[bol]',e);document.getElementById('app').style.cssText=''}
    return start(o);
  };
  const run=async()=>{
    if(html.dataset.ensayo!=='on')return;
    if(!UUID.test(rid))return abre({template:q.get('plantilla')===BOL_DEMO.id?BOL_DEMO:PASTA_DEMO});
    const s=await fromSite(rid,{want:q.get('plantilla')||''});
    if(!s.ok){document.getElementById('app').replaceChildren(h('p',{class:'status','data-site-error':s.reason},s.reason==='no-template'?'Este local no tiene ningún plato para montar publicado.':'No se pudo leer la carta publicada de este local.'));return}
    abre({template:s.template,onAdd:s.onAdd,marca:s.marca});
  };
  if(html.dataset.ensayo==='on')run();else document.addEventListener('configurador:ensayo',run,{once:true});
}
