/* CLASS 49 — Variante 5.6 · Titular relleno (referencia: vídeo MOLTEN).
   El titular del hero se rellena con una foto de la carta y, del borde inferior de la primera línea, cuelgan
   gotas de esa misma foto que caen despacio, como algo que se funde.
   Se activa con `motion.heroFill = 'photo'` (Studio › Motion › Hero › «Titular»). Foto: `motion.heroFillImage`
   o, si está vacío, la del primer plato activo de la carta. Sin foto, el titular queda como siempre.
   La foto lleva una veladura clara para que las letras se lean sobre la foto del hero (la letra es fina).
   El texto sigue siendo texto (h1 real, seleccionable y legible por lectores de pantalla); las gotas son un
   SVG decorativo (aria-hidden). Movimiento reducido: las gotas aparecen ya caídas, sin animación. */
(() => {
  'use strict';
  if(window.RestaurantHeroFill)return;
  const root=document.documentElement,NS='http://www.w3.org/2000/svg';
  const cfg=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const VEIL=.38;                       // veladura clara sobre la foto (0 = foto tal cual)
  let h1=null,svg=null,img=null,src='',state='off',drips=[],signature='',raf=0,observer=null,started=false,token=0;

  const enabled=()=>cfg('motion.heroFill')==='photo';
  const pickImage=()=>{
    const own=String(cfg('motion.heroFillImage')||'').trim();if(own)return own;
    const d=(cfg('dishes')||[]).find(d=>d&&d.enabled!==false&&String(d.image||'').trim());
    return d?String(d.image).trim():'';
  };
  const lines=()=>h1?[...h1.querySelectorAll(':scope > span, :scope > em')].filter(s=>s.textContent.trim()):[];
  /* pseudoaleatorio estable: las gotas no cambian de sitio al recargar */
  const rnd=seed=>{let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
  const hash=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
  const setState=s=>{state=s;if(s==='off')delete root.dataset.heroFill;else root.dataset.heroFill=s};

  function clearVisual(){
    cancelAnimationFrame(raf);svg?.remove();svg=null;drips=[];signature='';started=false;delete root.dataset.heroFillFall;
    if(h1){h1.classList.remove('hf-on','hf-falling');lines().forEach(s=>['--hf-bg','--hf-size','--hf-pos'].forEach(k=>s.style.removeProperty(k)))}
  }
  function unmount(){token++;observer?.disconnect();observer=null;clearVisual();setState('off')}
  async function mount(){
    const my=++token;
    h1=document.querySelector('.hero h1.display');
    const want=pickImage();
    if(!h1||!want){clearVisual();setState(h1?'no-image':'off');return}
    if(want!==src||!img){
      clearVisual();src=want;img=null;setState('loading');
      const im=new Image();im.decoding='async';im.src=want;
      try{await im.decode()}catch{if(my===token){src='';setState('error')}return}
      if(my!==token)return;
      img=im;
    }
    if(!enabled())return;
    h1.classList.add('hf-on');
    if(!svg){svg=document.createElementNS(NS,'svg');svg.setAttribute('class','hf-drip');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');h1.appendChild(svg)}
    if(!observer){
      /* el titular cambia de texto con el idioma o desde el Studio: las gotas se recolocan */
      observer=new MutationObserver(()=>schedule());
      lines().forEach(s=>observer.observe(s,{childList:true,characterData:true,subtree:true}));
    }
    layout();
    setState('ready');
    startFall();
  }

  /* La foto cubre un único rectángulo: el titular más el sitio de las gotas. Cada línea recibe su trozo
     (background-position relativo a ese rectángulo) y el SVG usa la misma foto en la misma posición. */
  function layout(){
    if(!h1||!img||!svg)return;
    const ls=lines();if(!ls.length)return;
    const hr=h1.getBoundingClientRect();if(!hr.width||!hr.height)return;
    const first=ls[0],fs=parseFloat(getComputedStyle(first).fontSize)||80;
    const extra=fs*.75,W=hr.width,H=hr.height+extra;
    const s=Math.max(W/img.naturalWidth,H/img.naturalHeight),dw=img.naturalWidth*s,dh=img.naturalHeight*s,ox=(W-dw)/2,oy=(H-dh)/2;
    const veil=`linear-gradient(rgba(255,250,240,${VEIL}),rgba(255,250,240,${VEIL}))`;
    /* sin transformaciones de la entrada (GSAP mueve las líneas en y): se mide la caja de diseño */
    ls.forEach(sp=>{
      const left=sp.offsetLeft,top=sp.offsetTop;
      sp.style.setProperty('--hf-bg',`${veil},url("${src.replace(/"/g,'%22')}")`);
      sp.style.setProperty('--hf-size',`100% 100%,${dw.toFixed(1)}px ${dh.toFixed(1)}px`);
      sp.style.setProperty('--hf-pos',`0 0,${(ox-left).toFixed(1)}px ${(oy-top).toFixed(1)}px`);
    });
    svg.setAttribute('viewBox',`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
    svg.style.width=`${W}px`;svg.style.height=`${H}px`;
    const text=first.textContent,node=[...first.childNodes].find(n=>n.nodeType===3);
    const sig=[text,Math.round(W),Math.round(hr.height),Math.round(fs),src,innerWidth<720].join('|');
    if(sig===signature)return;
    signature=sig;
    /* Cada gota nace del PIE de un trazo: la letra se dibuja en un canvas con la misma fuente y se buscan los
       tramos con tinta justo encima de la línea base (el palo de la I, los dos pies de la M…). Así ninguna gota
       cuelga de un hueco. Posiciones estables (pseudoaleatorio por texto). */
    const pick=rnd(hash(text)),out=[],max=innerWidth<720?6:11;
    if(node){
      const cs=getComputedStyle(first),cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
      ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const range=document.createRange(),fr=first.getBoundingClientRect(),feet=[];
      for(let i=0;i<node.length;i++){
        const ch=node.data[i];if(!/\S/.test(ch))continue;
        range.setStart(node,i);range.setEnd(node,i+1);
        const cr=range.getBoundingClientRect();if(!cr.width)continue;
        const m=ctx.measureText(ch),asc=m.fontBoundingBoxAscent||fs*.8,pad=Math.ceil(fs*.1);
        cv.width=Math.ceil(cr.width+pad*2);cv.height=Math.ceil(asc+fs*.1);
        ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;ctx.fillStyle='#000';ctx.textBaseline='alphabetic';
        ctx.clearRect(0,0,cv.width,cv.height);ctx.fillText(ch,pad,asc);
        const row=Math.max(0,Math.round(asc-Math.max(2,fs*.02))),data=ctx.getImageData(0,row,cv.width,1).data;
        let run=-1;
        for(let x=0;x<=cv.width;x++){
          const ink=x<cv.width&&data[x*4+3]>120;
          if(ink&&run<0)run=x;
          if(!ink&&run>=0){const wpx=x-run;if(wpx>=2)feet.push({ch,x:first.offsetLeft+(cr.left-fr.left)+(run+wpx/2-pad),run:wpx,base:first.offsetTop+(cr.top-fr.top)+asc});run=-1}
        }
      }
      /* lo que hay debajo: la tinta de las demás líneas (una gota no puede cruzar «después del sol») */
      const below=[];
      ls.slice(1).forEach(sp=>{
        const tn=[...sp.childNodes].find(n=>n.nodeType===3);if(!tn)return;
        const c2=getComputedStyle(sp),f2=parseFloat(c2.fontSize)||fs,sr=sp.getBoundingClientRect();
        ctx.font=`${c2.fontStyle} ${c2.fontWeight} ${f2}px ${c2.fontFamily}`;
        for(let i=0;i<tn.length;i++){
          const ch=tn.data[i];if(!/\S/.test(ch))continue;
          range.setStart(tn,i);range.setEnd(tn,i+1);const cr=range.getBoundingClientRect();if(!cr.width)continue;
          const m=ctx.measureText(ch),base2=sp.offsetTop+(cr.top-sr.top)+(m.fontBoundingBoxAscent||f2*.8);
          /* la tinta real, no la caja: en cursiva la letra se sale de su caja por arriba (más aún con la fuente de reserva) */
          const x0=sp.offsetLeft+(cr.left-sr.left),inkL=x0-(m.actualBoundingBoxLeft||0),inkR=x0+(m.actualBoundingBoxRight||cr.width);
          below.push({l:Math.min(x0,inkL)-f2*.05,r:Math.max(x0+cr.width,inkR)+f2*.05,top:base2-(m.actualBoundingBoxAscent||f2*.7)});
        }
      });
      /* un pie muy ancho (la base de la L) da sitio a una gota en cualquier punto de su tramo */
      for(const f of feet){
        if(out.length>=max)break;
        if(pick()>.72)continue;
        const w=Math.max(fs*.035,Math.min(f.run*.8,fs*.085)),jit=f.run>w*3?(pick()-.5)*(f.run-w*2):0,x=f.x+jit,r=w*.6;
        let L=fs*(.12+pick()*.42);
        const under=below.filter(b=>b.r>x-w*1.1&&b.l<x+w*1.1);   // todo lo ancho que es la gota (el ensanche del pie mide 1,05·w)
        if(under.length)L=Math.min(L,Math.min(...under.map(b=>b.top))-f.base-fs*.05);
        if(L<fs*.1)continue;
        out.push({x,y:f.base,w,L,delay:+(out.length*.12+pick()*.3).toFixed(2),ch:f.ch});
      }
    }
    drips=out;
    const pid='hf-photo';
    svg.replaceChildren();
    const defs=document.createElementNS(NS,'defs'),pat=document.createElementNS(NS,'pattern');
    pat.setAttribute('id',pid);pat.setAttribute('patternUnits','userSpaceOnUse');pat.setAttribute('width',W.toFixed(1));pat.setAttribute('height',H.toFixed(1));
    const pi=document.createElementNS(NS,'image');pi.setAttribute('href',src);pi.setAttribute('x',ox.toFixed(1));pi.setAttribute('y',oy.toFixed(1));
    pi.setAttribute('width',dw.toFixed(1));pi.setAttribute('height',dh.toFixed(1));pi.setAttribute('preserveAspectRatio','none');
    const pv=document.createElementNS(NS,'rect');pv.setAttribute('width',W.toFixed(1));pv.setAttribute('height',H.toFixed(1));pv.setAttribute('fill',`rgba(255,250,240,${VEIL})`);
    pat.append(pi,pv);defs.append(pat);svg.append(defs);
    drips.forEach((d,i)=>{
      const p=document.createElementNS(NS,'path'),w=d.w,r=w*.6,n=w*.3,top=d.y-w*.7,bx=d.x,by=d.y+d.L,f=w*1.05;
      /* sale de dentro del pie (top), se ensancha al unirse a la letra (f), se estrecha y acaba en gota redonda */
      const P=v=>v.toFixed(1);
      p.setAttribute('d',`M${P(bx-w*.5)} ${P(top)} L${P(bx+w*.5)} ${P(top)}`
        +` C${P(bx+w*.5)} ${P(d.y-w*.15)} ${P(bx+f)} ${P(d.y)} ${P(bx+n+w*.12)} ${P(d.y+w*.45)}`
        +` C${P(bx+n)} ${P(d.y+d.L*.5)} ${P(bx+r*.9)} ${P(by-r*1.7)} ${P(bx+r)} ${P(by-r*.3)}`
        +` A${P(r)} ${P(r)} 0 1 1 ${P(bx-r)} ${P(by-r*.3)}`
        +` C${P(bx-r*.9)} ${P(by-r*1.7)} ${P(bx-n)} ${P(d.y+d.L*.5)} ${P(bx-n-w*.12)} ${P(d.y+w*.45)}`
        +` C${P(bx-f)} ${P(d.y)} ${P(bx-w*.5)} ${P(d.y-w*.15)} ${P(bx-w*.5)} ${P(top)} Z`);
      p.setAttribute('fill',`url(#${pid})`);p.setAttribute('class','hf-drop');p.dataset.i=String(i);
      p.style.setProperty('--hf-delay',`${d.delay}s`);p.style.setProperty('--hf-len',`${(.9+d.L/fs).toFixed(2)}s`);
      svg.append(p);
    });
  }
  /* las gotas caen cuando la primera línea ya se ha revelado (la entrada del hero la recorta de abajo arriba) */
  function startFall(){
    if(started||!h1)return;
    const first=lines()[0],t0=performance.now();
    const shown=()=>{if(!first)return true;const cs=getComputedStyle(first),cp=cs.clipPath;
      return parseFloat(cs.opacity)>.95&&(cp==='none'||!/inset\([^)]*[1-9]/.test(cp))};
    const wait=()=>{
      if(!h1||!svg)return;
      if(reduced.matches||shown()||performance.now()-t0>4500){started=true;h1.classList.add('hf-falling');root.dataset.heroFillFall='1';return}
      raf=requestAnimationFrame(wait);
    };
    wait();
  }
  let pending=0;
  const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{signature='';layout()})};
  function refresh(){if(enabled())mount();else unmount()}

  addEventListener('resize',schedule,{passive:true});
  addEventListener('restaurant:motion-change',()=>setTimeout(refresh,0));
  addEventListener('restaurant:locale-change',()=>setTimeout(()=>{signature='';refresh()},0));
  document.addEventListener('restaurant:config-applied',()=>setTimeout(refresh,0));
  document.fonts?.ready?.then(schedule);

  window.RestaurantHeroFill={
    refresh,
    state:()=>({enabled:enabled(),state,image:src,fell:started,reduced:reduced.matches,
      drips:drips.map(d=>({ch:d.ch,x:+d.x.toFixed(1),y:+d.y.toFixed(1),w:+d.w.toFixed(1),len:+d.L.toFixed(1)})),
      lines:lines().map(s=>({text:s.textContent,bg:!!s.style.getPropertyValue('--hf-bg')}))})
  };
  refresh();
  root.dataset.heroFillRuntime='ready';
})();
