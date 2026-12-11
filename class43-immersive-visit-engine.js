/* CLASS 43 — VISITA INMERSIVA · MOTOR

   Una sección antes de «Visita»: portada ligera con la foto de la primera zona y
   «Explorar el restaurante». Dentro, una escena por zona (fachada, sala, terraza…):
     · escena EN CAPAS (paquete registrado a la foto: fondo, intermedio, primer plano):
       los planos cercanos se desplazan más con el puntero o el dedo, y el desplazamiento
       de la página acerca la escena a su punto de interés;
     · escena FIJA (sólo foto): el mismo avance leve, sin capas;
     · PASO POR EL PORTAL: si la zona declara un hueco (la puerta de la fachada), la escena
       se acerca a ese hueco y la siguiente aparece a través de él;
     · índice de zonas, anterior/siguiente, salir y «Reservar» siempre a mano (usa el
       mismo `.reserve-open` de la web: el diálogo de reserva o el módulo Reservas).
   PERCEPTIBLE (corte M): el desplazamiento de la página hace un DOLLY (los planos cercanos
   crecen más que los lejanos), sin puntero una DERIVA lenta enseña la profundidad (móvil),
   el fondo se desenfoca (profundidad de campo) y el PORTAL se cruza en dos tiempos: la escena
   se acerca al hueco mientras el resto se oscurece y la siguiente se abre desde él y enfoca.
   El movimiento corre en un bucle rAF sólo con la visita abierta, a la vista y la pestaña
   activa; los valores se suavizan en JS (sin transiciones CSS que lo retrasen).
   Teclado: flechas, Inicio/Fin, Escape sale. Movimiento reducido: sin movimiento ni
   transiciones. Una capa que no carga deja la escena en su foto original.
   Apagado: sin DOM ni escuchas, y el cargador no descarga este archivo. Las fotos se piden
   al acercarse (sólo la portada); al entrar, la zona actual y como máximo la siguiente. */
(() => {
  'use strict';
  const M=()=>window.RestaurantImmersiveVisitModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  if(!M()||window.RestaurantImmersiveVisit)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reducedQ=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const KEY='modules.immersiveVisit';

  let s=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let open=false,index=0,near=false,io=null,anim=[],busy=false,raf=0,ptr={x:0,y:0},dolly=0,from='';
  /* movimiento suavizado: lo que se pinta (cur) persigue al objetivo (puntero o deriva, dolly) */
  let cur={x:0,y:0,d:0},ptrAt=-1e9,inView=false,stageIO=null,looping=false,t0=0;
  const POINTER_HOLD=2200;         // ms que manda el puntero tras moverse; luego vuelve la deriva
  const urls=new Map();          // clave de medio → url resuelta
  const failed=new Set();        // escenas cuyas capas no cargaron (quedan en su foto)

  const reduced=()=>reducedQ.matches;
  const tour=()=>M().tour(s);
  const scene=()=>tour()[index]||null;
  const say=t=>{if(refs.live){refs.live.textContent='';requestAnimationFrame(()=>{if(refs.live)refs.live.textContent=t})}};
  const mkey=m=>m?(m.ref?`ref:${m.ref}`:`src:${m.src}`):'';
  async function resolve(m){
    if(!m)return '';
    const k=mkey(m);if(urls.has(k))return urls.get(k);
    let u='';
    if(m.ref){try{u=await lib()?.url?.(m.ref)||''}catch{}}
    u=u||m.src||'';urls.set(k,u);return u;
  }

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const sec=el('section','ivs');sec.id='immersive-visit';sec.setAttribute('aria-labelledby','ivs-title');
    sec.innerHTML=`<div class="ivs-inner">
  <header class="ivs-head"><p class="ivs-eyebrow"></p><h2 class="ivs-title" id="ivs-title"></h2><p class="ivs-lead"></p><p class="ivs-demo" hidden></p></header>
  <div class="ivs-viewer" role="region" aria-roledescription="visita">
    <div class="ivs-cover"><img class="ivs-cover-img" alt="" decoding="async"><button type="button" class="ivs-btn ivs-primary ivs-explore"></button></div>
    <div class="ivs-stage" tabindex="0" hidden><div class="ivs-scene is-on" data-slot="a"></div><div class="ivs-scene" data-slot="b" aria-hidden="true"></div></div>
    <div class="ivs-ui" hidden>
      <nav class="ivs-index"></nav>
      <div class="ivs-card"><p class="ivs-kicker"></p><h3 class="ivs-name"></h3><p class="ivs-text"></p>
        <div class="ivs-actions"><button type="button" class="ivs-btn ivs-primary ivs-cta"></button><a class="ivs-btn ivs-link" hidden></a></div></div>
      <div class="ivs-controls">
        <button type="button" class="ivs-btn ivs-round" data-ivs-act="prev"><span aria-hidden="true">←</span></button>
        <span class="ivs-count"></span>
        <button type="button" class="ivs-btn ivs-round" data-ivs-act="next"><span aria-hidden="true">→</span></button>
        <button type="button" class="ivs-btn ivs-reserve reserve-open" data-ivs-act="reserve"></button>
        <button type="button" class="ivs-btn ivs-ghost" data-ivs-act="exit"></button>
      </div>
      <p class="ivs-hint"></p>
    </div>
  </div>
  <p class="ivs-live" aria-live="polite"></p>
</div>`;
    const q=c=>$(c,sec);
    refs={sec,eyebrow:q('.ivs-eyebrow'),title:q('.ivs-title'),lead:q('.ivs-lead'),demo:q('.ivs-demo'),viewer:q('.ivs-viewer'),
      cover:q('.ivs-cover'),coverImg:q('.ivs-cover-img'),explore:q('.ivs-explore'),stage:q('.ivs-stage'),
      slots:$$('.ivs-scene',sec),ui:q('.ivs-ui'),index:q('.ivs-index'),kicker:q('.ivs-kicker'),name:q('.ivs-name'),text:q('.ivs-text'),
      cta:q('.ivs-cta'),link:q('.ivs-link'),prev:q('[data-ivs-act="prev"]'),next:q('[data-ivs-act="next"]'),count:q('.ivs-count'),
      reserve:q('[data-ivs-act="reserve"]'),exit:q('[data-ivs-act="exit"]'),hint:q('.ivs-hint'),live:q('.ivs-live')};
    const anchor=document.getElementById('visit');
    if(anchor?.parentNode)anchor.parentNode.insertBefore(sec,anchor);else ($('main')||document.body).append(sec);
    sec.addEventListener('click',onClick);
    sec.addEventListener('keydown',onKey);
    refs.stage.insertAdjacentHTML('beforeend','<div class="ivs-veil" aria-hidden="true"></div>');
    refs.veil=$('.ivs-veil',refs.stage);
    refs.stage.addEventListener('pointermove',onPointer);
    refs.stage.addEventListener('pointerleave',()=>{if(reduced())return;ptr={x:0,y:0};ptrAt=performance.now()-POINTER_HOLD+600;tick()});
    stageIO=new IntersectionObserver(es=>{inView=es.some(e=>e.isIntersecting);tick()},{threshold:0});
    stageIO.observe(refs.stage);
    document.addEventListener('visibilitychange',tick);
    addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',onScroll);
    reducedQ.addEventListener?.('change',onReduced);
    io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!near){near=true;loadCover()}},{rootMargin:'700px 0px'});
    io.observe(sec);
    mounted=true;root.dataset.immersiveVisit='ready';
  }
  function unmount(){
    if(!mounted)return;
    stopAnims();cancelAnimationFrame(raf);looping=false;io?.disconnect();io=null;stageIO?.disconnect();stageIO=null;
    document.removeEventListener('visibilitychange',tick);
    removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);
    reducedQ.removeEventListener?.('change',onReduced);
    refs.sec?.remove();refs={};mounted=false;near=false;open=false;signature='';urls.clear();failed.clear();
    delete root.dataset.immersiveVisit;
  }

  /* ------------------------------------------------------------------ pintado */
  function paintTexts(){
    refs.eyebrow.textContent=s.eyebrow;refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.demo.textContent=s.labels.demo;refs.demo.hidden=!s.demoMedia;
    refs.viewer.setAttribute('aria-label',s.title);
    refs.explore.textContent=s.labels.explore;
    refs.index.setAttribute('aria-label',s.labels.index);
    refs.prev.setAttribute('aria-label',s.labels.prev);refs.next.setAttribute('aria-label',s.labels.next);
    refs.reserve.textContent=s.labels.reserve;refs.exit.textContent=s.labels.exit;refs.hint.textContent=s.labels.hint;
    refs.sec.classList.toggle('is-reduced',reduced());
  }
  function paintIndex(){
    refs.index.replaceChildren(...tour().map((x,i)=>{
      const b=el('button','ivs-zone',x.name);b.type='button';b.dataset.ivsGo=String(i);b.dataset.ivsZone=x.zone;
      if(i===index)b.setAttribute('aria-current','step');
      return b;
    }));
  }
  function paintCard(){
    const x=scene(),n=tour().length;if(!x)return;
    refs.kicker.textContent=x.kicker||M().ZONE_LABELS[x.zone]||'';refs.kicker.hidden=!refs.kicker.textContent;
    refs.name.textContent=x.name;refs.text.textContent=x.text;refs.text.hidden=!x.text;
    refs.count.textContent=`${index+1} ${s.labels.of} ${n}`;
    refs.prev.disabled=index===0;refs.next.disabled=index>=n-1;
    const nx=tour()[index+1];
    const a=x.cta.action;
    refs.cta.classList.toggle('reserve-open',a==='reserve');
    refs.cta.dataset.ivsCta=a;
    if(a==='none'||(a==='next'&&!nx)){refs.cta.hidden=true}
    else{
      refs.cta.hidden=false;
      refs.cta.textContent=x.cta.label||(a==='next'?`${s.labels.next}: ${nx.name}`:a==='reserve'?s.labels.reserve:x.name);
    }
    if(x.link){refs.link.hidden=false;refs.link.textContent=x.link.label;refs.link.href=x.link.href;
      const ext=/^https?:/i.test(x.link.href);refs.link.target=ext?'_blank':'';refs.link.rel=ext?'noopener':''}
    else refs.link.hidden=true;
    $$('.ivs-zone',refs.index).forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    refs.stage.setAttribute('aria-label',`${x.name} · ${index+1} ${s.labels.of} ${n}`);
  }

  /* una escena en un hueco: capas si el paquete manda (y no ha fallado), foto si no */
  async function fill(slot,x){
    slot.replaceChildren();slot.dataset.scene=x.id;slot.dataset.zone=x.zone;
    const layered=x.layered&&!failed.has(x.id);
    slot.dataset.mode=layered?'layers':'photo';
    const pos=`${(x.focus.x*100).toFixed(1)}% ${(x.focus.y*100).toFixed(1)}%`;
    const list=layered?x.layers:[{role:'foto',media:x.photo,depth:.35}];
    const imgs=await Promise.all(list.map(async l=>{
      const img=el('img','ivs-layer');img.alt='';img.decoding='async';img.draggable=false;
      img.dataset.role=l.role;img.dataset.depth=String(l.depth);img.style.objectPosition=pos;
      const u=await resolve(l.media);if(u)img.src=u;
      return img;
    }));
    slot.append(...imgs);
    if(layered){
      /* una capa que no carga deja la escena en su foto original */
      const ok=await Promise.all(imgs.map(i=>i.decode?.().then(()=>true,()=>false)??Promise.resolve(true)));
      if(ok.includes(false)&&x.photo){failed.add(x.id);return fill(slot,x)}
    }else await imgs[0]?.decode?.().catch(()=>{});
    tick();
  }
  const slotOn=()=>refs.slots.find(n=>n.classList.contains('is-on'));
  const slotOff=()=>refs.slots.find(n=>!n.classList.contains('is-on'));

  /* precarga: como máximo la zona siguiente */
  function preloadNext(){
    const nx=tour()[index+1];if(!nx||!near)return;
    M().mediaFor(failed.has(nx.id)?{photo:nx.photo}:nx).forEach(async m=>{const u=await resolve(m);if(u){const i=new Image();i.decoding='async';i.src=u}});
  }
  async function loadCover(){
    const x=tour()[0];if(!x)return;
    const m=x.photo||x.layers[0]?.media;const u=await resolve(m);
    if(mounted&&u){refs.coverImg.src=u;refs.coverImg.style.objectPosition=`${x.focus.x*100}% ${x.focus.y*100}%`}
  }

  /* ------------------------------------------------------------------ movimiento */
  /* objetivo del movimiento: el puntero si se movió hace poco; si no, la deriva (si está activa) */
  const pointerLed=now=>now-ptrAt<POINTER_HOLD;
  function target(now){
    if(reduced())return {x:0,y:0,d:0};
    const led=pointerLed(now);
    const p=led?ptr:(s.drift?M().drift(now-t0):{x:0,y:0});
    return {x:p.x,y:p.y,d:dolly};
  }
  /* pinta un fotograma; devuelve true si aún se mueve (para seguir el bucle) */
  function paint(now){
    const on=slotOn(),x=tour().find(t=>t.id===on?.dataset.scene);if(!x)return false;
    const g=target(now),still=reduced();
    const a=still?1:.12;                            // suavizado por fotograma
    cur={x:cur.x+(g.x-cur.x)*a,y:cur.y+(g.y-cur.y)*a,d:cur.d+(g.d-cur.d)*a};
    const k=M().intensityOf(s,x),w=refs.stage.clientWidth||1280,focus=x.focus;
    const dof=s.depthOfField&&on.dataset.mode==='layers'&&!still;
    $$('.ivs-layer',on).forEach(img=>{
      const depth=Number(img.dataset.depth)||0;
      const m=M().layerMotion({depth,px:cur.x,py:cur.y,dolly:cur.d,intensity:k,focus,width:w});
      img.style.transform=`translate3d(${m.x}px,${m.y}px,0) scale(${m.scale})`;
      const b=dof?M().blurOf({depth,dolly:cur.d,intensity:k}):0;
      const f=b>.05?`blur(${b.toFixed(1)}px)`:'';
      if(img.dataset.blur!==f){img.dataset.blur=f;img.style.filter=f}
    });
    const moving=Math.abs(g.x-cur.x)+Math.abs(g.y-cur.y)+Math.abs(g.d-cur.d)>.0015;
    return !still&&(moving||(!pointerLed(now)&&s.drift)||pointerLed(now));
  }
  /* bucle sólo con la visita abierta, la escena a la vista y la pestaña activa */
  function tick(){
    if(!mounted||!open)return;
    if(looping)return;
    looping=true;
    const step=now=>{
      if(!mounted||!open){looping=false;return}
      const more=paint(now);
      if(more&&inView&&!document.hidden){raf=requestAnimationFrame(step)}else looping=false;
    };
    raf=requestAnimationFrame(step);
  }
  function onPointer(e){
    if(reduced())return;
    const r=refs.stage.getBoundingClientRect();
    ptr={x:Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width)*2-1)),y:Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height)*2-1))};
    ptrAt=performance.now();
    tick();
  }
  /* dolly guiado por el desplazamiento: 0 cuando la escena asoma por abajo, 1 cuando su borde
     inferior llega arriba; suavizado (smoothstep) para que el avance se note en el centro */
  function onScroll(){
    if(!open||!refs.stage)return;
    const r=refs.stage.getBoundingClientRect(),vh=innerHeight||1;
    const t=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
    dolly=t*t*(3-2*t);
    tick();
  }
  function onReduced(){if(!mounted)return;refs.sec.classList.toggle('is-reduced',reduced());if(reduced())stopAnims();tick()}
  function stopAnims(){anim.forEach(a=>a.cancel?.());anim=[];busy=false;refs.sec?.classList.remove('is-moving')}

  /* ------------------------------------------------------------------ recorrido */
  async function enter(at){
    if(!mounted)return;
    open=true;from=from||'explore';t0=performance.now();
    refs.cover.hidden=true;refs.stage.hidden=false;refs.ui.hidden=false;refs.sec.classList.add('is-open');
    index=Math.max(0,Math.min(tour().length-1,at??Math.max(0,M().indexOf(s,s.start))));
    paintIndex();paintCard();
    /* el foco se mueve en cuanto aparece la interfaz, no cuando termina de cargar la foto:
       con red lenta el teclado no se queda en un botón que ya no existe («Explorar») */
    if(s.mode==='free')($('.ivs-zone[aria-current]',refs.index)||refs.stage).focus({preventScroll:true});
    else refs.stage.focus({preventScroll:true});
    const on=slotOn();await fill(on,scene());
    if(!mounted||!open)return;
    preloadNext();onScroll();
    say(`${scene().name}. ${index+1} ${s.labels.of} ${tour().length}`);
  }
  function exit(){
    if(!open)return;
    stopAnims();open=false;
    refs.stage.hidden=true;refs.ui.hidden=true;refs.cover.hidden=false;refs.sec.classList.remove('is-open');
    refs.explore.focus({preventScroll:true});
  }
  async function go(i,{via}={}){
    if(!mounted)return;
    if(!open)return enter(i);
    const n=tour().length;i=Math.max(0,Math.min(n-1,i));
    if(i===index||busy)return;
    const prevScene=scene(),forward=i>index;
    /* ocupado desde YA (también mientras se decodifica la zona que entra): un segundo
       clic o tecla en ese intervalo no puede arrancar otra transición a medias */
    busy=true;refs.sec.classList.add('is-moving');
    reveal();
    index=i;paintCard();
    const on=slotOn(),off=slotOff();
    await fill(off,scene());
    if(!mounted)return;
    if(!open){busy=false;refs.sec.classList.remove('is-moving');off.replaceChildren();return}   // salió mientras cargaba
    const portal=forward&&i===tour().indexOf(prevScene)+1&&prevScene.portal;
    refs.sec.dataset.ivsVia=via||(portal?'portal':'fade');
    cur={x:0,y:0,d:cur.d};ptr={x:0,y:0};       // la escena nueva arranca centrada
    if(reduced()){
      on.classList.remove('is-on');on.setAttribute('aria-hidden','true');off.classList.add('is-on');off.removeAttribute('aria-hidden');
      busy=false;refs.sec.classList.remove('is-moving');
    }else{
      off.classList.add('is-incoming');
      if(portal){
        /* dos tiempos: ACERCARSE al hueco (el resto se oscurece; por el hueco ya se ve la zona
           siguiente) y CRUZAR (la siguiente se abre desde el hueco agrandado y enfoca) */
        /* el hueco, del encuadre de la foto al del marco (en móvil la foto se recorta) */
        const ref=$('.ivs-layer',on),sr=refs.stage.getBoundingClientRect();
        const geo={imageRatio:ref?.naturalWidth?ref.naturalWidth/ref.naturalHeight:16/9,frameRatio:sr.width/Math.max(1,sr.height),focus:prevScene.focus};
        /* el hueco fuera del marco (móvil): primero la cámara se desliza hasta la puerta */
        const pan=M().portalFocus(prevScene.portal,geo);
        if(pan){
          const to=`${(pan.x*100).toFixed(1)}% ${(pan.y*100).toFixed(1)}%`;
          anim=$$('.ivs-layer',on).map(i=>i.animate([{objectPosition:getComputedStyle(i).objectPosition},{objectPosition:to}],{duration:520,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}));
          await Promise.all(anim.map(a=>a.finished.catch(()=>{})));
          geo.focus=pan;refs.sec.dataset.ivsPan=to;
        }else delete refs.sec.dataset.ivsPan;
        const p=M().toFrame(prevScene.portal,geo);
        const P=M().portalPlan(p),sp=P.split,ease='cubic-bezier(.55,0,.25,1)';
        refs.sec.dataset.ivsPortal=JSON.stringify(p);
        const grown=M().portalClip({...p,w:p.w*P.approach,h:p.h*P.approach});
        on.style.transformOrigin=`${p.x*100}% ${p.y*100}%`;
        off.style.transformOrigin=`${p.x*100}% ${p.y*100}%`;
        refs.veil.style.setProperty('--ivs-px',`${p.x*100}%`);refs.veil.style.setProperty('--ivs-py',`${p.y*100}%`);
        refs.veil.style.setProperty('--ivs-pw',`${p.w*100}%`);refs.veil.style.setProperty('--ivs-ph',`${p.h*100}%`);
        anim=[
          on.animate([{transform:'scale(1)',opacity:1,filter:'blur(0px)'},
            {offset:sp,transform:`scale(${P.approach})`,opacity:1,filter:'blur(0px)'},
            {transform:`scale(${P.through})`,opacity:0,filter:'blur(3px)'}],{duration:P.duration,easing:ease,fill:'forwards'}),
          off.animate([{clipPath:M().portalClip(p),transform:'scale(1.22)',filter:'blur(5px) brightness(1.18)'},
            {offset:sp,clipPath:grown,transform:'scale(1.16)',filter:'blur(4px) brightness(1.15)'},
            {clipPath:'inset(0% 0% 0% 0%)',transform:'scale(1)',filter:'blur(0px) brightness(1)'}],{duration:P.duration,easing:ease,fill:'forwards'}),
          refs.veil.animate([{opacity:0},{offset:sp,opacity:1},{offset:Math.min(.92,sp+.3),opacity:.55},{opacity:0}],{duration:P.duration,easing:'ease-in-out',fill:'forwards'}),
          ...anim
        ];
      }else{
        /* fundido con avance: la escena que sale se acerca y se apaga; la nueva llega desenfocada y enfoca */
        anim=[
          on.animate([{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:0,transform:`scale(${forward?1.07:.95})`,filter:'blur(3px)'}],{duration:640,easing:'ease',fill:'forwards'}),
          off.animate([{opacity:0,transform:`scale(${forward?1.1:.94})`,filter:'blur(6px)'},{opacity:1,transform:'scale(1)',filter:'blur(0px)'}],{duration:820,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'})
        ];
      }
      await Promise.all(anim.map(a=>a.finished.catch(()=>{})));
      anim.forEach(a=>a.cancel());anim=[];
      on.style.transformOrigin='';off.style.transformOrigin='';
      on.classList.remove('is-on');on.setAttribute('aria-hidden','true');off.classList.remove('is-incoming');off.classList.add('is-on');off.removeAttribute('aria-hidden');
      busy=false;refs.sec.classList.remove('is-moving');
    }
    on.replaceChildren();
    preloadNext();tick();
    say(`${scene().name}. ${index+1} ${s.labels.of} ${tour().length}`);
  }

  /* En móvil la interfaz va debajo de la escena: tras tocar «Siguiente» la escena puede
     haber quedado por encima del borde y el cambio no se vería. Se trae a la vista (bajo la
     barra fija de la web) sólo si hace falta. */
  function reveal(){
    const r=refs.stage.getBoundingClientRect(),bar=Math.min(120,(document.querySelector('.topbar,header')?.getBoundingClientRect().bottom||0)+8);
    if(r.top<bar-1)scrollBy({top:r.top-bar,behavior:reduced()?'auto':'smooth'});
  }

  /* ------------------------------------------------------------------ eventos */
  function onClick(e){
    if(e.target.closest('.ivs-explore')){from='explore';enter();return}
    const z=e.target.closest('[data-ivs-go]');if(z){go(Number(z.dataset.ivsGo),{via:'index'});return}
    const cta=e.target.closest('.ivs-cta');
    if(cta){const a=scene()?.cta;if(!a)return;
      if(a.action==='next')go(index+1);
      else if(a.action==='reserve')reserve(cta);
      else if((a.action==='section'||a.action==='url')&&a.href){if(a.href.startsWith('#'))document.querySelector(a.href)?.scrollIntoView({behavior:reduced()?'auto':'smooth'});else window.open(a.href,'_blank','noopener')}
      return}
    const b=e.target.closest('[data-ivs-act]');if(!b)return;
    const act=b.dataset.ivsAct;
    if(act==='prev')go(index-1);else if(act==='next')go(index+1);else if(act==='exit')exit();else if(act==='reserve')reserve(b);
  }
  /* «Reservar»: si el módulo Reservas está en la página, ya lo ha atendido (escucha
     `.reserve-open` en captura y para el evento). Si no, lo mismo que el `.reserve-open` de la
     web, que sólo enlaza los botones que existían al arrancar: el enlace de reserva
     configurado o el diálogo de reserva. */
  function reserve(from){
    const url=String(cfg()?.get?.('visit.bookingUrl')||'');
    if(url&&url!=='#'&&/^https?:/i.test(url)){window.open(url,'_blank','noopener');return}
    const dlg=document.getElementById('reserve-dialog');
    if(dlg&&!dlg.open){try{dlg.showModal()}catch{dlg.setAttribute('open','')}
      dlg.addEventListener('close',()=>from?.focus?.({preventScroll:true}),{once:true})}
  }
  function onKey(e){
    if(!open)return;
    const t=e.target;
    if(t.closest?.('input,textarea,select'))return;
    if(e.key==='Escape'){e.preventDefault();exit();return}
    const zone=t.closest?.('.ivs-zone');
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      if(zone){const l=$$('.ivs-zone',refs.index),i=l.indexOf(zone),n=l[Math.max(0,Math.min(l.length-1,i+(e.key==='ArrowRight'?1:-1)))];n.focus();return}
      go(index+(e.key==='ArrowRight'?1:-1),{via:'key'});return;
    }
    if(e.key==='Home'&&!zone){e.preventDefault();go(0,{via:'key'})}
    if(e.key==='End'&&!zone){e.preventDefault();go(tour().length-1,{via:'key'})}
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.immersiveVisit);
      if(!M().ready(next)){s=next;unmount();return}
      const sig=JSON.stringify(next);
      if(mounted&&sig===signature)return;
      const keepId=scene()?.id;
      if(sig!==signature){urls.clear();failed.clear()}
      s=next;signature=sig;
      if(!mounted)build();
      paintTexts();
      const k=keepId?M().indexOf(s,keepId):-1;
      index=k>=0?k:Math.max(0,M().indexOf(s,s.start));
      /* otro recorrido (otra marca importada, la zona abierta ya no existe): a la portada */
      if(open&&keepId&&k<0)exit();
      if(near)await loadCover();
      if(open){paintIndex();paintCard();await fill(slotOn(),scene());preloadNext()}
    }).catch(err=>{console.error('[immersive-visit]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  window.RestaurantImmersiveVisit=Object.freeze({
    refresh,
    open:i=>mounted&&enter(typeof i==='string'?M().indexOf(s,i):i),
    exit:()=>mounted&&exit(),
    go:i=>mounted&&go(typeof i==='string'?M().indexOf(s,i):i),
    next:()=>mounted&&go(index+1),prev:()=>mounted&&go(index-1),
    mediaNamespace:()=>`project/immersive-visit/${M().slug(String(cfg()?.get?.('brand.name')||'restaurant'))||'restaurant'}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!s?.enabled};
      const x=scene(),on=slotOn();
      return {mounted:true,open,index,count:tour().length,scene:x?.id||'',zone:x?.zone||'',name:x?.name||'',
        mode:on?.dataset.mode||'',layers:$$('.ivs-layer',on||refs.sec).map(i=>({role:i.dataset.role,depth:Number(i.dataset.depth),src:i.getAttribute('src')||'',transform:i.style.transform})),
        tour:tour().map(t=>t.id),index_buttons:$$('.ivs-zone',refs.index).map(b=>b.dataset.ivsZone),
        card:{kicker:refs.kicker.textContent,name:refs.name.textContent,text:refs.text.textContent,cta:refs.cta.hidden?'':refs.cta.textContent,ctaAction:refs.cta.dataset.ivsCta||''},
        via:refs.sec.dataset.ivsVia||'',busy,reduced:reduced(),near,loaded:[...urls.values()].filter(Boolean),failed:[...failed],
        cover:{visible:!refs.cover.hidden,src:refs.coverImg.getAttribute('src')||''},demo:!refs.demo.hidden,dolly:+dolly.toFixed(3),
        motion:{x:+cur.x.toFixed(3),y:+cur.y.toFixed(3),dolly:+cur.d.toFixed(3),led:reduced()?'none':pointerLed(performance.now())?'pointer':(s.drift?'drift':'none'),
          looping,inView,drift:s.drift,depthOfField:s.depthOfField},
        blur:$$('.ivs-layer',on||refs.sec).map(i=>i.style.filter||'')};
    }
  });
  refresh();
})();
