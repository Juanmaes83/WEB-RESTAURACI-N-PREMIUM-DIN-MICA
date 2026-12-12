/* CLASS 45 — Variante 5.13 · Ruta dorada (referencia: vídeo TABIJI).
   En la sección Origen, debajo del texto, una línea dorada se dibuja con el scroll y une las paradas:
   el origen de cada plato de la carta. Cada parada se enciende cuando la línea llega a ella y abre la
   ficha de su plato. Se activa con `motion.originRoute = 'on'` (Studio › Motion › Origin › «Ruta dorada»).
   Datos: los platos activos de la carta, en el idioma actual (nombre y `origin`). Sin datos inventados:
   un plato sin `origin` no tiene parada.
   Movimiento reducido: la línea completa y todas las paradas encendidas, sin animación. */
(() => {
  'use strict';
  if(window.RestaurantOriginRoute)return;
  const root=document.documentElement,NS='http://www.w3.org/2000/svg';
  const cfg=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const TEXT={es:{kicker:'La ruta del producto',label:'Ruta del producto: el origen de cada plato',open:'Ver la ficha de'},en:{kicker:'Where it comes from',label:'Product route: where each dish comes from',open:'Open the dish'}};
  const lang=()=>(root.lang||'es').slice(0,2)==='en'?'en':'es';
  let block=null,path=null,base=null,len=0,stops=[],fracs=[],progress=0,shown=0,raf=0,signature='';

  const enabled=()=>(root.dataset.originRoute||cfg('motion.originRoute'))==='on';
  /* nombre y procedencia en el idioma de la página, como la ficha y el Muro de la carta (Class 38) */
  const dishes=()=>{
    const names=(cfg('i18n')??window.RestaurantDefaults?.i18n)?.[(root.lang||'').slice(0,2)]?.dishes||{};
    return (cfg('dishes')||[]).map(d=>d&&names[d.id]?{...d,name:names[d.id].name||d.name,origin:names[d.id].origin||d.origin}:d)
      .filter(d=>d&&d.enabled!==false&&String(d.origin||'').trim());
  };

  function unmount(){block?.remove();block=null;stops=[];fracs=[];signature='';delete root.dataset.originRouteState}
  function mount(){
    const list=dishes(),host=document.querySelector('#experience .produce-sticky');
    if(!host||!list.length){unmount();return}
    const sig=lang()+'|'+list.map(d=>d.id+':'+d.name+':'+d.origin).join('|');
    if(block&&sig===signature&&host.contains(block)){layout();return}
    unmount();signature=sig;
    const t=TEXT[lang()];
    block=document.createElement('div');block.className='origin-route';block.dataset.originRoute='';
    const kicker=document.createElement('p');kicker.className='origin-route-kicker';kicker.textContent=t.kicker;
    const track=document.createElement('div');track.className='origin-route-track';
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','origin-route-line');svg.setAttribute('aria-hidden','true');
    base=document.createElementNS(NS,'path');base.setAttribute('class','origin-route-base');
    path=document.createElementNS(NS,'path');path.setAttribute('class','origin-route-gold');
    svg.append(base,path);
    const ol=document.createElement('ol');ol.className='origin-route-stops';ol.setAttribute('aria-label',t.label);
    stops=list.map((d,i)=>{
      const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.className='origin-route-stop';b.dataset.dish=d.id;
      b.setAttribute('aria-label',`${t.open} ${d.name} · ${d.origin}`);
      b.innerHTML='<span class="origin-route-dot" aria-hidden="true"></span><span class="origin-route-place"></span><span class="origin-route-dish"></span>';
      b.querySelector('.origin-route-place').textContent=d.origin;b.querySelector('.origin-route-dish').textContent=d.name;
      b.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('restaurant:class6-open-dish',{detail:{id:d.id}})));
      li.appendChild(b);ol.appendChild(li);return b;
    });
    track.append(svg,ol);block.append(kicker,track);host.appendChild(block);
    layout();root.dataset.originRouteState='ready';kick();
  }
  /* la línea pasa por el punto de cada parada y serpentea entre una y otra */
  function layout(){
    if(!block)return;
    const track=block.querySelector('.origin-route-track'),tr=track.getBoundingClientRect();
    if(!tr.height)return;
    const pts=stops.map(b=>{const r=b.querySelector('.origin-route-dot').getBoundingClientRect();return[r.left+r.width/2-tr.left,r.top+r.height/2-tr.top]});
    const svg=block.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${tr.width.toFixed(1)} ${tr.height.toFixed(1)}`);
    let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for(let i=1;i<pts.length;i++){
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i],dy=y1-y0,w=i%2?-18:18;
      d+=` C${(x0+w).toFixed(1)} ${(y0+dy*.35).toFixed(1)} ${(x1-w).toFixed(1)} ${(y1-dy*.35).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    base.setAttribute('d',d);path.setAttribute('d',d);
    len=path.getTotalLength();path.style.strokeDasharray=`${len} ${len}`;
    /* fracción de la línea en la que está cada parada */
    fracs=[0];let acc=0;const seg=document.createElementNS(NS,'path');
    for(let i=1;i<pts.length;i++){
      const sub=d.split(' C').slice(0,i+1).join(' C');seg.setAttribute('d',sub);acc=seg.getTotalLength();fracs.push(len?acc/len:1);
    }
    paint();
  }
  function target(){
    if(reduced.matches)return 1;
    const sec=document.getElementById('experience');if(!sec)return 0;
    const r=sec.getBoundingClientRect(),vh=innerHeight||1;
    /* empieza cuando la sección entra por abajo y termina cuando su final pasa la mitad de la pantalla */
    return Math.max(0,Math.min(1,(vh*.85-r.top)/Math.max(1,r.height-vh*.35)));
  }
  function paint(){
    if(!block||!len)return;
    path.style.strokeDashoffset=String(len*(1-shown));
    let lit=0;stops.forEach((b,i)=>{const on=shown>=fracs[i]-.001;b.classList.toggle('is-lit',on);if(on)lit++});
    block.dataset.lit=String(lit);
  }
  function frame(){
    raf=0;if(!block)return;
    progress=target();
    shown=reduced.matches?1:shown+(progress-shown)*.14;
    if(Math.abs(progress-shown)<.0005)shown=progress;
    paint();
    if(shown!==progress)kick();
  }
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  function refresh(){if(enabled())mount();else unmount()}

  addEventListener('scroll',kick,{passive:true});
  addEventListener('resize',()=>{layout();kick()});
  addEventListener('restaurant:motion-change',()=>setTimeout(refresh,0));
  /* al cambiar de idioma la ficha emite restaurant:locale-change; la ruta se rehace con los nombres nuevos */
  addEventListener('restaurant:locale-change',()=>setTimeout(refresh,0));
  document.addEventListener('restaurant:config-applied',()=>setTimeout(refresh,0));
  reduced.addEventListener?.('change',()=>{shown=reduced.matches?1:shown;kick()});

  window.RestaurantOriginRoute={
    refresh,
    state:()=>({enabled:enabled(),mounted:!!block,stops:stops.map((b,i)=>({id:b.dataset.dish,lit:b.classList.contains('is-lit'),frac:+fracs[i]?.toFixed(3)})),progress:+progress.toFixed(3),shown:+shown.toFixed(3),length:Math.round(len),dashoffset:block?+(+path.style.strokeDashoffset).toFixed(1):null})
  };
  refresh();
  root.dataset.originRouteRuntime='ready';
})();
