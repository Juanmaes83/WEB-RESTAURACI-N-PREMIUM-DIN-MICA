/* CLASS 47 — Variante 5.12 · Carta en paneles que se apilan (referencia: vídeo TABIJI).
   Cada plato de la carta es un panel; al hacer scroll el siguiente sube y se apila encima del anterior,
   que se encoge y se oscurece un poco, como un mazo. Se activa con `modules.menuStack.enabled` y se
   inserta antes de la sección Origen. Datos: los platos activos, en el idioma actual. Cada panel abre
   la ficha de su plato. Movimiento reducido: lista normal, sin apilado ni transformaciones. */
(() => {
  'use strict';
  if(window.RestaurantMenuStack)return;
  const root=document.documentElement;
  const cfg=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const TEXT={es:{kicker:'La carta, plato a plato',title:'Un panel por plato.',open:'Ver la ficha'},en:{kicker:'The menu, dish by dish',title:'One panel per dish.',open:'Open the dish'}};
  const lang=()=>(root.lang||'es').slice(0,2)==='en'?'en':'es';
  let sec=null,cards=[],signature='',raf=0;
  const enabled=()=>cfg('modules.menuStack.enabled')===true;
  /* textos del plato en el idioma de la página, como la ficha y el Muro de la carta (Class 38) */
  const dishes=()=>{
    const tr=(cfg('i18n')??window.RestaurantDefaults?.i18n)?.[(root.lang||'').slice(0,2)]?.dishes||{};
    return (cfg('dishes')||[]).map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta,short:tr[d.id].short||d.short}:d).filter(d=>d&&d.enabled!==false);
  };

  function unmount(){sec?.remove();sec=null;cards=[];signature='';delete root.dataset.menuStack}
  function mount(){
    const list=dishes(),anchor=document.getElementById('experience');
    if(!anchor||list.length<2){unmount();return}
    const sig=lang()+'|'+list.map(d=>[d.id,d.name,d.meta,d.short,d.price,d.image].join('~')).join('|');
    if(sec&&sig===signature&&sec.isConnected){kick();return}
    unmount();signature=sig;
    const t=TEXT[lang()];
    sec=document.createElement('section');sec.className='menu-stack';sec.id='menu-stack';sec.setAttribute('aria-labelledby','menu-stack-title');
    sec.innerHTML='<header class="ms-head"><p class="ms-kicker"></p><h2 class="ms-title display" id="menu-stack-title"></h2></header><ol class="ms-list"></ol>';
    sec.querySelector('.ms-kicker').textContent=t.kicker;sec.querySelector('.ms-title').textContent=t.title;
    const ol=sec.querySelector('.ms-list');
    cards=list.map((d,i)=>{
      const li=document.createElement('li');li.className='ms-card';li.style.setProperty('--i',i);li.dataset.dish=d.id;
      li.innerHTML='<article class="ms-panel"><div class="ms-media"><img class="ms-img" alt="" loading="lazy" decoding="async"></div><div class="ms-copy"><p class="ms-num"></p><p class="ms-meta"></p><h3 class="ms-name"></h3><p class="ms-short"></p><div class="ms-foot"><span class="ms-price"></span><button type="button" class="ms-open"></button></div></div></article>';
      li.querySelector('.ms-img').src=d.image||'';li.querySelector('.ms-img').alt=d.name||'';
      li.querySelector('.ms-num').textContent=String(i+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
      li.querySelector('.ms-meta').textContent=d.meta||'';li.querySelector('.ms-name').textContent=d.name||'';
      li.querySelector('.ms-short').textContent=d.short||'';li.querySelector('.ms-price').textContent=d.price||'';
      const b=li.querySelector('.ms-open');b.textContent=t.open+' →';
      b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('restaurant:class6-open-dish',{detail:{id:d.id}})));
      ol.appendChild(li);return li;
    });
    anchor.before(sec);root.dataset.menuStack='ready';kick();
  }
  /* cuánto tapa el panel siguiente a cada panel (0…1) */
  function frame(){
    raf=0;if(!sec)return;
    if(reduced.matches){cards.forEach(c=>{c.style.removeProperty('--cover');c.dataset.cover='0'});return}
    cards.forEach((c,i)=>{
      const next=cards[i+1],panel=c.firstElementChild;
      let cover=0;
      if(next){const a=c.getBoundingClientRect(),b=next.getBoundingClientRect();cover=Math.max(0,Math.min(1,1-(b.top-a.top)/Math.max(1,a.height)))}
      c.style.setProperty('--cover',cover.toFixed(3));c.dataset.cover=cover.toFixed(2);void panel;
    });
  }
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  function refresh(){if(enabled())mount();else unmount()}
  addEventListener('scroll',kick,{passive:true});
  addEventListener('resize',kick);
  document.addEventListener('restaurant:config-applied',()=>setTimeout(refresh,0));
  /* al cambiar de idioma la ficha emite restaurant:locale-change; los paneles se rehacen con los textos nuevos */
  addEventListener('restaurant:locale-change',()=>setTimeout(refresh,0));
  reduced.addEventListener?.('change',kick);
  window.RestaurantMenuStack={refresh,state:()=>({enabled:enabled(),mounted:!!sec,cards:cards.map(c=>({id:c.dataset.dish,cover:+(c.dataset.cover||0),top:Math.round(c.getBoundingClientRect().top)}))})};
  refresh();
  root.dataset.menuStackRuntime='ready';
})();
