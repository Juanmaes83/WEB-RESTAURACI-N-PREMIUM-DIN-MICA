/* CLASS 51 — STUDIO · SECCIONES AGRUPADAS
   El Studio tiene 33 pestañas. En una columna de 390 a 560 px ocupaban de 5 a 8 filas
   (hasta 345 px de 664 en móvil) y empujaban el panel fuera de la pantalla.

   Qué hace, sin tocar las pestañas:
     · la barra pasa a UNA fila que se desliza en horizontal (las pestañas siguen siendo los
       mismos botones, con el mismo `data-panel` y el mismo manejador; con los efectos de la web
       despiertos, van los primeros y se ven al abrir el Studio; dormidos, el orden no cambia);
     · a su derecha, «Secciones» abre una hoja con todas las pestañas AGRUPADAS (Empezar,
       Efectos para tu web, Tu restaurante, Servicio, Escaparates de la carta, Ajustes) y un buscador;
     · una pestaña nueva que llegue mañana sin grupo sale en «Más»: nunca se pierde;
     · una pestaña oculta (p. ej. «Motion» con la gobernanza apagada) tampoco sale en la hoja;
     · al cambiar de sección, la pestaña activa se desliza a la vista.

   Accesibilidad: la hoja es un diálogo con foco atrapado; Escape cierra y devuelve el foco a
   «Secciones»; Intro en el buscador va a la primera coincidencia; botones de 44 px.
*/
(() => {
  'use strict';
  if(window.RestaurantStudioNavGroups)return;
  const GROUPS=[
    ['start','Empezar',['gallery','library','project']],
    ['effects','Efectos para tu web',['hero-portada','momentos','carta-pop','carta-pantalla','katana','casa-abierta','archivo-etiquetas','motion']],
    ['business','Tu negocio',['accesos','negocio-hoy','negocio-pedidos','negocio-reservas','negocio-llegada','negocio-prevision','negocio-terraza','negocio-mesa','negocio-clientes','negocio-mensajes','negocio-fiestas','negocio-envases','negocio-costes','negocio-compras','negocio-guia','negocio-higiene','negocio-turno','negocio-equipo']],
    ['sales','Comercial',['sales-tools']],
    ['brand','Tu restaurante',['brand','content','media','dishes','producers','visit','class6','seo-geo','publicar-redes','cupones','entrega','acciones','experiencias','noches','video-platos','taller']],
    ['service','Servicio',['reservations','order','beverages','operations','reviews']],
    ['engines','Escaparates de la carta',['synced-catalog','menuWall','composer','cellar','staged-plating','process-story','oven-to-box','oven-journey','doner-journey','uncover','conveyor','turntable','surface-swap','xray','loupe','relight','meter','anatomy','immersive-visit','memories']],
    ['settings','Ajustes',['modules','services']]
  ];
  const OTHER=['other','Más'];
  /* con los efectos despiertos, van delante también en la barra, no al final de cuarenta pestañas */
  const AWAKE=['hero-portada','momentos','carta-pop','carta-pantalla','katana','casa-abierta','archivo-etiquetas'],FIRST=[...GROUPS.find(g=>g[0]==='effects')[2],'gallery','library'];
  const HINTS={'accesos':'Qué puede hacer un cliente en tu web, qué falta y dónde está cada cosa','negocio-hoy':'Lo que ha pasado hoy y esta semana','negocio-pedidos':'Los pedidos, su cobro y tu TPV','negocio-reservas':'El libro, las que llegan de la web y la lista de espera','negocio-mesa':'QR de mesa, avisos, la pantalla del local y los juegos','negocio-clientes':'Tus clientes, sus puntos y sus sellos','negocio-mensajes':'Lo que te escriben, tus reseñas y las respuestas','negocio-fiestas':'El libro de una celebración y el precio de una fiesta','negocio-envases':'Cómo sale tu comida para llevar','negocio-equipo':'Quién entra, con qué permiso, y tu plan','archivo-etiquetas':'Tu bodega en un cajón de fichas: se pasan, se buscan y se piden','casa-abierta':'Tu local desde arriba: se entra sala a sala y se reserva','hero-portada':'La entrada de tu web, con movimiento','momentos':'Escenas con tu carta, tu horario y tu local','carta-pop':'Tu carta se toca y se convierte en plato','carta-pantalla':'Un plato por pantalla, con su vídeo, y se pide ahí mismo','katana':'Portada y carta de corte, para sushi, ramen y fusión','motion':'Cómo se mueven tus platos y cada sección','publicar-redes':'Tus fotos y vídeos con texto, un botón por red y tu calendario','cupones':'Un código que tu cliente escribe al pedir y le baja el precio','entrega':'Dónde repartes, a qué horas y cuánto cobras','video-platos':'De tus fotos, un vídeo para tus redes'};
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const fold=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
  let moved=false,nav=null,wrap=null,trigger=null,count=null,sheet=null,search=null,body=null,observer=null,lastActive='';

  const visible=b=>!!b.dataset.panel&&!b.hidden&&getComputedStyle(b).display!=='none';
  const tabs=()=>nav?[...nav.querySelectorAll('button[data-panel]')].filter(visible):[];
  const active=()=>nav?.querySelector('button[data-panel].active')||null;
  const groupOf=p=>GROUPS.find(([, ,ids])=>ids.includes(p))||OTHER;

  const CSS=`
    #studio .snav{display:flex;align-items:stretch;min-width:0;border-bottom:1px solid var(--studio-line,#d6cfc1);background:#f7f3eb}
    #studio .snav>.studio-nav{flex:1 1 auto;min-width:0;flex-wrap:nowrap!important;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;
      border-bottom:0!important;align-items:center;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent)}
    #studio .snav>.studio-nav>button{scroll-snap-align:start;flex:none}
    #studio .snav-all{flex:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;margin:0;padding:0 14px;border:0;border-radius:0;border-left:1px solid var(--studio-line,#d6cfc1);
      background:transparent;color:#171714;font:600 11px/1 inherit;letter-spacing:.02em;cursor:pointer}
    #studio .snav-all:focus-visible{outline:2px solid #171714;outline-offset:-4px}
    #studio .snav-all[aria-expanded="true"]{background:#171714;color:#fff}
    #studio .snav-ico{display:inline-grid;gap:3px}#studio .snav-ico i{display:block;width:13px;height:1.5px;background:currentColor;border-radius:1px}
    #studio .snav-count{font-size:9px;opacity:.6;font-variant-numeric:tabular-nums}
    #studio .snav-sheet{position:absolute;left:0;right:0;bottom:0;z-index:30;background:var(--studio-bg,#f3efe6);overflow:auto;overscroll-behavior:contain;
      padding:14px 18px 40px;box-shadow:0 -1px 0 var(--studio-line,#d6cfc1)}
    #studio .snav-sheet[hidden]{display:none}
    #studio .snav-search{width:100%;min-height:44px;border:1px solid var(--studio-line,#d6cfc1);border-radius:12px;background:#fff;padding:0 14px;font:inherit;font-size:14px;color:#171714}
    #studio .snav-group{margin:18px 0 0;padding:0;border:0}
    #studio .snav-group h4{margin:0 0 8px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--studio-muted,#767168);font-weight:600}
    #studio .snav-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    #studio .snav-go{min-height:44px;margin:0;text-align:left;padding:0 12px;border:1px solid var(--studio-line,#d6cfc1);border-radius:10px;background:#fbf9f4;color:#171714;font:inherit;font-size:13px;cursor:pointer}
    #studio .snav-hint{display:block;margin-top:3px;font-size:11px;line-height:1.3;opacity:.72}#studio .snav-go:has(.snav-hint){padding-top:9px;padding-bottom:9px}
    #studio .snav-go[aria-current="page"]{background:#171714;color:#fff;border-color:#171714}
    #studio .snav-go:focus-visible{outline:2px solid #171714;outline-offset:2px}
    #studio .snav-none{margin:18px 0 0;font-size:13px;color:var(--studio-muted,#767168)}
    @media (prefers-reduced-motion:no-preference){#studio .snav>.studio-nav{scroll-behavior:smooth}}`;

  function reveal(btn,smooth=true){
    if(!btn||!nav)return;
    const n=nav.getBoundingClientRect(),b=btn.getBoundingClientRect();
    if(b.left>=n.left+4&&b.right<=n.right-30)return;
    const left=nav.scrollLeft+(b.left-n.left)-(n.width-b.width)/2;
    nav.scrollTo({left:Math.max(0,left),behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
  }
  function lead(){
    if(!AWAKE.some(p=>nav.querySelector(`:scope>button[data-panel="${p}"]`)))return;
    const want=FIRST.map(p=>nav.querySelector(`:scope>button[data-panel="${p}"]`)).filter(Boolean);
    if(want.every((b,i)=>nav.children[i]===b))return;
    const held=nav.contains(document.activeElement)?document.activeElement:null;
    nav.prepend(...want);held?.focus({preventScroll:true});/* de golpe: la barra lleva scroll suave y, en un equipo lento se veía el Studio con la primera pestaña fuera de la vista (28/12) */
    if(!moved)nav.scrollTo({left:0,behavior:'instant'});
  }
  function syncCount(){if(count)count.textContent=String(tabs().length)}

  function render(){
    const q=fold(search.value),cur=active()?.dataset.panel||'';
    const buckets=new Map([...GROUPS.map(([k,t])=>[k,{title:t,items:[]}]),[OTHER[0],{title:OTHER[1],items:[]}]]);
    tabs().forEach(b=>{const [k]=groupOf(b.dataset.panel);buckets.get(k).items.push(b)});
    /* cada motor añade su pestaña cuando termina de cargar: el orden de la hoja es siempre el de GROUPS */
    GROUPS.forEach(([k, ,ids])=>buckets.get(k).items.sort((a,b)=>ids.indexOf(a.dataset.panel)-ids.indexOf(b.dataset.panel)));
    /* una pestaña que llega con la hoja abierta la repinta: el foco se queda donde estaba */
    const held=body.contains(document.activeElement)?document.activeElement.dataset.snavGo:'';
    body.replaceChildren();let shown=0;
    buckets.forEach(({title,items},k)=>{
      const hit=items.filter(b=>!q||fold(b.textContent+' '+(HINTS[b.dataset.panel]||'')).includes(q)||fold(title).includes(q));
      if(!hit.length)return;
      const sec=el('section','snav-group');sec.dataset.snavGroup=k;
      const h=el('h4','',title);h.id=`snav-h-${k}`;sec.setAttribute('aria-labelledby',h.id);
      const grid=el('div','snav-grid');
      hit.forEach(b=>{const g=el('button','snav-go',b.textContent.trim());g.type='button';g.dataset.snavGo=b.dataset.panel;
        if(HINTS[b.dataset.panel])g.append(el('span','snav-hint',HINTS[b.dataset.panel]));
        if(b.dataset.panel===cur)g.setAttribute('aria-current','page');g.addEventListener('click',()=>go(b.dataset.panel));grid.append(g);shown++});
      sec.append(h,grid);body.append(sec);
    });
    if(!shown)body.append(el('p','snav-none','Ninguna sección se llama así.'));
    if(held)[...body.querySelectorAll('.snav-go')].find(b=>b.dataset.snavGo===held)?.focus({preventScroll:true});
  }

  function place(){const s=document.getElementById('studio');if(!s||!wrap)return;
    sheet.style.top=`${wrap.getBoundingClientRect().bottom-s.getBoundingClientRect().top}px`}
  function open(){
    if(!sheet||!sheet.hidden)return;
    search.value='';render();place();sheet.hidden=false;trigger.setAttribute('aria-expanded','true');
    requestAnimationFrame(()=>{(matchMedia('(pointer: coarse)').matches?body.querySelector('[aria-current="page"]')||search:search).focus({preventScroll:true})});
  }
  function close(focus=true){
    if(!sheet||sheet.hidden)return;
    sheet.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus({preventScroll:true});
  }
  function go(panel){
    const b=tabs().find(x=>x.dataset.panel===panel);if(!b)return;
    close(false);b.click();requestAnimationFrame(()=>{reveal(b,false);b.focus({preventScroll:true})});
  }

  function onKey(e){
    if(sheet.hidden)return;
    if(e.key==='Tab'){
      const f=[search,...body.querySelectorAll('.snav-go')];const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
    }
  }

  function install(){
    nav=document.querySelector('#studio .studio-nav');
    if(!nav)return false;
    if(nav.parentElement?.classList.contains('snav'))return true;
    const st=el('style');st.id='snav-styles';st.textContent=CSS;document.head.append(st);
    wrap=el('div','snav');nav.parentElement.insertBefore(wrap,nav);wrap.append(nav);
    trigger=el('button','snav-all');trigger.type='button';trigger.dataset.snavAll='1';
    trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','studio-sections');
    const ico=el('span','snav-ico');ico.setAttribute('aria-hidden','true');ico.append(el('i'),el('i'),el('i'));
    count=el('span','snav-count');
    trigger.append(ico,el('span','','Secciones'),count);trigger.title='Todas las secciones del Studio, agrupadas';
    trigger.addEventListener('click',()=>sheet.hidden?open():close());
    wrap.append(trigger);
    sheet=el('div','snav-sheet');sheet.id='studio-sections';sheet.hidden=true;
    sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','Secciones del Studio');
    search=el('input','snav-search');search.type='search';search.placeholder='Buscar sección…';search.setAttribute('aria-label','Buscar sección');search.dataset.snavSearch='1';
    search.addEventListener('input',render);
    search.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=body.querySelector('.snav-go');if(f){e.preventDefault();go(f.dataset.snavGo)}}});
    body=el('div','snav-body');
    sheet.append(search,body);sheet.addEventListener('keydown',onKey);
    document.getElementById('studio').append(sheet);
    addEventListener('resize',()=>{if(!sheet.hidden)place()},{passive:true});
    /* Escape con la hoja abierta cierra SÓLO la hoja: el Studio escucha Escape en la fase de captura de
       `document` (class4-store), así que aquí se escucha antes, en la captura de `window`. */
    addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet&&!sheet.hidden){e.preventDefault();e.stopImmediatePropagation();close()}},true);
    /* pestañas que llegan después (cada motor añade la suya) y cambios de sección */
    observer=new MutationObserver(()=>{
      lead();syncCount();
      const a=active(),p=a?.dataset.panel||'';
      if(p&&p!==lastActive){moved=moved||!!lastActive;lastActive=p;requestAnimationFrame(()=>reveal(a))}
      if(!sheet.hidden)render();
    });
    observer.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});
    /* el Studio se cierra: la hoja también */
    new MutationObserver(()=>{if(!document.body.classList.contains('studio-open'))close(false);else if(moved)requestAnimationFrame(()=>reveal(active(),false))})
      .observe(document.body,{attributes:true,attributeFilter:['class']});
    lead();syncCount();lastActive=active()?.dataset.panel||'';
    document.documentElement.dataset.studioNavGroups='ready';
    return true;
  }

  if(!install()){
    const t=new MutationObserver(()=>{if(install())t.disconnect()});
    t.observe(document.documentElement,{childList:true,subtree:true});
  }
  window.RestaurantStudioNavGroups=Object.freeze({
    open,close,go,groups:()=>GROUPS.map(([k,t,ids])=>({key:k,title:t,panels:[...ids]})),
    state:()=>({installed:!!wrap,open:!!sheet&&!sheet.hidden,count:tabs().length,active:active()?.dataset.panel||'',
      sheet:sheet&&!sheet.hidden?[...body.querySelectorAll('.snav-group')].map(g=>({group:g.dataset.snavGroup,panels:[...g.querySelectorAll('.snav-go')].map(b=>b.dataset.snavGo)})):[]})
  });
})();
