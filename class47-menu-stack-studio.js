/* CLASS 47 — Carta apilada · control en Studio › Motion. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.menuStack`). */
(() => {
  'use strict';
  if(window.RestaurantMenuStackStudio)return;
  const cfg=()=>window.RestaurantStudioConfig;
  let card=null;
  function sync(){if(card)card.querySelector('[data-ms-path="enabled"]').value=cfg()?.get?.('modules.menuStack.enabled')===true?'on':'off'}
  function build(){
    const grid=document.querySelector('.studio-panel[data-panel="motion"] .motion-grid');
    if(!grid||card&&grid.contains(card))return !!card;
    card=document.createElement('article');card.className='motion-card menu-stack-card';card.dataset.menuStackStudio='';
    const n=String(grid.querySelectorAll('.motion-card').length+2).padStart(2,'0');
    card.innerHTML=`<div class="motion-card-head"><div><span class="motion-number">${n}</span><strong>Carta apilada</strong></div><span class="motion-badge">5.12</span></div>`+
      '<p>Cada plato en un panel; al hacer scroll se apilan como un mazo. Va antes de Origen.</p>'+
      '<label>Carta en paneles<select data-ms-path="enabled"><option value="off">Desactivada</option><option value="on">Activada</option></select></label>'+
      '<button type="button" class="motion-preview" data-ms-preview>▶ Ver la carta apilada</button>';
    grid.appendChild(card);
    card.addEventListener('change',e=>{if(e.target.dataset.msPath==='enabled')cfg()?.set?.('modules.menuStack.enabled',e.target.value==='on')});
    card.querySelector('[data-ms-preview]').addEventListener('click',()=>{document.getElementById('studio-close')?.click();setTimeout(()=>document.getElementById('menu-stack')?.scrollIntoView({behavior:'smooth',block:'start'}),350)});
    sync();return true;
  }
  document.addEventListener('restaurant:config-applied',()=>{build();sync()});
  if(!build()){const mo=new MutationObserver(()=>{if(build())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true})}
  window.RestaurantMenuStackStudio={sync};
})();
