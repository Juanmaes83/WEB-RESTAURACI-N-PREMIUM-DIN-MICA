/* CLASS 48 — DESTAPAR · MOTOR

   Una sección antes de «Visita». A un lado, los recipientes APILADOS (el elegido sale de
   la pila); en el centro, la escena con el plato tapado. Al tocar la tapa (o el botón
   «Destapar», o al llegar con el scroll si `trigger: 'scroll'`) la tapa recortada se
   levanta y se desvanece, debajo aparece la foto destapada y sale vapor (canvas). Empieza
   el contador «Recién destapado · 00:07».

   Destapado, sobre el plato aparecen las PIEZAS: al elegir una, el utensilio (palillos,
   pinzas…) va hasta ella y se abre la lupa con su interior (foto `inside` o la propia foto
   ampliada) y su ficha. «Añadir al pedido» usa la API del Pedido (Class 32) con el id del
   plato de la carta. Con ratón fino el utensilio sigue al cursor sobre el plato.

   · Cambiar de recipiente pasa por una nube de vapor (CSS) que tapa el cambio de foto.
   · Movimiento reducido: sin animaciones, sin vapor y sin utensilio; destapar es inmediato.
   · Apagado: sin DOM ni escuchas, y el cargador ni siquiera descarga este archivo.
   · Las fotos se piden cuando la sección se acerca a la pantalla: las tres del plato
     elegido y la tapada de los demás (para la pila). */
(() => {
  'use strict';
  const M=()=>window.RestaurantUncoverModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  if(!M()||window.RestaurantUncover)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reducedQ=matchMedia('(prefers-reduced-motion: reduce)');
  const fineQ=matchMedia('(hover: hover) and (pointer: fine)');
  const root=document.documentElement;
  const KEY='modules.uncover';

  let s=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let current='',state='closed',piece='',near=false,io=null,ioScroll=null,anims=[],status='',autoDone=new Set();
  let freshStart=0,freshTimer=0,freshShown=0,steamRaf=0,steamParts=[],steamUntil=0,orderWait=0,orderTries=0,fogTimer=0;
  const urls=new Map();           // "plato:clave" → url resuelta
  const ratios=new Map();         // url → ancho/alto (utensilio)

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const lang=()=>(root.lang||'es').slice(0,2)==='en'?'en':'es';
  const T=()=>M().texts(s,lang());
  const dish=()=>s?.dishes.find(d=>d.id===current)||null;
  const reduced=()=>reducedQ.matches;
  const say=t=>{if(refs.live){refs.live.textContent='';requestAnimationFrame(()=>{if(refs.live)refs.live.textContent=t})}};
  /* nombres de la carta en el idioma de la página (como la ficha y la Pantalla partida) */
  function carta(){
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang()]?.dishes||{};
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    return new Map(list.filter(d=>d&&d.id).map(d=>[d.id,{...d,i18nName:names[d.id]?.name||''}]));
  }
  const nameOf=d=>M().dishName(d,lang(),carta());
  const utensil=d=>d?.utensil||s?.utensil||null;

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const sec=el('section','unc');sec.id='uncover';sec.setAttribute('aria-labelledby','unc-title');
    sec.innerHTML=`<div class="unc-inner">
  <header class="unc-head"><p class="unc-eyebrow"></p><h2 class="unc-title" id="unc-title"></h2><p class="unc-lead"></p><p class="unc-demo" hidden></p></header>
  <div class="unc-main">
    <div class="unc-stack" role="radiogroup"></div>
    <div class="unc-stagewrap">
      <div class="unc-scene" tabindex="0" role="group" aria-roledescription="escena">
        <img class="unc-img unc-closed" alt="" decoding="async" draggable="false">
        <img class="unc-img unc-open" alt="" decoding="async" draggable="false">
        <div class="unc-hots"></div>
        <img class="unc-lid" alt="" decoding="async" draggable="false">
        <canvas class="unc-steam" aria-hidden="true"></canvas>
        <div class="unc-fog" aria-hidden="true"></div>
        <img class="unc-utensil" alt="" decoding="async" draggable="false" aria-hidden="true" hidden>
        <div class="unc-lens" hidden><div class="unc-lens-img"></div></div>
        <p class="unc-fresh" aria-live="off" hidden></p>
      </div>
      <div class="unc-actions"><button type="button" class="unc-btn unc-primary" data-unc-act="toggle"></button><p class="unc-hint"></p></div>
    </div>
    <div class="unc-side">
      <p class="unc-kicker"></p><h3 class="unc-name"></h3><p class="unc-story"></p>
      <div class="unc-pieces-wrap" hidden><p class="unc-pieces-title"></p><div class="unc-pieces" role="group"></div></div>
      <div class="unc-piece" hidden><p class="unc-piece-k"></p><h4 class="unc-piece-name"></h4><p class="unc-piece-text"></p><button type="button" class="unc-btn unc-link" data-unc-act="close"></button></div>
      <div class="unc-order">
        <span class="unc-price"></span>
        <button type="button" class="unc-btn unc-primary unc-add" data-unc-act="add"></button>
        <p class="unc-status" role="status"></p>
        <button type="button" class="unc-btn unc-link" data-unc-act="order" hidden></button>
      </div>
    </div>
  </div>
  <p class="unc-live" aria-live="polite"></p>
</div>`;
    const q=c=>$(c,sec);
    refs={sec,eyebrow:q('.unc-eyebrow'),title:q('.unc-title'),lead:q('.unc-lead'),demo:q('.unc-demo'),stack:q('.unc-stack'),
      scene:q('.unc-scene'),closed:q('.unc-closed'),open:q('.unc-open'),lid:q('.unc-lid'),hots:q('.unc-hots'),steam:q('.unc-steam'),
      fog:q('.unc-fog'),ut:q('.unc-utensil'),lens:q('.unc-lens'),lensImg:q('.unc-lens-img'),fresh:q('.unc-fresh'),
      toggle:q('[data-unc-act="toggle"]'),hint:q('.unc-hint'),kicker:q('.unc-kicker'),name:q('.unc-name'),story:q('.unc-story'),
      piecesWrap:q('.unc-pieces-wrap'),piecesTitle:q('.unc-pieces-title'),pieces:q('.unc-pieces'),piece:q('.unc-piece'),
      pieceK:q('.unc-piece-k'),pieceName:q('.unc-piece-name'),pieceText:q('.unc-piece-text'),pieceClose:q('[data-unc-act="close"]'),
      price:q('.unc-price'),add:q('.unc-add'),status:q('.unc-status'),openOrder:q('[data-unc-act="order"]'),live:q('.unc-live')};
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(sec,anchor);else ($('main')||document.body).append(sec);
    sec.addEventListener('click',onClick);
    sec.addEventListener('keydown',onKey);
    refs.scene.addEventListener('pointermove',onMove);
    refs.scene.addEventListener('pointerleave',onLeave);
    reducedQ.addEventListener?.('change',onReduced);
    addEventListener('restaurant:locale-change',onLocale);
    addEventListener('resize',onResize);
    io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!near){near=true;loadImages()}},{rootMargin:'700px 0px'});
    io.observe(sec);
    ioScroll=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&e.intersectionRatio>=.6)autoUncover()},{threshold:[0,.6,1]});
    ioScroll.observe(refs.scene);
    mounted=true;root.dataset.uncover='ready';
  }
  function unmount(){
    if(!mounted)return;
    stopAnims();stopSteam();stopFresh();io?.disconnect();io=null;ioScroll?.disconnect();ioScroll=null;clearTimeout(orderWait);clearTimeout(fogTimer);
    reducedQ.removeEventListener?.('change',onReduced);
    removeEventListener('restaurant:locale-change',onLocale);removeEventListener('resize',onResize);
    refs.sec?.remove();refs={};mounted=false;near=false;signature='';urls.clear();autoDone.clear();state='closed';piece='';
    delete root.dataset.uncover;delete root.dataset.uncoverState;
  }

  /* ------------------------------------------------------------------ pintado */
  function paintTexts(){
    const t=T();
    refs.eyebrow.textContent=t.eyebrow;refs.title.textContent=t.title;
    refs.lead.textContent=t.lead;refs.lead.hidden=!t.lead;
    refs.demo.textContent=t.labels.demo;refs.demo.hidden=!s.demoMedia;
    refs.stack.setAttribute('aria-label',t.labels.choose);
    refs.hint.textContent=s.trigger==='tap'||reduced()?t.labels.hint:'';refs.hint.hidden=!refs.hint.textContent;
    refs.piecesTitle.textContent=t.labels.pieces;refs.pieces.setAttribute('aria-label',t.labels.pieces);
    refs.pieceK.textContent=t.labels.inside;refs.pieceClose.textContent=t.labels.close;
    refs.openOrder.textContent=t.labels.openOrder;refs.add.textContent=t.labels.add;
    refs.scene.style.aspectRatio=String(s.ratio);
  }
  function paintStack(){
    const list=M().usable(s);
    refs.stack.replaceChildren(...list.map((d,i)=>{
      const b=el('button','unc-pick');b.type='button';b.dataset.uncDish=d.id;b.setAttribute('role','radio');
      b.style.setProperty('--i',String(i));b.style.setProperty('--n',String(list.length));b.style.setProperty('--pick-accent',d.accent);
      const f=el('span','unc-pick-img');const img=el('img');img.alt='';img.decoding='async';img.dataset.uncThumb=d.id;
      /* la miniatura enseña el recipiente tapado: centrada en la caja de la tapa */
      const cx=(d.lid.x+d.lid.w/2)*100,cy=(d.lid.y+d.lid.h*.6)*100;img.style.objectPosition=`${cx.toFixed(1)}% ${cy.toFixed(1)}%`;
      f.append(img);
      const txt=el('span','unc-pick-txt');txt.append(el('span','unc-pick-name',nameOf(d)),el('span','unc-pick-vessel',M().dishText(d,lang()).vessel));
      b.append(f,txt);
      return b;
    }));
    paintPickState();
  }
  function paintPickState(){
    $$('.unc-pick',refs.stack).forEach(b=>{const on=b.dataset.uncDish===current;b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;b.classList.toggle('is-on',on)});
  }
  function paintScene(){
    const d=dish();if(!d)return;
    const st=M().lidStyle(d);
    Object.assign(refs.lid.style,{left:`${st.left}%`,top:`${st.top}%`,width:`${st.width}%`,height:`${st.height}%`});
    refs.sec.style.setProperty('--unc-accent',d.accent);
    refs.sec.style.setProperty('--unc-lift',String(M().liftDistance(d)));
    refs.sec.dataset.uncDish=d.id;
    refs.scene.classList.toggle('has-utensil',!!utensil(d)&&!reduced());
    refs.hots.replaceChildren(...d.pieces.map(p=>{
      const b=el('button','unc-hot');b.type='button';b.dataset.uncPiece=p.id;
      b.style.left=`${(p.x*100).toFixed(2)}%`;b.style.top=`${(p.y*100).toFixed(2)}%`;
      b.setAttribute('aria-label',M().pieceText(p,lang()).name);
      b.append(el('span','unc-hot-ring'));
      return b;
    }));
    refs.pieces.replaceChildren(...d.pieces.map(p=>{const b=el('button','unc-chip',M().pieceText(p,lang()).name);b.type='button';b.dataset.uncChip=p.id;return b}));
    setSources();
  }
  function paintCard(){
    const d=dish();if(!d)return;
    const t=T(),dt=M().dishText(d,lang());
    refs.kicker.textContent=dt.vessel;refs.kicker.hidden=!dt.vessel;
    refs.name.textContent=nameOf(d);
    refs.story.textContent=dt.story;refs.story.hidden=!dt.story;
    refs.piecesWrap.hidden=state!=='open'||!d.pieces.length;
    const p=d.pieces.find(x=>x.id===piece);
    refs.piece.hidden=!p||state!=='open';
    if(p){const pt=M().pieceText(p,lang());refs.pieceName.textContent=pt.name;refs.pieceText.textContent=pt.text;refs.pieceText.hidden=!pt.text}
    $$('.unc-chip',refs.pieces).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.uncChip===piece)));
    $$('.unc-hot',refs.hots).forEach(b=>{b.classList.toggle('is-on',b.dataset.uncPiece===piece);b.tabIndex=state==='open'?0:-1});
    refs.toggle.textContent=state==='closed'?t.labels.uncover:t.labels.cover;
    refs.toggle.dataset.uncState=state;
    refs.scene.setAttribute('aria-label',`${nameOf(d)} · ${state==='closed'?t.labels.covered:t.labels.uncovered}`);
    paintOrder();
  }
  function paintState(){
    refs.sec.dataset.uncState=state;root.dataset.uncoverState=state;
    refs.closed.classList.toggle('is-on',state==='closed');
    refs.open.classList.toggle('is-on',state!=='closed');
    refs.lid.classList.toggle('is-on',state==='closed'||state==='opening'||state==='closing');
    refs.hots.classList.toggle('is-on',state==='open');
    paintCard();
  }
  function setSources(){
    const d=dish();if(!d||!near)return;
    const set=(n,u)=>{if(u&&n.getAttribute('src')!==u)n.src=u};
    set(refs.closed,urls.get(`${d.id}:closed`));set(refs.open,urls.get(`${d.id}:open`));set(refs.lid,urls.get(`${d.id}:lid`));
    const u=utensil(d);const uu=u?urls.get(`${d.id}:utensil`):'';
    if(uu)set(refs.ut,uu);
    $$('[data-unc-thumb]',refs.stack).forEach(n=>set(n,urls.get(`${n.dataset.uncThumb}:closed`)));
    paintLens();
  }

  /* ------------------------------------------------------------------ destapar / tapar */
  function stopAnims(){anims.forEach(a=>{try{a.cancel()}catch{}});anims=[]}
  function uncover({announce=true,from='tap'}={}){
    const d=dish();if(!d||state==='open'||state==='opening')return false;
    stopAnims();
    refs.sec.dataset.uncFrom=from;
    if(reduced()||typeof refs.lid.animate!=='function'){state='open';paintState();startFresh();if(announce)say(`${nameOf(d)} · ${T().labels.uncovered}`);return true}
    state='opening';paintState();
    const lift=M().liftDistance(d)*refs.scene.clientHeight;
    const a1=refs.lid.animate([
      {transform:'translate3d(0,0,0) rotate(0deg) scale(1)',opacity:1,filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'},
      {transform:`translate3d(0,${(-lift*.18).toFixed(1)}px,0) rotate(-1.5deg) scale(1.01)`,opacity:1,filter:'drop-shadow(0 18px 22px rgba(0,0,0,.45))',offset:.22},
      {transform:`translate3d(0,${(-lift*.72).toFixed(1)}px,0) rotate(-5deg) scale(1.03)`,opacity:.95,filter:'drop-shadow(0 40px 36px rgba(0,0,0,.35))',offset:.66},
      {transform:`translate3d(0,${(-lift).toFixed(1)}px,0) rotate(-7deg) scale(1.04)`,opacity:0,filter:'drop-shadow(0 50px 40px rgba(0,0,0,0))'}
    ],{duration:1250,easing:'cubic-bezier(.45,.05,.3,1)',fill:'forwards'});
    const a2=refs.open.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,easing:'ease-out',fill:'backwards'});
    anims=[a1,a2];
    if(s.steam.on)puff(d);
    a1.finished.then(()=>{if(state!=='opening')return;state='open';stopAnims();paintState();refs.sec.dataset.uncDone=String(Number(refs.sec.dataset.uncDone||0)+1)},()=>{});
    startFresh();
    if(announce)say(`${nameOf(d)} · ${T().labels.uncovered}`);
    return true;
  }
  function cover({announce=true}={}){
    const d=dish();if(!d||state==='closed'||state==='closing')return false;
    stopAnims();stopFresh();piece='';hideLens();hideUtensil();
    if(reduced()||typeof refs.lid.animate!=='function'){state='closed';paintState();if(announce)say(`${nameOf(d)} · ${T().labels.covered}`);return true}
    state='closing';paintState();
    const lift=M().liftDistance(d)*refs.scene.clientHeight;
    const a1=refs.lid.animate([
      {transform:`translate3d(0,${(-lift*.8).toFixed(1)}px,0) rotate(-5deg) scale(1.03)`,opacity:0},
      {transform:`translate3d(0,${(-lift*.3).toFixed(1)}px,0) rotate(-2deg) scale(1.01)`,opacity:1,offset:.45},
      {transform:'translate3d(0,0,0) rotate(0deg) scale(1)',opacity:1}
    ],{duration:820,easing:'cubic-bezier(.3,.6,.25,1)',fill:'forwards'});
    anims=[a1];
    a1.finished.then(()=>{if(state!=='closing')return;state='closed';stopAnims();paintState()},()=>{});
    if(announce)say(`${nameOf(d)} · ${T().labels.covered}`);
    return true;
  }
  function autoUncover(){
    if(!mounted||s?.trigger!=='scroll'||state!=='closed'||autoDone.has(current))return;
    autoDone.add(current);uncover({from:'scroll'});
  }

  /* ------------------------------------------------------------------ vapor (canvas) */
  function stopSteam(){cancelAnimationFrame(steamRaf);steamRaf=0;steamParts=[];const c=refs.steam;if(c){c.getContext('2d')?.clearRect(0,0,c.width,c.height)}root.dataset.uncoverSteam='0'}
  function puff(d,{dur=2600,n=46}={}){
    const c=refs.steam;if(!c||reduced())return;
    const W=c.clientWidth,H=c.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
    if(!W||!H)return;
    c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
    const amount=s.steam.amount;if(!amount)return;
    const ox=d.steam.x*W,oy=d.steam.y*H,sw=d.steam.w*W;
    const now=performance.now();
    for(let i=0;i<Math.round(n*amount);i++){
      steamParts.push({x:ox+(Math.random()-.5)*sw,y:oy+(Math.random()-.5)*H*.04,r:W*(.035+Math.random()*.05),
        vx:(Math.random()-.5)*W*.00006,vy:-H*(.00012+Math.random()*.00016),born:now+Math.random()*dur*.45,life:dur*(.55+Math.random()*.45),
        wob:Math.random()*Math.PI*2});
    }
    steamUntil=Math.max(steamUntil,now+dur*1.05);
    root.dataset.uncoverSteam='1';
    if(!steamRaf)steamRaf=requestAnimationFrame(tick);
  }
  function tick(t){
    const c=refs.steam;if(!c){steamRaf=0;return}
    const g=c.getContext('2d'),dpr=c.width/Math.max(1,c.clientWidth);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,c.clientWidth,c.clientHeight);
    const col=s?.steam?.color||'#f4efe6',r=parseInt(col.slice(1,3),16),gg=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16);
    steamParts=steamParts.filter(p=>t<p.born+p.life);
    for(const p of steamParts){
      if(t<p.born)continue;
      const k=(t-p.born)/p.life,dt=t-p.born;
      const x=p.x+p.vx*dt+Math.sin(p.wob+k*4)*p.r*.35,y=p.y+p.vy*dt,rad=p.r*(1+k*1.6);
      const a=Math.sin(Math.PI*Math.min(1,k*1.15))*.3;
      const grd=g.createRadialGradient(x,y,0,x,y,rad);
      grd.addColorStop(0,`rgba(${r},${gg},${b},${a.toFixed(3)})`);grd.addColorStop(1,`rgba(${r},${gg},${b},0)`);
      g.fillStyle=grd;g.beginPath();g.arc(x,y,rad,0,Math.PI*2);g.fill();
    }
    if(steamParts.length&&t<steamUntil+4000)steamRaf=requestAnimationFrame(tick);
    else{steamRaf=0;g.clearRect(0,0,c.clientWidth,c.clientHeight);root.dataset.uncoverSteam='0'}
  }

  /* ------------------------------------------------------------------ contador */
  function startFresh(){
    stopFresh();if(!s.fresh)return;
    freshStart=performance.now();freshShown=0;refs.fresh.hidden=false;paintFresh();
    freshTimer=setInterval(paintFresh,1000);
  }
  function stopFresh(){clearInterval(freshTimer);freshTimer=0;freshStart=0;if(refs.fresh)refs.fresh.hidden=true}
  function paintFresh(){
    if(!freshStart||!refs.fresh)return;
    freshShown=Math.floor((performance.now()-freshStart)/1000);
    refs.fresh.textContent=M().freshText(T().labels.fresh,freshShown);
  }

  /* ------------------------------------------------------------------ piezas, utensilio y lupa */
  function pick(id,{announce=true}={}){
    const d=dish();if(!d||state!=='open')return false;
    const p=d.pieces.find(x=>x.id===id);if(!p)return false;
    piece=p.id;paintCard();paintLens();
    const W=refs.scene.clientWidth,H=refs.scene.clientHeight;
    showUtensil(p.x*W,p.y*H,true);
    if(announce){const pt=M().pieceText(p,lang());say(`${pt.name}${pt.text?' · '+pt.text:''}`)}
    return true;
  }
  function unpick(){piece='';hideLens();paintCard();if(fineQ.matches===false)hideUtensil()}
  function paintLens(){
    const d=dish(),p=d?.pieces.find(x=>x.id===piece);
    if(!p||state!=='open'){hideLens();return}
    const L=refs.lens,I=refs.lensImg;
    const inside=urls.get(`${d.id}:in:${p.id}`);
    if(inside){I.style.backgroundImage=`url("${inside}")`;I.style.backgroundSize='cover';I.style.backgroundPosition='center';L.dataset.uncLens='inside'}
    else{const u=urls.get(`${d.id}:open`)||'';const z=M().lens(p);I.style.backgroundImage=u?`url("${u}")`:'';I.style.backgroundSize=z.size;I.style.backgroundPosition=z.pos;L.dataset.uncLens='zoom'}
    /* la lupa se coloca al lado contrario de la pieza para no taparla */
    L.style.left=`${(p.x<.5?Math.min(.97,p.x+.06):Math.max(.03,p.x-.06))*100}%`;
    L.style.top=`${Math.max(.06,Math.min(.62,p.y-.32))*100}%`;
    L.classList.toggle('is-left',p.x>=.5);
    L.hidden=false;
    if(!reduced()&&typeof L.animate==='function')L.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.2,.9,.3,1.2)'});
  }
  function hideLens(){if(refs.lens)refs.lens.hidden=true}
  function showUtensil(px,py,glide){
    const d=dish(),u=utensil(d);const n=refs.ut;
    if(!u||reduced()||state!=='open'||!n.getAttribute('src')){n&&(n.hidden=true);return}
    const ratio=ratios.get(n.getAttribute('src'))||(n.naturalWidth&&n.naturalHeight?n.naturalWidth/n.naturalHeight:1);
    const pos=M().utensilAt(u,px,py,refs.scene.clientWidth,ratio);
    n.classList.toggle('is-glide',!!glide);
    Object.assign(n.style,{left:`${pos.left}px`,top:`${pos.top}px`,width:`${pos.width}px`,height:`${pos.height}px`,transform:`rotate(${u.angle}deg)`,transformOrigin:`${u.tip.x*100}% ${u.tip.y*100}%`});
    n.hidden=false;
  }
  function hideUtensil(){if(refs.ut)refs.ut.hidden=true}
  function onMove(e){
    if(!fineQ.matches||state!=='open'||e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
    const r=refs.scene.getBoundingClientRect();
    showUtensil(e.clientX-r.left,e.clientY-r.top,false);
  }
  function onLeave(){
    const d=dish(),p=d?.pieces.find(x=>x.id===piece);
    if(p)showUtensil(p.x*refs.scene.clientWidth,p.y*refs.scene.clientHeight,true);else hideUtensil();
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
    const d=dish(),o=orderCatalog(),info=M().orderInfo(d,o.catalog,o.enabled);
    return {...info,text:info.price!==null&&info.price!==undefined?o.fmt(info.price):''};
  }
  function paintOrder(){
    const d=dish();if(!d||!mounted)return;
    const info=orderInfo(),t=T();
    refs.price.textContent=info.ok?info.text:'';refs.price.hidden=!info.ok;
    refs.add.disabled=!info.ok;refs.add.dataset.uncDishId=d.dishId||'';
    refs.status.textContent=status||(info.ok?'':t.labels[info.reason]||'');
    clearTimeout(orderWait);
    if(info.reason==='noOrder'&&(cfg()?.get?.('modules.order.enabled')??window.RestaurantDefaults?.modules?.order?.enabled)===true&&orderTries<40){
      orderTries++;orderWait=setTimeout(paintOrder,250);
    }else orderTries=0;
  }
  function addToOrder(){
    const d=dish(),info=orderInfo();if(!d||!info.ok)return false;
    const ok=window.RestaurantOrder.add(d.dishId,{qty:1});
    status=ok?`${T().labels.added}: ${nameOf(d)}`:T().labels.noOrder;
    refs.openOrder.hidden=!ok;
    paintOrder();say(status);
    if(ok&&!reduced()&&typeof refs.add.animate==='function')refs.add.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:260});
    return ok;
  }

  /* ------------------------------------------------------------------ cambiar de recipiente */
  function select(id,{announce=true,from='stack'}={}){
    const d=M().match(s,id);if(!d)return false;
    if(d.id===current)return true;
    const swap=()=>{
      stopAnims();stopFresh();stopSteam();hideLens();hideUtensil();
      current=d.id;state='closed';piece='';status='';refs.openOrder.hidden=true;
      paintPickState();paintScene();paintState();
      refs.sec.dataset.uncFrom=from;
      if(near)loadImages();
    };
    if(!reduced()&&mounted&&refs.fog){
      /* nube de vapor que tapa el cambio de foto */
      clearTimeout(fogTimer);refs.fog.classList.remove('is-on');void refs.fog.offsetWidth;refs.fog.classList.add('is-on');
      root.dataset.uncoverFog='1';
      fogTimer=setTimeout(()=>{swap();fogTimer=setTimeout(()=>{refs.fog?.classList.remove('is-on');delete root.dataset.uncoverFog},520)},260);
      current=d.id;paintPickState();
    }else swap();
    if(announce)say(`${nameOf(d)} · ${M().dishText(d,lang()).vessel}`);
    return true;
  }

  function onClick(e){
    const pk=e.target.closest('.unc-pick');if(pk){select(pk.dataset.uncDish);return}
    const hot=e.target.closest('.unc-hot');if(hot){pick(hot.dataset.uncPiece);return}
    const chip=e.target.closest('.unc-chip');if(chip){piece===chip.dataset.uncChip?unpick():pick(chip.dataset.uncChip);return}
    const a=e.target.closest('[data-unc-act]');
    if(a){
      const act=a.dataset.uncAct;
      if(act==='toggle')state==='closed'||state==='closing'?uncover():cover();
      else if(act==='close')unpick();
      else if(act==='add')addToOrder();
      else if(act==='order')window.RestaurantOrder?.open?.(a);
      return;
    }
    if(e.target.closest('.unc-scene')&&state==='closed')uncover();
  }
  function onKey(e){
    const pk=e.target.closest?.('.unc-pick');
    if(pk&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault();const l=$$('.unc-pick',refs.stack),i=l.indexOf(pk);
      const n=e.key==='Home'?l[0]:e.key==='End'?l.at(-1):l[(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+l.length)%l.length];
      n.focus();select(n.dataset.uncDish);return;
    }
    if(e.target===refs.scene&&(e.key==='Enter'||e.key===' ')){e.preventDefault();state==='closed'?uncover():cover();return}
    if(e.key==='Escape'&&piece){e.preventDefault();unpick()}
  }
  function onReduced(){if(!mounted)return;stopAnims();stopSteam();hideUtensil();if(state==='opening')state='open';if(state==='closing')state='closed';refs.sec.classList.toggle('is-reduced',reduced());paintTexts();paintState()}
  function onLocale(){if(!mounted)return;setTimeout(()=>{if(!mounted)return;paintTexts();paintStack();paintScene();paintState();paintFresh()},0)}
  function onResize(){if(!mounted)return;const d=dish(),p=d?.pieces.find(x=>x.id===piece);if(p&&!refs.ut.hidden)showUtensil(p.x*refs.scene.clientWidth,p.y*refs.scene.clientHeight,false)}

  /* ------------------------------------------------------------------ medios */
  async function loadImages(){
    const d=dish();if(!d||!s)return;
    const jobs=[];
    const want=(k,m)=>{if(m&&!urls.has(k))jobs.push(resolve(m).then(u=>{if(u)urls.set(k,u)}))};
    want(`${d.id}:closed`,d.media.closed);want(`${d.id}:open`,d.media.open);want(`${d.id}:lid`,d.media.lid);
    const u=utensil(d);if(u)want(`${d.id}:utensil`,u.media);
    d.pieces.forEach(p=>want(`${d.id}:in:${p.id}`,p.inside));
    M().usable(s).forEach(x=>want(`${x.id}:closed`,x.media.closed));
    await Promise.all(jobs);
    const uu=urls.get(`${d.id}:utensil`);
    if(uu&&!ratios.has(uu)){const im=new Image();im.onload=()=>{ratios.set(uu,im.naturalWidth/Math.max(1,im.naturalHeight))};im.src=uu}
    if(mounted)setSources();
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.uncover);
      if(!M().ready(next)){s=next;unmount();return}
      const sig=JSON.stringify(next);
      if(mounted&&sig===signature){paintOrder();return}
      const fresh=!mounted;
      if(sig!==signature)urls.clear();
      s=next;signature=sig;
      if(fresh)build();
      refs.sec.classList.toggle('is-reduced',reduced());
      if(!M().match(s,current)){current=M().match(s,s.start)?.id||M().usable(s)[0].id;state='closed';piece='';stopFresh()}
      else current=M().match(s,current).id;
      if(state==='opening')state='open';if(state==='closing')state='closed';
      paintTexts();paintStack();paintScene();paintState();
      if(near)await loadImages();
    }).catch(err=>{console.error('[uncover]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  window.RestaurantUncover=Object.freeze({
    refresh,select:id=>mounted&&select(id,{from:'api'}),uncover:()=>mounted&&uncover({from:'api'}),cover:()=>mounted&&cover(),
    pick:id=>mounted&&pick(id),unpick:()=>mounted&&unpick(),add:()=>mounted&&addToOrder(),
    mediaNamespace:()=>`project/uncover/${M().slug(String(cfg()?.get?.('brand.name')||'restaurant'))||'restaurant'}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!s?.enabled};
      const d=dish(),info=orderInfo();
      return {mounted:true,dish:d.id,dishId:d.dishId,name:refs.name.textContent,vessel:refs.kicker.textContent,state,lang:lang(),
        trigger:s.trigger,stack:$$('.unc-pick',refs.stack).map(b=>b.dataset.uncDish),checked:$('.unc-pick[aria-checked="true"]',refs.stack)?.dataset.uncDish||'',
        src:{closed:refs.closed.getAttribute('src')||'',open:refs.open.getAttribute('src')||'',lid:refs.lid.getAttribute('src')||'',utensil:refs.ut.getAttribute('src')||''},
        lidVisible:refs.lid.classList.contains('is-on'),openVisible:refs.open.classList.contains('is-on'),
        pieces:d.pieces.map(p=>p.id),piece,lens:refs.lens.hidden?'':refs.lens.dataset.uncLens,utensil:!refs.ut.hidden,
        fresh:refs.fresh.hidden?'':refs.fresh.textContent,steaming:!!steamRaf,fog:root.dataset.uncoverFog==='1',
        order:{ok:info.ok,reason:info.reason,price:info.price,text:info.text,dish:refs.add.dataset.uncDishId,status:refs.status.textContent},
        texts:{eyebrow:refs.eyebrow.textContent,title:refs.title.textContent,toggle:refs.toggle.textContent},
        reduced:reduced(),near,loaded:[...urls.keys()],demo:!refs.demo.hidden,from:refs.sec.dataset.uncFrom||''};
    }
  });
  refresh();
})();
