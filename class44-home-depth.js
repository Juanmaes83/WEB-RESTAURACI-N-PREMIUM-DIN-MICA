/* CLASS 44 — Profundidad (capas) para las fotos de la home: Origen, Atmósfera y Chef.
   Estilo de «Media motion» `depth`. Cada foto de demo tiene tres planos (fondo, medio y primer plano)
   hechos con Nano Banana 3 por el método híbrido de la Visita inmersiva (scripts/home-depth): quietos
   reproducen la foto, y al hacer scroll (y con el ratón, en ordenador) se separan con suavidad.
   Reglas:
   · sólo si la sección muestra la foto de demo para la que existen capas; con una foto propia del
     restaurante no se toca nada (queda la foto tal cual, data-depth="own-media");
   · con movimiento reducido no se descarga ninguna capa (data-depth="reduced");
   · las capas sólo se piden cuando la sección se acerca a la pantalla, y el bucle de animación sólo
     corre mientras alguna sección con capas está a la vista. */
(() => {
  'use strict';
  if(window.RestaurantHomeDepth)return;
  const root=document.documentElement;
  const IV='assets/immersive-visit/',HD='assets/home-depth/';
  /* depth: cuánto se mueve cada plano respecto al marco (fondo, medio, primer plano), en % del plano. */
  const PACKS={
    origin:{match:['5e88ce28-a269-420c-ac0f-fbaf6f0c7573'],layers:[HD+'origen-fondo.webp',HD+'origen-medio.webp',HD+'origen-primer.webp']},
    /* La Atmósfera tiene su propia copia (assets/home-depth/atmosfera*): si usara las fotos de la Visita
       inmersiva, la home las descargaría aunque la visita esté apagada (la Class 43 promete que no). La
       foto de la visita sigue reconociéndose por si alguien la elige en el Studio. */
    atmosphere:{match:[HD+'atmosfera.webp',IV+'terraza.webp'],layers:[HD+'atmosfera-fondo.webp',HD+'atmosfera-medio.webp',HD+'atmosfera-primer.webp']},
    chef:{match:['7aca7ce4-b18c-49b5-a54c-c64cae3aefbc'],layers:[HD+'chef-fondo.webp',HD+'chef-medio.webp',HD+'chef-primer.webp']}
  };
  const SCROLL=[1,-1.2,-3.2],POINTER=[-.5,.35,.7],SCALE=1.08,EASE=.12;   /* escala 1,08 → margen ±4 %; máximo 3,2 + 0,7 */
  const KEYS=Object.keys(PACKS);
  const cap=k=>k[0].toUpperCase()+k.slice(1);
  const cfg=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const preset=k=>root.dataset['media'+cap(k)]||cfg('motion.media.'+k)||'';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer=matchMedia('(pointer:fine)');
  const hosts={};          /* key → {host,status,stack,imgs,src,cur:{s,mx,my},tgt:{mx,my},visible} */
  let near=null,seen=null,raf=0;

  const hostOf=k=>document.querySelector(`[data-media-host="${k}"]`);
  const baseOf=h=>h?.querySelector(':scope > .section-media-element');
  const srcOf=el=>el?.tagName==='IMG'?(el.getAttribute('src')||''):'';
  const matches=(k,src)=>!!src&&PACKS[k].match.some(m=>src.includes(m));

  function setStatus(k,status){const h=hosts[k];h.status=status;h.host.dataset.depth=status}
  function teardown(k,status){
    const h=hosts[k];if(!h)return;
    h.stack?.remove();h.stack=null;h.imgs=[];h.src='';
    near?.unobserve(h.host);seen?.unobserve(h.host);h.visible=false;
    if(status)setStatus(k,status);else{delete h.host.dataset.depth;h.status='off'}
  }
  /* El montón de capas copia la caja de la foto base (las hojas de estilo la hacen más alta que el
     marco y la suben un 5 %), así quieto coincide con ella. */
  function fit(k){
    const h=hosts[k],base=baseOf(h.host);if(!h.stack||!base)return;
    /* El marco fijo de la foto (el de la hoja de estilos), no el del momento: el director de movimiento puede
       estar animando la foto base (parallax, zoom) y las capas ya tienen su propio movimiento. */
    const cs=getComputedStyle(base),inline=base.style.transform;base.style.transform='';
    const tf=getComputedStyle(base).transform;base.style.transform=inline;
    Object.assign(h.stack.style,{left:base.offsetLeft+'px',top:base.offsetTop+'px',width:base.offsetWidth+'px',height:base.offsetHeight+'px',transform:tf==='none'?'':tf});
    h.imgs.forEach(img=>{img.style.objectFit=cs.objectFit||'cover';img.style.objectPosition=cs.objectPosition||'50% 50%'});
  }
  /* Calma: las capas se piden cuando el hilo principal está libre y se muestran sin un dedo en la pantalla.
     Decodificar y pintar tres capas grandes justo durante un toque puede convertir el toque en una pulsación
     larga, y entonces Chrome no genera el clic (la puerta móvil lo detectó con «Descubrir plato» en móvil). */
  let fingers=0,lastTouch=-1e9;
  const touchOpts={passive:true,capture:true};
  addEventListener('touchstart',e=>{fingers=e.touches.length},touchOpts);
  ['touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{fingers=e.touches.length;lastTouch=performance.now()},touchOpts));
  const idle=cb=>'requestIdleCallback' in window?requestIdleCallback(cb,{timeout:900}):setTimeout(cb,120);
  const whenCalm=cb=>{if(fingers>0||performance.now()-lastTouch<300){setTimeout(()=>whenCalm(cb),120);return}cb()};
  function build(k){
    const h=hosts[k];if(h.stack)return;
    setStatus(k,'loading');
    const stack=document.createElement('div');stack.className='depth-stack';stack.setAttribute('aria-hidden','true');
    const imgs=PACKS[k].layers.map((src,i)=>{const img=document.createElement('img');img.alt='';img.decoding='async';img.draggable=false;img.className='depth-layer depth-layer-'+['fondo','medio','primer'][i];img.src=src;stack.appendChild(img);return img});
    h.stack=stack;h.imgs=imgs;h.host.appendChild(stack);fit(k);
    const token=stack;
    Promise.all(imgs.map(img=>img.decode?img.decode():new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko}))).then(()=>whenCalm(()=>{
      if(hosts[k].stack!==token)return;
      setStatus(k,'ready');h.cur={s:progressOf(h.host),mx:0,my:0};paint(k);seen.observe(h.host);
    })).catch(()=>{if(hosts[k].stack===token)teardown(k,'error')});
  }
  function progressOf(host){
    const r=host.getBoundingClientRect(),vh=innerHeight||1;
    return Math.max(-1,Math.min(1,((vh-r.top)/(vh+r.height))*2-1));
  }
  function paint(k){
    const h=hosts[k],{s,mx,my}=h.cur;
    h.imgs.forEach((img,i)=>{
      const x=mx*POINTER[i],y=s*SCROLL[i]+my*POINTER[i]*.6;
      img.style.transform=`translate3d(${x.toFixed(3)}%,${y.toFixed(3)}%,0) scale(${SCALE})`;
    });
  }
  function frame(){
    raf=0;let moving=false;
    KEYS.forEach(k=>{
      const h=hosts[k];if(!h||h.status!=='ready'||!h.visible)return;
      const s=progressOf(h.host),c=h.cur,t=h.tgt;
      c.s+=(s-c.s)*EASE;c.mx+=(t.mx-c.mx)*EASE;c.my+=(t.my-c.my)*EASE;
      paint(k);
      if(Math.abs(s-c.s)>.0005||Math.abs(t.mx-c.mx)>.0005||Math.abs(t.my-c.my)>.0005)moving=true;
    });
    if(moving)kick();
  }
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};

  function refresh(k){
    const host=hostOf(k);
    if(!host){if(hosts[k])hosts[k].host=null;return}
    if(!hosts[k]||hosts[k].host!==host){if(hosts[k]?.host)teardown(k);hosts[k]={host,status:'off',stack:null,imgs:[],src:'',cur:{s:0,mx:0,my:0},tgt:{mx:0,my:0},visible:false};watch(k)}
    const h=hosts[k],base=baseOf(host),src=srcOf(base);
    if(preset(k)!=='depth'){teardown(k);return}
    if(!matches(k,src)){teardown(k,'own-media');return}
    if(reduced.matches){teardown(k,'reduced');return}
    if(h.stack&&h.src===src&&host.contains(h.stack)){fit(k);return}
    if(h.stack)teardown(k);
    h.src=src;setStatus(k,'waiting');near.observe(host);
  }
  const refreshAll=()=>KEYS.forEach(refresh);
  /* app-v4 vuelve a pintar el host (innerHTML='') al cambiar la foto o el idioma. */
  function watch(k){
    const h=hosts[k];
    new MutationObserver(()=>{if(!h.host.isConnected)return;if(h.stack&&!h.host.contains(h.stack)){h.stack=null;h.imgs=[]}queueMicrotask(()=>refresh(k))}).observe(h.host,{childList:true});
    h.host.addEventListener('pointermove',e=>{
      if(!finePointer.matches||h.status!=='ready')return;
      const r=h.host.getBoundingClientRect();
      h.tgt.mx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width)*2-1));h.tgt.my=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height)*2-1));kick();
    });
    h.host.addEventListener('pointerleave',()=>{h.tgt.mx=0;h.tgt.my=0;kick()});
  }

  const keyOf=host=>KEYS.find(k=>hosts[k]?.host===host);
  near=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting)return;const k=keyOf(e.target);if(!k)return;near.unobserve(e.target);
    idle(()=>whenCalm(()=>{if(hosts[k]?.status==='waiting')build(k)}));
  }),{rootMargin:'400px 0px'});
  seen=new IntersectionObserver(entries=>entries.forEach(e=>{const k=keyOf(e.target);if(!k)return;hosts[k].visible=e.isIntersecting;if(e.isIntersecting)kick()}));

  addEventListener('scroll',kick,{passive:true});
  addEventListener('resize',()=>{KEYS.forEach(k=>hosts[k]?.stack&&fit(k));kick()});
  addEventListener('restaurant:motion-change',()=>setTimeout(refreshAll,0));
  document.addEventListener('restaurant:config-applied',()=>setTimeout(refreshAll,0));
  reduced.addEventListener?.('change',refreshAll);

  window.RestaurantHomeDepth={
    packs:PACKS,
    refresh:refreshAll,
    state:()=>Object.fromEntries(KEYS.map(k=>{const h=hosts[k];return [k,{preset:preset(k),status:h?.status||'off',visible:!!h?.visible,
      layers:(h?.imgs||[]).map(img=>({src:img.getAttribute('src'),transform:img.style.transform,loaded:img.complete&&img.naturalWidth>0}))}]}))
  };
  refreshAll();
  root.dataset.homeDepth='ready';
})();
