/* FS04 · Ficha comprable — pestañas accesibles de la ficha (?tienda=ensayo).

   En la ficha compartida (#dish-detail, Class 21) añade «Ingredientes» y «Alérgenos» como
   pestañas (role=tablist, flechas, Inicio/Fin). Los alérgenos solo se muestran si cocina los
   revisó y la receta no ha cambiado desde entonces (kitchen-review, ficha 11); si no, «Pendiente
   de confirmar» y cómo consultar. Nunca se deducen de la foto, de IA ni del texto libre del
   plato: mientras las pestañas están, el texto libre de alérgenos de la ficha se oculta.
   «Opiniones» llegará con FS17 (no se carga nada antes). */
import {read as kitchenRead,summary as kitchenSummary} from '../kitchen-review.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const dishOf=id=>(W.RestaurantStudioConfig?.get?.('dishes')||[]).find(d=>d&&d.id===id)||null;

export function allergenInfo(d,record){
  if(!d)return {status:'pending',lines:['Pendiente de confirmar.']};
  const lines=kitchenSummary(d,record);
  const reviewed=!!record?.approved&&!/^Pendiente/.test(lines[0]||'');
  return reviewed?{status:'reviewed',lines}:{status:'pending',lines:['Pendiente de confirmar.','Cocina aún no ha revisado esta receta, o ha cambiado desde la última revisión.']};
}

function build(id){
  const d=dishOf(id);
  const box=el('section','fs-tabs');box.dataset.fsTabs=id;box.setAttribute('aria-label','Composición del plato');
  const list=el('div','fs-tablist');list.setAttribute('role','tablist');list.setAttribute('aria-label','Composición del plato');
  const tabs=[],panels=[];
  const add=(key,label,fill)=>{
    const t=el('button','fs-tab',label);t.type='button';t.id=`fs-tab-${key}`;t.setAttribute('role','tab');t.setAttribute('aria-controls',`fs-panel-${key}`);
    const p=el('div','fs-panel');p.id=`fs-panel-${key}`;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',t.id);p.tabIndex=0;
    fill(p);tabs.push(t);panels.push(p);list.append(t);
  };
  add('ing','Ingredientes',p=>{
    const txt=String(d?.ingredients||'').trim();
    if(txt){const ul=el('ul','fs-ing-list');txt.split(/\s*[·,;]\s*/).filter(Boolean).forEach(x=>ul.append(el('li','',x)));p.append(ul)}
    else p.append(el('p','fs-pending','Pendiente de confirmar.'));
    p.append(el('p','fs-tab-note','Según la receta del restaurante.'));
  });
  add('alg','Alérgenos',p=>{
    const info=allergenInfo(d,d?kitchenRead(d):null);
    p.dataset.allergens=info.status;
    info.lines.forEach((t,i)=>p.append(el('p',i===0&&info.status==='pending'?'fs-pending':'',t)));
    const ask=el('a','fs-ask','Consultar al restaurante');ask.href='#visit';
    ask.addEventListener('click',()=>W.RestaurantProductDetail?.close?.());
    p.append(ask);
  });
  const select=(i,focus)=>{tabs.forEach((t,k)=>{const on=k===i;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;panels[k].hidden=!on});if(focus)tabs[i].focus()};
  list.addEventListener('click',e=>{const i=tabs.indexOf(e.target.closest('[role="tab"]'));if(i>=0)select(i,true)});
  list.addEventListener('keydown',e=>{
    const i=tabs.indexOf(D.activeElement);if(i<0)return;
    const k={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i-1+tabs.length)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(k!==undefined){e.preventDefault();select(k,true)}
  });
  box.append(list,...panels);select(0,false);
  return box;
}

function sync(){
  const host=D.querySelector('#dish-detail .detail-copy');if(!host)return;
  const st=W.RestaurantProductDetail?.state?.();
  const id=st?.open?st.product:'';
  const cur=host.querySelector('section[data-fs-tabs]');
  if(!id){return}
  if(cur&&cur.dataset.fsTabs===id&&cur.isConnected)return;
  cur?.remove();
  const box=build(id);
  const anchor=host.querySelector('.detail-columns');
  if(anchor)anchor.after(box);else host.append(box);
  D.documentElement.dataset.fsAllergenTabs='on';
}

let mo=null;
export function start(){
  if(mo)return;
  const detail=D.getElementById('dish-detail');
  /* cada apertura rehace las pestañas: la revisión de cocina puede haber cambiado */
  W.addEventListener('restaurant:dish-detail-open',()=>{D.querySelector('section[data-fs-tabs]')?.remove();setTimeout(sync,0)});
  /* si cambia la receta en el Studio, la ficha abierta se rehace */
  D.addEventListener('restaurant:config-applied',()=>{D.querySelector('section[data-fs-tabs]')?.remove();if(W.RestaurantProductDetail?.isOpen?.())sync()});
  if(detail){mo=new MutationObserver(()=>{if(W.RestaurantProductDetail?.isOpen?.())sync()});mo.observe(detail,{attributes:true,attributeFilter:['aria-hidden','class']})}
  if(W.RestaurantProductDetail?.isOpen?.())sync();
}
