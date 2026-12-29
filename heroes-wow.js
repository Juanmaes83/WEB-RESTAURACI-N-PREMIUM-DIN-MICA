/* Heroes WOW (24/12/2026) · Portal QR, Levitating Banquet y Pizza Cyclone.
   Tres escenas hero a pantalla completa que avanzan con el scroll nativo (sección sticky).
   Cada escena sale de un único progreso p ∈ [0,1] más un reloj suave t (solo con la sección a la vista,
   la pestaña activa y sin movimiento reducido). Con movimiento reducido se pinta la composición final, quieta.
   DORMIDO: heroes-wow.html solo arranca el motor si /api/quotes responde heroes-status enabled:true
   (HEROES_WOW_TEST=1 y nunca en Producción). Medios: demos del repo con procedencia registrada; ver docs/HEROES-WOW.md. */
(function(root){
  'use strict';
  const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
  const lerp=(a,b,k)=>a+(b-a)*k;
  const smooth=(e0,e1,x)=>{const k=clamp((x-e0)/(e1-e0));return k*k*(3-2*k)};
  const easeOut=k=>1-Math.pow(1-k,3);
  const easeInOut=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  /* pseudoaleatorio estable: la misma escena en cada visita y en cada captura */
  const rand=seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%100000)/100000}};

  const loadImage=src=>new Promise(res=>{const i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});

  /* dibuja una imagen «cover» con zoom k alrededor del punto focal (fx,fy) en fracciones de la imagen */
  function drawCover(ctx,img,w,h,k=1,fx=.5,fy=.5){
    if(!img)return;
    const s=Math.max(w/img.naturalWidth,h/img.naturalHeight)*k;
    const dw=img.naturalWidth*s,dh=img.naturalHeight*s;
    let x=w/2-fx*dw,y=h/2-fy*dh;
    /* a zoom 1 la imagen siempre cubre: el foco se acerca al centro sin dejar bordes vacíos */
    x=clamp(x,w-dw,0);y=clamp(y,h-dh,0);
    ctx.drawImage(img,x,y,dw,dh);
  }
  function fitCanvas(c,ctx,maxDpr=1.75){
    const dpr=Math.min(root.devicePixelRatio||1,maxDpr);
    const w=c.clientWidth,h=c.clientHeight;
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {w,h};
  }
  function vignette(ctx,w,h,strength=.75){
    const g=ctx.createRadialGradient(w/2,h*.55,Math.min(w,h)*.25,w/2,h/2,Math.max(w,h)*.75);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${strength})`);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }

  /* ───────────────────────── 1 · PORTAL QR ─────────────────────────
     El código de la mesa se ensambla en dorado; al bajar, sus módulos se separan en profundidad,
     la cámara los atraviesa, cruza la puerta de la fachada y entra en la sala. Los tres ojos del QR
     acaban como esquinas del encuadre. */
  function portalScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={qr:null,n:0,cells:[],imgs:{}};
    function buildQR(text){
      const Q=root.qrcode;if(!Q)return;
      const q=Q(0,'M');q.addData(text);q.make();
      const n=q.getModuleCount(),r=rand(7);st.n=n;st.cells=[];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        if(!q.isDark(y,x))continue;
        const finder=(x<7&&y<7)?0:(x>=n-7&&y<7)?1:(x<7&&y>=n-7)?2:-1;
        st.cells.push({x,y,finder,z:r(),a:(r()-.5)*2,d:r()});
      }
    }
    async function load(){
      buildQR(opts.qrText);
      const [fachada,sala]=await Promise.all([loadImage(opts.media.fachada),loadImage(opts.media.sala)]);
      st.imgs={fachada,sala};
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      ctx.fillStyle='#07060a';ctx.fillRect(0,0,w,h);
      /* en pantallas anchas el código va a la derecha para no pisar el título; al entrar se centra */
      const wide=w>h*1.15,center=easeInOut(smooth(.1,.45,p));
      const cx=lerp(wide?w*.66:w/2,w/2,center),cy=lerp(wide?h*.46:h*.36,h*.5,center),n=st.n||25;
      /* fondo: rejilla de luz muy tenue, para que el negro no sea plano */
      ctx.save();ctx.globalAlpha=.06*(1-smooth(.3,.5,p));ctx.strokeStyle='#e9c98a';ctx.lineWidth=1;
      const gs=Math.max(28,Math.min(w,h)/16);
      for(let x=(cx%gs);x<w;x+=gs){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
      for(let y=(cy%gs);y<h;y+=gs){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
      ctx.restore();

      /* fachada al fondo, vista entre los módulos; zoom hacia la puerta */
      const fa=smooth(.16,.42,p)*(1-smooth(.7,.8,p));
      if(fa>0&&st.imgs.fachada){
        ctx.save();ctx.globalAlpha=fa;
        drawCover(ctx,st.imgs.fachada,w,h,lerp(1.02,3.1,easeInOut(smooth(.32,.78,p))),.5,.64);
        ctx.restore();
      }
      /* destello cálido al cruzar la puerta */
      const flash=smooth(.62,.72,p)*(1-smooth(.72,.86,p));
      /* sala: se entra con un leve retroceso de zoom */
      const sa=smooth(.7,.82,p);
      if(sa>0&&st.imgs.sala){
        ctx.save();ctx.globalAlpha=sa;
        drawCover(ctx,st.imgs.sala,w,h,lerp(1.4,1.04,easeOut(smooth(.7,1,p)))+Math.sin(t*.25)*.004,.5,.55);
        ctx.restore();
      }
      if(flash>0){
        const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.7);
        g.addColorStop(0,`rgba(255,236,196,${.95*flash})`);g.addColorStop(.45,`rgba(255,196,120,${.5*flash})`);g.addColorStop(1,'rgba(255,170,90,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      }

      /* módulos del QR en 3D simple: cámara que avanza hacia el plano y lo atraviesa */
      const unit=Math.min(wide?Math.min(w*.4,h*.62):w*.72,h*.5)/n;
      const intro=opts.intro==null?1:opts.intro;          /* ensamblado inicial (tiempo, no scroll) */
      const spread=easeInOut(smooth(.12,.5,p));           /* separación en profundidad */
      const cam=lerp(0,1.18,easeInOut(smooth(.18,.72,p)));/* recorrido de la cámara */
      const D=1.6,breathe=Math.sin(t*1.3)*.012*(1-spread);
      const cells=st.cells;
      /* de lejos a cerca para que los cercanos tapen a los lejanos */
      const order=cells.map((c,i)=>i).sort((a,b)=>cells[a].z-cells[b].z);
      for(const i of order){
        const c=cells[i];
        if(c.finder>=0)continue;
        const zi=(c.z-.5)*1.5*spread - (1-intro)*(.6+c.d*1.4);
        const depth=D-cam+zi+breathe;
        if(depth<.06)continue;
        const k=D/depth;
        const wx=(c.x-n/2+.5)*unit,wy=(c.y-n/2+.5)*unit;
        const sx=cx+wx*k,sy=cy+wy*k,sz=unit*k*.9;
        if(sx<-sz||sy<-sz||sx>w+sz||sy>h+sz)continue;
        const near=smooth(2.2,6,k);                       /* se desvanecen al pasar junto a la cámara */
        const alpha=(1-near)*clamp(intro*1.4-c.d*.4)*(1-smooth(.68,.8,p));
        if(alpha<=.01)continue;
        ctx.save();ctx.translate(sx,sy);ctx.rotate(c.a*spread*.9);ctx.globalAlpha=alpha;
        const g=ctx.createLinearGradient(-sz/2,-sz/2,sz/2,sz/2);
        const lum=.75+.25*c.d;
        g.addColorStop(0,`rgba(${255*lum|0},${226*lum|0},${160*lum|0},1)`);g.addColorStop(1,`rgba(${176*lum|0},${128*lum|0},${62*lum|0},1)`);
        ctx.fillStyle=g;
        const rr=sz*.18;ctx.beginPath();ctx.roundRect?ctx.roundRect(-sz/2,-sz/2,sz,sz,rr):ctx.rect(-sz/2,-sz/2,sz,sz);ctx.fill();
        ctx.restore();
      }
      /* los tres ojos del QR: viajan a las esquinas y se quedan como marco */
      const toCorner=easeInOut(smooth(.2,.62,p));
      const eyes=[{x:0,y:0,cx:0,cy:0},{x:n-7,y:0,cx:1,cy:0},{x:0,y:n-7,cx:0,cy:1}];
      const m=Math.min(w,h)*.05,eyeEnd=Math.min(w,h)*.09;
      eyes.forEach((e,i)=>{
        const sx0=cx+(e.x-n/2)*unit,sy0=cy+(e.y-n/2)*unit,size0=unit*7;
        const ex=e.cx?w-m-eyeEnd:m,ey=e.cy?h-m-eyeEnd:m;
        const x=lerp(sx0,ex,toCorner),y=lerp(sy0,ey,toCorner),s=lerp(size0,eyeEnd,toCorner);
        const a=clamp(intro*1.3-.2*i);
        ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#f1d49a';ctx.fillStyle='#f1d49a';
        ctx.shadowColor='rgba(241,212,154,.55)';ctx.shadowBlur=18*(1-toCorner)+6;
        const lw=Math.max(2,s/7);ctx.lineWidth=lw;
        if(toCorner<.98){
          ctx.strokeRect(x+lw/2,y+lw/2,s-lw,s-lw);
          ctx.globalAlpha=a*(1-toCorner);ctx.fillRect(x+s*2/7,y+s*2/7,s*3/7,s*3/7);
        }else{
          /* esquina de encuadre: dos trazos */
          const L=s;ctx.beginPath();
          const ox=e.cx?x+s:x,oy=e.cy?y+s:y,dx=e.cx?-1:1,dy=e.cy?-1:1;
          ctx.moveTo(ox,oy+dy*L);ctx.lineTo(ox,oy);ctx.lineTo(ox+dx*L,oy);ctx.lineWidth=3;ctx.stroke();
        }
        ctx.restore();
      });
      vignette(ctx,w,h,.55+.25*(1-sa));
    }
    return {load,paint,beats:[
      {from:0,to:.16,kicker:'Portal QR',title:'Un código. Una puerta.',text:'El QR de tu mesa no es un enlace: es la entrada.'},
      {from:.2,to:.6,kicker:'Escanea',title:'Atraviesa el código.',text:'Cada módulo se aparta para dejarte pasar.'},
      {from:.76,to:1.01,kicker:opts.brand,title:'Bienvenido. Tu mesa te espera.',text:'La carta, la reserva y el pedido, desde el primer gesto.',cta:true}
    ]};
  }

  /* ───────────────────────── 2 · LEVITATING BANQUET ─────────────────────────
     La mesa está puesta; los platos se elevan, giran en una constelación lenta sobre el mantel
     y vuelven a posarse servidos, cada uno en su sitio. DOM con transformaciones (nítido y ligero). */
  function banquetScene(el,opts){
    const stage=el.querySelector('.hw-banquet'),st={items:[]};
    async function load(){
      const r=rand(11);
      const narrow=root.innerWidth<640;
      const list=opts.media.dishes.slice(0,narrow?5:opts.media.dishes.length);
      stage.querySelectorAll('.hw-dish').forEach(n=>n.remove());
      st.items=list.map((d,i)=>{
        const wrap=document.createElement('div');wrap.className='hw-dish'+(d.tall?' hw-tall':'');
        const shadow=document.createElement('div');shadow.className='hw-shadow';
        const img=document.createElement('img');img.alt='';img.src=d.src;img.decoding='async';img.draggable=false;
        wrap.append(img);stage.append(shadow,wrap);
        const N=list.length,u=(i+.5)/N;
        return {wrap,img,shadow,tall:!!d.tall,
          /* sitio en la mesa: dos filas, la de delante más grande */
          rest:{x:lerp(-.38,.38,u)+(r()-.5)*.03,row:i%2},
          served:{x:lerp(-.4,.4,((i*3)%N+.5)/N),row:(i+1)%2},
          phase:r()*Math.PI*2,delay:r()*.12,spin:(r()-.5)*16,base:i/N*Math.PI*2};
      });
      /* decode() puede no acabar nunca si la página no se está pintando (pestaña de fondo, marco fuera de la vista): basta con que la foto haya llegado */
      const listo=i=>i.complete?null:new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})});
      await Promise.all(st.items.map(async({img})=>{await listo(img);if(img.decode)await Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,600))])}));
    }
    function place(it,p,t,W,H){
      const unit=W<640?W*.27:Math.min(W*.18,H*.24);
      const tableY=H*.8,rowY=[H*.9,H*.76],rowS=[1,.8];
      const size=unit*(it.tall?1.05:1);
      const rest={x:W/2+it.rest.x*W,y:rowY[it.rest.row],s:rowS[it.rest.row]};
      const srv={x:W/2+it.served.x*W,y:rowY[it.served.row],s:rowS[it.served.row]};
      /* fases con desfase por plato: elevar → constelación → posar servido */
      const up=easeOut(smooth(.1+it.delay,.36+it.delay,p));
      const down=easeInOut(smooth(.7+it.delay*.6,.92+it.delay*.4,p));
      const theta=it.base+lerp(0,Math.PI*1.25,smooth(.3,.78,p))+t*.08*(up-down>0?1:0);
      const rx=W*.34,ry=H*.1,cy=H*.5;
      const orbit={x:W/2+Math.cos(theta)*rx,y:cy+Math.sin(theta)*ry,s:.78+.22*(Math.sin(theta)+1)/2};
      const float=up*(1-down);
      /* de la mesa al aire con un arco, y del aire a la mesa */
      let x=lerp(lerp(rest.x,orbit.x,up),srv.x,down),y=lerp(lerp(rest.y,orbit.y,up),srv.y,down);
      const arc=Math.sin(Math.PI*up)*H*.06*(1-down)+Math.sin(Math.PI*down)*H*.05;
      y-=arc;
      const bob=Math.sin(t*1.1+it.phase)*H*.008*float;
      y+=bob;
      const s=lerp(lerp(rest.s,orbit.s,up),srv.s,down);
      const rot=it.spin*float+Math.sin(t*.7+it.phase)*2*float;
      /* aterrizaje: un leve aplastado al tocar */
      const land=down>.96&&down<1?1-(1-down)*25:0;
      const squash=1-.03*Math.max(0,Math.sin(Math.PI*clamp((down-.9)/.1)));
      it.wrap.style.width=it.wrap.style.height=`${size}px`;
      it.wrap.style.transform=`translate3d(${x-size/2}px,${y-size*(it.tall?.95:.62)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(s).toFixed(4)},${(s*squash).toFixed(4)})`;
      it.wrap.style.zIndex=String(Math.round(y+ (float>.5?(Math.sin(theta)*100):0))+1000);
      it.wrap.style.filter=`drop-shadow(0 ${(18+40*float)|0}px ${(14+30*float)|0}px rgba(0,0,0,${(.45-.15*float).toFixed(2)})) brightness(${(1+.08*float*Math.sin(theta)).toFixed(3)})`;
      /* sombra en la mesa: se encoge y difumina con la altura */
      const groundY=lerp(lerp(rest.y,tableY+(y-tableY)*.15,up),srv.y,down);
      const lift=clamp((groundY-y)/(H*.35));
      const sw=size*s*.8*(1-.45*lift);
      it.shadow.style.width=`${sw}px`;it.shadow.style.height=`${sw*.22}px`;
      it.shadow.style.transform=`translate3d(${x-sw/2}px,${groundY-sw*.11}px,0)`;
      it.shadow.style.opacity=String((.65*(1-lift*.85)).toFixed(3));
      it.shadow.style.filter=`blur(${(4+18*lift).toFixed(1)}px)`;
      void land;
    }
    function paint(p,t){
      const W=stage.clientWidth,H=stage.clientHeight;
      stage.style.setProperty('--glow',String((.35+.65*smooth(.85,1,p)).toFixed(3)));
      stage.style.setProperty('--lift',String((smooth(.1,.4,p)*(1-smooth(.72,.94,p))).toFixed(3)));
      for(const it of st.items)place(it,p,t,W,H);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Levitating Banquet',title:'La mesa está puesta.',text:'Todo listo para empezar.'},
      {from:.16,to:.66,kicker:'Cocina en el aire',title:'Y la cena se eleva.',text:'Cada plato flota, gira y se deja mirar.'},
      {from:.84,to:1.01,kicker:opts.brand,title:'Tu mesa, servida.',text:'Reserva y vive la cena antes de llegar.',cta:true}
    ]};
  }

  /* ───────────────────────── 3 · PIZZA CYCLONE ─────────────────────────
     Ocho porciones de ocho sabores salen del horno girando, forman un ciclón con harina, albahaca
     y brasas, y vuelven a cerrar una pizza entera con un golpe de harina. */
  function cycloneScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={slices:[],parts:[],embers:[]};
    async function load(){
      const imgs=await Promise.all(opts.media.slices.map(s=>loadImage(s.src)));
      st.slices=opts.media.slices.map((s,i)=>({...s,img:imgs[i]})).filter(s=>s.img);
      const r=rand(23);
      st.parts=Array.from({length:150},(_,i)=>({k:r(),h:r(),a:r()*Math.PI*2,kind:i%5,s:.5+r(),sp:.6+r()*.8}));
      st.embers=Array.from({length:60},()=>({x:r(),y:r(),s:.5+r()*1.5,sp:.3+r()*.7,ph:r()*6.28}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      /* horno: carbón arriba, brasa abajo */
      const bg=ctx.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,'#0c0807');bg.addColorStop(.6,'#1a0d08');bg.addColorStop(1,'#3a1608');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const heat=.55+.25*Math.sin(t*1.7)*Math.sin(t*.9)+.3*smooth(.2,.55,p)*(1-smooth(.75,.95,p));
      const glow=ctx.createRadialGradient(w/2,h*1.05,0,w/2,h*1.05,Math.max(w,h)*.75);
      glow.addColorStop(0,`rgba(255,120,40,${.55*heat})`);glow.addColorStop(.5,`rgba(200,70,20,${.22*heat})`);glow.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      /* brasas que suben */
      for(const e of st.embers){
        const y=h*(1-((e.y+t*e.sp*.08)%1)),x=w*e.x+Math.sin(t*e.sp+e.ph)*12;
        const a=(1-y/h)*.0+(y/h)*.8;
        ctx.fillStyle=`rgba(255,${150+e.s*40|0},70,${a*.7})`;ctx.beginPath();ctx.arc(x,y,e.s*1.3,0,7);ctx.fill();
      }
      /* en pantallas anchas la pizza va a la derecha del título; en móvil, más arriba */
      const wide=w>h*1.15,R=Math.min(w,h)*(wide?.22:.24),cx=wide?w*.64:w/2,baseY=wide?h*.56:h*.4;
      const reach=Math.min(1,(wide?Math.min(cx,w-cx):w/2)*.86/(R*2.5));  /* el remolino no se sale de pantalla */
      const lift=easeInOut(smooth(.1,.36,p));               /* las porciones se separan y suben */
      const back=easeInOut(smooth(.7,.9,p));                /* vuelven y cierran la pizza */
      const storm=lift*(1-back);
      const spinTotal=lerp(0,Math.PI*7,easeInOut(smooth(.08,.88,p)))+t*.15;
      const bounce=Math.sin(Math.PI*clamp((p-.88)/.06))*(1-smooth(.94,1,p));
      /* sombra de la pizza en la pala */
      ctx.save();ctx.globalAlpha=.55*(1-storm*.8);ctx.fillStyle='#000';
      ctx.filter&&(ctx.filter=`blur(${10+20*storm}px)`);
      ctx.beginPath();ctx.ellipse(cx,baseY+R*.95,R*1.05*(1-storm*.4),R*.22,0,0,7);ctx.fill();ctx.restore();
      ctx.filter&&(ctx.filter='none');
      /* ciclón: cada porción en una hélice (embudo más ancho arriba), con profundidad elíptica */
      const pose=(i,lag=0)=>{
        const a0=i*Math.PI/4-Math.PI/2;
        const ang=a0+spinTotal*(1+.04*storm*((i%3)-1))-lag;
        const hgt=storm*(.15+.85*((i*.37)%1))*h*(wide?.34:.22);
        const rad=R*storm*(1.25+1.25*(.15+.85*((i*.37)%1)))*reach;
        const depth=Math.sin(ang);
        return {ang,x:cx+Math.cos(ang)*rad,y:baseY-hgt+depth*rad*.26-bounce*R*.08,depth,sc:1+storm*(.12*depth-.1)};
      };
      const items=st.slices.map((s,i)=>({s,i,...pose(i)})).sort((a,b)=>a.depth-b.depth);
      for(const it of items){
        const s=it.s,size=R/s.len;                         /* la porción mide R desde el vértice */
        const trail=storm>.2?3:0;                          /* estela: la misma porción en ángulos anteriores */
        for(let k=trail;k>=0;k--){
          const q=k?pose(it.i,k*.09*storm):it;
          /* en reposo el vértice va al centro y la porción apunta hacia fuera; en el ciclón da volteretas */
          const rot=q.ang+Math.PI/2+storm*(q.ang*1.6+it.i);
          ctx.save();ctx.translate(q.x,q.y);ctx.rotate(rot);ctx.scale(q.sc,q.sc);
          ctx.globalAlpha=k?.14/k:1;
          ctx.drawImage(s.img,-s.ax*size,-s.ay*size,size,size);
          ctx.restore();
        }
      }
      /* ingredientes en el remolino: harina, albahaca, tomate y queso (formas simples, sin fotos) */
      for(const q of st.parts){
        const vis=storm*(.4+.6*q.s/1.5)+.0;
        if(vis<.02)continue;
        const hgt=q.h*h*(wide?.5:.32)*storm;
        const rad=(R*(.6+1.9*q.h)*storm+R*.3)*reach;
        const ang=q.a+spinTotal*q.sp*1.4;
        const x=cx+Math.cos(ang)*rad,y=baseY-hgt+Math.sin(ang)*rad*.26;
        const z=(Math.sin(ang)+1)/2;
        ctx.save();ctx.translate(x,y);ctx.rotate(ang*2);ctx.globalAlpha=vis*(.35+.65*z);
        const sz=(2+q.s*3)*(.7+.6*z);
        if(q.kind===0||q.kind===1){ctx.fillStyle='rgba(250,244,230,.9)';ctx.beginPath();ctx.arc(0,0,sz*.45,0,7);ctx.fill()}
        else if(q.kind===2){ctx.fillStyle='#3f8a3a';ctx.beginPath();ctx.ellipse(0,0,sz*1.6,sz*.75,0,0,7);ctx.fill();ctx.strokeStyle='rgba(20,60,20,.6)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-sz*1.4,0);ctx.lineTo(sz*1.4,0);ctx.stroke()}
        else if(q.kind===3){ctx.fillStyle='#c8321f';ctx.beginPath();ctx.arc(0,0,sz*.9,0,7);ctx.fill()}
        else{ctx.fillStyle='#f2c75c';ctx.fillRect(-sz*.6,-sz*.4,sz*1.2,sz*.8)}
        ctx.restore();
      }
      /* golpe de harina al cerrar */
      const puff=smooth(.86,.9,p)*(1-smooth(.9,1,p));
      if(puff>0){
        const g=ctx.createRadialGradient(cx,baseY,R*.6,cx,baseY,R*2.4);
        g.addColorStop(0,`rgba(255,248,235,${.0})`);g.addColorStop(.5,`rgba(255,246,230,${.35*puff})`);g.addColorStop(1,'rgba(255,246,230,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      }
      /* nombre del sabor que pasa por delante, durante el ciclón */
      if(storm>.6&&items.length){
        const front=items[items.length-1];
        ctx.save();ctx.globalAlpha=smooth(.6,1,storm)*.95;ctx.fillStyle='#fff3df';
        ctx.font=`600 ${Math.max(14,Math.min(w,h)*.026)}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=10;
        ctx.fillText(front.s.name,front.x,front.y+R*.25);ctx.restore();
        el.dataset.front=front.s.id;
      }else delete el.dataset.front;
      vignette(ctx,w,h,.6);
    }
    return {load,paint,beats:[
      {from:0,to:.1,kicker:'Pizza Cyclone',title:'Recién salida del horno.',text:'Ocho porciones. Ocho sabores.'},
      {from:.16,to:.7,kicker:'El remolino',title:'Cada sabor, en el aire.',text:'Harina, albahaca y brasa girando a tu alrededor.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Ocho sabores. Una pizza.',text:'Elige los tuyos y pídela entera.',cta:true}
    ]};
  }

  const SCENES={portal:portalScene,banquete:banquetScene,ciclon:cycloneScene};

  /* ───────────────────────── motor común ───────────────────────── */
  function mount(section,opts){
    const id=section.dataset.hero,make=SCENES[id];if(!make)return null;
    const scene=make(section,opts);
    const reduce=root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const beatsEl=section.querySelector('.hw-beats');
    /* textos del local por encima de los de la escena; vacío = el de la escena */
    const original=scene.beats.map(b=>({kicker:b.kicker,title:b.title,text:b.text,from:b.from,to:b.to})),said=(own,i,f)=>own?.[i]?.[f]||original[i][f]||'';
    beatsEl.replaceChildren(...scene.beats.map((b,i)=>{
      const n=document.createElement('div');n.className='hw-beat';n.dataset.i=String(i);
      const k=document.createElement('p');k.className='hw-kicker';k.textContent=said(opts.texts,i,'kicker');
      const t=document.createElement('h2');t.className='hw-title';t.textContent=said(opts.texts,i,'title');
      const x=document.createElement('p');x.className='hw-text';x.textContent=said(opts.texts,i,'text');
      n.append(k,t,x);
      if(b.cta){const a=document.createElement('div');a.className='hw-cta';
        for(const [label,href,id] of opts.cta){const l=document.createElement('a');l.href=href;l.textContent=label;if(id)l.dataset.cta=id;a.append(l)}
        n.append(a)}
      return n;
    }));
    const beats=[...beatsEl.children];
    const bar=section.querySelector('.hw-progress span');
    let visible=false,raf=0,t0=performance.now(),forced=null,introStart=0;
    const progress=()=>{
      if(forced!=null)return forced;
      if(reduce)return 1;
      const r=section.getBoundingClientRect(),span=section.offsetHeight-root.innerHeight;
      return span>0?clamp(-r.top/span):0;
    };
    function frame(now,pOverride,tOverride){
      const p=pOverride!=null?pOverride:progress();
      const t=tOverride!=null?tOverride:reduce?0:(now-t0)/1000;
      if(id==='portal'){opts.intro=reduce||pOverride!=null?1:clamp((now-introStart)/1400);}
      scene.paint(p,t);
      section.style.setProperty('--p',p.toFixed(4));
      section.dataset.progress=p.toFixed(3);
      if(bar)bar.style.transform=`scaleX(${p.toFixed(4)})`;
      scene.beats.forEach((b,i)=>{
        const fade=.04,a=(b.from<=0?1:smooth(b.from-fade,b.from+fade,p))*(b.to>=1?1:1-smooth(b.to-fade,b.to+fade,p));
        beats[i].style.opacity=a.toFixed(3);
        beats[i].style.transform=`translate3d(0,${((1-a)*18).toFixed(1)}px,0)`;
        beats[i].setAttribute('aria-hidden',a<.5?'true':'false');
        beats[i].querySelectorAll('a').forEach(l=>{l.tabIndex=a<.5?-1:0});
      });
    }
    function loop(now){
      raf=0;if(!visible||document.hidden||forced!=null)return;
      frame(now);
      if(!reduce)raf=requestAnimationFrame(loop);
    }
    const kick=()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop)};
    const io=new IntersectionObserver(es=>{for(const e of es){visible=e.isIntersecting;if(visible){if(!introStart)introStart=performance.now();kick()}}},{rootMargin:'100px'});
    const ac=new AbortController(),signal=ac.signal;let gone=false;
    const ready=scene.load().then(()=>{
      if(gone)return;
      io.observe(section);
      root.addEventListener('scroll',()=>{if(reduce)return;kick()},{passive:true,signal});
      root.addEventListener('resize',()=>{if(reduce){frame(performance.now())}else kick()},{signal});
      document.addEventListener('visibilitychange',kick,{signal});
      frame(performance.now());
      section.dataset.ready='1';
    });
    return {id,ready,original,
      setTexts(own){beats.forEach((n,i)=>{n.querySelector('.hw-kicker').textContent=said(own,i,'kicker');n.querySelector('.hw-title').textContent=said(own,i,'title');n.querySelector('.hw-text').textContent=said(own,i,'text')})},
      /* deja de escuchar y de pintar: el hero se cambia por otro */
      destroy(){gone=true;visible=false;ac.abort();io.disconnect();if(raf)cancelAnimationFrame(raf);raf=0},
      /* capturas deterministas: pinta un progreso y un reloj concretos sin depender del scroll */
      paintAt(p,t=0){forced=clamp(p);frame(performance.now(),forced,t)},
      release(){forced=null;kick()}};
  }

  /* Lotes siguientes: cada lote registra sus escenas desde su propio fichero (heroes-wow-loteN.js)
     con el mismo kit, sin tocar estas tres. */
  const register=(id,make)=>{if(typeof make==='function'&&!SCENES[id])SCENES[id]=make};
  const kit={clamp,lerp,smooth,easeOut,easeInOut,rand,loadImage,drawCover,fitCanvas,vignette};
  root.HeroesWow={mount,register,kit,_internals:{smooth,clamp,lerp}};
})(typeof window!=='undefined'?window:globalThis);
