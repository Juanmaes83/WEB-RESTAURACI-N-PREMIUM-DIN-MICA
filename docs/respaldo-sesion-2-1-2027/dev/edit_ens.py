import sys
def sub(path,*pairs):
    s=open(path,encoding='utf-8',newline='').read();crlf='\r\n' in s
    for a,b in pairs:
        if crlf:a,b=a.replace('\n','\r\n'),b.replace('\n','\r\n')
        if s.count(a)!=1:sys.exit(f'{path}: {s.count(a)}: {a[:80]}')
        s=s.replace(a,b)
    open(path,'w',encoding='utf-8',newline='').write(s)
sub('server/encendido.mjs',("'SUMILLER_TEST','TOCADISCOS_TEST'","'SUMILLER_TEST','TIENDA_TEST','TOCADISCOS_TEST'"))
sub('server/commerce-http.mjs',("    if(p.body.action==='configurador-status')","""    /* C4 · la tienda con dirección limpia (?tienda=1) y la firma de cocina en el Studio normal: dormidas */
    if(p.body.action==='tienda-status')return send(res,{status:200,ok:true,enabled:moduleOn('TIENDA_TEST',p.body.restaurantId)});
    if(p.body.action==='cocina-status')return send(res,{status:200,ok:true,enabled:moduleOn('RESTAURANT_KITCHEN_REVIEW_TEST',p.body.restaurantId)});
    if(p.body.action==='configurador-status')"""))
sub('class4-runtime-guard.js',
("  const loadOrder=()=>orderPromise??=(async()=>{\n","""  /* C4 · la tienda tiene dos direcciones. ?tienda=ensayo, la de probar, como siempre. ?tienda=1, la de los clientes: DORMIDA,
     el servidor decide para ESTE local (TIENDA_TEST en ensayo; en Producción, solo la lista). El pedido espera la respuesta
     porque la ficha comprable de Class 32 se decide al cargar. Cualquier duda → la carta de siempre. */
  const tiendaPide=new URLSearchParams(location.search).get('tienda');
  let tiendaPromise=null;
  const tiendaLista=()=>tiendaPromise??=(async()=>{
    if(tiendaPide==='ensayo')return true;
    if(tiendaPide!=='1'||window.top!==window)return false;
    const ask=new URLSearchParams(location.search).get('restaurantSite')||'';
    const id=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ask)?ask:window.RestaurantLocal.id();
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:id,action:'tienda-status'})});
    const d=await r.json().catch(()=>({}));
    if(!(r.ok&&d.ok===true&&d.enabled===true))return false;
    root.dataset.tienda='on';return true;
  })().catch(()=>false);
  const loadOrder=()=>orderPromise??=(async()=>{
    if(tiendaPide==='1')await tiendaLista();
"""),
("  if(new URLSearchParams(location.search).get('tienda')==='ensayo'&&window.top===window)loadStorefront();\n","  if(tiendaPide==='ensayo'&&window.top===window)loadStorefront();\n  else if(tiendaPide==='1')tiendaLista().then(on=>{if(on)loadStorefront()});\n"),
("  const loadMenuDraftStudio=()=>menuDraftPromise??=(async()=>{\n    if(new URLSearchParams(location.search).get('tienda')==='ensayo')return;","  const loadMenuDraftStudio=()=>menuDraftPromise??=(async()=>{\n    if(await tiendaLista())return;"),
("  const loadConfiguratorStudio=()=>configuratorStudioPromise??=(async()=>{\n    if(new URLSearchParams(location.search).get('tienda')==='ensayo')return;","  const loadConfiguratorStudio=()=>configuratorStudioPromise??=(async()=>{\n    if(await tiendaLista())return;"),
)
sub('class32-order-engine.js',("get('tienda')==='ensayo'}catch","get('tienda')==='ensayo'||root.dataset.tienda==='on'}catch"),
("(solo en ?tienda=ensayo)","(solo en la tienda: ?tienda=ensayo, o ?tienda=1 si el servidor la enciende)"))
sub('commerce/storefront.mjs',("if(new URLSearchParams(location.search).get('tienda')==='ensayo'&&","if((new URLSearchParams(location.search).get('tienda')==='ensayo'||D.documentElement.dataset.tienda==='on')&&"))
sub('commerce/catalog-studio.mjs',("'Carta comercial · ensayo'","'Carta comercial'"),("Organiza la tienda de prueba (?tienda=ensayo): ","Organiza tu tienda: "))
sub('commerce/blocks-studio.mjs',("'Portada de la tienda · ensayo'","'Portada de la tienda'"))
sub('commerce/combo-studio.mjs',("'Menú combinado · ensayo'","'Menú combinado'"))
sub('commerce/theme-studio.mjs',("'Tema de la tienda · ensayo'","'Tema de la tienda'"))
sub('commerce/menu-draft-studio.mjs',("'Alta desde la carta · ensayo'","'Alta desde la carta'"),("En ensayo no hay web pública a la que enlazar.","Sin cuenta no hay web a la que enlazar."))
sub('class32-order-studio.js',("    if(new URLSearchParams(location.search).get('cocina')==='ensayo'){\n","""    /* la firma de alérgenos: con ?cocina=ensayo para probar; en el Studio normal, DORMIDA, como M04 (RESTAURANT_KITCHEN_REVIEW_TEST) */
    const cocina=()=>{
      if(panel.querySelector('.kitchen-review'))return;
"""),("      import('./kitchen-review.mjs').then(m=>m.mount(panel));\n    }\n","""      import('./kitchen-review.mjs').then(m=>m.mount(panel));
    };
    if(new URLSearchParams(location.search).get('cocina')==='ensayo')cocina();
    else if(window.RestaurantCloudPreview?.saveKitchen&&location.protocol!=='file:'&&!/^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(location.hostname))
      fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:window.RestaurantLocal.id(),action:'cocina-status'})})
        .then(async r=>{const d=await r.json();if(r.ok&&d.ok===true&&d.enabled===true)cocina()}).catch(()=>{});
"""))
sub('kitchen-review.mjs',("'Ensayo por versión. Solo el propietario. Un cambio de carta exige una nueva revisión.'","'Se guarda para esta versión de la carta. Solo el propietario. Un cambio de carta exige una nueva revisión.'"))
sub('configurador-ensayo.js',("     1 · ?configurador=ensayo en la dirección;","     1 · ?configurador=ensayo en la dirección, o ?configurador=1, la de los clientes (C4: esa pregunta al servidor siempre);"),
("get('configurador') === 'ensayo';","get('configurador') === 'ensayo' || limpia(search);"),
("  const asked =","  const limpia = (search) => new URLSearchParams(search || '').get('configurador') === '1';\n  const asked ="),
("    if (local(host)) return true;","    if (local(host) && !limpia(search)) return true;"),
("module.exports = { asked, local, decide }","module.exports = { asked, local, limpia, decide }"),
("""content:"Página de ensayo. No disponible.";""","""content:"' + (limpia(root.location.search) ? 'Esta página no está disponible.' : 'Página de ensayo. No disponible.') + '";"""))
sub('configurador.html',("<title>Monta tu plato · ensayo</title>","<title>Monta tu plato</title>"))
sub('configurador-page.mjs',("onAdd?'Ensayo · pedido de prueba':","onAdd?(limpia()?marca?.nombre||'Monta tu plato':'Ensayo · pedido de prueba'):"),
("+'&tienda=ensayo')}}","+(limpia()?'&tienda=1':'&tienda=ensayo'))}}"),
("const UUID=","/* C4 · la dirección de los clientes: sin la palabra «ensayo», y vuelve a la tienda por la suya */\nconst limpia=()=>{try{return new URLSearchParams(location.search).get('configurador')==='1'}catch{return false}};\nconst UUID="))
