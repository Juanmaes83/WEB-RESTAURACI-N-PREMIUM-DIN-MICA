/* CLASS 06 — PRODUCT FINAL
   Bilingual public experience, emotional dish storytelling, accessibility and SEO runtime.
   Does not own or modify Class 05 motion choreography. */
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const defaults=window.RestaurantDefaults;if(!defaults)return;
  const clone=o=>JSON.parse(JSON.stringify(o));
  const merge=(base,over)=>{if(Array.isArray(base))return Array.isArray(over)?over:base;if(base&&typeof base==='object'){const out={...base};Object.keys(over||{}).forEach(k=>out[k]=k in base?merge(base[k],over[k]):over[k]);return out}return over===undefined?base:over};
  let config=clone(defaults),locale='es',applyTimer=null,detailOpenState=false,ownedDetailSource=null,ownedDetailClosing=false;

  const publicMap={
    'hero-kicker':'hero.kicker','hero-line1':'hero.line1','hero-line2':'hero.line2','hero-body':'hero.body','hero-cta':'hero.cta','hero-stamp':'hero.stamp','scroll-hint':'hero.scroll',
    'philosophy-index':'philosophy.index','philosophy-title':'philosophy.title','philosophy-body1':'philosophy.body1','philosophy-body2':'philosophy.body2',
    'orbital-index':'orbital.index','orbital-kicker':'orbital.kicker','orbital-title':'orbital.title','explore-label':'orbital.explore',
    'origin-index':'origin.index','origin-title':'origin.title','origin-body':'origin.body','origin-caption':'origin.caption',
    'atmosphere-index':'atmosphere.index','atmosphere-title':'atmosphere.title','atmosphere-caption':'atmosphere.caption','atmosphere-body':'atmosphere.body','atmosphere-cta':'atmosphere.cta',
    'chef-index':'chef.index','chef-title':'chef.title','chef-quote':'chef.quote','visit-kicker':'visit.kicker','visit-title':'visit.title','visit-cta':'visit.cta','address-label':'visit.addressLabel','service-label':'visit.serviceLabel','contact-label':'visit.contactLabel'
  };
  const pathGet=(obj,path)=>path.split('.').reduce((a,k)=>a?.[k],obj);
  const langData=()=>config.i18n?.[locale]||defaults.i18n?.[locale]||{};
  /* lo que falta en el idioma que se mira se lee en español y, si tampoco está, del propio proyecto: nunca de la plantilla
     ni de otro idioma. Así una copia vacía no deja un hueco */
  const full=v=>Array.isArray(v)?v.length>0:v!==undefined&&v!==null&&String(v).trim()!=='';
  const firstOf=(...list)=>{const v=list.find(full);return v===undefined?(list.some(x=>x!==undefined)?'':undefined):v};
  /* cambios guardados antes del arreglo del 29/12: la copia sigue siendo la de la plantilla y el dueño ya escribió lo suyo; manda lo suyo */
  const eq=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const pick=(own,demo,copies)=>firstOf(...copies.map(([v,old])=>full(own)&&!eq(own,demo)&&eq(v,old)?undefined:v),own);
  const copyOf=path=>pick(pathGet(config,path),pathGet(defaults,path),[locale,'es'].map(l=>[pathGet(config.i18n?.[l]||(l===locale?langData():{}),path),pathGet(defaults.i18n?.[l]||{},path)]));
  const dishData=id=>{const find=c=>c.dishes?.find(d=>d.id===id)||{},own=find(config),was=find(defaults),out={};
    const copies=[locale,'es'].map(l=>[config.i18n?.[l]?.dishes?.[id]||{},defaults.i18n?.[l]?.dishes?.[id]||{}]);
    for(const k of new Set([own,...copies.map(c=>c[0])].flatMap(Object.keys)))out[k]=pick(own[k],was[k],copies.map(([v,old])=>[v[k],old[k]]));
    /* la historia solo vive en las copias: con otro nombre de plato, la de la plantilla es de otro */
    if(full(own.name)&&!eq(own.name,was.name))for(const k of ['story','elaboration'])if(copies.some(([,old])=>full(old[k])&&eq(out[k],old[k])))out[k]='';
    return out};
  const baseDish=id=>config.dishes?.find(d=>d.id===id)||defaults.dishes?.find(d=>d.id===id)||{};
  const activeDishId=()=>{
    const inDetail=$('#detail-visual .orbit-dish')?.dataset.id;if(inDetail)return inDetail;
    /* A motion preset can name its own hero. Proximity to the shell centre is only a
       guess, and it silently picks the wrong dish the moment a composition puts the
       hero somewhere other than dead centre — the copy then describes a plate the
       visitor is not looking at. Presets that do not mark a hero keep the guess. */
    const marked=$('#orbit-stage .orbit-dish[data-orbit-hero="1"]')?.dataset.id;
    if(marked)return marked;
    const shell=$('.orbit-shell');if(!shell)return null;const sr=shell.getBoundingClientRect(),cx=sr.left+sr.width/2,cy=sr.top+sr.height/2;
    return $$('#orbit-stage .orbit-dish').map(el=>{const r=el.getBoundingClientRect();return{el,score:Math.abs(r.left+r.width/2-cx)+Math.abs(r.top+r.height/2-cy)*.18}}).sort((a,b)=>a.score-b.score)[0]?.el.dataset.id||null;
  };
  const isVisualHero=dish=>{
    if(!dish||!dish.closest('#orbit-stage'))return false;
    const id=activeDishId();return !!id&&dish.dataset.id===id;
  };

  function ensureStyles(){
    if(document.querySelector('link[data-class6-styles]'))return;
    const link=document.createElement('link');link.rel='stylesheet';link.href='styles-v6.css';link.dataset.class6Styles='1';document.head.appendChild(link);
  }
  async function loadConfig(){
    try{const saved=await window.RestaurantStore?.loadProject?.();if(saved?.config)config=merge(clone(defaults),saved.config)}catch(err){console.warn('Class 06 config fallback',err)}
    /* The store is not the only source of truth. The read-only preview renderer
       receives Project State by postMessage and never writes it to the store, and a
       snapshot can land while this layer is still booting — the config-applied
       listener below would then have nothing to catch. Whatever is already in
       memory is canonical and newer than anything the store can offer. */
    const live=window.RestaurantStudioConfig?.snapshot?.();
    if(live)config=live;   /* completo: mezclado con la plantilla, un plato a medias enseñaba la historia y los alérgenos de LÚMINA */
    const q=new URLSearchParams(location.search).get('lang');
    const stored=localStorage.getItem('restaurant-locale');
    locale='es';
  }

  function ensureLanguageSwitch(){
    if($('#class6-language'))return;
    const actions=$('.nav-actions');if(!actions)return;
    const group=document.createElement('div');group.id='class6-language';group.className='class6-language';group.setAttribute('role','group');group.setAttribute('aria-label','Language / Idioma');
    group.innerHTML='<button type="button" data-lang="es">ES</button><span aria-hidden="true">/</span><button type="button" data-lang="en">EN</button>';
    actions.insertBefore(group,actions.firstChild);
    group.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLocale(b.dataset.lang,true)});
  }

  function ensureStoryUI(){
    const copy=$('#dish-detail .detail-copy');if(!copy||$('#class6-story'))return;
    const story=document.createElement('section');story.id='class6-story';story.className='class6-story';
    story.innerHTML='<div class="class6-story-lead"><span id="class6-story-label"></span><p id="class6-story-text"></p></div><div class="class6-elaboration"><span id="class6-elaboration-label"></span><p id="class6-elaboration-text"></p></div>';
    const desc=$('#detail-description');desc?.insertAdjacentElement('afterend',story);
    $$('.detail-columns h4').forEach((h,i)=>h.dataset.class6Label=String(i));
  }

  /* Assigning textContent always replaces the text node, so writing the SAME copy
     still counts as a mutation. #dish-title is watched below to re-apply the locale,
     which made applyGlobals re-trigger itself roughly every 20ms for the whole
     session — a permanent re-render loop that stole frames from every engine. Only
     write when the copy actually changed. */
  function setText(id,value){const el=$('#'+id);if(el&&value!==undefined&&el.textContent!==value)el.textContent=value}
  function applyGlobals(){
    const d=langData();document.documentElement.lang=locale;document.documentElement.dataset.locale=locale;
    Object.entries(publicMap).forEach(([id,path])=>setText(id,copyOf(path)));
    const badges=$('#chef-badges'),marks=copyOf('chef.badges');if(badges&&Array.isArray(marks))badges.innerHTML=marks.map(x=>`<span>${String(x).replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')}</span>`).join('');
    const nav=$$('.desktop-nav a');const navCopy=locale==='es'?['Carta','Historia','Experiencia','Visita']:['Menu','Story','Experience','Visit'];nav.forEach((a,i)=>{if(navCopy[i])a.textContent=navCopy[i]});
    const reserve=d.ui?.reserve||'Reserve';$$('.reserve-open').forEach(b=>{if(b.classList.contains('detail-reserve'))b.textContent=reserve+' →';else if(b.closest('.nav-actions')||b.id==='visit-cta')b.textContent=b.id==='visit-cta'?(copyOf('visit.cta')||reserve):reserve});
    const lang=$('#class6-language');if(lang){lang.querySelectorAll('[data-lang]').forEach(b=>{const on=b.dataset.lang===locale;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})}
    /* rótulo de la demo: no en un restaurante de la nube (M01) */
    if(!window.RestaurantCloudPreview)setText('footer-center',locale==='es'?'Class 06 · Producto Final':'Class 06 · Product Final');
    applyOrbitCopy();applyDetail();applyReservation();updateSEO();
  }

  function applyOrbitCopy(){
    const id=activeDishId();if(!id)return;const d=dishData(id);if(!d)return;
    setText('dish-meta',d.meta);setText('dish-title',d.name);setText('dish-short',d.short);
    const img=$(`.orbit-dish[data-id="${id}"] img`);if(img)img.alt=d.name||'Dish';
  }

  function applyDetail(){
    ensureStoryUI();const id=$('#detail-visual .orbit-dish')?.dataset.id;if(!id)return;const d=dishData(id),raw=baseDish(id),ui=langData().ui||{};
    setText('detail-meta',d.meta??'');setText('detail-title',d.name??'');setText('detail-price',raw.price||'');setText('detail-description',d.short??'');setText('detail-ingredients',d.ingredients??'');setText('detail-origin',d.origin??'');setText('detail-technique',d.technique??'');setText('detail-pairing',d.pairing??'');setText('detail-note',full(d.note)?`“${d.note}”`:'');
    /* sin alérgenos escritos no se calla: callarlo se lee como «no lleva» */
    setText('detail-allergens',`${ui.allergens||'Allergens'} · ${full(d.allergens)?d.allergens:locale==='es'?'pregunta en sala antes de pedir':'please ask our staff before ordering'}`);
    /* un rótulo sin su texto no se enseña solo. Con `display` y no con `hidden`, que es de Class 21 */
    setText('class6-story-label',full(d.story)?ui.story||'The story':'');setText('class6-story-text',d.story??'');setText('class6-elaboration-label',full(d.elaboration)?ui.elaboration||'Preparation':'');setText('class6-elaboration-text',d.elaboration??'');
    const solo=(el,on)=>{if(el&&el.style.display!==(on?'':'none'))el.style.display=on?'':'none'};
    solo($('.class6-story-lead'),full(d.story));solo($('.class6-elaboration'),full(d.elaboration));solo($('#class6-story'),full(d.story)||full(d.elaboration));solo($('#dish-detail .detail-note'),full(d.note));
    for(const k of ['ingredients','origin','technique','pairing'])solo($('#detail-'+k)?.closest('.detail-columns > div'),full(d[k]));
    const labels=[ui.ingredients,ui.origin,ui.technique,ui.pairing];$$('.detail-columns h4').forEach((h,i)=>{if(labels[i])h.textContent=labels[i]});
    const noteLabel=$('.detail-note span');if(noteLabel)noteLabel.textContent=ui.chefNote||"Chef's note";
    const close=$('#detail-close');if(close)close.setAttribute('aria-label',ui.close||'Close dish');
    const visualImg=$('#detail-visual img');if(visualImg)visualImg.alt=d.name||'Dish';
  }

  function applyReservation(){
    const dlg=$('#reserve-dialog');if(!dlg)return;
    const es=locale==='es';
    const kicker=$('.kicker',dlg),title=$('.display',dlg),small=$('form small',dlg),submit=$('form button[type="submit"]',dlg);
    if(kicker)kicker.textContent=es?'Reserva':'Reservation';if(title)title.innerHTML=es?'Tu mesa,<br>después del sol.':'Your table,<br>after dark.';if(submit)submit.textContent=es?'Solicitar reserva':'Request reservation';if(small)small.textContent=es?'Demo académica: no se envían datos a un restaurante real.':'Academic demo: no data is sent to a real restaurant.';
    const labels=$$('form label',dlg),names=es?['Nombre','Email','Fecha','Personas','Notas']:['Name','Email','Date','Guests','Notes'];labels.forEach((l,i)=>{const input=l.querySelector('input,select,textarea');if(!input||!names[i])return;for(const n of [...l.childNodes])if(n.nodeType===3)n.textContent='';l.insertBefore(document.createTextNode(names[i]),input)});
  }

  function updateSEO(){
    if(window.RubikSEOGeoCore){const seo=window.RubikSEOGeoCore.reconcile(config);const title=seo.pages.home.seo.title.value;if(title){document.title=title;const meta=$('meta[name="description"]');if(meta)meta.content=seo.pages.home.seo.description.value;}const base=location.origin+location.pathname;let canonical=$('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=base;for(const lang of ['es','en']){let alt=$(`link[rel="alternate"][hreflang="${lang}"]`);if(!alt){alt=document.createElement('link');alt.rel='alternate';alt.hreflang=lang;document.head.appendChild(alt);}alt.href=base+`?lang=${lang}`;}let schema=$('#class6-schema');if(!schema){schema=document.createElement('script');schema.id='class6-schema';schema.type='application/ld+json';document.head.appendChild(schema);}const graph=window.RubikSEOGeoCore.schemaGraph(config);schema.textContent=JSON.stringify(graph['@graph'].find(x=>x['@type']==='Restaurant')||{});const og=(prop,value)=>{let m=$(`meta[property="${prop}"]`);if(!m){m=document.createElement('meta');m.setAttribute('property',prop);document.head.appendChild(m);}m.content=value||'';};og('og:title',document.title);og('og:description',$('meta[name="description"]')?.content);return;}
    const d=langData(),brand=config.brand?.name||'LÚMINA';document.title=locale==='es'?`${brand} — Restaurante mediterráneo en Alicante`:`${brand} — Mediterranean dining in Alicante`;
    let meta=$('meta[name="description"]');if(meta)meta.content=locale==='es'?'LÚMINA: experiencia gastronómica mediterránea en Alicante con carta orbital, producto local y cocina de fuego.':'LÚMINA: a Mediterranean dining experience in Alicante with an orbital menu, local produce and fire-led cooking.';
    const ensure=(selector,create)=>{let el=$(selector);if(!el){el=document.createElement(create.tag);Object.entries(create.attrs||{}).forEach(([k,v])=>el.setAttribute(k,v));document.head.appendChild(el)}return el};
    const base=location.href.split('?')[0].split('#')[0];
    const canonical=ensure('link[rel="canonical"]',{tag:'link',attrs:{rel:'canonical'}});canonical.href=base;
    ['es','en'].forEach(l=>{const alt=ensure(`link[rel="alternate"][hreflang="${l}"]`,{tag:'link',attrs:{rel:'alternate',hreflang:l}});alt.href=`${base}?lang=${l}`});
    const ogTitle=ensure('meta[property="og:title"]',{tag:'meta',attrs:{property:'og:title'}});ogTitle.content=document.title;
    const ogDesc=ensure('meta[property="og:description"]',{tag:'meta',attrs:{property:'og:description'}});ogDesc.content=meta?.content||'';
    let schema=$('#class6-schema');if(!schema){schema=document.createElement('script');schema.type='application/ld+json';schema.id='class6-schema';document.head.appendChild(schema)}
    schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Restaurant',name:brand,description:meta?.content||'',servesCuisine:['Mediterranean','Spanish'],address:{'@type':'PostalAddress',streetAddress:config.visit?.address||'',addressLocality:'Alicante',addressCountry:'ES'},email:config.visit?.contact||'',priceRange:'€€€',inLanguage:locale,hasMenu:`${base}#signature`});
  }

  function setLocale(lang,persist=false){
    if(lang!=='es'&&lang!=='en')return;locale=lang;if(persist)localStorage.setItem('restaurant-locale',lang);applyGlobals();
    window.dispatchEvent(new CustomEvent('restaurant:locale-change',{detail:{lang}}));
  }

  async function refreshConfig(){const live=window.RestaurantStudioConfig?.snapshot?.();if(live){config=live;applyGlobals();return}
    try{const saved=await window.RestaurantStore?.loadProject?.();if(saved?.config)config=merge(clone(defaults),saved.config)}catch{}applyGlobals()}
  function scheduleApply(delay=70){clearTimeout(applyTimer);applyTimer=setTimeout(()=>{applyGlobals()},delay)}
  function publishDetailState(detail){
    const open=detail?.getAttribute('aria-hidden')==='false'||detail?.classList.contains('is-open');
    if(open===detailOpenState)return;detailOpenState=open;
    document.documentElement.dataset.dishDetail=open?'open':'closed';
    window.dispatchEvent(new CustomEvent(open?'restaurant:dish-detail-open':'restaurant:dish-detail-close',{detail:{id:open?$('#detail-visual .orbit-dish')?.dataset.id||null:null}}));
    if(open){requestAnimationFrame(()=>{applyDetail();const copy=$('#dish-detail .detail-copy');if(copy)copy.scrollTop=0})}
  }

  /* P8 · mientras la foto vuela no ocupa sitio: se guarda su hueco para que el texto no se mueva bajo el dedo */
  const guardaHueco=v=>{if(!v)return()=>{};v.style.transition='none';v.style.minHeight=v.offsetHeight+'px';return()=>{v.style.minHeight=v.style.transition=''}};
  function openOwnedDetail(dish){
    if(!dish||ownedDetailSource||!dish.closest('#orbit-stage')){document.documentElement.dataset.class6OpenTrace+=':no-abre';return}
    const detail=$('#dish-detail'),visual=$('#detail-visual');if(!detail||!visual){document.documentElement.dataset.class6OpenTrace+=':sin-ficha';return}
    document.documentElement.dataset.class6LastHeroClick=dish.dataset.id||'unknown';
    ownedDetailSource={node:dish,parent:dish.parentNode,next:dish.nextSibling};
    const state=window.Flip?Flip.getState(dish):null;
    visual.appendChild(dish);detail.classList.add('is-open');detail.setAttribute('aria-hidden','false');document.body.classList.add('detail-open');
    applyDetail();publishDetailState(detail);
    if(state&&window.Flip){const suelta=guardaHueco(visual);Flip.from(state,{duration:.82,ease:'power4.inOut',absolute:true,scale:true,onComplete:suelta,onInterrupt:suelta})}
    requestAnimationFrame(()=>$('#detail-close')?.focus());
  }
  function closeOwnedDetail(){
    if(!ownedDetailSource)return false;
    const detail=$('#dish-detail'),record=ownedDetailSource,source=record.node,state=window.Flip?Flip.getState(source):null;
    /* Flip.getState completa al instante un Flip que siga en curso sobre el plato: si era un cierre
       anterior (doble Escape o clic + Escape en menos de 0,62 s), su `done` ya cerró la ficha. */
    if(ownedDetailSource!==record)return true;
    const suelta=guardaHueco($('#detail-visual'));
    if(record.next&&record.next.parentNode===record.parent)record.parent.insertBefore(source,record.next);else record.parent.appendChild(source);
    const done=()=>{suelta();detail.classList.remove('is-open');detail.setAttribute('aria-hidden','true');document.body.classList.remove('detail-open');ownedDetailSource=null;ownedDetailClosing=false;publishDetailState(detail);scheduleApply(40);bindDishButtons()};
    if(state&&window.Flip){ownedDetailClosing=true;Flip.from(state,{duration:.62,ease:'power3.inOut',absolute:true,scale:true,onComplete:done})}else done();
    return true;
  }

  function bindDishButtons(){
    $$('#orbit-stage .orbit-dish').forEach(dish=>{if(dish.dataset.class6DetailBound==='1')return;dish.dataset.class6DetailBound='1';dish.addEventListener('click',e=>{if(!isVisualHero(dish))return;e.preventDefault();e.stopImmediatePropagation();openOwnedDetail(dish)},true)});
  }

  function bind(){
    ensureLanguageSwitch();ensureStoryUI();bindDishButtons();
    const stage=$('#orbit-stage');if(stage)new MutationObserver(bindDishButtons).observe(stage,{childList:true});
    document.addEventListener('input',e=>{if(e.target.closest('#studio'))setTimeout(refreshConfig,520)},true);document.addEventListener('change',e=>{if(e.target.closest('#studio'))setTimeout(refreshConfig,520)},true);
    ['#next-dish','#prev-dish'].forEach(sel=>$(sel)?.addEventListener('click',()=>{scheduleApply(80);scheduleApply(760)},true));
    $('.orbit-shell')?.addEventListener('wheel',()=>{scheduleApply(120);scheduleApply(780)},{passive:true,capture:true});
    $('.orbit-shell')?.addEventListener('pointerup',()=>{scheduleApply(180);scheduleApply(850)},{passive:true,capture:true});
    $('#explore-dish')?.addEventListener('click',e=>{if(ownedDetailSource)return;e.preventDefault();e.stopImmediatePropagation();const id=activeDishId(),dish=id?$(`#orbit-stage .orbit-dish[data-id="${id}"]`):null;if(dish)openOwnedDetail(dish)},true);
    $('.orbit-shell')?.addEventListener('keydown',e=>{if(e.key!=='Enter'||ownedDetailSource)return;const id=activeDishId(),dish=id?$(`#orbit-stage .orbit-dish[data-id="${id}"]`):null;if(!dish)return;e.preventDefault();e.stopImmediatePropagation();openOwnedDetail(dish)},true);
    $('#detail-close')?.addEventListener('click',e=>{if(!ownedDetailSource)return;e.preventDefault();e.stopImmediatePropagation();closeOwnedDetail()},true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ownedDetailSource){e.preventDefault();closeOwnedDetail()}},true);
    const detail=$('#dish-detail');if(detail){publishDetailState(detail);new MutationObserver(()=>{publishDetailState(detail);scheduleApply(35)}).observe(detail,{attributes:true,attributeFilter:['aria-hidden','class'],subtree:false})}
    const title=$('#dish-title');if(title)new MutationObserver(()=>scheduleApply(20)).observe(title,{childList:true,characterData:true,subtree:true});
    /* The canonical "the project config was applied" signal, whatever changed it: a
       Studio input, a programmatic set, an import, an undo — or a Project State
       snapshot pushed into the read-only preview renderer, which never produces a
       Studio input event here. Reading it from the live snapshot keeps this layer in
       sync without the DOM-mutation polling it used to depend on. */
    document.addEventListener('restaurant:config-applied',()=>{
      const snapshot=window.RestaurantStudioConfig?.snapshot?.();
      if(snapshot)config=snapshot;   /* ya viene completo: mezclarlo otra vez con la plantilla devolvía platos de LÚMINA */
      scheduleApply(20);
    });
    window.addEventListener('restaurant:locale-request',e=>setLocale(e.detail?.lang||'es',true));
    window.addEventListener('restaurant:class6-open-dish',e=>openDish(e.detail?.id,e.detail?.lang));
    /* desde aquí ya se oye la petición de ficha (Class 21 espera a esta marca para no perder ninguna) */
    document.documentElement.dataset.class6Open='ready';
    window.addEventListener('restaurant:motion-change',()=>scheduleApply(50));
  }

  /* Abrir la ficha de un plato desde fuera (otros motores, la ficha compartida). Antes había un solo intento:
     un clic y una comprobación a los 920 ms; si la órbita aún se estaba montando (justo tras recargar), el
     clic se perdía o el plato tardaba más en llegar al frente, la ficha no se abría nunca. Ahora:
     - el plato al frente se abre al momento, como antes;
     - si no, se pide que venga al frente y se comprueba a los 920 ms (el mismo ritmo de antes); si no ha
       llegado, se vuelve a pedir, hasta 3 veces; si el plato aún no existe, se espera a que la órbita lo monte;
     - pasados ~4 s se abre la ficha de ESE plato igualmente: el visitante pidió ese plato.
     Una petición nueva anula la anterior; si la ficha ya está abierta, no se hace nada. */
  let openToken=0;
  /* Rastro de la última petición (data-class6-open-trace): una ficha que no se abre dice dónde se quedó
     en vez de callar. Lo leen los tests al fallar; no cambia nada para el visitante. */
  const trace=(id,what)=>{document.documentElement.dataset.class6OpenTrace=`${id}:${what}:${Math.round(performance.now())}`};
  function openDish(id,lang){
    if(lang)setLocale(lang,true);if(!id)return;
    const token=++openToken,t0=performance.now(),find=()=>$(`#orbit-stage .orbit-dish[data-id="${id}"]`);
    let asks=0;trace(id,'pedida');
    const step=()=>{
      if(token!==openToken){trace(id,'sustituida');return}
      /* Una ficha pedida mientras la anterior aún se cierra (0,62 s de Flip) se perdía sin error:
         cerrar y pedir otra enseguida dejaba la ficha cerrada. Visto en CI (fs04-ficha-e2e.mjs:152). Se espera al cierre. */
      if(ownedDetailSource&&ownedDetailClosing&&performance.now()-t0<4000){trace(id,'espera-cierre');setTimeout(step,120);return}
      if(ownedDetailSource){trace(id,`ocupada-por-${ownedDetailSource.node?.dataset?.id||'?'}`);return}
      const dish=find();
      if(dish&&isVisualHero(dish)){trace(id,'al-frente');openOwnedDetail(dish);return}
      if(performance.now()-t0>=4000){trace(id,dish?'4s-abre':'4s-sin-plato');if(dish)openOwnedDetail(dish);return}
      if(dish&&asks<3){asks++;dish.click();setTimeout(step,920);return}
      setTimeout(step,200);
    };
    step();
  }

  async function boot(){ensureStyles();await loadConfig();bind();applyGlobals();document.documentElement.dataset.class6='product-final';document.documentElement.dataset.dishDetail='closed';}
  boot();
})();
