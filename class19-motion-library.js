/* CLASS 19 · MOTION + MODULE STUDIO INTEGRATION

   Eighteen Motion elements exist in this project: thirteen selectable product
   choreographies, one transversal page motion and four complete experiences.

   This is a LIBRARY, not a new engine. It owns no motion, no geometry and no state:

     · which orbit preset is active is still `#motion-orbital-style` — this reads it
       and writes to it, exactly as a visitor would;
     · whether the traveler is on is still `scrollTraveler.enabled` through
       RestaurantStudioConfig;
     · the four full-page experiences are still their own pages. They build their own
       DOM and keep their own rendering contracts. Turning them into orbit presets
       would be a rewrite of approved work, so the library opens them instead of
       pretending they are presets.

   Nothing here is per-engine geometry. The catalogue is data and the renderer switches
   on `kind`; native runtimes remain owned by their own files.
*/
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];

  /* Class 24 arrived after the original runtime chain. This is only a loader; the
     library still owns no Class 24 geometry, interaction or state. */
  if(!document.querySelector('script[data-half-orbit-runtime]')){
    const s=document.createElement('script');
    s.src='class24-half-orbit-selector.js';s.dataset.halfOrbitRuntime='1';
    document.body.appendChild(s);
  }

  /* Class 25 Chromatic Wipe is also loaded additively from the library. The engine
     retains its own geometry, interaction, Studio controls and Project State contract. */
  if(!document.querySelector('script[data-chromatic-wipe-runtime]')){
    const s=document.createElement('script');
    s.src='class25-chromatic-ingredient-wipe.js';s.dataset.chromaticWipeRuntime='1';
    document.body.appendChild(s);
  }

  /* ---------- the catalogue ----------
     `kind` is the whole contract:
       preset      → a choreography of the shared product stage, chosen in the select
       page        → transversal page motion, switched by a config flag
       experience  → a full-screen experience with its own page
     `needs` is the option value or the runtime flag that proves it is really loaded. */
  const ENGINES=[
    {n:'01',id:'elegant',kind:'preset',value:'elegant',
      name:'Elegant Orbit',project:'Class 05',
      note:'La coreografía base: la colección gira con calma alrededor del plato activo.'},
    {n:'02',id:'urban',kind:'preset',value:'urban',
      name:'Urban Acrobatics',project:'Class 05',
      note:'Acrobacia urbana: entradas rápidas, recorte seco y aterrizaje con carácter.'},
    {n:'03',id:'editorial-flow',kind:'preset',value:'editorial-flow',
      name:'Editorial Flow',project:'Class 07',
      note:'Ritmo de revista: el producto avanza como una maqueta editorial.'},
    {n:'04',id:'depth-carousel',kind:'preset',value:'depth-carousel',
      name:'Cinematic Depth Carousel',project:'Project 01',
      note:'Profundidad real: capas, decorado y fondo que responden al plato en foco.'},
    {n:'05',id:'anchor-scenes',kind:'preset',value:'anchor-scenes',
      name:'Precomposed Anchor Scenes',project:'Project 02',
      note:'Escenas fotográficas reales encadenadas sobre un anclaje común.'},
    {n:'06',id:'orbital-food',kind:'preset',value:'orbital-food',
      name:'Orbital Food Slider',project:'Project 03',
      note:'La colección entera en órbita, con el héroe descentrado y tipografía de fondo.'},
    {n:'07',id:'circular-dish-rotator',kind:'experience',
      href:'experiences/circular-dish-rotator/index.html',
      name:'Circular Dish Rotator',project:'Project 06',
      note:'Rueda circular de sectores con su propia narrativa y personalización.'},
    {n:'08',id:'pizza-slice-orbit',kind:'preset',value:'pizza-slice-orbit',
      name:'Pizza Slice Orbit · Premium',project:'Project 07',
      note:'Ocho porciones independientes sobre una estación fija, con mundo cromático por producto.'},
    {n:'09',id:'scroll-traveler',kind:'page',path:'scrollTraveler.enabled',
      name:'Scroll Traveler',project:'Project 09',
      note:'Un objeto atraviesa la página al hacer scroll. Convive con cualquier coreografía.'},
    {n:'10',id:'dish-stage',kind:'experience',
      href:'experiences/dish-stage/index.html',
      name:'Dish Stage',project:'Project 10',
      note:'Escenario a pantalla completa: un plato, su mundo y su ficha.'},
    {n:'11',id:'cinematic-product-rail',kind:'experience',
      href:'experiences/cinematic-product-rail/index.html',
      name:'Cinematic Product Rail',project:'Project 11',
      note:'Raíl cinematográfico de producto con avance continuo.'},
    {n:'12',id:'half-orbit',kind:'preset',value:'half-orbit',
      name:'Half Orbit Selector',project:'Class 24',
      note:'Media circunferencia tipográfica: drag y flechas hacen un barrido de 180°, cambian el fondo y elevan el producto activo.'},
    {n:'13',id:'circular-product',kind:'preset',value:'circular-product',
      name:'Full Pizza Rotator · Engine',project:'Class 27',
      note:'Pizza completa horneada de ocho sectores: selector fijo, porción activa elevada y giro de descubrimiento.'},
    {n:'14',id:'dish-stage-product',kind:'preset',value:'dish-stage-product',
      name:'Dish Stage · Engine',project:'Class 28',
      note:'Versión nativa para Signature: escenario cinematográfico de producto dentro de la web completa.'},
    {n:'15',id:'cinematic-rail-product',kind:'preset',value:'cinematic-rail-product',
      name:'Cinematic Product Rail · Engine',project:'Class 29',
      note:'Versión nativa para Signature: raíl editorial de producto integrado en la web completa.'},
    {n:'16',id:'circular-radial-product',kind:'preset',value:'circular-radial-product',
      name:'Circular Dish Rotator · Radial',project:'Class 30',
      note:'Motor radial original recuperado: nombres orbitando alrededor del plato activo, drag horizontal y navegación por producto.'},
    {n:'17',id:'kinetic-product-selector',kind:'experience',
      href:'experiences/kinetic-product-selector/index.html',studio:'kinetic-product-studio.js',
      name:'Kinetic Product Selector',project:'Project 12',
      note:'Selector editorial cinético: producto, copy, paleta y escena cambian como una sola coreografía configurable.'},
    {n:'18',id:'chromatic-ingredient-wipe',kind:'preset',value:'chromatic-ingredient-wipe',
      name:'Chromatic Ingredient Wipe',project:'Class 25',
      note:'Un ingrediente gigante barre la escena, oculta el cambio de producto y transforma el mundo cromático. Compatible con platos y pizzas.'}
  ];

  /* Not engines. They are listed so Studio shows everything the product has, and they
     are deliberately outside the Motion count. */
  const MODULES=[
    {id:'location',
      name:'Location / Google Maps',project:'Class 16 · Class 20',
      note:'Dirección, horarios y mapas con carga bajo consentimiento.'},
    {id:'social-reputation',
      name:'Social / Reputation',project:'Class 17',
      note:'Prueba social y reputación: reseñas, valoraciones y credibilidad.'},
    {id:'whatsapp-contact',
      name:'WhatsApp Contact',project:'Class 18',
      note:'Contacto directo por WhatsApp con mensaje y horario configurables.'}
  ];
  const KINDS={
    preset:{label:'Coreografía de producto',badge:'ORBIT'},
    page:{label:'Movimiento de página',badge:'TRANSVERSAL'},
    experience:{label:'Experiencia completa',badge:'EXPERIENCIA'}
  };
  const FILTERS=[
    {id:'all',label:'Todos'},
    {id:'preset',label:'Coreografías'},
    {id:'page',label:'Página'},
    {id:'experience',label:'Experiencias'}
  ];

  let root=document.documentElement;
  let library=null,filter='all',ready=false;
  const RADIAL_VALUE='circular-radial-product';
  const FULL_PIZZA_VALUE='circular-product';

  const select=()=>$('#motion-orbital-style');
  const optionFor=value=>select()?.querySelector(`option[value="${value}"]`);

  /* Keep the original native radial selector AND the new full-pizza engine. Class 05
     predates this split, so Class 19 upgrades the real selector additively instead of
     creating a second control or a second Project State. */
  function ensureSelectorOptions(){
    const s=select();if(!s)return false;
    const full=optionFor(FULL_PIZZA_VALUE);/* se llama cinco veces por segundo hasta abrir «Movimiento»: solo se escribe si hace falta */if(full&&(window.RestaurantStudioPalabras?.original(full)??full.textContent)!=='Full Pizza Rotator · Engine')full.textContent='Full Pizza Rotator · Engine';
    if(!optionFor(RADIAL_VALUE)){
      const o=document.createElement('option');o.value=RADIAL_VALUE;o.textContent='Circular Dish Rotator · Radial';
      if(full?.nextSibling)s.insertBefore(o,full.nextSibling);else s.appendChild(o);
    }
    const desired=window.RestaurantStudioConfig?.get?.('motion.orbitalStyle');
    if(desired===RADIAL_VALUE&&s.value!==RADIAL_VALUE)s.value=RADIAL_VALUE;
    return true;
  }

  function ensureRadialRuntime(){
    if(window.RestaurantNativeProductEngines||document.querySelector('script[data-native-product-engines-runtime]'))return;
    const s=document.createElement('script');s.src='native-product-engines.js';s.dataset.nativeProductEnginesRuntime='1';document.body.appendChild(s);
  }
  function maybeLoadRadial(value=select()?.value){if(value===RADIAL_VALUE)ensureRadialRuntime()}

  function statusOf(engine){
    if(engine.kind==='preset'){
      const has=!!optionFor(engine.value);
      const active=select()?.value===engine.value;
      return {available:has,active,state:!has?'cargando':(active?'activo':'disponible')};
    }
    if(engine.kind==='page'){
      const on=window.RestaurantStudioConfig?.get?.(engine.path)===true;
      /* HARDENING C — a deferred capability is available when it can be REQUESTED,
         not when it already sits in memory. Turning it on is what loads it
         (ENABLE → LOAD → READY), so gating the control on the runtime would make
         OFF a dead end the visitor can never leave. */
      return {available:!!window.RestaurantStudioConfig,active:on,state:on?'activo':'apagado'};
    }
    return {available:true,active:false,state:''};
  }

  function ensureStyles(){
    if($('link[data-motion-library-styles]'))return;
    const l=document.createElement('link');
    l.rel='stylesheet';l.href='styles-v19.css';l.dataset.motionLibraryStyles='1';
    document.head.appendChild(l);
  }

  const label=(badge,state)=>state?`${badge} · ${state}`:badge;

  function card(engine){
    const kind=KINDS[engine.kind];
    const st=statusOf(engine);
    const action=engine.kind==='experience'
      ? `<button type="button" class="ml-action ml-open" data-experience-open="${engine.id}"
           data-ml-open="${engine.id}">Abrir experiencia →</button>`
      : engine.kind==='page'
        ? `<button type="button" class="ml-action ml-toggle" data-ml-toggle="${engine.id}"
             aria-pressed="${st.active}">${st.active?'ON · Desactivar':'OFF · Activar'}</button>`
        : `<button type="button" class="ml-action ml-activate" data-ml-activate="${engine.id}"
             ${st.available?'':'disabled'} ${st.active?'aria-current="true"':''}>${st.active?'En uso':'Activar'}</button>`;
    return `<article class="ml-card" data-ml-card="${engine.id}" data-ml-kind="${engine.kind}"
        data-ml-state="${st.state}">
      <div class="ml-card-top">
        <span class="ml-n">${engine.n}</span>
        <div class="ml-id">
          <strong>${engine.name}</strong>
          <span class="ml-project">${engine.project}</span>
        </div>
      </div>
      <p class="ml-note">${engine.note}</p>
      <div class="ml-card-foot">
        <span class="ml-state" data-ml-state-label>${label(kind.badge,st.state)}</span>
        ${action}
      </div>
    </article>`;
  }

  function moduleCard(mod){
    return `<article class="ml-card ml-card-module" data-ml-card="${mod.id}">
      <div class="ml-card-top">
        <span class="ml-n ml-n-module">M</span>
        <div class="ml-id">
          <strong>${mod.name}</strong>
          <span class="ml-project">${mod.project}</span>
        </div>
      </div>
      <p class="ml-note">${mod.note}</p>
      <div class="ml-card-foot">
        <span class="ml-state" data-ml-module-state="${mod.id}">MÓDULO · OFF</span>
        <button class="ml-action" type="button" data-configure-module="${mod.id}">Configurar</button>
      </div>
    </article>`;
  }

  /* Optional Studio companions belong to their own experience files. The library only
     loads the extension declared by catalogue data; it still owns no experience state. */
  function loadStudioExtensions(){
    ENGINES.filter(e=>e.studio).forEach(engine=>{
      if(document.querySelector(`script[data-ml-studio="${engine.id}"]`))return;
      const s=document.createElement('script');s.src=engine.studio;s.dataset.mlStudio=engine.id;
      document.body.appendChild(s);
    });
  }

  function build(){
    const panel=$('.studio-panel.motion-panel');
    if(!panel||$('.ml-library',panel))return false;
    ensureSelectorOptions();
    ensureStyles();
    library=document.createElement('section');
    library.className='ml-library';
    library.innerHTML=`
      <header class="ml-head">
        <div>
          <p class="eyebrow">Motion Engines</p>
          <h3>Biblioteca de motores <span class="ml-count">${ENGINES.length}</span></h3>
          <p class="ml-lead">Todos los lenguajes de movimiento del proyecto en un solo
            sitio. Las coreografías se activan sobre la carta; el movimiento de página
            convive con cualquiera de ellas; las experiencias completas se abren en su
            propia pantalla.</p>
          <button type="button" class="ml-action ml-preview-menu" data-ml-preview-menu
            aria-controls="studio-preview-frame">Ver carta en preview</button>
        </div>
      </header>
      <div class="ml-filters" role="tablist" aria-label="Filtrar motores">
        ${FILTERS.map(f=>`<button type="button" role="tab" class="ml-filter"
          data-ml-filter="${f.id}" aria-selected="${f.id===filter}">${f.label}</button>`).join('')}
      </div>
      <div class="ml-grid" data-ml-grid>${ENGINES.map(card).join('')}</div>
      <section class="ml-modules">
        <h4>Módulos <span class="ml-count ml-count-soft">${MODULES.length}</span></h4>
        <p class="ml-lead">No son motores de movimiento y no cuentan dentro de los
          ${ENGINES.length}: son piezas de negocio que se integran aparte.</p>
        <div class="ml-grid">${MODULES.map(moduleCard).join('')}</div>
      </section>`;
    const intro=$('.panel-intro',panel);
    if(intro&&intro.parentNode===panel)intro.insertAdjacentElement('afterend',library);
    else panel.insertBefore(library,panel.firstElementChild);
    wire();loadStudioExtensions();
    library.addEventListener('click',e=>{const b=e.target.closest('[data-configure-module]');if(b)window.RestaurantModulesStudio?.open(({ 'social-reputation':'social','whatsapp-contact':'whatsapp' })[b.dataset.configureModule]||b.dataset.configureModule)});
    library.addEventListener('click',e=>{
      const b=e.target.closest('[data-experience-open]');if(!b)return;
      window.RestaurantExperienceShell?.open(b.dataset.experienceOpen,{trigger:b});
    });
    sync();
    root.dataset.motionLibrary='ready';
    return true;
  }

  function wire(){
    library.addEventListener('click',e=>{
      if(e.target.closest('[data-ml-preview-menu]')){
        window.RestaurantStudioPreview?.showMenu();
        return;
      }
      const f=e.target.closest('[data-ml-filter]');
      if(f){
        filter=f.dataset.mlFilter;
        $$('[data-ml-filter]',library).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.mlFilter===filter)));
        applyFilter();return;
      }
      const act=e.target.closest('[data-ml-activate]');
      if(act&&!act.disabled){
        const engine=ENGINES.find(x=>x.id===act.dataset.mlActivate);
        activate(engine);return;
      }
      const tog=e.target.closest('[data-ml-toggle]');
      if(tog){
        const engine=ENGINES.find(x=>x.id===tog.dataset.mlToggle);
        const now=window.RestaurantStudioConfig?.get?.(engine.path)===true;
        window.RestaurantStudioConfig?.set?.(engine.path,!now);
      }
    });
    select()?.addEventListener('change',()=>{maybeLoadRadial();sync()});
    select()?.addEventListener('input',()=>{maybeLoadRadial();sync()});
    new MutationObserver(()=>{ensureSelectorOptions();maybeLoadRadial();sync()}).observe(select()||document.body,{childList:true,attributes:true,attributeFilter:['value']});
    document.addEventListener('restaurant:config-applied',()=>{ensureSelectorOptions();maybeLoadRadial();sync()});
    window.addEventListener('restaurant:motion-change',e=>{maybeLoadRadial(e?.detail?.orbital);sync()});
    root.dataset.motionLibraryCount=String(ENGINES.length);
  }

  function activate(engine){
    ensureSelectorOptions();
    const s=select();
    if(!s||!optionFor(engine.value))return false;
    if(engine.value===RADIAL_VALUE)ensureRadialRuntime();
    s.value=engine.value;
    s.dispatchEvent(new Event('input',{bubbles:true}));
    s.dispatchEvent(new Event('change',{bubbles:true}));
    window.RestaurantMotionStudio?.publish?.();
    sync();
    return true;
  }

  function applyFilter(){
    $$('[data-ml-card]',library).forEach(c=>{
      if(c.classList.contains('ml-card-module'))return;
      c.hidden=filter!=='all'&&c.dataset.mlKind!==filter;
    });
  }

  function sync(){
    ensureSelectorOptions();
    if(!library)return;
    MODULES.forEach(mod=>{const key=({'social-reputation':'social','whatsapp-contact':'whatsapp'})[mod.id]||mod.id;const badge=$(`[data-ml-module-state="${mod.id}"]`,library);if(badge)badge.textContent=`MÓDULO · ${window.RestaurantStudioConfig?.get(`modules.${key}.enabled`)?'ON':'OFF'}`});
    ENGINES.forEach(engine=>{
      const el=$(`[data-ml-card="${engine.id}"]`,library);if(!el)return;
      const st=statusOf(engine);el.dataset.mlState=st.state;
      const labelEl=$('[data-ml-state-label]',el);if(labelEl)labelEl.textContent=label(KINDS[engine.kind].badge,st.state);
      const btn=$('.ml-activate',el);
      if(btn){btn.disabled=!st.available;btn.textContent=st.active?'En uso':'Activar';if(st.active)btn.setAttribute('aria-current','true');else btn.removeAttribute('aria-current')}
      const toggle=$('.ml-toggle',el);
      if(toggle){toggle.setAttribute('aria-pressed',String(st.active));toggle.textContent=st.active?'ON · Desactivar':'OFF · Activar'}
    });
    const active=ENGINES.find(e=>e.kind==='preset'&&statusOf(e).active);
    root.dataset.motionLibraryActive=active?active.id:'';
    applyFilter();
  }

  function boot(){
    ensureSelectorOptions();maybeLoadRadial();
    if(ready)return;
    const panel=$('.studio-panel.motion-panel');
    if(!panel||panel.offsetParent===null)return;
    if(!build())return;
    ready=true;
  }
  setTimeout(()=>{ensureSelectorOptions();maybeLoadRadial()},0);
  const timer=setInterval(()=>{boot();if(ready)clearInterval(timer)},200);
  setTimeout(()=>clearInterval(timer),120000);
  document.addEventListener('click',e=>{if(e.target.closest?.('.studio-open'))setTimeout(()=>{boot();sync()},260)},true);
  setInterval(()=>{if(ready&&library&&library.offsetParent!==null)sync()},1500);

  window.RestaurantMotionLibrary={
    engines:()=>ENGINES.map(e=>({...e,status:statusOf(e)})),
    modules:()=>MODULES.slice(),
    count:()=>ENGINES.length,
    moduleCount:()=>MODULES.length,
    activate(id){const e=ENGINES.find(x=>x.id===id);return e?activate(e):false},
    setFilter(id){filter=id;if(library){
      $$('[data-ml-filter]',library).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.mlFilter===filter)));
      applyFilter()}return filter},
    state(){return {ready,count:ENGINES.length,modules:MODULES.length,filter,
      active:root.dataset.motionLibraryActive||'',available:ENGINES.filter(e=>statusOf(e).available).length}}
  };
})();