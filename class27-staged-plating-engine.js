/* CLASS 27 — EMPLATADO POR ETAPAS · MOTOR

   Lo que resuelve y no existía:
     · Scroll Traveler (Class 14) lleva UN objeto entre secciones; no lo abre.
     · Anatomy Theater (Class 26) separa y monta capas de un plato en su sitio; no las
       lleva a otra composición.
     · Esto mantiene la IDENTIDAD de cada pieza a través de tres composiciones: el mismo
       nodo <img data-piece-id> va del bocado suspendido al despiece y del despiece al
       plato. No hay foto final ni fundido entre fotos terminadas.

   Reglas que hereda:
     · scroll nativo: dos listeners pasivos (scroll, resize), sin preventDefault, sin
       wheel, sin snap ni bloqueo (Class 14);
     · el escenario es sticky y la frontera entre capítulos barre por DETRÁS del plato,
       que no se mueve: es lo que BAAN hace entre 0:10,15 y 0:10,55;
     · OFF es OFF: `enabled:false` desmonta el nodo y desmontar es el teardown (Class 23);
     · una pasada a la vez: refresh() es asíncrona (resolver media) y
       `restaurant:config-applied` llega en ráfagas (Class 26 llegó a cuatro secciones).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantStagedPlatingModel,cfg=()=>window.RestaurantStudioConfig,
        lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search);
  const forceTrack=params.get('platingTrack')==='1';

  let section=null,plating=null,dish=null,settings=null,signature='',mounted=false;
  let refs={},widths={},ratios={},labelW={},box={size:0,left:0,top:0,mobile:false},raf=0,visible=false,lastP=-1,io=null;
  let passToken=0,chain=Promise.resolve();

  const settingsNow=()=>M().normalize(cfg()?.get?.('modules.stagedPlating'));
  const dishesNow=()=>cfg()?.get?.('dishes')||window.RestaurantDefaults?.dishes||[];
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  /* ------------------------------------------------------------------ media */
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }

  /* ------------------------------------------------------------------ colour */
  function luminance(hex){
    const m=String(hex).replace('#','').match(/^([0-9a-f]{6})$/i);if(!m)return 1;
    const n=parseInt(m[1],16),c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
    return .2126*c[0]+.7152*c[1]+.0722*c[2];
  }
  const inkFor=bg=>luminance(bg)<.22?'#f6f1e7':'#17140f';

  /* ------------------------------------------------------------------ DOM */
  function copyBlock(key,st){
    const c=el('div',`sp-copy sp-copy-${key}`);c.dataset.stage=key;
    if(st.eyebrow)c.append(el('p','sp-eyebrow',st.eyebrow));
    const h=el('h2','sp-title display',st.title);h.id=`sp-title-${key}`;c.append(h);
    if(st.body)c.append(el('p','sp-body',st.body));
    if(key==='served'){
      const b=el('button','sp-cta',st.cta||'Reservar mesa');b.type='button';b.dataset.platingCta='1';
      b.addEventListener('click',reserve);c.append(b);
    }
    return c;
  }
  function reserve(){
    /* La reserva es la del producto. Se reutiliza el CTA canónico (#visit-cta), que ya
       sabe si hay bookingUrl externa o diálogo propio. */
    const canonical=$('#visit-cta');
    if(canonical){canonical.click();return}
    $('#reserve-dialog')?.showModal?.();
  }

  function sweep(){
    /* Cinturón y tirantes: nunca dos secciones (ids repetidos, observers huérfanos). */
    document.querySelectorAll('#staged-plating').forEach(n=>n.remove());
  }

  async function build(){
    sweep();
    const pal=plating.palette,stages=plating.stages;
    section=el('section','sp-section');section.id='staged-plating';
    section.setAttribute('aria-labelledby','sp-title-suspended');
    section.dataset.dishId=dish.id||'';
    const sticky=el('div','sp-sticky');
    ['suspended','decomposed','served'].forEach(k=>{
      const bg=el('div',`sp-bg sp-bg-${k}`);bg.style.background=pal[k];sticky.append(bg);
    });
    const copies={};
    ['suspended','decomposed','served'].forEach(k=>{
      copies[k]=copyBlock(k,stages[k]);copies[k].style.color=inkFor(pal[k]);sticky.append(copies[k]);
    });

    const stage=el('div','sp-box');stage.setAttribute('role','img');
    stage.setAttribute('aria-label',`${dish.name||''}: ${plating.pieces.map(p=>p.label).filter(Boolean).join(', ')}`);
    const plateImg=el('img','sp-plate');plateImg.alt='';plateImg.decoding='async';
    plateImg.src=await resolve(plating.plate.media);
    if(!plateImg.src)plateImg.hidden=true;
    stage.append(plateImg);
    const pieceEls={},labelEls={};
    const track=settings.trackPiece&&forceTrack;
    for(const pc of plating.pieces){
      const src=await resolve(pc.media);
      if(!src)continue;
      const img=el('img','sp-piece');img.alt='';img.decoding='async';img.src=src;img.draggable=false;
      img.dataset.pieceId=pc.id;if(pc.ingredient)img.dataset.ingredient=pc.ingredient;
      if(pc.track&&track)img.classList.add('sp-tracked');
      img.addEventListener('load',()=>{ratios[pc.id]=img.naturalHeight/img.naturalWidth;lastP=-1;schedule()},{once:true});
      stage.append(img);pieceEls[pc.id]=img;
      if(pc.label){
        const lab=el('div','sp-label');lab.dataset.labelFor=pc.id;
        const txt=el('span','sp-label-text');txt.append(el('strong','',pc.label));
        if(pc.note)txt.append(el('small','',pc.note));
        lab.append(el('span','sp-label-line'),txt);
        lab.style.color=inkFor(pal.decomposed);
        stage.append(lab);labelEls[pc.id]=lab;
      }
    }
    sticky.append(stage);

    /* Lista accesible: la composición es decorativa, la información no. */
    const sr=el('ul','sp-sr');
    plating.pieces.filter(p=>p.label).forEach(p=>sr.append(el('li','',p.note?`${p.label} — ${p.note}`:p.label)));
    sticky.append(sr);

    const nav=el('nav','sp-steps');nav.setAttribute('aria-label','Etapas del emplatado');
    const stepEls={};
    [['suspended','01'],['decomposed','02'],['served','03']].forEach(([k,n])=>{
      const b=el('button','',n);b.type='button';b.dataset.step=k;
      b.setAttribute('aria-label',`${n} · ${stages[k].eyebrow||stages[k].title||k}`);
      b.addEventListener('click',()=>goTo(k));nav.append(b);stepEls[k]=b;
    });
    sticky.append(nav);
    section.append(sticky);

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);
    else ($('main')||document.body).append(section);

    refs={sticky,stage,plateImg,pieceEls,labelEls,copies,stepEls,
      bg:{decomposed:sticky.querySelector('.sp-bg-decomposed'),served:sticky.querySelector('.sp-bg-served')},
      cta:copies.served.querySelector('.sp-cta')};
    io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible)schedule()},{rootMargin:'100px 0px'});
    io.observe(section);
    mounted=true;lastP=-1;
    layout();render(progress());
    document.documentElement.dataset.stagedPlating='ready';
    section.dispatchEvent(new CustomEvent('staged-plating:mounted',{bubbles:true}));
  }

  function unmount(){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;
    section?.remove();section=null;mounted=false;refs={};signature='';
    sweep();
    document.documentElement.dataset.stagedPlating='off';
  }

  /* ------------------------------------------------------------------ layout */
  function layout(){
    if(!mounted)return;
    const W=innerWidth,H=refs.sticky.clientHeight||innerHeight;
    const mobile=W<820;
    let size,left,top;
    if(mobile){size=Math.min(W*1.0,H*.56);left=(W-size)/2;top=H-size-58}
    else{size=Math.min(H*.84,W*.42);left=W*.38;top=(H-size)/2+H*.03}
    box={size,left,top,mobile,W,H};
    Object.assign(refs.stage.style,{width:`${size}px`,height:`${size}px`,left:`${left}px`,top:`${top}px`});
    section.dataset.layout=mobile?'mobile':'desktop';
    for(const pc of plating.pieces){
      const img=refs.pieceEls[pc.id];if(img)img.style.width=`${pc.width*size}px`;
      widths[pc.id]=pc.width*size;
    }
    refs.plateImg.style.width=`${plating.plate.width*size}px`;
    for(const id in refs.labelEls)labelW[id]=refs.labelEls[id].offsetWidth;
    for(const id in refs.pieceEls){const im=refs.pieceEls[id];if(im.naturalWidth)ratios[id]=im.naturalHeight/im.naturalWidth}
  }

  /* ------------------------------------------------------------------ progress */
  function progress(){
    if(!section)return 0;
    const r=section.getBoundingClientRect(),total=r.height-innerHeight;
    return total>0?M().clamp(-r.top/total):0;
  }
  const effective=p=>reduced.matches?M().STAGE_AT[M().stageOf(p)]:p;

  function goTo(stage){
    if(!section)return;
    const r=section.getBoundingClientRect(),top=scrollY+r.top,total=r.height-innerHeight;
    scrollTo({top:top+M().STAGE_AT[stage]*total,behavior:reduced.matches?'instant':'smooth'});  // 'auto' heredaría el scroll-behavior:smooth del sitio
  }

  /* ------------------------------------------------------------------ render */
  function render(raw){
    if(!mounted)return;
    const p=effective(raw);
    const s=M().stateAt(p,plating);
    const {size,H,mobile}=box;
    section.dataset.platingStage=s.stage;
    section.dataset.platingProgress=raw.toFixed(4);
    section.dataset.platingEffective=p.toFixed(4);

    /* capítulos: la frontera barre de abajo arriba por detrás del plato */
    refs.bg.decomposed.style.clipPath=`inset(${(s.boundary*100).toFixed(3)}% 0 0 0)`;
    refs.bg.served.style.opacity=s.served.toFixed(3);
    const shift=s.boundary*H;
    refs.copies.suspended.style.transform=`translate3d(0,${(shift-H).toFixed(1)}px,0)`;
    refs.copies.decomposed.style.transform=`translate3d(0,${(shift+(s.copyOut*-40)).toFixed(1)}px,0)`;
    refs.copies.decomposed.style.opacity=(1-s.copyOut).toFixed(3);
    refs.copies.served.style.opacity=s.served.toFixed(3);
    refs.copies.served.style.transform=`translate3d(0,${((1-s.served)*36).toFixed(1)}px,0)`;
    refs.copies.served.style.visibility=s.served>0.01?'visible':'hidden';
    refs.copies.suspended.style.visibility=s.boundary>0.01?'visible':'hidden';
    refs.copies.decomposed.style.visibility=(s.boundary<0.99&&s.copyOut<0.99)?'visible':'hidden';
    if(refs.cta){
      refs.cta.style.opacity=s.cta.toFixed(3);
      /* accesible siempre que el titular de la reserva esté a la vista */
      refs.cta.tabIndex=s.served>0.5?0:-1;
      refs.cta.style.pointerEvents=s.cta>0.5?'auto':'none';
    }

    /* plato */
    refs.plateImg.style.transform=`translate3d(-50%,-50%,0) translate3d(${(0.5*size).toFixed(1)}px,${(s.plate.y*size).toFixed(1)}px,0)`;
    refs.plateImg.style.opacity=s.plate.o.toFixed(3);

    /* piezas + etiquetas que las siguen */
    for(const q of s.pieces){
      const img=refs.pieceEls[q.id];if(!img)continue;
      const x=q.x*size,y=q.y*size;
      img.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${q.r.toFixed(2)}deg) scale(${q.s.toFixed(4)})`;
      img.style.zIndex=String(10+q.z);
      const air=1-q.landed,dy=4+air*22,blur=5+air*22,a=(.30-air*.12).toFixed(3);
      img.style.filter=`drop-shadow(0 ${dy.toFixed(1)}px ${blur.toFixed(1)}px rgba(20,8,4,${a}))`;
      img.dataset.phase=q.phase;
      const lab=refs.labelEls[q.id];
      if(lab){
        const o=settings.showLabels?q.label:0;
        const w=(widths[q.id]||size*.2)*q.s;
        const gap=mobile?10:36,lw=labelW[q.id]||160,edge=box.left;
        let right=q.x>=.5,ex=x+(right?1:-1)*w*.36;
        /* la etiqueta va del lado que tenga sitio: nunca fuera de la ventana ni bajo la
           navegación de etapas */
        const roomRight=box.W-(mobile?8:84),roomLeft=mobile?8:Math.max(12,box.W*.37);
        if(right&&edge+ex+gap+lw>roomRight){right=false;ex=x-w*.36}
        else if(!right&&edge+ex-gap-lw<roomLeft){right=true;ex=x+w*.36}
        lab.style.opacity=o.toFixed(3);
        lab.style.visibility=o>0.01?'visible':'hidden';
        lab.style.setProperty('--sp-gap',`${gap}px`);
        if(mobile){
          /* en móvil no hay sitio a los lados: la etiqueta va bajo su pieza, centrada y
             sin salirse de la pantalla */
          const half=w*(ratios[q.id]||.5)/2+4;
          const cx=Math.min(Math.max(x,8-edge+lw/2),box.W-8-edge-lw/2);
          lab.dataset.side='below';
          lab.style.transform=`translate3d(${cx.toFixed(1)}px,${(y+half).toFixed(1)}px,0) translate(-50%,0)`;
        }else{
          lab.dataset.side=right?'right':'left';
          lab.style.transform=`translate3d(${ex.toFixed(1)}px,${y.toFixed(1)}px,0) translate(${right?'0':'-100%'},-50%)`;
        }
      }
    }
    for(const k in refs.stepEls)refs.stepEls[k].setAttribute('aria-current',k===s.stage?'step':'false');
    lastP=raw;
  }

  function frame(){raf=0;if(!mounted)return;const p=progress();if(p!==lastP)render(p)}
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}

  /* ------------------------------------------------------------------ refresh */
  function readPlating(){
    settings=settingsNow();
    if(!settings.enabled)return null;
    const d=M().resolveDish(dishesNow(),settings.dishId);
    if(!d)return null;
    return {dish:d,plating:M().normalizePlating(d.plating)};
  }
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;              // una pasada más nueva ya viene
      const next=readPlating();
      if(!next){if(mounted||document.querySelector('#staged-plating'))unmount();return}
      const sig=JSON.stringify([next.dish.id,next.dish.name,next.plating,settings,brandSlug()]);
      if(mounted&&sig===signature){schedule();return}
      dish=next.dish;plating=next.plating;signature=sig;
      await build();
    }).catch(err=>{console.error('[staged-plating]',err)});
    return chain;
  }

  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{if(mounted){layout();lastP=-1;schedule()}},{passive:true});
  reduced.addEventListener?.('change',()=>{lastP=-1;schedule()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
  document.addEventListener('restaurant:config-applied',refresh);

  window.RestaurantStagedPlating=Object.freeze({
    refresh,goTo,
    /* para el gate y el Studio: lo que se ve, medido en el DOM */
    state(){
      if(!mounted)return {mounted:false};
      const p=progress();
      const pieces=[...section.querySelectorAll('.sp-piece')].map(img=>{
        const r=img.getBoundingClientRect();
        return {id:img.dataset.pieceId,cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,phase:img.dataset.phase};
      });
      const labels=[...section.querySelectorAll('.sp-label')].map(l=>{
        const r=l.getBoundingClientRect();
        return {for:l.dataset.labelFor,side:l.dataset.side,text:l.querySelector('strong')?.textContent||'',
          opacity:+getComputedStyle(l).opacity,left:r.left,right:r.right,top:r.top,bottom:r.bottom};
      });
      return {mounted:true,dishId:dish?.id||'',progress:p,effective:effective(p),
        stage:section.dataset.platingStage,reduced:reduced.matches,layout:section.dataset.layout,pieces,labels};
    },
    stateAt:p=>M().stateAt(p,plating),
    scrollYFor(p){
      if(!section)return 0;
      const r=section.getBoundingClientRect();
      return scrollY+r.top+M().clamp(p)*(r.height-innerHeight);
    },
    mediaNamespace:()=>`project/staged-plating/${brandSlug()}`
  });
  refresh();
})();
