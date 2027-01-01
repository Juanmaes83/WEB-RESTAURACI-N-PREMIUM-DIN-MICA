/* El Studio por zonas (C22 fase 1, 29/12/2026) · seis zonas y Ajustes en vez de 59 pestañas en fila.
   · MUEVE, no reescribe: la barra de siempre (`.studio-nav`) sigue en la página, sin verse, y este menú pulsa sus mismos botones. Cada sección conserva su panel, su código y sus campos.
   · Cualquier botón que ya llevaba a una sección (un aviso, una dirección directa, otra pieza) la sigue abriendo: se escucha la pulsación en la barra.
   · Una pestaña que nadie haya colocado sale en «Sin colocar»: nunca se pierde.
   · «Atrás» vuelve a la sección anterior y cada sección tiene su dirección: #studio/platos.
   · Fase 2 (C23, 29/12): lo que vivía al fondo de «Pedido» y de «Reservas» sale solo, en su pestaña. Se tapa lo demás, no se mueve ni se borra: lo que está a medias sigue ahí.
     «Día a día» y «Clientes», a todo el ancho: tu web queda debajo y vuelve con un botón. Si el contacto no dice lo mismo en sus dos partes, se avisa. De «Vinos» se pasa al móvil con un código.
   No guarda nada del restaurante. DORMIDO con STUDIO_ORDEN_TEST. Datos en studio-orden-datos.js · Ver docs/STUDIO-ORDEN.md */
(function(root){
  'use strict';
  const D=root.RestaurantStudioOrdenDatos,I=root.RestaurantIdiomas;if(!D||!I||root.RestaurantStudioOrden)return;
  const doc=root.document,html=doc.documentElement,t=I.t,{ZONAS,GRUPOS,SECCIONES,ENCARGOS,DENTRO}=D,$=(s,r=doc)=>r.querySelector(s),$$=(s,r=doc)=>[...r.querySelectorAll(s)];
  const el=(q,c,x)=>{const n=doc.createElement(q);if(c)n.className=c;if(x!=null)n.textContent=x;return n},boton=(c,x,f)=>{const b=el('button',c,x);b.type='button';if(f)b.addEventListener('click',f);return b};
  const pliega=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
  I.add(D.EN);I.add({'Zonas del Studio':'Studio areas','Más':'More','Clientes, efectos y ajustes.':'Customers, effects and settings.','Buscar':'Search','Buscar: horario, vino…':'Search: hours, wine…','Buscar en el Studio':'Search the Studio','Escribe lo que quieres hacer':'Type what you want to do','Nada con ese nombre. Prueba con otra palabra.':'Nothing by that name. Try another word.','Cerrar la búsqueda':'Close search','{n} resultados':'{n} results','1 resultado':'1 result',
    'Ver mi web':'See my website','Publicar mi web':'Publish my website','Volver a {x}':'Back to {x}','Más sobre esta sección':'More about this section','Partes de esta sección':'Parts of this section','Encendido':'On','Apagado':'Off','{n} encendidas':'{n} on','Va bien para: {x}':'Good for: {x}','¿Qué quieres hacer?':'What do you want to do?','Sigue donde estabas':'Pick up where you left off','Encendido ahora':'On right now','Se ve en tu web cuando publicas.':'It shows on your website once you publish.','{n} efectos. {m} encendidos.':'{n} effects. {m} on.',
    'Sin colocar':'Not placed yet','Son nuevas y aún no tienen sitio en el menú. Funcionan igual.':'They are new and have no place in the menu yet. They work just the same.','Cargando…':'Loading…','Esta parte tarda más de lo normal. Vuelve a pulsarla o entra en otra.':'This part is taking longer than usual. Tap it again or open another one.','Esta parte no está encendida para tu local.':'This part is not switched on for your restaurant.',
    'Ver mi web al lado':'Show my website alongside','Usar todo el ancho':'Use the full width',
    'Escanea tus botellas con el móvil':'Scan your bottles with your phone','Coges la botella, enfocas su código y queda en esta misma bodega.':'Pick up the bottle, point at its barcode and it lands in this same cellar.','Pasar al móvil':'Move to my phone','Quitar el código':'Hide the code','Enfoca este código con la cámara del móvil.':'Point your phone’s camera at this code.','Entra con la misma cuenta que usas aquí.':'Sign in with the same account you use here.','Escanea la primera botella.':'Scan your first bottle.','Código para abrir tu bodega en el móvil':'Code to open your cellar on your phone','No se ha podido preparar el código. Usa el enlace.':'The code could not be made. Use the link.','Abrir mi bodega':'Open my cellar','Traer mi lista: Excel, CSV o carta':'Bring in my list: Excel, CSV or menu','Se abre en otra pestaña':'Opens in a new tab',
    'Tu contacto no dice lo mismo en las dos partes de esta sección. Tu cliente puede ver las dos.':'Your contact details do not match in the two parts of this section. Your customer may see both.','La dirección':'The address','El teléfono':'The phone number','El horario':'The opening hours','{x}: en «{a}» pone «{b}» y en «{c}» pone «{d}».':'{x}: “{a}” says “{b}” and “{c}” says “{d}”.',
    'Así se ve tu web':'How your website looks','Volver a cargar':'Reload','Móvil pequeño':'Small phone','Móvil':'Phone','Móvil grande':'Large phone','Móvil tumbado':'Phone, sideways','Tableta':'Tablet','Ordenador':'Computer'});
  /* dibujos propios, de un trazo */
  const TRAZOS={inicio:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',dia:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',clientes:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2 .8 3 2.7 3 5.5',carta:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',web:'M3 5h18v14H3zM3 9h18',efectos:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',ajustes:'M4 8h9M17 8h3M4 16h3M11 16h9M15 5.500v5M9 13.500v5',mas:'M5 12h.01M12 12h.01M19 12h.01',buscar:'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.500L21 21',mensaje:'M4 5h16v11H10l-5 4v-4H4z',entrega:'M5 8h14l-1.200 13H6.200zM9 11V7a3 3 0 016 0v4M9 16h6',cupon:'M3 6h18v4a2 2 0 000 4v4H3v-4a2 2 0 000-4zM9 15l6-6M9.500 9.500h.01M14.500 14.500h.01',publicar:'M12 16V4M7 9l5-5 5 5M4 15v5h16v-5',reloj:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l4 2',maletin:'M3 8h18v12H3zM9 8V5h6v3M3 13h18',web2:'M12 5C6 5 3 12 3 12s3 7 9 7 9-7 9-7-3-7-9-7zM12 14.500a2.5 2.5 0 100-5 2.5 2.5 0 000 5z'};
  const dibujo=k=>{const N='http://www.w3.org/2000/svg',s=doc.createElementNS(N,'svg'),p=doc.createElementNS(N,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',TRAZOS[k]||TRAZOS.mas);s.append(p);return s};
  const css=`html[data-studio-orden=listo] #studio :is(.snav,.studio-nav,.snav-sheet),html[data-studio-orden=listo] body.studio-open .cursor,html[data-studio-orden=listo] .studio-titleline>small{display:none!important}
  html[data-studio-orden=listo] #studio{overflow:clip;grid-template:auto auto minmax(0,1fr)/92px minmax(0,1fr);width:min(652px,100vw);left:0;right:auto}html[data-studio-orden=listo] #studio:not(.is-open){transform:translateX(-102%)!important}html[data-studio-orden=listo] #studio[data-sto-ancho]{width:100vw;z-index:220}
  html[data-studio-orden=listo] #studio>:is(.studio-head,.sto-barra){grid-column:1/-1}html[data-studio-orden=listo] #studio>:is(#studio-scroll,.sto-vista){grid-column:2;grid-row:3;height:auto;min-height:0}
  html[data-studio-orden=listo] .studio-head{min-height:64px;padding:10px 18px;border-bottom:0}html[data-studio-orden=listo] .studio-head strong{font-size:24px;line-height:1.15}html[data-studio-orden=listo] #studio #studio-close{width:44px;height:44px;margin:0;flex:none}html[data-studio-orden=listo] #studio .studio-status{font:14px/1.3 system-ui!important;letter-spacing:0!important;text-transform:none;color:#4c463b;text-align:right}html[data-studio-orden=listo] .studio-head{gap:10px}html[data-studio-orden=listo] .studio-titleline{min-width:0}@media(min-width:561px){html[data-studio-orden=listo] .studio-titleline{flex-direction:row!important;align-items:center;flex-wrap:wrap;gap:6px 16px}}html[data-studio-orden=listo] #studio .rs-switch__btn{min-height:44px;padding:0 14px;font:600 15px/1.2 system-ui;border-radius:0;background:#fffdf8}
  html[data-studio-orden=listo] .studio-preview-dock{left:min(652px,100vw);right:0}html[data-studio-orden=listo] #studio-preview-status{display:none}html[data-studio-orden=listo] .studio-preview-head strong{font:600 16px/1.3 system-ui;letter-spacing:0;text-transform:none}html[data-studio-orden=listo] .studio-preview-head-actions :is(select,button){min-height:44px;font:600 15px/1.2 system-ui;letter-spacing:0;text-transform:none}
  #studio .sto [hidden]{display:none!important}#studio .sto{font:16px/1.45 system-ui;color:#171714;letter-spacing:0;text-transform:none}#studio .sto :is(h2,h3,p){margin:0;letter-spacing:0;text-transform:none}#studio .sto h2{font:650 26px/1.2 system-ui}#studio .sto h2:focus{outline:none}#studio .sto h3{font:650 19px/1.25 system-ui}#studio .sto :is(p,small){font:16px/1.45 system-ui;color:#4c463b}
  #studio .sto button{margin:0;padding:0;border:0;border-radius:0;background:none;font:600 16px/1.3 system-ui;letter-spacing:0;text-transform:none;color:#171714;cursor:pointer;text-align:left;min-height:44px}#studio .sto :is(button,input):focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
  #studio .sto svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #studio .sto-barra{display:flex;gap:8px;padding:0 18px 12px;background:#ece6da;border-bottom:1px solid #d6cfc1}#studio .sto-barra button{display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px;border:1px solid #8b8375;background:#fffdf8}#studio .sto-barra .sto-busca{flex:1 1 0;min-width:44px;justify-content:flex-start;font-weight:400;color:#4c463b;overflow:hidden;white-space:nowrap}#studio .sto-barra .sto-publica{text-align:center;line-height:1.15;background:#171714;border-color:#171714;color:#fff}#studio .sto-barra span{overflow:hidden;text-overflow:ellipsis}#studio .sto-barra .sto-lado{display:none}
  #studio .sto-zonas{grid-column:1;grid-row:3;display:flex;flex-direction:column;gap:4px;padding:12px 6px;background:#f7f3eb;border-right:1px solid #d6cfc1;overflow:auto}#studio .sto-zonas button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:60px;width:100%;font:500 14px/1.2 system-ui;text-align:center}#studio .sto-zonas button[aria-current]{background:#171714;color:#fff}#studio .sto-zonas [data-zona=ajustes]{margin-top:auto}#studio .sto-zonas [data-zona=mas]{display:none}#studio .sto-zonas [data-zona=mas] svg{stroke-width:3.6}
  #studio .sto-vista{overflow:auto;overscroll-behavior:contain;padding:22px 20px 60px}#studio[data-sto=seccion] .sto-vista,#studio:not([data-sto=seccion])[data-sto] #studio-scroll{display:none}
  #studio .sto-titulo{margin-bottom:18px}#studio .sto-bloque{margin-top:30px}#studio .sto-bloque>h3{margin-bottom:2px}#studio .sto-bloque>p{margin-bottom:12px}#studio .sto-bloque>h3:last-of-type:not(:has(+p)){margin-bottom:12px}
  #studio .sto-filas{border-bottom:1px solid #d6cfc1}#studio .sto-fila{padding:14px 0;border-top:1px solid #d6cfc1}#studio .sto-ir{display:flex;gap:16px;align-items:center;width:100%}#studio .sto-foto{width:112px;height:84px;flex:none;object-fit:cover;background:#e9e2d3;display:grid;place-items:center}#studio .sto-foto svg{width:34px;height:34px}#studio .sto-ir>span:not(.sto-foto){min-width:0;flex:1}#studio .sto :is(.sto-ir,.sto-carta) b{display:block;font:650 17px/1.3 system-ui}#studio .sto :is(.sto-ir,.sto-carta) small{display:block;font:400 15px/1.4 system-ui;color:#4c463b}
  #studio .sto :is(.sto-ir,.sto-carta):hover b{text-decoration:underline;text-underline-offset:3px}#studio .sto .sto-on{display:inline-flex;align-items:center;gap:7px;font:600 15px/1.4 system-ui;color:#1f5c35}#studio .sto .sto-on::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}#studio .sto .sto-on[data-on="0"]{color:#5b5549}#studio .sto .sto-on[data-on="0"]::before{background:none;box-shadow:inset 0 0 0 1.5px currentColor}
  #studio .sto-partes{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0 128px}#studio .sto-partes button{padding:0 14px;border:1px solid #8b8375;background:#fffdf8;font-size:15px}
  #studio .sto-reja{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}#studio .sto .sto-carta{display:block;width:100%;align-self:start}#studio .sto-carta .sto-foto{width:100%;height:auto;aspect-ratio:3/2;margin-bottom:8px}
  #studio .sto-encargos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#studio .sto-encargos button{padding:10px 14px;min-height:52px;border:1px solid #8b8375;background:#fffdf8}#studio .sto-nota{padding:12px 14px;background:#fbe9d6;color:#5a2a08!important}
  #studio .sto-campo{display:flex;gap:8px;margin-bottom:14px}#studio .sto-campo input{flex:1;min-width:0;min-height:48px;padding:0 14px;border:1px solid #171714;border-radius:0;background:#fff;font:16px/1.3 system-ui;color:#171714}#studio .sto-campo input::-webkit-search-cancel-button{display:none}#studio .sto [role=status]:not(:empty)+.sto-filas{margin-top:12px}#studio .sto-campo button{flex:none;width:48px;display:grid;place-items:center;border:1px solid #8b8375;font-size:24px}
  #studio .sto-cabeza{padding-top:0}#studio .sto-miga{position:sticky;top:0;z-index:12;display:flex;align-items:center;gap:12px;min-height:52px;margin:0 -18px;padding:0 18px;background:#f3efe6;border-bottom:1px solid #d6cfc1}#studio .sto-miga .sto-donde{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-left:12px;border-left:1px solid #8b8375;font:400 16px/1.4 system-ui;color:#4c463b}#studio .sto-miga .sto-on{margin-left:auto;flex:none}#studio .sto-miga button{flex:none}#studio .sto-miga button{padding-right:10px}#studio .sto-quien{display:flex;gap:16px;align-items:center;padding-top:18px}#studio .sto-quien .sto-foto{width:112px;height:84px}
  #studio .sto-hojas{display:flex;flex-wrap:wrap;gap:0 18px;margin-top:14px;border-bottom:1px solid #d6cfc1}#studio .sto-hojas button{border-bottom:3px solid transparent;color:#4c463b;font-size:15px}#studio .sto-hojas button[aria-current]{border-color:#171714;color:#171714}#studio .sto-mas{text-decoration:underline;text-underline-offset:4px;font-size:15px!important}#studio .sto-aviso:not(:empty){margin-top:14px!important}
  html[data-studio-orden=listo] #studio #studio-scroll{padding:0 18px 90px}#studio[data-sto=seccion] #studio-scroll[data-sto-espera]>.studio-panel{display:none!important}#studio[data-sto] .studio-panel>:is(.panel-intro,.mem-panel-intro)>:is(.eyebrow,.mem-panel-head,h3){display:none}#studio[data-sto]:not([data-sto-mas]) .studio-panel>:is(.panel-intro,.mem-panel-intro)>p,#studio[data-sto]:not([data-sto-mas]) .studio-panel>.panel-intro:not(:has(button,a,input,select)){display:none}#studio[data-sto] #restaurant-cloud-actions>.rs-bill{padding-inline:16px}#studio[data-sto] .studio-panel{padding-top:8px;scroll-margin-top:60px}#studio[data-sto] .studio-panel :is(.les,.fs-admin,.kitchen-review){scroll-margin-top:64px}
  #studio [data-sto-fuera]{display:none!important}#studio[data-sto-parte] .studio-panel>:is(.fs-admin,.les,.kitchen-review){margin-top:0;padding-top:12px;border-top:0}
  #studio .sto-choca ul{margin:6px 0 0;padding-left:20px;font:16px/1.45 system-ui}#studio .sto-choca li{overflow-wrap:anywhere}#studio .sto-choca{margin-top:14px;padding:12px 14px;background:#fbe9d6;color:#5a2a08}#studio .sto-choca p{color:inherit}
  #studio .sto-cabeza .sto-aviso .sto-entra,#studio .sto-aviso.sto-nota .sto-entra{display:block;margin-top:10px;min-height:44px;padding:8px 14px;border:1px solid #171714;background:#fffdf8;color:#171714;font:600 15px/1.25 system-ui}#studio .sto-pasa{margin-top:18px;padding:16px;border:1px solid #8b8375;background:#fffdf8}#studio .sto-pasa .sto-acciones{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#studio .sto-pasa :is(button,a){display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border:1px solid #171714;background:#fffdf8;color:#171714;font:600 15px/1.25 system-ui;text-decoration:none}#studio .sto-pasa .sto-primero{background:#171714;color:#fff}#studio .sto-pasa a:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}@media(max-width:700px){#studio .sto-pasa .sto-primero,#studio .sto-pasa .sto-qr{display:none!important}#studio .sto-pasa .sto-primero+a{background:#171714;color:#fff}}#studio .sto-qr{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-top:14px}#studio .sto-qr svg{width:176px;height:176px;fill:#000;stroke:none;background:#fff}#studio .sto-qr ol{flex:1 1 220px;margin:0;padding-left:22px;font:16px/1.5 system-ui}
  @media(min-width:1051px){#studio[data-sto-zona=dia] .sto-barra .sto-lado,#studio[data-sto-zona=clientes] .sto-barra .sto-lado{display:flex}#studio .sto-barra .sto-busca{max-width:560px}#studio[data-sto-ancho] .sto-barra .sto-lado{margin-left:auto}
    #studio[data-sto-ancho] .sto-vista>*,html[data-studio-orden=listo] #studio[data-sto-ancho] #studio-scroll>:not(.sto-miga){max-width:1200px}#studio[data-sto-ancho] .sto-vista{padding:28px 40px 60px}html[data-studio-orden=listo] #studio[data-sto-ancho] #studio-scroll{padding:0 40px 90px}#studio[data-sto-ancho] .sto-miga{margin:0 -40px;padding:0 40px}#studio[data-sto-ancho] .sto-vista>.sto-filas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}
    #studio[data-sto-ancho] .studio-panel[data-negocio] #restaurant-cloud-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start;margin-top:16px}#studio[data-sto-ancho] #restaurant-cloud-actions>:is([data-negocio-de=negocio-fiestas],[data-negocio-de=negocio-clientes]){grid-column:1/-1}#studio[data-sto-ancho] #restaurant-cloud-actions textarea{display:block;width:100%;max-width:720px;min-height:110px}#studio[data-sto-ancho] #restaurant-cloud-actions>*{margin:0;min-width:0}#studio[data-sto-ancho] #restaurant-cloud-actions>[data-negocio-puesto="0"]{grid-column:1/-1}#studio[data-sto-ancho] .rs-kitchen__list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}#studio[data-sto-ancho] :is(.rs-bill__cta,.prs-gran){width:auto;min-width:220px;justify-self:start}}
  @media(max-width:1050px){html[data-studio-orden=listo] #studio{grid-template:auto auto minmax(0,1fr) auto/minmax(0,1fr)}html[data-studio-orden=listo] #studio>:is(#studio-scroll,.sto-vista){grid-column:1}#studio .sto-zonas{grid-row:4;flex-direction:row;gap:2px;padding:4px max(4px,env(safe-area-inset-right)) calc(4px + env(safe-area-inset-bottom)) max(4px,env(safe-area-inset-left));border:0;border-top:1px solid #d6cfc1;overflow:visible}#studio .sto-zonas button{flex:1 1 0;min-width:0;min-height:54px}#studio .sto-zonas [data-zona=mas]{display:flex}#studio .sto-zonas :is([data-zona=clientes],[data-zona=efectos],[data-zona=ajustes]){display:none}}
  @media(max-width:560px){html[data-studio-orden=listo] #studio .studio-status{max-width:92px;font-size:13px!important}html[data-studio-orden=listo] .studio-head{padding:8px 14px}html[data-studio-orden=listo] .studio-head strong{font-size:20px}#studio .sto-barra{padding:0 14px 10px}#studio .sto-barra .sto-busca{padding:0 11px}#studio .sto-vista{padding:18px 14px 40px}html[data-studio-orden=listo] #studio #studio-scroll{padding:0 14px 60px}#studio .sto-miga{margin:0 -14px;padding:0 14px}#studio .sto :is(.sto-ir,.sto-quien) .sto-foto{width:84px;height:64px}#studio .sto-partes{margin-left:0}#studio .sto h2{font-size:23px}#studio .sto-zonas button{font-size:13px}#studio .sto-ir,#studio .sto-quien{gap:12px}}
  @media(max-width:400px){#studio .sto-reja{gap:18px 10px}#studio .sto-barra button{padding:0 10px}#studio .sto-barra .sto-busca span{display:none}#studio .sto-barra .sto-busca{flex:0 0 44px;justify-content:center}#studio .sto-barra :is(.sto-publica,.sto-ver){flex:1 1 0}#studio .sto-barra .sto-ver svg{display:none}}`;

  const POR=new Map(SECCIONES.map(s=>[s.id,s])),ZONA=new Map(ZONAS.map(z=>[z[0],z])),MAS=['clientes','efectos','ajustes'];
  const FOTO='assets/platform/studio-orden/',C=()=>root.RestaurantStudioConfig,CLAVE=()=>'studio-orden-ultima:'+(root.RestaurantLocal?.id?.()||'');
  /* la sección principal de cada pestaña: a la que se va cuando alguien pulsa la pestaña de siempre */
  const DUENA=new Map();for(const s of SECCIONES)if(!s.en&&!DUENA.has(s.panel))DUENA.set(s.panel,s.id);
  let studio,nav,sc,vista,zonas,barra,cabeza,aviso,actual={tipo:'zona',id:'inicio'},antes='inicio',mia=false,activa='',espera=0,turno=0,pendiente=0,deDonde='';const altura=new Map(),piezas=new Map();
  const visible=b=>!!b&&!b.hidden&&root.getComputedStyle(b).display!=='none',pestana=k=>$(`:scope>button[data-panel="${root.CSS.escape(k)}"]`,nav),pestanas=()=>$$('button[data-panel]',nav).filter(visible),viva=()=>$('button[data-panel].active',nav)?.dataset.panel||'';
  const tiendaAbierta=()=>html.dataset.tienda==='on'||new URLSearchParams(root.location.search).get('tienda')==='ensayo';
  const PREGUNTA={traer:'m04-status',montar:'configurador-status',entrada:'entrada-status',alergenos:'cocina-status',pasaMovil:'bodega-movil-status'};
  /* una pieza de dentro solo sale si está encendida; la tienda, solo si está abierta */
  const hay=s=>visible(pestana(s.panel))&&(!s.en||(s.id==='tienda'?tiendaAbierta():tiendaAbierta()||piezas.get(s.id)===true));
  const sueltas=()=>pestanas().filter(b=>!DUENA.has(b.dataset.panel));
  /* con quién va: los vídeos viven en «Publicar en redes» si el local la tiene; si no, por su cuenta, como antes */
  const casa=s=>s.con&&hay(POR.get(s.con))?s.con:s.de||s.id,familia=s=>SECCIONES.filter(x=>casa(x)===casa(s)).filter(hay),titular=s=>t(POR.get(casa(s))?.nombre||s.nombre),acoge=s=>SECCIONES.some(x=>x.con===s.id);
  /* encendido, apagado o nada que decir. Lee la misma configuración que la web */
  function encendida(s){if(!s.on)return null;const v=C()?.get(s.on);if(s.id==='hero')return !!v;if(s.id==='momentos')return Object.values(v&&typeof v==='object'?v:{}).filter(x=>x?.enabled===true).length;return v===true}
  function luz(n,s){const v=encendida(s);n.hidden=v===null;if(v===null)return;n.dataset.on=v?'1':'0';n.textContent=typeof v==='number'&&v?t('{n} encendidas',{n:v}):t(v?'Encendido':'Apagado')}
  const chapa=s=>{const n=el('span','sto-on');n.dataset.luz=s.id;luz(n,s);return n};
  function foto(s){if(s.ico){const d=el('span','sto-foto');d.append(dibujo(s.ico));return d}const i=el('img','sto-foto');i.src=FOTO+(s.foto||s.id)+'.webp';i.alt='';i.loading='lazy';i.decoding='async';i.width=s.g!=null?330:320;i.height=s.g!=null?220:240;return i}

  /* ---------- fase 2: cada parte sola, todo el ancho, el contacto que no cuadra y el paso al móvil ---------- */
  const PARTES=SECCIONES.filter(s=>s.en),vigia=new root.MutationObserver(()=>aisla());let vigilado=null;
  /* de una pestaña que comparten varias, se ve solo la parte abierta. Lo demás se tapa. Una parte que no tiene ficha propia (apagada para el local) se queda donde estaba: nunca se esconde algo sin dejar por dónde llegar */
  function aisla(){
    const s=actual.tipo==='seccion'?ficha(actual.id):null,P=s?PARTES.filter(x=>x.panel===s.panel):[],p=P.length?$(`.studio-panel[data-panel="${root.CSS.escape(s.panel)}"]`,sc):null;studio.toggleAttribute('data-sto-parte',!!s?.en);
    if(p!==vigilado){vigia.disconnect();vigilado=p;if(p)vigia.observe(p,{childList:true})}if(!p)return;
    for(const n of p.children){const f=s.en?!n.matches(s.en):P.some(x=>n.matches(x.en)&&hay(x));if(n.hasAttribute('data-sto-fuera')!==f)n.toggleAttribute('data-sto-fuera',f)}
  }
  /* «Día a día» y «Clientes» se llevan a todo el ancho. Tu web no se quita: queda debajo, quieta, y vuelve con el botón. Se recuerda en este navegador */
  const ANCHAS=['dia','clientes'],LADO='studio-orden-lado';let lado=false;try{lado=root.localStorage.getItem(LADO)==='1'}catch{}
  function ancho(){
    if(actual.tipo!=='buscar')studio.dataset.stoZona=actual.tipo==='seccion'?zonaDe(actual.id):actual.id;const a=ANCHAS.includes(studio.dataset.stoZona)&&!lado;studio.toggleAttribute('data-sto-ancho',a);
    const d=$('#studio-preview-dock');if(d)d.inert=a&&root.matchMedia('(min-width:1051px)').matches;const b=$('.sto-lado',barra);if(b)b.textContent=t(a?'Ver mi web al lado':'Usar todo el ancho');
  }
  function cambiaLado(){lado=!lado;try{root.localStorage.setItem(LADO,lado?'1':'0')}catch{}ancho();root.dispatchEvent(new root.Event('resize'))}
  /* dirección, teléfono y horario se escriben en dos sitios con datos distintos. No se copia uno sobre otro: se dice, y lo arregla quien sabe cuál es el bueno */
  const VIA=/^(c|calle|avda?|avenida|pza|plza|plaza|po|paseo|ctra|carretera|cl|n|no|num|numero|de|del|la|el|los|las|y|s)$/,vias=x=>new Set(pliega(x).split(/[^\p{L}\p{N}]+/u).filter(w=>w&&!VIA.test(w))),dentroDe=(a,b)=>[...a].every(w=>b.has(w)),
    horas=x=>[...new Set([...String(x||'').matchAll(/(\d{1,2})(?:[:.](\d{2}))?/g)].map(m=>+m[1]%24+(+m[2]?':'+m[2]:'')))].sort().join();
  function choques(){
    const g=k=>{const v=C()?.get(k);return typeof v==='string'?v.trim():''},R=[],pon=(x,a,b,mal)=>{if(a&&b&&mal)R.push([x,a,b])},a=[g('visit.address'),g('modules.location.address.street')],v=a.map(vias),f=[g('visit.contact'),g('modules.location.phone')],n=f.map(x=>x.replace(/\D/g,'')),h=[g('visit.service'),g('modules.location.hours')],H=h.map(horas);
    pon('La dirección',...a,!dentroDe(v[1],v[0])&&!dentroDe(v[0],v[1]));pon('El teléfono',...f,n[0].length>8&&n[1].length>8&&!n[0].includes(n[1].slice(-9)));pon('El horario',...h,H[0]&&H[1]&&H[0]!==H[1]);return R;
  }
  function avisaChoque(){
    const c=$('.sto-choca',cabeza);if(!c)return;const L=choques(),k=L.join('|');if(c.dataset.k===k)return;c.dataset.k=k;c.hidden=!L.length;const u=el('ul');for(const [x,b,d] of L)u.append(el('li','',t('{x}: en «{a}» pone «{b}» y en «{c}» pone «{d}».',{x:t(x),a:t(POR.get('contacto').tab||'Contacto y horario'),b,c:t(POR.get('mapa').tab),d})));
    c.replaceChildren(...(L.length?[el('p','',t('Tu contacto no dice lo mismo en las dos partes de esta sección. Tu cliente puede ver las dos.')),u]:[]));
  }
  /* de «Vinos» al móvil: un código con la dirección de su bodega. Se hace aquí mismo, sin servicios de fuera */
  const letrero=()=>root.qrcode?Promise.resolve(root.qrcode):new Promise((si,no)=>{const s=el('script');s.src='./vendor/qrcode-generator.js';s.onload=()=>root.qrcode?si(root.qrcode):no(new Error('qr'));s.onerror=no;doc.head.append(s)});
  function pasaMovil(){
    const id=root.RestaurantLocal?.id?.()||'',u=h=>{const x=new URL('/studio-movil.html',root.location.origin);if(/^[0-9a-f-]{36}$/i.test(id)&&!/^0{8}-/.test(id))x.searchParams.set('local',id);x.hash=h;return x.href};
    /* rel=opener: es nuestra propia página y así entra con la misma sesión, sin volver a pedir la contraseña */
    const c=el('div','sto-pasa'),a=el('div','sto-acciones'),q=el('div','sto-qr'),enlace=(x,h)=>{const n=el('a','',t(x));n.href=u(h);n.target='_blank';n.rel='opener';n.title=t('Se abre en otra pestaña');return n};c.dataset.pasaMovil='';q.hidden=true;q.id='sto-qr';
    const b=boton('sto-primero',t('Pasar al móvil'),async()=>{const abre=q.hidden;q.hidden=!abre;b.setAttribute('aria-expanded',String(abre));b.textContent=t(abre?'Quitar el código':'Pasar al móvil');if(!abre||q.children.length)return;
      const o=el('ol');for(const x of ['Enfoca este código con la cámara del móvil.','Entra con la misma cuenta que usas aquí.','Escanea la primera botella.'])o.append(el('li','',t(x)));q.append(o);
      try{const Q=(await letrero())(0,'M');Q.addData(u('bodega'));Q.make();const N='http://www.w3.org/2000/svg',n=Q.getModuleCount(),s=doc.createElementNS(N,'svg'),p=doc.createElementNS(N,'path');let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(Q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;s.setAttribute('viewBox',`0 0 ${n+8} ${n+8}`);s.setAttribute('role','img');s.setAttribute('aria-label',t('Código para abrir tu bodega en el móvil'));s.setAttribute('shape-rendering','crispEdges');p.setAttribute('d',d);s.append(p);q.prepend(s)}catch{q.prepend(el('p','',t('No se ha podido preparar el código. Usa el enlace.')))}});
    b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',q.id);a.append(b,enlace('Abrir mi bodega','bodega'),enlace('Traer mi lista: Excel, CSV o carta','traer'));c.append(el('h3','',t('Escanea tus botellas con el móvil')),el('p','',t('Coges la botella, enfocas su código y queda en esta misma bodega.')),a,q);return c;
  }

  /* ---------- las vistas ---------- */
  const irA=(id,o)=>()=>va(id,o);
  function titulo(x,p){const d=el('div','sto-titulo'),h=el('h2','',x);h.tabIndex=-1;d.append(h);if(p)d.append(el('p','',p));return d}
  function bloque(x,p,...n){const d=el('div','sto-bloque');d.append(el('h3','',x));if(p)d.append(el('p','',p));d.append(...n);return d}
  function fila(s,{partes=true}={}){
    const f=el('div','sto-fila'),b=boton('sto-ir',null,irA(s.id)),x=el('span');f.dataset.fila=s.id;b.dataset.sto=s.id;x.append(el('b','',t(s.nombre)),el('small','',t(s.frase)));if(s.on)x.append(chapa(s));b.append(foto(s),x);f.append(b);
    const otras=partes?SECCIONES.filter(o=>o.de===s.id||o.con===s.id):[];if(otras.length){const p=el('div','sto-partes');for(const o of otras){const c=boton('',t(o.tab),irA(o.id));c.dataset.sto=o.id;p.append(c)}f.append(p)}return f;
  }
  function carta(s){const b=boton('sto-carta',null,irA(s.id));b.dataset.sto=s.id;b.append(foto(s),el('b','',t(s.nombre)),el('small','',t(s.frase)),el('small','',t('Va bien para: {x}',{x:t(s.va)})));if(s.on)b.append(chapa(s));return b}
  const filas=(...n)=>{const d=el('div','sto-filas');d.append(...n);return d};
  function sinSitio(){const d=bloque(t('Sin colocar'),t('Son nuevas y aún no tienen sitio en el menú. Funcionan igual.'),el('div','sto-encargos'));d.dataset.sinColocar='';return d}
  function pintaZona(id){
    if(id==='mas'){const L=filas();for(const z of MAS){const [,n,p]=ZONA.get(z),f=el('div','sto-fila'),b=boton('sto-ir',null,irA(z)),x=el('span'),d=el('span','sto-foto');d.append(dibujo(z));b.dataset.sto=z;x.append(el('b','',t(n)),el('small','',t(p)));b.append(d,x);f.append(b);L.append(f)}return [titulo(t('Más'),t('Clientes, efectos y ajustes.')),L]}
    const [,nombre,frase]=ZONA.get(id),S=SECCIONES.filter(s=>s.zona===id&&!s.de),out=[titulo(t(nombre),t(frase))];
    if(id==='efectos'){const n=el('p');n.dataset.cuenta='';out.push(n);GRUPOS.forEach(([x,p],g)=>{const r=el('div','sto-reja');r.append(...S.filter(s=>s.g===g).map(carta));out.push(bloque(t(x),t(p),r))});return out}
    if(id==='inicio'){
      const u=ultima();if(u)out.push(bloque(t('Sigue donde estabas'),'',filas(fila(u,{partes:false}))));
      const e=el('div','sto-encargos');for(const [x,k] of ENCARGOS){const b=boton('',t(x),irA(k));b.dataset.sto=k;e.append(b)}out.push(bloque(t('¿Qué quieres hacer?'),'',e));
      const L=filas(...S.map(s=>fila(s)));L.style.marginTop='30px';out.push(L);
      const v=bloque(t('Encendido ahora'),t('Se ve en tu web cuando publicas.'),el('div','sto-encargos'));v.dataset.encendidos='';out.push(v,sinSitio());return out}
    out.push(filas(...S.map(s=>fila(s))));if(id==='ajustes')out.push(sinSitio());return out;
  }
  /* se vuelve a mirar qué hay y qué está encendido SIN repintar: las piezas llegan de una en una y el foco no se pierde */
  function repasa(){
    if(!studio)return;aisla();avisaChoque();{const m=$('[data-pasa-movil]',cabeza);if(m)m.hidden=piezas.get('pasaMovil')!==true}
    for(const b of $$('[data-sto]',vista)){const s=POR.get(b.dataset.sto);if(!s)continue;const o=hay(s),f=b.closest('.sto-fila');if(f&&b.classList.contains('sto-ir')){f.hidden=s.con&&casa(s)===s.con||acoge(s)&&!o||!SECCIONES.some(x=>(x.id===s.id||x.de===s.id)&&hay(x));b.disabled=!o}else b.hidden=!o}
    for(const p of $$('.sto-partes',vista))p.hidden=[...p.children].every(b=>b.hidden);
    for(const r of $$('.sto-reja',vista))r.parentElement.hidden=[...r.children].every(b=>b.hidden);
    for(const n of $$('[data-luz]',studio))luz(n,POR.get(n.dataset.luz));
    const E=SECCIONES.filter(s=>s.zona==='efectos'&&hay(s)),on=E.filter(encendida),c=$('[data-cuenta]',vista);if(c)c.textContent=t('{n} efectos. {m} encendidos.',{n:E.length,m:on.length});
    const caja=(q,L,f)=>{const d=$(q,vista);if(!d)return;const r=$('.sto-encargos',d),k=L.map(f).map(x=>x.join('|')).join();d.hidden=!L.length;if(r.dataset.k===k)return;r.dataset.k=k;r.replaceChildren(...L.map(x=>{const [id,n]=f(x),b=boton('',n,irA(id));b.dataset.stoIr=id;return b}))};
    caja('[data-encendidos]',on,s=>[s.id,t(s.nombre)]);caja('[data-sin-colocar]',sueltas(),b=>['?'+b.dataset.panel,b.textContent.trim()]);
  }
  function marcaZona(){ancho();const z=actual.tipo==='seccion'?zonaDe(actual.id):actual.tipo==='zona'?actual.id:'';for(const b of $$('button',zonas)){const k=b.dataset.zona,si=k===z||k==='mas'&&MAS.includes(z);if(si)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}}
  const suelta=id=>id.startsWith('?')?{id,panel:id.slice(1),zona:'ajustes',nombre:pestana(id.slice(1))?.textContent.trim()||id.slice(1),frase:'',ico:'mas'}:null,ficha=id=>POR.get(id)||suelta(id),zonaDe=id=>ficha(id)?.zona||'inicio';

  /* ---------- la cabecera de una sección ---------- */
  function pintaCabeza(s){
    const z=ZONA.get(s.zona),miga=el('div','sto sto-miga'),v=boton('',null,()=>va(s.zona,{vuelve:s.id}));v.dataset.volver='';v.append('‹ '+t(z[1]));v.setAttribute('aria-label',t('Volver a {x}',{x:t(z[1])}));miga.append(v,Object.assign(el('span','sto-donde',t(s.tab||s.nombre)),{ariaHidden:'true'}));if(s.on)miga.append(chapa(s));
    const q=el('div','sto-quien'),x=el('div'),h=el('h2','',titular(s));h.tabIndex=-1;x.append(h);if(s.frase)x.append(el('p','',t(s.frase)));q.append(foto(s),x);aviso=el('p','sto-aviso');aviso.setAttribute('role','status');const n=[q];
    const F=familia(s);if(F.length>1){const g=el('div','sto-hojas');g.setAttribute('role','group');g.setAttribute('aria-label',t('Partes de esta sección'));for(const o of F){const b=boton('',t(o.tab||o.nombre),irA(o.id));b.dataset.sto=o.id;if(o.id===s.id)b.setAttribute('aria-current','page');g.append(b)}n.push(g)}
    delete studio.dataset.stoMas;const m=boton('sto-mas',t('Más sobre esta sección'),()=>{const a=studio.toggleAttribute('data-sto-mas');m.setAttribute('aria-expanded',String(a))});m.setAttribute('aria-expanded','false');m.hidden=true;n.push(m,aviso);
    if(casa(s)==='contacto'){const c=el('div','sto-choca');c.setAttribute('role','status');c.hidden=true;n.push(c)}if(s.id==='vinos'){const c=pasaMovil();c.hidden=piezas.get('pasaMovil')!==true;n.push(c)}
    cabeza.replaceChildren(...n);/* la miga va fuera de la cabecera para que se quede arriba al bajar */const vieja=$(':scope>.sto-miga',sc);if(vieja)vieja.replaceWith(miga);else cabeza.before(miga);avisaChoque();
  }
  const panelVivo=()=>$$('#studio .studio-panel').find(p=>!p.hidden);
  function llego(s,yo){
    clearTimeout(espera);aisla();delete sc.dataset.stoEspera;aviso.textContent='';aviso.classList.remove('sto-nota');const p=panelVivo(),i=p&&$(':scope>:is(.panel-intro,.mem-panel-intro):not([hidden]):not(.acst-intro)',p),m=$('.sto-mas',cabeza);if(m)m.hidden=!!s.en||!(i&&$$(':scope>p:not(.eyebrow)',i).some(x=>x.textContent.trim()));
    if(!s.en)return;
    /* la firma de alérgenos se guarda en la cuenta del local: sin entrar no hay nada que enseñar, y se dice */
    if(s.id==='alergenos'&&!root.RestaurantCloudPreview?.saveKitchen&&!(p&&$(s.en,p))){aviso.classList.add('sto-nota');aviso.replaceChildren(el('span','',t('Esta parte trabaja con los datos de tu local. Entra con tu cuenta y la verás aquí.')),boton('sto-entra',t('Entrar con mi cuenta'),()=>root.location.assign('/?cloud=1')));return}
    const t0=Date.now();(function mira(){if(yo!==turno)return;const n=p&&$(s.en,p);if(n){/* abrir lo que ya está abierto hace que la ficha de alérgenos se vuelva a cargar y borre lo que está a medias */if(n.tagName==='DETAILS'&&!n.open)n.open=true;return}if(Date.now()-t0>6000){aviso.classList.add('sto-nota');aviso.textContent=t('Esta parte no está encendida para tu local.');return}setTimeout(mira,120)})();
  }

  /* ---------- ir a un sitio ---------- */
  const direccion=id=>root.location.pathname+root.location.search+'#studio/'+encodeURIComponent(id);
  /* Safari corta a los 100 cambios en 30 segundos: sin sitio en el historial se sigue igual */
  function apunta(id,nueva){try{const e={...(root.history.state||{}),studioOrden:id};if(nueva&&deLaBarra()!==id)root.history.pushState(e,'',direccion(id));else root.history.replaceState(e,'',direccion(id))}catch{}}
  const deLaBarra=()=>{const m=/^#studio\/(.+)$/.exec(root.location.hash);try{return m?decodeURIComponent(m[1]):null}catch{return null}};
  function ultima(){try{const s=POR.get(root.localStorage.getItem(CLAVE())||'');return s&&s.zona!=='inicio'?s:null}catch{return null}}
  function enfoca(q,caja){const n=$(q,caja);if(n&&studio.contains(n)&&doc.body.classList.contains('studio-open'))n.focus({preventScroll:true})}
  function guardaAltura(){if(actual.tipo==='zona')altura.set(actual.id,vista.scrollTop)}
  function va(id,{apunte=true,foco=true,vuelve='',pulsada=false}={}){
    const s=ficha(id);if(!s&&!ZONA.has(id)&&id!=='mas')id='inicio';if(actual.tipo!=='buscar')antes=actual.id;guardaAltura();const yo=++turno;clearTimeout(espera);
    if(!s){actual={tipo:'zona',id};studio.dataset.sto='zona';vista.replaceChildren(...pintaZona(id));repasa();marcaZona();vista.scrollTop=vuelve?altura.get(id)||0:0;if(foco)enfoca(vuelve&&$(`[data-sto="${vuelve}"]`,vista)?`[data-sto="${vuelve}"]`:'h2',vista);if(apunte)apunta(id,true);aisla();return}
    actual={tipo:'seccion',id:s.id};studio.dataset.sto='seccion';pintaCabeza(s);marcaZona();if(!pulsada||!s.en)sc.scrollTop=0;if(apunte)apunta(s.id,true);if(foco)enfoca('h2',cabeza);if(!s.id.startsWith('?'))try{root.localStorage.setItem(CLAVE(),s.id)}catch{}
    if(!pulsada&&viva()!==s.panel){const b=pestana(s.panel);if(!b){tarda(s,yo);llega(s,yo);return}mia=true;try{b.click()}finally{mia=false}}
    activa=viva();if(activa===s.panel){sc.scrollTop=0;llego(s,yo)}else tarda(s,yo);
  }
  /* la galería y la biblioteca se bajan al pulsarlas: hasta que llegan no se enseña la sección de antes */
  function tarda(s,yo){sc.dataset.stoEspera='';aviso.textContent=t('Cargando…');espera=setTimeout(()=>{if(yo===turno&&viva()!==s.panel){aviso.classList.add('sto-nota');aviso.textContent=t('Esta parte tarda más de lo normal. Vuelve a pulsarla o entra en otra.')}},12000)}
  /* se entra por una dirección y la pestaña aún no ha llegado */
  function llega(s,yo){const t0=Date.now();(function mira(){if(yo!==turno)return;if(pestana(s.panel)){va(s.id,{apunte:false,foco:false});return}if(Date.now()-t0<15000)setTimeout(mira,150)})()}

  /* ---------- buscar ---------- */
  const VACIAS=new Set('a al de del el en la las lo los mi mis para por que se su tu tus un una y the my to of'.split(' ')),
  /* «cambiar precios» encuentra «cambia» y «precio»: se compara la raíz */palabras=q=>pliega(q).split(/[^\p{L}\p{N}]+/u).filter(w=>w&&!VACIAS.has(w)).map(w=>w.length>4?w.replace(/(ar|er|ir|es|s)$/,''):w);
  function busca(q){
    const W=palabras(q);if(!W.length)return [];const R=[];
    for(const s of SECCIONES){if(!hay(s))continue;const n=pliega([s.nombre,s.tab,t(s.nombre),s.tab&&t(s.tab)].join(' ')),x=pliega([s.frase,t(s.frase),s.antes,s.busca,s.va&&t(s.va),t(ZONA.get(s.zona)[1]),...(s.g!=null?['efecto módulo escaparate motor',GRUPOS[s.g][0],t(GRUPOS[s.g][0])]:[]),...ENCARGOS.filter(e=>e[1]===s.id).flatMap(e=>[e[0],t(e[0])])].join(' ')),d=DENTRO.filter(([k])=>k===s.id).map(k=>k[1]),dentro=d.find(k=>W.every(w=>pliega(k+' '+t(k)).includes(w)));
      let p=0;if(W.every(w=>(n+' '+x+' '+pliega(d.map(k=>k+' '+t(k)).join(' '))).includes(w)))p=1+W.filter(w=>n.includes(w)).length*3+W.filter(w=>(' '+n+' '+x).includes(' '+w)).length+(pliega(s.antes)===W.join(' ')?3:0);if(p)R.push([p,s,dentro])}
    for(const b of sueltas())if(W.every(w=>pliega(b.textContent).includes(w)))R.push([1,suelta('?'+b.dataset.panel)]);
    return R.sort((a,b)=>b[0]-a[0]);
  }
  function abreBusca(){
    if(actual.tipo==='buscar'){$('input',vista)?.focus();return}guardaAltura();deDonde=actual.id;actual={tipo:'buscar',id:''};turno++;studio.dataset.sto='buscar';marcaZona();
    const c=el('div','sto-campo'),i=el('input'),x=boton('','×',cierraBusca),h=el('h2','',t('Buscar en el Studio')),n=el('p'),R=el('div','sto-filas');h.style.marginBottom='12px';i.type='search';i.placeholder=t('Escribe lo que quieres hacer');i.setAttribute('aria-label',t('Buscar en el Studio'));i.autocomplete='off';x.setAttribute('aria-label',t('Cerrar la búsqueda'));n.setAttribute('role','status');
    const pinta=()=>{const L=busca(i.value),W=palabras(i.value);n.textContent=!W.length?'':!L.length?t('Nada con ese nombre. Prueba con otra palabra.'):L.length===1?t('1 resultado'):t('{n} resultados',{n:L.length});R.hidden=!L.length;R.replaceChildren(...L.map(([,s,d])=>{const f=el('div','sto-fila'),b=boton('sto-ir',null,irA(s.id)),y=el('span');b.dataset.sto=s.id;y.append(el('b','',titular(s)+(s.tab&&t(s.tab)!==titular(s)?' · '+t(s.tab):'')),el('small','',t(ZONA.get(s.zona)[1])+(d?' · '+t(d):'')),el('small','',t(s.frase)));b.append(foto(s),y);f.append(b);return f}))};
    i.addEventListener('input',pinta);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('.sto-ir',R)?.click()}});c.append(i,x);vista.replaceChildren(h,c,n,R);pinta();vista.scrollTop=0;i.focus();
  }
  function cierraBusca(){if(actual.tipo!=='buscar')return;const k=deDonde||'inicio';va(k,{apunte:false,foco:false});enfoca('.sto-busca',barra)}

  /* ---------- montaje ---------- */
  function marco(){
    barra.replaceChildren();const b=boton('sto-busca',null,abreBusca),w=boton('sto-ver',null,()=>root.RestaurantStudioShell?.close?.()),p=boton('sto-publica',t('Publicar mi web'),irA('publicar'));b.setAttribute('aria-label',t('Buscar en el Studio'));b.append(dibujo('buscar'),el('span','',t('Buscar: horario, vino…')));w.append(dibujo('web2'),el('span','',t('Ver mi web')));barra.append(b,boton('sto-lado','',cambiaLado),w,p);
    aparatos();zonas.setAttribute('aria-label',t('Zonas del Studio'));zonas.replaceChildren(...[...ZONAS.map(z=>[z[0],z[1]]),['mas','Más']].map(([k,n])=>{const x=boton('',null,irA(k));x.dataset.zona=k;x.append(dibujo(k),el('span','',t(n)));return x}));marcaZona();
  }
  /* la vista de al lado, sin palabras de programador. El mismo desplegable y el mismo botón */
  const APARATOS={'mobile-s':'Móvil pequeño','mobile-m':'Móvil','mobile-l':'Móvil grande',landscape:'Móvil tumbado',tablet:'Tableta',desktop:'Ordenador'};
  function aparatos(){const d=$('#studio-preview-dock');if(!d)return;const h=$('.studio-preview-head strong',d),r=$('#studio-preview-reload',d);if(h)h.textContent=t('Así se ve tu web');if(r)r.textContent=t('Volver a cargar');for(const o of $$('#studio-preview-viewport option',d))if(APARATOS[o.value])o.textContent=t(APARATOS[o.value])}
  function pregunta(){
    const id=root.RestaurantLocal?.id?.();for(const [k,action] of Object.entries(PREGUNTA))root.fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:id,action})}).then(r=>r.json()).then(d=>{piezas.set(k,d?.ok===true&&d.enabled===true);repasa()}).catch(()=>{});
  }
  function instala(){
    studio=$('#studio');nav=$('#studio .studio-nav');sc=$('#studio-scroll');if(!studio||!nav||!sc)return false;
    doc.head.append(Object.assign(el('style'),{id:'studio-orden-css',textContent:css}));
    barra=el('div','sto sto-barra');zonas=el('nav','sto sto-zonas');vista=el('div','sto sto-vista');cabeza=el('div','sto sto-cabeza');$('.studio-head',studio).after(barra);sc.before(zonas);sc.after(vista);sc.prepend(cabeza);
    marco();html.dataset.studioOrden='listo';
    /* quien pulse una pestaña de siempre, desde donde sea, llega a su sección */
    nav.addEventListener('click',e=>{const b=e.target.closest?.('button[data-panel]');if(!b||mia)return;const k=b.dataset.panel,id=DUENA.get(k)||'?'+k;root.queueMicrotask(()=>{if(actual.tipo==='seccion'&&ficha(actual.id)?.panel===k){if(viva()===k)llego(ficha(actual.id),turno);return}va(id,{pulsada:true,foco:false})})},true);
    new root.MutationObserver(()=>{
      const k=viva();if(k&&k!==activa){activa=k;const s=actual.tipo==='seccion'&&ficha(actual.id);if(s&&s.panel===k){if('stoEspera' in sc.dataset){sc.scrollTop=0;llego(s,turno)}}else if(!mia&&(actual.tipo!=='seccion'||!('stoEspera' in sc.dataset)))va(DUENA.get(k)||'?'+k,{pulsada:true,foco:false})}
      cancelAnimationFrame(pendiente);pendiente=requestAnimationFrame(repasa);
    }).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});
    let r=0;const luego=()=>{clearTimeout(r);r=setTimeout(repasa,160)};for(const e of ['input','change','click'])sc.addEventListener(e,luego);doc.addEventListener('restaurant:config-applied',luego);
    I.onChange(()=>{marco();if(actual.tipo==='seccion')pintaCabeza(ficha(actual.id)),llego(ficha(actual.id),turno);else if(actual.tipo==='zona'){vista.replaceChildren(...pintaZona(actual.id));repasa()}else{const q=$('input',vista)?.value||'';actual={tipo:'zona',id:deDonde};abreBusca();const i=$('input',vista);i.value=q;i.dispatchEvent(new root.Event('input'))}});
    /* Escape en la búsqueda cierra la búsqueda, no el Studio: el Studio lo escucha en la captura de `document`; aquí, antes */
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&actual.tipo==='buscar'&&doc.body.classList.contains('studio-open')){e.preventDefault();e.stopImmediatePropagation();cierraBusca()}},true);
    root.addEventListener('popstate',()=>{const id=deLaBarra(),abierto=doc.body.classList.contains('studio-open');if(id===null){if(abierto)root.RestaurantStudioShell?.close?.();return}if(!abierto)root.RestaurantStudioShell?.open?.();if(actual.tipo==='buscar'||actual.id!==id){const v=actual.id;va(id,{apunte:false,vuelve:ficha(v)?v:''})}});
    let abierto=doc.body.classList.contains('studio-open');
    new root.MutationObserver(()=>{const a=doc.body.classList.contains('studio-open');if(a===abierto)return;abierto=a;if(a){if(deLaBarra()===null)apunta(actual.id||'inicio',true);repasa()}else{if(actual.tipo==='buscar')va(deDonde,{apunte:false,foco:false});if(deLaBarra()!==null)try{root.history.replaceState(root.history.state,'',root.location.pathname+root.location.search)}catch{}}}).observe(doc.body,{attributes:true,attributeFilter:['class']});
    /* por dónde se empieza: la dirección; si otra pieza ya ha abierto una sección, esa; si no, Inicio */
    activa=viva();const pide=deLaBarra(),otra=activa&&activa!=='brand'?DUENA.get(activa)||'?'+activa:'';va(pide||otra||'inicio',{foco:false,apunte:abierto});
    pregunta();root.dispatchEvent(new root.Event('resize'));return true;
  }
  root.RestaurantStudioOrden=Object.freeze({va,busca:q=>busca(q).map(([,s])=>s.id),nombre:donde=>{const [panel,parte]=donde.split(':'),s=POR.get(parte)||POR.get(DUENA.get(panel));return s?titular(s)+(s.tab&&casa(s)!==s.id?' · '+t(s.tab):''):''},
    state:()=>({tipo:actual.tipo,id:actual.id,sinColocar:sueltas().map(b=>b.dataset.panel),hay:SECCIONES.filter(hay).map(s=>s.id),encendidas:SECCIONES.filter(s=>encendida(s)).map(s=>s.id)})});
  if(!instala()){const mo=new root.MutationObserver(()=>{if(instala())mo.disconnect()});mo.observe(html,{childList:true,subtree:true})}
})(window);
