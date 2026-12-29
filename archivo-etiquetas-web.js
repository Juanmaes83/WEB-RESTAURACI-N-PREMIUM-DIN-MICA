/* El archivo de etiquetas (29/12/2026) · lo une a la web del local. Se guarda en `modules.archivoEtiquetas`: {enabled, calm, orden:'tipo'|'zona'|'precio', titulo, tituloEn}.
   Los vinos son los de siempre, `modules.cellar`, ya sin los datos internos (existencias, lotes, código): aquí no hay otra lista. Precio, agotados y «Añadir» son los del Pedido.
   Sin la bodega publicada o con menos de cuatro vinos no sale nada. Solo la descarga class4-runtime-guard.js con el servidor encendido. DORMIDO. Ver docs/ARCHIVO-DE-ETIQUETAS.md */
(function(root){
  'use strict';
  if(root.RestaurantArchivoEtiquetasWeb)return;
  const doc=root.document,html=doc.documentElement,cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={},K='modules.archivoEtiquetas',MIN=4;
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const files=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>Promise.all([css('archivo-etiquetas.css'),js('archivo-etiquetas.js',()=>root.RestaurantArchivoEtiquetas),js('class36-cellar-model.js',()=>root.RestaurantCellarModel)]));
  const texto=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  function ajustes(raw=cfg(K)){const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};return {enabled:s.enabled===true,calm:s.calm===true,orden:['tipo','zona','precio'].includes(s.orden)?s.orden:'tipo',titulo:texto(s.titulo,60),tituloEn:texto(s.tituloEn,60)}}
  const idDe=(id,k)=>root.RestaurantOrderModel?.drinkId?.(id,k)||`bodega:${id}:${k}`;
  /* la tinta que puso el local, si se lee; si no (tonos medios), la que mejor contraste de las dos de la casa */
  const contraste=(M,a,b)=>{const [x,y]=[M.luminance(a),M.luminance(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)},tinta=(M,l)=>contraste(M,l.color,l.ink)>=4.5?l.ink:['#17130f','#fffaf0'].sort((a,b)=>contraste(M,l.color,b)-contraste(M,l.color,a))[0];
  /* de la bodega del local a las fichas; la foto propia de la botella se pide al sacar su ficha, no las trescientas de golpe */
  function vinos(p,lang='es'){
    const M=root.RestaurantCellarModel,en=p?.i18n?.[lang]?.dishes||{},platos=(p?.dishes||[]).map(d=>d&&en[d.id]?.name?{...d,name:en[d.id].name}:d),c=M.normalize(p?.modules?.cellar,platos),T=new Map(c.types.map(x=>[x.id,x.label])),N=new Map(platos.filter(Boolean).map(d=>[d.id,d.name])),off=new Set(Array.isArray(p?.modules?.order?.unavailable)?p.modules.order.unavailable:[]);
    return c.wines.map(w=>{const hay=['copa','botella'].filter(k=>w[k==='copa'?'glass':'bottle']),sin=hay.filter(k=>off.has(idDe(w.id,k))),m=w.image&&!w.image.library?w.image:null;
      return {id:w.id,nombre:w.name,bodega:w.winery,zona:w.do,anada:w.vintage,uva:w.grape,notas:w.notes,copa:w.glass,botella:w.bottle,tipo:w.type,tipoNombre:T.get(w.type)||w.type,color:w.label.color,tinta:tinta(M,w.label),sin,agotado:hay.length>0&&sin.length===hay.length,
        foto:!m?'':m.src||(()=>Promise.resolve(root.RestaurantMedia?.url?.(m.ref))),platos:w.dishes.map(id=>({id,nombre:N.get(id)||''})).filter(x=>x.nombre)}});
  }
  const pedido={puede:(v,k)=>!!root.RestaurantOrder?.orderable?.(idDe(v.id,k)),pon:(v,k,b)=>root.RestaurantOrder?.add?.(idDe(v.id,k),{qty:1,from:b})};
  function estanteria(id){const C=root.RestaurantCellar,s=doc.getElementById('cellar');if(!C||!s)return;C.filter?.('');s.scrollIntoView({behavior:'instant',block:'start'});C.pull(id)}
  let viva=null,firma='',cola=Promise.resolve(),espera=null;const quita=()=>{viva?.destroy();viva=null;firma='';delete html.dataset.archivoEtiquetas};
  const pon=()=>cola=cola.then(async()=>{
    const s=ajustes(),p=root.RestaurantStudioConfig?.snapshot?.()||{};if(!s.enabled||p.modules?.cellar?.enabled!==true){if(viva)quita();return}
    const sitio=doc.getElementById('cellar');if(!sitio&&!viva?.node.isConnected){vigila();return}
    await files();const lang=root.RestaurantIdiomas.lang(),V=vinos(p,lang),sello=JSON.stringify([s,lang,V]);if(V.length<MIN){if(viva)quita();return}
    if(sello===firma&&viva?.node.isConnected)return;const ancla=viva?.node.nextSibling,padre=viva?.node.parentNode;
    const a=viva?.state();quita();firma=sello;
    viva=root.RestaurantArchivoEtiquetas.render({vinos:V,titulo:lang==='en'?s.tituloEn||s.titulo:s.titulo,orden:a?.orden||s.orden,quieto:s.calm,pedido,estanteria,plato:root.RestaurantProductDetail?.open?id=>root.RestaurantProductDetail.open(id):null});
    viva.node.id='archivo-etiquetas';if(sitio)sitio.before(viva.node);else padre.insertBefore(viva.node,ancla);delante();if(a){if(a.q)viva.busca(a.q);viva.ir(a.vino)}html.dataset.archivoEtiquetas='awake';root.archivoEtiquetas=viva;root.ScrollTrigger?.refresh?.();
  }).catch(e=>{console.error('[archivo-etiquetas]',e);quita()});
  /* la estantería se vuelve a montar al cambiar un vino: el archivo sigue siempre justo delante */
  let orden=null;function delante(){orden?.disconnect();const m=()=>{const s=doc.getElementById('cellar');if(s&&viva?.node.isConnected&&viva.node.nextElementSibling!==s)s.before(viva.node)};orden=new root.MutationObserver(m);orden.observe(viva.node.parentNode,{childList:true})}
  /* la bodega llega a su ritmo: cuando aparece, el archivo se pone delante */
  function vigila(){if(espera)return;espera=new root.MutationObserver(()=>{if(doc.getElementById('cellar')){espera.disconnect();espera=null;pon()}});espera.observe(doc.body,{childList:true,subtree:true})}
  doc.addEventListener('restaurant:config-applied',pon);root.addEventListener('restaurant:order-ready',()=>viva?.refresca());js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.onChange(pon));pon();
  root.RestaurantArchivoEtiquetasWeb=Object.freeze({MIN,pon,files,ajustes,vinos,state:()=>viva?.state()||null});
})(window);
