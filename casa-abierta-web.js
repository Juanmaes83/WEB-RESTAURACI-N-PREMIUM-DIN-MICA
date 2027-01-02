/* La casa abierta (29/12/2026) · la une a la web del local. Se guarda en `modules.casaAbierta`:
   {enabled, calm, foto:{ref}, noche:{ref}, salas:[{id,nombre,nombreEn,texto,textoEn,aforo,x,y,foto:{ref|src},noche:{ref},escena,zona,reservar,grupos}]}
   · escena: la zona de la visita (Class 43) de la que sale la foto y a la que se puede pasar · zona: la del plano de Reservas (Class 41).
   Sin la foto del local desde arriba, o sin ninguna sala con foto, no sale nada: el local de ejemplo no se enseña nunca en una web de verdad.
   Solo la descarga class4-runtime-guard.js con el servidor encendido. DORMIDA. Ver docs/LA-CASA-ABIERTA.md */
(function(root){
  'use strict';
  if(root.RestaurantCasaAbiertaWeb)return;
  const doc=root.document,html=doc.documentElement,cfg=k=>root.RestaurantStudioConfig?.get?.(k),got={},K='modules.casaAbierta',MAX=8;
  const js=(src,ready)=>got[src]??=ready()?Promise.resolve():new Promise((ok,ko)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>ok();n.onerror=()=>{delete got[src];n.remove();ko(new Error(src))};doc.head.append(n)});
  const css=href=>got[href]??=new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=()=>ok();doc.head.append(l)});
  const files=()=>js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>Promise.all([css('casa-abierta.css'),js('casa-abierta.js',()=>root.RestaurantCasaAbierta)]));
  const texto=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',medio=m=>m&&typeof m==='object'?(texto(m.ref,300)?{ref:texto(m.ref,300)}:/^(\.\/)?assets\//.test(texto(m.src,300))?{src:texto(m.src,300)}:null):null,parte=(v,d)=>{const n=Number(v);return v!==''&&v!=null&&Number.isFinite(n)?Math.min(.97,Math.max(.03,n)):d};
  function ajustes(raw=cfg(K)){
    const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},vistos=new Set(),salas=[];
    for(const [i,x] of (Array.isArray(s.salas)?s.salas:[]).slice(0,MAX).entries()){if(!x||typeof x!=='object')continue;let id=texto(x.id,40)||'sala-'+(i+1);while(vistos.has(id))id+='-2';vistos.add(id);const n=Math.round(Number(x.aforo));
      salas.push({id,nombre:texto(x.nombre,40),nombreEn:texto(x.nombreEn,40),texto:texto(x.texto,180),textoEn:texto(x.textoEn,180),aforo:n>0&&n<1000?n:0,x:parte(x.x,.5),y:parte(x.y,.5),foto:medio(x.foto),noche:medio(x.noche),escena:texto(x.escena,60),zona:texto(x.zona,60),reservar:x.reservar!==false,grupos:x.grupos===true})}
    return {enabled:s.enabled===true,calm:s.calm===true,foto:medio(s.foto),noche:medio(s.noche),salas};
  }
  const url=m=>!m?Promise.resolve(''):m.src?Promise.resolve(m.src):Promise.resolve(root.RestaurantMedia?.url?.(m.ref)).then(u=>u||'');
  /* la foto de una sala: la suya o, si no tiene, la de su zona de la visita */
  const escena=(s,p)=>(Array.isArray(p?.modules?.immersiveVisit?.scenes)?p.modules.immersiveVisit.scenes:[]).find(x=>x?.id===s.escena)||null,fotoDe=(s,p)=>s.foto||medio(escena(s,p)?.photo);
  const listas=(s,p)=>s.salas.filter(x=>x.nombre&&fotoDe(x,p));
  const mide=u=>new Promise(ok=>{const m=new root.Image();m.onload=()=>ok([m.naturalWidth,m.naturalHeight]);m.onerror=()=>ok(null);m.src=u});
  async function datos(s,p,lang){
    const base=await url(s.foto),m=base&&await mide(base),L=listas(s,p);if(!m||!L.length)return null;
    const noche=!!s.noche,en=lang==='en',R=p.modules?.reservations,zonas=(R?.enabled===true&&R.plan?.zones)||[],P=p.modules?.fiesta,V=p.modules?.immersiveVisit?.enabled===true;
    return {casa:{ancho:m[0],alto:m[1],noche,mandos:[],vista:S=>url(S.noche&&s.noche||s.foto),camino:null},
      salas:L.map(x=>({id:x.id,nombre:en&&x.nombreEn||x.nombre,texto:en&&x.textoEn||x.texto,aforo:x.aforo,x:x.x,y:x.y,zona:null,foto:S=>url(S.noche&&x.noche||fotoDe(x,p)),reservable:x.reservar,grupos:x.grupos&&P?.enabled===true&&!!fiesta(),visita:V&&!!escena(x,p),plano:zonas.some(z=>z.id===x.zona)?x.zona:'',mesas:()=>zonas.some(z=>z.id===x.zona)&&!!root.RestaurantVistaMesaWeb?.mesas(x.zona).length,escena:x.escena}))};
  }
  /* Tu fiesta necesita saber de qué local es: solo se enlaza en una web publicada */
  const fiesta=()=>{const id=html.dataset.restaurantId||root.RestaurantCloudPreview?.projectId?.()||'';return /^[\w-]{6,80}$/.test(id)?`tu-fiesta.html?r=${encodeURIComponent(id)}`:''};
  function reserva(s,b){
    const R=root.RestaurantReservations;if(R?.state?.().mounted){R.open({from:b});if(s.plano)R.zone(s.plano);return}
    doc.querySelector('.topbar .reserve-open')?.click();
  }
  function visita(s,b){const V=root.RestaurantImmersiveVisit;if(!V?.state?.().mounted)return;doc.querySelector('.ivs')?.scrollIntoView({behavior:'instant',block:'start'});V.open(s.escena)}
  /* lo que tapan las barras fijas de la web, para que la sala y «Reservar» se vean a la vez */
  function barras(){const r=s=>{const n=doc.querySelector(s),b=n?.getBoundingClientRect();return b?.height&&/fixed|sticky/.test(root.getComputedStyle(n).position)?b:null},a=r('.topbar'),b=r('.mobile-actions');return [a&&a.bottom>0&&a.bottom<200?a.bottom+6:0,b&&b.top<root.innerHeight?root.innerHeight-b.top:0]}
  let viva=null,firma='',cola=Promise.resolve();const quita=()=>{viva?.destroy();viva=null;firma='';delete html.dataset.casaAbierta};
  const pon=()=>cola=cola.then(async()=>{
    const s=ajustes();if(!s.enabled||!s.foto){if(viva)quita();return}
    await files();const p=root.RestaurantStudioConfig?.snapshot?.()||{},lang=root.RestaurantIdiomas.lang(),sello=JSON.stringify([s,lang,p.modules?.immersiveVisit?.scenes,p.modules?.immersiveVisit?.enabled,p.modules?.reservations?.enabled,p.modules?.fiesta?.enabled,p.brand?.accent]);if(sello===firma&&viva?.node.isConnected)return;
    const d=await datos(s,p,lang),sitio=doc.getElementById('immersive-visit')||doc.querySelector('.ivs')||doc.getElementById('visit');quita();if(!d||!sitio)return;firma=sello;
    viva=root.RestaurantCasaAbierta.render({...d,quieto:s.calm,reserva,visita,sienta:(x,b)=>root.RestaurantVistaMesaWeb?.abre({zona:x.plano,desde:b}),barras,grupos:x=>{const u=fiesta();if(u)root.open(u,'_blank','noopener')}});viva.node.id='casa-abierta';viva.node.classList.add('is-web');sitio.before(viva.node);html.dataset.casaAbierta='awake';root.casaAbierta=viva;root.ScrollTrigger?.refresh?.();
  }).catch(e=>{console.error('[casa-abierta]',e);quita()});
  doc.addEventListener('restaurant:config-applied',pon);doc.addEventListener('vista-mesa:lista',()=>{firma='';pon()});   /* F63 · llega después: la sala gana su botón */
js('dos-idiomas.js',()=>root.RestaurantIdiomas).then(()=>root.RestaurantIdiomas.onChange(pon));pon();
  root.RestaurantCasaAbiertaWeb=Object.freeze({MAX,pon,files,ajustes,datos,listas,fotoDe,url,state:()=>viva?.state()||null});
})(window);
