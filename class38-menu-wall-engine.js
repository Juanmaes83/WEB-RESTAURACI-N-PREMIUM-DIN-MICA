/* CLASS 38 — MURO DE LA CARTA · MOTOR

   La carta entera como un muro de platos (referencia: el «archive wall» del prompt
   street-drop). Filas y columnas de figuras; cualquier fila o columna se arrastra y da la
   vuelta sin fin. Al pasar el ratón por un plato, su foto cambia por la segunda vista y
   sale una etiqueta blanca con nombre y precio. Un clic (o un toque) abre la ficha
   compartida (Class 21), desde la que se pide si el Pedido (Class 32) está activo.

   Mecánica (de la referencia):
     · el arrastre empieza a más de 6 px y el eje dominante decide si se mueve la fila o
       la columna de la figura cogida;
     · mientras se sujeta, la línea sigue al puntero con un muelle rígido y da la vuelta
       sin fin (la figura que sale por un borde asoma por el otro);
     · al soltar, la velocidad de los últimos 100 ms proyecta el aterrizaje, siempre en
       una celda entera, y un muelle blando la lleva hasta allí;
     · coger otra línea mientras una se asienta la deja primero en su sitio;
     · mientras algo se mueve, no hay segunda vista ni etiqueta.
   Teclado: cada figura es un botón; las flechas mueven su fila (← →) o su columna (↑ ↓)
   y el foco va con el plato. Táctil: sólo se captura el arrastre horizontal; el vertical
   desplaza la página y el toque abre la ficha; sin etiqueta. Movimiento reducido: las
   líneas saltan, sin muelle.

   Las figuras son nodos fijos que se recolocan con transform: al consolidar un
   movimiento se reordenan los nodos, nunca se cambia la foto de un nodo (sin parpadeos).
   Cada nodo lleva una copia gemela para asomar por el borde opuesto.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, fotos y textos llegan de `modules.menuWall` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantMenuWallModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.menuWall';

  let section=null,settings=null,signature='',mounted=false,refs={},io=null,near=null,ro=null;
  let passToken=0,chain=Promise.resolve(),urls=[],wantHover=false,hoverLoaded=new Set();
  let nodes=[],rows=0,cols=0,cell=100,visible=1;
  /* la línea que se mueve: {axis:'x'|'y', line, x, v, target, held, done} */
  let motion=null,raf=0,lastT=0,gesture=null,suppressClick=false,hovered=null,lastPointer=null,spotLock=null;

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,name:names[d.id].name||d.name,meta:names[d.id].meta||d.meta}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.menuWall,dishes());
  const brandName=()=>String(cfg()?.get?.('brand.name')||window.RestaurantDefaults?.brand?.name||'');
  const brandSlug=()=>brandName().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const wrap=(v,n)=>((v%n)+n)%n;

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','mw-section');section.id='menu-wall';section.setAttribute('aria-labelledby','mw-title');
    const head=el('div','mw-head');
    const eyebrow=el('p','mw-eyebrow'),title=el('h2','mw-title'),lead=el('p','mw-lead'),hint=el('p','mw-hint');title.id='mw-title';
    head.append(eyebrow,title,lead,hint);
    const viewport=el('div','mw-viewport');viewport.setAttribute('role','group');
    const grid=el('div','mw-grid');
    const tag=el('div','mw-tag');tag.setAttribute('aria-hidden','true');
    const tagName=el('span','mw-tag-name'),tagPrice=el('span','mw-tag-price');tag.append(tagName,tagPrice);
    viewport.append(grid,tag);
    const live=el('p','mw-live');live.setAttribute('aria-live','polite');
    section.append(head,viewport,live);
    refs={head,eyebrow,title,lead,hint,viewport,grid,tag,tagName,tagPrice,live};

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    viewport.addEventListener('pointerdown',onDown);
    viewport.addEventListener('pointermove',onMove);
    viewport.addEventListener('pointerup',onUp);
    viewport.addEventListener('pointercancel',onCancel);
    /* en táctil el navegador captura el puntero en la figura tocada; al pasar la captura al
       muro, la figura la pierde y ese aviso sube hasta aquí: sólo cuenta si la pierde el muro */
    viewport.addEventListener('lostpointercapture',e=>{if(e.target===viewport&&gesture&&gesture.id===e.pointerId&&gesture.axis)onCancel(e)});
    viewport.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!gesture&&!locked(e))setHover(null)});
    viewport.addEventListener('click',onClick,true);
    viewport.addEventListener('keydown',onKey);
    viewport.addEventListener('dragstart',e=>e.preventDefault());
    ro=new ResizeObserver(()=>{if(mounted)layout()});ro.observe(viewport);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section.classList.add('is-in');io?.disconnect()}},{threshold:.15});
    io.observe(section);
    /* las segundas vistas sólo se piden cuando el muro se acerca a la pantalla */
    near=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){wantHover=true;near?.disconnect();loadHovers()}},{rootMargin:'500px 0px'});
    near.observe(section);
    mounted=true;
    root.dataset.menuWall='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;lastT=0;io?.disconnect();io=null;near?.disconnect();near=null;ro?.disconnect();ro=null;
    section?.remove();section=null;mounted=false;refs={};nodes=[];motion=null;gesture=null;hovered=null;wantHover=false;hoverLoaded=new Set();
    if(!quiet){signature='';root.dataset.menuWall='off'}
  }

  /* ------------------------------------------------------------------ textos y figuras */
  function paintTexts(){
    const s=settings;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.hint.textContent=coarse.matches?s.hint.touch:s.hint.pointer;
    refs.viewport.setAttribute('aria-label',[s.title,coarse.matches?s.hint.touch:s.hint.pointer].filter(Boolean).join('. '));
    const st=section.style;
    s.wall.ground?st.setProperty('--mw-ground',s.wall.ground):st.removeProperty('--mw-ground');
    s.wall.ink?st.setProperty('--mw-ink',s.wall.ink):st.removeProperty('--mw-ink');
    st.setProperty('--mw-tag',s.wall.tag);
    section.classList.toggle('no-price',!s.showPrice);
  }
  function figure(it,i,ghost){
    const b=el(ghost?'div':'button',ghost?'mw-cell mw-ghost':'mw-cell');
    if(ghost){b.setAttribute('aria-hidden','true')}
    else{b.type='button';b.setAttribute('aria-label',[it.label,settings.showPrice?it.price:'',it.dishId?settings.labels.open:''].filter(Boolean).join(' · '))}
    b.dataset.mwItem=it.id;
    const fig=el('span','mw-fig');
    const front=el('img','mw-front');front.alt='';front.decoding='async';front.loading='lazy';front.draggable=false;front.src=urls[i].image;
    fig.append(front);
    if(it.hover){const back=el('img','mw-back');back.alt='';back.decoding='async';back.draggable=false;
      if(wantHover&&urls[i].hover)back.src=urls[i].hover;fig.append(back);b.classList.add('has-back')}
    b.append(el('span','mw-shadow'),fig);
    return b;
  }
  function paintWall(){
    const s=settings,order=M().arrange(s.items.length,s.grid.rows,s.grid.cols);
    rows=s.grid.rows;cols=s.grid.cols;motion=null;hovered=null;
    refs.grid.replaceChildren();
    nodes=order.map((line,r)=>line.map((i,c)=>{
      const it=s.items[i],main=figure(it,i,false),ghost=figure(it,i,true);
      main.dataset.mwRow=String(r);main.dataset.mwCol=String(c);
      refs.grid.append(main,ghost);
      return {i,main,ghost};
    }));
    layout();
  }
  /* tamaño de celda: en escritorio caben todas las columnas (con un mínimo); en móvil,
     unas tres por fila y el resto aparece al arrastrar la fila */
  function layout(){
    if(!refs.viewport)return;
    const w=Math.max(1,refs.viewport.clientWidth);
    const per=w<700?Math.min(cols,3.15):Math.min(cols,Math.max(3,w/128));
    cell=Math.max(1,w/per);visible=w/cell;
    const st=section.style;
    st.setProperty('--mw-cell',`${cell.toFixed(2)}px`);
    refs.grid.style.width=`${(cell*cols).toFixed(1)}px`;
    refs.grid.style.height=`${(cell*rows).toFixed(1)}px`;
    refs.viewport.style.height=`${(cell*rows).toFixed(1)}px`;
    paint();
  }
  const put=(n,x,y)=>{n.style.transform=`translate3d(${(x*cell).toFixed(2)}px,${(y*cell).toFixed(2)}px,0)`};
  function paint(){
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const n=nodes[r]?.[c];if(!n)continue;
      let x=c,y=r,g=null;
      if(motion&&motion.axis==='x'&&motion.line===r){const p=M().place(c,motion.x,cols);x=p.p;g=p.clone===null?null:[p.clone,r]}
      else if(motion&&motion.axis==='y'&&motion.line===c){const p=M().place(r,motion.x,rows);y=p.p;g=p.clone===null?null:[c,p.clone]}
      put(n.main,x,y);
      if(g){put(n.ghost,g[0],g[1]);n.ghost.classList.add('is-on')}else n.ghost.classList.remove('is-on');
    }
    if(hovered)placeTag();
  }

  /* ------------------------------------------------------------------ segunda vista y etiqueta */
  function loadHovers(){
    if(!mounted)return;
    nodes.flat().forEach(n=>[n.main,n.ghost].forEach(b=>{const im=b.querySelector('.mw-back');const u=urls[n.i]?.hover;
      if(im&&u&&!im.getAttribute('src')){im.src=u;hoverLoaded.add(u)}}));
  }
  const cellOf=b=>{if(!b)return null;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(nodes[r][c].main===b)return {r,c};return null};
  function setHover(b){
    if(b&&(motion||gesture?.axis||coarse.matches))b=null;
    if(b===hovered)return;
    hovered?.classList.remove('is-hover');
    hovered=b||null;
    if(!hovered){refs.tag.classList.remove('is-on');section.dataset.hover='';return}
    if(!wantHover){wantHover=true;loadHovers()}
    hovered.classList.add('is-hover');
    const it=settings.items[nodesFlat().find(n=>n.main===hovered).i];
    refs.tagName.textContent=it.label;
    refs.tagPrice.textContent=settings.showPrice?it.price:'';refs.tagPrice.hidden=!(settings.showPrice&&it.price);
    section.dataset.hover=it.id;
    placeTag();refs.tag.classList.add('is-on');
  }
  const nodesFlat=()=>nodes.flat();
  function placeTag(){
    const at=cellOf(hovered);if(!at)return;
    const side=M().tagSide(at.c,visible);
    refs.tag.dataset.side=side;
    const x=side==='right'?(at.c+.94)*cell:(at.c+.06)*cell,y=(at.r+.5)*cell;
    refs.tag.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }
  /* tras un movimiento, el ratón puede haber quedado encima de otra figura */
  function rehover(){
    if(!lastPointer||coarse.matches||motion||gesture)return;
    const hit=document.elementFromPoint(lastPointer.x,lastPointer.y)?.closest?.('.mw-cell:not(.mw-ghost)');
    setHover(hit&&refs.grid.contains(hit)?hit:null);
  }

  /* ------------------------------------------------------------------ movimiento */
  function schedule(){if(!raf&&mounted)raf=requestAnimationFrame(frame)}
  function frame(t){
    raf=0;if(!mounted||!motion){lastT=0;return}
    const dt=lastT?Math.min(64,t-lastT)/1000:1/60;lastT=t;
    if(motion.held){
      if(reduced.matches){motion.x=motion.target;motion.v=0}
      else{const s=M().spring(motion.x,motion.v,motion.target,M().HOLD,dt);motion.x=s.x;motion.v=s.v}
    }else{
      const s=M().spring(motion.x,motion.v,motion.target,M().SETTLE,dt);motion.x=s.x;motion.v=s.v;
      if(s.done){paint();consolidate();return}
    }
    paint();schedule();
  }
  /* la línea llega a su celda: los nodos de esa línea se reordenan y el movimiento acaba */
  function consolidate(){
    if(!motion)return;
    const {axis,line}=motion,k=Math.round(motion.target);
    if(axis==='x'){const old=nodes[line].slice();nodes[line]=old.map((_,c)=>old[wrap(c-k,cols)])}
    else{const old=nodes.map(row=>row[line]);nodes.forEach((row,r)=>{row[line]=old[wrap(r-k,rows)]})}
    nodes.forEach((row,r)=>row.forEach((n,c)=>{n.main.dataset.mwRow=String(r);n.main.dataset.mwCol=String(c)}));
    motion=null;lastT=0;
    section.classList.remove('is-moving');
    paint();
    if(k)refs.live.textContent='';
    rehover();
  }
  /* deja en su sitio la línea que se movía (al coger otra, o al apagar) */
  function finish(){
    if(!motion)return;
    motion.target=Math.round(motion.held?motion.x:motion.target);motion.x=motion.target;motion.v=0;
    consolidate();
  }
  function start(axis,line,from=0){
    if(motion&&(motion.axis!==axis||motion.line!==line))finish();
    if(!motion)motion={axis,line,x:from,v:0,target:from,held:false};
    section.classList.add('is-moving');setHover(null);
    return motion;
  }
  /* mover `steps` celdas una línea (teclado, Studio, prueba) */
  function shift(axis,line,steps){
    if(!mounted||!steps)return false;
    const n=axis==='x'?rows:cols;if(line<0||line>=n)return false;
    if(gesture?.axis)return false;
    const m=start(axis,line);
    m.held=false;m.target=Math.round(m.target)+Math.round(steps);
    if(reduced.matches){m.x=m.target;m.v=0;consolidate();return true}
    schedule();return true;
  }

  /* ------------------------------------------------------------------ puntero */
  /* tras «Ver en el muro» la página se desplaza bajo un ratón quieto: los avisos de
     puntero que provoca ese desplazamiento no deben borrar el plato señalado; el primer
     movimiento real del ratón (más de 4 px) devuelve el control */
  function locked(e){
    if(!spotLock)return false;
    if(performance.now()<spotLock.until&&(spotLock.x===null||Math.hypot(e.clientX-spotLock.x,e.clientY-spotLock.y)<4)){if(spotLock.x===null)spotLock.x=e.clientX,spotLock.y=e.clientY;return true}
    spotLock=null;return false;
  }
  const local=e=>{const r=refs.grid.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  function onDown(e){
    if(e.button!==0||gesture)return;
    const p=local(e),r=Math.floor(p.y/cell),c=Math.floor(p.x/cell);
    if(r<0||r>=rows)return;
    gesture={id:e.pointerId,type:e.pointerType,x0:e.clientX,y0:e.clientY,r,c:wrap(c,cols),axis:'',base:0,samples:[]};
    lastPointer={x:e.clientX,y:e.clientY};
  }
  function onMove(e){
    if(e.pointerType==='mouse'&&locked(e))return;
    if(e.pointerType==='mouse')lastPointer={x:e.clientX,y:e.clientY};
    if(!gesture||e.pointerId!==gesture.id){
      if(e.pointerType==='mouse'&&!gesture){const b=e.target.closest?.('.mw-cell:not(.mw-ghost)');setHover(b&&refs.grid.contains(b)?b:null)}
      return;
    }
    const dx=e.clientX-gesture.x0,dy=e.clientY-gesture.y0;
    if(!gesture.axis){
      const a=M().axisOf(dx,dy);if(!a)return;
      /* en táctil, el gesto vertical es del navegador: la página se desplaza */
      if(a==='y'&&gesture.type!=='mouse'){gesture=null;return}
      gesture.axis=a;
      const line=a==='x'?gesture.r:gesture.c;
      const m=start(a,line,motion&&motion.axis===a&&motion.line===line?motion.x:0);
      m.held=true;gesture.base=m.x;gesture.line=line;
      try{refs.viewport.setPointerCapture(e.pointerId)}catch{}
    }
    const d=(gesture.axis==='x'?dx:dy)/cell;
    motion.target=gesture.base+d;
    const now=performance.now();gesture.samples.push({t:now,x:motion.target});
    gesture.samples=gesture.samples.filter(s=>now-s.t<=160);
    schedule();
  }
  function release(e,throwIt){
    const g=gesture;gesture=null;
    if(!g?.axis||!motion)return;
    suppressClick=true;setTimeout(()=>{suppressClick=false},0);
    try{refs.viewport.releasePointerCapture(e.pointerId)}catch{}
    const v=throwIt?M().velocity(g.samples,performance.now()):0;
    motion.held=false;
    motion.target=M().landing(throwIt?motion.target:motion.x,v);
    motion.thrown=v;
    if(reduced.matches){motion.x=motion.target;motion.v=0;consolidate();return}
    schedule();
  }
  function onUp(e){if(gesture&&e.pointerId===gesture.id){if(gesture.axis)release(e,true);else gesture=null}}
  function onCancel(e){if(gesture&&e.pointerId===gesture.id){if(gesture.axis)release(e,false);else gesture=null}}
  function onClick(e){
    const b=e.target.closest?.('.mw-cell:not(.mw-ghost)');
    if(suppressClick||motion){e.preventDefault();e.stopPropagation();return}
    if(!b||!refs.grid.contains(b))return;
    const n=nodesFlat().find(x=>x.main===b),it=n&&settings.items[n.i];
    if(it?.dishId&&window.RestaurantProductDetail?.open){
      window.RestaurantProductDetail.open(it.dishId);
      refs.live.textContent=it.label;
    }
  }
  function onKey(e){
    const b=e.target.closest?.('.mw-cell:not(.mw-ghost)');if(!b)return;
    const at=cellOf(b);if(!at)return;
    const k={ArrowLeft:['x',at.r,-1],ArrowRight:['x',at.r,1],ArrowUp:['y',at.c,-1],ArrowDown:['y',at.c,1]}[e.key];
    if(!k)return;
    e.preventDefault();
    if(motion&&!motion.held)finish();
    if(shift(...k)){
      const it=settings.items[nodesFlat().find(x=>x.main===b).i];
      refs.live.textContent=`${it.label}`;
    }
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#menu-wall'))unmount();return}
      const sig=JSON.stringify([next,coarse.matches]);
      if(mounted&&sig===signature)return;
      const resolved=await Promise.all(next.items.map(async it=>({image:await resolve(it.image),hover:await resolve(it.hover)})));
      if(token!==passToken)return;
      settings=next;signature=sig;urls=resolved;
      if(!mounted)build();
      paintTexts();
      paintWall();
      if(wantHover)loadHovers();
    }).catch(err=>{console.error('[menu-wall]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  coarse.addEventListener?.('change',soon);

  window.RestaurantMenuWall=Object.freeze({
    refresh,
    /* mover una fila ('x') o columna ('y') `steps` celdas */
    shift:(axis,line,steps)=>shift(axis,line,steps),
    /* lleva la vista al muro y señala la primera figura de ese plato (para el Studio) */
    spot(itemId){
      if(!mounted)return false;
      const n=nodesFlat().find(x=>settings.items[x.i]?.id===itemId);
      section.scrollIntoView({behavior:'instant',block:'start'});
      if(!n)return false;
      n.main.focus({preventScroll:true});
      n.main.classList.remove('is-spot');void n.main.offsetWidth;n.main.classList.add('is-spot');
      if(!coarse.matches){setHover(n.main);spotLock={x:null,y:null,until:performance.now()+4000}}
      return true;
    },
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const r=refs.viewport.getBoundingClientRect(),g=refs.grid.getBoundingClientRect();
      const at=cellOf(hovered);
      return {mounted:true,rows,cols,cell,visible,count:settings.items.length,
        order:nodes.map(row=>row.map(n=>settings.items[n.i].id)),
        moving:!!motion,motion:motion?{axis:motion.axis,line:motion.line,x:motion.x,target:motion.target,held:motion.held,thrown:motion.thrown||0}:null,
        hover:hovered?{id:settings.items[nodesFlat().find(n=>n.main===hovered).i].id,r:at?.r,c:at?.c,
          name:refs.tagName.textContent,price:refs.tagPrice.hidden?'':refs.tagPrice.textContent,side:refs.tag.dataset.side,
          tagShown:refs.tag.classList.contains('is-on')}:null,
        hoverLoaded:[...hoverLoaded],
        viewport:{left:r.left,top:r.top,w:r.width,h:r.height},grid:{left:g.left,top:g.top,w:g.width,h:g.height},
        reduced:reduced.matches,coarse:coarse.matches,inView:section.classList.contains('is-in'),
        title:settings.title,hint:refs.hint.textContent,showPrice:settings.showPrice,
        items:settings.items.map((it,i)=>({id:it.id,dishId:it.dishId,label:it.label,price:it.price,image:urls[i]?.image||'',hover:urls[i]?.hover||''}))};
    },
    mediaNamespace:()=>`project/menu-wall/${brandSlug()}`
  });
  refresh();
})();
