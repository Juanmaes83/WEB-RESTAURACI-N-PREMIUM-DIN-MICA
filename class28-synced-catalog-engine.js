/* CLASS 28 — CARTA SINCRONIZADA · MOTOR

   Dos vistas del mismo plato con trayectorias independientes y una sola selección:
     · LISTA   — recortes en columna (vertical; en móvil, en fila). Se desliza continua.
     · VISTA   — la foto o el vídeo de ese plato servido, en una pista horizontal que
                 espera y luego cruza deprisa, con desenfoque proporcional a su velocidad.
     · ACTIVO  — un índice, derivado de la vista, decide nombre, contador y texto.

   Reglas heredadas (Class 14/26/27): scroll nativo con un listener pasivo; sticky dentro
   de una sección alta; OFF desmonta; una sola pasada de refresh a la vez; reduced-motion
   salta de plato en plato sin tránsito ni desenfoque y no reproduce vídeo solo.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantSyncedCatalogModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const KEY='modules.syncedCatalog';

  let section=null,list=[],settings=null,signature='',mounted=false;
  let refs={},geo={},raf=0,visible=false,lastP=-1,lastActive=-1,io=null;
  /* desenfoque: depende de la velocidad REAL de la vista entre frames, no del progreso;
     si el visitante se para, la imagen se aclara aunque esté a mitad de cruce */
  let prevView=null,prevT=0,blurNow=0;
  let passToken=0,chain=Promise.resolve();

  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY));
  const dishesNow=()=>cfg()?.get?.('dishes')||window.RestaurantDefaults?.dishes||[];
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  async function kindOf(m){
    if(m.ref){try{const r=await lib()?.load?.(m.ref);if(r?.file?.type)return r.file.type.startsWith('video/')?'video':'image'}catch{}}
    return m.kind;
  }

  function sweep(){document.querySelectorAll('#synced-catalog').forEach(n=>n.remove())}

  /* ------------------------------------------------------------------ build */
  async function build(){
    sweep();
    const n=list.length,pal=settings.palette;
    const resolved=await Promise.all(list.map(async it=>({
      pack:await resolve(it.packshot),view:await resolve(it.view),viewKind:await kindOf(it.view)})));

    section=el('section','sc-section');section.id='synced-catalog';
    section.setAttribute('aria-label',settings.title||'Carta');
    section.style.setProperty('--sc-bg',pal.bg);section.style.setProperty('--sc-ink',pal.ink);section.style.setProperty('--sc-accent',pal.accent);
    section.style.setProperty('--sc-count',String(n));
    const sticky=el('div','sc-sticky');

    const head=el('header','sc-head');
    if(settings.eyebrow)head.append(el('p','sc-eyebrow',settings.eyebrow));
    if(settings.title)head.append(el('h2','sc-title display',settings.title));
    sticky.append(head);

    const listEl=el('div','sc-list');listEl.setAttribute('role','listbox');listEl.setAttribute('aria-label','Platos');
    const packEls=list.map((it,i)=>{
      const b=el('button','sc-pack');b.type='button';b.dataset.itemId=it.id;b.dataset.index=String(i);
      b.setAttribute('role','option');b.setAttribute('aria-label',it.name);
      const img=el('img');img.alt=it.packshot.alt||it.name;img.decoding='async';img.draggable=false;img.src=resolved[i].pack;
      b.append(img);b.addEventListener('click',()=>goTo(i));listEl.append(b);return b;
    });
    sticky.append(listEl);

    const view=el('div','sc-view');
    const strip=el('div','sc-strip');
    const frameEls=list.map((it,i)=>{
      const f=el('figure','sc-frame');f.dataset.itemId=it.id;f.dataset.index=String(i);
      let m;
      if(resolved[i].viewKind==='video'){
        m=el('video');m.muted=true;m.loop=true;m.playsInline=true;m.preload='metadata';m.setAttribute('muted','');
        m.src=resolved[i].view;m.setAttribute('aria-label',it.view.alt||it.name);
      }else{m=el('img');m.alt=it.view.alt||'';m.decoding='async';m.src=resolved[i].view}
      m.className='sc-media';f.append(m);strip.append(f);return f;
    });
    view.append(strip);sticky.append(view);

    const info=el('div','sc-info');info.setAttribute('aria-live','polite');
    const counter=el('p','sc-counter'),name=el('h3','sc-name display'),meta=el('p','sc-meta'),caption=el('p','sc-caption'),price=el('p','sc-price');
    info.append(counter,name,meta,caption,price);sticky.append(info);

    const nav=el('nav','sc-nav');nav.setAttribute('aria-label','Recorrer la carta');
    const prev=el('button','sc-prev','‹');prev.type='button';prev.setAttribute('aria-label','Plato anterior');
    const next=el('button','sc-next','›');next.type='button';next.setAttribute('aria-label','Plato siguiente');
    prev.addEventListener('click',()=>goTo(Math.max(0,lastActive-1)));
    next.addEventListener('click',()=>goTo(Math.min(n-1,lastActive+1)));
    nav.append(prev,next);sticky.append(nav);

    section.append(sticky);
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    refs={sticky,listEl,packEls,view,strip,frameEls,counter,name,meta,caption,price,prev,next};
    io=new IntersectionObserver(e=>{visible=e.some(x=>x.isIntersecting);videos();if(visible)schedule()},{rootMargin:'100px 0px'});
    io.observe(section);
    mounted=true;lastP=-1;lastActive=-1;prevView=null;blurNow=0;
    layout();render(progress());
    document.documentElement.dataset.syncedCatalog='ready';
  }

  function unmount(){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;
    section?.remove();section=null;mounted=false;refs={};signature='';sweep();
    document.documentElement.dataset.syncedCatalog='off';
  }

  /* ------------------------------------------------------------------ layout */
  function layout(){
    if(!mounted)return;
    const W=innerWidth,H=refs.sticky.clientHeight||innerHeight,mobile=W<820;
    const v=refs.view.getBoundingClientRect(),l=refs.listEl.getBoundingClientRect();
    geo={W,H,mobile,frame:v.width,gap:mobile?14:24,
      step:mobile?Math.min(150,W*.34):Math.min(l.height*.34,230),listW:l.width,listH:l.height};
    section.dataset.layout=mobile?'mobile':'desktop';
    refs.frameEls.forEach(f=>{f.style.width=`${v.width}px`});
  }

  /* ------------------------------------------------------------------ render */
  const progress=()=>{
    if(!section)return 0;
    const r=section.getBoundingClientRect(),total=r.height-innerHeight;
    return total>0?M().clamp(-r.top/total):0;
  };
  function effective(p){
    if(!reduced.matches)return p;
    const n=list.length;if(n<2)return 0;
    return M().restAt(Math.round(p*(n-1)),n);   // de plato en plato, sin tránsito
  }

  function render(raw){
    if(!mounted)return;
    const n=list.length,s=M().stateAt(effective(raw),n,settings.motion);
    section.dataset.progress=raw.toFixed(4);
    section.dataset.listPos=s.list.toFixed(4);section.dataset.viewPos=s.view.toFixed(4);
    section.dataset.active=list[s.active]?.id||'';

    refs.packEls.forEach((b,i)=>{
      const d=i-s.list,a=Math.min(1,Math.abs(d));
      const off=d*geo.step;
      b.style.transform=geo.mobile
        ?`translate3d(${off.toFixed(1)}px,0,0) translate(-50%,-50%) scale(${(1-.34*a).toFixed(4)})`
        :`translate3d(0,${off.toFixed(1)}px,0) translate(-50%,-50%) scale(${(1-.34*a).toFixed(4)})`;
      b.style.opacity=Math.max(0,1-.5*a-.9*Math.max(0,Math.abs(d)-1.2)).toFixed(3);   // a dos puestos ya no se ve
      b.style.zIndex=String(100-Math.round(Math.abs(d)*10));
      b.setAttribute('aria-selected',i===s.active?'true':'false');
      b.tabIndex=i===s.active?0:-1;
    });

    const x=-s.view*(geo.frame+geo.gap);
    refs.strip.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;
    const t=performance.now(),dt=Math.max(16,t-prevT);
    const speed=prevView===null?0:Math.abs(s.view-prevView)/dt;      // encuadres por ms
    prevView=s.view;prevT=t;
    const target=settings.motion.blur&&!reduced.matches?Math.min(1,speed*260):0;
    blurNow=target>blurNow?target:blurNow*.78;if(blurNow<.02)blurNow=0;
    refs.strip.style.filter=blurNow>0?`blur(${(blurNow*14).toFixed(2)}px)`:'none';
    refs.frameEls.forEach((f,i)=>{
      const d=Math.abs(i-s.view);
      f.firstChild.style.transform=`scale(${(1.06-.06*Math.max(0,1-d)).toFixed(4)})`;   // ligera deriva dentro del encuadre
    });

    if(s.active!==lastActive){
      const it=list[s.active];
      refs.counter.textContent=`${String(s.active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`;
      refs.name.textContent=it.name;refs.meta.textContent=it.meta;refs.caption.textContent=it.caption;refs.price.textContent=it.price;
      refs.prev.disabled=s.active===0;refs.next.disabled=s.active===n-1;
      lastActive=s.active;videos();
    }
    lastP=raw;
  }

  /* Sólo el vídeo del plato activo se reproduce, y sólo con la sección a la vista y sin
     reduced-motion. Los demás quedan en su primer fotograma. */
  function videos(){
    if(!mounted)return;
    refs.frameEls.forEach((f,i)=>{
      const v=f.querySelector('video');if(!v)return;
      if(visible&&i===lastActive&&!reduced.matches){const pr=v.play();pr?.catch?.(()=>{})}else v.pause();
    });
  }

  function frame(){raf=0;if(!mounted)return;const p=progress();if(p!==lastP||blurNow>0){render(p);if(blurNow>0)schedule()}}
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}

  function scrollYFor(p){
    if(!section)return 0;
    const r=section.getBoundingClientRect();
    return scrollY+r.top+M().clamp(p)*(r.height-innerHeight);
  }
  function goTo(i){
    if(!section)return;
    scrollTo({top:scrollYFor(M().restAt(i,list.length)),behavior:reduced.matches?'instant':'smooth'});
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      settings=settingsNow();
      const next=settings.enabled?M().items(dishesNow(),settings):[];
      if(next.length<2){if(mounted||document.querySelector('#synced-catalog'))unmount();return}
      const sig=JSON.stringify([next,settings,brandSlug()]);
      if(mounted&&sig===signature){schedule();return}
      list=next;signature=sig;
      await build();
    }).catch(err=>console.error('[synced-catalog]',err));
    return chain;
  }

  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{if(mounted){layout();lastP=-1;schedule()}},{passive:true});
  reduced.addEventListener?.('change',()=>{lastP=-1;videos();schedule()});
  document.addEventListener('restaurant:config-applied',refresh);

  window.RestaurantSyncedCatalog=Object.freeze({
    refresh,goTo,scrollYFor,
    stateAt:p=>M().stateAt(p,list.length,settings?.motion),
    /* lo que se ve, medido en el DOM */
    state(){
      if(!mounted)return {mounted:false};
      const p=progress();
      const rect=e=>{const r=e.getBoundingClientRect();return {cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,h:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom}};
      return {mounted:true,progress:p,effective:effective(p),reduced:reduced.matches,layout:section.dataset.layout,
        list:+section.dataset.listPos,view:+section.dataset.viewPos,active:section.dataset.active,
        name:refs.name.textContent,counter:refs.counter.textContent,blur:refs.strip.style.filter,
        packs:refs.packEls.map(b=>({id:b.dataset.itemId,selected:b.getAttribute('aria-selected')==='true',...rect(b)})),
        frames:refs.frameEls.map(f=>({id:f.dataset.itemId,kind:f.firstChild.tagName.toLowerCase(),src:f.firstChild.getAttribute('src')||'',...rect(f)})),
        viewBox:rect(refs.view),count:list.length};
    },
    mediaNamespace:()=>`project/synced-catalog/${brandSlug()}`
  });
  refresh();
})();
