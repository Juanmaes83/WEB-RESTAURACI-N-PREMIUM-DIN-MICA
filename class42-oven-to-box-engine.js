/* CLASS 42 — DEL OBRADOR A LA CAJA · MOTOR

   Una sección antes de «Visita»: arriba, las pizzas en arco (la elegida manda en todo);
   en el centro, la tabla vista desde arriba con la pizza registrada; al lado, la etapa
   (masa, ingredientes, horno, corte) con su texto. Se avanza tocando la tabla, con los
   botones o con las flechas. Tras el corte, «Llevar a la caja»: la pizza cortada se levanta
   y cae en su caja (la caja está registrada al mismo círculo), y aparece el resumen con
   «Añadir al pedido», que usa la API del Pedido (Class 32) con el id de la carta.

   · Half Orbit (Class 24): si está activo, la pizza que el visitante deja al frente del
     arco se elige aquí también (por id de carta o id de pizzaSliceOrbit).
   · Movimiento reducido: sin animaciones; se ven todas las etapas a la vez.
   · Apagado: sin DOM ni escuchas, y el cargador ni siquiera descarga este archivo.
   · Las fotos se piden cuando la sección se acerca a la pantalla, y sólo las de la pizza
     elegida. */
(() => {
  'use strict';
  const M=()=>window.RestaurantOvenToBoxModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  if(!M()||window.RestaurantOvenToBox)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reducedQ=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const KEY='modules.ovenToBox';
  const BOX=4;

  let s=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let current='',index=0,qty=1,near=false,io=null,anim=null,status='',halfOff=null,halfSeen='',lastSync='';
  let orderWait=0,orderTries=0;
  const urls=new Map();           // "pizza:etapa" → url resuelta

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const pizza=()=>s?.pizzas.find(p=>p.id===current)||null;
  const reduced=()=>reducedQ.matches;
  const say=t=>{if(refs.live){refs.live.textContent='';requestAnimationFrame(()=>{if(refs.live)refs.live.textContent=t})}};

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const sec=el('section','otb');sec.id='oven-to-box';sec.setAttribute('aria-labelledby','otb-title');
    sec.innerHTML=`<div class="otb-inner">
  <header class="otb-head"><p class="otb-eyebrow"></p><h2 class="otb-title" id="otb-title"></h2><p class="otb-lead"></p><p class="otb-demo" hidden></p></header>
  <div class="otb-picker" role="radiogroup"></div>
  <div class="otb-main">
    <div class="otb-stage" tabindex="0" role="group" aria-roledescription="escena">
      <div class="otb-frame"><div class="otb-layers"></div></div>
      <p class="otb-hint"></p>
    </div>
    <div class="otb-side">
      <div class="otb-steps" role="tablist"></div>
      <div class="otb-card"><p class="otb-kicker"></p><h3 class="otb-name"></h3><p class="otb-text"></p></div>
      <div class="otb-nav"><button type="button" class="otb-btn" data-otb-act="prev"></button><button type="button" class="otb-btn otb-primary" data-otb-act="next"></button></div>
      <div class="otb-order" hidden>
        <p class="otb-ing"></p>
        <div class="otb-buy"><span class="otb-price"></span>
          <div class="otb-qty" role="group"><button type="button" class="otb-step" data-otb-qty="-1" aria-label="Una menos">−</button><output class="otb-qty-n" aria-live="polite">1</output><button type="button" class="otb-step" data-otb-qty="1" aria-label="Una más">+</button></div></div>
        <button type="button" class="otb-btn otb-primary otb-add" data-otb-act="add"></button>
        <p class="otb-status" role="status"></p>
        <div class="otb-after"><button type="button" class="otb-btn otb-link" data-otb-act="order" hidden></button><button type="button" class="otb-btn otb-link" data-otb-act="again"></button></div>
      </div>
    </div>
  </div>
  <ol class="otb-all"></ol>
  <p class="otb-live" aria-live="polite"></p>
</div>`;
    refs={sec,eyebrow:$('.otb-eyebrow',sec),title:$('.otb-title',sec),lead:$('.otb-lead',sec),demo:$('.otb-demo',sec),
      picker:$('.otb-picker',sec),stage:$('.otb-stage',sec),frame:$('.otb-frame',sec),layers:$('.otb-layers',sec),hint:$('.otb-hint',sec),
      steps:$('.otb-steps',sec),kicker:$('.otb-kicker',sec),name:$('.otb-name',sec),text:$('.otb-text',sec),
      prev:$('[data-otb-act="prev"]',sec),next:$('[data-otb-act="next"]',sec),order:$('.otb-order',sec),ing:$('.otb-ing',sec),
      price:$('.otb-price',sec),qtyN:$('.otb-qty-n',sec),add:$('.otb-add',sec),status:$('.otb-status',sec),
      openOrder:$('[data-otb-act="order"]',sec),again:$('[data-otb-act="again"]',sec),all:$('.otb-all',sec),live:$('.otb-live',sec)};
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(sec,anchor);else ($('main')||document.body).append(sec);
    sec.addEventListener('click',onClick);
    sec.addEventListener('keydown',onKey);
    reducedQ.addEventListener?.('change',onReduced);
    window.addEventListener('restaurant:motion-change',attachHalfOrbit);
    io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!near){near=true;loadImages()}},{rootMargin:'700px 0px'});
    io.observe(sec);
    mounted=true;root.dataset.ovenToBox='ready';
  }
  function unmount(){
    if(!mounted)return;
    anim?.cancel?.();anim=null;io?.disconnect();io=null;halfOff?.();halfOff=null;clearTimeout(orderWait);
    reducedQ.removeEventListener?.('change',onReduced);
    window.removeEventListener('restaurant:motion-change',attachHalfOrbit);
    refs.sec?.remove();refs={};mounted=false;near=false;signature='';urls.clear();
    delete root.dataset.ovenToBox;
  }

  /* ------------------------------------------------------------------ pintado */
  function paintTexts(){
    refs.eyebrow.textContent=s.eyebrow;refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.demo.textContent=s.labels.demo;refs.demo.hidden=!s.demoMedia;
    refs.picker.setAttribute('aria-label',s.labels.choose);
    refs.hint.textContent=s.labels.hint;
    refs.prev.textContent=s.labels.prev;
    refs.again.textContent=s.labels.again;refs.openOrder.textContent=s.labels.openOrder;
    $('.otb-qty',refs.sec).setAttribute('aria-label',s.labels.qty);
    refs.steps.setAttribute('aria-label',s.labels.stage);
  }
  function paintPicker(){
    const list=M().usable(s);
    refs.picker.replaceChildren(...list.map((p,i)=>{
      const b=el('button','otb-pick');b.type='button';b.dataset.otbPizza=p.id;b.setAttribute('role','radio');
      b.style.setProperty('--i',String(i));b.style.setProperty('--n',String(list.length));b.style.setProperty('--pick-accent',p.accent);
      const f=el('span','otb-pick-img');const img=el('img');img.alt='';img.decoding='async';img.dataset.otbThumb=p.id;
      const a=M().anchorFor(s,p,'horno'),pl=M().place(a,1);
      Object.assign(img.style,{width:`${pl.width}%`,left:`${pl.left}%`,top:`${pl.top}%`});
      f.append(img);b.append(f,el('span','otb-pick-name',p.name));
      return b;
    }));
    paintPickState();
  }
  function paintPickState(){
    $$('.otb-pick',refs.picker).forEach(b=>{const on=b.dataset.otbPizza===current;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;b.classList.toggle('is-on',on)});
  }
  function layer(key,cls){
    const img=el('img',`otb-layer ${cls}`);img.alt='';img.decoding='async';img.dataset.otbLayer=key;img.draggable=false;
    return img;
  }
  /* capas de la pizza actual: 4 etapas + caja vacía + caja con pizza + pizza que vuela */
  function paintLayers(){
    const p=pizza();if(!p)return;
    const nodes=[];
    M().STAGES.forEach(k=>nodes.push(layer(k,'is-board')));
    nodes.push(layer('box-empty','is-box'),layer('caja','is-box'),layer('fly','is-fly'));
    refs.layers.replaceChildren(...nodes);
    for(const n of nodes){
      const k=n.dataset.otbLayer,stage=k==='box-empty'?'caja':k==='fly'?'corte':k;
      const pl=M().place(M().anchorFor(s,p,stage),s.fill);
      Object.assign(n.style,{width:`${pl.width}%`,left:`${pl.left}%`,top:`${pl.top}%`});
      if(k==='fly')n.style.clipPath=M().circle(M().anchorFor(s,p,'corte'));
    }
    if(!s.box.empty&&!p.media.caja)nodes.find(n=>n.dataset.otbLayer==='box-empty')?.remove();
    setSources();
    paintAll();
  }
  function srcFor(p,k){
    if(k==='box-empty')return urls.get(`box:empty`)||'';
    if(k==='fly')return urls.get(`${p.id}:corte`)||'';
    return urls.get(`${p.id}:${k}`)||'';
  }
  function setSources(){
    const p=pizza();if(!p||!near)return;
    $$('.otb-layer',refs.layers).forEach(n=>{const u=srcFor(p,n.dataset.otbLayer);if(u&&n.getAttribute('src')!==u)n.src=u});
    $$('[data-otb-thumb]',refs.picker).forEach(n=>{const u=urls.get(`${n.dataset.otbThumb}:horno`);if(u&&n.getAttribute('src')!==u)n.src=u});
    $$('[data-otb-all]',refs.all).forEach(n=>{const [id,k]=n.dataset.otbAll.split('|');const u=urls.get(`${id}:${k}`);if(u&&n.getAttribute('src')!==u)n.src=u});
  }
  function paintAll(){
    const p=pizza();if(!p)return;
    const items=[...M().STAGES.map((k,i)=>({k,i,st:s.stages[i]})),{k:'caja',i:BOX,st:{kicker:`5 · ${s.labels.box}`,title:p.name,text:p.ingredients.join(', ')}}];
    refs.all.replaceChildren(...items.filter(x=>x.k!=='caja'||p.media.caja).map(x=>{
      const li=el('li','otb-all-item');li.dataset.otbAllStep=String(x.i);
      const f=el('div','otb-all-frame');const img=el('img','otb-layer');img.alt='';img.dataset.otbAll=`${p.id}|${x.k}`;
      const pl=M().place(M().anchorFor(s,p,x.k),s.fill);Object.assign(img.style,{width:`${pl.width}%`,left:`${pl.left}%`,top:`${pl.top}%`});
      f.append(img);
      li.append(f,el('p','otb-kicker',x.st.kicker),el('h3','otb-all-title',x.k==='caja'?x.st.title:x.st.title),el('p','otb-all-text',x.k==='caja'?x.st.text:M().text(x.st.text,p)));
      return li;
    }));
    setSources();
  }
  function paintSteps(){
    const p=pizza();
    const items=[...s.stages.map((st,i)=>[i,st.kicker]),...(p?.media.caja?[[BOX,`5 · ${s.labels.box}`]]:[])];
    refs.steps.replaceChildren(...items.map(([i,t])=>{
      const b=el('button','otb-tab',t);b.type='button';b.setAttribute('role','tab');b.dataset.otbStep=String(i);
      return b;
    }));
  }
  function paintStep(){
    const p=pizza();if(!p)return;
    const inBox=index===BOX;
    refs.sec.style.setProperty('--otb-accent',p.accent);refs.sec.style.setProperty('--otb-bg',p.bg);
    refs.sec.dataset.otbStage=inBox?'caja':M().STAGES[index];refs.sec.dataset.otbPizza=p.id;
    refs.frame.dataset.scene=inBox?'box':'board';
    $$('.otb-layer',refs.layers).forEach(n=>{
      const k=n.dataset.otbLayer;
      const on=inBox?(k==='caja'||(!p.media.caja&&k==='box-empty')):k===M().STAGES[index];
      n.classList.toggle('is-on',on);
    });
    $$('.otb-tab',refs.steps).forEach(b=>{const on=Number(b.dataset.otbStep)===index;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
    $$('.otb-all-item',refs.all).forEach(li=>li.classList.toggle('is-on',Number(li.dataset.otbAllStep)===index));
    if(inBox){refs.kicker.textContent=`5 · ${s.labels.box}`;refs.name.textContent=p.name;refs.text.textContent=''}
    else{const st=s.stages[index];refs.kicker.textContent=st.kicker;refs.name.textContent=st.title;refs.text.textContent=M().text(st.text,p)}
    refs.text.hidden=!refs.text.textContent;
    refs.stage.setAttribute('aria-label',`${p.name} · ${inBox?s.labels.box:s.stages[index].title}`);
    refs.prev.disabled=index===0;
    refs.next.textContent=index===BOX-1?s.labels.toBox:index===BOX?s.labels.back:s.labels.next;
    refs.next.dataset.otbAct=index===BOX-1?'box':index===BOX?'board':'next';
    refs.order.hidden=!inBox;
    paintOrder();
  }

  /* ------------------------------------------------------------------ pedido (Class 32) */
  function orderCatalog(){
    const O=window.RestaurantOrder,OM=window.RestaurantOrderModel;
    const st=O?.state?.();
    if(!O||!OM||!st?.enabled||!st.mounted)return {enabled:false,catalog:null,fmt:v=>String(v)};
    const oc=OM.normalize(cfg()?.get?.('modules.order')??window.RestaurantDefaults?.modules?.order);
    return {enabled:true,catalog:OM.catalog(O.dishes(),oc),fmt:v=>OM.format(v,oc)};
  }
  function orderInfo(){
    const p=pizza(),o=orderCatalog(),info=M().orderInfo(p,o.catalog,o.enabled);
    return {...info,text:info.price!==null&&info.price!==undefined?o.fmt(info.price):''};
  }
  function paintOrder(){
    const p=pizza();if(!p||!mounted)return;
    const info=orderInfo();
    refs.ing.textContent=p.ingredients.join(' · ');refs.ing.hidden=!p.ingredients.length;
    refs.price.textContent=info.ok?info.text:'';refs.price.hidden=!info.ok;
    $('.otb-qty',refs.sec).hidden=!info.ok;
    refs.qtyN.textContent=String(qty);
    refs.add.textContent=s.labels.add;refs.add.disabled=!info.ok;
    refs.add.dataset.otbDish=p.dishId||'';
    refs.status.textContent=status||(info.ok?'':s.labels[info.reason]||'');
    /* el Pedido se carga aparte: si está encendido pero aún no montado, se vuelve a mirar */
    clearTimeout(orderWait);
    if(info.reason==='noOrder'&&(cfg()?.get?.('modules.order.enabled')??window.RestaurantDefaults?.modules?.order?.enabled)===true&&orderTries<40){
      orderTries++;orderWait=setTimeout(paintOrder,250);
    }else orderTries=0;
  }
  function addToOrder(){
    const p=pizza(),info=orderInfo();if(!p||!info.ok)return false;
    const ok=window.RestaurantOrder.add(p.dishId,{qty});
    status=ok?`${s.labels.added}: ${qty} × ${p.name}`:s.labels.noOrder;
    refs.openOrder.hidden=!ok;
    paintOrder();say(status);
    if(ok&&!reduced()&&typeof refs.add.animate==='function')refs.add.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:260});
    return ok;
  }

  /* ------------------------------------------------------------------ navegación */
  function go(i,{announce=true}={}){
    const p=pizza();if(!p)return;
    const max=p.media.caja?BOX:BOX-1;
    const n=Math.max(0,Math.min(max,i));
    const from=index;
    if(n===from&&refs.sec.dataset.otbStage)return;
    anim?.cancel?.();anim=null;
    index=n;
    if(n===BOX&&from===BOX-1)flyToBox();
    if(n!==BOX){status='';refs.openOrder.hidden=true}
    paintStep();
    if(reduced())$(`[data-otb-all-step="${n}"]`,refs.all)?.scrollIntoView?.({block:'nearest'});
    if(announce)say(n===BOX?`${p.name} · ${s.labels.box}`:`${s.stages[n].kicker} · ${s.stages[n].title}`);
  }
  /* la pizza cortada se levanta y cae en la caja (registrada al mismo círculo) */
  function flyToBox(){
    const f=$('[data-otb-layer="fly"]',refs.layers);
    if(!f||reduced()||typeof f.animate!=='function')return;
    refs.frame.classList.add('is-flying');root.dataset.ovenToBoxFlying='1';
    anim=f.animate([
      {opacity:1,transform:'translateY(0) scale(1)',filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'},
      {opacity:1,transform:'translateY(-5%) scale(1.07)',filter:'drop-shadow(0 26px 30px rgba(0,0,0,.45))',offset:.38},
      {opacity:1,transform:'translateY(0) scale(1)',filter:'drop-shadow(0 4px 6px rgba(0,0,0,.35))',offset:.78},
      {opacity:0,transform:'translateY(0) scale(1)',filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'}
    ],{duration:1300,easing:'cubic-bezier(.4,.05,.25,1)'});
    const done=()=>{refs.frame?.classList.remove('is-flying');delete root.dataset.ovenToBoxFlying;anim=null};
    anim.finished.then(done,done);
  }
  function select(id,{from='picker',announce=true}={}){
    const p=M().match(s,id);if(!p)return false;
    if(p.id===current)return true;
    anim?.cancel?.();anim=null;
    current=p.id;qty=1;status='';
    paintPickState();paintLayers();paintSteps();
    if(index===BOX&&!p.media.caja)index=BOX-1;
    refs.sec.dataset.otbFrom=from;
    paintStep();
    if(near)loadImages();
    if(announce)say(`${p.name} · ${p.ingredients.join(', ')}`);
    return true;
  }

  function onClick(e){
    const pick=e.target.closest('.otb-pick');if(pick){select(pick.dataset.otbPizza);return}
    const tab=e.target.closest('.otb-tab');if(tab){go(Number(tab.dataset.otbStep));return}
    const q=e.target.closest('[data-otb-qty]');if(q){qty=Math.max(1,Math.min(20,qty+Number(q.dataset.otbQty)));status='';paintOrder();return}
    const a=e.target.closest('[data-otb-act]');
    if(a){
      const act=a.dataset.otbAct;
      if(act==='prev')go(index-1);
      else if(act==='next'||act==='box')go(index+1);
      else if(act==='board')go(BOX-1);
      else if(act==='again')go(0);
      else if(act==='add')addToOrder();
      else if(act==='order')window.RestaurantOrder?.open?.(a);
      return;
    }
    if(e.target.closest('.otb-frame')&&index<BOX)go(index+1);
  }
  function onKey(e){
    const pick=e.target.closest?.('.otb-pick');
    if(pick&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault();const l=$$('.otb-pick',refs.picker),i=l.indexOf(pick);
      const n=e.key==='Home'?l[0]:e.key==='End'?l.at(-1):l[(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+l.length)%l.length];
      n.focus();select(n.dataset.otbPizza);return;
    }
    const tab=e.target.closest?.('.otb-tab');
    if(tab&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();const l=$$('.otb-tab',refs.steps),i=l.indexOf(tab);
      const n=e.key==='Home'?l[0]:e.key==='End'?l.at(-1):l[Math.max(0,Math.min(l.length-1,i+(e.key==='ArrowLeft'?-1:1)))];
      n.focus();go(Number(n.dataset.otbStep));return;
    }
    if(e.target===refs.stage){
      if(['ArrowRight','ArrowDown',' ','Enter','PageDown'].includes(e.key)){e.preventDefault();go(index+1)}
      else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(index-1)}
      else if(e.key==='Home'){e.preventDefault();go(0)}
      else if(e.key==='End'){e.preventDefault();go(BOX)}
    }
  }
  function onReduced(){if(!mounted)return;anim?.cancel?.();refs.sec.classList.toggle('is-reduced',reduced());paintStep()}

  /* ------------------------------------------------------------------ Half Orbit (Class 24) */
  function onHalf(st){
    if(!mounted||!s?.syncHalfOrbit||!st||st.mode!=='half-orbit'||!st.activeId)return;
    halfSeen=st.activeId;
    if(st.activeId===lastSync)return;
    lastSync=st.activeId;
    if(M().match(s,st.activeId))select(st.activeId,{from:'half-orbit',announce:false});
  }
  function attachHalfOrbit(){
    if(halfOff||!mounted)return;
    const H=window.RestaurantHalfOrbit;
    if(!H?.subscribe)return;
    halfOff=H.subscribe(onHalf);
    try{onHalf(H.state?.())}catch{}
  }

  /* ------------------------------------------------------------------ medios */
  async function loadImages(){
    const p=pizza();if(!p||!s)return;
    const jobs=[];
    const want=(k,m)=>{if(m&&!urls.has(k))jobs.push(resolve(m).then(u=>{if(u)urls.set(k,u)}))};
    [...M().STAGES,'caja'].forEach(k=>want(`${p.id}:${k}`,p.media[k]));
    want('box:empty',s.box.empty);
    M().usable(s).forEach(x=>want(`${x.id}:horno`,x.media.horno));
    await Promise.all(jobs);
    if(mounted)setSources();
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.ovenToBox);
      if(!M().ready(next)){s=next;unmount();return}
      const sig=JSON.stringify(next);
      if(mounted&&sig===signature){paintOrder();return}
      const fresh=!mounted;
      if(sig!==signature)urls.clear();
      s=next;signature=sig;
      if(fresh)build();
      refs.sec.classList.toggle('is-reduced',reduced());
      if(!M().match(s,current)){current=M().match(s,s.start)?.id||M().usable(s)[0].id;index=0}
      else current=M().match(s,current).id;
      paintTexts();paintPicker();paintLayers();paintSteps();paintStep();
      attachHalfOrbit();
      if(near)await loadImages();
    }).catch(err=>{console.error('[oven-to-box]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  window.RestaurantOvenToBox=Object.freeze({
    refresh,select:id=>mounted&&select(id),go:i=>mounted&&go(i),
    next:()=>mounted&&go(index+1),prev:()=>mounted&&go(index-1),box:()=>mounted&&go(BOX),
    add:()=>mounted&&addToOrder(),
    mediaNamespace:()=>`project/oven-to-box/${M().slug(String(cfg()?.get?.('brand.name')||'restaurant'))||'restaurant'}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!s?.enabled};
      const p=pizza(),on=$('.otb-layer.is-on',refs.layers),info=orderInfo();
      return {mounted:true,pizza:p.id,dishId:p.dishId,name:p.name,ingredients:[...p.ingredients],accent:p.accent,
        index,stage:index===BOX?'caja':M().STAGES[index],scene:refs.frame.dataset.scene,
        layer:on?.dataset.otbLayer||'',src:on?.getAttribute('src')||'',
        card:{kicker:refs.kicker.textContent,title:refs.name.textContent,text:refs.text.textContent},
        picker:$$('.otb-pick',refs.picker).map(b=>b.dataset.otbPizza),checked:$('.otb-pick[aria-checked="true"]',refs.picker)?.dataset.otbPizza||'',
        tabs:$$('.otb-tab',refs.steps).length,selectedTab:Number($('.otb-tab[aria-selected="true"]',refs.steps)?.dataset.otbStep??-1),
        order:{ok:info.ok,reason:info.reason,price:info.price,text:info.text,qty,dish:refs.add.dataset.otbDish,status:refs.status.textContent,visible:!refs.order.hidden},
        reduced:reduced(),flying:!!anim,near,loaded:[...urls.keys()],halfOrbit:{attached:!!halfOff,seen:halfSeen},from:refs.sec.dataset.otbFrom||'',
        demo:!refs.demo.hidden};
    }
  });
  refresh();
})();
