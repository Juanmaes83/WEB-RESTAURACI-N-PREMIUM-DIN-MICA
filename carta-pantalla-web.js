/* La carta a pantalla completa (29/12/2026) · la une a la web del local. Se guarda en `modules.cartaPantalla`:
   {enabled, tono:'familia'|'marca'|'noche'|'claro', calm, clips:[{dishId, src:{ref,kind}}]}. Los clips son referencias de la Media Library, nunca direcciones.
   Ocupa el sitio de la carta de siempre, que se esconde y no se borra. Añade de verdad: usa el Pedido (Class 32) con sus tamaños, extras y agotados.
   Solo la descarga class4-runtime-guard.js con el servidor encendido. DORMIDA. Ver docs/CARTA-A-PANTALLA-COMPLETA.md */
(function(root){
  'use strict';
  if(root.RestaurantCartaPantallaWeb)return;
  const doc=root.document,html=doc.documentElement,cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={},K='modules.cartaPantalla';
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const files=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>Promise.all([css('carta-pantalla.css'),js('carta-pop.js',()=>root.CartaPop),js('paso-a-paso.js',()=>root.RestaurantPasoAPaso)])).then(()=>js('carta-pantalla.js',()=>root.RestaurantCartaPantalla));
  function ajustes(raw=cfg(K)){const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};return {enabled:s.enabled===true,tono:['familia','marca','noche','claro'].includes(s.tono)?s.tono:'familia',calm:s.calm===true,clips:(Array.isArray(s.clips)?s.clips:[]).filter(c=>c&&typeof c.dishId==='string'&&c.src?.ref)}}
  /* la carta, tal y como está escrita; un plato sin foto se enseña con su nombre en grande */
  const modelo=(project,lang)=>root.CartaPop.model(project,{enabled:true,skin:'gourmet',noPhoto:'text'},lang);
  function clip(s){const m=new Map(s.clips.map(c=>[c.dishId,c.src.ref]));return d=>m.has(d.id)?Promise.resolve(root.RestaurantMedia?.url?.(m.get(d.id))).then(u=>u||''):null}
  /* lo que se puede pedir de un plato, leído del Pedido: precio, tamaños, extras y los que quedan */
  function opciones(d){
    const O=root.RestaurantOrder,M=root.RestaurantOrderModel;if(!O||!M||cfg('modules.order.enabled')!==true)return {pedible:false};
    const c=M.normalize(cfg('modules.order')),x=M.catalog(O.dishes(),c).get(d.id),b=O.batch?.(d.id),formato=n=>M.format(n,c);
    return {pedible:O.orderable(d.id),motivo:x?.reason||'',base:x?.price??0,variantes:x?.variants||[],extras:x?.extras||[],formato,...(b?.limited?{quedan:b.left}:{})};
  }
  /* la web guarda un margen al saltar a una sección (scroll-padding); esta carta llena la pantalla y tiene que caer justo arriba.
     Las barras fijas de la web, arriba y abajo, no pueden tapar ni las familias ni los botones: se les deja su sitio. */
  function sitio(){
    if(!viva)return;const n=viva.node.style,fija=(q,l)=>{const b=doc.querySelector(q),c=b&&root.getComputedStyle(b);return b&&b.offsetHeight&&/fixed|sticky/.test(c.position)?b.offsetHeight+(parseFloat(c[l])||0):0},abajo=fija('.mobile-actions','bottom');
    n.scrollMarginTop=-(parseFloat(root.getComputedStyle(html).scrollPaddingTop)||0)+'px';n.setProperty('--cpt-arriba',fija('.topbar','top')+'px');n.setProperty('--cpt-abajo',abajo+'px');
  }
  root.addEventListener('resize',sitio,{passive:true});
  let viva=null,firma='',cola=Promise.resolve();
  function quita(){viva?.destroy();viva=null;firma='';delete html.dataset.cartaPantalla}
  const pon=()=>cola=cola.then(async()=>{
    const s=ajustes();if(!s.enabled){if(viva)quita();return}
    await files();const vieja=doc.getElementById('signature');if(!vieja)return;
    const project=root.RestaurantStudioConfig?.snapshot?.()||{},lang=root.RestaurantIdiomas.lang(),sello=JSON.stringify([s,lang,project.brand?.accent,project.dishes,project.modules?.cellar,project.modules?.order]);
    if(sello===firma&&viva?.node.isConnected)return;
    const M=modelo(project,lang);if(!M.flat.length)return quita();
    const i=viva?.state().i||0,r=doc.querySelector('.topbar .reserve-open');quita();firma=sello;
    viva=root.RestaurantCartaPantalla.render({modelo:M,tono:s.tono,acento:project.brand?.accent,quieto:s.calm,clip:clip(s),opciones,palabra:cfg('modules.order.labels.add')||'',reserva:r?()=>r.click():null,anadir:(d,o)=>root.RestaurantOrder.add(d.id,o)});
    vieja.before(viva.node);sitio();html.dataset.cartaPantalla='awake';if(i)viva.ir(i,false);viva.abre();root.cartaPantalla=viva;root.ScrollTrigger?.refresh?.();
  }).catch(e=>{console.error('[carta-pantalla]',e);quita()});
  /* los enlaces a la carta de siempre llevan a esta */
  doc.addEventListener('click',e=>{const a=viva&&e.target.closest?.('a[href="#signature"]');if(!a)return;e.preventDefault();e.stopPropagation();viva.node.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},true);
  doc.addEventListener('restaurant:config-applied',pon);for(const e of ['restaurant:order-ready','restaurant:batch-change'])root.addEventListener(e,()=>viva?.refresca());
  js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.onChange(pon));pon();
  root.RestaurantCartaPantallaWeb=Object.freeze({pon,files,ajustes,modelo,clip,opciones,state:()=>viva?.state()||null});
})(window);
