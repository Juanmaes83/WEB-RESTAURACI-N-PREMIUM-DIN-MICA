/* C12 · Calculadora honesta para la visita · herramienta comercial de Studio (solo con sesión y usuario autorizado:
   server/sales-tools.mjs; private/ no se sirve como archivo). NO es la calculadora de la rama de
   legal (feat/legal-cookies-calc), que traía cifras por defecto, una reducción de ausencias prometida y un precio propio:
   aquí no hay ningún número nuestro. Solo los que declara el local, supuestos editables a la vista, la fórmula
   completa y un RANGO prudente. Sin precio de Food Studio (no está decidido) y sin promesas. */
export const ASSUMPTIONS=Object.freeze({recoverLow:25,recoverHigh:50});   /* «si recuperas entre una cuarta parte y la mitad» */
const num=(v,{min=0,max=1e6,int=false}={})=>{if(v===''||v==null)return null;const n=Number(v);
  if(!Number.isFinite(n)||n<min||n>max||(int&&!Number.isInteger(n)))return NaN;return n};

export function calculate(input){
  const i=input||{},errors=[];
  const noShows=num(i.noShows,{max:2000,int:true}),party=num(i.party,{min:1,max:40}),ticket=num(i.ticket,{min:1,max:1000});
  const calls=num(i.calls,{max:500,int:true}),low=num(i.recoverLow??ASSUMPTIONS.recoverLow,{max:100}),high=num(i.recoverHigh??ASSUMPTIONS.recoverHigh,{max:100});
  for(const [k,v,l] of [['noShows',noShows,'Mesas que no aparecen al mes'],['party',party,'Personas por mesa'],['ticket',ticket,'Ticket medio por persona'],['calls',calls,'Llamadas sin atender al día'],['recoverLow',low,'Supuesto bajo'],['recoverHigh',high,'Supuesto alto']])
    if(Number.isNaN(v))errors.push(`${l}: valor no válido`);
  if(low!=null&&high!=null&&low>high)errors.push('El supuesto bajo no puede ser mayor que el alto');
  if(errors.length)return {ok:false,errors};
  const out={ok:true,estimate:true,assumptions:{recoverLow:low,recoverHigh:high},lines:[]};
  if(noShows!=null){
    /* hacia abajo en el extremo bajo y hacia abajo también en el alto: prudente */
    out.tables={low:Math.floor(noShows*low/100),high:Math.floor(noShows*high/100)};
    out.lines.push(`Mesas: ${noShows} que no aparecen × ${low}–${high} % = ${out.tables.low}–${out.tables.high} mesas al mes.`);
    if(party!=null&&ticket!=null){
      out.money={low:Math.floor(out.tables.low*party*ticket),high:Math.floor(out.tables.high*party*ticket)};
      out.lines.push(`Ingresos asociados (estimación): mesas × ${party} personas × ${ticket} € = ${out.money.low}–${out.money.high} € al mes.`);
    }
  }
  if(calls!=null){out.calls=calls*30;out.lines.push(`Llamadas: ${calls} al día sin atender × 30 días = ${out.calls} al mes. No se convierten en dinero: no sabemos cuántas eran reservas.`)}
  return out;
}

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const eur=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
export function mount(root){
  const field=(name,label,attrs)=>h('label',{},label,h('input',{name,type:'number',inputmode:'decimal',...attrs}));
  const form=h('form',{'data-calc':''},
    h('fieldset',{},h('legend',{},'Sus números (los dice el local)'),
      field('noShows','Mesas que no aparecen al mes',{min:'0',max:'2000',step:'1'}),field('party','Personas por mesa, de media',{min:'1',max:'40',step:'0.5'}),
      field('ticket','Ticket medio por persona (€)',{min:'1',max:'1000',step:'0.5'}),field('calls','Llamadas sin atender al día en hora punta',{min:'0',max:'500',step:'1'})),
    h('fieldset',{},h('legend',{},'Supuestos (editables)'),
      field('recoverLow','Recuperas como mínimo (%)',{min:'0',max:'100',step:'1',value:String(ASSUMPTIONS.recoverLow)}),
      field('recoverHigh','Recuperas como máximo (%)',{min:'0',max:'100',step:'1',value:String(ASSUMPTIONS.recoverHigh)})));
  const result=h('section',{'data-result':'','aria-live':'polite'});
  const update=()=>{
    const r=calculate(Object.fromEntries(new FormData(form).entries()));
    if(!r.ok)return result.replaceChildren(h('p',{class:'bad'},r.errors.join('. ')));
    if(!r.lines.length)return result.replaceChildren(h('p',{},'Rellena sus números: sin ellos no hay cuenta.'));
    result.replaceChildren(
      r.tables?h('p',{class:'big','data-tables':''},`Entre ${r.tables.low} y ${r.tables.high} mesas al mes`):null,
      r.money?h('p',{'data-money':''},`Unos ${eur(r.money.low)}–${eur(r.money.high)} al mes en ingresos asociados (estimación).`):null,
      h('h3',{},'La cuenta, entera'),h('ul',{'data-lines':''},...r.lines.map(l=>h('li',{},l))),
      h('p',{class:'note'},'Esto no es una promesa: es la cuenta con sus números y nuestros supuestos a la vista. En el piloto se mide de verdad y se sustituye por lo registrado.'));
  };
  form.addEventListener('input',update);
  root.replaceChildren(h('h1',{},'Calculadora · ¿qué podría darte?'),
    h('p',{class:'warn'},'Interna, para la visita. Sin precio de Food Studio, sin cifras de otros locales y sin porcentajes prometidos.'),form,result);
  update();
}
/* estilos acotados a la herramienta dentro de Studio */
export const STYLE=`.fs-tool{--fg:#1d1b17;--mute:#5e584d;--line:#d9d3c7;--warn:#8a4b00;--bad:#a1271b;max-width:40rem;margin:0 auto;color:var(--fg);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}.fs-tool h1{font-size:1.5rem;margin:.6rem 0}.fs-tool fieldset{border:1px solid var(--line);border-radius:12px;padding:.8rem 1rem;margin:1rem 0;display:grid;gap:.7rem}.fs-tool legend{font-weight:700;padding:0 .3rem}.fs-tool label{display:grid;gap:.25rem;font-size:.95rem}.fs-tool input{font:inherit;font-size:16px;padding:.55rem .7rem;border:1px solid var(--line);border-radius:10px;min-height:44px;width:100%;box-sizing:border-box;background:#fff;color:var(--fg)}.fs-tool .warn{color:var(--warn);border-left:3px solid var(--warn);padding-left:.7rem}.fs-tool .big{font-size:1.6rem;font-weight:700;margin:.4rem 0}.fs-tool .note{color:var(--mute);font-size:.9rem}.fs-tool .bad{color:var(--bad)}`;
