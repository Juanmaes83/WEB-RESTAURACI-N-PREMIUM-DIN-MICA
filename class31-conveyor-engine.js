/* CLASS 31 — CINTA · MOTOR

   Una sección sticky con la carta montada en una cinta vista desde arriba: lamas que
   avanzan entre dos raíles y un plato tras otro. El scroll nativo mueve la cinta; se
   detiene en cada plato y el que queda en el centro da nombre, descripción y precio.

   Todo lo que se mueve lo hace con la misma magnitud (`pos`, en platos): platos y lamas
   avanzan exactamente igual, así la cinta se lee como una sola pieza física.

   Reglas heredadas: scroll nativo con listener pasivo; sticky; OFF desmonta; una pasada
   de refresh a la vez; reduced-motion salta de plato en plato sin desplazamiento.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantConveyorModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 819px)');
  const KEY='modules.conveyor';

  let section=null,settings=null,signature='',mounted=false,refs={},raf=0,lastP=-1,lastActive=-1,io=null,ro=null;
  let urls=[],pool=[],geo=null,passToken=0,chain=Promise.resolve(),last=null;

  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.conveyor);
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const loadImage=src=>new Promise((ok,ko)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>ko(new Error(`image ${src}`));i.src=src});
  const pad=i=>String(i+1).padStart(2,'0');
  const layoutNow=()=>narrow.matches?settings.layout.mobile:settings.layout.desktop;

  /* una lama: fondo claro y una costura curva, como las placas de una cinta de sushi */
  function slatSVG(b){
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">`+
      `<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${b.seam}" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="${b.seam}" stop-opacity=".1"/></linearGradient></defs>`+
      `<rect width="100" height="100" fill="${b.slat}"/><rect width="100" height="100" fill="url(#g)"/>`+
      `<path d="M88 0 Q22 50 88 100" fill="none" stroke="${b.seam}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`+
      `<path d="M92 0 Q26 50 92 100" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function sweep(){document.querySelectorAll('#conveyor').forEach(n=>n.remove())}

  /* ------------------------------------------------------------------ build */
  async function build(){
    sweep();
    const items=settings.items;
    urls=await Promise.all(items.map(s=>resolve(s.image)));
    await Promise.all(urls.map(u=>loadImage(u).catch(()=>null)));
    if(!settingsNow().enabled)return;                       // se apagó mientras cargaba

    const b=settings.belt;
    section=el('section','cv-section');section.id='conveyor';
    section.setAttribute('aria-label',settings.title||'Carta');
    section.style.setProperty('--cv-count',String(items.length));
    section.style.setProperty('--cv-length',`${settings.motion.length}svh`);
    section.style.setProperty('--cv-table',b.table);section.style.setProperty('--cv-ink',b.ink);
    section.style.setProperty('--cv-rail',b.rail);
    const sticky=el('div','cv-sticky');
    const stage=el('div','cv-stage');
    const belt=el('div','cv-belt');
    const slats=el('div','cv-slats');slats.style.backgroundImage=slatSVG(b);
    const plates=el('div','cv-plates');
    const railT=el('div','cv-rail cv-rail-top'),railB=el('div','cv-rail cv-rail-bottom');
    belt.append(slats,plates,railT,railB);
    stage.append(belt);

    const head=el('header','cv-head');
    if(settings.eyebrow)head.append(el('p','cv-eyebrow',settings.eyebrow));
    if(settings.title)head.append(el('h2','cv-title display',settings.title));
    const copy=el('div','cv-copy');copy.setAttribute('aria-live','polite');
    const number=el('p','cv-number'),name=el('h3','cv-name display'),desc=el('p','cv-desc'),price=el('p','cv-price');

    /* CTA: sin enlace abre la reserva del propio sitio (el mismo flujo que «Reservar») */
    const cta=el('a','cv-cta');cta.hidden=!settings.cta.label;
    if(settings.cta.label){cta.textContent=settings.cta.label;cta.href=settings.cta.href||'#reserve'}
    cta.addEventListener('click',e=>{if(settings.cta.href)return;e.preventDefault();document.querySelector('.reserve-open')?.click()});
    const nav=el('div','cv-nav');
    const prev=el('button','cv-step cv-prev','‹'),next=el('button','cv-step cv-next','›');
    prev.type=next.type='button';prev.setAttribute('aria-label','Plato anterior');next.setAttribute('aria-label','Plato siguiente');
    prev.addEventListener('click',()=>goTo((lastActive<0?0:lastActive)-1));
    next.addEventListener('click',()=>goTo((lastActive<0?0:lastActive)+1));
    nav.append(prev,cta,next);
    copy.append(number,name,desc,price,nav);
    sticky.append(stage,head,copy);
    section.append(sticky);
    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    pool=items.map(()=>[]);
    refs={sticky,stage,belt,slats,plates,number,name,desc,price,cta,prev,next};
    measure();
    ro=new ResizeObserver(()=>{measure();lastP=-1;schedule()});ro.observe(stage);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))schedule()},{rootMargin:'100px 0px'});
    io.observe(section);
    mounted=true;lastP=-1;lastActive=-1;
    render(progress());
    document.documentElement.dataset.conveyor='ready';
  }

  function measure(){
    const r=refs.stage.getBoundingClientRect(),L=layoutNow();
    /* la banda no crece más de lo que deja ver `visible` platos a lo ancho: en un móvil
       en vertical la cinta se estrecha en vez de mostrar un único plato gigante */
    const W=Math.max(1,r.width),H=Math.max(1,Math.min(r.height*L.band,W/(settings.motion.pitch*L.visible*.84)));
    geo=M().geometry(W,H,settings);
    const belt=refs.belt.style;
    belt.top=`${(L.y*r.height-H/2).toFixed(2)}px`;belt.height=`${H.toFixed(2)}px`;
    refs.slats.style.backgroundSize=`${geo.slat.toFixed(3)}px 100%`;
    section.style.setProperty('--cv-band',`${H.toFixed(2)}px`);
    section.style.setProperty('--cv-belt-bottom',`${(L.y*r.height+H/2).toFixed(2)}px`);
    section.style.setProperty('--cv-belt-top',`${(L.y*r.height-H/2).toFixed(2)}px`);
  }

  function unmount(){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();ro?.disconnect();io=ro=null;
    section?.remove();section=null;mounted=false;refs={};signature='';pool=[];urls=[];geo=null;sweep();
    document.documentElement.dataset.conveyor='off';
  }

  /* un plato en la cinta: el cuenco de cerámica (si lo hay) y la foto encima */
  function makePlate(i){
    const it=settings.items[i];
    const node=el('div','cv-plate');node.dataset.item=it.id;
    if(it.plate==='ceramic'){
      const dish=el('div','cv-dish');
      dish.style.setProperty('--cv-plate',it.plateColor);dish.style.setProperty('--cv-plate-rim',it.plateRim);
      node.append(dish);
    }
    const img=el('img','cv-food');img.src=urls[i];img.alt='';img.decoding='async';img.draggable=false;
    img.style.setProperty('--cv-scale',String(it.scale*(it.plate==='ceramic'?.74:1)));
    node.append(img);refs.plates.append(node);
    return node;
  }

  /* ------------------------------------------------------------------ render */
  const progress=()=>{
    if(!section)return 0;
    const r=section.getBoundingClientRect(),total=r.height-innerHeight;
    return total>0?M().clamp(-r.top/total):0;
  };
  function effective(p){
    if(!reduced.matches)return p;
    const n=settings.items.length;if(n<2)return 0;
    return M().restAt(Math.round(p*(n-1)),n);
  }
  function render(raw){
    /* mientras se reconstruye (otra carta, otro número de platos) puede llegar un
       fotograma con los ajustes nuevos y los nodos viejos: se espera a la reconstrucción */
    if(!mounted||!geo||pool.length!==settings.items.length)return;
    const m=M(),it=settings.items,n=it.length,s=m.stateAt(effective(raw),n,settings.motion.dwell);
    const places=m.placements(s.pos,n,geo,settings.motion.loop);
    const used=it.map(()=>0),D=geo.D,top=(geo.H-D)/2;
    for(const pl of places){
      const list=pool[pl.i];let node=list[used[pl.i]];
      if(!node){node=makePlate(pl.i);list.push(node)}
      used[pl.i]++;
      node.style.width=node.style.height=`${D.toFixed(2)}px`;
      node.style.transform=`translate3d(${(pl.x-D/2).toFixed(2)}px,${top.toFixed(2)}px,0)`;
      node.style.visibility='visible';node.dataset.copy=String(pl.copy);
    }
    pool.forEach((list,i)=>{for(let k=used[i];k<list.length;k++)list[k].style.visibility='hidden'});
    refs.slats.style.backgroundPositionX=`${m.slatOffset(s.pos,geo).toFixed(3)}px`;
    section.dataset.progress=raw.toFixed(4);section.dataset.active=it[s.active].id;section.dataset.moving=s.e>0&&s.e<1?'1':'0';
    if(s.active!==lastActive){
      const a=it[s.active];
      refs.number.textContent=`${pad(s.active)} / ${pad(n-1)}`;
      refs.name.textContent=a.name;refs.desc.textContent=a.desc;refs.price.textContent=a.price;refs.price.hidden=!a.price;
      refs.prev.disabled=s.active===0;refs.next.disabled=s.active===n-1;
      lastActive=s.active;
    }
    last={...s};lastP=raw;
  }
  function frame(){raf=0;if(!mounted)return;const p=progress();if(p!==lastP)render(p)}
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}

  function scrollYFor(p){
    if(!section)return 0;
    const r=section.getBoundingClientRect();
    return scrollY+r.top+M().clamp(p)*(r.height-innerHeight);
  }
  function goTo(i){
    if(!section)return;
    const n=settings.items.length,k=Math.max(0,Math.min(n-1,i));
    scrollTo({top:scrollYFor(M().restAt(k,n)),behavior:reduced.matches?'instant':'smooth'});
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      settings=settingsNow();
      if(!M().ready(settings)){if(mounted||document.querySelector('#conveyor'))unmount();return}
      const sig=JSON.stringify([settings,brandSlug()]);
      if(mounted&&sig===signature){schedule();return}
      signature=sig;
      await build();
    }).catch(err=>{console.error('[conveyor]',err);signature=''});
    return chain;
  }

  addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener?.('change',()=>{lastP=-1;schedule()});
  narrow.addEventListener?.('change',()=>{if(mounted){measure();lastP=-1;schedule()}});
  document.addEventListener('restaurant:config-applied',refresh);

  window.RestaurantConveyor=Object.freeze({
    refresh,goTo,scrollYFor,
    stateAt:p=>M().stateAt(p,settings?.items.length||0,settings?.motion.dwell),
    state(){
      if(!mounted)return {mounted:false};
      const p=progress(),br=refs.belt.getBoundingClientRect();
      return {mounted:true,progress:p,effective:effective(p),reduced:reduced.matches,count:settings.items.length,
        pos:last.pos,active:section.dataset.active,activeIndex:last.active,moving:section.dataset.moving==='1',
        number:refs.number.textContent,name:refs.name.textContent,price:refs.price.textContent,
        cta:refs.cta.hidden?null:refs.cta.textContent,loop:settings.motion.loop,
        geometry:{D:geo.D,step:geo.step,slat:geo.slat,centerX:br.left+geo.cx,centerY:br.top+br.height/2},
        belt:{left:br.left,top:br.top,w:br.width,h:br.height},
        slatOffset:parseFloat(refs.slats.style.backgroundPositionX)||0};
    },
    /* cada plato tal y como está en pantalla — el gate mide la cinta desde aquí */
    plates:()=>pool.flatMap((list,i)=>list.filter(n=>n.style.visibility!=='hidden').map(n=>{
      const r=n.getBoundingClientRect(),img=n.querySelector('.cv-food');
      return {i,id:settings.items[i].id,copy:+n.dataset.copy,x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,
        src:img.currentSrc||img.src,ready:img.complete&&img.naturalWidth>0,ceramic:!!n.querySelector('.cv-dish')};
    })),
    mediaNamespace:()=>`project/conveyor/${brandSlug()}`
  });
  refresh();
})();
