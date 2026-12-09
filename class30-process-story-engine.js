/* CLASS 30 — RELATO DE PROCESO · MOTOR

   Una sección sticky con el proceso de un plato en etapas numeradas. Cada etapa trae
   su propia foto; el motor las REGISTRA (el protagonista queda en el mismo punto y al
   mismo tamaño en pantalla) y funde de una a otra con el scroll nativo, mientras la
   luz de la escena (calidez, exposición, viñeta) viaja de etapa en etapa.

   Reglas heredadas: scroll nativo con listener pasivo; sticky; OFF desmonta; una
   pasada de refresh a la vez; reduced-motion salta de etapa en etapa sin fundido.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantProcessStoryModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 819px)');
  const KEY='modules.processStory';

  let section=null,settings=null,signature='',mounted=false,refs={},raf=0,lastP=-1,lastActive=-1,io=null,ro=null;
  let shots=[],plates=[],sizes=[],stageBox={w:1,h:1},passToken=0,chain=Promise.resolve(),last=null;

  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.processStory);
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const loadImage=src=>new Promise((ok,ko)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>ko(new Error(`image ${src}`));i.src=src});
  const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
  const mixHex=(a,b,t)=>{const A=rgb(a),B=rgb(b);return `rgb(${A.map((x,i)=>Math.round(x+(B[i]-x)*t)).join(',')})`};
  const pad=i=>String(i+1).padStart(2,'0');
  const frameNow=()=>narrow.matches?settings.frame.mobile:settings.frame.desktop;

  function sweep(){document.querySelectorAll('#process-story').forEach(n=>n.remove())}

  /* ------------------------------------------------------------------ build */
  async function build(){
    sweep();
    const st=settings.stages,n=st.length;
    const urls=await Promise.all(st.map(s=>resolve(s.image)));
    const imgs=await Promise.all(urls.map(loadImage));
    if(!settingsNow().enabled)return;                       // se apagó mientras cargaba

    section=el('section','ps-section');section.id='process-story';
    section.setAttribute('aria-label',settings.title||'Proceso');
    section.style.setProperty('--ps-count',String(n));
    const sticky=el('div','ps-sticky');
    const stage=el('div','ps-stage');
    const mediaBox=el('div','ps-media');
    /* cada etapa es una PLACA a pantalla completa (su color de fondo + su foto): el
       fundido es de placa a placa, así el borde difuminado de una foto pequeña nunca
       se ve como un hueco sobre la etapa anterior */
    plates=[];
    shots=imgs.map((img,i)=>{
      const plate=el('div','ps-plate');plate.style.backgroundColor=st[i].bg;plate.dataset.stage=st[i].id;
      const s=el('img','ps-shot');s.src=img.src;s.alt='';s.decoding='async';s.draggable=false;s.dataset.stage=st[i].id;
      if(settings.motion.feather>0){
        const f=`radial-gradient(closest-side, #000 ${Math.round((1-2*settings.motion.feather)*100)}%, transparent 100%)`;
        s.style.maskImage=s.style.webkitMaskImage=f;
      }
      plate.append(s);mediaBox.append(plate);plates.push(plate);return s;
    });
    sizes=imgs.map(i=>({w:i.naturalWidth,h:i.naturalHeight}));
    const warm=el('div','ps-light ps-warm'),cool=el('div','ps-light ps-cool'),vig=el('div','ps-light ps-vignette');
    stage.append(mediaBox,warm,cool,vig);

    const head=el('header','ps-head');
    if(settings.eyebrow)head.append(el('p','ps-eyebrow',settings.eyebrow));
    if(settings.title)head.append(el('h2','ps-title',settings.title));
    const copy=el('div','ps-copy');copy.setAttribute('aria-live','polite');
    const kicker=el('p','ps-kicker'),title=el('h3','ps-stitle display'),text=el('p','ps-text');
    /* CTA: sin enlace abre la reserva del propio sitio (el mismo flujo que «Reservar») */
    const cta=el('a','ps-cta');cta.hidden=true;
    cta.addEventListener('click',e=>{if(settings.cta.href)return;e.preventDefault();document.querySelector('.reserve-open')?.click()});
    copy.append(kicker,title,text,cta);
    const number=el('p','ps-number display');number.setAttribute('aria-hidden','true');
    const rail=el('ol','ps-rail');rail.setAttribute('aria-label','Etapas');
    const dots=st.map((s,i)=>{
      const li=el('li'),b=el('button','ps-dot');b.type='button';b.dataset.psGo=String(i);
      b.setAttribute('aria-label',`${pad(i)} · ${s.title||s.kicker||s.id}`);b.append(el('span','',pad(i)));
      b.addEventListener('click',()=>goTo(i));li.append(b);rail.append(li);return b;
    });
    sticky.append(stage,head,copy,number,rail);
    section.append(sticky);
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    refs={sticky,stage,mediaBox,warm,cool,vig,kicker,title,text,cta,number,dots};
    measure();
    ro=new ResizeObserver(()=>{measure();lastP=-1;schedule()});ro.observe(stage);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))schedule()},{rootMargin:'100px 0px'});
    io.observe(section);
    mounted=true;lastP=-1;lastActive=-1;
    render(progress());
    document.documentElement.dataset.processStory='ready';
  }
  function measure(){const r=refs.stage.getBoundingClientRect();stageBox={w:Math.max(1,r.width),h:Math.max(1,r.height)}}

  function unmount(){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();ro?.disconnect();io=ro=null;
    section?.remove();section=null;mounted=false;refs={};signature='';shots=[];plates=[];sizes=[];sweep();
    document.documentElement.dataset.processStory='off';
  }

  /* ------------------------------------------------------------------ render */
  const progress=()=>{
    if(!section)return 0;
    const r=section.getBoundingClientRect(),total=r.height-innerHeight;
    return total>0?M().clamp(-r.top/total):0;
  };
  function effective(p){
    if(!reduced.matches)return p;
    const n=settings.stages.length;if(n<2)return 0;
    return M().restAt(Math.round(p*(n-1)),n);
  }
  function placeShot(i,scale,opacity,z){
    const m=M(),fr=frameNow(),st=settings.stages[i];
    const pl=m.place(st.anchor,sizes[i],stageBox,fr,settings.motion.register);
    const s=shots[i],ox=fr.x*stageBox.w-pl.left,oy=fr.y*stageBox.h-pl.top;
    s.style.width=`${pl.w}px`;s.style.height=`${pl.h}px`;
    s.style.transformOrigin=`${ox}px ${oy}px`;
    s.style.transform=`translate3d(${pl.left}px,${pl.top}px,0) scale(${scale})`;
    const p=plates[i];p.style.opacity=String(opacity);p.style.zIndex=String(z);p.style.visibility=opacity>0?'visible':'hidden';
  }
  function render(raw){
    if(!mounted)return;
    const m=M(),st=settings.stages,n=st.length,s=m.stateAt(effective(raw),n);
    const A=st[s.from],B=st[s.to],moving=s.e>0&&s.e<1;
    const b=reduced.matches?1:m.breath(s.e,settings.motion.push);
    shots.forEach((_,i)=>{
      if(i===s.from)placeShot(i,b,s.e>=1?0:1,1);
      else if(i===s.to)placeShot(i,b,s.e,2);
      else {plates[i].style.opacity='0';plates[i].style.visibility='hidden'}
    });
    const L=m.lightLayers(m.lightAt(A.light,B.light,s.e));
    refs.mediaBox.style.filter=`brightness(${L.brightness}) saturate(${L.saturate})`;
    refs.warm.style.opacity=String(L.warm);refs.cool.style.opacity=String(L.cool);refs.vig.style.opacity=String(L.vignette);
    section.style.backgroundColor=mixHex(A.bg,B.bg,s.e);
    section.style.color=s.e<.5?A.ink:B.ink;
    section.dataset.progress=raw.toFixed(4);section.dataset.active=st[s.active].id;section.dataset.moving=moving?'1':'0';
    if(s.active!==lastActive){
      const it=st[s.active];
      refs.number.textContent=pad(s.active);
      refs.kicker.textContent=it.kicker;refs.title.textContent=it.title;refs.text.textContent=it.text;
      const last=s.active===n-1&&settings.cta.label;
      refs.cta.hidden=!last;if(last){refs.cta.textContent=settings.cta.label;refs.cta.href=settings.cta.href||'#reserve'}
      refs.dots.forEach((d,i)=>{if(i===s.active)d.setAttribute('aria-current','step');else d.removeAttribute('aria-current')});
      lastActive=s.active;
    }
    last={...s,light:L};lastP=raw;
  }
  function frame(){raf=0;if(!mounted)return;const p=progress();if(p!==lastP)render(p)}
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}

  function scrollYFor(p){
    if(!section)return 0;
    const r=section.getBoundingClientRect();
    return scrollY+r.top+M().clamp(p)*(r.height-innerHeight);
  }
  function goTo(i){if(section)scrollTo({top:scrollYFor(M().restAt(i,settings.stages.length)),behavior:reduced.matches?'instant':'smooth'})}

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      settings=settingsNow();
      if(!M().ready(settings)){if(mounted||document.querySelector('#process-story'))unmount();return}
      const sig=JSON.stringify([settings,brandSlug()]);
      if(mounted&&sig===signature){schedule();return}
      signature=sig;
      await build();
    }).catch(err=>{console.error('[process-story]',err);signature=''});
    return chain;
  }

  addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener?.('change',()=>{lastP=-1;schedule()});
  narrow.addEventListener?.('change',()=>{lastP=-1;schedule()});
  document.addEventListener('restaurant:config-applied',refresh);

  window.RestaurantProcessStory=Object.freeze({
    refresh,goTo,scrollYFor,
    stateAt:p=>M().stateAt(p,settings?.stages.length||0),
    state(){
      if(!mounted)return {mounted:false};
      const p=progress(),fr=frameNow(),sr=refs.stage.getBoundingClientRect();
      return {mounted:true,progress:p,effective:effective(p),reduced:reduced.matches,count:settings.stages.length,
        active:section.dataset.active,k:last.k,t:last.t,e:last.e,from:last.from,to:last.to,light:last.light,
        number:refs.number.textContent,title:refs.title.textContent,cta:refs.cta.hidden?null:refs.cta.textContent,
        bg:section.style.backgroundColor,register:settings.motion.register,
        frame:{x:sr.left+fr.x*sr.width,y:sr.top+fr.y*sr.height,size:fr.size*Math.min(sr.width,sr.height)},
        stage:{left:sr.left,top:sr.top,w:sr.width,h:sr.height}};
    },
    /* cada foto tal y como está en pantalla — el gate calcula el registro desde aquí */
    shots:()=>shots.map((s,i)=>{const r=s.getBoundingClientRect();return {id:settings.stages[i].id,
      opacity:+getComputedStyle(plates[i]).opacity,visible:plates[i].style.visibility!=='hidden',rect:{left:r.left,top:r.top,w:r.width,h:r.height},
      anchor:settings.stages[i].anchor}}),
    mediaNamespace:()=>`project/process-story/${brandSlug()}`
  });
  refresh();
})();
