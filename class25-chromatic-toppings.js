/* VARIANTE 5.15 (13/12/2026) · TOPPINGS AL CURSOR sobre Chromatic (Class 25). Referencia: GLAZIER (sección 3.4 de ESTADO).

   Con el ratón, el cursor va dejando caer los toppings del producto activo (fideos de colores, sésamo, nueces,
   hierbas, sal en escamas, pimienta o cacao): caen con gravedad, rebotan en el suelo del escenario y se desvanecen.
   En el móvil se disparan al tocar (un puñado). Con «reducir movimiento» no cae nada.

   DATOS (Project State, sin almacén nuevo):
     motion.chromaticToppings        true/false (apagado por defecto: este archivo ni se descarga)
     dishes.N.toppings / pizzaSliceOrbit.products.N.toppings
                                     'auto' (o vacío) · 'sprinkles' · 'sesame' · 'nuts' · 'herbs' · 'flakes' · 'pepper' · 'cocoa'
                                     o {kind, colors:[...]} para colores propios.
   En 'auto' se deduce del nombre y los ingredientes del producto (ES/EN); si nada encaja, sal en escamas.

   Lo carga class25-chromatic-ingredient-wipe.js sólo cuando el ajuste está encendido. Un canvas sobre el producto
   (bajo los textos y las flechas), con requestAnimationFrame sólo mientras quedan piezas vivas. */
(() => {
  'use strict';
  if(window.RestaurantChromaticToppings)return;
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cfgGet=k=>window.RestaurantStudioConfig?.get?.(k);
  const enabled=()=>cfgGet('motion.chromaticToppings')===true;
  const isWipe=()=>root.dataset.orbitalMotion==='chromatic-ingredient-wipe';
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const KINDS={
    /* dark: piezas oscuras que llevan un filo claro para leerse sobre fondos oscuros (los mundos de Chromatic suelen serlo) */
    sprinkles:{label:'Fideos de colores',colors:['#ff5fa2','#ffd23f','#3ec1ff','#7bdc6b','#ffffff','#ff8a3d'],size:[11,15],g:1700,bounce:.42,drag:0},
    sesame:{label:'Sésamo',colors:['#f3e3c0','#ead6aa','#f7ecd2','#2b2622'],size:[5,7],g:1500,bounce:.38,drag:0},
    nuts:{dark:1,label:'Nueces y frutos secos',colors:['#9a6a3e','#b98150','#7a4e2b','#c99a66'],size:[9,14],g:1900,bounce:.3,drag:0},
    herbs:{label:'Hierbas',colors:['#5f8f3a','#7aa84b','#3f6b2a','#8cbf5a'],size:[9,13],g:900,bounce:.2,drag:1.6},
    flakes:{label:'Sal en escamas',colors:['#ffffff','#f1efe9','#e9e6df'],size:[7,11],g:1300,bounce:.3,drag:.4},
    pepper:{dark:1,label:'Pimienta y chile',colors:['#2a1f1a','#b8321f','#7a1a12','#d4542e'],size:[3.6,5.6],g:1600,bounce:.34,drag:0},
    cocoa:{dark:1,label:'Cacao',colors:['#4a2c1d','#6b3e26','#3a2217'],size:[2.4,3.6],g:520,bounce:.12,drag:2.4}
  };
  const AUTO=[
    ['sprinkles',/fideos|sprinkle|d[oó]nut|rosquilla|glasead|glaze/],
    ['sesame',/s[eé]samo|sesame/],
    ['nuts',/nuez|nueces|avellan|almendr|pistach|cacahuet|pecan|walnut|hazelnut|almond|peanut|pralin/],
    ['cocoa',/cacao|chocolat|cocoa|az[uú]car glas|icing sugar|canela|cinnamon/],
    ['pepper',/chile|guindilla|pimienta|piment[oó]n|chili|pepper|paprika|picante|spicy/],
    ['herbs',/albahaca|eneldo|cilantro|perejil|hierba|hoja|alcaparra|menta|basil|dill|herb|leaf|mint|parsley/]
  ];
  const autoKind=item=>{const t=`${item?.name||''} ${item?.ingredients||''} ${item?.description||''}`.toLowerCase();
    for(const [k,re] of AUTO)if(re.test(t))return k;return 'flakes'};
  function spec(item){
    const raw=item?.toppings;let kind=typeof raw==='string'?raw:raw?.kind;let colors=Array.isArray(raw?.colors)?raw.colors.filter(c=>/^#[\da-f]{3,8}$/i.test(String(c))):null;
    if(!KINDS[kind])kind=autoKind(item);
    return {kind,auto:!(typeof raw==='string'?KINDS[raw]:KINDS[raw?.kind]),colors:colors?.length?colors:KINDS[kind].colors};
  }

  let stage=null,canvas=null,ctx=null,raf=0,last=0,on=false,current={kind:'flakes',auto:true,colors:KINDS.flakes.colors};
  let parts=[],spawned=0,bounces=0,lastX=null,lastY=null,acc=0,seed=1,downX=0,downY=0,downT=0,downId=null;
  const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  const isMobile=()=>innerWidth<760;
  const cap=()=>isMobile()?60:140;

  function activeItem(){const api=window.RestaurantChromaticWipe;if(!api)return null;const s=api.state();return api.items()[s.activeIndex]||null}
  function refreshKind(){current=spec(activeItem());if(canvas)canvas.dataset.kind=current.kind}
  function ensureCanvas(){
    stage=document.querySelector('.cw-stage');if(!stage)return false;
    if(canvas?.isConnected)return true;
    canvas=document.createElement('canvas');canvas.className='cw-toppings';canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;display:block';
    canvas.width=canvas.height=2;stage.appendChild(canvas);ctx=canvas.getContext('2d');return true;
  }
  function size(){const dpr=Math.min(1.5,devicePixelRatio||1),W=stage.clientWidth,H=stage.clientHeight;
    const w=Math.max(2,Math.round(W*dpr)),h=Math.max(2,Math.round(H*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    return {W,H,dpr}}

  function spawn(x,y,vx=0,vy=0){
    if(!on||reduced.matches||!isWipe())return;
    if(parts.length>=cap())parts.shift();
    const K=KINDS[current.kind],s=K.size[0]+rnd()*(K.size[1]-K.size[0]);
    parts.push({x,y,vx:vx*.18+(rnd()-.5)*90,vy:vy*.1-40-rnd()*80,rot:rnd()*6.283,vr:(rnd()-.5)*10,s,
      c:current.colors[(rnd()*current.colors.length)|0],k:current.kind,age:0,hits:0,rest:0,seed:rnd()});
    spawned++;start();
  }
  function burst(x,y,n=14){for(let i=0;i<n;i++)spawn(x+(rnd()-.5)*22,y+(rnd()-.5)*14,(rnd()-.5)*700,-300-rnd()*320)}
  function local(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  const overUi=e=>e.target?.closest?.('button,a,input,select,textarea,label,.cw-copy');

  function onMove(e){
    if(e.pointerType==='touch'||!on)return;
    const [x,y]=local(e);
    if(overUi(e)){lastX=x;lastY=y;return}
    if(lastX!==null){const d=Math.hypot(x-lastX,y-lastY);acc+=d;
      const dt=Math.max(8,e.timeStamp-(onMove.t||e.timeStamp-16));const vx=(x-lastX)/dt*1000,vy=(y-lastY)/dt*1000;
      while(acc>=16){acc-=16;spawn(x,y,vx,vy)}}
    onMove.t=e.timeStamp;lastX=x;lastY=y;
  }
  function onLeave(){lastX=lastY=null;acc=0}
  function onDown(e){if(e.pointerType!=='touch')return;downId=e.pointerId;[downX,downY]=[e.clientX,e.clientY];downT=e.timeStamp}
  function onUp(e){
    if(e.pointerType!=='touch'||e.pointerId!==downId||!on)return;downId=null;
    if(Math.hypot(e.clientX-downX,e.clientY-downY)>12||e.timeStamp-downT>500||overUi(e))return; /* un arrastre navega; sólo el toque suelta toppings */
    const [x,y]=local(e);burst(x,y);
  }

  function draw(p,dpr){
    const a=p.age>1.5?clamp(1-(p.age-1.5)/.6,0,1):1;if(a<=0)return;
    ctx.save();ctx.globalAlpha=a*(p.k==='flakes'?.92:1);ctx.translate(p.x*dpr,p.y*dpr);ctx.rotate(p.rot);ctx.fillStyle=p.c;
    const s=p.s*dpr;
    switch(p.k){
      case 'sprinkles':{const w=s*.28,h=s;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,-h/2,w,h,w/2):ctx.rect(-w/2,-h/2,w,h);ctx.fill();break}
      case 'sesame':ctx.beginPath();ctx.ellipse(0,0,s*.3,s*.55,0,0,6.283);ctx.fill();break;
      case 'nuts':{ctx.beginPath();for(let i=0;i<6;i++){const ang=i/6*6.283,r=s*.5*(.7+.3*Math.sin(i*2.1+p.seed*9));i?ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r):ctx.moveTo(Math.cos(ang)*r,Math.sin(ang)*r)}
        ctx.closePath();ctx.fill();ctx.save();ctx.globalAlpha=a*.55;ctx.strokeStyle='#f4e6d4';ctx.lineWidth=Math.max(1,dpr*.9);ctx.stroke();ctx.restore();
        ctx.globalAlpha=a*.4;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-s*.12,-s*.12,s*.14,0,6.283);ctx.fill();break}
      case 'herbs':ctx.beginPath();ctx.moveTo(0,-s*.55);ctx.quadraticCurveTo(s*.42,0,0,s*.55);ctx.quadraticCurveTo(-s*.42,0,0,-s*.55);ctx.fill();break;
      case 'flakes':ctx.beginPath();ctx.moveTo(-s*.5,-s*.2);ctx.lineTo(s*.1,-s*.45);ctx.lineTo(s*.5,s*.05);ctx.lineTo(-s*.15,s*.4);ctx.closePath();ctx.fill();break;
      default:ctx.beginPath();ctx.arc(0,0,s*.5,0,6.283);ctx.fill();
    }
    if(KINDS[p.k].dark&&p.k!=='nuts'){ctx.globalAlpha=a*.55;ctx.strokeStyle='#f4e6d4';ctx.lineWidth=Math.max(1,dpr*.9);ctx.stroke()}
    ctx.restore();
  }
  function frame(now){
    raf=0;if(!canvas?.isConnected||!stage)return;
    const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
    const {W,H,dpr}=size(),floor=H-10;ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const p of parts){
      const K=KINDS[p.k];p.age+=dt;
      if(!p.rest){p.vy+=K.g*dt;if(K.drag){p.vx-=p.vx*K.drag*dt;p.vy-=p.vy*K.drag*dt*.6;p.vx+=Math.sin(p.age*5+p.seed*9)*40*dt*K.drag}
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
        if(p.y>=floor-p.s*.4){p.y=floor-p.s*.4;
          if(p.vy>60&&p.hits<3){p.vy=-p.vy*K.bounce;p.vx*=.7;p.vr*=-.6;p.hits++;bounces++}else{p.vy=0;p.vx*=.8;p.rest=1}}
        if(p.x<-20||p.x>W+20)p.age=9;
      }
      draw(p,dpr);
    }
    parts=parts.filter(p=>p.age<2.1);
    if(parts.length)start();else{last=0;ctx.clearRect(0,0,canvas.width,canvas.height)}
  }
  function start(){if(!raf)raf=requestAnimationFrame(frame)}

  let unsub=null;
  function sync(){
    const want=enabled()&&isWipe()&&!reduced.matches&&ensureCanvas();
    if(want&&!on){on=true;stage.addEventListener('pointermove',onMove,{passive:true});stage.addEventListener('pointerleave',onLeave);
      stage.addEventListener('pointerdown',onDown,{capture:true,passive:true});stage.addEventListener('pointerup',onUp,{capture:true,passive:true});
      unsub=window.RestaurantChromaticWipe?.subscribe?.(refreshKind)||null;refreshKind();canvas.hidden=false}
    else if(!want&&on){on=false;stage?.removeEventListener('pointermove',onMove);stage?.removeEventListener('pointerleave',onLeave);
      stage?.removeEventListener('pointerdown',onDown,{capture:true});stage?.removeEventListener('pointerup',onUp,{capture:true});
      unsub?.();unsub=null;parts=[];if(raf){cancelAnimationFrame(raf);raf=0}last=0;if(canvas){ctx.clearRect(0,0,canvas.width,canvas.height);canvas.hidden=true}}
    if(on)refreshKind();
    root.dataset.chromaticToppings=on?'on':'off';
  }
  document.addEventListener('restaurant:config-applied',()=>setTimeout(sync,0));
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-orbital-motion']});
  reduced.addEventListener?.('change',sync);
  sync();

  window.RestaurantChromaticToppings={KINDS:Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.label])),autoKind,sync,burst(x,y,n){burst(x,y,n)},
    state:()=>({enabled:enabled(),on,kind:current.kind,auto:current.auto,colors:current.colors.slice(),alive:parts.length,spawned,bounces,running:!!raf,
      maxY:parts.reduce((m,p)=>Math.max(m,p.y),0),avgY:parts.length?parts.reduce((m,p)=>m+p.y,0)/parts.length:0,resting:parts.filter(p=>p.rest).length})};
})();
