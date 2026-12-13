/* CLASS 37 — LUPA · MOTOR

   Una sección a dos columnas. A un lado, la foto del plato con una lupa apoyada encima:
   un aro de latón con el nombre del restaurante grabado y un cristal que amplía la FOTO
   REAL (en alta, si el restaurante la ha subido). Encima de la lente, una etiqueta dice
   qué hay debajo. Al otro lado, la lista de lo que lleva el plato: el elemento que está
   bajo la lente se marca y despliega su descripción y sus rasgos.

   Ratón: la lupa sigue al cursor (con un muelle corto) y se queda donde la dejas.
   Táctil: tocar el plato lleva la lupa a ese punto; arrastrarla la mueve (la página sigue
   desplazándose con el dedo fuera de la lente). Teclado: flechas sobre la foto; en la
   lista, cada elemento es un botón que lleva la lupa hasta él. Movimiento reducido: la
   lupa salta, sin muelle ni entradas animadas.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, fotos, zonas y textos llegan de `modules.loupe` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantLoupeModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const NS='http://www.w3.org/2000/svg',svg=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.loupe';

  let section=null,settings=null,signature='',mounted=false,refs={},active=0,raf=0,io=null,near=null,ro=null;
  let cur={x:0,y:0},target={x:0,y:0},box={w:1,h:1},R=60,zoom={want:2,effective:2,ratio:2,limited:false};
  let painted='',passToken=0,chain=Promise.resolve(),srcs={photo:'',hires:'',glass:''},natural={w:0,h:0},under=null,current='',drag=null,tap=null,wantHires=false;

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,name:names[d.id].name||d.name,meta:names[d.id].meta||d.meta}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.loupe,dishes());
  const brandName=()=>String(cfg()?.get?.('brand.name')||window.RestaurantDefaults?.brand?.name||'');
  const brandSlug=()=>brandName().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const decode=u=>new Promise(res=>{if(!u)return res(null);const im=new Image();im.decoding='async';im.src=u;
    im.decode().then(()=>res(im)).catch(()=>res(im.naturalWidth?im:null))});
  const cssUrl=u=>`url("${String(u).replace(/["\\\n]/g,c=>c==='\n'?'':`\\${c}`)}")`;

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','lp-section');section.id='loupe';section.setAttribute('aria-labelledby','lp-title');
    const wrap=el('div','lp-wrap');
    const col=el('div','lp-stage-col');
    const stage=el('figure','lp-stage');stage.tabIndex=0;
    const photo=el('img','lp-photo');photo.alt='';photo.decoding='async';photo.draggable=false;
    const marks=el('div','lp-marks');marks.setAttribute('aria-hidden','true');
    const lens=el('div','lp-lens');lens.setAttribute('aria-hidden','true');lens.dataset.lpLens='';
    const glassEl=el('div','lp-glass'),sheen=el('div','lp-sheen');
    const rim=svg('svg',{class:'lp-rim',viewBox:'0 0 100 100'});
    /* el aro: una banda metálica (degradado del color del aro) y el grabado en círculo */
    const defs=svg('defs'),path=svg('path',{id:'lp-rim-path',d:'M50,50 m-44.6,0 a44.6,44.6 0 1,1 89.2,0 a44.6,44.6 0 1,1 -89.2,0',fill:'none'});
    const metal=svg('linearGradient',{id:'lp-metal',x1:'0',y1:'0',x2:'1',y2:'1'});
    [['0','color-mix(in srgb,var(--lp-rim) 45%,#fff)'],['.32','var(--lp-rim)'],['.55','color-mix(in srgb,var(--lp-rim) 62%,#000)'],
     ['.78','var(--lp-rim)'],['1','color-mix(in srgb,var(--lp-rim) 55%,#fff)']].forEach(([o,c])=>metal.append(svg('stop',{offset:o,style:`stop-color:${c}`})));
    defs.append(path,metal);
    const ring=svg('circle',{class:'lp-ring',cx:'50',cy:'50',r:'46',fill:'none'});
    const inner=svg('circle',{class:'lp-ring-in',cx:'50',cy:'50',r:'42.6',fill:'none'});
    const text=svg('text',{class:'lp-engrave'}),tp=svg('textPath',{href:'#lp-rim-path',startOffset:'0',textLength:String((2*Math.PI*44.6).toFixed(1)),lengthAdjust:'spacing'});text.append(tp);
    rim.append(defs,ring,inner,text);
    const chip=el('span','lp-chip');
    lens.append(glassEl,sheen,rim,chip);
    const hint=el('figcaption','lp-hint');
    stage.append(photo,marks,lens,hint);col.append(stage);
    const copy=el('div','lp-copy');
    const eyebrow=el('p','lp-eyebrow'),title=el('h2','lp-title'),lead=el('p','lp-lead');title.id='lp-title';
    const tabs=el('div','lp-tabs');tabs.setAttribute('role','group');
    const listLabel=el('p','lp-list-label'),list=el('ol','lp-list'),empty=el('p','lp-empty');
    const dish=el('button','lp-dish');dish.type='button';dish.dataset.lpDish='';
    const live=el('p','lp-live');live.setAttribute('aria-live','polite');
    copy.append(eyebrow,title,lead,tabs,listLabel,list,empty,dish,live);
    wrap.append(col,copy);section.append(wrap);
    refs={wrap,stage,photo,marks,lens,glass:glassEl,rim,tp,chip,hint,eyebrow,title,lead,tabs,listLabel,list,empty,dish,live};

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    stage.addEventListener('pointermove',onMove);
    stage.addEventListener('pointerdown',onDown);
    stage.addEventListener('pointerup',onUp);stage.addEventListener('pointercancel',onUp);
    stage.addEventListener('keydown',onKey);
    dish.addEventListener('click',()=>{const it=settings.items[active];if(it?.dishId)window.RestaurantProductDetail?.open?.(it.dishId)});
    ro=new ResizeObserver(()=>{if(!mounted)return;const fx=cur.x/box.w,fy=cur.y/box.h;measure();cur={x:fx*box.w,y:fy*box.h};target={...cur};paint()});
    ro.observe(stage);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section.classList.add('is-in');io?.disconnect()}},{threshold:.2});
    io.observe(section);
    /* la foto en alta sólo se pide cuando la sección se acerca a la pantalla */
    near=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){wantHires=true;near?.disconnect();loadHires()}},{rootMargin:'600px 0px'});
    near.observe(section);
    mounted=true;
    root.dataset.loupe='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;near?.disconnect();near=null;ro?.disconnect();ro=null;
    section?.remove();section=null;mounted=false;refs={};drag=null;tap=null;under=null;current='';wantHires=false;
    if(!quiet){signature='';root.dataset.loupe='off'}
  }

  /* ------------------------------------------------------------------ textos */
  function paintTexts(){
    const s=settings;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.hint.textContent=coarse.matches?s.hint.touch:s.hint.pointer;
    refs.listLabel.textContent=s.labels.list;
    refs.tabs.replaceChildren(...s.items.map((it,i)=>{
      const b=el('button','lp-tab',it.label||String(i+1));b.type='button';b.dataset.lpItem=it.id;
      b.addEventListener('click',()=>select(i));return b;
    }));
    refs.tabs.hidden=s.items.length<2;
    section.style.setProperty('--lp-rim',s.lens.rim);
  }

  /* ------------------------------------------------------------------ plato */
  async function select(i,{announce=true}={}){
    if(!mounted)return;
    const s=settings,n=s.items.length;active=Math.max(0,Math.min(n-1,i|0));
    const it=s.items[active],token=passToken,want=active;
    const photoUrl=await resolve(it.image);
    /* la foto nueva se decodifica antes de cambiarla: nunca un fotograma vacío */
    const im=await decode(photoUrl);
    if(token!==passToken||!mounted||active!==want)return;
    srcs={photo:photoUrl,hires:'',glass:photoUrl};natural={w:im?.naturalWidth||0,h:im?.naturalHeight||0};
    refs.photo.src=photoUrl;
    refs.photo.alt=[it.label,it.caption].filter(Boolean).join(' — ');
    const ar=natural.w&&natural.h?natural.w/natural.h:1;
    refs.stage.style.setProperty('--lp-ar',String(ar));
    refs.stage.dataset.item=it.id;
    refs.stage.setAttribute('aria-label',[it.label,coarse.matches?s.hint.touch:s.hint.pointer].filter(Boolean).join('. '));
    [...refs.tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===active)));
    refs.marks.replaceChildren(...it.zones.map(z=>{const m=el('span','lp-mark');m.dataset.lpMark=z.id;
      m.style.left=`${z.x*100}%`;m.style.top=`${z.y*100}%`;return m}));
    paintList(it);
    refs.dish.hidden=!(it.dishId&&window.RestaurantProductDetail?.open);
    refs.dish.textContent=`${s.labels.dish} · ${it.label}`;
    measure();
    /* la lupa empieza apoyada sobre el primer elemento del plato */
    const z=it.zones[0];
    cur={x:z.x*box.w,y:z.y*box.h};target={...cur};under=null;current='';
    paint();mark();
    if(announce)refs.live.textContent=it.label||'';
    if(wantHires)loadHires();
    return true;
  }
  async function loadHires(){
    if(!mounted)return;
    const it=settings.items[active];if(!it?.hires)return;
    const token=passToken,want=active,u=await resolve(it.hires);
    if(!u||u===srcs.hires)return;
    const im=await decode(u);
    if(!im||token!==passToken||!mounted||active!==want)return;
    srcs={...srcs,hires:u,glass:u};natural={w:im.naturalWidth,h:im.naturalHeight};
    measure();paint();
  }
  function paintList(it){
    refs.list.replaceChildren(...it.zones.map((z,k)=>{
      const li=el('li','lp-item');li.dataset.lpZone=z.id;
      const b=el('button','lp-row');b.type='button';b.dataset.lpRow=z.id;b.setAttribute('aria-pressed','false');
      b.append(el('span','lp-name',z.label),el('span','lp-idx',String(k+1).padStart(2,'0')));
      b.addEventListener('click',()=>go(z.id));
      const det=el('div','lp-detail'),inner=el('div','lp-detail-in');
      if(z.text)inner.append(el('p','lp-text',z.text));
      if(z.tags.length){const ul=el('ul','lp-tags');z.tags.forEach(t=>ul.append(el('li','',t)));inner.append(ul)}
      det.append(inner);li.append(b,det);return li;
    }));
    refs.empty.textContent=settings.labels.empty;
  }

  /* ------------------------------------------------------------------ lente */
  function measure(){
    if(!refs.stage)return;
    /* tamaño de maquetación: no cambia con la escala de la entrada animada */
    box={w:Math.max(1,refs.stage.clientWidth),h:Math.max(1,refs.stage.clientHeight)};
    R=M().radius(box.w,box.h,settings.lens.size);
    zoom=M().zoomFor(settings.lens.zoom,natural.w,box.w);
    const t=M().engraving(settings.lens.engraving||brandName(),R);
    if(refs.tp.textContent!==t)refs.tp.textContent=t;
    refs.lens.classList.toggle('has-engraving',!!t);
  }
  function aim(p,{instant=false}={}){
    if(!mounted)return;
    target=M().inside(p,box.w,box.h,R*M().EDGE);
    if(instant||reduced.matches)cur={...target};
    schedule();
  }
  /* el punto del puntero en px de la foto (aunque la foto esté escalada por la entrada) */
  const local=e=>{const r=refs.stage.getBoundingClientRect();return {x:(e.clientX-r.left)*box.w/Math.max(1,r.width),y:(e.clientY-r.top)*box.h/Math.max(1,r.height)}};
  function onMove(e){
    if(drag&&e.pointerId===drag.id){const p=local(e);aim({x:p.x+drag.dx,y:p.y+drag.dy},{instant:true});return}
    if(e.pointerType==='touch'||e.pointerType==='pen')return;
    aim(local(e));
  }
  function onDown(e){
    if(e.pointerType!=='touch'&&e.pointerType!=='pen'){aim(local(e));return}
    const p=local(e);
    if(refs.lens.contains(e.target)){            // agarrar la lupa: se arrastra desde donde se cogió
      drag={id:e.pointerId,dx:cur.x-p.x,dy:cur.y-p.y};
      try{refs.stage.setPointerCapture(e.pointerId)}catch{}
      e.preventDefault();
    }else tap={id:e.pointerId,x:e.clientX,y:e.clientY};  // ¿un toque o el principio de un desplazamiento?
  }
  /* tocar el plato lleva la lupa a ese punto; deslizar el dedo desplaza la página (el
     navegador cancela el puntero) y la lupa se queda donde estaba */
  function onUp(e){
    if(drag&&e.pointerId===drag.id){drag=null;try{refs.stage.releasePointerCapture(e.pointerId)}catch{}return}
    if(tap&&e.pointerId===tap.id){const t=tap;tap=null;
      if(e.type==='pointerup'&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<12)aim(local(e))}
  }
  function onKey(e){
    const step=Math.max(10,Math.min(box.w,box.h)*.05);
    const moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(moves[e.key]){e.preventDefault();aim({x:target.x+moves[e.key][0],y:target.y+moves[e.key][1]})}
  }
  /* «ve a por él»: la lupa se desliza hasta el centro de la zona */
  function go(id){
    const z=settings.items[active]?.zones.find(x=>x.id===id);if(!z)return;
    aim({x:z.x*box.w,y:z.y*box.h});
  }
  function schedule(){if(!mounted)return;cur={...cur,settled:false};if(!raf)raf=requestAnimationFrame(frame)}
  let lastT=0;
  function frame(t){
    raf=0;if(!mounted)return;
    const dt=lastT?Math.min(64,t-lastT):16.7;lastT=t;
    cur=reduced.matches?{...target,settled:true}:M().follow(cur,target,settings.lens.follow,dt);
    paint();mark();
    if(!cur.settled)schedule();else lastT=0;
  }
  function paint(){
    if(!refs.stage)return;
    const s=refs.stage.style,g=M().glass(cur.x,cur.y,box.w,box.h,R,zoom.effective);
    s.setProperty('--lp-x',`${cur.x.toFixed(1)}px`);s.setProperty('--lp-y',`${cur.y.toFixed(1)}px`);s.setProperty('--lp-r',`${R.toFixed(1)}px`);
    const gs=refs.glass.style,img=cssUrl(srcs.glass);
    if(gs.backgroundImage!==img)gs.backgroundImage=img;
    gs.backgroundSize=`${g.w.toFixed(1)}px ${g.h.toFixed(1)}px`;
    gs.backgroundPosition=`${g.x.toFixed(1)}px ${g.y.toFixed(1)}px`;
  }
  /* la zona bajo la lente marca la lista; si la lente cae en un hueco, la lista conserva
     el último elemento (no salta) y la etiqueta de la lente se esconde */
  function mark(){
    const it=settings.items[active];if(!it)return;
    const z=M().pick(it.zones,cur.x,cur.y,box.w,box.h);
    const id=z?.id||'';
    if(id===(under?.id||'')&&(id||current))return;
    under=z;
    refs.lens.classList.toggle('has-chip',!!z);
    if(z)refs.chip.textContent=z.label;
    refs.stage.dataset.zone=id;
    if(z&&z.id!==current){
      current=z.id;
      refs.list.querySelectorAll('.lp-item').forEach(li=>{const on=li.dataset.lpZone===current;li.classList.toggle('is-on',on);
        li.querySelector('.lp-row').setAttribute('aria-pressed',String(on))});
      refs.marks.querySelectorAll('.lp-mark').forEach(m=>m.classList.toggle('is-on',m.dataset.lpMark===current));
      refs.live.textContent=z.label;
    }
    refs.empty.hidden=!!current;
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#loupe'))unmount();return}
      const sig=JSON.stringify([next,brandName(),coarse.matches]);
      /* sólo se salta si esta configuración ya está pintada: si una pasada anterior se
         canceló a mitad (otra configuración llegó mientras se decodificaba la foto), hay que repetirla */
      if(mounted&&sig===signature&&painted===sig)return;
      const keep=mounted?settings.items[active]?.id:null;
      settings=next;signature=sig;
      if(!mounted)build();
      paintTexts();
      const k=keep?Math.max(0,settings.items.findIndex(it=>it.id===keep)):0;
      painted='';
      if(await select(k,{announce:false})&&token===passToken)painted=sig;
    }).catch(err=>{console.error('[loupe]',err);signature='';painted=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  coarse.addEventListener?.('change',soon);

  window.RestaurantLoupe=Object.freeze({
    refresh,
    select:i=>select(i),
    /* la lupa hacia el elemento `id` del plato activo (como la lista) */
    go:id=>go(id),
    /* la lupa en (fx, fy), fracciones de la foto: para el Studio, los vídeos y la prueba */
    lensAt(fx,fy,{instant=false}={}){if(!mounted)return;measure();aim({x:fx*box.w,y:fy*box.h},{instant})},
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const it=settings.items[active],r=refs.stage.getBoundingClientRect();
      return {mounted:true,count:settings.items.length,active:it?.id,activeIndex:active,dishId:it?.dishId||'',
        zone:under?.id||'',current,zones:it?.zones.map(z=>z.id)||[],
        lens:{x:cur.x,y:cur.y,fx:cur.x/box.w,fy:cur.y/box.h,r:R,settled:!!cur.settled},
        zoom:{...zoom,natural:{...natural},shown:{w:box.w,h:box.h}},
        photo:srcs.photo,hires:srcs.hires,glass:srcs.glass,
        stage:{left:r.left,top:r.top,w:r.width,h:r.height},
        reduced:reduced.matches,coarse:coarse.matches,inView:section.classList.contains('is-in'),
        title:settings.title,hint:refs.hint.textContent,chip:refs.lens.classList.contains('has-chip')?refs.chip.textContent:'',
        engraving:refs.tp.textContent,tabs:[...refs.tabs.children].map(b=>b.textContent),
        rows:[...refs.list.querySelectorAll('.lp-name')].map(n=>n.textContent),dish:!refs.dish.hidden};
    },
    mediaNamespace:()=>`project/loupe/${brandSlug()}`
  });
  refresh();
})();
