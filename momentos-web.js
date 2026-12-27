/* Momentos en Studio (27/12/2026) · monta las piezas elegidas en la web de cada restaurante, con SUS datos.
   · Solo se descarga si el proyecto tiene alguna pieza puesta en `modules.momentos`; y solo se ve si el servidor responde
     heroes-status encendido (HEROES_WOW_TEST=1, nunca en Producción). Apagado, error o duda: la web de siempre, intacta.
   · Sitio: La Persiana abre la página (la portada queda oculta, no borrada, salvo que el local pida las dos); Vaho y la
     Pizarra van antes de la carta; La Cuenta, después.
   · Pizarra en vivo: mientras se mira, pregunta cada 15 s por el menú de hoy; solo cambian los renglones que cambian.
   · Los botones usan lo que la web ya tiene (reserva, carta, pedido). Desde aquí no se envía nada.
   DORMIDO. Ver docs/MOMENTOS-EN-STUDIO.md */
(function(root){
  'use strict';
  if(root.MomentosWeb)return;
  const doc=root.document,NIL='00000000-0000-4000-8000-000000000000',KINDS=['persiana','vaho','pizarra','cuenta'];
  const NAMES={persiana:'La Persiana',vaho:'Vaho',pizarra:'Menú del día',cuenta:'La cuenta, al revés'},POLL=15000,SLOW=60000;
  const cfg=k=>root.RestaurantStudioConfig?.get?.(k);
  const isLocal=()=>root.location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
  const post=(body,ms=8000)=>{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
    return fetch('/api/quotes',{method:'POST',cache:'no-store',signal:ac.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(async r=>({status:r.status,ok:r.ok,...await r.json().catch(()=>({}))})).finally(()=>clearTimeout(t))};
  let statusPromise=null;
  /* en localhost no se pregunta (pruebas estáticas sin /api): apagado */
  const serverOn=(force=false)=>!force&&isLocal()?Promise.resolve(false):statusPromise??=post({restaurantId:NIL,action:'heroes-status'}).then(d=>d.ok&&d.ok===true&&d.enabled===true).catch(()=>{statusPromise=null;return false});

  /* ───────── descargas: solo lo que hace falta y solo una vez ───────── */
  const got={};
  const js=(src,ready)=>got[src]??=ready?.()?Promise.resolve():new Promise((r,x)=>{const n=doc.createElement('script');n.src=src;n.onload=()=>r();n.onerror=()=>{delete got[src];n.remove();x(new Error(src))};doc.head.append(n)});
  const css=(href,wait)=>got[href]??=new Promise(r=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.dataset.momentos='1';if(wait)l.onload=l.onerror=()=>r();else r();doc.head.append(l)});
  const model=()=>js('momentos-datos.js',()=>root.MomentosDatos).then(()=>js('momentos-local.js',()=>root.MomentosLocal));
  async function engine(kinds){
    await model();
    /* el rótulo y la tiza se pintan en un lienzo: sin su letra a tiempo saldrían con otra. Se espera, pero no para siempre */
    const letters=css('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Caveat+Brush&family=Instrument+Sans:wght@400..600&display=swap',true)
      .then(()=>Promise.all(['700 40px "Barlow Condensed"','600 20px "Barlow Condensed"','40px "Caveat Brush"'].map(f=>doc.fonts.load(f)))).catch(()=>{});
    await Promise.all([Promise.race([letters,new Promise(r=>setTimeout(r,3000))]),css('momentos.css',true),js('momentos.js',()=>root.Momentos?.vaho)]);
    if(kinds.some(k=>k==='pizarra'||k==='cuenta'))await js('momentos-mesa.js',()=>root.Momentos?.pizarra);
    if(kinds.includes('vaho'))await js('class41-reservations-weather.js',()=>root.RestaurantReservationsWeather).catch(()=>{});
  }

  /* ───────── fotos del cristal ───────── */
  const far=u=>{try{const x=new URL(u,root.location.href);return /^https?:$/.test(x.protocol)&&x.origin!==root.location.origin?x.origin:''}catch{return ''}};
  const load=(src,cors)=>new Promise(r=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const grant={};
  /* un servidor de fotos sin permiso para WebGL no deja sin cristal: se usa el dibujo sin refracción */
  const glassOk=u=>{const o=far(u);return o?grant[o]??=load(u,true).then(i=>!!i):Promise.resolve(true)};
  async function scene(url){
    const i=far(url)&&!await glassOk(url)?await load(url,false):await load(url,!!far(url));if(!i)return null;
    const iw=i.naturalWidth||1,ih=i.naturalHeight||1,p=doc.createElement('canvas');p.width=p.height=8;let cut=false;
    try{const x=p.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,8,8);const a=x.getImageData(0,0,8,8).data;cut=[3,31,227,255].filter(k=>a[k]<40).length>=3}catch{}
    if(!cut)return i;
    /* un recorte sin fondo se posa en una mesa: a pantalla completa, solo, flotaría en negro */
    const wide=root.innerWidth>root.innerHeight,W=wide?1920:1080,H=wide?1200:1920,c=doc.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d'),t=await load('assets/momentos/mesa.webp');x.fillStyle='#2a1c12';x.fillRect(0,0,W,H);
    if(t){const s=Math.max(W/t.width,H/t.height);x.drawImage(t,(W-t.width*s)/2,(H-t.height*s)/2,t.width*s,t.height*s)}
    const k=Math.min(W*(wide?.62:1.04)/iw,H*(wide?.84:.6)/ih),w=iw*k,h=ih*k,cx=W/2,cy=H*(wide?.47:.42);
    x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=60;x.shadowOffsetX=18;x.shadowOffsetY=34;x.drawImage(i,cx-w/2,cy-h/2,w,h);x.restore();return c;
  }

  /* ───────── una pieza en su sección ───────── */
  const hour=(iso,tz)=>{try{return new Intl.DateTimeFormat('es-ES',{hour:'numeric',minute:'2-digit',timeZone:tz}).format(new Date(iso))}catch{return ''}};
  const stamp=(live,tz)=>`${live?.updatedAt?`Escrito hoy a las ${hour(live.updatedAt,tz)} · `:''}Alérgenos: pregunta en sala`;
  async function mountPiece(section,kind,plan,ctx={}){
    const M=root.Momentos,o=plan[kind].opts,has=ctx.has||(()=>true),action=ctx.action||(()=>{});
    const cta=[['Reservar mesa','reserve'],['Ver la carta','menu']].filter(([,k])=>has(k));
    section.classList.add('mo');section.setAttribute('aria-label',NAMES[kind]);
    if(kind==='persiana')return M.persiana(section,{...o,heading:ctx.heading,cta,action});
    if(kind==='vaho'){const ok=(await Promise.all([...new Set(Object.values(o.dishes).map(d=>d.image))].map(glassOk))).every(Boolean);
      return M.vaho(section,{...o,dishes:Object.fromEntries(Object.entries(o.dishes).map(([k,d])=>[k,{...d,image:()=>scene(d.image)}])),climate:ctx.climate,webgl:ok,cta:cta.slice().reverse(),action})}
    if(kind==='pizarra')return M.pizarra(section,{...o,menu:ctx.menu||plan.pizarra.base,stamp:stamp(ctx.live,plan.pizarra.tz),cta,action});
    return M.cuenta(section,{...o,cta:[['Reservar mesa','reserve'],['Añadir al pedido','order']].filter(([,k])=>has(k)),action});
  }

  /* ───────── la web del restaurante ───────── */
  const box={},inst={},keys={};let live=null,timer=0,watching=null,busy=null,again=false,toast=null;
  const reserve=()=>doc.querySelector('.topbar .reserve-open'),orderOn=()=>cfg('modules.order.enabled')===true&&!!root.RestaurantOrder;
  const has=k=>k==='reserve'?!!reserve():k==='menu'?!!doc.getElementById('signature'):k==='order'?orderOn():true;
  function say(t){toast??=Object.assign(doc.createElement('div'),{className:'mo-toast'});toast.setAttribute('role','status');toast.textContent=t;toast.style.setProperty('--mo-bot',Object.values(box)[0]?.style.getPropertyValue('--mo-bot')||'0px');doc.body.append(toast);clearTimeout(say.t);say.t=setTimeout(()=>toast.remove(),5200)}
  function action(kind,data){
    if(kind==='reserve')return reserve()?.click();
    /* un enlace de verdad: si la Carta Viva está puesta, ella misma lo recoge */
    if(kind==='menu'){const a=doc.createElement('a');a.href='#signature';a.hidden=true;doc.body.append(a);a.click();a.remove();return}
    if(kind==='order'){const O=root.RestaurantOrder,no=[];for(const i of data?.items||[])if(!(O?.orderable?.(i.id)&&O.add(i.id,{qty:i.qty})))no.push(i.name);
      if(no.length)say(`No se ha podido añadir: ${no.join(', ')}.`);if(no.length<(data?.items||[]).length)O.open?.()}
  }
  const main=()=>doc.querySelector('main#top')||doc.querySelector('main');
  function put(kind){
    const s=box[kind]=doc.createElement('section');s.id='mo-'+kind;s.dataset.momento=kind;
    const menu=doc.getElementById('signature'),before=doc.getElementById('carta-pop')||menu;
    if(kind==='persiana')main().prepend(s);
    else if(kind==='cuenta')menu.after(s);
    else if(kind==='vaho')(box.pizarra?.isConnected?box.pizarra:before).before(s);
    else before.before(s);
    return s;
  }
  /* la cabecera y la barra de abajo de la web son fijas: las piezas dejan libre lo que ellas tapan */
  function edges(){
    const fixed=s=>{const n=doc.querySelector(s);if(!n)return null;const c=getComputedStyle(n);return c.position==='fixed'&&c.display!=='none'&&n.offsetHeight?n:null},t=fixed('.topbar'),b=fixed('.mobile-actions');
    const top=t?Math.round(t.offsetTop+t.offsetHeight):0,bot=b?Math.round(root.innerHeight-b.offsetTop):0;
    for(const n of Object.values(box)){n.style.setProperty('--mo-top',top+'px');n.style.setProperty('--mo-bot',bot+'px')}
  }
  root.addEventListener('resize',edges);
  const hero=()=>doc.querySelector('main .hero');
  function drop(kind){inst[kind]?.destroy();delete inst[kind];box[kind]?.remove();delete box[kind];delete keys[kind];if(kind==='persiana'){hero()?.classList.remove('mo-away');delete doc.documentElement.dataset.moPortada}if(kind==='pizarra'){clearTimeout(timer);watching?.disconnect();watching=null}}
  function restore(){KINDS.forEach(drop);delete doc.documentElement.dataset.momentosWeb}

  const place=()=>doc.documentElement.dataset.restaurantId||root.RestaurantCloudPreview?.projectId?.()||'';
  /* el menú de hoy; null si no hay web publicada o nadie lo ha escrito hoy; undefined si no se ha podido saber */
  async function board(){
    const id=place();if(!id)return null;
    try{const d=await post({restaurantId:id,action:'pizarra'},5000);if(d.status===404)return null;if(!d.ok)return undefined;return d.menu?{menu:d.menu,revision:d.revision,updatedAt:d.updatedAt}:null}catch{return undefined}
  }
  let seen=false,fails=0;
  function beat(ms){clearTimeout(timer);if(box.pizarra&&place()&&!doc.hidden&&seen)timer=setTimeout(pull,ms??(fails?SLOW:POLL))}
  async function pull(){
    const next=await board();if(!box.pizarra)return;
    if(next===undefined){fails++;return beat()}fails=0;
    if((next?.revision||0)!==(live?.revision||0)||!!next!==!!live){live=next;const p=root.MomentosLocal.plan(project()),menu=live?.menu||p.pizarra.base;
      if(!menu)return sync();
      keys.pizarra=keyOf('pizarra',p);inst.pizarra.stamp(stamp(live,p.pizarra.tz));inst.pizarra.set(menu)}
    beat();
  }
  function watch(){watching?.disconnect();watching=new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;if(v===seen)return;seen=v;if(v)beat(0);else clearTimeout(timer)},{rootMargin:'50% 0px'});seen=false;watching.observe(box.pizarra)}
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden){if(box.pizarra)beat(0);else if(cfg('modules.momentos.pizarra.enabled')===true)sync()}});

  const project=()=>root.RestaurantStudioConfig?.previewSnapshot?.()||root.RestaurantStudioConfig?.snapshot?.()||{};
  const keyOf=(k,p)=>JSON.stringify([k==='pizarra'?[p.pizarra.base,live?.menu,p.pizarra.tz]:p[k].opts,has('reserve'),has('menu'),k==='cuenta'&&has('order'),k==='persiana'&&p.settings.persiana.keepHero]);
  async function syncOnce(){
    const raw=cfg('modules.momentos');
    /* las piezas están escritas en español: en la web en inglés se queda la portada y la carta de siempre */
    if(!KINDS.some(k=>raw?.[k]?.enabled===true)||(doc.documentElement.lang||'es').startsWith('en')){if(Object.keys(box).length)restore();return}
    if(!(await serverOn())){restore();doc.documentElement.dataset.momentosWeb='asleep';return}
    if(!main()||!doc.getElementById('signature'))return;
    await model();
    if(raw.pizarra?.enabled===true&&!box.pizarra){const b=await board();live=b||null}
    const p=root.MomentosLocal.plan(project()),want=KINDS.filter(k=>p[k].on&&(p[k].ready||(k==='pizarra'&&live)));
    KINDS.filter(k=>box[k]&&!want.includes(k)).forEach(drop);
    const due=want.filter(k=>keyOf(k,p)!==keys[k]);
    if(due.length){
      await engine(want);
      for(const k of due){const key=keyOf(k,p);inst[k]?.destroy();delete inst[k];const s=box[k]||put(k);edges();
        const hide=k==='persiana'&&!p.settings.persiana.keepHero;
        inst[k]=await mountPiece(s,k,p,{has,action,live,menu:live?.menu,heading:hide?'h1':'h2'});keys[k]=key;if(k==='persiana'){hero()?.classList.toggle('mo-away',hide);if(hide)doc.documentElement.dataset.moPortada='persiana';else delete doc.documentElement.dataset.moPortada}if(k==='pizarra')watch()}
      await Promise.race([Promise.all(due.map(k=>inst[k].ready)),new Promise(r=>setTimeout(r,8000))]);
      root.ScrollTrigger?.refresh?.();
    }
    doc.documentElement.dataset.momentosWeb='awake';
  }
  function sync(){if(busy){again=true;return busy}busy=(async()=>{do{again=false;await syncOnce()}while(again)})().catch(e=>{console.error('[momentos]',e);restore()}).finally(()=>{busy=null});return busy}
  doc.addEventListener('restaurant:config-applied',()=>{sync()});
  root.MomentosWeb=Object.freeze({KINDS,NAMES,serverOn,model,engine,mountPiece,sync,restore,pull,state:()=>({pieces:Object.keys(box),live,seen}),inst});
  if(root.RestaurantStudioConfig&&!root.MOMENTOS_VISTA)sync();
})(window);
