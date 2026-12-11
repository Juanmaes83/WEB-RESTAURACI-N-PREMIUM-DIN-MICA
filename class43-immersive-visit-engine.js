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
   CONECTADA (corte M2): por las aberturas de una zona (puerta, ventanas, arcos) se ve la zona
   a la que dan, de verdad y más lejos: la capa de fondo se perfora con la máscara de huecos y
   detrás va una copia de la zona de destino con sus capas en reposo (y, un nivel más, la que
   esa zona deja ver a su vez). Sigue a la pared, pero se queda atrás en el paralaje del
   puntero o la deriva. Cruzar es un único plano: la cámara entra por el hueco, la pared se
   desvanece y lo que se veía detrás llega a ocupar el marco exactamente como la escena
   siguiente, que toma el relevo sin corte. Los huecos son botones («Pasar a la sala»).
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
  let lastPaint=0;
  let cur={x:0,y:0,d:0},ptrAt=-1e9,inView=false,stageIO=null,looping=false,t0=0;
  let focusNow=null,crossing=false;   // encuadre en curso (paneo hasta un hueco) · cruce en marcha
  const probes=new Map();             // url de máscara → se pudo decodificar (si no, sin huecos)
  const POINTER_HOLD=2200;         // ms que manda el puntero tras moverse; luego vuelve la deriva
  const CLIP_DELAY=1400;           // ms quieto en la zona antes de que el clip tome el relevo
  const CLIP_ENTER=4000;           // al entrar en una zona, antes la deriva enseña su profundidad
  let clipOn=false,clipTimer=0;   // clip en marcha (o pedido) · temporizador
  let uni=0;                      // 0 = planos con su paralaje · 1 = todos con la transformación del clip (la foto)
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
    refs.stage.insertAdjacentHTML('beforeend','<div class="ivs-holes"></div>');
    refs.holes=$('.ivs-holes',refs.stage);
    refs.stage.addEventListener('pointermove',onPointer);
    refs.stage.addEventListener('pointerleave',()=>{if(reduced())return;ptr={x:0,y:0};ptrAt=performance.now()-POINTER_HOLD+600;tick()});
    stageIO=new IntersectionObserver(es=>{inView=es.some(e=>e.isIntersecting);onVis()},{threshold:0});
    stageIO.observe(refs.stage);
    document.addEventListener('visibilitychange',onVis);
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
    document.removeEventListener('visibilitychange',onVis);hideClip();
    removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);
    reducedQ.removeEventListener?.('change',onReduced);
    refs.sec?.remove();refs={};mounted=false;near=false;open=false;signature='';urls.clear();failed.clear();focusNow=null;crossing=false;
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
    await addOpenings(slot,x,imgs,0);
    /* las capas, ya en su reposo (sin puntero, con el avance actual): así una escena que entra
       con un fundido o al final de un cruce está exactamente donde la pintará el bucle */
    if(!reduced()){const W0=refs.stage.clientWidth||1280,k0=M().intensityOf(s,x),dof0=s.depthOfField&&layered;
      imgs.forEach(img=>{const depth=Number(img.dataset.depth)||0,m=M().layerMotion({depth,px:0,py:0,dolly:cur.d,intensity:k0,focus:x.focus,width:W0});
        img.style.transform=`translate3d(${m.x}px,${m.y}px,0) scale(${m.scale})`;
        const bl=dof0?M().blurOf({depth,dolly:cur.d,intensity:k0}):0,f=bl>.05?`blur(${bl.toFixed(1)}px)`:'';img.dataset.blur=f;img.style.filter=f})}
    /* la vista a través, ya en su sitio (también si la escena entra con un fundido) */
    const wall=$(':scope > .ivs-layer.is-holed',slot);
    if(wall){const W=refs.stage.clientWidth||1280,rest=M().layerMotion({depth:Number(wall.dataset.depth)||0,px:0,py:0,dolly:cur.d,intensity:M().intensityOf(s,x),focus:x.focus,width:W});
      placeOpenings(slot,rest,rest,cur.d,{imageRatio:ratioOf(wall),frameRatio:W/Math.max(1,refs.stage.clientHeight||1),focus:x.focus},reduced())}
    const cm=M().clipFor(s,x,{reduced:reduced(),saveData:saveData()});
    if(cm){const v=el('video','ivs-clip');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='none';
      v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;
      v.style.objectPosition=pos;
      /* con aberturas vivas, el clip lleva la MISMA máscara que la pared: por los huecos se sigue
         viendo la zona de destino (el clip trae lo que la foto tenía detrás, que ya no es lo que se ve) */
      const hw=$(':scope > .ivs-layer.is-holed',slot);
      if(hw){['maskImage','webkitMaskImage','maskSize','webkitMaskSize','maskRepeat','webkitMaskRepeat','maskPosition','webkitMaskPosition'].forEach(k=>{v.style[k]=hw.style[k]});v.classList.add('is-holed')}
      slot.append(v)}
    if(slot===slotOn())paintHoles();
    tick();
  }

  /* ------------------------------------------------------------------ aberturas vivas */
  async function probe(u){
    if(!probes.has(u))probes.set(u,new Promise(r=>{const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);i.src=u}));
    return probes.get(u);
  }
  const posOf=f=>`${(f.x*100).toFixed(1)}% ${(f.y*100).toFixed(1)}%`;
  const ratioOf=img=>img?.naturalWidth?img.naturalWidth/img.naturalHeight:16/9;
  /* perfora la pared (capa de fondo, o la foto) y pone detrás cada zona de destino. depth: 0 en
     la escena, 1 dentro de una vista a través (no se anida más) */
  async function addOpenings(host,x,imgs,depth){
    const ops=M().openingsOf(s,x);if(!ops.length)return;
    const wall=imgs.find(i=>i.dataset.role==='fondo')||imgs.find(i=>i.dataset.role==='foto')||imgs[0];if(!wall)return;
    let mask='';
    if(x.openingMask){const u=await resolve(x.openingMask);if(u&&await probe(u))mask=u}
    if(!mask)mask='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(M().holesSvg(ops.flatMap(o=>o.holes),ratioOf(wall)));
    const pos=posOf(x.focus);
    Object.assign(wall.style,{maskImage:`url("${mask}")`,webkitMaskImage:`url("${mask}")`,maskSize:'cover',webkitMaskSize:'cover',
      maskRepeat:'no-repeat',webkitMaskRepeat:'no-repeat',maskPosition:pos,webkitMaskPosition:pos});
    wall.classList.add('is-holed');wall.dataset.mask=x.openingMask?'image':'shapes';
    /* una vista por encuadre: los huecos con `view` propio tienen la suya (recortada a ese hueco) */
    for(const [o,v,vi] of ops.flatMap(o=>M().viewsOf(o).map((v,vi)=>[o,v,vi]))){
      const t=tour().find(y=>y.id===o.to);if(!t)continue;
      const box=el('div','ivs-through');box.dataset.to=o.to;box.dataset.view=String(vi);box.dataset.holes=v.holes.join(',');box.setAttribute('aria-hidden','true');
      const tl=t.layered&&!failed.has(t.id)?t.layers:[{role:'foto',media:t.photo,depth:.35}];
      const tpos=posOf(t.focus);
      const timgs=await Promise.all(tl.map(async l=>{
        const img=el('img','ivs-tlayer');img.alt='';img.decoding='async';img.draggable=false;
        img.dataset.role=l.role;img.dataset.depth=String(l.depth);img.style.objectPosition=tpos;
        const u=await resolve(l.media);if(u)img.src=u;return img;
      }));
      /* decodificadas ANTES de entrar en el DOM: si no, la vista a través puede quedar sin
         pintar en reposo (huecos oscuros) hasta la siguiente invalidación */
      await Promise.all(timgs.map(i=>i.src&&i.decode?i.decode().catch(()=>{}):null));
      box.append(...timgs);box._o=o;box._v=v;box._t=t;
      if(depth<1)await addOpenings(box,t,timgs,depth+1);   // la zona de destino deja ver la suya
      host.insertBefore(box,host.firstChild);               // detrás de todas las capas
    }
  }
  /* coloca las vistas a través de una pared. wall/rest: movimiento de la pared con y sin
     puntero; d: avance; geo: proporciones y encuadre de la pared */
  function placeOpenings(host,wall,rest,d,geo,still){
    const W=refs.stage.clientWidth||1280,H=refs.stage.clientHeight||720,cX=W/2,cY=H/2;
    $$(':scope > .ivs-through',host).forEach(b=>{
      const o=b._o,v=b._v,t=b._t,P=M().throughPlan(M().viewOpening(o,v),geo);if(!P)return;
      const m=still?{x:0,y:0,scale:1}:M().throughMotion(wall,rest);
      const X=(P.x*W-cX)*m.scale+cX+m.x,Y=(P.y*H-cY)*m.scale+cY+m.y,sc=P.scale*m.scale;
      const tf=`translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0) scale(${sc.toFixed(5)})`;
      if(b.style.transform!==tf)b.style.transform=tf;
      /* recortada a sus huecos (con margen), donde los pinta la PARED, para no asomar por los
         huecos de otra vista; en coordenadas de la caja (que se mueve distinto que la pared) */
      if(v?.clip&&!crossing){
        const w=wall||{x:0,y:0,scale:1},mg=.012,bx=P.box;
        const fx=u=>((u*W-cX)*w.scale+cX+w.x-X)/sc,fy=u=>((u*H-cY)*w.scale+cY+w.y-Y)/sc;
        const l=fx(bx.x-bx.w/2-mg),r=fx(bx.x+bx.w/2+mg),tp=fy(bx.y-bx.h/2-mg),bt=fy(bx.y+bx.h/2+mg);
        const c=`inset(${tp.toFixed(1)}px ${(W-r).toFixed(1)}px ${(H-bt).toFixed(1)}px ${l.toFixed(1)}px)`;
        if(b.style.clipPath!==c)b.style.clipPath=c;
      }
      /* las capas de destino, en el reposo con que las pintará su escena al llegar */
      const tk=M().intensityOf(s,t),dof=s.depthOfField&&t.layered&&!still;
      let tw=null,twm=null;
      $$(':scope > .ivs-tlayer',b).forEach(img=>{
        const depth=Number(img.dataset.depth)||0;
        const lm=M().layerMotion({depth,px:0,py:0,dolly:d,intensity:tk,focus:t.focus,width:W});
        const v=`translate3d(${lm.x}px,${lm.y}px,0) scale(${lm.scale})`;if(img.style.transform!==v)img.style.transform=v;
        const bl=dof?M().blurOf({depth,dolly:d,intensity:tk}):0,f=bl>.05?`blur(${bl.toFixed(1)}px)`:'';
        if(img.dataset.blur!==f){img.dataset.blur=f;img.style.filter=f}
        if(img.classList.contains('is-holed')){tw=img;twm=lm}
      });
      if(tw)placeOpenings(b,twm,twm,d,{imageRatio:ratioOf(tw),frameRatio:W/Math.max(1,H),focus:t.focus},still);
    });
  }
  /* los huecos de la zona actual, como botones sobre la escena */
  let wallNow=null;
  function paintHoles(){
    const on=slotOn(),x=tour().find(t=>t.id===on?.dataset.scene),ops=x?M().openingsOf(s,x):[];
    const wall=on&&$(':scope > .ivs-layer.is-holed',on);
    if(!ops.length||!wall||busy){refs.holes.replaceChildren();return}
    const key=`${x.id}|${ops.map(o=>o.to+o.holes.length).join(',')}`;
    if(refs.holes.dataset.key!==key){
      refs.holes.dataset.key=key;
      refs.holes.replaceChildren(...ops.flatMap(o=>{const t=tour().find(y=>y.id===o.to);
        return o.holes.map((h,i)=>{const b=el('button','ivs-hole');b.type='button';b.dataset.ivsTo=o.to;b.dataset.ivsHole=String(i);
          b.setAttribute('aria-label',h.label||o.label||`${s.labels.through}: ${t?.name||o.to}`);b.title=b.getAttribute('aria-label');return b})}));
    }
    const W=refs.stage.clientWidth||1280,H=refs.stage.clientHeight||720,cX=W/2,cY=H/2;
    const geo={imageRatio:ratioOf(wall),frameRatio:W/Math.max(1,H),focus:focusNow||x.focus},m=reduced()?{x:0,y:0,scale:1}:(wallNow||{x:0,y:0,scale:1});
    $$('.ivs-hole',refs.holes).forEach(b=>{
      const o=ops.find(v=>v.to===b.dataset.ivsTo),h=o?.holes[Number(b.dataset.ivsHole)];if(!h)return;
      const f=M().toFrame(h,geo);
      const l=((f.x-f.w/2)*W-cX)*m.scale+cX+m.x,tp=((f.y-f.h/2)*H-cY)*m.scale+cY+m.y;
      /* oculto si el marco lo corta y lo que asoma mide < 24 px; si es estrecho, área táctil de 24 px */
      const r=M().holeTarget({left:l,top:tp,width:f.w*W*m.scale,height:f.h*H*m.scale},{W,H});
      Object.assign(b.style,{left:`${r.left.toFixed(1)}px`,top:`${r.top.toFixed(1)}px`,width:`${r.width.toFixed(1)}px`,height:`${r.height.toFixed(1)}px`});
      if(b.hidden!==r.hidden)b.hidden=r.hidden;
    });
  }
  const slotOn=()=>refs.slots.find(n=>n.classList.contains('is-on'));
  const slotOff=()=>refs.slots.find(n=>!n.classList.contains('is-on'));

  /* precarga: como máximo la zona siguiente, con lo que se ve por sus aberturas (corte M2) */
  function preloadNext(){
    const nx=tour()[index+1];if(!nx||!near)return;
    [...M().mediaFor(failed.has(nx.id)?{photo:nx.photo}:nx),...M().throughMedia(s,nx)].forEach(async m=>{const u=await resolve(m);if(u){const i=new Image();i.decoding='async';i.src=u}});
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
    if(crossing||clipOn)return {x:0,y:0,d:dolly};
    const led=pointerLed(now);
    const p=led?ptr:(s.drift?M().drift(now-t0):{x:0,y:0});
    return {x:p.x,y:p.y,d:dolly};
  }
  /* pinta un fotograma; devuelve true si aún se mueve (para seguir el bucle) */
  function paint(now){
    const on=slotOn(),x=tour().find(t=>t.id===on?.dataset.scene);if(!x)return false;
    const g=target(now),still=reduced();
    /* suavizado por TIEMPO (0,12 por fotograma de 60 Hz): igual de rápido a 30 fps que a 60,
       para que asiente y el bucle se pare a tiempo también en equipos lentos */
    const dt=lastPaint?Math.min(100,Math.max(1,now-lastPaint)):16.667;lastPaint=now;
    const a=still?1:1-Math.pow(1-.12,dt/16.667);
    cur={x:cur.x+(g.x-cur.x)*a,y:cur.y+(g.y-cur.y)*a,d:cur.d+(g.d-cur.d)*a};
    /* con el clip pedido, los planos se ASIENTAN: todos convergen a la transformación del clip.
       Registrados a la foto, su composición es entonces la foto, y el clip aparece encima sin salto */
    const u0=clipOn&&!still?1:0;uni=still?u0:uni+(u0-uni)*a;if(Math.abs(u0-uni)<.002)uni=u0;
    const k=M().intensityOf(s,x),w=refs.stage.clientWidth||1280,focus=focusNow||x.focus;
    const dof=s.depthOfField&&on.dataset.mode==='layers'&&!still;
    let wall=null,wallM=null;
    const cm=M().layerMotion({depth:M().CLIP_DEPTH,px:0,py:0,dolly:cur.d,intensity:k,focus,width:w});
    const mix=m=>uni?{x:m.x+(cm.x-m.x)*uni,y:m.y+(cm.y-m.y)*uni,scale:m.scale+(cm.scale-m.scale)*uni}:m;
    $$(':scope > .ivs-layer',on).forEach(img=>{
      const depth=Number(img.dataset.depth)||0;
      const m=mix(M().layerMotion({depth,px:cur.x,py:cur.y,dolly:cur.d,intensity:k,focus,width:w}));
      img.style.transform=`translate3d(${m.x}px,${m.y}px,0) scale(${m.scale})`;
      if(focusNow){const p=posOf(focusNow);img.style.objectPosition=p;if(img.classList.contains('is-holed')){img.style.maskPosition=p;img.style.webkitMaskPosition=p}}
      if(img.classList.contains('is-holed')){wall=img;wallM=m}
      const b=dof?M().blurOf({depth,dolly:cur.d,intensity:k})*(1-uni):0;
      const f=b>.05?`blur(${b.toFixed(1)}px)`:'';
      if(img.dataset.blur!==f){img.dataset.blur=f;img.style.filter=f}
    });
    if(wall){
      const rest=M().layerMotion({depth:Number(wall.dataset.depth)||0,px:0,py:0,dolly:cur.d,intensity:k,focus,width:w});
      wallNow=still?{x:0,y:0,scale:1}:wallM;
      placeOpenings(on,wallM,rest,cur.d,{imageRatio:ratioOf(wall),frameRatio:w/Math.max(1,refs.stage.clientHeight||1),focus},still);
      paintHoles();
    }else wallNow=null;
    const v=$(':scope > .ivs-clip',on);
    if(v){const t=`translate3d(${cm.x}px,${cm.y}px,0) scale(${cm.scale})`;if(v.style.transform!==t)v.style.transform=t}
    const moving=Math.abs(g.x-cur.x)+Math.abs(g.y-cur.y)+Math.abs(g.d-cur.d)>.0015||uni!==u0;
    return !still&&(moving||(!pointerLed(now)&&s.drift&&!clipOn)||pointerLed(now));
  }
  /* bucle sólo con la visita abierta, la escena a la vista y la pestaña activa */
  function tick(){
    if(!mounted||!open)return;
    if(looping)return;
    looping=true;
    const step=now=>{
      if(!mounted||!open){looping=false;return}
      const more=paint(now);
      if(more&&inView&&!document.hidden){raf=requestAnimationFrame(step)}else{looping=false;lastPaint=0}
    };
    raf=requestAnimationFrame(step);
  }
  function onPointer(e){
    if(reduced())return;
    const r=refs.stage.getBoundingClientRect();
    ptr={x:Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width)*2-1)),y:Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height)*2-1))};
    ptrAt=performance.now();
    if(clipOn)hideClip();armClip(POINTER_HOLD+CLIP_DELAY);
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
  function onReduced(){if(!mounted)return;refs.sec.classList.toggle('is-reduced',reduced());if(reduced()){stopAnims();hideClip()}else armClip();tick()}

  /* ------------------------------------------------------------------ clip en reposo (corte O) */
  /* Quieto en una zona con clip, las capas vuelven a su reposo y el clip (cuyo primer fotograma
     es la foto) aparece encima con un fundido: la escena respira (velas, mar, cocina). Al mover
     el puntero o el dedo, el clip se va y vuelve la profundidad. Fuera de la vista o con la
     pestaña oculta, se pausa. Sin movimiento reducido ni ahorro de datos; nunca se precarga. */
  const saveData=()=>!!navigator.connection?.saveData;
  const clipEl=()=>open?$(':scope > .ivs-clip',slotOn()):null;
  function armClip(ms=CLIP_DELAY){
    clearTimeout(clipTimer);
    if(!open||reduced()||!clipEl())return;
    clipTimer=setTimeout(showClip,ms);
  }
  async function showClip(){
    const v=clipEl(),x=scene();if(!v||!x||busy||crossing||reduced())return;
    const now=performance.now();if(pointerLed(now))return armClip(POINTER_HOLD-(now-ptrAt)+CLIP_DELAY);
    const m=M().clipFor(s,x,{reduced:reduced(),saveData:saveData()});if(!m)return;
    clipOn=true;refs.sec.dataset.ivsClip='loading';tick();          // las capas, a su reposo
    if(!v.dataset.sources){
      /* las fuentes, al pedirlo: WebM (VP9) y, si la hay, la otra codificación (MP4 H.264) */
      const list=(await Promise.all([m,x.clipAlt].filter(Boolean).map(resolve))).filter(Boolean);
      if(!list.length||!v.isConnected||!clipOn){if(clipOn){clipOn=false;delete refs.sec.dataset.ivsClip;tick()}return}
      const type=u=>/\.webm(\?|#|$)/i.test(u)?'video/webm':/\.mp4(\?|#|$)/i.test(u)?'video/mp4':'';
      list.forEach((u,k)=>{const so=document.createElement('source');so.src=u;const t=type(u);if(t)so.type=t;
        if(k===list.length-1)so.addEventListener('error',clipFailed);v.append(so)});
      v.dataset.sources=String(list.length);v.load();
    }
    if(!inView||document.hidden)return;
    try{await v.play()}catch{return}
    const t1=performance.now();
    while(clipOn&&uni<.985&&performance.now()-t1<2500)await new Promise(r=>requestAnimationFrame(r));
    if(clipOn&&v.isConnected&&v===clipEl()){v.classList.add('is-playing');refs.sec.dataset.ivsClip='playing'}
  }
  /* ninguna fuente se pudo reproducir: la zona se queda en sus capas */
  function clipFailed(e){const v=e.target.closest?.('.ivs-clip')||e.target.parentNode;const mine=v===clipEl();v?.remove?.();
    if(mine&&clipOn){clipOn=false;delete refs.sec?.dataset.ivsClip;tick()}}
  function hideClip(){
    clearTimeout(clipTimer);clipOn=false;
    if(refs.sec)delete refs.sec.dataset.ivsClip;
    (refs.stage?$$('.ivs-clip',refs.stage):[]).forEach(v=>{v.classList.remove('is-playing');setTimeout(()=>{if(!v.classList.contains('is-playing'))v.pause()},700)});
  }
  function onVis(){
    const v=clipEl();
    if(v&&clipOn){if(inView&&!document.hidden)showClip();else v.pause()}
    tick();
  }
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
    preloadNext();onScroll();armClip(CLIP_ENTER);
    say(`${scene().name}. ${index+1} ${s.labels.of} ${tour().length}`);
  }
  function exit(){
    if(!open)return;
    stopAnims();hideClip();open=false;
    refs.stage.hidden=true;refs.ui.hidden=true;refs.cover.hidden=false;refs.sec.classList.remove('is-open');
    refs.explore.focus({preventScroll:true});
  }
  async function go(i,{via,hole}={}){
    if(!mounted)return;
    if(!open)return enter(i);
    const n=tour().length;i=Math.max(0,Math.min(n-1,i));
    if(i===index||busy)return;
    const prevScene=scene(),forward=i>index;
    /* ocupado desde YA (también mientras se decodifica la zona que entra): un segundo
       clic o tecla en ese intervalo no puede arrancar otra transición a medias */
    busy=true;refs.sec.classList.add('is-moving');
    hideClip();$$(':scope > .ivs-clip',slotOn()).forEach(v=>{v.style.transition='none';v.pause()});   // el cambio parte de las capas
    delete refs.sec.dataset.ivsPortal;delete refs.sec.dataset.ivsPan;   // nada del cambio anterior
    reveal();
    index=i;paintCard();
    const on=slotOn(),off=slotOff();
    await fill(off,scene());
    if(!mounted)return;
    if(!open){busy=false;refs.sec.classList.remove('is-moving');off.replaceChildren();return}   // salió mientras cargaba
    const live=M().openingTo(s,prevScene,scene().id);
    const portal=!live&&forward&&i===tour().indexOf(prevScene)+1&&prevScene.portal;
    refs.sec.dataset.ivsVia=live?'opening':(via||(portal?'portal':'fade'));
    refs.holes.replaceChildren();delete refs.holes.dataset.key;
    cur={x:0,y:0,d:cur.d};ptr={x:0,y:0};       // la escena nueva arranca centrada
    if(reduced()){
      on.classList.remove('is-on');on.setAttribute('aria-hidden','true');off.classList.add('is-on');off.removeAttribute('aria-hidden');
      busy=false;refs.sec.classList.remove('is-moving');
    }else{
      const hi=Number.isInteger(hole)?hole:live?.cross;
      /* la vista por la que se cruza: la del encuadre de ese hueco */
      const box=live&&($$(`:scope > .ivs-through[data-to="${live.to}"]`,on).find(b=>b._v?.holes.includes(hi))||$(`:scope > .ivs-through[data-to="${live.to}"]`,on));
      if(box){
        await crossOpening(on,off,prevScene,live,box,hi);
        busy=false;refs.sec.classList.remove('is-moving');
        on.replaceChildren();preloadNext();paintHoles();tick();armClip(CLIP_ENTER);
        say(`${scene().name}. ${index+1} ${s.labels.of} ${tour().length}`);
        return;
      }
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
    preloadNext();tick();armClip(CLIP_ENTER);
    say(`${scene().name}. ${index+1} ${s.labels.of} ${tour().length}`);
  }

  /* Un único plano a través del hueco: la cámara (la escena entera) crece hacia el hueco y la
     pared se desvanece al final; la vista de detrás crece a la vez hasta que, compuesta con la
     cámara, queda exactamente en el marco: igual que la escena siguiente, que toma el relevo. */
  function tweenFocus(a,b,ms){
    return new Promise(res=>{const t1=performance.now();
      const st=now=>{const k=Math.min(1,(now-t1)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
        focusNow={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e};paint(now);if(k<1&&mounted)requestAnimationFrame(st);else res()};
      requestAnimationFrame(st)});
  }
  async function crossOpening(on,off,x,o,box,holeIdx){
    crossing=true;
    const W=refs.stage.clientWidth||1280,H=refs.stage.clientHeight||720;
    const wall=$(':scope > .ivs-layer.is-holed',on),h=o.holes[Math.max(0,Math.min(o.holes.length-1,holeIdx))];
    const geo={imageRatio:ratioOf(wall),frameRatio:W/Math.max(1,H),focus:x.focus};
    /* el hueco fuera del marco (móvil): primero la cámara se desliza hasta él */
    const pan=M().portalFocus(h,geo);
    if(pan){await tweenFocus(x.focus,pan,520);geo.focus=pan;refs.sec.dataset.ivsPan=posOf(pan)}else delete refs.sec.dataset.ivsPan;
    cur={x:0,y:0,d:cur.d};paint(performance.now());           // la pared, en reposo
    const m=wallNow||{x:0,y:0,scale:1},f=M().toFrame(h,geo);
    const cx=((f.x*W-W/2)*m.scale+W/2+m.x)/W,cy=((f.y*H-H/2)*m.scale+H/2+m.y)/H;
    const P=M().crossPlan({x:cx,y:cy,w:f.w*m.scale,h:f.h*m.scale});
    refs.sec.dataset.ivsPortal=JSON.stringify({x:+cx.toFixed(4),y:+cy.toFixed(4),scale:P.scale,to:o.to,hole:holeIdx});
    const ox=cx*W,oy=cy*H,S=P.scale,ease='cubic-bezier(.62,0,.24,1)',opt={duration:P.duration,easing:ease,fill:'forwards'};
    on.style.transformOrigin=`${(cx*100).toFixed(3)}% ${(cy*100).toFixed(3)}%`;
    const fromT=box.style.transform||'none',toT=`translate3d(${(ox*(1-1/S)).toFixed(2)}px,${(oy*(1-1/S)).toFixed(2)}px,0) scale(${(1/S).toFixed(5)})`;
    refs.veil.style.setProperty('--ivs-px',`${cx*100}%`);refs.veil.style.setProperty('--ivs-py',`${cy*100}%`);
    refs.veil.style.setProperty('--ivs-pw',`${f.w*100}%`);refs.veil.style.setProperty('--ivs-ph',`${f.h*100}%`);
    const walls=$$(':scope > .ivs-layer',on),others=$$(':scope > .ivs-through',on).filter(b=>b!==box);
    const clip=box.style.clipPath;
    anim=[
      on.animate([{transform:'scale(1)'},{transform:`scale(${S})`}],opt),
      box.animate([{transform:fromT},{transform:toT}],opt),
      /* la vista recortada a su hueco se abre mientras la pared aún lo tapa todo (la cámara ya
         se ha acercado: los otros huecos quedan fuera del marco), no cuando se desvanece */
      ...(clip?[box.animate([{clipPath:clip},{offset:.3,clipPath:clip},{offset:.5,clipPath:`inset(-${H}px -${W}px)`},{clipPath:`inset(-${H}px -${W}px)`}],{...opt,easing:'linear'})]:[]),
      /* las vistas de los otros encuadres (ya fuera del marco) se van antes: junto a la que se
         cruza, otro encuadre de la misma zona se vería como una banda */
      ...others.map(n=>n.animate([{opacity:1},{offset:.35,opacity:1},{offset:.5,opacity:0},{opacity:0}],{...opt,easing:'linear'})),
      ...walls.map(n=>n.animate([{opacity:1,filter:n.style.filter||'blur(0px)'},{offset:P.fade,opacity:1,filter:n.style.filter||'blur(0px)'},{opacity:0,filter:'blur(7px)'}],opt)),
      refs.veil.animate([{opacity:0},{offset:.3,opacity:.5},{offset:.62,opacity:0},{opacity:0}],{duration:P.duration,easing:'ease-in-out',fill:'forwards'}),
      /* la escena siguiente, ya en su reposo, aparece encima en el último tramo: la vista a
         través llega algo más blanda (se rasteriza a otra escala) y así no hay golpe de nitidez */
      off.animate([{opacity:0},{offset:.86,opacity:0},{opacity:1}],{duration:P.duration,easing:'linear',fill:'forwards'})
    ];
    off.classList.add('is-incoming');
    await Promise.all(anim.map(a=>a.finished.catch(()=>{})));
    /* relevo: la escena siguiente ya está en el mismo sitio que la vista a través */
    focusNow=null;
    off.classList.remove('is-incoming');off.classList.add('is-on');off.removeAttribute('aria-hidden');
    on.classList.remove('is-on');on.setAttribute('aria-hidden','true');
    paint(performance.now());                                 // en el mismo fotograma, sin salto
    anim.forEach(a=>a.cancel());anim=[];on.style.transformOrigin='';box.style.clipPath='';
    crossing=false;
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
    const hole=e.target.closest('.ivs-hole');
    if(hole){const i=M().indexOf(s,hole.dataset.ivsTo);if(i>=0)go(i,{via:'opening',hole:Number(hole.dataset.ivsHole)});return}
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
      if(open){hideClip();paintIndex();paintCard();await fill(slotOn(),scene());preloadNext();armClip(CLIP_ENTER)}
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
          looping,inView,drift:s.drift,depthOfField:s.depthOfField,settled:+uni.toFixed(3)},
        blur:$$(':scope > .ivs-layer',on||refs.sec).map(i=>i.style.filter||''),
        liveOpenings:s.liveOpenings,hour:s.hour,
        clip:(()=>{const v=on?$(':scope > .ivs-clip',on):null;return {enabled:s.clips,has:!!v,src:v?.currentSrc||'',sources:v?[...v.querySelectorAll('source')].map(x=>x.getAttribute('src')):[],
          state:refs.sec.dataset.ivsClip||'',playing:!!v&&v.classList.contains('is-playing')&&!v.paused,time:v?+v.currentTime.toFixed(2):0,transform:v?.style.transform||''}})(),
        holed:on?$$(':scope > .ivs-layer.is-holed',on).map(i=>({role:i.dataset.role,mask:i.dataset.mask,maskPosition:i.style.maskPosition||i.style.webkitMaskPosition||''})):[],
        openings:on?$$(':scope > .ivs-through',on).map(b=>({to:b.dataset.to,view:Number(b.dataset.view||0),holes:(b.dataset.holes||'').split(',').filter(Boolean).map(Number),clip:b.style.clipPath||'',transform:b.style.transform,
          layers:$$(':scope > .ivs-tlayer',b).map(i=>({role:i.dataset.role,src:i.getAttribute('src')||'',transform:i.style.transform})),
          nested:$$(':scope > .ivs-through',b).map(n=>n.dataset.to)})):[],
        holes:$$('.ivs-hole',refs.holes).filter(b=>!b.hidden).map(b=>({to:b.dataset.ivsTo,hole:Number(b.dataset.ivsHole),label:b.getAttribute('aria-label'),
          rect:{left:parseFloat(b.style.left),top:parseFloat(b.style.top),width:parseFloat(b.style.width),height:parseFloat(b.style.height)}}))};
    }
  });
  refresh();
})();
