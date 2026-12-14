/* CLASS 52 — DEL OBRADOR AL HORNO · MOTOR

   Una sección sticky que avanza con el SCROLL NATIVO (listener pasivo, un rAF por fotograma y
   sólo con la sección a la vista). Todo lo visible sale de un único progreso p ∈ [0, 5]
   (modelo: `layers`, `product`, `fx`, `parallax`), así no hay dos estados que puedan discrepar.

     · planos de fondo (ingredientes del producto, mesa, boca del horno, interior) que se funden
       y se desplazan MENOS que el producto: paralaje por planos (skill nano-banana-parallax);
     · el producto en dos recortes registrados (crudo y horneado): viaja de la mesa a la boca del
       horno, se dora sobre la piedra al ritmo del scroll y vuelve a la mesa;
     · luz del fuego (degradado), calor (filtro SVG de turbulencia, sólo durante el horneado)
       y vapor (canvas de partículas, sólo al salir y con la sección a la vista);
     · al final, «Añadir al pedido» con el id de la carta (Class 32).

   Movimiento reducido: sin sticky ni animación; las cinco etapas una debajo de otra.
   Apagado: sin DOM ni escuchas, y el cargador ni siquiera descarga este archivo.
   Las fotos se piden cuando la sección se acerca a la pantalla, y sólo las del producto elegido. */
(() => {
  'use strict';
  const M=()=>window.RestaurantOvenJourneyModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  if(!M()||window.RestaurantOvenJourney)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reducedQ=matchMedia('(prefers-reduced-motion: reduce)');
  const narrowQ=matchMedia('(max-width: 819px)');
  const root=document.documentElement;
  const KEY='modules.ovenJourney';
  const N=5;

  let s=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let current='',near=false,visible=false,io=null,io2=null,raf=0,loop=0,lastP=-1,progress=0,status='',orderWait=0,orderTries=0;
  let parts=[],lastT=0,hazeT=0,held=null;
  const urls=new Map();

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const product=()=>M().usable(s).find(p=>p.id===current)||null;
  const reduced=()=>reducedQ.matches;
  const say=t=>{if(refs.live){refs.live.textContent='';requestAnimationFrame(()=>{if(refs.live)refs.live.textContent=t})}};

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const sec=el('section','ovj');sec.id='oven-journey';sec.setAttribute('aria-labelledby','ovj-title');
    sec.innerHTML=`
<div class="ovj-sticky">
  <div class="ovj-stage" aria-hidden="true">
    <div class="ovj-bg" data-ovj-bg="ingredientes"><img alt="" decoding="async"></div>
    <div class="ovj-bg" data-ovj-bg="mesa"><img alt="" decoding="async"></div>
    <div class="ovj-bg" data-ovj-bg="boca"><img alt="" decoding="async"></div>
    <div class="ovj-bg ovj-haze" data-ovj-bg="interior"><img alt="" decoding="async"></div>
    <div class="ovj-glow"></div>
    <div class="ovj-product"><img class="ovj-raw" alt="" decoding="async"><img class="ovj-baked" alt="" decoding="async"></div>
    <canvas class="ovj-steam"></canvas>
    <div class="ovj-vignette"></div>
    <svg class="ovj-defs" width="0" height="0" focusable="false"><filter id="ovj-haze-filter" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.045" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
  </div>
  <header class="ovj-head">
    <p class="ovj-eyebrow"></p><h2 class="ovj-title" id="ovj-title"></h2><p class="ovj-lead"></p><p class="ovj-demo"></p>
    <div class="ovj-picker" role="radiogroup"></div>
  </header>
  <div class="ovj-card">
    <p class="ovj-kicker"></p><h3 class="ovj-name"></h3><p class="ovj-text"></p>
    <dl class="ovj-facts"></dl>
    <div class="ovj-order">
      <span class="ovj-price"></span>
      <button type="button" class="ovj-btn ovj-add" data-ovj-act="add"></button>
      <button type="button" class="ovj-btn ovj-link" data-ovj-act="order" hidden></button>
      <p class="ovj-status" role="status"></p>
    </div>
  </div>
  <nav class="ovj-rail"><ol></ol></nav>
  <p class="ovj-hint"></p>
</div>
<ol class="ovj-all"></ol>
<p class="ovj-live sr-only" aria-live="polite"></p>`;
    refs={sec,sticky:$('.ovj-sticky',sec),stage:$('.ovj-stage',sec),bg:Object.fromEntries($$('[data-ovj-bg]',sec).map(n=>[n.dataset.ovjBg,n])),
      glow:$('.ovj-glow',sec),prod:$('.ovj-product',sec),raw:$('.ovj-raw',sec),baked:$('.ovj-baked',sec),steam:$('.ovj-steam',sec),
      disp:$('feDisplacementMap',sec),turb:$('feTurbulence',sec),
      eyebrow:$('.ovj-eyebrow',sec),title:$('.ovj-title',sec),lead:$('.ovj-lead',sec),demo:$('.ovj-demo',sec),picker:$('.ovj-picker',sec),
      card:$('.ovj-card',sec),kicker:$('.ovj-kicker',sec),name:$('.ovj-name',sec),text:$('.ovj-text',sec),facts:$('.ovj-facts',sec),
      order:$('.ovj-order',sec),price:$('.ovj-price',sec),add:$('.ovj-add',sec),openOrder:$('[data-ovj-act="order"]',sec),status:$('.ovj-status',sec),
      rail:$('.ovj-rail ol',sec),railNav:$('.ovj-rail',sec),hint:$('.ovj-hint',sec),all:$('.ovj-all',sec),live:$('.ovj-live',sec)};
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(sec,anchor);else ($('main')||document.body).append(sec);
    sec.addEventListener('click',onClick);
    window.addEventListener('restaurant:order-ready',onOrder);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll,{passive:true});
    reducedQ.addEventListener?.('change',onReduced);
    io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!near){near=true;loadImages()}},{rootMargin:'900px 0px'});
    io.observe(sec);
    io2=new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible)onScroll();else stopLoop()},{threshold:0});
    io2.observe(sec);
    mounted=true;root.dataset.ovenJourney='ready';
  }
  function unmount(){
    if(!mounted)return;
    cancelAnimationFrame(raf);stopLoop();io?.disconnect();io2?.disconnect();io=io2=null;clearTimeout(orderWait);
    window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);
    window.removeEventListener('restaurant:order-ready',onOrder);
    reducedQ.removeEventListener?.('change',onReduced);
    refs.sec?.remove();refs={};mounted=false;near=false;visible=false;signature='';urls.clear();parts=[];lastP=-1;
    delete root.dataset.ovenJourney;delete root.dataset.ovenJourneyStage;
  }

  /* ------------------------------------------------------------------ pintado estático */
  function paintTexts(){
    refs.eyebrow.textContent=s.eyebrow;refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.demo.textContent=s.labels.demo;refs.demo.hidden=!s.demoMedia;
    refs.picker.setAttribute('aria-label',s.labels.choose);refs.railNav.setAttribute('aria-label',s.labels.stages);
    refs.hint.textContent=s.labels.scroll;
    refs.sec.style.setProperty('--ovj-len',String(Math.round((N+.6)*100*s.pace)));
    refs.sec.style.setProperty('--ovj-accent',product()?.accent||'#e0893a');
  }
  function paintPicker(){
    const list=M().usable(s);
    refs.picker.replaceChildren(...list.map(p=>{
      const b=el('button','ovj-pick',p.name);b.type='button';b.setAttribute('role','radio');
      b.dataset.ovjProduct=p.id;b.setAttribute('aria-checked',String(p.id===current));b.tabIndex=p.id===current?0:-1;
      return b;
    }));
    refs.picker.hidden=list.length<2;
  }
  function paintRail(){
    refs.rail.replaceChildren(...s.stages.map((st,i)=>{
      const li=el('li');const b=el('button','ovj-step');b.type='button';b.dataset.ovjStep=String(i);
      b.append(el('span','ovj-step-n',String(i+1)),el('span','ovj-step-t',M().fill(st.kicker.replace(/^\d+\s*·\s*/,''),product())));
      li.append(b);return li;
    }));
  }
  function paintFacts(){
    const p=product();refs.facts.replaceChildren();
    [[s.labels.temp,p?.temp],[s.labels.time,p?.time]].filter(x=>x[1]).forEach(([k,v])=>refs.facts.append(el('dt','',k),el('dd','',v)));
    refs.facts.hidden=!refs.facts.children.length;
  }
  /* movimiento reducido: las cinco etapas, una debajo de otra, cada una con su composición */
  function paintAll(){
    const p=product();if(!p)return;
    const src=k=>urls.get(k)||'';
    const comp=[['ingredientes',`${p.id}:ingredientes`,null],['mesa','scene:mesa',`${p.id}:crudo`],['boca','scene:boca',`${p.id}:crudo`],
      ['interior','scene:interior',`${p.id}:horneado`],['mesa','scene:mesa',`${p.id}:horneado`]];
    refs.all.replaceChildren(...s.stages.map((st,i)=>{
      const li=el('li','ovj-all-step');li.dataset.ovjAllStep=String(i);
      const fig=el('div','ovj-all-fig');
      const bg=el('img','ovj-all-bg');bg.alt='';bg.loading='lazy';const bs=src(comp[i][1]);if(bs)bg.src=bs;fig.append(bg);
      if(comp[i][2]){const pr=el('img','ovj-all-prod');pr.alt='';pr.loading='lazy';const ps=src(comp[i][2]);if(ps)pr.src=ps;fig.append(pr)}
      li.append(fig,el('p','ovj-kicker',M().fill(st.kicker,p)),el('h3','ovj-name',M().fill(st.title,p)),el('p','ovj-text',M().fill(st.text,p)));
      return li;
    }));
  }

  /* ------------------------------------------------------------------ pedido (Class 32) */
  function orderCatalog(){
    const O=window.RestaurantOrder,OM=window.RestaurantOrderModel;
    const st=O?.state?.();
    if(!O||!OM||!st?.enabled||!st.mounted)return {enabled:false,catalog:null,fmt:v=>String(v)};
    const oc=OM.normalize(cfg()?.get?.('modules.order')??window.RestaurantDefaults?.modules?.order);
    const list=(O.dishes?.()||[]).concat(O.pizzas?.()||[]);
    return {enabled:true,catalog:OM.catalog(list,oc),fmt:v=>OM.format(v,oc)};
  }
  function orderInfo(){
    const p=product(),o=orderCatalog(),info=M().orderInfo(p,o.catalog,o.enabled);
    return {...info,text:info.price!==null&&info.price!==undefined?o.fmt(info.price):''};
  }
  function paintOrder(){
    const p=product();if(!p||!mounted)return;
    const info=orderInfo();
    refs.price.textContent=info.ok?info.text:'';refs.price.hidden=!info.ok;
    refs.add.textContent=s.labels.add;refs.add.disabled=!info.ok;refs.add.dataset.ovjDish=p.dishId||'';
    refs.openOrder.textContent=s.labels.openOrder;
    refs.status.textContent=status||(info.ok?'':s.labels[info.reason]||'');
    clearTimeout(orderWait);
    if(info.reason==='noOrder'&&(cfg()?.get?.('modules.order.enabled')??window.RestaurantDefaults?.modules?.order?.enabled)===true&&orderTries<40){
      orderTries++;orderWait=setTimeout(paintOrder,250);
    }else orderTries=0;
  }
  function onOrder(){if(mounted){orderTries=0;paintOrder()}}
  function addToOrder(){
    const p=product(),info=orderInfo();if(!p||!info.ok)return false;
    const ok=window.RestaurantOrder.add(p.dishId,{from:refs.add});
    status=ok?`${s.labels.added}: ${p.name}`:s.labels.noOrder;
    refs.openOrder.hidden=!ok;
    paintOrder();say(status);
    return ok;
  }

  /* ------------------------------------------------------------------ scroll → p */
  function measure(){
    const r=refs.sec.getBoundingClientRect(),vh=innerHeight||1;
    const run=Math.max(1,r.height-vh);
    return Math.min(N,Math.max(0,(-r.top/run)*N));
  }
  function onScroll(){
    if(!mounted||reduced())return;
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function frame(){
    if(!mounted)return;
    progress=held??measure();
    paint(progress);
  }
  function paint(p){
    const L=M().layers(p),P=M().product(p),F=M().fx(p),X=M().parallax(p,s.depth);
    Object.entries(L).forEach(([k,o])=>{const n=refs.bg[k];if(!n)return;n.style.opacity=o.toFixed(3);
      n.style.transform=`translate3d(0,${X.bg.toFixed(1)}px,0) scale(${X.bgScale.toFixed(3)})`});
    const w=refs.stage.clientWidth,h=refs.stage.clientHeight,narrow=narrowQ.matches;
    /* en vertical el texto ocupa la mitad baja: el producto sube y se ajusta al ancho */
    const base=narrow?Math.min(w*.8,h*.36):Math.min(w*.46,h*.6);
    if(narrow)P.y=P.y-.18;else P.x=P.x+.07;   // en horizontal, a la derecha del texto
    const pr=product(),a=pr?.anchor||{x:.5,y:.5,size:.93};
    const size=base*P.scale/a.size;
    refs.prod.style.width=`${size.toFixed(1)}px`;
    refs.prod.style.transform=`translate3d(${(P.x*w-a.x*size).toFixed(1)}px,${(P.y*h-a.y*size*(refs.prod.dataset.ratio?Number(refs.prod.dataset.ratio):1)+X.product).toFixed(1)}px,0)`;
    refs.prod.style.opacity=P.opacity.toFixed(3);
    refs.baked.style.opacity=P.bake.toFixed(3);
    refs.raw.style.opacity=(1-Math.max(0,P.bake-.6)/.4).toFixed(3);
    /* el horno tiñe el producto mientras está dentro */
    refs.prod.style.filter=F.glow>.02?`sepia(${(F.glow*.18).toFixed(3)}) saturate(${(1+F.glow*.25).toFixed(3)}) brightness(${(1+F.glow*.08).toFixed(3)})`:'';
    refs.glow.style.opacity=F.glow.toFixed(3);
    refs.disp.setAttribute('scale',(F.heat*9).toFixed(2));
    refs.bg.interior.classList.toggle('is-hot',F.heat>.02);
    refs.order.classList.toggle('is-on',F.order>.5);
    refs.order.style.opacity=F.order.toFixed(3);
    refs.sec.style.setProperty('--ovj-p',p.toFixed(3));
    const i=M().stageAt(p);
    if(F.heat>.02||F.steam>.02&&s.steam)startLoop();else stopLoop();
    refs.steamLevel=s.steam?F.steam:0;refs.heat=F.heat;
    if(i!==lastP){
      lastP=i;paintStage(i);
    }
  }
  function paintStage(i){
    const p=product(),st=s.stages[i];if(!p||!st)return;
    refs.kicker.textContent=M().fill(st.kicker,p);refs.name.textContent=M().fill(st.title,p);refs.text.textContent=M().fill(st.text,p);
    $$('.ovj-step',refs.rail).forEach(b=>{const on=Number(b.dataset.ovjStep)===i;b.classList.toggle('is-on',on);
      if(on)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    refs.sec.dataset.ovjStage=st.id;root.dataset.ovenJourneyStage=st.id;
    say(`${M().fill(st.kicker,p)} · ${M().fill(st.title,p)}`);
  }

  /* ------------------------------------------------------------------ calor y vapor (un bucle, sólo cuando hace falta) */
  function startLoop(){if(!loop&&visible&&!reduced()&&!document.hidden){lastT=performance.now();loop=requestAnimationFrame(tick)}}
  function stopLoop(){cancelAnimationFrame(loop);loop=0;const c=refs.steam;if(c&&c.width)c.getContext('2d')?.clearRect(0,0,c.width,c.height);parts=[]}
  function tick(t){
    loop=0;if(!mounted)return;
    const dt=Math.min(.05,(t-lastT)/1000);lastT=t;
    if(refs.heat>.02){hazeT+=dt;refs.turb.setAttribute('baseFrequency',`${(0.012+Math.sin(hazeT*1.7)*.002).toFixed(4)} ${(0.045+Math.sin(hazeT*2.3)*.008).toFixed(4)}`)}
    steam(dt);
    if(refs.heat>.02||refs.steamLevel>.02||parts.length)loop=requestAnimationFrame(tick);
  }
  function steam(dt){
    const c=refs.steam;if(!c)return;
    const dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
    const g=c.getContext('2d');if(!g)return;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    const lvl=refs.steamLevel||0;
    const r=refs.prod.getBoundingClientRect(),cr=c.getBoundingClientRect();
    const cx=r.left-cr.left+r.width/2,top=r.top-cr.top+r.height*.38,span=r.width*.62;
    const want=Math.round(lvl*70);
    for(let k=0;k<4&&parts.length<want;k++)parts.push({x:cx+(Math.random()-.5)*span,y:top+Math.random()*r.height*.18,vx:(Math.random()-.5)*8,vy:-(18+Math.random()*26),
      r:10+Math.random()*16,life:0,max:2.2+Math.random()*1.8,sway:Math.random()*6.28});
    parts=parts.filter(q=>(q.life+=dt)<q.max);
    for(const q of parts){
      q.sway+=dt*1.3;q.x+=(q.vx+Math.sin(q.sway)*10)*dt;q.y+=q.vy*dt;q.r+=dt*14;
      const t=q.life/q.max,al=Math.sin(Math.PI*t)*.16*Math.max(lvl,.25);
      const grd=g.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r);
      grd.addColorStop(0,`rgba(255,248,238,${al.toFixed(3)})`);grd.addColorStop(1,'rgba(255,248,238,0)');
      g.fillStyle=grd;g.beginPath();g.arc(q.x,q.y,q.r,0,6.2832);g.fill();
    }
  }

  /* ------------------------------------------------------------------ imágenes */
  async function want(key,m){
    if(urls.has(key))return;
    const u=await resolve(m);if(u)urls.set(key,u);
  }
  function setSources(){
    const p=product();if(!p)return;
    const set=(img,k)=>{const u=urls.get(k);if(img&&u&&img.getAttribute('src')!==u)img.src=u};
    set($('img',refs.bg.ingredientes),`${p.id}:ingredientes`);
    M().SCENES.forEach(k=>set($('img',refs.bg[k]),`scene:${k}`));
    set(refs.raw,`${p.id}:crudo`);set(refs.baked,`${p.id}:horneado`);
    refs.raw.onload=()=>{if(refs.raw?.naturalWidth){refs.prod.dataset.ratio=String(refs.raw.naturalHeight/refs.raw.naturalWidth);onScroll()}};
    if(refs.raw.complete&&refs.raw.naturalWidth)refs.raw.onload();
    if(reduced())paintAll();
  }
  async function loadImages(){
    const p=product();if(!p)return;
    await Promise.all([
      ...M().SCENES.map(k=>want(`scene:${k}`,s.scenes[k])),
      want(`${p.id}:ingredientes`,p.media.ingredientes),want(`${p.id}:crudo`,p.media.crudo),want(`${p.id}:horneado`,p.media.horneado)
    ]);
    if(mounted)setSources();
  }

  /* ------------------------------------------------------------------ gestos */
  function select(id){
    const p=M().match(s,id);if(!p)return false;
    if(p.id===current)return true;
    current=p.id;status='';refs.openOrder.hidden=true;lastP=-1;
    refs.prod.removeAttribute('data-ratio');
    refs.sec.style.setProperty('--ovj-accent',p.accent);
    paintPicker();paintRail();paintFacts();paintOrder();
    if(near)loadImages();
    if(reduced())paintAll();else onScroll();
    say(p.name);
    return true;
  }
  /* llevar el scroll a una etapa (centro de su tramo) */
  function goTo(i){
    const r=refs.sec.getBoundingClientRect(),vh=innerHeight||1,run=Math.max(1,r.height-vh);
    const y=scrollY+r.top+run*((Math.max(0,Math.min(N-1,i))+.5)/N);
    window.scrollTo({top:Math.round(y),behavior:reduced()?'auto':'smooth'});
  }
  function onClick(e){
    const pick=e.target.closest('[data-ovj-product]');if(pick){select(pick.dataset.ovjProduct);return}
    const step=e.target.closest('[data-ovj-step]');if(step){goTo(Number(step.dataset.ovjStep));return}
    const act=e.target.closest('[data-ovj-act]')?.dataset.ovjAct;
    if(act==='add')addToOrder();
    else if(act==='order')window.RestaurantOrder?.open?.(e.target.closest('[data-ovj-act]'));
  }
  function onReduced(){
    if(!mounted)return;
    refs.sec.classList.toggle('is-reduced',reduced());
    if(reduced()){stopLoop();paintAll()}else{lastP=-1;onScroll()}
  }
  /* flechas en el selector de producto (radiogroup) */
  document.addEventListener('keydown',e=>{
    if(!mounted||!e.target.closest?.('.ovj-picker'))return;
    if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const list=M().usable(s),i=list.findIndex(p=>p.id===current),d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
    const n=list[(i+d+list.length)%list.length];select(n.id);$(`[data-ovj-product="${n.id}"]`,refs.picker)?.focus();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else onScroll()});

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.ovenJourney);
      if(!M().ready(next)){s=next;unmount();return}
      const sig=JSON.stringify(next);
      if(mounted&&sig===signature){paintOrder();return}
      const fresh=!mounted;
      if(sig!==signature)urls.clear();
      s=next;signature=sig;
      if(fresh)build();
      refs.sec.classList.toggle('is-reduced',reduced());
      current=(M().match(s,current)||M().match(s,s.start)||M().usable(s)[0]).id;
      lastP=-1;
      paintTexts();paintPicker();paintRail();paintFacts();paintOrder();
      if(reduced())paintAll();
      if(near)await loadImages();
      onScroll();
    }).catch(err=>{console.error('[oven-journey]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  window.RestaurantOvenJourney=Object.freeze({
    refresh,select:id=>mounted&&select(id),goTo:i=>mounted&&goTo(i),add:()=>mounted&&addToOrder(),
    /* prueba: pintar un progreso concreto sin desplazar la página */
    paintAt:p=>{if(!mounted)return false;if(p===null||p===undefined){held=null;onScroll();return true}
      held=progress=Math.max(0,Math.min(N,Number(p)||0));paint(progress);return true},
    mediaNamespace:()=>`project/oven-journey/${M().slug(String(cfg()?.get?.('brand.name')||'restaurant'))||'restaurant'}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!s?.enabled};
      const p=product(),info=orderInfo(),i=M().stageAt(progress);
      const op=k=>Number(refs.bg[k]?.style.opacity||0);
      return {mounted:true,product:p.id,dishId:p.dishId,name:p.name,progress,stage:s.stages[i].id,stageIndex:i,
        layers:Object.fromEntries(Object.keys(refs.bg).map(k=>[k,op(k)])),
        bake:Number(refs.baked.style.opacity||0),glow:Number(refs.glow.style.opacity||0),heat:Number(refs.disp.getAttribute('scale')||0),
        steam:refs.steamLevel||0,looping:!!loop,particles:parts.length,
        card:{kicker:refs.kicker.textContent,title:refs.name.textContent,text:refs.text.textContent},
        picker:$$('.ovj-pick',refs.picker).map(b=>b.dataset.ovjProduct),rail:$$('.ovj-step',refs.rail).length,
        src:{raw:refs.raw.getAttribute('src')||'',baked:refs.baked.getAttribute('src')||'',ingredientes:$('img',refs.bg.ingredientes).getAttribute('src')||''},
        order:{ok:info.ok,reason:info.reason,price:info.price,text:info.text,dish:refs.add.dataset.ovjDish,status:refs.status.textContent,on:refs.order.classList.contains('is-on')},
        reduced:reduced(),near,visible,loaded:[...urls.keys()],demo:!refs.demo.hidden};
    }
  });
  refresh();
})();
