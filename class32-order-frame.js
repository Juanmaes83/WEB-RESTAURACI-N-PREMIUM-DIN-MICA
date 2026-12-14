/* CLASS 32 — PEDIDO · PUENTE DE LAS EXPERIENCIAS EN IFRAME

   Dish Stage (Class 13) y Cinematic Product Rail (Class 15) se abren dentro de la shell
   (Class 22) en un iframe del mismo origen, y cada una tiene su ficha propia. La bolsa,
   el catálogo y los precios viven en la página madre (`RestaurantOrder`).

   Este puente NO duplica el Pedido: registra la ficha de la experiencia como un
   «anfitrión» más del Pedido de la madre, que pone ahí su bloque de siempre (variantes,
   extras, cantidad, «Añadir») y el botón de la bolsa. Una bolsa, un catálogo.

   Sin shell (la experiencia abierta a mano, o el lab) o con el Pedido apagado: no hace
   nada. No toca el motor ni su ficha; sólo observa si la ficha está abierta y qué plato
   enseña, por la API pública del motor. */
(() => {
  'use strict';
  const root=document.documentElement;
  if(root.dataset.experienceFramed!=='1')return;
  let P=null;
  try{P=window.parent;if(!P||P===window||!P.document)return}catch(e){return}

  const $=(s,r=document)=>r.querySelector(s);
  const active=e=>{try{const d=e?.getDishes?.(),i=e?.getActiveIndex?.();return d&&d[i]?.id||null}catch(x){return null}};
  const HOSTS=[
    {key:'dish-stage',root:()=>$('[data-ds-detail]'),
      open:r=>r.getAttribute('aria-hidden')==='false',
      copy:r=>$('[data-detail-description]',r)?.parentElement||null,
      anchor:c=>$('[data-detail-description]',c),before:c=>$('.ds-detail-grid',c),
      id:()=>active(window.DishStageEngine)},
    {key:'product-rail',root:()=>document.getElementById('cpr-detail'),
      open:r=>r.open===true||r.hasAttribute('open'),
      copy:r=>$('.cpr-detail-inner',r),
      anchor:c=>$('#cpr-detail-story',c),before:c=>$('.cpr-detail-grid',c),
      id:()=>active(window.CinematicProductRail)}
  ];
  const host=HOSTS.find(h=>h.root());
  if(!host)return;
  root.dataset.orderFrame=host.key;

  /* los estilos del bloque: los mismos de la madre (la página tiene <base> en la raíz) */
  if(!$('link[data-order-frame-styles]')){
    const l=document.createElement('link');l.rel='stylesheet';l.href='styles-v32.css';l.dataset.orderFrameStyles='1';
    document.head.append(l);
  }

  let detach=null;
  const order=()=>{try{return P.RestaurantOrder||null}catch(e){return null}};
  function attach(){
    const O=order();
    detach?.();detach=null;
    if(!O?.attachFrameHost||!O.state?.().mounted){delete root.dataset.orderFrameReady;return}
    detach=O.attachFrameHost(host);
    root.dataset.orderFrameReady='1';
    sync();
  }
  let raf=0;
  function sync(){
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{try{order()?.sync?.()}catch(e){}});
  }
  /* la ficha se abre, se cierra o cambia de plato: el Pedido de la madre rehace su bloque */
  const r=host.root();
  new MutationObserver(sync).observe(r,{attributes:true,attributeFilter:['aria-hidden','open','class']});
  const title=$('[data-detail-title]',r)||$('#cpr-detail-title',r);
  if(title)new MutationObserver(sync).observe(title,{childList:true,characterData:true,subtree:true});

  /* el Pedido de la madre se enciende, se apaga o cambia de configuración */
  const onReady=()=>attach();
  try{P.addEventListener('restaurant:order-ready',onReady)}catch(e){}
  addEventListener('pagehide',()=>{try{P.removeEventListener('restaurant:order-ready',onReady)}catch(e){};detach?.();detach=null});
  attach();
})();
