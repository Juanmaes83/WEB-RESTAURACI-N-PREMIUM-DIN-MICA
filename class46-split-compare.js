/* CLASS 46 — Variante 5.8 · Pantalla partida (referencia: vídeo VINTERLYS).
   Dos platos comparten la pantalla y la línea de corte avanza con el scroll: primero manda uno y
   luego el otro. La línea también se arrastra (o se mueve con las flechas: es un control deslizante).
   Se activa con `modules.splitCompare.enabled`; `a` y `b` son ids de platos de la carta. La sección
   se inserta después de la carta orbital y sólo existe mientras está activada.
   En móvil (< 760 px) el corte es horizontal (un plato arriba y otro abajo).
   Movimiento reducido: sin recorrido de scroll; la línea queda en el centro y se puede mover a mano. */
(() => {
  'use strict';
  if(window.RestaurantSplitCompare)return;
  const root=document.documentElement;
  const cfg=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const TEXT={es:{kicker:'Dos platos, una línea',title:'Compara antes de elegir.',slider:'Línea entre los dos platos',open:'Ver la ficha'},en:{kicker:'Two plates, one line',title:'Compare before you choose.',slider:'Line between the two dishes',open:'Open the dish'}};
  const lang=()=>(root.lang||'es').slice(0,2)==='en'?'en':'es';
  const START=72,END=28;            /* la línea recorre del 72 % al 28 %: primero domina A, luego B */
  let sec=null,els={},signature='',pos=50,shown=50,manual=0,raf=0,dragging=false;

  const conf=()=>cfg('modules.splitCompare')||{};
  /* nombre y descripción en el idioma de la página, como la ficha y el Muro de la carta (Class 38) */
  const dishes=()=>{
    const names=(cfg('i18n')??window.RestaurantDefaults?.i18n)?.[(root.lang||'').slice(0,2)]?.dishes||{};
    return (cfg('dishes')||[]).map(d=>d&&names[d.id]?{...d,name:names[d.id].name||d.name,meta:names[d.id].meta||d.meta}:d).filter(d=>d&&d.enabled!==false);
  };
  const pick=()=>{const list=dishes(),c=conf();const a=list.find(d=>d.id===c.a)||list[0],b=list.find(d=>d.id===c.b&&d.id!==a?.id)||list.find(d=>d!==a);return a&&b?[a,b]:null};
  const vertical=()=>innerWidth<760;

  function unmount(){sec?.remove();sec=null;els={};signature='';delete root.dataset.splitCompare}
  function side(cls,d,t){
    const s=document.createElement('div');s.className='sc-side '+cls;
    s.innerHTML='<img class="sc-img" alt="" decoding="async" loading="lazy"><div class="sc-copy"><p class="sc-meta"></p><h3 class="sc-name"></h3><p class="sc-price"></p><button type="button" class="sc-open"></button></div>';
    const img=s.querySelector('.sc-img');img.src=d.image||'';img.alt=d.name||'';
    s.querySelector('.sc-meta').textContent=d.meta||'';s.querySelector('.sc-name').textContent=d.name||'';s.querySelector('.sc-price').textContent=d.price||'';
    const b=s.querySelector('.sc-open');b.textContent=t.open+' →';b.dataset.dish=d.id;
    b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('restaurant:class6-open-dish',{detail:{id:d.id}})));
    return s;
  }
  function mount(){
    const pair=pick(),anchor=document.getElementById('signature');
    if(!pair||!anchor){unmount();return}
    const [a,b]=pair,sig=[lang(),a.id,a.name,a.image,a.price,b.id,b.name,b.image,b.price].join('|');
    if(sec&&sig===signature&&sec.isConnected){layout();return}
    unmount();signature=sig;
    const t=TEXT[lang()];
    sec=document.createElement('section');sec.className='split-compare';sec.id='compare';sec.setAttribute('aria-labelledby','compare-title');
    sec.innerHTML='<div class="sc-sticky"><header class="sc-head"><p class="sc-kicker"></p><h2 class="sc-title display" id="compare-title"></h2></header><div class="sc-stage"></div></div>';
    sec.querySelector('.sc-kicker').textContent=t.kicker;sec.querySelector('.sc-title').textContent=t.title;
    const stage=sec.querySelector('.sc-stage');
    const A=side('sc-a',a,t),B=side('sc-b',b,t);
    const line=document.createElement('div');line.className='sc-line';line.tabIndex=0;line.setAttribute('role','slider');
    line.setAttribute('aria-label',t.slider);line.setAttribute('aria-valuemin','0');line.setAttribute('aria-valuemax','100');
    line.innerHTML='<span class="sc-handle" aria-hidden="true"></span>';
    stage.append(B,A,line);
    anchor.after(sec);
    els={stage,A,B,line,imgA:A.querySelector('.sc-img'),imgB:B.querySelector('.sc-img')};
    bindLine();layout();vigila();root.dataset.splitCompare='ready';kick();
  }
  function bindLine(){
    const {line,stage}=els;
    const fromPointer=e=>{const r=stage.getBoundingClientRect();return vertical()?((e.clientY-r.top)/r.height)*100:((e.clientX-r.left)/r.width)*100};
    line.addEventListener('pointerdown',e=>{dragging=true;line.setPointerCapture?.(e.pointerId);e.preventDefault()});
    line.addEventListener('pointermove',e=>{if(!dragging)return;manual=clamp(fromPointer(e))-scrollPos();shown=pos=clamp(scrollPos()+manual);paint()});
    const end=()=>{dragging=false};line.addEventListener('pointerup',end);line.addEventListener('pointercancel',end);
    line.addEventListener('keydown',e=>{
      const step=e.shiftKey?10:4,map={ArrowLeft:-step,ArrowUp:-step,ArrowRight:step,ArrowDown:step,Home:-100,End:100};
      if(!(e.key in map))return;e.preventDefault();manual=clamp(scrollPos()+manual+map[e.key])-scrollPos();shown=pos=clamp(scrollPos()+manual);paint();
    });
  }
  const clamp=v=>Math.max(6,Math.min(94,v));
  function scrollPos(){
    if(!sec||reduced.matches)return 50;
    const r=sec.getBoundingClientRect(),span=Math.max(1,r.height-innerHeight);
    const p=Math.max(0,Math.min(1,-r.top/span)),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    return START+(END-START)*e;
  }
  /* la letra, el estilo o la foto pueden llegar después de montar: si cambia un tamaño, se vuelve a medir */
  let ojo=null;
  function vigila(){ojo?.disconnect();ojo=null;if(typeof ResizeObserver!=='function')return;ojo=new ResizeObserver(()=>{if(sec?.isConnected)layout()});[els.stage,els.imgA,els.imgB,...[els.A,els.B].map(s=>s.querySelector('.sc-copy'))].forEach(n=>n&&ojo.observe(n,{box:'border-box'}))}
  function layout(){if(!sec)return;sec.classList.toggle('is-vertical',vertical());sec.classList.toggle('is-reduced',reduced.matches);const alto=els.stage.clientHeight;els.hueco=vertical()&&alto?[els.A,els.B].map((s,i)=>(s.querySelector('.sc-copy').offsetHeight+18+(i?els.imgB:els.imgA).offsetHeight/2)/alto*100):null;paint()}
  function paint(){
    if(!sec)return;
    const v=vertical(),p=shown,{A,B,line,imgA,imgB}=els;
    A.style.clipPath=v?`inset(0 0 ${(100-p).toFixed(2)}% 0)`:`inset(0 ${(100-p).toFixed(2)}% 0 0)`;
    B.style.clipPath=v?`inset(${p.toFixed(2)}% 0 0 0)`:`inset(0 0 0 ${p.toFixed(2)}%)`;
    /* cada plato se centra en su lado de la línea */
    let ca=p/2,cb=(100+p)/2;
    /* en móvil el texto va arriba (A) y abajo (B): el plato nunca se le pone encima, antes se esconde tras la línea */
    if(v&&els.hueco){ca=Math.max(ca,els.hueco[0]);cb=Math.min(cb,100-els.hueco[1])}
    imgA.style.transform=v?`translate(-50%,-50%) translateY(${(ca-50).toFixed(2)}cqh)`:`translate(-50%,-50%) translateX(${(ca-50).toFixed(2)}cqw)`;
    imgB.style.transform=v?`translate(-50%,-50%) translateY(${(cb-50).toFixed(2)}cqh)`:`translate(-50%,-50%) translateX(${(cb-50).toFixed(2)}cqw)`;
    A.style.setProperty('--sc-share',(p/100).toFixed(3));B.style.setProperty('--sc-share',(1-p/100).toFixed(3));
    line.style[v?'top':'left']=p.toFixed(2)+'%';line.style[v?'left':'top']='';
    line.setAttribute('aria-valuenow',String(Math.round(p)));line.setAttribute('aria-orientation',v?'vertical':'horizontal');
    sec.dataset.pos=p.toFixed(1);
  }
  function frame(){
    raf=0;if(!sec)return;
    pos=clamp(scrollPos()+manual);
    shown=reduced.matches||dragging?pos:shown+(pos-shown)*.16;
    if(Math.abs(pos-shown)<.02)shown=pos;
    paint();if(shown!==pos)kick();
  }
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  function refresh(){if(conf().enabled===true)mount();else unmount()}

  addEventListener('scroll',kick,{passive:true});
  addEventListener('resize',()=>{layout();kick()});
  /* al cambiar de idioma la ficha emite restaurant:locale-change; la comparación se rehace con los textos nuevos */
  addEventListener('restaurant:locale-change',()=>setTimeout(refresh,0));
  document.addEventListener('restaurant:config-applied',()=>setTimeout(refresh,0));
  reduced.addEventListener?.('change',()=>{layout();kick()});

  window.RestaurantSplitCompare={
    refresh,
    state:()=>({enabled:conf().enabled===true,mounted:!!sec,pair:sec?[els.A.querySelector('.sc-open').dataset.dish,els.B.querySelector('.sc-open').dataset.dish]:null,pos:+shown.toFixed(2),target:+pos.toFixed(2),vertical:vertical()})
  };
  refresh();
  root.dataset.splitCompareRuntime='ready';
})();
