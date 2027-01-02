/* CLASS 04 — regression guard: the public experience must survive Studio/storage failures. */
/* El local de esta página: el de la web publicada, el abierto en el Studio o, en la vista previa (un marco), el del Studio que la contiene.
   Lo usa quien pregunta al servidor si un módulo está encendido. Sin local, el id nulo: en Producción nunca enciende nada. Ver docs/ENCENDIDO-POR-LOCAL.md */
window.RestaurantLocal=Object.freeze({id(){
  const outer=()=>{try{return window.parent!==window?window.parent.RestaurantCloudPreview?.projectId?.():''}catch{return ''}};
  return [document.documentElement.dataset.restaurantId,window.RestaurantCloudPreview?.projectId?.(),outer()]
    .find(v=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v||''))||'00000000-0000-4000-8000-000000000000';
}});
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const clone=o=>JSON.parse(JSON.stringify(o));
  const merge=(base,over)=>{if(Array.isArray(base))return Array.isArray(over)?over:base;if(base&&typeof base==='object'){const out={...base};Object.keys(over||{}).forEach(k=>out[k]=k in base?merge(base[k],over[k]):over[k]);return out;}return over===undefined?base:over;};

  /* Class 06 guaranteed entrypoint. index.html always loads this guard, so the final
     product layer can no longer exist in the repository without being executed. */
  function loadClass6(){
    if(!document.querySelector('link[data-class6-styles]')){
      const l=document.createElement('link');l.rel='stylesheet';l.href='styles-v6.css';l.dataset.class6Styles='1';document.head.appendChild(l);
    }
    const load=(src,key)=>{if(document.querySelector(`script[data-${key}]`))return;const s=document.createElement('script');s.src=src;s.dataset[key.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]='1';document.body.appendChild(s);};
    load('class6-product.js','class6-product-runtime');
    load('class6-detail-bridge.js','class6-detail-bridge');
  }
  loadClass6();

  async function install(){
    const nextBtn=$('#next-dish'),prevBtn=$('#prev-dish'),shell=$('.orbit-shell');
    if(!nextBtn||!prevBtn||!shell)return;
    /* El arranque principal (app-v4) puede tardar más de medio segundo en una máquina lenta: se le da
       hasta 3 s antes de sustituir la órbita. Sustituirla antes dejaba la órbita sin `data-id` y la ficha
       pedida por id (Muro, Pedido, Comparar…) no encontraba el plato: «4s-sin-plato». */
    const primary=()=>typeof nextBtn.onclick==='function'&&typeof prevBtn.onclick==='function';
    for(let t=0;t<30&&!primary();t++)await new Promise(r=>setTimeout(r,100));
    if(primary()){document.documentElement.dataset.orbitRuntime='primary';return;}

    console.warn('Class 04 primary interaction boot incomplete — restoring Class 03 orbital fallback.');
    document.documentElement.dataset.orbitRuntime='fallback';
    let cfg=clone(window.RestaurantDefaults||{dishes:[]});
    try{const saved=await window.RestaurantStore?.loadProject?.();if(saved?.config)cfg=merge(cfg,saved.config);}catch{}
    const dishes=()=>cfg.dishes.filter(d=>d.enabled!==false);
    let progress=0,active=0,tween=null,drag=false,startX=0,startP=0,lastX=0,velocity=0;

    function build(){const stage=$('#orbit-stage');if(!stage||!dishes().length)return;stage.innerHTML='';dishes().forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.className='orbit-dish';b.dataset.guardIndex=i;if(d.id)b.dataset.id=d.id;b.innerHTML=`<img src="${d.image||''}" alt="${String(d.name||'Dish').replace(/"/g,'&quot;')}">`;b.onclick=()=>i===active?openDetail():go(i);stage.appendChild(b)});render();copy(true);}
    function dist(i){const n=dishes().length;let d=i-progress;if(d>n/2)d-=n;if(d<-n/2)d+=n;return d;}
    function render(){const n=dishes().length;if(!n)return;const mobile=innerWidth<620,rx=(mobile?.47:.40)*shell.clientWidth,ry=(mobile?.25:.27)*shell.clientHeight;$$('.orbit-dish').forEach((el,i)=>{const d=dist(i),a=d*Math.PI*2/n,front=(Math.cos(a)+1)/2,x=Math.sin(a)*rx,y=-(1-front)*ry*.85+Math.abs(Math.sin(a))*ry*.20,scale=.42+Math.pow(front,1.4)*(mobile?.76:.72),opacity=.22+front*.78,blur=(1-front)*4,brightness=.54+front*.50,rot=Math.sin(a)*5,z=Math.round(front*100);if(window.gsap)gsap.set(el,{xPercent:-50,yPercent:-50,x,y,scale,rotation:rot,opacity,filter:`blur(${blur}px) brightness(${brightness})`,zIndex:z});else{el.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) scale(${scale}) rotate(${rot}deg)`;el.style.opacity=opacity;el.style.filter=`blur(${blur}px) brightness(${brightness})`;el.style.zIndex=z;}});}
    function nearest(){const n=dishes().length;return n?((Math.round(progress)%n)+n)%n:0;}
    function sync(){const n=nearest();if(n!==active){active=n;copy();}}
    function animate(target,duration=.7){tween?.kill?.();if(window.gsap){const s={v:progress};tween=gsap.to(s,{v:target,duration,ease:'power3.inOut',onUpdate(){progress=s.v;render();sync()},onComplete(){progress=Math.round(target);render();sync()}});}else{progress=Math.round(target);render();sync();}}
    function go(index){const n=dishes().length;let d=index-progress;while(d>n/2)d-=n;while(d<-n/2)d+=n;animate(progress+d);}
    function copy(immediate=false){const d=dishes()[active];if(!d)return;const els=[$('#dish-meta'),$('#dish-title'),$('#dish-short')].filter(Boolean);const set=()=>{if($('#dish-meta'))$('#dish-meta').textContent=d.meta||'';if($('#dish-title'))$('#dish-title').textContent=d.name||'';if($('#dish-short'))$('#dish-short').textContent=d.short||'';if($('#dish-counter'))$('#dish-counter').textContent=`${String(active+1).padStart(2,'0')} / ${String(dishes().length).padStart(2,'0')}`;if(window.gsap)gsap.to(els,{opacity:1,y:0,duration:immediate?0:.28,stagger:.035});};if(!immediate&&window.gsap)gsap.to(els,{opacity:0,y:7,duration:.14,onComplete:set});else set();}
    function openDetail(){const d=dishes()[active],detail=$('#dish-detail');if(!d||!detail)return;const pairs={meta:'detail-meta',name:'detail-title',price:'detail-price',short:'detail-description',ingredients:'detail-ingredients',origin:'detail-origin',technique:'detail-technique',pairing:'detail-pairing'};Object.entries(pairs).forEach(([k,id])=>{const el=$('#'+id);if(el)el.textContent=d[k]||'';});if($('#detail-note'))$('#detail-note').textContent=`“${d.note||''}”`;if($('#detail-allergens'))$('#detail-allergens').textContent=`Allergens · ${d.allergens||''}`;detail.classList.add('is-open');detail.setAttribute('aria-hidden','false');document.body.classList.add('detail-open');if(window.gsap)gsap.fromTo(detail,{opacity:0},{opacity:1,duration:.3});}
    function closeDetail(){const detail=$('#dish-detail');detail?.classList.remove('is-open');detail?.setAttribute('aria-hidden','true');document.body.classList.remove('detail-open');}

    nextBtn.onclick=()=>animate(Math.round(progress)+1);prevBtn.onclick=()=>animate(Math.round(progress)-1);if($('#explore-dish'))$('#explore-dish').onclick=openDetail;if($('#detail-close'))$('#detail-close').onclick=closeDetail;
    shell.addEventListener('keydown',e=>{if(e.key==='ArrowRight')nextBtn.click();if(e.key==='ArrowLeft')prevBtn.click();if(e.key==='Enter')openDetail();});
    shell.addEventListener('wheel',e=>{e.preventDefault();e.deltaY>0?nextBtn.click():prevBtn.click();},{passive:false});
    shell.addEventListener('pointerdown',e=>{drag=true;startX=e.clientX;lastX=e.clientX;startP=progress;velocity=0;shell.setPointerCapture?.(e.pointerId);tween?.kill?.();});
    shell.addEventListener('pointermove',e=>{if(!drag)return;velocity=e.clientX-lastX;lastX=e.clientX;progress=startP-(e.clientX-startX)/(innerWidth<620?170:240);render();sync();});
    const end=()=>{if(!drag)return;drag=false;animate(Math.round(progress-velocity*.018),.55);};shell.addEventListener('pointerup',end);shell.addEventListener('pointercancel',end);addEventListener('resize',render);

    const dlg=$('#reserve-dialog');$$('.reserve-open').forEach(b=>b.onclick=()=>dlg?.showModal?.());if($('.modal-close'))$('.modal-close').onclick=()=>dlg?.close?.();
    if(window.gsap&&matchMedia('(pointer:fine)').matches){const cursor=$('.cursor'),label=$('.cursor span');if(cursor&&label){document.addEventListener('mousemove',e=>gsap.to(cursor,{x:e.clientX,y:e.clientY,duration:.18,ease:'power2.out'}));$$('.orbit-shell,.explore,.wide-image,.studio-open').forEach(el=>{el.addEventListener('mouseenter',()=>{label.textContent=el.classList.contains('orbit-shell')?'DRAG':el.classList.contains('studio-open')?'EDIT':'VIEW';gsap.to(cursor,{scale:1,duration:.2});});el.addEventListener('mouseleave',()=>gsap.to(cursor,{scale:0,duration:.2}));});}}
    build();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,500));else setTimeout(install,500);
})();
/* HARDENING C — progressive public capability loader.
   Public cold load only keeps shell/config, active default engine and critical product
   detail. Inactive engines, optional section experiences and Studio-only catalogues
   load on demand from canonical Project State or explicit user interaction. */
(() => {
  'use strict';
  const root=document.documentElement;
  const loaded=new Map();
  /* Las que ya estaban en la página al arrancar se han ejecutado. De las demás se apunta cuándo llegan: otro archivo puede
     haber pedido la misma, y estar en la página no es haber llegado (29/12). */
  const parsed=new Set(document.scripts);
  document.addEventListener('load',e=>{if(e.target?.tagName==='SCRIPT')e.target.dataset.loaded='1'},true);
  const arrived=s=>new Promise((ok,fail)=>{const t=setTimeout(ok,20000,s);s.addEventListener('load',()=>{clearTimeout(t);ok(s)},{once:true});s.addEventListener('error',()=>{clearTimeout(t);fail(new Error('Failed to load '+s.src))},{once:true})});
  const script=(src,attr='progressiveRuntime')=>{
    if(loaded.has(src))return loaded.get(src);
    const existing=[...document.scripts].find(s=>s.src&&s.src.split('/').pop()===src);
    /* Parser-inserted core scripts have already executed by the time the
       progressive guard runs. Never impose an artificial timeout on them. */
    if(existing&&(parsed.has(existing)||existing.dataset.loaded))return Promise.resolve(existing);
    /* Un corte de red de un instante no puede dejar una pieza sin cargar hasta que se recargue la página (28/12): se
       reintenta una vez y, si vuelve a fallar, no se guarda el fallo, para que la siguiente petición lo pida de nuevo. */
    const once=()=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.dataset[attr]='1';s.onload=()=>{s.dataset.loaded='1';resolve(s)};s.onerror=()=>{s.remove();reject(new Error('Failed to load '+src))};document.body.appendChild(s)});
    const p=(existing?arrived(existing):once()).catch(()=>new Promise(r=>setTimeout(r,500)).then(once));
    loaded.set(src,p);p.catch(()=>loaded.delete(src));return p;
  };
  const style=(href,key)=>{if([...document.styleSheets].some(s=>s.href&&s.href.split('/').pop()===href)||document.querySelector(`link[data-${key}]`))return;const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.dataset[key.replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]='1';document.head.appendChild(l)};
  const chain=async list=>{for(const src of list)await script(src)};
  const notifyConfigApplied=()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied'));
  const cfg=path=>window.RestaurantStudioConfig?.get?.(path);
  const review=new URLSearchParams(location.search).get('review')||'';
  /* Review URLs are explicit presentation contracts. They must win over any
     persisted project mode, otherwise deferred boot can briefly activate the
     capability and then restore the saved default (usually elegant). */
  const reviewMode=review==='half-orbit'||review==='anatomy'?'half-orbit':review==='chromatic-wipe'?'chromatic-ingredient-wipe':'';
  let studioPromise=null,sharedMediaPromise=null,memoriesPromise=null,anatomyPromise=null,xrayPromise=null,xrayStudioPromise=null,turntablePromise=null,turntableStudioPromise=null,composerPromise=null,composerStudioPromise=null,cellarPromise=null,cellarStudioPromise=null,loupePromise=null,loupeStudioPromise=null,orderPromise=null,orderStudioPromise=null,platingPromise=null,platingStudioPromise=null,catalogPromise=null,catalogStudioPromise=null,surfacePromise=null,surfaceStudioPromise=null,processPromise=null,processStudioPromise=null,conveyorPromise=null,conveyorStudioPromise=null,menuWallPromise=null,menuWallStudioPromise=null,immersiveVisitPromise=null,immersiveVisitStudioPromise=null,meterPromise=null,meterStudioPromise=null,relightPromise=null,relightStudioPromise=null,reservationsPromise=null,reservationsStudioPromise=null,ovenToBoxPromise=null,ovenToBoxStudioPromise=null,ovenJourneyPromise=null,ovenJourneyStudioPromise=null,donerPromise=null,donerStudioPromise=null,uncoverPromise=null,uncoverStudioPromise=null,homeDepthPromise=null,originRoutePromise=null,heroFillPromise=null,menuStackPromise=null,menuStackStudioPromise=null,modulesPromise=null,seoStudioPromise=null,splitComparePromise=null,splitCompareStudioPromise=null;

  const loadSharedMedia=()=>sharedMediaPromise??=(async()=>{
    await script('restaurant-media.js','sharedMediaRuntime');
    await script('restaurant-media-picker.js','sharedMediaPickerRuntime');
  })();

  const modeLoaders={
    'editorial-flow':()=>script('class7-editorial-flow.js','editorialFlowRuntime'),
    'depth-carousel':()=>script('class8-depth-carousel.js','depthCarouselRuntime'),
    'menu-orbit':()=>script('class8-depth-carousel.js','depthCarouselRuntime'),
    'anchor-scenes':()=>script('class9-anchor-scenes.js','anchorScenesRuntime'),
    'orbital-food':()=>script('class10-orbital-food.js','orbitalFoodRuntime'),
    'pizza-slice-orbit':()=>chain(['class11-pizza-slice-orbit.js','class12-pizza-premium.js']),
    'half-orbit':()=>script('class24-half-orbit-selector.js','halfOrbitRuntime'),
    'chromatic-ingredient-wipe':()=>script('class25-chromatic-ingredient-wipe.js','chromaticWipeRuntime'),
    'circular-product':()=>loadNative(),
    'dish-stage-product':()=>loadNative(),
    'cinematic-rail-product':()=>loadNative()
  };
  const loadNative=async()=>{style('styles-native-product-engines.css','native-product-engines-styles');await script('native-product-engines.js','nativeProductEnginesRuntime')};
  let studioCorePromise=null;
  const loadStudioCore=()=>studioCorePromise??=(async()=>{
    await script('class5-studio-motion.js','studioMotionRuntime');
    await script('studio-real-preview.js','studioRealPreviewRuntime');
  })().catch(e=>{studioCorePromise=null;console.error('[progressive] Studio core',e);throw e});
  const progressiveModeLabels={
    'editorial-flow':'Editorial Flow','depth-carousel':'Depth Carousel','menu-orbit':'Órbita de carta','anchor-scenes':'Anchor Scenes',
    'orbital-food':'Orbital Food','pizza-slice-orbit':'Pizza Slice Orbit','half-orbit':'Half Orbit Selector',
    'chromatic-ingredient-wipe':'Chromatic Ingredient Wipe'
  };
  const ensureProgressiveOptions=()=>{
    const select=document.querySelector('#motion-orbital-style');if(!select)return;
    Object.entries(progressiveModeLabels).forEach(([value,label])=>{
      if(!select.querySelector(`option[value="${value}"]`)){const option=document.createElement('option');option.value=value;option.textContent=label;select.appendChild(option)}
    });
    if(window.RestaurantCloudPreview){
      const mode=cfg('motion.orbitalStyle');
      if([...select.options].some(option=>option.value===mode)){
        select.value=mode;
        window.RestaurantMotionStudio?.publish?.();
      }
    }
  };

  /* A deferred engine reports READY through its own data-* flag on <html>. The map
     is what turns "the script finished loading" into the observable contract
     LOAD → READY, so a replay can be retried until the runtime is really mounted. */
  const modeReady={
    'depth-carousel':()=>root.dataset.depthCarousel==='ready',
    'menu-orbit':()=>root.dataset.orbitalChoreography==='menu-orbit'&&root.dataset.depthCarousel==='ready',
    'anchor-scenes':()=>root.dataset.anchorScenes==='ready',
    'orbital-food':()=>root.dataset.orbitalFood==='ready',
    'pizza-slice-orbit':()=>root.dataset.pizzaSliceOrbit==='ready',
    'half-orbit':()=>root.dataset.halfOrbit==='ready',
    'chromatic-ingredient-wipe':()=>root.dataset.chromaticWipe==='ready',
    'circular-product':m=>root.dataset.nativeProductEngine===m,
    'dish-stage-product':m=>root.dataset.nativeProductEngine===m,
    'cinematic-rail-product':m=>root.dataset.nativeProductEngine===m
  };
  const modeActivators={
    'half-orbit':()=>window.RestaurantHalfOrbit?.activate?.(),
    'chromatic-ingredient-wipe':()=>window.RestaurantChromaticWipe?.activate?.()
  };

  /* One settle pass per mode: a burst of config events must not start a burst of
     replays, because every replay is observed by every mounted engine. */
  const settling=new Map();
  const replay=async mode=>{
    window.dispatchEvent(new CustomEvent('restaurant:motion-change',{detail:{orbital:mode,progressiveReplay:true}}));
    await modeActivators[mode]?.();
  };
  const settleMode=async mode=>{
    const isReady=modeReady[mode];
    await replay(mode);
    if(!isReady)return;
    /* A capability almost always arrives AFTER the motion event that asked for it,
       and an engine still inside its boot timer cannot mount from a single replay.
       Poll for READY and re-assert only occasionally, so selecting an engine is
       deterministic without flooding the page with motion events. */
    for(let attempt=1;attempt<=40;attempt++){
      if(root.dataset.orbitalMotion!==mode||isReady(mode))return;
      await new Promise(resolve=>setTimeout(resolve,50));
      if(attempt%5===0&&root.dataset.orbitalMotion===mode&&!isReady(mode))await replay(mode);
    }
  };
  const loadMode=async mode=>{
    await modeLoaders[mode]?.();
    if(root.dataset.orbitalMotion!==mode)return;
    if(settling.has(mode))return settling.get(mode);
    const pass=settleMode(mode).finally(()=>settling.delete(mode));
    settling.set(mode,pass);
    return pass;
  };

  const loadTraveler=()=>script('class14-scroll-traveler.js','scrollTravelerRuntime').catch(e=>console.error('[progressive] traveler',e));
  const maybeConfig=()=>{
    const mode=reviewMode||cfg('motion.orbitalStyle')||root.dataset.orbitalMotion||'elegant';
    loadMode(mode);
    if(cfg('scrollTraveler.enabled')===true)loadTraveler();
    if(cfg('modules.memories.enabled')===true)loadMemories();
    if(cfg('anatomy.enabled')===true)loadAnatomy();
    if(cfg('modules.stagedPlating.enabled')===true)loadStagedPlating();
    if(cfg('modules.syncedCatalog.enabled')===true)loadSyncedCatalog();
    if(cfg('modules.surfaceSwap.enabled')===true)loadSurfaceSwap();
    if(cfg('modules.processStory.enabled')===true)loadProcessStory();
    if(cfg('modules.conveyor.enabled')===true)loadConveyor();
    if(cfg('modules.xray.enabled')===true)loadXray();
    if(cfg('modules.turntable.enabled')===true)loadTurntable();
    if(cfg('modules.composer.enabled')===true)loadComposer();
    if(cfg('modules.cellar.enabled')===true)loadCellar();
    if(cfg('modules.producers.enabled')===true)loadProducers();
    if(cfg('modules.loupe.enabled')===true)loadLoupe();
    if(cfg('modules.order.enabled')===true)loadOrder();
    if(cfg('modules.menuWall.enabled')===true)loadMenuWall();
    if(cfg('modules.meter.enabled')===true)loadMeter();
    if(cfg('modules.relight.enabled')===true)loadRelight();
    if(cfg('modules.reservations.enabled')===true){loadReservations();loadTableView()}
    if(cfg('modules.ovenToBox.enabled')===true)loadOvenToBox();
    if(cfg('modules.ovenJourney.enabled')===true)loadOvenJourney();
    if(cfg('modules.doner.enabled')===true)loadDoner();
    if(cfg('modules.uncover.enabled')===true)loadUncover();
    if(cfg('modules.immersiveVisit.enabled')===true)loadImmersiveVisit();
    if(wantsHomeDepth())loadHomeDepth();
    if(cfg('motion.originRoute')==='on')loadOriginRoute();
    if(cfg('motion.heroFill')==='photo')loadHeroFill();
    if(cfg('modules.heroPortada.hero'))loadHeroPortada();
    if(cfg('modules.menuStack.enabled')===true)loadMenuStack();
    if(cfg('modules.cartaPop.enabled')===true)loadCartaPop();
    if(cfg('modules.katana.enabled')===true)loadKatana();
    if(cfg('modules.cartaPantalla.enabled')===true)loadFullMenu();
    if(cfg('modules.casaAbierta.enabled')===true)loadOpenHouse();
    if(cfg('modules.archivoEtiquetas.enabled')===true)loadLabelArchive();
    if(cfg('modules.splitCompare.enabled')===true)loadSplitCompare();
    if(Object.values(cfg('modules.momentos')||{}).some(p=>p?.enabled===true))loadMomentos();
    if(cfg('modules.location.enabled')===true||cfg('modules.social.enabled')===true||cfg('modules.whatsapp.enabled')===true)loadOptionalModules();
  };

  /* CLASS 31 — Cinta. OFF no descarga nada; ON carga modelo + motor; el panel de
     Studio sólo cuando se abre el Studio. */
  const loadConveyor=()=>conveyorPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v31.css','conveyor-styles');
    await chain(['class31-conveyor-model.js','class31-conveyor-engine.js']);
  })().catch(e=>{conveyorPromise=null;root.dataset.conveyor='error';console.error('[progressive] conveyor',e)});
  const loadConveyorStudio=()=>conveyorStudioPromise??=(async()=>{
    await loadConveyor();
    await script('class31-conveyor-studio.js','conveyorStudioRuntime');
  })().catch(e=>{conveyorStudioPromise=null;console.error('[progressive] conveyor studio',e)});

  /* CLASS 32 — Pedido. OFF no descarga nada; ON carga modelo + motor (la ficha y la
     bolsa); el panel de Studio sólo cuando se abre el Studio. */
  /* C4 · la tienda tiene dos direcciones. ?tienda=ensayo, la de probar, como siempre. ?tienda=1, la de los clientes: DORMIDA,
     el servidor decide para ESTE local (TIENDA_TEST en ensayo; en Producción, solo la lista). El pedido espera la respuesta
     porque la ficha comprable de Class 32 se decide al cargar. Cualquier duda → la carta de siempre. */
  const tiendaPide=new URLSearchParams(location.search).get('tienda');
  let tiendaPromise=null;
  const tiendaLista=()=>tiendaPromise??=(async()=>{
    if(tiendaPide==='ensayo')return true;
    if(tiendaPide!=='1'||window.top!==window)return false;
    /* el local, igual que restaurant-cloud-preview.js: la dirección, el Studio con cuenta o la cookie del dominio propio */
    const q=new URLSearchParams(location.search);let own='';try{own=document.cookie.match(/(?:^|;\s*)fs_local=([0-9a-f-]{36})(?:;|$)/i)?.[1]||''}catch{}
    const id=[q.get('restaurantSite'),q.get('cloud')==='1'?q.get('restaurant'):own].find(v=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v||''))||window.RestaurantLocal.id();
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:id,action:'tienda-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return false;
    root.dataset.tienda='on';return true;
  })().catch(()=>false);
  const loadOrder=()=>orderPromise??=(async()=>{
    if(tiendaPide==='1')await tiendaLista();
    style('styles-v32.css','order-styles');
    await chain(['class32-order-model.js','class32-order-engine.js']);
  })().catch(e=>{orderPromise=null;root.dataset.order='error';console.error('[progressive] order',e)});
  const loadOrderStudio=()=>orderStudioPromise??=(async()=>{
    await loadOrder();
    await script('class32-order-studio.js','orderStudioRuntime');
  })().catch(e=>{orderStudioPromise=null;console.error('[progressive] order studio',e)});
  /* Class 42 · Del obrador a la caja: sólo con `modules.ovenToBox.enabled`. Las fotos las
     pide el propio motor cuando la sección se acerca a la pantalla. */
  /* Class 44 · Profundidad (capas) en las fotos de Origen, Atmósfera y Chef: sólo si alguna usa el
     estilo de media `depth` (en el proyecto o elegido en el Studio). Las capas las pide el motor
     cuando la sección se acerca a la pantalla. */
  const wantsHomeDepth=()=>['origin','atmosphere','chef'].some(k=>(root.dataset['media'+k[0].toUpperCase()+k.slice(1)]||cfg('motion.media.'+k))==='depth');
  const loadHomeDepth=()=>homeDepthPromise??=(async()=>{
    style('styles-v44.css','home-depth-styles');
    await script('class44-home-depth.js','homeDepthRuntime');
  })().catch(e=>{homeDepthPromise=null;root.dataset.homeDepth='error';console.error('[progressive] home depth',e)});
  addEventListener('restaurant:motion-change',()=>{if(wantsHomeDepth())loadHomeDepth()});
  /* Class 49 · Titular relleno (variante 5.6): sólo con `motion.heroFill = 'photo'`. */
  const loadHeroFill=()=>heroFillPromise??=(async()=>{
    style('styles-v49.css','hero-fill-styles');
    await script('class49-hero-fill.js','heroFillRuntime');
  })().catch(e=>{heroFillPromise=null;root.dataset.heroFillRuntime='error';console.error('[progressive] hero fill',e)});
  /* Class 45 · Ruta dorada en Origen (variante 5.13): sólo con `motion.originRoute = 'on'`. */
  const loadOriginRoute=()=>originRoutePromise??=(async()=>{
    style('styles-v45.css','origin-route-styles');
    await script('class45-origin-route.js','originRouteRuntime');
  })().catch(e=>{originRoutePromise=null;root.dataset.originRouteRuntime='error';console.error('[progressive] origin route',e)});
  /* Class 47 · Carta apilada (variante 5.12): sólo con `modules.menuStack.enabled`; la tarjeta del
     Studio se carga con el Studio. */
  const loadMenuStack=()=>menuStackPromise??=(async()=>{
    style('styles-v47.css','menu-stack-styles');
    await script('class47-menu-stack.js','menuStackRuntime');
  })().catch(e=>{menuStackPromise=null;root.dataset.menuStackRuntime='error';console.error('[progressive] menu stack',e)});
  const loadMenuStackStudio=()=>menuStackStudioPromise??=(async()=>{
    await loadStudioCore();
    await script('class47-menu-stack-studio.js','menuStackStudioRuntime');
  })().catch(e=>{menuStackStudioPromise=null;console.error('[progressive] menu stack studio',e)});
  /* Class 46 · Pantalla partida (variante 5.8): sólo con `modules.splitCompare.enabled`; la tarjeta del
     Studio se carga con el Studio. */
  const loadSplitCompare=()=>splitComparePromise??=(async()=>{
    style('styles-v46.css','split-compare-styles');
    await script('class46-split-compare.js','splitCompareRuntime');
  })().catch(e=>{splitComparePromise=null;root.dataset.splitCompareRuntime='error';console.error('[progressive] split compare',e)});
  const loadSplitCompareStudio=()=>splitCompareStudioPromise??=(async()=>{
    await loadStudioCore();
    await script('class46-split-compare-studio.js','splitCompareStudioRuntime');
  })().catch(e=>{splitCompareStudioPromise=null;console.error('[progressive] split compare studio',e)});
  /* Class 48 · Destapar: sólo con `modules.uncover.enabled`. Las fotos las pide el propio motor
     cuando la sección se acerca a la pantalla; el panel del Studio, sólo con el Studio. */
  const loadUncover=()=>uncoverPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v48.css','uncover-styles');
    await chain(['class48-uncover-model.js','class48-uncover-engine.js']);
  })().catch(e=>{uncoverPromise=null;root.dataset.uncover='error';console.error('[progressive] uncover',e)});
  const loadUncoverStudio=()=>uncoverStudioPromise??=(async()=>{
    await loadUncover();
    await script('class48-uncover-studio.js','uncoverStudioRuntime');
  })().catch(e=>{uncoverStudioPromise=null;console.error('[progressive] uncover studio',e)});
  const loadOvenToBox=()=>ovenToBoxPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v42.css','oven-to-box-styles');
    await chain(['class42-oven-to-box-model.js','class42-oven-to-box-engine.js']);
  })().catch(e=>{ovenToBoxPromise=null;root.dataset.ovenToBox='error';console.error('[progressive] oven-to-box',e)});
  const loadOvenToBoxStudio=()=>ovenToBoxStudioPromise??=(async()=>{
    await loadOvenToBox();
    await script('class42-oven-to-box-studio.js','ovenToBoxStudioRuntime');
  })().catch(e=>{ovenToBoxStudioPromise=null;console.error('[progressive] oven-to-box studio',e)});
  /* Class 52 · Del obrador al horno: sólo con `modules.ovenJourney.enabled`. Las fotos las pide
     el propio motor cuando la sección se acerca a la pantalla; el panel, sólo con el Studio. */
  const loadOvenJourney=()=>ovenJourneyPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v52.css','oven-journey-styles');
    await chain(['class52-oven-journey-model.js','class52-oven-journey-engine.js']);
  })().catch(e=>{ovenJourneyPromise=null;root.dataset.ovenJourney='error';console.error('[progressive] oven-journey',e)});
  const loadOvenJourneyStudio=()=>ovenJourneyStudioPromise??=(async()=>{
    await loadOvenJourney();
    await script('class52-oven-journey-studio.js','ovenJourneyStudioRuntime');
  })().catch(e=>{ovenJourneyStudioPromise=null;console.error('[progressive] oven-journey studio',e)});
  /* Class 53 · Del asador al rollo: sólo con `modules.doner.enabled`. Las fotos las pide el
     propio motor cuando la sección se acerca a la pantalla; el panel, sólo con el Studio. */
  const loadDoner=()=>donerPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v53.css','doner-styles');
    await chain(['class53-doner-journey-model.js','class53-doner-journey-engine.js']);
  })().catch(e=>{donerPromise=null;root.dataset.donerJourney='error';console.error('[progressive] doner',e)});
  const loadDonerStudio=()=>donerStudioPromise??=(async()=>{
    await loadDoner();
    await script('class53-doner-journey-studio.js','donerStudioRuntime');
  })().catch(e=>{donerStudioPromise=null;console.error('[progressive] doner studio',e)});

  /* CLASS 33 — Rayos X. OFF no descarga nada; ON carga modelo + motor; el panel de
     Studio sólo cuando se abre el Studio. */
  const loadXray=()=>xrayPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v33.css','xray-styles');
    await chain(['class33-xray-model.js','class33-xray-engine.js']);
  })().catch(e=>{xrayPromise=null;root.dataset.xray='error';console.error('[progressive] xray',e)});
  const loadXrayStudio=()=>xrayStudioPromise??=(async()=>{
    await loadXray();
    await script('class33-xray-studio.js','xrayStudioRuntime');
  })().catch(e=>{xrayStudioPromise=null;console.error('[progressive] xray studio',e)});

  /* CLASS 34 — Mesa giratoria. OFF no descarga nada; ON carga modelo + motor; el panel
     de Studio sólo cuando se abre el Studio. */
  const loadTurntable=()=>turntablePromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v34.css','turntable-styles');
    await chain(['class34-turntable-model.js','class34-turntable-engine.js']);
  })().catch(e=>{turntablePromise=null;root.dataset.turntable='error';console.error('[progressive] turntable',e)});
  const loadTurntableStudio=()=>turntableStudioPromise??=(async()=>{
    await loadTurntable();
    await script('class34-turntable-studio.js','turntableStudioRuntime');
  })().catch(e=>{turntableStudioPromise=null;console.error('[progressive] turntable studio',e)});

  /* CLASS 35 — Arma tu plato. OFF no descarga nada; ON carga modelo + motor; el panel
     de Studio sólo cuando se abre el Studio. */
  const loadComposer=()=>composerPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v35.css','composer-styles');
    await chain(['class35-composer-model.js','class35-composer-engine.js']);
  })().catch(e=>{composerPromise=null;root.dataset.composer='error';console.error('[progressive] composer',e)});
  const loadComposerStudio=()=>composerStudioPromise??=(async()=>{
    await loadComposer();
    await script('class35-composer-studio.js','composerStudioRuntime');
  })().catch(e=>{composerStudioPromise=null;console.error('[progressive] composer studio',e)});

  /* CLASS 36 — Bodega. OFF no descarga nada; ON carga modelo + motor; el panel de
     Studio sólo cuando se abre el Studio. */
  const loadCellar=()=>cellarPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v36.css','cellar-styles');
    await chain(['class36-cellar-model.js','class36-cellar-engine.js','restaurant-pairing.js']);
  })().catch(e=>{cellarPromise=null;root.dataset.cellar='error';console.error('[progressive] cellar',e)});
  const loadCellarStudio=()=>cellarStudioPromise??=(async()=>{
    await loadCellar();
    await script('class36-cellar-studio.js','cellarStudioRuntime');
  })().catch(e=>{cellarStudioPromise=null;console.error('[progressive] cellar studio',e)});

  /* CLASS 37 — Lupa. OFF no descarga nada; ON carga modelo + motor (la foto en alta, sólo
     cuando la sección se acerca); el panel de Studio sólo cuando se abre el Studio. */
  const loadLoupe=()=>loupePromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v37.css','loupe-styles');
    await chain(['class37-loupe-model.js','class37-loupe-engine.js']);
  })().catch(e=>{loupePromise=null;root.dataset.loupe='error';console.error('[progressive] loupe',e)});
  const loadLoupeStudio=()=>loupeStudioPromise??=(async()=>{
    await loadLoupe();
    await script('class37-loupe-studio.js','loupeStudioRuntime');
  })().catch(e=>{loupeStudioPromise=null;console.error('[progressive] loupe studio',e)});

  /* CLASS 38 — Muro de la carta. OFF no descarga nada; ON carga modelo + motor (las
     segundas vistas, sólo cuando el muro se acerca); el panel de Studio sólo con el Studio. */
  const loadMenuWall=()=>menuWallPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v38.css','menu-wall-styles');
    await chain(['class38-menu-wall-model.js','class38-menu-wall-engine.js']);
  })().catch(e=>{menuWallPromise=null;root.dataset.menuWall='error';console.error('[progressive] menu wall',e)});
  const loadMenuWallStudio=()=>menuWallStudioPromise??=(async()=>{
    await loadMenuWall();
    await script('class38-menu-wall-studio.js','menuWallStudioRuntime');
  })().catch(e=>{menuWallStudioPromise=null;console.error('[progressive] menu wall studio',e)});
  /* CLASS 40 — Luz rasante. OFF no descarga nada; ON carga modelo + motor (WebGL, con luz
     aproximada en CSS si no hay WebGL); el panel de Studio sólo con el Studio. */
  const loadRelight=()=>relightPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v40.css','relight-styles');
    await chain(['class40-relight-model.js','class40-relight-engine.js']);
  })().catch(e=>{relightPromise=null;root.dataset.relight='error';console.error('[progressive] relight',e)});
  const loadRelightStudio=()=>relightStudioPromise??=(async()=>{
    await loadRelight();
    await script('class40-relight-studio.js','relightStudioRuntime');
  })().catch(e=>{relightStudioPromise=null;console.error('[progressive] relight studio',e)});

  /* CLASS 39 — Medidor. OFF no descarga nada; ON carga modelo + motor; el panel de Studio
     sólo con el Studio. */
  const loadMeter=()=>meterPromise??=(async()=>{
    style('styles-v39.css','meter-styles');
    await chain(['class39-meter-model.js','class39-meter-engine.js']);
  })().catch(e=>{meterPromise=null;root.dataset.meter='error';console.error('[progressive] meter',e)});
  const loadMeterStudio=()=>meterStudioPromise??=(async()=>{
    await loadMeter();
    await script('class39-meter-studio.js','meterStudioRuntime');
  })().catch(e=>{meterStudioPromise=null;console.error('[progressive] meter studio',e)});

  /* CLASS 41 — Reservas con elección de mesa. OFF no descarga nada y «Reservar» sigue como
     estaba; ON carga modelo + proveedor + motor (la vista 3D, sólo al pedirla). */
  const loadReservations=()=>reservationsPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v41.css','reservations-styles');
    await chain(['class41-reservations-model.js','class41-reservations-provider.js','class41-reservations-engine.js']);
  })().catch(e=>{reservationsPromise=null;root.dataset.reservations='error';console.error('[progressive] reservations',e)});
  /* F63 · Vista desde la mesa (1/1/2027): las fotos de las mesas, a pantalla completa. DORMIDA: solo si hay mesas con foto y vista-mesa-status responde encendido (VISTA_MESA_TEST).
     En localhost no se pregunta. Ver docs/VISTA-DESDE-LA-MESA.md */
  let tableViewPromise=null;
  const loadTableView=()=>tableViewPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||!(cfg('modules.reservations.tables')||[]).some(t=>t?.photo))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'vista-mesa-status'})}),d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await loadReservations();style('assets/fuentes/css/playfair.css','table-view-font');style('vista-mesa.css','table-view-styles');if(!window.RestaurantIdiomas)await script('dos-idiomas.js','languagesRuntime');
    await chain(['vista-mesa.js','vista-mesa-web.js']);
  })().catch(e=>{tableViewPromise=null;console.error('[progressive] vista desde la mesa',e)});
  const loadReservationsStudio=()=>reservationsStudioPromise??=(async()=>{
    await loadReservations();
    await script('class41-reservations-studio.js','reservationsStudioRuntime');
  })().catch(e=>{reservationsStudioPromise=null;console.error('[progressive] reservations studio',e)});

  /* CLASS 43 — Visita inmersiva. OFF no descarga nada; ON carga modelo + motor (las fotos,
     sólo al acercarse a la sección); el panel de Studio sólo con el Studio. */
  const loadImmersiveVisit=()=>immersiveVisitPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v43.css','immersive-visit-styles');
    await chain(['class43-immersive-visit-model.js','class43-immersive-visit-engine.js']);
  })().catch(e=>{immersiveVisitPromise=null;root.dataset.immersiveVisit='error';console.error('[progressive] immersive visit',e)});
  const loadImmersiveVisitStudio=()=>immersiveVisitStudioPromise??=(async()=>{
    await loadImmersiveVisit();
    await script('class43-immersive-visit-studio.js','immersiveVisitStudioRuntime');
  })().catch(e=>{immersiveVisitStudioPromise=null;console.error('[progressive] immersive visit studio',e)});

  const loadMemories=()=>memoriesPromise??=(async()=>{
    if(window.parent!==window)return;
    await loadSharedMedia();
    await chain(['class23-memories-model.js','class23-memories-video.js','class23-memories-artifacts.js','class23-memories-review.js','class23-memories-engine.js','class23-memories-studio.js']);
    root.dataset.class23Memories='ready';
  })().catch(e=>{root.dataset.class23Memories='error';console.error('[progressive] memories',e)});

  const loadAnatomy=()=>anatomyPromise??=(async()=>{
    await loadSharedMedia();
    await script('class26-anatomy-loader.js','anatomyLoaderRuntime');
  })().catch(e=>{root.dataset.class26Anatomy='error';console.error('[progressive] anatomy',e)});

  /* CLASS 27 — Emplatado por etapas. Section Experience: OFF no descarga nada; ON carga
     modelo + motor; el panel de Studio sólo cuando se abre el Studio. */
  const loadStagedPlating=()=>platingPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v27.css','staged-plating-styles');
    await chain(['class27-staged-plating-model.js','class27-staged-plating-engine.js']);
  })().catch(e=>{platingPromise=null;root.dataset.stagedPlating='error';console.error('[progressive] staged plating',e)});
  const loadStagedPlatingStudio=()=>platingStudioPromise??=(async()=>{
    await loadStagedPlating();
    await script('class27-staged-plating-studio.js','stagedPlatingStudioRuntime');
  })().catch(e=>{platingStudioPromise=null;console.error('[progressive] staged plating studio',e)});
  /* CLASS 28 — Carta sincronizada. Section Experience: OFF no descarga nada; ON carga
     modelo + motor; el panel de Studio sólo cuando se abre el Studio. */
  const loadSyncedCatalog=()=>catalogPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v28.css','synced-catalog-styles');
    await chain(['class28-synced-catalog-model.js','class28-synced-catalog-engine.js']);
  })().catch(e=>{catalogPromise=null;root.dataset.syncedCatalog='error';console.error('[progressive] synced catalog',e)});
  const loadSyncedCatalogStudio=()=>catalogStudioPromise??=(async()=>{
    await loadSyncedCatalog();
    await script('class28-synced-catalog-studio.js','syncedCatalogStudioRuntime');
  })().catch(e=>{catalogStudioPromise=null;console.error('[progressive] synced catalog studio',e)});
  /* CLASS 29 — Cambio de superficie. OFF no descarga nada; ON carga modelo + motor;
     el panel de Studio sólo cuando se abre el Studio. */
  const loadSurfaceSwap=()=>surfacePromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v29.css','surface-swap-styles');
    await chain(['class29-surface-swap-model.js','class29-surface-swap-engine.js']);
  })().catch(e=>{surfacePromise=null;root.dataset.surfaceSwap='error';console.error('[progressive] surface swap',e)});
  const loadSurfaceSwapStudio=()=>surfaceStudioPromise??=(async()=>{
    await loadSurfaceSwap();
    await script('class29-surface-swap-studio.js','surfaceSwapStudioRuntime');
  })().catch(e=>{surfaceStudioPromise=null;console.error('[progressive] surface swap studio',e)});
  /* CLASS 30 — Relato de proceso. OFF no descarga nada; ON carga modelo + motor;
     el panel de Studio sólo cuando se abre el Studio. */
  const loadProcessStory=()=>processPromise??=(async()=>{
    await loadSharedMedia();
    style('styles-v30.css','process-story-styles');
    await chain(['class30-process-story-model.js','class30-process-story-engine.js']);
  })().catch(e=>{processPromise=null;root.dataset.processStory='error';console.error('[progressive] process story',e)});
  const loadProcessStoryStudio=()=>processStudioPromise??=(async()=>{
    await loadProcessStory();
    await script('class30-process-story-studio.js','processStoryStudioRuntime');
  })().catch(e=>{processStudioPromise=null;console.error('[progressive] process story studio',e)});

  const loadExperienceShell=()=>window.parent===window?script('class22-experience-shell.js','experienceShellRuntime'):Promise.resolve();

  const loadMotionLibrary=()=>script('class19-motion-library.js','motionLibraryRuntime').then(()=>{notifyConfigApplied();return window.RestaurantMotionLibrary||true});

  const loadOptionalModules=()=>modulesPromise??=chain([
    'class16-location-maps.js','class17-social-reputation.js','class18-whatsapp-contact.js','class20-modules-studio.js'
  ]).then(()=>{notifyConfigApplied();return true}).catch(e=>{modulesPromise=null;console.error('[progressive] optional modules',e)});

  const loadSEOStudio=()=>seoStudioPromise??=(async()=>{
    document.dispatchEvent(new CustomEvent('rubik:seo-geo-request'));
    await script('rubik-seo-geo-adapters.js','seoAdaptersRuntime');
    await chain([
      'rubik-seo-geo-media.js','rubik-seo-geo-release-b.js','rubik-seo-geo-intelligence.js',
      'rubik-seo-geo-release-e.js','rubik-seo-geo-studio.js','rubik-seo-geo-release-c-studio.js','rubik-seo-geo-release-d-studio.js','rubik-seo-geo-release-e-studio.js'
    ]);
    notifyConfigApplied();
  })().catch(e=>{seoStudioPromise=null;console.error('[progressive] SEO Studio',e)});

  /* CLASS 50 — Galería de presets y Biblioteca de imágenes: sólo con el Studio abierto. */
  let studioGalleryPromise=null;
  const loadStudioGallery=()=>studioGalleryPromise??=script('class50-studio-gallery.js','studioGalleryRuntime')
    .catch(e=>{studioGalleryPromise=null;console.error('[progressive] studio gallery',e)});

  /* CLASS 51 — Secciones del Studio agrupadas (una fila + «Secciones»): sólo con el Studio abierto. */
  let studioNavGroupsPromise=null;
  const loadStudioNavGroups=()=>studioNavGroupsPromise??=script('class51-studio-nav-groups.js','studioNavGroupsRuntime')
    .catch(e=>{studioNavGroupsPromise=null;console.error('[progressive] studio nav groups',e)});

  /* Ficha 29 · Respuestas a reseñas: panel del Studio, sólo con el Studio abierto. Nunca publica. */
  let reviewRepliesPromise=null;
  const loadReviewReplies=()=>reviewRepliesPromise??=script('review-replies.js','reviewRepliesRuntime')
    .catch(e=>{reviewRepliesPromise=null;console.error('[progressive] review replies',e)});

  /* Ficha 32 · Productores y procedencia: OFF no descarga nada salvo con el Studio abierto. */
  let producersPromise=null;
  const loadProducers=()=>producersPromise??=script('restaurant-producers.js','producersRuntime')
    .catch(e=>{producersPromise=null;console.error('[progressive] producers',e)});

  /* Ficha 37 · Turnos (apertura, cierre, averías): panel privado, sólo con el Studio abierto. */
  let operationsPromise=null;
  const loadOperations=()=>operationsPromise??=script('restaurant-operations.js','operationsRuntime')
    .catch(e=>{operationsPromise=null;console.error('[progressive] operations',e)});

  /* Ficha 33 · Fotos desde el móvil: editor del Studio (recorte, luz, fondo), sólo con el Studio abierto. */
  let photoEditorPromise=null;
  const loadPhotoEditor=()=>photoEditorPromise??=(async()=>{await loadSharedMedia();await script('restaurant-photo-editor.js','photoEditorRuntime')})()
    .catch(e=>{photoEditorPromise=null;console.error('[progressive] photo editor',e)});

  const loadStudioCapabilities=()=>studioPromise??=(async()=>{
    await Promise.all([loadStudioCore(),loadPhotoEditor(),loadOperations(),loadProducers(),loadReviewReplies(),loadStudioGallery(),loadStudioNavGroups(),loadMotionLibrary(),loadExperienceShell(),loadMemories(),loadAnatomy(),loadStagedPlatingStudio(),loadSyncedCatalogStudio(),loadSurfaceSwapStudio(),loadProcessStoryStudio(),loadConveyorStudio(),loadOrderStudio(),loadOvenToBoxStudio(),loadOvenJourneyStudio(),loadDonerStudio(),loadUncoverStudio(),loadXrayStudio(),loadTurntableStudio(),loadComposerStudio(),loadCellarStudio(),loadLoupeStudio(),loadMenuWallStudio(),loadMeterStudio(),loadRelightStudio(),loadReservationsStudio(),loadImmersiveVisitStudio(),loadOptionalModules(),loadSEOStudio(),loadMenuStackStudio(),loadSplitCompareStudio()]);
    document.dispatchEvent(new CustomEvent('restaurant:progressive-studio-ready'));
  })().catch(e=>console.error('[progressive] Studio capabilities',e));

  /* Public product detail is part of the visitor journey and remains early. */
  const loadProductDetail=()=>script('class21-unified-product-detail.js','productDetailRuntime');

  /* FS01 · Carta comercial: SOLO con ?tienda=ensayo (demo sobre la carta del Studio; sin cobros ni pedidos).
     Sin el parámetro no se descarga nada ni cambia la portada. */
  let storefrontPromise=null;
  const loadStorefront=()=>storefrontPromise??=(async()=>{
    await loadOrder();
    style('commerce/styles-commerce.css','commerce-styles');
    await import('./commerce/storefront.mjs');
  })().catch(e=>{storefrontPromise=null;root.dataset.storefront='error';console.error('[progressive] storefront',e)});
  if(tiendaPide==='ensayo'&&window.top===window)loadStorefront();
  else if(tiendaPide==='1')tiendaLista().then(on=>{if(on)loadStorefront()});

  /* M04 · Alta desde la carta en el Studio normal (sin ?tienda=ensayo): DORMIDA. Al abrir el Studio pregunta al
     servidor; solo con M04_TEST (nunca en Producción) se descarga el bloque. Con ?tienda=ensayo lo monta la tienda.
     En localhost no se pregunta: ahí corren las pruebas estáticas, sin /api (evita un 404 en su consola). */
  let menuDraftPromise=null;
  const loadMenuDraftStudio=()=>menuDraftPromise??=(async()=>{
    if(await tiendaLista())return;
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'m04-status'})});   /* la ruta exige un UUID; el nulo, como en las páginas de ensayo */
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    style('commerce/styles-commerce.css','commerce-styles');
    (await import('./commerce/menu-draft-studio.mjs')).attach();
  })().catch(()=>{menuDraftPromise=null});

  /* M13 · Editor de plantillas «plato para montar» en el Studio normal (sin ?tienda=ensayo): DORMIDO, como M04.
     Al abrir el Studio pregunta al servidor; solo con CONFIGURADOR_TEST (nunca en Producción) se descarga el editor.
     Con ?tienda=ensayo lo monta la tienda. En localhost no se pregunta (pruebas estáticas, sin /api). */
  let configuratorStudioPromise=null;
  const loadConfiguratorStudio=()=>configuratorStudioPromise??=(async()=>{
    if(await tiendaLista())return;
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'configurador-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    style('commerce/styles-commerce.css','commerce-styles');
    await (await import('./commerce/configurator-studio.mjs')).attach({verified:true});
  })().catch(()=>{configuratorStudioPromise=null});

  /* Servicios en desarrollo (23/12): pestaña «Servicios» del Studio con fichas «En desarrollo». DORMIDA, como M04:
     al abrir el Studio pregunta al servidor; solo con SERVICIOS_TEST (nunca en Producción) se descarga.
     En localhost no se pregunta (pruebas estáticas, sin /api). Ver docs/SERVICIOS-EN-DESARROLLO.md. */
  let servicesStudioPromise=null;
  const loadServicesStudio=()=>servicesStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'servicios-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    (await import('./studio-servicios.mjs')).mount();
  })().catch(()=>{servicesStudioPromise=null});

  /* Hero en Studio (26/12): el hero WOW elegido en la portada. DORMIDO. Sin `modules.heroPortada.hero` no se descarga
     nada. Con él, hero-portada.js pregunta a heroes-status y solo con HEROES_WOW_TEST (nunca en Producción) carga el motor
     y el script del lote del hero. La pestaña del Studio, igual que M04: al abrir el Studio pregunta al servidor; en
     localhost no se pregunta (pruebas estáticas, sin /api). Ver docs/HERO-EN-STUDIO.md. */
  let heroPortadaPromise=null,heroStudioPromise=null;
  const loadHeroPortada=()=>heroPortadaPromise??=script('hero-portada.js','heroPortadaRuntime')
    .catch(e=>{heroPortadaPromise=null;console.error('[progressive] hero portada',e)});
  const loadHeroStudio=()=>heroStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'heroes-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await loadHeroPortada();
    await script('hero-studio.js','heroStudioRuntime');
  })().catch(()=>{heroStudioPromise=null});

  /* Carta Pop Art Viva (26/12): la carta pulsable en lugar de la de siempre. DORMIDA. Sin `modules.cartaPop.enabled` no se
     descarga nada; con él, carta-pop.js pregunta a carta-pop-status y solo con CARTA_POP_TEST (nunca en Producción) la monta.
     La pestaña del Studio pregunta al abrir el Studio; en localhost no se pregunta. Ver docs/CARTA-POP-ART-VIVA.md. */
  let cartaPopPromise=null,cartaPopStudioPromise=null;
  const loadCartaPop=()=>cartaPopPromise??=script('carta-pop.js','cartaPopRuntime')
    .catch(e=>{cartaPopPromise=null;console.error('[progressive] carta pop',e)});
  const loadCartaPopStudio=()=>cartaPopStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'carta-pop-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await loadCartaPop();
    await script('carta-pop-studio.js','cartaPopStudioRuntime');
  })().catch(()=>{cartaPopStudioPromise=null});

  /* Katana Viva (28/12): la portada «El Corte del Samurái» y la «Carta Ninja». DORMIDA. Sin `modules.katana.enabled` no se
     descarga nada; con él, katana-viva.js pregunta a katana-status y solo con KATANA_TEST (nunca en Producción) la monta.
     En localhost no se pregunta. Ver docs/KATANA-VIVA.md. */
  let katanaPromise=null,katanaStudioPromise=null;
  const loadKatana=()=>katanaPromise??=script('katana-viva.js','katanaRuntime')
    .catch(e=>{katanaPromise=null;console.error('[progressive] katana',e)});
  const loadKatanaStudio=()=>katanaStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'katana-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await loadKatana();await window.KatanaViva.withMenu();
    await script('katana-viva-studio.js','katanaStudioRuntime');
  })().catch(()=>{katanaStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadKatanaStudio()},true);

  /* La carta a pantalla completa (29/12, lote K). DORMIDA. Sin `modules.cartaPantalla.enabled` no se descarga nada; con él, o al abrir el Studio,
     solo si carta-pantalla-status responde encendido (CARTA_PANTALLA_TEST, nunca en Producción). En localhost no se pregunta.
     Ver docs/CARTA-A-PANTALLA-COMPLETA.md */
  let fullMenuPromise=null,fullMenuStudioPromise=null;
  const loadFullMenu=()=>fullMenuPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return false;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'carta-pantalla-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return false;
    await script('carta-pantalla-web.js','fullMenuRuntime');return true;
  })().catch(e=>{fullMenuPromise=null;console.error('[progressive] carta a pantalla completa',e);return false});
  const loadFullMenuStudio=()=>fullMenuStudioPromise??=(async()=>{
    if(!await loadFullMenu())return;
    await window.RestaurantCartaPantallaWeb.files();
    await script('carta-pantalla-studio.js','fullMenuStudioRuntime');
  })().catch(()=>{fullMenuStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadFullMenuStudio()},true);

  /* La casa abierta (29/12, lote L): el local desde arriba, sala a sala. DORMIDA. Sin `modules.casaAbierta.enabled` no se descarga nada; con él, o al abrir
     el Studio, solo si casa-abierta-status responde encendido (CASA_ABIERTA_TEST, nunca en Producción). En localhost no se pregunta. Ver docs/LA-CASA-ABIERTA.md */
  let openHousePromise=null,openHouseStudioPromise=null;
  const loadOpenHouse=()=>openHousePromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return false;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'casa-abierta-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return false;
    await script('casa-abierta-web.js','openHouseRuntime');return true;
  })().catch(e=>{openHousePromise=null;console.error('[progressive] casa abierta',e);return false});
  const loadOpenHouseStudio=()=>openHouseStudioPromise??=(async()=>{
    if(!await loadOpenHouse())return;
    await window.RestaurantCasaAbiertaWeb.files();
    await script('casa-abierta-studio.js','openHouseStudioRuntime');
  })().catch(()=>{openHouseStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadOpenHouseStudio()},true);

  /* El archivo de etiquetas (29/12, lote P): la bodega como un cajón de fichas, delante de la estantería. DORMIDO. Sin `modules.archivoEtiquetas.enabled` no se descarga
     nada; con él, o al abrir el Studio, solo si archivo-etiquetas-status responde encendido (ARCHIVO_ETIQUETAS_TEST, nunca en Producción). En localhost no se pregunta. Ver docs/ARCHIVO-DE-ETIQUETAS.md */
  let labelArchivePromise=null,labelArchiveStudioPromise=null;
  const loadLabelArchive=()=>labelArchivePromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return false;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'archivo-etiquetas-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return false;
    await script('archivo-etiquetas-web.js','labelArchiveRuntime');return true;
  })().catch(e=>{labelArchivePromise=null;console.error('[progressive] archivo de etiquetas',e);return false});
  const loadLabelArchiveStudio=()=>labelArchiveStudioPromise??=(async()=>{
    if(!await loadLabelArchive())return;
    await window.RestaurantArchivoEtiquetasWeb.files();
    await script('archivo-etiquetas-studio.js','labelArchiveStudioRuntime');
  })().catch(()=>{labelArchiveStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadLabelArchiveStudio()},true);

  /* Todo conectado (29/12): los servicios del local en su web y, en el Studio, las secciones del negocio por separado y el mapa de todo. DORMIDO: en la web
     solo se descarga si la publicación dice que está encendido (sin eso no se pregunta nada); en el Studio pregunta al abrirlo (ACCESOS_TEST, nunca en
     Producción sin la lista). En localhost no se pregunta. Ver docs/TODO-CONECTADO.md */
  let accesosPromise=null,accesosStudioPromise=null;
  /* otra pieza puede haber puesto ya dos-idiomas.js sin que haya terminado de cargar: se espera a que esté */
  const accesosBase=async()=>{await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));await script('accesos-datos.js','accesosDataRuntime')};
  const loadAccesos=()=>accesosPromise??=(async()=>{
    await accesosBase();await script('accesos-web.js','accesosRuntime');
  })().catch(e=>{accesosPromise=null;console.error('[progressive] accesos',e)});
  const loadAccesosStudio=()=>accesosStudioPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'accesos-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await accesosBase();await script('accesos-studio.js','accesosStudioRuntime');
  })().catch(()=>{accesosStudioPromise=null});
  if(window.parent===window){
    document.addEventListener('restaurant:config-applied',()=>{if(root.dataset.accesos==='on'&&root.dataset.restaurantId)loadAccesos()});
    document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadAccesosStudio()},true);
  }

  /* Tu marca en todas partes (C17 y C19, 29/12): la letra del local y botones que se leen en su web, y en Studio › Marca, cómo salen sus páginas y el manual en A4. DORMIDO:
     en la web solo se descarga si la publicación dice que está encendido; en el Studio pregunta al abrirlo (MARCA_TEST, nunca en Producción sin la lista). En localhost no se pregunta. Ver docs/TU-MARCA.md */
  let marcaPromise=null;
  const loadMarcaStudio=()=>marcaPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'marca-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await import('./marca-studio.mjs');
  })().catch(()=>{marcaPromise=null});
  if(window.parent===window){
    document.addEventListener('restaurant:config-applied',()=>{if(root.dataset.marca==='on'&&root.dataset.restaurantId)import('./marca-web.mjs').catch(()=>{})});
    document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadMarcaStudio()},true);
  }

  /* Compartir un plato (C11, 30/12): un botón en la ficha hace una imagen para historias o WhatsApp, en el móvil del cliente. DORMIDO: en la web solo se descarga si la publicación
     dice compartir:true y al abrir una ficha; con el Studio pregunta al abrirlo (COMPARTIR_PLATO_TEST, nunca en Producción sin la lista). En localhost no se pregunta. Ver docs/COMPARTIR-UN-PLATO.md */
  let compartirPromise=null,compartirOn=false;
  const loadCompartir=()=>compartirPromise??=(async()=>{
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await import('./compartir-plato.mjs');
  })().catch(e=>{compartirPromise=null;console.error('[progressive] compartir',e)});
  if(window.parent===window){
    for(const e of ['restaurant:dish-detail-open','restaurant:product-detail-open'])window.addEventListener(e,()=>{if(compartirOn||(root.dataset.compartir==='on'&&root.dataset.restaurantId))loadCompartir()});
    document.addEventListener('click',e=>{
      if(!e.target.closest?.('.studio-open')||compartirOn||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
      fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'compartir-status'})})
        .then(r=>r.ok?r.json():{}).then(d=>{compartirOn=d.ok===true&&d.enabled===true}).catch(()=>{});
    },true);
  }

  /* La carta que reacciona (C31, 30/12): lo que se acaba deja de pedirse sin recargar, y la ficha ofrece otro plato. DORMIDA: en la web solo se descarga si la publicación
     dice reacciona:true y el Pedido está montado; con el Studio pregunta al abrirlo (CARTA_REACCIONA_TEST, nunca en Producción sin la lista). En localhost no se pregunta. Ver docs/CARTA-QUE-REACCIONA.md */
  let reaccionaPromise=null,reaccionaAsk=false;
  const loadReacciona=studio=>reaccionaPromise=(reaccionaPromise||Promise.resolve()).then(async()=>{
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await import('./carta-reacciona.mjs');if(studio)await import('./carta-reacciona-studio.mjs');
  }).catch(e=>{reaccionaPromise=null;console.error('[progressive] carta que reacciona',e)});
  if(window.parent===window){
    const enWeb=()=>{if(!reaccionaPromise&&root.dataset.reacciona==='on'&&root.dataset.restaurantId)loadReacciona(false)};
    window.addEventListener('restaurant:order-ready',e=>{if(e.detail?.mounted)enWeb()});if(window.RestaurantOrder?.state?.().mounted)enWeb();
    document.addEventListener('click',e=>{
      if(!e.target.closest?.('.studio-open')||reaccionaAsk||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
      reaccionaAsk=true;
      fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'reacciona-status'})})
        .then(r=>r.ok?r.json():{}).then(d=>{if(d.ok===true&&d.enabled===true)loadReacciona(true);else if(d.ok!==true)reaccionaAsk=false}).catch(()=>{reaccionaAsk=false});
    },true);
  }

  /* El Studio por zonas (C22, 29/12). DORMIDO: pregunta al abrir el Studio (STUDIO_ORDEN_TEST; en Producción, solo por la lista) y necesita ACCESOS, que es quien
     separa Pedidos, Reservas y Clientes. Si ya se vio encendido aquí, el menú de antes no asoma mientras llega. En localhost no se pregunta. Ver docs/STUDIO-ORDEN.md */
  let studioOrdenPromise=null,studioOrdenAsk=null;
  const studioOrdenOn=()=>studioOrdenAsk??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return false;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'studio-orden-status'})});
    const d=await r.json().catch(()=>({}));return !!(r.ok&&d.ok===true&&d.enabled===true&&d.menu==='zonas');
  })().catch(()=>{studioOrdenAsk=null;return false});
  const loadStudioOrden=()=>studioOrdenPromise??=(async()=>{
    const hint='studio-orden:'+window.RestaurantLocal.id();let seen='';try{seen=localStorage.getItem(hint)||''}catch{}
    if(seen==='1'){const s=document.createElement('style');s.textContent='html[data-studio-orden=espera] #studio :is(.snav,.studio-nav,#studio-scroll){visibility:hidden}';document.head.append(s);root.dataset.studioOrden='espera';setTimeout(()=>{if(root.dataset.studioOrden==='espera')delete root.dataset.studioOrden},5000)}
    const on=await studioOrdenOn();try{if(on)localStorage.setItem(hint,'1');else localStorage.removeItem(hint)}catch{}
    if(!on)return;
    await loadAccesosStudio();for(let i=0;i<60&&root.dataset.accesosStudio!=='ready';i++)await new Promise(r=>setTimeout(r,100));
    if(root.dataset.accesosStudio!=='ready')return;
    await script('studio-orden-datos.js','studioOrdenDataRuntime');await script('studio-orden.js','studioOrdenRuntime');
  })().catch(e=>{studioOrdenPromise=null;console.error('[progressive] studio orden',e)}).finally(()=>{if(root.dataset.studioOrden==='espera')delete root.dataset.studioOrden});
  if(window.parent===window){
    document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadStudioOrden()},true);
    /* #studio/platos abre el Studio en su sección. Con cuenta, cuando el restaurante ya está cargado */
    if(/^#studio\/./.test(location.hash))(async()=>{
      const cloud=new URLSearchParams(location.search).get('cloud')==='1';
      for(let i=0;i<900;i++){
        if(!/^#studio\/./.test(location.hash)||document.body.classList.contains('studio-open'))return;
        if(window.RestaurantStudioConfig?.get&&document.getElementById('undo-btn')?.onclick&&(!cloud||root.dataset.restaurantCloud==='editor')){const b=document.querySelector('.studio-open');if(b&&!/^(site|publication)$/.test(root.dataset.restaurantCloud||'')&&await studioOrdenOn())b.click();return}
        await new Promise(r=>setTimeout(r,200));
      }
    })();
    /* por debajo de 981 px la web esconde el botón «Studio» (styles-mobile-first.css): a quien ha entrado con su cuenta se le pone el suyo */
    if(new URLSearchParams(location.search).get('cloud')==='1'&&matchMedia('(max-width:980px)').matches)(async()=>{
      for(let i=0;i<900&&!document.querySelector('#restaurant-cloud-actions:not([hidden])');i++)await new Promise(r=>setTimeout(r,200));
      if(!document.querySelector('#restaurant-cloud-actions:not([hidden])')||!await studioOrdenOn())return;
      const s=document.createElement('style'),b=document.createElement('button'),name=()=>b.textContent=/^en/i.test(root.dataset.locale||root.lang)?'Open my Studio':'Abrir mi Studio';
      s.textContent='#abrir-studio{position:fixed;z-index:60;right:max(12px,env(safe-area-inset-right));bottom:calc(92px + env(safe-area-inset-bottom));min-height:48px;padding:0 18px;border:1px solid #171714;background:#fffdf8;color:#171714;font:600 16px/1.2 system-ui}#abrir-studio:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}body:is(.studio-open,.detail-open) #abrir-studio,body:has(dialog[open]) #abrir-studio{display:none}@media(min-width:981px){#abrir-studio{display:none}}';
      b.id='abrir-studio';b.type='button';name();new MutationObserver(name).observe(root,{attributes:true,attributeFilter:['data-locale','lang']});b.addEventListener('click',()=>document.querySelector('.studio-open')?.click());document.head.append(s);document.body.append(b);
    })();
  }

  /* Studio legible (C16, 29/12): una sola escala de letra, un gris que se lee y controles de 44 px en todo el Studio. DORMIDO: pregunta al abrir el Studio o la ventana de entrar
     (STUDIO_LEGIBLE_TEST, nunca en Producción sin la lista). En localhost no se pregunta. La web del local no cambia. Ver docs/STUDIO-LEGIBLE.md */
  let studioLegiblePromise=null;
  const loadStudioLegible=()=>studioLegiblePromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'studio-legible-status'})});
    const d=await r.json().catch(()=>({}));
    if(r.ok&&d.ok===true&&d.enabled===true)await script('studio-legible.js','studioLegibleRuntime');
  })().catch(()=>{studioLegiblePromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadStudioLegible()},true);
  /* Studio en claro (C24, 29/12): lo que se lee dentro, en palabras de restaurante y en los dos idiomas. Solo cambia lo que se ve, nunca lo que se guarda. DORMIDO: pregunta al abrir el Studio
     (STUDIO_PALABRAS_TEST, nunca en Producción sin la lista). En localhost no se pregunta. Ver docs/STUDIO-PALABRAS.md */
  let studioPalabrasPromise=null;
  const loadStudioPalabras=()=>studioPalabrasPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'studio-palabras-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true&&d.textos==='claros'))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await script('studio-palabras-datos.js','studioPalabrasDataRuntime');await script('studio-palabras.js','studioPalabrasRuntime');
  })().catch(()=>{studioPalabrasPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadStudioPalabras()},true);
  /* Traducción pendiente (C13, 30/12): en «Español e inglés», lo que ha cambiado en español y no tiene su inglés al día. DORMIDO: pregunta al abrir el Studio
     (TRADUCCIONES_TEST, nunca en Producción sin la lista). En localhost no se pregunta. Ver docs/TRADUCCION-PENDIENTE.md */
  let traduccionesPromise=null;
  const loadTraducciones=()=>traduccionesPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'traducciones-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await script('studio-traducciones.js','traduccionesRuntime');
  })().catch(()=>{traduccionesPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadTraducciones()},true);
  /* Cupones (C25, 30/12): la pantalla para crear códigos de descuento. DORMIDA: pregunta al abrir el Studio (CUPONES_TEST, nunca en Producción sin la lista).
     El cálculo ya estaba (commerce/promotions.mjs). En localhost no se pregunta. Ver docs/CUPONES.md */
  let cuponesPromise=null;
  const loadCupones=()=>cuponesPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'cupones-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await import(new URL('./studio-cupones.mjs',document.baseURI).href);
  })().catch(()=>{cuponesPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadCupones()},true);
  /* Recogida y entrega (C48, 31/12): locales, horario, zonas, tarifa y ritmo de cocina. DORMIDA: pregunta al abrir el Studio (ENTREGA_TEST, nunca en Producción sin la lista).
     Las reglas ya estaban (commerce/locations.mjs). En localhost no se pregunta. Ver docs/RECOGIDA-Y-ENTREGA.md */
  let entregaPromise=null;
  const loadEntrega=()=>entregaPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'entrega-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await import(new URL('./studio-entrega.mjs',document.baseURI).href);
  })().catch(()=>{entregaPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadEntrega()},true);
  /* Juegos con tu carta (30/12): los que hizo Codex, conectados a la carta. DORMIDOS: se pregunta al abrir el Studio (EXPERIENCIAS_TEST). En localhost no se pregunta. Ver docs/JUEGOS-CON-TU-CARTA.md */
  let juegosPromise=null;
  const loadExperiencias=()=>juegosPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'experiencias-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await window.RestaurantProgressiveRuntime?.loadOrder?.();   /* precios y agotados: el modelo del Pedido */
    await import(new URL('./studio-experiencias.mjs',document.baseURI).href);
  })().catch(()=>{juegosPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadExperiencias()},true);
  /* Próximas noches (30/12): el cartel público de las noches especiales. DORMIDO: se pregunta al abrir el Studio (NOCHES_TEST). En localhost no se pregunta. Ver docs/PROXIMAS-NOCHES.md */
  let nochesPromise=null;
  const loadNoches=()=>nochesPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'noches-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('dos-idiomas.js','idiomasRuntime');for(let i=0;i<100&&!window.RestaurantIdiomas;i++)await new Promise(r=>setTimeout(r,50));
    await window.RestaurantProgressiveRuntime?.loadOrder?.();
    await import(new URL('./studio-noches.mjs',document.baseURI).href);
  })().catch(()=>{nochesPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadNoches()},true);
  /* la ventana de entrar sale antes que el Studio */
  if(new URLSearchParams(location.search).get('cloud')==='1'){loadStudioLegible();loadStudioPalabras()}

  /* La Entrada y La Cuerda de la Casa (28/12, lote B). DORMIDO: nada se descarga hasta que hay una reserva hecha aquí, la cuerda
     está elegida en Recuerdos o se abre el Studio, y solo si entrada-status responde encendido (ENTRADA_CUERDA_TEST, nunca en
     Producción). En localhost no se pregunta. Ver docs/LA-CUERDA-Y-LA-ENTRADA.md. */
  let entradaCuerdaPromise=null;
  const loadEntradaCuerda=()=>entradaCuerdaPromise??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'entrada-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('entrada-cuerda-web.js','entradaCuerdaRuntime');
  })().catch(()=>{entradaCuerdaPromise=null});
  document.addEventListener('restaurant:reservation',e=>{const d=e.detail;loadEntradaCuerda().then(()=>window.RestaurantEntradaCuerda?.reservation(d))});
  document.addEventListener('restaurant:config-applied',()=>{if(cfg('modules.memories.rope')===true&&cfg('modules.memories.enabled')===true)loadEntradaCuerda()});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadEntradaCuerda()},true);
  /* Otras formas de ver los Recuerdos (28/12): la rueda de los años, el tocadiscos y el pasillo. DORMIDAS: cada una se descarga solo si está
     elegida o se abre el Studio, y si su estado responde encendido (RUEDA_TEST, TOCADISCOS_TEST y PASILLO_TEST, nunca en Producción). En localhost no se
     pregunta. Ver docs/LA-RUEDA-DE-LOS-ANOS.md, docs/EL-TOCADISCOS.md y docs/PASILLO-DE-LOS-RECUERDOS.md */
  const EXTRAS={'years-wheel':['rueda-status','la-rueda-web.js','ruedaRuntime'],'night-vinyl':['disco-status','tocadiscos-web.js','tocadiscosRuntime'],'memory-hall':['pasillo-status','pasillo-web.js','pasilloRuntime']},extraPromise={};
  const loadExtra=id=>Object.hasOwn(EXTRAS,id)?extraPromise[id]??=(async()=>{
    if(window.parent!==window||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const [action,file,key]=EXTRAS[id];
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script(file,key);
  })().catch(()=>{extraPromise[id]=null}):null;
  document.addEventListener('restaurant:config-applied',()=>{if(cfg('modules.memories.enabled')===true)loadExtra(cfg('modules.memories.extra'))});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))Object.keys(EXTRAS).forEach(loadExtra)},true);

  /* La hamburguesa al scroll (28/12, lote I). DORMIDA: amplía Anatomía (Class 26). Se descarga solo si está puesta en `anatomy.film` o se abre el
     Studio, y si hamburguesa-status responde encendido (HAMBURGUESA_TEST, nunca en Producción). En localhost no se pregunta.
     Ver docs/LA-HAMBURGUESA-AL-SCROLL.md */
  let burgerPromise=null;
  const loadBurger=()=>burgerPromise??=(async()=>{
    /* también en la vista previa del Studio, que es un marco: si no, allí se vería la portada de siempre */if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'hamburguesa-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await script('hamburguesa-web.js','burgerRuntime');
  })().catch(()=>{burgerPromise=null});
  document.addEventListener('restaurant:config-applied',()=>{if(cfg('anatomy.film')?.on===true)loadBurger()});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadBurger()},true);

  /* Vídeo de tus platos (28/12, M14) y La Reseña en Escena. DORMIDO: solo se descarga al abrir el Studio y si video-status
     responde encendido (VIDEO_PLATOS_TEST, nunca en Producción). La web pública no carga nada. En localhost no se pregunta.
     Ver docs/VIDEO-DE-PLATOS.md. */
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('.studio-open')||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    /* Taller de Animaciones (28/12, lote C). DORMIDO: taller-cargar.js pregunta a taller-status (TALLER_TEST, solo en Preview) */
    script('taller-cargar.js','tallerLoader').then(()=>window.cargarTaller()).then(on=>{if(on)window.TallerPanel.tab()}).catch(()=>{});
  },true);
  let videoStudioPromise=null;
  const videoFiles=async()=>{await script('dos-idiomas.js','idiomasRuntime');await script('video-platos-mp4.js','videoMp4Runtime');await script('video-platos.js','videoRuntime');
    await script('video-platos-sonido.js','videoSoundRuntime');await script('video-platos-studio.js','videoStudioRuntime')};
  const loadVideoStudio=()=>videoStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'video-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await videoFiles();window.RestaurantVideoStudio.tab();
  })().catch(()=>{videoStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadVideoStudio()},true);

  /* Publicar en redes (C26, 29/12). DORMIDO: solo se descarga al abrir el Studio y si redes-status responde encendido (PUBLICAR_REDES_TEST; en Producción,
     solo por la lista). Usa el motor de los vídeos, sin encender su pestaña. No publica ni manda nada. Ver docs/PUBLICAR-EN-REDES.md */
  let redesPromise=null;
  const loadRedesStudio=()=>redesPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'redes-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await videoFiles();await script('publicar-redes.js','redesRuntime');await script('publicar-redes-studio.js','redesStudioRuntime');window.RestaurantPublicarStudio.tab();
  })().catch(()=>{redesPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadRedesStudio()},true);

  /* Momentos (27/12): las piezas de los lotes 1 a 6 con los datos del local. DORMIDO. Sin ninguna pieza
     puesta en `modules.momentos` no se descarga nada; con alguna, momentos-web.js pregunta a heroes-status y solo con
     HEROES_WOW_TEST (nunca en Producción) la monta. En localhost no se pregunta. Ver docs/MOMENTOS-EN-STUDIO.md. */
  let momentosPromise=null,momentosStudioPromise=null;
  const loadMomentos=()=>momentosPromise??=script('momentos-web.js','momentosRuntime')
    .catch(e=>{momentosPromise=null;console.error('[progressive] momentos',e)});
  const loadMomentosStudio=()=>momentosStudioPromise??=(async()=>{
    if(location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'heroes-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return;
    await loadMomentos();
    await script('momentos-studio.js','momentosStudioRuntime');
  })().catch(()=>{momentosStudioPromise=null});
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))loadMomentosStudio()},true);

  window.RestaurantProgressiveRuntime=Object.freeze({
    script,loadSharedMedia,loadMode,loadTraveler,loadMemories,loadAnatomy,loadXray,loadXrayStudio,loadTurntable,loadTurntableStudio,loadComposer,loadComposerStudio,loadCellar,loadCellarStudio,loadLoupe,loadLoupeStudio,loadOrder,loadOrderStudio,loadOvenToBox,loadOvenToBoxStudio,loadOvenJourney,loadOvenJourneyStudio,loadDoner,loadDonerStudio,loadUncover,loadUncoverStudio,loadStagedPlating,loadStagedPlatingStudio,loadSyncedCatalog,loadSyncedCatalogStudio,loadSurfaceSwap,loadSurfaceSwapStudio,loadProcessStory,loadProcessStoryStudio,loadConveyor,loadConveyorStudio,loadMenuWall,loadMenuWallStudio,loadMeter,loadMeterStudio,loadRelight,loadRelightStudio,loadReservations,loadReservationsStudio,loadImmersiveVisit,loadImmersiveVisitStudio,loadOptionalModules,loadSEOStudio,loadStudioCapabilities
  });

  window.addEventListener('restaurant:motion-change',e=>{if(e?.detail?.progressiveReplay)return;loadMode(e?.detail?.orbital||root.dataset.orbitalMotion||'')});
  document.addEventListener('restaurant:config-applied',maybeConfig);
  /* Review routes are temporary presentation overrides. Re-assert them after
     app-v4 synchronises controls from Project State, so a late config event or
     Studio capability cannot switch the review back to Elegant.
     The override is an ENTRY contract, not a permanent lock: once the visitor
     deliberately selects another engine the review has been left, and holding the
     mode would keep the reviewed runtime mounted for ever. Project State restores
     controls by assigning `value` without dispatching events, so only a real
     selection releases the pin. */
  let reviewPinned=!!reviewMode;
  const enforceReviewMode=()=>{
    if(!reviewMode||!reviewPinned)return;
    root.dataset.orbitalMotion=reviewMode;
    const select=document.querySelector('#motion-orbital-style');
    if(select&&select.value!==reviewMode)select.value=reviewMode;
  };
  const releaseReviewMode=event=>{
    if(!reviewPinned)return;
    const target=event?.target;
    if(target?.id!=='motion-orbital-style')return;
    if(target.value&&target.value!==reviewMode)reviewPinned=false;
  };
  document.addEventListener('change',releaseReviewMode,true);
  document.addEventListener('input',releaseReviewMode,true);
  document.addEventListener('restaurant:config-applied',enforceReviewMode);
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open')){loadStudioCapabilities();loadMenuDraftStudio();loadConfiguratorStudio();loadServicesStudio();loadCartaPopStudio();loadHeroStudio()}},true);

  const setReviewMode=async(mode,runtimeName)=>{
    const select=document.querySelector('#motion-orbital-style');
    for(let attempt=0;attempt<20;attempt++){
      root.dataset.orbitalMotion=mode;
      if(select)select.value=mode;
      /* Persist only through the existing Studio publisher when available; the
         review override above still prevents saved config from winning back. */
      window.RestaurantMotionStudio?.publish?.();
      await loadMode(mode);
      await window[runtimeName]?.activate?.();
      const state=window[runtimeName]?.state?.();
      if(root.dataset.orbitalMotion===mode&&(!state||state.ready===true||state.mode===mode))return state;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    return window[runtimeName]?.state?.()||null;
  };

  const start=async()=>{
    ensureProgressiveOptions();
    if(new URLSearchParams(location.search).get('studioPreview')==='1'){
      await script('studio-real-preview.js','studioRealPreviewRuntime').catch(e=>console.error('[progressive] preview child',e));
    }
    await loadProductDetail().catch(e=>console.error('[progressive] product detail',e));
    maybeConfig();
    if(review==='memories')await loadMemories();
    if(review==='anatomy')await loadAnatomy();
    if(review==='beverages')await loadMotionLibrary();
    if(review==='chromatic-wipe'){
      await loadMotionLibrary();
      await setReviewMode('chromatic-ingredient-wipe','RestaurantChromaticWipe');
    }
    if(review==='seo-geo'||review==='seo-geo-d'||review==='seo-intelligence')await loadSEOStudio();
    if(review==='anatomy'){
      await loadMotionLibrary();
      await loadMode('half-orbit');
    }
    if(review==='half-orbit'){
      await loadMotionLibrary();
      await setReviewMode('half-orbit','RestaurantHalfOrbit');
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,60),{once:true});
  else setTimeout(start,60);
})();