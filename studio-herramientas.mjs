/* Studio · Herramientas comerciales (Lote C, 22/12/2026). Solo el armazón: aquí no va el contenido de ninguna herramienta.
   Pregunta al servidor con la sesión; si el profesional no está autorizado, no se pinta nada.
   Autorizado: Studio gana una pestaña propia, «Herramientas comerciales» (sale en la barra y en «Secciones»).
   Con ?herramientas=1 en la dirección, Studio se abre directamente en esa pestaña.
   Al pulsar una herramienta, el servidor entrega su módulo (solo con sesión), que se abre a pantalla completa. */
const API='/api/kitchen?herramientas=1';

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}

export async function call(token,body,fetchImpl=fetch){
  const t=await token();
  const r=await fetchImpl(API,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  return r.ok&&d.ok===true?d:null;
}

/* el módulo llega como texto y se importa sin dejar copia en una dirección pública */
async function load(source){
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  try{return await import(url)}finally{URL.revokeObjectURL(url)}
}

const BASE_CSS='.fs-tools__list{display:flex;flex-wrap:wrap;gap:.6rem}'
  +'.fs-tools__open{font:inherit;font-weight:600;min-height:48px;padding:.6rem 1.1rem;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}'
  +'dialog.fs-tool-dialog{width:min(60rem,100vw);max-width:100vw;height:min(100dvh,100%);max-height:100dvh;margin:auto;padding:0;border:0;background:#fbf9f5}'
  +'dialog.fs-tool-dialog::backdrop{background:rgba(0,0,0,.5)}'
  +'.fs-tool-bar{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.6rem 1rem;background:#1d1b17;color:#fff}'
  +'.fs-tool-bar button{font:inherit;min-height:44px;padding:.4rem 1rem;border-radius:10px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}'
  +'.fs-tool-body{padding:1rem 1.25rem 2rem}'
  +'@media print{body.fs-tool-printing>*:not(dialog.fs-tool-dialog){display:none!important}body.fs-tool-printing dialog.fs-tool-dialog{position:static;width:100%;height:auto;max-height:none}.fs-tool-bar,.fs-tool .no-print{display:none!important}}';

export const TAB='sales-tools';
export const wantsTools=(search=globalThis.location?.search||'')=>new URLSearchParams(search).get('herramientas')==='1';

/* la pestaña propia, al estilo de los motores (Bebidas): botón en la barra + panel en #studio-scroll */
function installTab(doc,box){
  const nav=doc.querySelector('#studio .studio-nav'),scroll=doc.getElementById('studio-scroll');
  if(!nav||!scroll)return null;
  const section=h('section',{class:'studio-panel','data-panel':TAB,hidden:''},
    h('div',{class:'panel-intro'},h('p',{class:'eyebrow'},'Comercial'),h('h3',{},'Herramientas comerciales'),
      h('p',{},'Para la visita a un local: la hoja de la visita y la calculadora. Solo las ves tú.')),box);
  scroll.append(section);
  const button=h('button',{type:'button','data-panel':TAB},'Herramientas comerciales');
  nav.insertBefore(button,nav.querySelector('[data-panel="project"]'));
  button.addEventListener('click',()=>{
    nav.querySelectorAll('button[data-panel]').forEach(b=>b.classList.toggle('active',b===button));
    doc.querySelectorAll('#studio .studio-panel').forEach(p=>p.hidden=p!==section);
    const s=doc.getElementById('studio-scroll');if(s)s.scrollTop=0;
  });
  return button;
}

/* enlace directo: espera a que Studio haya arrancado (si no, el botón «Studio» aún no responde), lo abre y va a la pestaña */
const until=(test,ms=20000)=>new Promise(res=>{const t0=Date.now();(function tick(){if(test())return res(true);if(Date.now()-t0>ms)return res(false);setTimeout(tick,100)})()});
async function openTab(doc,tab,box){
  const win=doc.defaultView||globalThis;
  await until(()=>win.RestaurantStudioConfig?.get);
  if(!doc.body.classList.contains('studio-open'))doc.querySelector('.studio-open')?.click();
  await until(()=>doc.body.classList.contains('studio-open'),8000);
  tab.click();
  win.requestAnimationFrame(()=>{tab.scrollIntoView?.({block:'nearest',inline:'center'});box.querySelector('.fs-tools__open')?.focus({preventScroll:true})});
}

export async function mount(panel,{token,fetchImpl=fetch,doc=document,search=globalThis.location?.search||''}={}){
  if(!panel||typeof token!=='function'||panel.dataset.salesToolsMount)return null;
  panel.dataset.salesToolsMount='checking';
  const list=await call(token,{action:'list'},fetchImpl).catch(()=>null);
  if(!list||!Array.isArray(list.tools)||!list.tools.length){delete panel.dataset.salesToolsMount;return null}
  panel.dataset.salesToolsMount='ready';
  if(!doc.getElementById('fs-tools-css'))doc.head.append(h('style',{id:'fs-tools-css'},BASE_CSS));
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  const open=async t=>{
    live.textContent=`Abriendo ${t.label}…`;
    try{
      const d=await call(token,{action:'tool',tool:t.id},fetchImpl);
      if(!d?.source)throw new Error('sin acceso');
      const m=await load(d.source);
      const body=h('div',{class:'fs-tool-body fs-tool'});
      const dialog=h('dialog',{class:'fs-tool-dialog','aria-label':t.label,'data-sales-tool':t.id},
        h('div',{class:'fs-tool-bar'},h('strong',{},t.label),h('button',{type:'button',onclick:()=>dialog.close()},'Cerrar')),
        m.STYLE?h('style',{},m.STYLE):null,body);
      dialog.addEventListener('close',()=>dialog.remove());
      doc.body.append(dialog);
      (m.render||m.mount)(body);
      dialog.showModal();live.textContent='';
    }catch{live.textContent=`No se pudo abrir ${t.label}. Vuelve a intentarlo.`}
  };
  const box=h('section',{class:'rs-bill','data-sales-tools':'','aria-labelledby':'fs-tools-title'},
    h('h3',{id:'fs-tools-title'},'Herramientas comerciales'),
    h('p',{class:'rs-bill__lead'},'Para la visita a un local. Solo las ves tú.'),
    h('div',{class:'fs-tools__list'},...list.tools.map(t=>h('button',{type:'button',class:'fs-tools__open','data-tool':t.id,onclick:()=>open(t)},t.label))),
    live);
  /* dentro de Studio: pestaña propia; fuera (o si Studio aún no existe), en el panel recibido */
  const tab=installTab(doc,box);
  if(!tab)panel.append(box);
  else if(wantsTools(search))openTab(doc,tab,box);
  /* imprimir desde la herramienta: solo sale la herramienta */
  if(!doc.body.dataset.fsToolPrint){
    doc.body.dataset.fsToolPrint='1';
    addEventListener('beforeprint',()=>{if(doc.querySelector('dialog.fs-tool-dialog[open]'))doc.body.classList.add('fs-tool-printing')});
    addEventListener('afterprint',()=>doc.body.classList.remove('fs-tool-printing'));
  }
  return box;
}
