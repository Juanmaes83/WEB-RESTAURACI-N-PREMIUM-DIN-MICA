/* CLASS 46 — Pantalla partida · control en Studio › Motion.
   Una tarjeta más en la rejilla de Motion: activar y elegir los dos platos. Escribe sólo por
   `RestaurantStudioConfig.set` (Project State `modules.splitCompare`). */
(() => {
  'use strict';
  if(window.RestaurantSplitCompareStudio)return;
  const cfg=()=>window.RestaurantStudioConfig;
  const get=p=>cfg()?.get?.(p);
  let card=null;
  const dishes=()=>(get('dishes')||[]).filter(d=>d&&d.enabled!==false);
  function sync(){
    if(!card)return;
    const c=get('modules.splitCompare')||{},list=dishes();
    const on=card.querySelector('[data-sc-path="enabled"]');on.value=c.enabled===true?'on':'off';
    ['a','b'].forEach((k,i)=>{
      const s=card.querySelector(`[data-sc-path="${k}"]`),cur=c[k]||list[i]?.id||'';
      const sig=list.map(d=>d.id+':'+d.name).join('|');
      if(s.dataset.sig!==sig){s.innerHTML='';list.forEach(d=>{const o=document.createElement('option');o.value=d.id;o.textContent=d.name;s.appendChild(o)});s.dataset.sig=sig}
      s.value=cur;
    });
  }
  function build(){
    const grid=document.querySelector('.studio-panel[data-panel="motion"] .motion-grid');
    if(!grid||card&&grid.contains(card))return !!card;
    card=document.createElement('article');card.className='motion-card split-compare-card';card.dataset.splitCompareStudio='';
    card.innerHTML='<div class="motion-card-head"><div><span class="motion-number">08</span><strong>Comparar platos</strong></div><span class="motion-badge">5.8</span></div>'+
      '<p>Pantalla partida: dos platos comparten la pantalla y la línea de corte avanza con el scroll. Va después de la carta.</p>'+
      '<label>Pantalla partida<select data-sc-path="enabled"><option value="off">Desactivada</option><option value="on">Activada</option></select></label>'+
      '<label>Plato A (izquierda / arriba)<select data-sc-path="a"></select></label>'+
      '<label>Plato B (derecha / abajo)<select data-sc-path="b"></select></label>'+
      '<button type="button" class="motion-preview" data-sc-preview>▶ Ver la comparación</button>';
    grid.appendChild(card);
    card.addEventListener('change',e=>{
      const k=e.target.dataset.scPath;if(!k)return;
      const v=k==='enabled'?e.target.value==='on':e.target.value;
      cfg()?.set?.('modules.splitCompare.'+k,v);
    });
    card.querySelector('[data-sc-preview]').addEventListener('click',()=>{
      window.RestaurantStudioShell?.close?.();document.getElementById('studio-close')?.click();
      setTimeout(()=>document.getElementById('compare')?.scrollIntoView({behavior:'smooth',block:'start'}),350);
    });
    sync();return true;
  }
  document.addEventListener('restaurant:config-applied',()=>{build();sync()});
  if(!build()){const mo=new MutationObserver(()=>{if(build())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true})}
  window.RestaurantSplitCompareStudio={sync};
})();
