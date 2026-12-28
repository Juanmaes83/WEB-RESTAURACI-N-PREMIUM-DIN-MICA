/* La Entrada y La Cuerda de la Casa (28/12/2026, lote B) · las une a la web del local y al Studio.
   · La cuerda: una casilla en Recuerdos. Con ella puesta, los mismos recuerdos se ven colgados. Al quitarla vuelve la de antes.
   · La entrada: sale en el diálogo de reservas (Class 41) al confirmar o pedir mesa, debajo de la ficha.
   Solo lo descarga class4-runtime-guard.js con el servidor encendido. DORMIDO. Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  if(root.RestaurantEntradaCuerda)return;
  const doc=root.document,cfg=k=>root.RestaurantStudioConfig?.get?.(k),txt=v=>String(v??'').replace(/\s+/g,' ').trim(),got={};
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const FONTS='https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@500;700&display=swap';

  /* ───────── la cuerda ───────── */
  async function rope(){
    const E=root.RestaurantMemoriesEngine;if(!E?.addRenderer)return false;
    css(FONTS);await Promise.all([css('la-cuerda.css'),js('la-cuerda.js',()=>root.RestaurantCuerda)]);
    if(!E.addRenderer('house-rope',(list,k)=>{
      const items=list.map(i=>{const m=k.usable(i),first=m[0];return {pegs:i.pegs,poster:k.urlOf(m.find(x=>x.kind!=='video')),id:i.id,title:i.title,meta:k.metaLine(i)||txt(i.author),text:i.text,src:k.urlOf(first),kind:first?.kind,alt:first?.alt,item:i}});
      const r=root.RestaurantCuerda.render(items,{open:(it,b)=>k.openStory(it.item,b)});k.track(()=>r.destroy());return r.node}))return true;
    await E.refresh();return true;
  }
  const wants=()=>cfg('modules.memories.rope')===true&&cfg('modules.memories.enabled')===true;
  const PANEL='.mem-preset-box';
  function box(){
    const at=doc.querySelector(PANEL);if(!at||at.querySelector('[data-lc-toggle]'))return;
    const w=doc.createElement('label'),i=doc.createElement('input'),s=doc.createElement('span'),n=doc.createElement('p');w.className='mem-field mem-check';w.dataset.lcToggle='1';i.type='checkbox';i.checked=cfg('modules.memories.rope')===true;i.dataset.path='modules.memories.rope';const en=/^en/i.test(doc.documentElement.dataset.locale||doc.documentElement.lang);
    s.textContent=en?'House memories':'La Cuerda de la Casa';
    n.className='mem-preset-note';n.textContent=en?'Hang these memories on the line. Turn off to restore the previous layout.':'Cuelga estos mismos recuerdos de una cuerda, con pinzas. Si la quitas, vuelve la presentación elegida arriba.';
    i.addEventListener('change',()=>{root.RestaurantStudioConfig.set('modules.memories.rope',i.checked);if(i.checked)rope().catch(()=>{})});
    w.append(i,s);at.append(w,n);
  }
  const mo=new root.MutationObserver(box),studio=()=>doc.querySelector('.studio')||doc.body;mo.observe(studio(),{childList:true,subtree:true});box();
  const check=()=>{if(wants()&&!root.RestaurantMemoriesEngine?.presets().includes('house-rope'))rope().catch(()=>{});const i=doc.querySelector('[data-lc-toggle] input');if(i)i.checked=cfg('modules.memories.rope')===true};
  doc.addEventListener('restaurant:config-applied',check);check();

  /* ───────── la entrada ───────── */
  let ticket=null,watch=null,seq=0;
  const drop=()=>{watch?.disconnect();watch=null;ticket?.destroy();ticket=null};
  async function reservation(d){
    const my=++seq;drop();if(!d||!['confirmed','requested'].includes(d.status))return;
    css(FONTS);await Promise.all([css('la-entrada.css'),js('momentos-cena-datos.js',()=>root.MomentosCenaDatos).then(()=>js('la-entrada.js',()=>root.RestaurantEntrada))]);
    const card=doc.querySelector('#reservations .rv-card');if(my!==seq||!card)return;const id=card.dataset.rvTable;
    const mine=photo();
    ticket=root.RestaurantEntrada.mount(card,{reservation:d,brand:txt(cfg('brand.name')),photo:mine,tz:txt(cfg('modules.momentos.schedule.tz'))||undefined});if(!ticket)return;
    /* si se elige otra mesa o se deja la reserva, la entrada se va con ella */
    const badge=card.querySelector('.rv-badge');watch=new root.MutationObserver(()=>{if(card.dataset.rvTable!==id||card.hidden||badge&&!/is-(confirmed|requested)/.test(badge.className))drop()});
    watch.observe(card,{attributes:true,attributeFilter:['data-rv-table','hidden']});if(badge)watch.observe(badge,{attributes:true,attributeFilter:['class']});
  }
  /* la foto de ambiente que subió el local; si no hay, la entrada usa una de la plataforma y lo dice */
  function photo(){for(const m of [cfg('media.atmosphere'),cfg('media.hero')])if(m&&m.cloudPath&&m.type!=='video'&&txt(m.url))return {src:txt(m.url),own:true};return null}
  root.RestaurantEntradaCuerda={reservation,rope,state:()=>({ticket:ticket?.state()||null,rope:!!root.RestaurantMemoriesEngine?.presets().includes('house-rope')})};
})(window);
