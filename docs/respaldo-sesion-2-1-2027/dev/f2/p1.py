exec(open('../dev/aud/parche20.py').read().split('# interruptor')[0])
F='studio-orden.js'
sub(F,
("   · «Atrás» vuelve a la sección anterior y cada sección tiene su dirección: #studio/platos.\n",
"""   · «Atrás» vuelve a la sección anterior y cada sección tiene su dirección: #studio/platos.
   · Fase 2 (C23, 29/12): lo que vivía al fondo de «Pedido» y de «Reservas» sale solo, en su pestaña. Se tapa lo demás, no se mueve ni se borra: lo que está a medias sigue ahí.
     «Día a día» y «Clientes», a todo el ancho: tu web queda debajo y vuelve con un botón. Si el contacto no dice lo mismo en sus dos partes, se avisa. De «Vinos» se pasa al móvil con un código.
"""),
("'Así se ve tu web':'How your website looks',",
"""'Ver mi web al lado':'Show my website alongside','Usar todo el ancho':'Use the full width',
    'Escanea tus botellas con el móvil':'Scan your bottles with your phone','Coges la botella, enfocas su código y queda en esta misma bodega.':'Pick up the bottle, point at its barcode and it lands in this same cellar.','Pasar al móvil':'Move to my phone','Quitar el código':'Hide the code','Enfoca este código con la cámara del móvil.':'Point your phone’s camera at this code.','Entra con la misma cuenta que usas aquí.':'Sign in with the same account you use here.','Escanea la primera botella.':'Scan your first bottle.','Código para abrir tu bodega en el móvil':'Code to open your cellar on your phone','No se ha podido preparar el código. Usa el enlace.':'The code could not be made. Use the link.','Abrir mi bodega':'Open my cellar','Traer mi lista: Excel, CSV o carta':'Bring in my list: Excel, CSV or menu','Se abre en otra pestaña':'Opens in a new tab',
    'Tu contacto no dice lo mismo en las dos partes de esta sección. Tu cliente puede ver las dos.':'Your contact details do not match in the two parts of this section. Your customer may see both.','La dirección':'The address','El teléfono':'The phone number','El horario':'The opening hours','{x}: en «{a}» pone «{b}» y en «{c}» pone «{d}».':'{x}: “{a}” says “{b}” and “{c}” says “{d}”.',
    'Así se ve tu web':'How your website looks',"""),
# geometría: el Studio a la izquierda, tu web a la derecha: al ensanchar, el menú no se mueve de sitio
("width:min(652px,100vw)}\n","width:min(652px,100vw);left:0;right:auto}html[data-studio-orden=listo] #studio:not(.is-open){transform:translateX(-102%)!important}html[data-studio-orden=listo] #studio[data-sto-ancho]{width:100vw;z-index:220}\n"),
("@media(min-width:1051px){html[data-studio-orden=listo] .studio-preview-dock{right:652px}}","html[data-studio-orden=listo] .studio-preview-dock{left:min(652px,100vw);right:0}"),
("#studio .sto-barra span{overflow:hidden;text-overflow:ellipsis}","#studio .sto-barra span{overflow:hidden;text-overflow:ellipsis}#studio .sto-barra .sto-lado{display:none}"),
("  @media(max-width:1050px){html[data-studio-orden=listo] #studio{grid-template",
"""  #studio [data-sto-fuera]{display:none!important}#studio[data-sto-parte] .studio-panel>:is(.fs-admin,.les,.kitchen-review){margin-top:0;padding-top:12px;border-top:0}
  #studio .sto-choca ul{margin:6px 0 0;padding-left:20px;font:16px/1.45 system-ui}#studio .sto-choca li{overflow-wrap:anywhere}#studio .sto-choca{margin-top:14px;padding:12px 14px;background:#fbe9d6;color:#5a2a08}#studio .sto-choca p{color:inherit}
  #studio .sto-pasa{margin-top:18px;padding:16px;border:1px solid #8b8375;background:#fffdf8}#studio .sto-pasa .sto-acciones{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#studio .sto-pasa :is(button,a){display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border:1px solid #171714;background:#fffdf8;color:#171714;font:600 15px/1.25 system-ui;text-decoration:none}#studio .sto-pasa .sto-primero{background:#171714;color:#fff}#studio .sto-pasa a:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}#studio .sto-qr{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-top:14px}#studio .sto-qr svg{width:176px;height:176px;fill:#000;stroke:none;background:#fff}#studio .sto-qr ol{flex:1 1 220px;margin:0;padding-left:22px;font:16px/1.5 system-ui}
  @media(min-width:1051px){#studio[data-sto-zona=dia] .sto-barra .sto-lado,#studio[data-sto-zona=clientes] .sto-barra .sto-lado{display:flex}#studio .sto-barra .sto-busca{max-width:560px}#studio[data-sto-ancho] .sto-barra .sto-lado{margin-left:auto}
    #studio[data-sto-ancho] .sto-vista>*,html[data-studio-orden=listo] #studio[data-sto-ancho] #studio-scroll>:not(.sto-miga){max-width:1200px}#studio[data-sto-ancho] .sto-vista{padding:28px 40px 60px}html[data-studio-orden=listo] #studio[data-sto-ancho] #studio-scroll{padding:0 40px 90px}#studio[data-sto-ancho] .sto-miga{margin:0 -40px;padding:0 40px}#studio[data-sto-ancho] .sto-vista>.sto-filas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}}
  @media(max-width:1050px){html[data-studio-orden=listo] #studio{grid-template"""),
# estado
("const PREGUNTA={traer:'m04-status',montar:'configurador-status',entrada:'entrada-status',alergenos:'cocina-status'};",
 "const PREGUNTA={traer:'m04-status',montar:'configurador-status',entrada:'entrada-status',alergenos:'cocina-status',pasaMovil:'bodega-movil-status'};"),
("  /* ---------- las vistas ---------- */\n",
"""  /* ---------- fase 2: cada parte sola, todo el ancho, el contacto que no cuadra y el paso al móvil ---------- */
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
  const VIA=/^(c|calle|avda?|avenida|pza|plza|plaza|po|paseo|ctra|carretera|cl|n|no|num|numero|de|del|la|el|los|las|y|s)$/,vias=x=>new Set(pliega(x).split(/[^\\p{L}\\p{N}]+/u).filter(w=>w&&!VIA.test(w))),dentroDe=(a,b)=>[...a].every(w=>b.has(w)),
    horas=x=>[...new Set([...String(x||'').matchAll(/(\\d{1,2})(?:[:.](\\d{2}))?/g)].map(m=>+m[1]%24+(+m[2]?':'+m[2]:'')))].sort().join();
  function choques(){
    const g=k=>{const v=C()?.get(k);return typeof v==='string'?v.trim():''},R=[],pon=(x,a,b,mal)=>{if(a&&b&&mal)R.push([x,a,b])},a=[g('visit.address'),g('modules.location.address.street')],v=a.map(vias),f=[g('visit.contact'),g('modules.location.phone')],n=f.map(x=>x.replace(/\\D/g,'')),h=[g('visit.service'),g('modules.location.hours')],H=h.map(horas);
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
"""),
("    if(!studio)return;\n    for(const b of $$('[data-sto]',vista))","    if(!studio)return;aisla();avisaChoque();{const m=$('[data-pasa-movil]',cabeza);if(m)m.hidden=piezas.get('pasaMovil')!==true}\n    for(const b of $$('[data-sto]',vista))"),
("  function marcaZona(){const z=","  function marcaZona(){ancho();const z="),
("m.hidden=true;n.push(m,aviso);","m.hidden=true;n.push(m,aviso);\n    if(casa(s)==='contacto'){const c=el('div','sto-choca');c.setAttribute('role','status');c.hidden=true;n.push(c)}if(s.id==='vinos'){const c=pasaMovil();c.hidden=piezas.get('pasaMovil')!==true;n.push(c)}"),
("else cabeza.before(miga);\n","else cabeza.before(miga);avisaChoque();\n"),
("    clearTimeout(espera);delete sc.dataset.stoEspera;","    clearTimeout(espera);aisla();delete sc.dataset.stoEspera;"),
("if(m)m.hidden=!(i&&","if(m)m.hidden=!!s.en||!(i&&"),
("if(n.tagName==='DETAILS')n.open=true;n.scrollIntoView({block:'start'});return}","if(n.tagName==='DETAILS')n.open=true;return}"),
("if(apunte)apunta(id,true);return}\n","if(apunte)apunta(id,true);aisla();return}\n"),
("w.append(dibujo('web2'),el('span','',t('Ver mi web')));barra.append(b,w,p);","w.append(dibujo('web2'),el('span','',t('Ver mi web')));barra.append(b,boton('sto-lado','',cambiaLado),w,p);"),
("nombre:panel=>{const s=POR.get(DUENA.get(panel));","nombre:donde=>{const [panel,parte]=donde.split(':'),s=POR.get(parte)||POR.get(DUENA.get(panel));"),
)
