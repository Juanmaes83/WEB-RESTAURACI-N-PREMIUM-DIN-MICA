/* CLASS 34 — MESA GIRATORIA · MOTOR

   Una bandeja giratoria vista en tres cuartos, con los platos alrededor. Al arrastrar
   (ratón o dedo) la mesa gira con inercia y encaja en un plato; el de delante da su
   número, nombre y precio. Con un clic, la mesa se desenfoca y se aparta, y el plato pasa
   a una ficha: «03 / 08», flechas, sus datos, las raciones y «Añadir al pedido» (si el
   Pedido de Class 32 está encendido) o «Ver la ficha» (Class 21). «Volver a la mesa».

   Accesible: la mesa se enfoca con el teclado (flechas giran, Intro abre, Escape vuelve)
   y hay flechas visibles. Con movimiento reducido no hay inercia ni giro solo: cada paso
   es inmediato.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, fotos y textos llegan de `modules.turntable` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantTurntableModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const btn=(cls,text,data)=>{const b=el('button',cls,text);b.type='button';if(data)b.dataset[data]='';return b};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.turntable';

  let section=null,settings=null,signature='',mounted=false,refs={},nodes=[],srcs=[],io=null,ro=null;
  let cur=0,target=0,settled=true,raf=0,lastT=0,drag=null,detail=false,inView=false,hovering=false,spinning=false;
  let geo={w:1,h:1,cx:0,cy:0,rx:1,ry:1,size:1},frontIdx=-1,qtySel=1,varSel='',varList=[],passToken=0,chain=Promise.resolve(),painted=[];

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,...Object.fromEntries(Object.entries(names[d.id]).filter(([,v])=>typeof v==='string'&&v))}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.turntable,dishes());
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const n=()=>settings?.items.length||1;

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','tt-section');section.id='turntable';section.setAttribute('aria-labelledby','tt-title');
    const wrap=el('div','tt-wrap');
    const head=el('header','tt-head'),eyebrow=el('p','tt-eyebrow'),title=el('h2','tt-title'),lead=el('p','tt-lead');
    title.id='tt-title';head.append(eyebrow,title,lead);
    const body=el('div','tt-body');
    const stage=el('div','tt-stage');stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-roledescription','mesa giratoria');
    const shadow=el('div','tt-shadow'),tray=el('div','tt-tray'),items=el('div','tt-items');
    const count=el('p','tt-count'),meta=el('p','tt-meta');
    const frontBox=el('p','tt-front'),num=el('span','tt-num'),name=el('span','tt-name'),price=el('span','tt-price');
    frontBox.append(num,name,price);
    const hint=el('p','tt-hint');
    const prev=btn('tt-arrow tt-prev','‹','ttPrev'),next=btn('tt-arrow tt-next','›','ttNext');
    stage.append(shadow,tray,items,count,meta,frontBox,hint,prev,next);
    const hero=el('img','tt-hero');hero.alt='';hero.decoding='async';hero.draggable=false;hero.setAttribute('aria-hidden','true');
    const panel=el('aside','tt-panel');panel.setAttribute('aria-labelledby','tt-p-name');
    const back=btn('tt-back','','ttBack');
    const pnav=el('div','tt-p-nav'),pcount=el('span','tt-p-count'),pprev=btn('tt-p-arrow','←','ttPanelPrev'),pnext=btn('tt-p-arrow','→','ttPanelNext');
    pnav.append(pcount,el('span','tt-p-gap'),pprev,pnext);
    const ptitle=el('div','tt-p-title'),pname=el('h3','tt-p-name'),pprice=el('span','tt-p-price');
    pname.id='tt-p-name';pname.tabIndex=-1;ptitle.append(pname,pprice);
    const pmeta=el('p','tt-p-meta'),facts=el('dl','tt-p-facts');
    const qty=el('div','tt-p-qty'),qtyLabel=el('span','tt-p-qty-label'),qtyBtns=el('div','tt-p-qty-btns');
    qtyBtns.setAttribute('role','group');qty.append(qtyLabel,qtyBtns);
    /* variantes de precio del Pedido (media / entera…), si el plato las tiene */
    const vars=el('div','tt-p-qty tt-p-var'),varLabel=el('span','tt-p-qty-label'),varBtns=el('div','tt-p-qty-btns');
    varBtns.setAttribute('role','group');vars.append(varLabel,varBtns);vars.hidden=true;
    const actions=el('div','tt-p-actions'),add=btn('tt-p-add','','ttAdd'),dish=btn('tt-p-dish','','ttDish');
    actions.append(add,dish);
    const pstatus=el('p','tt-p-status');pstatus.setAttribute('aria-live','polite');
    panel.append(back,pnav,ptitle,pmeta,facts,vars,qty,actions,pstatus);
    body.append(stage,hero,panel);
    const live=el('p','tt-live');live.setAttribute('aria-live','polite');
    wrap.append(head,body,live);section.append(wrap);
    refs={wrap,eyebrow,title,lead,body,stage,shadow,tray,items,count,meta,frontBox,num,name,price,hint,prev,next,hero,panel,back,
      pcount,pprev,pnext,pname,pprice,pmeta,facts,qty,qtyLabel,qtyBtns,vars,varLabel,varBtns,add,dish,pstatus,live};
    setPanel(false);

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    stage.addEventListener('pointerdown',onDown);
    stage.addEventListener('pointermove',onMove);
    stage.addEventListener('pointerup',onUp);
    stage.addEventListener('pointercancel',onCancel);
    stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;stopSpin()}});
    stage.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;schedule()}});
    stage.addEventListener('keydown',onKey);
    stage.addEventListener('focus',stopSpin);
    prev.addEventListener('click',e=>{e.stopPropagation();stepBy(-1)});
    next.addEventListener('click',e=>{e.stopPropagation();stepBy(1)});
    pprev.addEventListener('click',()=>stepBy(-1));
    pnext.addEventListener('click',()=>stepBy(1));
    back.addEventListener('click',()=>close());
    add.addEventListener('click',addToOrder);
    dish.addEventListener('click',()=>{const it=settings.items[frontIdx];if(it?.dishId)window.RestaurantProductDetail?.open?.(it.dishId)});
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});
    ro=new ResizeObserver(()=>{measure();paint()});ro.observe(stage);
    io=new IntersectionObserver(e=>{inView=e.some(x=>x.isIntersecting);if(inView)section.classList.add('is-in');schedule()},{threshold:.2});
    io.observe(section);
    mounted=true;
    root.dataset.turntable='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;ro?.disconnect();ro=null;
    section?.remove();section=null;mounted=false;refs={};nodes=[];srcs=[];painted=[];detail=false;drag=null;frontIdx=-1;
    if(!quiet){signature='';root.dataset.turntable='off'}
  }

  /* ------------------------------------------------------------------ textos y platos */
  function paintTexts(){
    const s=settings,T=s.table;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.count.textContent=M().countText(s.labels.count,s.items.length);
    refs.hint.textContent=s.labels.hint;
    refs.prev.setAttribute('aria-label',s.labels.prev);refs.next.setAttribute('aria-label',s.labels.next);
    refs.pprev.setAttribute('aria-label',s.labels.prev);refs.pnext.setAttribute('aria-label',s.labels.next);
    refs.back.textContent=`${s.labels.back} ×`;
    refs.add.textContent=s.labels.add;refs.dish.textContent=s.labels.dish;
    refs.qtyLabel.textContent=s.qty.label;
    if(!s.qty.options.includes(qtySel))qtySel=s.qty.default;
    refs.qtyBtns.replaceChildren(...s.qty.options.map(q=>{
      const b=btn('tt-p-q',String(q));b.dataset.ttQty=String(q);
      b.addEventListener('click',()=>{qtySel=q;markQty()});return b;
    }));
    refs.qtyBtns.setAttribute('aria-label',s.qty.label);
    markQty();
    const st=refs.stage.style;
    st.setProperty('--tt-rim',T.rim);st.setProperty('--tt-surface',T.surface);
    refs.stage.dataset.crop=T.crop;refs.hero.dataset.crop=T.crop;
    refs.stage.setAttribute('aria-label',[s.title,s.labels.hint].filter(Boolean).join('. '));
  }
  const markVar=()=>refs.varBtns&&[...refs.varBtns.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ttVariant===varSel)));
  const markQty=()=>refs.qtyBtns&&[...refs.qtyBtns.children].forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ttQty===qtySel)));
  async function paintItems(){
    const s=settings,token=passToken;
    const urls=await Promise.all(s.items.map(it=>resolve(it.image)));
    if(token!==passToken||!mounted)return;
    srcs=urls;
    nodes=s.items.map((it,i)=>{
      const b=el('button','tt-item');b.type='button';b.tabIndex=-1;b.dataset.ttItem=it.id;b.dataset.index=String(i);
      b.setAttribute('aria-label',[it.label,it.price].filter(Boolean).join(' — '));
      /* cada plato aparece cuando su foto está decodificada: la mesa nunca enseña un hueco roto */
      const img=el('img');img.alt='';img.draggable=false;img.decoding='async';img.src=urls[i];
      img.decode().catch(()=>{}).then(()=>b.classList.add('is-loaded'));
      b.append(img);return b;
    });
    refs.items.replaceChildren(...nodes);
  }

  /* ------------------------------------------------------------------ geometría */
  function measure(){
    if(!refs.stage)return;
    const r=refs.stage.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),T=settings.table;
    const narrow=w<600;
    const rx=Math.min(w*(narrow?.37:.36),h*(narrow?.6:.9));
    geo={w,h,cx:w/2,cy:h*(narrow?.57:.55),rx,ry:rx*T.tilt,size:rx*(narrow?.92:.6)};
    const st=refs.stage.style;
    st.setProperty('--tt-size',`${geo.size.toFixed(1)}px`);
    st.setProperty('--tt-tray-w',`${(geo.rx*2.3).toFixed(1)}px`);
    st.setProperty('--tt-cx',`${geo.cx.toFixed(1)}px`);st.setProperty('--tt-cy',`${geo.cy.toFixed(1)}px`);
    st.setProperty('--tt-tilt',String(Math.acos(T.tilt)));
  }
  function paint(){
    if(!mounted||!refs.stage)return;
    const s=settings,count=n(),T=s.table;
    refs.tray.style.transform=`translate(-50%,-50%) rotateX(${Math.acos(T.tilt).toFixed(4)}rad) rotateZ(${cur.toFixed(4)}rad)`;
    painted=nodes.map((b,i)=>{
      const p=M().place(i,count,cur,{depth:T.depth,blur:T.blur});
      const x=geo.cx+p.x*geo.rx,y=geo.cy+p.y*geo.ry;
      b.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-80%) scale(${p.scale.toFixed(3)})`;
      b.style.zIndex=String(p.z+1);
      b.style.opacity=p.opacity.toFixed(3);
      b.style.filter=p.blur>.05&&!detail?`blur(${p.blur.toFixed(2)}px)`:'';
      return {id:s.items[i].id,x,y,scale:p.scale,blur:p.blur,z:p.z,d:p.d};
    });
    const f=M().front(cur,count);
    if(f!==frontIdx)setFront(f);
  }
  function setFront(f){
    frontIdx=f;
    const s=settings,it=s.items[f];if(!it)return;
    nodes.forEach((b,i)=>b.classList.toggle('is-front',i===f));
    refs.num.textContent=M().pad(f,s.items.length);
    refs.name.textContent=it.label;refs.price.textContent=it.price;refs.price.hidden=!it.price;
    refs.meta.textContent=it.meta;refs.meta.hidden=!it.meta;
    if(detail)fillPanel();
  }

  /* ------------------------------------------------------------------ giro */
  function schedule(){if(!mounted)return;settled=false;if(!raf)raf=requestAnimationFrame(frame)}
  const canSpin=()=>settings.table.auto>0&&inView&&!drag&&!detail&&!hovering&&!reduced.matches&&document.activeElement!==refs.stage&&!document.hidden;
  function stopSpin(){if(spinning){spinning=false;target=M().snap(cur,n());schedule()}}
  function frame(t){
    raf=0;if(!mounted)return;
    const dt=lastT?Math.min(64,t-lastT):16.7;lastT=t;
    if(drag){paint();return}
    if(canSpin()){
      spinning=true;
      cur+=settings.table.auto*Math.PI/180*dt/1000;target=cur;paint();
      raf=requestAnimationFrame(frame);return;
    }
    if(spinning){spinning=false;target=M().snap(cur,n())}
    if(reduced.matches){cur=target;settled=true}
    else{const r=M().follow(cur,target,.14,dt);cur=r.value;settled=r.settled}
    paint();
    if(!settled)raf=requestAnimationFrame(frame);
    else{lastT=0;announceFront()}
  }
  let announced=-1;
  function announceFront(){
    if(frontIdx===announced||!refs.live)return;announced=frontIdx;
    const it=settings.items[frontIdx];if(it)refs.live.textContent=`${M().pad(frontIdx,n())} · ${it.label}${it.price?` · ${it.price}`:''}`;
  }
  function turnTo(i){
    if(!mounted)return;
    const count=n(),k=((i%count)+count)%count;
    spinning=false;target=M().rotFor(k,count,target);
    if(reduced.matches){cur=target;paint();settled=true;announceFront();return}
    schedule();
  }
  const stepBy=d=>turnTo(M().front(target,n())+d);

  /* arrastre: la mesa sigue al dedo y, al soltar, encaja con la inercia del gesto */
  function onDown(e){
    if(e.button!==0&&e.pointerType==='mouse')return;
    if(e.target.closest('.tt-arrow'))return;
    stopSpin();
    drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,rot0:cur,moved:false,hist:[{t:performance.now(),r:cur}],type:e.pointerType};
  }
  function onMove(e){
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
    if(!drag.moved){
      if(Math.abs(dx)<6)return;
      if(drag.type==='touch'&&Math.abs(dy)>Math.abs(dx)){drag=null;return}   // gesto vertical: es scroll
      drag.moved=true;refs.stage.setPointerCapture?.(e.pointerId);refs.stage.classList.add('is-dragging');
      if(detail)close({focus:false});
    }
    cur=target=drag.rot0-dx/Math.max(40,geo.rx);
    const now=performance.now();drag.hist.push({t:now,r:cur});drag.hist=drag.hist.filter(h=>now-h.t<120);
    schedule();
  }
  function onUp(e){
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;refs.stage.classList.remove('is-dragging');
    try{refs.stage.releasePointerCapture?.(e.pointerId)}catch{}
    if(d.moved){
      const h=d.hist,a=h[0],b=h[h.length-1],v=b&&a&&b.t>a.t?(b.r-a.r)/(b.t-a.t):0;
      target=M().snap(cur,n(),reduced.matches?0:M().clamp(v,-.012,.012));
      schedule();return;
    }
    if(detail){close();return}            // un clic en la mesa desenfocada vuelve a la mesa
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.tt-item');
    if(!hit||!refs.items.contains(hit))return;
    const i=+hit.dataset.index;
    if(i===M().front(target,n())&&!detail)open(i);
    else turnTo(i);
  }
  function onCancel(){if(!drag)return;drag=null;refs.stage.classList.remove('is-dragging');target=M().snap(cur,n());schedule()}
  function onKey(e){
    if(e.key==='ArrowLeft'){e.preventDefault();stepBy(-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();stepBy(1)}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}
    else if(e.key==='Escape'&&detail){e.preventDefault();close()}
  }

  /* ------------------------------------------------------------------ ficha */
  function setPanel(on){
    refs.panel.inert=!on;refs.panel.setAttribute('aria-hidden',String(!on));
    section?.classList.toggle('is-detail',on);
  }
  function orderInfo(dishId){
    const O=window.RestaurantOrder;
    if(!O||!dishId)return {can:false};
    try{
      const st=O.state?.();if(!st?.enabled||!st?.mounted)return {can:false};
      const list=O.dishes?.(),d=Array.isArray(list)?list.find(x=>x&&x.id===dishId):null;
      if(!d)return {can:false};
      /* si se puede pedir lo decide el Pedido (Class 32): su catálogo, con su configuración */
      const OM=window.RestaurantOrderModel;
      if(OM?.catalog&&OM?.normalize){
        const c=OM.normalize(cfg()?.get?.('modules.order')??window.RestaurantDefaults?.modules?.order);
        const d2=OM.catalog(list,c)?.get?.(dishId);
        return {can:!!d2?.orderable,variants:d2?.variants||[],label:c.labels?.variant||'',fmt:p=>OM.format(p,c)};
      }
      return {can:d.orderable!==false};
    }catch{return {can:false}}
  }
  function fillPanel(){
    const s=settings,it=s.items[frontIdx];if(!it)return;
    refs.pcount.textContent=`${M().pad(frontIdx,s.items.length)} / ${M().pad(s.items.length-1,s.items.length)}`;
    refs.pname.textContent=it.label;refs.pprice.textContent=it.price;refs.pprice.hidden=!it.price;
    refs.pmeta.textContent=it.meta;refs.pmeta.hidden=!it.meta;
    refs.facts.replaceChildren(...it.facts.flatMap(f=>[el('dt','',f.label),el('dd','',f.value)]));
    refs.facts.hidden=!it.facts.length;
    const o=orderInfo(it.dishId);
    refs.add.hidden=!o.can;refs.qty.hidden=!o.can||s.qty.options.length<2;
    varList=o.can?o.variants||[]:[];
    if(!varList.some(v=>v.id===varSel))varSel=varList[0]?.id||'';
    refs.vars.hidden=!varList.length;refs.varLabel.textContent=o.label||'';refs.varBtns.setAttribute('aria-label',o.label||'');
    refs.varBtns.replaceChildren(...varList.map(v=>{
      const b=btn('tt-p-q',`${v.label} · ${o.fmt?o.fmt(v.price):v.price}`);b.dataset.ttVariant=v.id;
      b.addEventListener('click',()=>{varSel=v.id;markVar()});return b;
    }));
    markVar();
    refs.dish.hidden=!(it.dishId&&window.RestaurantProductDetail?.open);
    refs.dish.classList.toggle('is-primary',!o.can);
    refs.pstatus.textContent='';
    refs.hero.src=srcs[frontIdx]||'';refs.hero.alt=it.label;
    refs.hero.classList.remove('is-swap');void refs.hero.offsetWidth;refs.hero.classList.add('is-swap');
  }
  function open(i){
    if(!mounted)return;
    if(Number.isInteger(i)&&i!==M().front(target,n()))turnTo(i);
    stopSpin();
    if(!Number.isInteger(i)&&!settled&&!reduced.matches)target=M().snap(target,n());
    detail=true;qtySel=settings.qty.default;markQty();
    setFront(M().front(target,n()));fillPanel();setPanel(true);paint();
    refs.live.textContent=`${refs.pname.textContent}${refs.pprice.textContent?` · ${refs.pprice.textContent}`:''}`;
    setTimeout(()=>{if(detail)refs.pname.focus({preventScroll:true})},reduced.matches?0:60);
  }
  function close({focus=true}={}){
    if(!mounted||!detail)return;
    detail=false;setPanel(false);paint();
    if(focus)refs.stage.focus({preventScroll:true});
    schedule();
  }
  function addToOrder(){
    const it=settings.items[frontIdx];if(!it)return false;
    const ok=window.RestaurantOrder?.add?.(it.dishId,{qty:qtySel,...(varSel?{variant:varSel}:{})});
    const vl=varList.find(v=>v.id===varSel)?.label;
    refs.pstatus.textContent=ok?`${settings.labels.added} · ${qtySel} × ${it.label}${vl?` (${vl})`:''}`:settings.labels.unavailable;
    return !!ok;
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#turntable'))unmount();return}
      const sig=JSON.stringify([next,brandSlug(),reduced.matches]);
      if(mounted&&sig===signature)return;
      const keep=mounted?settings.items[frontIdx]?.id:null,wasDetail=detail;
      settings=next;signature=sig;
      if(!mounted)build();
      paintTexts();
      await paintItems();
      if(token!==passToken||!mounted)return;
      measure();
      const k=keep?Math.max(0,settings.items.findIndex(it=>it.id===keep)):0;
      cur=target=k*M().step(n());frontIdx=-1;announced=-1;
      paint();
      if(wasDetail&&detail)fillPanel();
      schedule();
    }).catch(err=>{console.error('[turntable]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',soon);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});

  window.RestaurantTurntable=Object.freeze({
    refresh,
    turnTo:i=>turnTo(i),
    next:()=>stepBy(1),prev:()=>stepBy(-1),
    open:i=>open(i),close:()=>close(),
    add:()=>addToOrder(),
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const it=settings.items[frontIdx],r=refs.stage.getBoundingClientRect();
      return {mounted:true,count:settings.items.length,front:frontIdx,frontId:it?.id||'',dishId:it?.dishId||'',
        rot:cur,target,settled,detail,spinning,dragging:!!drag?.moved,reduced:reduced.matches,
        stage:{left:r.left,top:r.top,w:r.width,h:r.height},geo:{...geo},
        items:painted.map(p=>({...p})),images:[...srcs],
        front_label:{num:refs.num.textContent,name:refs.name.textContent,price:refs.price.textContent,meta:refs.meta.textContent},
        count_label:refs.count.textContent,title:refs.title.textContent,
        panel:{open:detail,count:refs.pcount.textContent,name:refs.pname.textContent,price:refs.pprice.textContent,
          facts:[...refs.facts.querySelectorAll('dt')].map(dt=>[dt.textContent,dt.nextElementSibling?.textContent||'']),
          qty:refs.qty.hidden?[]:[...refs.qtyBtns.children].map(b=>+b.dataset.ttQty),qtySel,
          variants:refs.vars?.hidden!==false?[]:[...refs.varBtns.children].map(b=>b.dataset.ttVariant),varSel,
          canAdd:!refs.add.hidden,dish:!refs.dish.hidden,hero:refs.hero.getAttribute('src')||'',status:refs.pstatus.textContent},
        explicit:settings.explicit};
    },
    mediaNamespace:()=>`project/turntable/${brandSlug()}`
  });
  refresh();
})();
