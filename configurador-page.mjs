/* M13 · página de ensayo «Monta tu plato». Dormida: solo arranca si configurador-ensayo.js la enciende
   (?configurador=ensayo y, fuera de localhost, CONFIGURADOR_TEST en el servidor; nunca en Producción).
   No envía pedidos: al confirmar enseña la línea tal como la leería cocina. Todo el cálculo sale del modelo. */
import * as K from './commerce/configurator.mjs';
import {PASTA_DEMO} from './configurador-demo.mjs';

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const euros=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});

export function start({root=document.getElementById('app'),template=PASTA_DEMO}={}){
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
    status.textContent='';confirmed=v.line;render();document.querySelector('[data-ticket]')?.scrollIntoView({block:'center'})};
  root.replaceChildren(h('span',{class:'tag'},'Ensayo · sin pedidos reales'),h('h1',{},t.name),
    h('p',{},'Elige paso a paso. El precio y los alérgenos se recalculan con cada elección.'),body,status,
    h('div',{class:'bar'},total,go));
  render();
  return {get picks(){return picks}};
}

if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__CONFIG_TEST__){
  const html=document.documentElement;
  const run=()=>{if(html.dataset.ensayo==='on')start()};
  if(html.dataset.ensayo==='on')run();else document.addEventListener('configurador:ensayo',run,{once:true});
}
