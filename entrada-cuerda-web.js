/* La Entrada y La Cuerda de la Casa (28/12/2026, lote B) · las une a la web del local y al Studio.
   · La cuerda: una casilla en Recuerdos. Con ella puesta, los mismos recuerdos se ven colgados. Al quitarla vuelve la de antes.
     Si el local todavía no tiene recuerdos, el Studio enseña unos de ejemplo, marcados como tales; en la web no salen nunca.
   · La entrada: sale en el diálogo de reservas (Class 41) al confirmar o pedir mesa, debajo de la ficha. Su aspecto se elige en
     Studio → Reservas (la-entrada-studio.js, modules.entrada).
   Solo lo descarga class4-runtime-guard.js con el servidor encendido. DORMIDO. Ver docs/LA-CUERDA-Y-LA-ENTRADA.md */
(function(root){
  'use strict';
  if(root.RestaurantEntradaCuerda)return;
  const doc=root.document,cfg=k=>root.RestaurantStudioConfig?.get?.(k),txt=v=>String(v??'').replace(/\s+/g,' ').trim(),got={};
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const FONTS='https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@500;700&family=Playfair+Display:wght@600;800&display=swap';
  const words=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.add({
    'La Cuerda de la Casa':'The House Line','Cuelga estos mismos recuerdos de una cuerda, con pinzas. Si la quitas, vuelve la presentación elegida arriba.':'Hang these same memories on a line, with pegs. Turn it off and the layout chosen above comes back.',
    'Ejemplo. Todavía no tienes recuerdos: así se verán los tuyos. Esto no sale en tu web.':'Example. You have no memories yet: this is how yours will look. This does not show on your website.',
    'El día que abrimos':'The day we opened','Una fecha que recuerdes':'A date you remember','Una noche de verano':'A summer night','Un vídeo corto, sin sonido':'A short video, no sound','Lo que alguien os escribió, tal cual.':'What someone wrote to you, word for word.','Una nota':'A note'}));
  const ropeFiles=()=>{css(FONTS);return Promise.all([words(),css('la-cuerda.css'),js('la-cuerda.js',()=>root.RestaurantCuerda)])};
  const ticketFiles=()=>{css(FONTS);return Promise.all([words(),css('la-entrada.css'),js('momentos-cena-datos.js',()=>root.MomentosCenaDatos).then(()=>js('la-entrada.js',()=>root.RestaurantEntrada))])};

  /* ───────── la cuerda ───────── */
  async function rope(){
    const E=root.RestaurantMemoriesEngine;if(!E?.addRenderer)return false;
    await ropeFiles();
    if(!E.addRenderer('house-rope',(list,k)=>{
      const items=list.map(i=>{const m=k.usable(i),first=m[0];return {pegs:i.pegs,poster:k.urlOf(m.find(x=>x.kind!=='video')),id:i.id,title:i.title,meta:k.metaLine(i)||txt(i.author),text:i.text,src:k.urlOf(first),kind:first?.kind,alt:first?.alt,item:i}});
      const r=root.RestaurantCuerda.render(items,{open:(it,b)=>k.openStory(it.item,b)});k.track(()=>r.destroy());return r.node}))return true;
    await E.refresh();return true;
  }
  const wants=()=>cfg('modules.memories.rope')===true&&cfg('modules.memories.enabled')===true;
  const PANEL='.mem-preset-box',V='assets/immersive-visit/';
  const own=()=>(cfg('modules.memories.items')||[]).some(i=>i&&i.enabled!==false);
  let sample=null;
  function example(){
    const at=doc.querySelector('[data-lc-example]'),on=!!at&&cfg('modules.memories.rope')===true&&!own();
    if(!on){sample?.destroy();sample=null;if(at)at.hidden=true;return}
    if(sample)return;at.hidden=false;
    ropeFiles().then(()=>{if(sample||!at.isConnected||at.hidden)return;const t=root.RestaurantIdiomas.t;
      sample=root.RestaurantCuerda.render([{id:'e1',pegs:2,sample:true,title:t('El día que abrimos'),meta:t('Una fecha que recuerdes'),src:V+'fachada.webp'},{id:'e2',kind:'video',sample:true,poster:V+'terraza-noche.webp',src:V+'terraza-noche-clip.mp4',title:t('Una noche de verano'),meta:t('Un vídeo corto, sin sonido')},{id:'e3',title:t('Una nota'),text:t('Lo que alguien os escribió, tal cual.')}]);
      at.append(sample.node)}).catch(()=>{});
  }
  async function box(){
    const at=doc.querySelector(PANEL);if(!at||at.dataset.lcBox)return;at.dataset.lcBox='1';
    try{await words()}catch{delete at.dataset.lcBox;return}if(!at.isConnected||at.querySelector('[data-lc-toggle]'))return;
    const I=root.RestaurantIdiomas,mk=(t,c)=>{const n=doc.createElement(t);if(c)n.className=c;return n},w=mk('label','mem-field mem-check'),i=mk('input'),s=mk('span'),n=mk('p','mem-preset-note'),ex=mk('div'),en=mk('p','mem-preset-note');
    w.dataset.lcToggle='1';ex.dataset.lcExample='1';ex.hidden=true;i.type='checkbox';i.checked=cfg('modules.memories.rope')===true;i.dataset.path='modules.memories.rope';ex.append(en);
    const say=()=>{s.textContent=I.t('La Cuerda de la Casa');n.textContent=I.t('Cuelga estos mismos recuerdos de una cuerda, con pinzas. Si la quitas, vuelve la presentación elegida arriba.');en.textContent=I.t('Ejemplo. Todavía no tienes recuerdos: así se verán los tuyos. Esto no sale en tu web.')};
    say();const off=I.onChange(()=>{if(!w.isConnected)return off();say();sample?.destroy();sample=null;example()});
    i.addEventListener('change',()=>{root.RestaurantStudioConfig.set('modules.memories.rope',i.checked);if(i.checked)rope().catch(()=>{});example()});
    w.append(i,s);at.append(w,n,ex);example();
  }
  /* el panel de la entrada vive en la pestaña de Reservas y solo se descarga al abrirla */
  let making=false;
  function desk(){
    const at=doc.querySelector('#studio .rvs-panel');if(!at||at.hidden||making||at.querySelector('.les'))return;making=true;
    ticketFiles().then(()=>js('la-entrada-studio.js',()=>root.RestaurantEntradaStudio)).then(()=>root.RestaurantEntradaStudio.mount(at,{logo,photo})).catch(()=>{}).finally(()=>{making=false});
  }
  const mo=new root.MutationObserver(()=>{box();desk()}),studio=()=>doc.querySelector('.studio')||doc.body;mo.observe(studio(),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});box();desk();
  const check=()=>{if(wants()&&!root.RestaurantMemoriesEngine?.presets().includes('house-rope'))rope().catch(()=>{});const i=doc.querySelector('[data-lc-toggle] input');if(i)i.checked=cfg('modules.memories.rope')===true;example()};
  doc.addEventListener('restaurant:config-applied',check);check();

  /* ───────── la entrada ───────── */
  let ticket=null,watch=null,seq=0;
  const drop=()=>{watch?.disconnect();watch=null;ticket?.destroy();ticket=null};
  async function reservation(d){
    const my=++seq;drop();if(!d||!['confirmed','requested'].includes(d.status))return;
    await ticketFiles();
    const card=doc.querySelector('#reservations .rv-card');if(my!==seq||!card)return;const id=card.dataset.rvTable;
    const mine=photo();
    ticket=root.RestaurantEntrada.mount(card,{reservation:d,brand:txt(cfg('brand.name')),logo:logo(),accent:cfg('brand.accent'),style:cfg('modules.entrada'),photo:mine,tz:txt(cfg('modules.momentos.schedule.tz'))||undefined});if(!ticket)return;
    /* si se elige otra mesa o se deja la reserva, la entrada se va con ella */
    const badge=card.querySelector('.rv-badge');watch=new root.MutationObserver(()=>{if(card.dataset.rvTable!==id||card.hidden||badge&&!/is-(confirmed|requested)/.test(badge.className))drop()});
    watch.observe(card,{attributes:true,attributeFilter:['data-rv-table','hidden']});if(badge)watch.observe(badge,{attributes:true,attributeFilter:['class']});
  }
  /* la foto de ambiente que subió el local; si no hay, la entrada usa una de la plataforma y lo dice */
  function photo(){for(const m of [cfg('media.atmosphere'),cfg('media.hero')])if(m&&m.cloudPath&&m.type!=='video'&&txt(m.url))return {src:txt(m.url),own:true};return null}
  /* el logotipo que ya enseña la cabecera de la web */
  function logo(){return cfg('media.logo.cloudPath')||cfg('media.logo.url')?doc.querySelector('.brand-visual img')?.currentSrc||doc.querySelector('.brand-visual img')?.src||'':''}
  root.RestaurantEntradaCuerda={reservation,rope,state:()=>({ticket:ticket?.state()||null,rope:!!root.RestaurantMemoriesEngine?.presets().includes('house-rope')})};
})(window);
