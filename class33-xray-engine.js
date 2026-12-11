/* CLASS 33 — RAYOS X · MOTOR

   Una sección con una foto grande. Una lente circular sigue al cursor (en móvil, se
   coloca donde tocas) y deja ver debajo la foto de DENTRO, alineada con la de fuera: el
   corte del plato o la cocina detrás de la sala. Sin foto de dentro, la lente revela la
   misma foto con otra mirada (radiografía o calor). El titular entra palabra a palabra.

   Accesible: «Ver dentro» destapa la foto entera; con teclado, la lente se mueve con las
   flechas. Con movimiento reducido no hay lente que persiga: sólo el conmutador.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, fotos y textos llegan de `modules.xray` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantXrayModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.xray';

  let section=null,settings=null,signature='',mounted=false,refs={},active=0,full=false,raf=0,io=null;
  let cur={x:0,y:0,r:0},target={x:0,y:0,r:0},box={w:1,h:1},passToken=0,painted='',chain=Promise.resolve(),srcs={outer:'',inner:''};

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,name:names[d.id].name||d.name,meta:names[d.id].meta||d.meta}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.xray,dishes());
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }

  /* dos miradas para cuando no hay foto de dentro; la foto se pasa a luminancia y se
     recolorea con una tabla (la misma imagen: alineada por construcción) */
  const FILTERS=`<svg class="xr-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <filter id="xr-f-radiografia" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="table" tableValues=".93 .52 .1 .02"/><feFuncG type="table" tableValues="1 .82 .34 .07"/><feFuncB type="table" tableValues="1 .97 .58 .17"/></feComponentTransfer>
    </filter>
    <filter id="xr-f-calor" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="table" tableValues=".05 .42 .92 1 1"/><feFuncG type="table" tableValues="0 .02 .28 .78 1"/><feFuncB type="table" tableValues=".22 .58 .18 .02 .86"/></feComponentTransfer>
    </filter></svg>`;

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','xr-section');section.id='xray';section.setAttribute('aria-labelledby','xr-title');
    section.innerHTML=FILTERS;
    const wrap=el('div','xr-wrap');
    const head=el('header','xr-head'),eyebrow=el('p','xr-eyebrow'),title=el('h2','xr-title'),lead=el('p','xr-lead');
    title.id='xr-title';head.append(eyebrow,title,lead);
    const stage=el('figure','xr-stage');stage.tabIndex=0;
    const outer=el('img','xr-outer');outer.alt='';outer.decoding='async';outer.draggable=false;
    const innerWrap=el('div','xr-inner'),inner=el('img','xr-inner-img');inner.alt='';inner.decoding='async';inner.draggable=false;
    innerWrap.append(inner);
    const ring=el('div','xr-ring'),hint=el('figcaption','xr-hint');
    stage.append(outer,innerWrap,ring,hint);
    const controls=el('div','xr-controls'),tabs=el('div','xr-tabs'),caption=el('p','xr-caption');
    tabs.setAttribute('role','group');
    const actions=el('div','xr-actions'),toggle=el('button','xr-toggle'),dish=el('button','xr-dish');
    toggle.type=dish.type='button';toggle.dataset.xrToggle='';dish.dataset.xrDish='';toggle.setAttribute('aria-pressed','false');
    actions.append(toggle,dish);controls.append(tabs,caption,actions);
    const live=el('p','xr-live');live.setAttribute('aria-live','polite');
    wrap.append(head,stage,controls,live);section.append(wrap);
    refs={wrap,eyebrow,title,lead,stage,outer,innerWrap,inner,ring,hint,tabs,caption,toggle,dish,live};

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    stage.addEventListener('pointerenter',onPointer);
    stage.addEventListener('pointermove',onPointer);
    stage.addEventListener('pointerdown',onPointer);
    stage.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')aim(null)});
    stage.addEventListener('focus',()=>{if(!reduced.matches&&!full&&target.r===0)aim({x:box.w/2,y:box.h/2})});
    stage.addEventListener('blur',()=>{if(!full)aim(null)});
    stage.addEventListener('keydown',onKey);
    toggle.addEventListener('click',()=>reveal(!full));
    dish.addEventListener('click',()=>{const it=settings.items[active];if(it?.dishId)window.RestaurantProductDetail?.open?.(it.dishId)});
    new ResizeObserver(()=>{measure();paint(true)}).observe(stage);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section.classList.add('is-in');io?.disconnect()}},{threshold:.25});
    io.observe(section);
    mounted=true;
    root.dataset.xray='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;io?.disconnect();io=null;
    section?.remove();section=null;mounted=false;refs={};full=false;cur={x:0,y:0,r:0};target={x:0,y:0,r:0};
    if(!quiet){signature='';root.dataset.xray='off'}
  }

  /* ------------------------------------------------------------------ textos y foto */
  function paintTexts(){
    const s=settings;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.replaceChildren(...M().words(s.title).flatMap((w,i)=>{
      const o=el('span','xr-word'),n=el('span','xr-word-in',w);n.style.setProperty('--i',String(i));o.append(n);
      return i?[document.createTextNode(' '),o]:[o];
    }));
    refs.title.setAttribute('aria-label',s.title);
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.hint.textContent=reduced.matches?'':(coarse.matches?s.hint.touch:s.hint.pointer);refs.hint.hidden=reduced.matches;
    refs.tabs.replaceChildren(...s.items.map((it,i)=>{
      const b=el('button','xr-tab',it.label||String(i+1));b.type='button';b.dataset.xrItem=it.id;
      b.addEventListener('click',()=>select(i));return b;
    }));
    refs.tabs.hidden=s.items.length<2;
    const L=s.lens;
    refs.stage.style.setProperty('--xr-ring',L.ring);
  }
  async function select(i,{announce=true}={}){
    if(!mounted)return;
    const s=settings,n=s.items.length;active=Math.max(0,Math.min(n-1,i|0));
    const it=s.items[active],token=passToken,want=active;
    reveal(false,{quiet:true});
    const [o,inn]=await Promise.all([resolve(it.outer),it.inner?resolve(it.inner):Promise.resolve('')]);
    /* la foto nueva se decodifica antes de cambiarla: nunca un fotograma vacío */
    await Promise.all([o,inn].filter(Boolean).map(u=>{const im=new Image();im.src=u;return im.decode().catch(()=>{})}));
    if(token!==passToken||!mounted||active!==want)return;
    srcs={outer:o,inner:inn||o};
    refs.outer.src=srcs.outer;refs.inner.src=srcs.inner;
    refs.outer.alt=it.label?`${it.label}${it.caption?` — ${it.caption}`:''}`:'';
    refs.innerWrap.dataset.look=it.look;
    refs.stage.dataset.look=it.look;refs.stage.dataset.item=it.id;
    refs.stage.setAttribute('aria-label',[it.label,s.hint[coarse.matches?'touch':'pointer']].filter(Boolean).join('. '));
    refs.caption.textContent=it.caption;refs.caption.hidden=!it.caption;
    [...refs.tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===active)));
    refs.dish.hidden=!(it.dishId&&window.RestaurantProductDetail?.open);refs.dish.textContent=s.labels.dish;
    if(announce)refs.live.textContent=it.label||'';
    reveal(false,{quiet:true});
    return true;
  }

  /* ------------------------------------------------------------------ lente */
  function measure(){if(!refs.stage)return;const r=refs.stage.getBoundingClientRect();box={w:Math.max(1,r.width),h:Math.max(1,r.height)}}
  const lensR=()=>M().radius(box.w,box.h,settings.lens.size);
  const fullR=()=>Math.hypot(box.w,box.h);
  function aim(p){
    if(!mounted)return;
    if(full){target={x:box.w/2,y:box.h/2,r:fullR()}}
    else if(!p||reduced.matches)target={...target,r:0};
    else target={x:M().clamp(p.x,0,box.w),y:M().clamp(p.y,0,box.h),r:lensR()};
    if(cur.r===0&&target.r>0&&!full)cur={x:target.x,y:target.y,r:0};   // aparece donde está el cursor
    schedule();
  }
  function onPointer(e){
    if(reduced.matches||full)return;
    if(e.pointerType==='touch'&&e.type==='pointerenter')return;
    const r=refs.stage.getBoundingClientRect();
    aim({x:e.clientX-r.left,y:e.clientY-r.top});
  }
  function onKey(e){
    const step=Math.max(12,Math.min(box.w,box.h)*.06);
    const moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(moves[e.key]&&!full&&!reduced.matches){e.preventDefault();const p=target.r?target:{x:box.w/2,y:box.h/2};aim({x:p.x+moves[e.key][0],y:p.y+moves[e.key][1]})}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal(!full)}
    else if(e.key==='Escape'&&(full||target.r)){reveal(false)}
  }
  function reveal(on,{quiet=false}={}){
    if(!mounted)return;
    full=!!on;
    refs.toggle.textContent=full?settings.labels.outside:settings.labels.inside;
    refs.toggle.setAttribute('aria-pressed',String(full));
    refs.stage.classList.toggle('is-full',full);
    target=full?{x:box.w/2,y:box.h/2,r:fullR()}:{...target,r:0};
    if(reduced.matches)cur={...target};
    if(!quiet)refs.live.textContent=full?`${settings.items[active]?.label||''} · ${settings.labels.inside}`:'';
    schedule();
  }
  /* cada cambio de objetivo invalida el reposo hasta el próximo fotograma */
  function schedule(){if(!mounted)return;cur={...cur,settled:false};if(!raf)raf=requestAnimationFrame(frame)}
  let lastT=0;
  function frame(t){
    raf=0;if(!mounted)return;
    const dt=lastT?Math.min(64,t-lastT):16.7;lastT=t;
    if(reduced.matches)cur={...target,settled:true};
    else cur=M().follow(cur,target,full?.16:settings.lens.follow,dt);
    paint();
    if(!cur.settled)schedule();else lastT=0;
  }
  function paint(){
    if(!refs.stage)return;
    const s=refs.stage.style,e=full?0:Math.max(0,cur.r*settings.lens.edge);
    s.setProperty('--xr-x',`${cur.x.toFixed(1)}px`);s.setProperty('--xr-y',`${cur.y.toFixed(1)}px`);
    s.setProperty('--xr-r',`${Math.max(0,cur.r).toFixed(1)}px`);s.setProperty('--xr-e',`${e.toFixed(1)}px`);
    refs.stage.dataset.lens=cur.r>1?'on':'off';
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#xray'))unmount();return}
      const sig=JSON.stringify([next,brandSlug(),reduced.matches,coarse.matches]);
      /* sólo se salta si esta configuración ya está pintada: si una pasada anterior se
         canceló a mitad (otra configuración llegó mientras se decodificaban las fotos), hay que repetirla */
      if(mounted&&sig===signature&&painted===sig)return;
      const keep=mounted?settings.items[active]?.id:null;
      settings=next;signature=sig;
      if(!mounted)build();
      paintTexts();measure();
      const k=keep?Math.max(0,settings.items.findIndex(it=>it.id===keep)):0;
      painted='';
      if(await select(k,{announce:false})&&token===passToken)painted=sig;
    }).catch(err=>{console.error('[xray]',err);signature='';painted=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',soon);
  coarse.addEventListener?.('change',soon);

  window.RestaurantXray=Object.freeze({
    refresh,
    select:i=>select(i),
    reveal:on=>reveal(on),
    /* la lente en (fx, fy), fracciones de la foto: para el Studio, los vídeos y el gate */
    lensAt(fx,fy){if(!mounted)return;measure();aim({x:fx*box.w,y:fy*box.h})},
    hide(){if(mounted&&!full)aim(null)},
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const it=settings.items[active],r=refs.stage.getBoundingClientRect();
      return {mounted:true,count:settings.items.length,active:it?.id,activeIndex:active,look:it?.look,dishId:it?.dishId||'',
        outer:srcs.outer,inner:srcs.inner,full,reduced:reduced.matches,coarse:coarse.matches,
        lens:{x:cur.x,y:cur.y,r:cur.r,targetR:target.r,settled:!!cur.settled},
        stage:{left:r.left,top:r.top,w:r.width,h:r.height},
        words:refs.title.querySelectorAll('.xr-word').length,inView:section.classList.contains('is-in'),
        title:settings.title,hint:refs.hint.hidden?'':refs.hint.textContent,toggle:refs.toggle.textContent,
        tabs:[...refs.tabs.children].map(b=>b.textContent),explicit:settings.explicit};
    },
    mediaNamespace:()=>`project/xray/${brandSlug()}`
  });
  refresh();
})();
