/* CLASS 53 — DEL ASADOR AL ROLLO · MOTOR

   Una sección sticky que avanza con el SCROLL NATIVO (listener pasivo, un rAF por fotograma y
   sólo con la sección a la vista). Todo lo visible sale de un único progreso p ∈ [0, 6]
   (modelo: `scenes`, `cone`, `knife`, `shavings`, `bread`, `fillings`, `sauces`, `fx`, `parallax`).

     · el asador es una foto del aparato VACÍO; el cono de carne es un cilindro CSS con la textura
       repetida en horizontal y una sombra cilíndrica: gira (con el tiempo y con el scroll)
       colocado sobre el espetón de la foto (`spit`), así nunca se separa de él;
     · el cuchillo baja por el cono y las virutas caen a la bandeja; la cámara se acerca;
     · en la encimera entra el pan, cae la carne cortada y cada ingrediente de la ensalada,
       las salsas elegidas se dibujan (trazos SVG) y el pan se cierra;
     · al final, «Añadir al pedido» con el plato, su variante (el pan) y las salsas como extras.

   El bucle de giro sólo corre con la sección a la vista, en las etapas del asador y sin
   movimiento reducido. Movimiento reducido: sin sticky ni animación; las seis etapas en lista.
   Apagado: sin DOM ni escuchas, y el cargador ni siquiera descarga este archivo. */
(() => {
  'use strict';
  const M=()=>window.RestaurantDonerModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  if(!M()||window.RestaurantDonerJourney)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const SVG='http://www.w3.org/2000/svg';
  const reducedQ=matchMedia('(prefers-reduced-motion: reduce)');
  const narrowQ=matchMedia('(max-width: 819px)');
  const root=document.documentElement;
  const KEY='modules.doner';
  const N=6,SHAVINGS=14;

  let s=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let current='',meat='',near=false,visible=false,io=null,io2=null,raf=0,loop=0,lastP=-1,progress=0,status='',orderWait=0,orderTries=0;
  let held=null,spinT=0,lastT=0,chosen=new Set(),texW=0,texH=0,breadRatio=0;
  const urls=new Map();

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const product=()=>M().usable(s).find(p=>p.id===current)||null;
  const meatNow=()=>M().matchMeat(s,meat);
  /* tono de la carne: más clara (pollo) o más oscura (ternera) que la textura */
  const toneFilter=(extra=0)=>{const t=meatNow()?.tone||0;
    return `brightness(${(1+.16*t+.14*extra).toFixed(3)}) saturate(${((1-.16*t)*(1+.12*extra)).toFixed(3)})${t>0?` sepia(${(.18*t).toFixed(3)})`:''}`};
  const reduced=()=>reducedQ.matches;
  const say=t=>{if(refs.live){refs.live.textContent='';requestAnimationFrame(()=>{if(refs.live)refs.live.textContent=t})}};
  const chosenSauces=()=>s.sauces.filter(x=>chosen.has(x.id));
  const ctx=()=>({salad:s.salad,sauces:chosenSauces(),noSauce:s.labels.noSauce,meat:meatNow()});
  const fill=t=>M().fill(t,product(),ctx());

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const sec=el('section','dnj');sec.id='doner-journey';sec.setAttribute('aria-labelledby','dnj-title');
    sec.innerHTML=`
<div class="dnj-sticky">
  <div class="dnj-stage" aria-hidden="true">
    <div class="dnj-scene" data-dnj-scene="asador">
      <img class="dnj-scene-img" alt="" decoding="async">
      <div class="dnj-fire"></div>
      <div class="dnj-cone"><div class="dnj-cone-shade"></div></div>
      <div class="dnj-cap"></div>
      <div class="dnj-shavings"></div>
      <img class="dnj-knife" alt="" decoding="async">
    </div>
    <div class="dnj-scene" data-dnj-scene="encimera"><img class="dnj-scene-img" alt="" decoding="async"></div>
    <div class="dnj-build">
      <img class="dnj-bread dnj-open" alt="" decoding="async">
      <div class="dnj-fillings"></div>
      <svg class="dnj-sauce" preserveAspectRatio="none" focusable="false"></svg>
      <img class="dnj-bread dnj-closed" alt="" decoding="async">
    </div>
    <div class="dnj-vignette"></div>
  </div>
  <header class="dnj-head">
    <p class="dnj-eyebrow"></p><h2 class="dnj-title" id="dnj-title"></h2><p class="dnj-lead"></p><p class="dnj-demo"></p>
    <div class="dnj-picker dnj-breads" role="radiogroup"></div>
    <div class="dnj-picker dnj-meats" role="radiogroup"></div>
  </header>
  <div class="dnj-card">
    <p class="dnj-kicker"></p><h3 class="dnj-name"></h3><p class="dnj-text"></p>
    <div class="dnj-sauces" role="group"></div>
    <div class="dnj-order">
      <span class="dnj-price"></span>
      <button type="button" class="dnj-btn dnj-add" data-dnj-act="add"></button>
      <button type="button" class="dnj-btn dnj-link" data-dnj-act="order" hidden></button>
      <p class="dnj-status" role="status"></p>
    </div>
  </div>
  <nav class="dnj-rail"><ol></ol></nav>
  <p class="dnj-hint"></p>
</div>
<ol class="dnj-all"></ol>
<p class="dnj-live sr-only" aria-live="polite"></p>`;
    refs={sec,stage:$('.dnj-stage',sec),scene:Object.fromEntries($$('[data-dnj-scene]',sec).map(n=>[n.dataset.dnjScene,n])),
      fire:$('.dnj-fire',sec),cone:$('.dnj-cone',sec),cap:$('.dnj-cap',sec),shavings:$('.dnj-shavings',sec),knife:$('.dnj-knife',sec),
      build:$('.dnj-build',sec),open:$('.dnj-open',sec),closed:$('.dnj-closed',sec),fillings:$('.dnj-fillings',sec),sauce:$('.dnj-sauce',sec),
      eyebrow:$('.dnj-eyebrow',sec),title:$('.dnj-title',sec),lead:$('.dnj-lead',sec),demo:$('.dnj-demo',sec),picker:$('.dnj-breads',sec),meats:$('.dnj-meats',sec),
      card:$('.dnj-card',sec),kicker:$('.dnj-kicker',sec),name:$('.dnj-name',sec),text:$('.dnj-text',sec),sauces:$('.dnj-sauces',sec),
      order:$('.dnj-order',sec),price:$('.dnj-price',sec),add:$('.dnj-add',sec),openOrder:$('[data-dnj-act="order"]',sec),status:$('.dnj-status',sec),
      rail:$('.dnj-rail ol',sec),railNav:$('.dnj-rail',sec),hint:$('.dnj-hint',sec),all:$('.dnj-all',sec),live:$('.dnj-live',sec)};
    refs.shave=Array.from({length:SHAVINGS},(_,i)=>{const d=el('div','dnj-shaving');d.style.backgroundPosition=`${(i*37)%100}% ${(i*53)%100}%`;refs.shavings.append(d);return d});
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
    mounted=true;root.dataset.donerJourney='ready';
  }
  function unmount(){
    if(!mounted)return;
    cancelAnimationFrame(raf);stopLoop();io?.disconnect();io2?.disconnect();io=io2=null;clearTimeout(orderWait);
    window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);
    window.removeEventListener('restaurant:order-ready',onOrder);
    reducedQ.removeEventListener?.('change',onReduced);
    refs.sec?.remove();refs={};mounted=false;near=false;visible=false;signature='';urls.clear();lastP=-1;texW=texH=breadRatio=0;
    delete root.dataset.donerJourney;delete root.dataset.donerJourneyStage;
  }

  /* ------------------------------------------------------------------ pintado estático */
  function paintTexts(){
    refs.eyebrow.textContent=s.eyebrow;refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.demo.textContent=s.labels.demo;refs.demo.hidden=!s.demoMedia;
    refs.picker.setAttribute('aria-label',s.labels.choose);refs.meats.setAttribute('aria-label',s.labels.chooseMeat);refs.railNav.setAttribute('aria-label',s.labels.stages);
    refs.sauces.setAttribute('aria-label',s.labels.sauces);
    refs.hint.textContent=s.labels.scroll;
    refs.sec.style.setProperty('--dnj-len',String(Math.round((N+.6)*100*s.pace)));
    refs.sec.style.setProperty('--dnj-accent',product()?.accent||'#e2a03f');
    refs.sec.style.setProperty('--dnj-meat',s.meat.color);
    /* el cono, colocado sobre el espetón de la foto (fracciones de la imagen) */
    const sp=s.spit,c=refs.cone.style,k=sp.bottomWidth/sp.topWidth;
    c.left=`${((sp.x-sp.topWidth/2)*100).toFixed(3)}%`;c.top=`${(sp.top*100).toFixed(3)}%`;
    c.width=`${(sp.topWidth*100).toFixed(3)}%`;c.height=`${((sp.bottom-sp.top)*100).toFixed(3)}%`;
    c.clipPath=`polygon(0 2%,100% 2%,${(50+k*50).toFixed(2)}% 100%,${(50-k*50).toFixed(2)}% 100%)`;
    const cap=refs.cap.style;cap.left=c.left;cap.width=c.width;cap.top=`${((sp.top-.012)*100).toFixed(3)}%`;
    refs.scene.asador.style.setProperty('--dnj-ox',`${(sp.x*100).toFixed(2)}%`);
    refs.scene.asador.style.setProperty('--dnj-oy',`${((sp.top+sp.bottom)/2*100).toFixed(2)}%`);
  }
  function paintPicker(){
    const list=M().usable(s);
    refs.picker.replaceChildren(...list.map(p=>{
      const b=el('button','dnj-pick',p.name);b.type='button';b.setAttribute('role','radio');
      b.dataset.dnjProduct=p.id;b.setAttribute('aria-checked',String(p.id===current));b.tabIndex=p.id===current?0:-1;
      return b;
    }));
    refs.picker.hidden=list.length<2;
  }
  /* segundo selector: la carne (cada pan × carne es una variante del plato en el Pedido) */
  function paintMeats(){
    const list=M().meats(s);
    refs.meats.replaceChildren(...list.map(m=>{
      const b=el('button','dnj-pick',m.name);b.type='button';b.setAttribute('role','radio');
      b.dataset.dnjMeat=m.id;b.setAttribute('aria-checked',String(m.id===meat));b.tabIndex=m.id===meat?0:-1;
      return b;
    }));
    refs.meats.hidden=list.length<2;
  }
  function paintSauceChips(){
    refs.sauces.replaceChildren(...s.sauces.map(x=>{
      const b=el('button','dnj-chip');b.type='button';b.dataset.dnjSauce=x.id;b.setAttribute('aria-pressed',String(chosen.has(x.id)));
      const dot=el('span','dnj-dot');dot.style.background=x.color;b.append(dot,el('span','',x.name));return b;
    }));
    refs.sauces.hidden=!s.sauces.length;
  }
  function paintRail(){
    refs.rail.replaceChildren(...s.stages.map((st,i)=>{
      const li=el('li');const b=el('button','dnj-step');b.type='button';b.dataset.dnjStep=String(i);
      b.append(el('span','dnj-step-n',String(i+1)),el('span','dnj-step-t',fill(st.kicker.replace(/^\d+\s*·\s*/,''))));
      li.append(b);return li;
    }));
  }
  /* el relleno: la carne cortada y cada ingrediente, colocados en la abertura del pan */
  function paintFillings(){
    const p=product();if(!p)return;
    const items=[{id:'carne',key:'meat:slices'},...s.salad.map(x=>({id:x.id,key:`salad:${x.id}`}))];
    const flat=p.shape==='flat',n=items.length;
    refs.fill=items.map((it,i)=>{
      const img=el('img','dnj-filling');img.alt='';img.decoding='async';img.dataset.dnjFilling=it.id;
      const u=urls.get(it.key);if(u)img.src=u;
      /* pita: un montón en la boca del pan; dürüm: una franja a lo largo del centro */
      const t=n>1?i/(n-1):.5;
      const x=flat?.3+.4*t:.5+(i?((i%2?-1:1)*(.07+.05*Math.floor((i-1)/2))):0);
      const y=flat?.5+(i%2?-.04:.03):.47-(i?.02:0)+(i%2?.01:-.01);
      const w=i===0?(flat?.46:.5):(flat?.32:.36);
      img.style.left=`${((x-w/2)*100).toFixed(2)}%`;img.style.width=`${(w*100).toFixed(2)}%`;
      img.dataset.cy=String(y);img.style.zIndex=String(i+1);
      if(it.id==='carne')img.style.filter=toneFilter();
      return img;
    });
    refs.fillings.replaceChildren(...refs.fill);
  }
  /* las salsas: un zigzag por salsa elegida sobre el relleno */
  function paintSauce(){
    const p=product();if(!p)return;
    const H=Math.round(100*(breadRatio||.5));
    refs.sauce.setAttribute('viewBox',`0 0 100 ${H}`);
    const flat=p.shape==='flat',list=chosenSauces();
    refs.saucePaths=list.map((x,i)=>{
      /* un hilo de salsa: ondas suaves de lado a lado, cada salsa desfasada */
      const y=H*(flat?.47:.42)+i*H*.05,x0=flat?24:30,x1=flat?76:70,amp=H*.07,waves=4.5,ph=i*1.3;
      let d='';
      for(let k=0;k<=48;k++){const t=k/48,xx=x0+(x1-x0)*t,yy=y+Math.sin(t*waves*2*Math.PI+ph)*amp*(.75+.25*Math.sin(t*Math.PI));d+=`${k?' L':'M'}${xx.toFixed(2)} ${yy.toFixed(2)}`}
      const path=document.createElementNS(SVG,'path');
      path.setAttribute('d',d);path.setAttribute('pathLength','1');path.setAttribute('fill','none');
      path.setAttribute('stroke',x.color);path.setAttribute('stroke-width','1.5');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
      path.style.strokeDasharray='1';path.style.strokeDashoffset='1';path.dataset.dnjLine=x.id;
      return path;
    });
    refs.sauce.replaceChildren(...refs.saucePaths);
  }
  /* movimiento reducido: las seis etapas, una debajo de otra */
  function paintAll(){
    const p=product();if(!p)return;
    const src=k=>urls.get(k)||'';
    const comp=[['scene:asador',null],['scene:asador','meat:slices'],['scene:encimera',`${p.id}:abierto`],['scene:encimera','meat:slices'],['scene:encimera',`${p.id}:abierto`],['scene:encimera',`${p.id}:cerrado`]];
    refs.all.replaceChildren(...s.stages.map((st,i)=>{
      const li=el('li','dnj-all-step');li.dataset.dnjAllStep=String(i);
      const fig=el('div','dnj-all-fig');
      const bg=el('img','dnj-all-bg');bg.alt='';bg.loading='lazy';const bs=src(comp[i][0]);if(bs)bg.src=bs;fig.append(bg);
      if(comp[i][1]){const pr=el('img','dnj-all-prod');pr.alt='';pr.loading='lazy';const ps=src(comp[i][1]);if(ps)pr.src=ps;fig.append(pr)}
      li.append(fig,el('p','dnj-kicker',fill(st.kicker)),el('h3','dnj-name',fill(st.title)),el('p','dnj-text',fill(st.text)));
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
    const p=product(),o=orderCatalog(),info=M().orderInfo(p,o.catalog,o.enabled,meatNow());
    const extras=info.ok?M().extrasFor(chosenSauces(),o.catalog.get(p.dishId)):[];
    return {...info,extras,text:info.price!==null&&info.price!==undefined?o.fmt(info.price):''};
  }
  function paintOrder(){
    const p=product();if(!p||!mounted)return;
    const info=orderInfo();
    refs.price.textContent=info.ok?info.text:'';refs.price.hidden=!info.ok;
    refs.add.textContent=s.labels.add;refs.add.disabled=!info.ok;refs.add.dataset.dnjDish=p.dishId||'';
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
    const ok=window.RestaurantOrder.add(p.dishId,{variant:info.variant||'',extras:info.extras,from:refs.add});
    const m=meatNow();
    status=ok?`${s.labels.added}: ${p.name}${m?` · ${m.name}`:''}`:s.labels.noOrder;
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
  /* la foto del asador cubre el escenario (16:9) y se encuadra para que el cono quede a la
     derecha del texto (horizontal) o en la mitad alta (vertical) */
  function frameAsador(w,h,narrow,zoom,par){
    const sp=s.spit,cy=(sp.top+sp.bottom)/2;
    /* en vertical, cubrir la pantalla con una foto 16:9 ampliaría el cono hasta llenarla: se
       muestra como una banda ancha (bordes fundidos en CSS) con el aparato entero */
    const cw=narrow?Math.max(w*2.3,h*.9*16/9*.62):Math.max(w*1.12,h*1.12*16/9),ch=cw*9/16;
    const fx=narrow?.5:.62,fy=narrow?.4:.5;
    const left=Math.min(0,Math.max(w-cw,fx*w-sp.x*cw));
    const top=narrow?fy*h-cy*ch:Math.min(0,Math.max(h-ch,fy*h-cy*ch));
    const n=refs.scene.asador.style;
    n.width=`${cw.toFixed(1)}px`;n.height=`${ch.toFixed(1)}px`;
    n.transform=`translate3d(${left.toFixed(1)}px,${(top+par).toFixed(1)}px,0) scale(${zoom.toFixed(4)})`;
    return {cw,ch,left,top};
  }
  function paintCone(p){
    if(!texW||!refs.cone)return;
    const cone=refs.cone,hPx=cone.clientHeight||1;
    const dispW=texW*hPx/(texH||1);
    const off=M().spinOffset(spinT,p,s.spin,dispW);
    cone.style.backgroundPosition=`${(-off).toFixed(1)}px 0`;
  }
  function paint(p){
    const S=M().scenes(p),C=M().cone(p),K=M().knife(p),B=M().bread(p),F=M().fx(p),X=M().parallax(p,s.depth);
    const w=refs.stage.clientWidth,h=refs.stage.clientHeight,narrow=narrowQ.matches;
    /* escenas */
    frameAsador(w,h,narrow,S.zoom*(1+.02*s.depth),X.bg);
    refs.scene.asador.style.opacity=S.asador.toFixed(3);
    const enc=refs.scene.encimera.style;enc.opacity=S.encimera.toFixed(3);
    enc.transform=`translate3d(0,${X.bg.toFixed(1)}px,0) scale(${X.bgScale.toFixed(3)})`;
    refs.fire.style.opacity=(F.fire*S.asador).toFixed(3);
    /* cono y cuchillo */
    refs.cone.style.opacity=C.opacity.toFixed(3);refs.cap.style.opacity=C.opacity.toFixed(3);
    refs.cone.style.filter=toneFilter(C.shave);
    paintCone(p);
    const sp=s.spit,coneH=sp.bottom-sp.top;
    const yAt=t=>sp.top+coneH*t,halfAt=t=>(sp.topWidth+(sp.bottomWidth-sp.topWidth)*t)/2;
    const kn=refs.knife.style,kh=coneH*.62;
    kn.opacity=K.opacity.toFixed(3);
    kn.height=`${(kh*100).toFixed(2)}%`;
    kn.left=`${((sp.x+halfAt(K.y)-.012)*100).toFixed(2)}%`;
    kn.top=`${((yAt(K.y)-kh*.78)*100).toFixed(2)}%`;
    kn.transform=`translate3d(0,${(K.saw*6).toFixed(1)}px,0) rotate(${K.tilt.toFixed(2)}deg)`;
    M().shavings(p,SHAVINGS).forEach((v,i)=>{
      const d=refs.shave[i].style;
      if(!v){d.opacity='0';return}
      /* nace en la superficie del cono (a la altura del cuchillo) y cae a la bandeja del espetón */
      const y=yAt(v.y0),x=sp.x+v.side*halfAt(v.y0);
      const tray=Math.min(.98,sp.bottom+.01),yy=y+(tray-y)*v.fall*v.fall,xx=x+v.side*v.drift*.06*v.fall;
      d.left=`${(xx*100).toFixed(2)}%`;d.top=`${(yy*100).toFixed(2)}%`;
      d.opacity=v.opacity.toFixed(3);d.transform=`translate(-50%,-50%) rotate(${v.spin.toFixed(1)}deg)`;
    });
    /* el pan y el relleno */
    const base=narrow?Math.min(w*.9,h*.44):Math.min(w*.44,h*.66);
    const bx=(narrow?.5:.62)*w,by=(narrow?.37:.58)*h;
    const bw=base*B.scale,bh=bw*(breadRatio||.5);
    const b=refs.build.style;
    b.width=`${bw.toFixed(1)}px`;b.height=`${bh.toFixed(1)}px`;
    b.transform=`translate3d(${(bx-bw/2+B.x*w).toFixed(1)}px,${(by-bh/2+B.y*h+X.mid).toFixed(1)}px,0)`;
    b.opacity=B.opacity.toFixed(3);
    refs.open.style.opacity=B.open.toFixed(3);refs.closed.style.opacity=B.closed.toFixed(3);
    const FL=M().fillings(p,Math.max(0,(refs.fill||[]).length-1));
    (refs.fill||[]).forEach((img,i)=>{
      const f=FL[i];
      const cy=Number(img.dataset.cy)||.47,ih=img.naturalHeight&&img.naturalWidth?img.naturalHeight/img.naturalWidth:.6;
      const wPx=bw*parseFloat(img.style.width)/100;
      img.style.top=`${((cy*bh-wPx*ih/2+f.y*h)).toFixed(1)}px`;
      img.style.opacity=f.opacity.toFixed(3);
      img.style.transform=`scale(${f.squash.toFixed(3)},${(2-f.squash).toFixed(3)})`;
    });
    M().sauces(p,(refs.saucePaths||[]).length).forEach((v,i)=>{
      const path=refs.saucePaths[i];path.style.strokeDashoffset=(1-v.draw).toFixed(4);path.style.opacity=v.opacity.toFixed(3);
    });
    /* tarjeta */
    const i=M().stageAt(p);
    refs.sauces.classList.toggle('is-on',p>=3.9&&p<5.5);
    refs.order.classList.toggle('is-on',F.order>.5);
    refs.order.style.opacity=F.order.toFixed(3);
    refs.sec.style.setProperty('--dnj-p',p.toFixed(3));
    if(p<2.1&&s.spin>0)startLoop();else stopLoop();
    if(i!==lastP){lastP=i;paintStage(i)}
  }
  function paintStage(i){
    const p=product(),st=s.stages[i];if(!p||!st)return;
    refs.kicker.textContent=fill(st.kicker);refs.name.textContent=fill(st.title);refs.text.textContent=fill(st.text);
    $$('.dnj-step',refs.rail).forEach(b=>{const on=Number(b.dataset.dnjStep)===i;b.classList.toggle('is-on',on);
      if(on)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    refs.sec.dataset.dnjStage=st.id;root.dataset.donerJourneyStage=st.id;
    say(`${fill(st.kicker)} · ${fill(st.title)}`);
  }

  /* ------------------------------------------------------------------ giro (un bucle, sólo cuando hace falta) */
  function startLoop(){if(!loop&&visible&&!reduced()&&!document.hidden&&s?.spin>0){lastT=performance.now();loop=requestAnimationFrame(tick)}}
  function stopLoop(){cancelAnimationFrame(loop);loop=0}
  function tick(t){
    loop=0;if(!mounted)return;
    spinT+=Math.min(.05,(t-lastT)/1000);lastT=t;
    paintCone(progress);
    if(progress<2.1)loop=requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ imágenes */
  async function want(key,m){
    if(urls.has(key))return;
    const u=await resolve(m);if(u)urls.set(key,u);
  }
  function setSources(){
    const p=product();if(!p)return;
    const set=(img,k)=>{const u=urls.get(k);if(img&&u&&img.getAttribute('src')!==u)img.src=u};
    M().SCENES.forEach(k=>set($('.dnj-scene-img',refs.scene[k]),`scene:${k}`));
    set(refs.knife,'meat:knife');
    set(refs.open,`${p.id}:abierto`);set(refs.closed,`${p.id}:cerrado`);
    const tex=urls.get('meat:texture');
    if(tex){
      refs.sec.style.setProperty('--dnj-tex',`url("${tex}")`);
      const probe=new Image();probe.onload=()=>{texW=probe.naturalWidth;texH=probe.naturalHeight;onScroll()};probe.src=tex;
    }
    refs.open.onload=()=>{if(refs.open?.naturalWidth){breadRatio=refs.open.naturalHeight/refs.open.naturalWidth;paintSauce();onScroll()}};
    if(refs.open.complete&&refs.open.naturalWidth)refs.open.onload();
    paintFillings();paintSauce();
    if(reduced())paintAll();
    onScroll();
  }
  async function loadImages(){
    const p=product();if(!p)return;
    await Promise.all([
      ...M().SCENES.map(k=>want(`scene:${k}`,s.scenes[k])),
      want('meat:texture',s.meat.texture),want('meat:slices',s.meat.slices),want('meat:knife',s.meat.knife),
      ...s.salad.map(x=>want(`salad:${x.id}`,x.media)),
      want(`${p.id}:abierto`,p.media.abierto),want(`${p.id}:cerrado`,p.media.cerrado)
    ]);
    if(mounted)setSources();
  }

  /* ------------------------------------------------------------------ gestos */
  function select(id){
    const p=M().match(s,id);if(!p)return false;
    if(p.id===current)return true;
    current=p.id;status='';refs.openOrder.hidden=true;lastP=-1;breadRatio=0;
    refs.open.removeAttribute('src');refs.closed.removeAttribute('src');
    refs.sec.style.setProperty('--dnj-accent',p.accent);
    paintPicker();paintRail();paintFillings();paintSauce();paintOrder();
    if(near)loadImages();
    if(reduced())paintAll();else onScroll();
    say(p.name);
    return true;
  }
  function selectMeat(id){
    const m=M().matchMeat(s,id);if(!m)return false;
    if(m.id===meat)return true;
    meat=m.id;status='';refs.openOrder.hidden=true;lastP=-1;
    paintMeats();paintRail();paintFillings();paintOrder();
    if(reduced())paintAll();else onScroll();
    say(m.name);
    return true;
  }
  function toggleSauce(id){
    if(!s.sauces.some(x=>x.id===id))return false;
    if(chosen.has(id))chosen.delete(id);else chosen.add(id);
    status='';paintSauceChips();paintSauce();paintOrder();lastP=-1;
    if(reduced())paintAll();else onScroll();
    return chosen.has(id);
  }
  function goTo(i){
    const r=refs.sec.getBoundingClientRect(),vh=innerHeight||1,run=Math.max(1,r.height-vh);
    const y=scrollY+r.top+run*((Math.max(0,Math.min(N-1,i))+.5)/N);
    window.scrollTo({top:Math.round(y),behavior:reduced()?'auto':'smooth'});
  }
  function onClick(e){
    const pick=e.target.closest('[data-dnj-product]');if(pick){select(pick.dataset.dnjProduct);return}
    const mp=e.target.closest('[data-dnj-meat]');if(mp){selectMeat(mp.dataset.dnjMeat);return}
    const chip=e.target.closest('[data-dnj-sauce]');if(chip){toggleSauce(chip.dataset.dnjSauce);return}
    const step=e.target.closest('[data-dnj-step]');if(step){goTo(Number(step.dataset.dnjStep));return}
    const act=e.target.closest('[data-dnj-act]')?.dataset.dnjAct;
    if(act==='add')addToOrder();
    else if(act==='order')window.RestaurantOrder?.open?.(e.target.closest('[data-dnj-act]'));
  }
  function onReduced(){
    if(!mounted)return;
    refs.sec.classList.toggle('is-reduced',reduced());
    if(reduced()){stopLoop();paintAll()}else{lastP=-1;onScroll()}
  }
  document.addEventListener('keydown',e=>{
    const group=mounted&&e.target.closest?.('.dnj-picker');if(!group)return;
    if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
    if(group===refs.meats){
      const list=M().meats(s),i=list.findIndex(m=>m.id===meat);if(!list.length)return;
      const n=list[(i+d+list.length)%list.length];selectMeat(n.id);$(`[data-dnj-meat="${n.id}"]`,refs.meats)?.focus();return;
    }
    const list=M().usable(s),i=list.findIndex(p=>p.id===current);
    const n=list[(i+d+list.length)%list.length];select(n.id);$(`[data-dnj-product="${n.id}"]`,refs.picker)?.focus();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLoop();else onScroll()});

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.doner);
      if(!M().ready(next)){s=next;unmount();return}
      const sig=JSON.stringify(next);
      if(mounted&&sig===signature){paintOrder();return}
      const fresh=!mounted;
      if(sig!==signature)urls.clear();
      s=next;signature=sig;
      if(fresh){build();chosen=new Set(s.sauces.filter(x=>x.on).map(x=>x.id))}
      else chosen=new Set([...chosen].filter(id=>s.sauces.some(x=>x.id===id)));
      refs.sec.classList.toggle('is-reduced',reduced());
      current=(M().match(s,current)||M().match(s,s.start)||M().usable(s)[0]).id;
      meat=(M().matchMeat(s,meat)||M().matchMeat(s,s.startMeat)||M().meats(s)[0])?.id||'';
      lastP=-1;
      paintTexts();paintPicker();paintMeats();paintSauceChips();paintRail();paintFillings();paintSauce();paintOrder();
      if(reduced())paintAll();
      if(near)await loadImages();
      onScroll();
    }).catch(err=>{console.error('[doner-journey]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  window.RestaurantDonerJourney=Object.freeze({
    refresh,select:id=>mounted&&select(id),goTo:i=>mounted&&goTo(i),add:()=>mounted&&addToOrder(),
    sauce:id=>mounted&&toggleSauce(id),meat:id=>mounted&&selectMeat(id),
    /* prueba: pintar un progreso concreto sin desplazar la página (null lo suelta) */
    paintAt:p=>{if(!mounted)return false;if(p===null||p===undefined){held=null;onScroll();return true}
      held=progress=Math.max(0,Math.min(N,Number(p)||0));paint(progress);return true},
    mediaNamespace:()=>`project/doner/${M().slug(String(cfg()?.get?.('brand.name')||'restaurant'))||'restaurant'}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!s?.enabled};
      const p=product(),info=orderInfo(),i=M().stageAt(progress);
      const op=n=>Number(n?.style.opacity||0);
      const sh=refs.shave.filter(d=>Number(d.style.opacity||0)>.05).length;
      return {mounted:true,product:p.id,dishId:p.dishId,variant:p.variant,name:p.name,meat,meats:$$('.dnj-pick',refs.meats).map(b=>b.dataset.dnjMeat),meatsHidden:refs.meats.hidden,coneFilter:refs.cone.style.filter,progress,stage:s.stages[i].id,stageIndex:i,
        scenes:{asador:op(refs.scene.asador),encimera:op(refs.scene.encimera)},
        cone:{opacity:op(refs.cone),offset:refs.cone.style.backgroundPosition,tex:texW>0},knife:op(refs.knife),shavings:sh,
        bread:{opacity:op(refs.build),open:op(refs.open),closed:op(refs.closed)},
        fillings:(refs.fill||[]).map(n=>({id:n.dataset.dnjFilling,opacity:Number(n.style.opacity||0),src:!!n.getAttribute('src')})),
        sauces:{chosen:[...chosen],drawn:(refs.saucePaths||[]).map(n=>({id:n.dataset.dnjLine,draw:+(1-Number(n.style.strokeDashoffset||1)).toFixed(3)})),chips:refs.sauces.classList.contains('is-on')},
        looping:!!loop,
        card:{kicker:refs.kicker.textContent,title:refs.name.textContent,text:refs.text.textContent},
        picker:$$('.dnj-pick',refs.picker).map(b=>b.dataset.dnjProduct),rail:$$('.dnj-step',refs.rail).length,
        src:{open:refs.open.getAttribute('src')||'',closed:refs.closed.getAttribute('src')||'',knife:refs.knife.getAttribute('src')||''},
        order:{ok:info.ok,reason:info.reason,price:info.price,text:info.text,variant:info.variant||'',variantLabel:info.variantLabel||'',extras:info.extras,dish:refs.add.dataset.dnjDish,status:refs.status.textContent,on:refs.order.classList.contains('is-on')},
        reduced:reduced(),near,visible,loaded:[...urls.keys()],demo:!refs.demo.hidden};
    }
  });
  refresh();
})();
