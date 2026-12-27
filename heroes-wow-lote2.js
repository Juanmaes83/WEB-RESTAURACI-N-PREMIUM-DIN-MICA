/* Heroes WOW · lote 2 (25/12/2026): Fire Cathedral, Ocean in the Room y Burger Big Bang.
   Se registran en el motor de heroes-wow.js (HeroesWow.register) y usan su mismo kit: un progreso p ∈ [0,1]
   que sigue al scroll nativo y un reloj t que solo corre con la sección a la vista.
   DORMIDO como el lote 1: heroes-wow-lote2.html solo arranca si heroes-status responde enabled:true
   (HEROES_WOW_TEST=1, nunca en Producción). Medios: demos del repo con procedencia; ver docs/HEROES-WOW.md. */
(function(root){
  'use strict';
  const HW=root.HeroesWow;if(!HW||!HW.register)return;
  const {clamp,lerp,smooth,easeOut,easeInOut,rand,loadImage,drawCover,fitCanvas,vignette}=HW.kit;
  const TAU=Math.PI*2;

  /* lengua de fuego en un lienzo aparte: se pinta una vez y luego se estampa escalada (rápido) */
  function flameSprite(){
    const c=document.createElement('canvas');c.width=64;c.height=160;const x=c.getContext('2d');
    const g=x.createRadialGradient(32,128,2,32,104,64);
    g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.25,'rgba(255,214,120,.95)');
    g.addColorStop(.55,'rgba(255,120,30,.6)');g.addColorStop(1,'rgba(180,30,0,0)');
    x.fillStyle=g;x.beginPath();x.moveTo(32,0);
    x.bezierCurveTo(46,52,62,92,58,124);x.bezierCurveTo(54,152,10,152,6,124);x.bezierCurveTo(2,92,18,52,32,0);x.fill();
    return c;
  }

  /* ───────────────────────── 4 · FIRE CATHEDRAL ─────────────────────────
     A oscuras, una sola brasa en el altar. Al bajar, el fuego trepa por las columnas y cierra
     arcos apuntados de llama viva; la cámara recorre la nave, se enciende un rosetón de fuego
     y en el altar sube el chuletón sobre la parrilla. */
  function cathedralScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={dish:null,sprite:null,sparks:[],tongues:[]};
    const N=7,GAP=1.7;                                       /* arcos de la nave y distancia entre ellos */
    async function load(){
      st.sprite=flameSprite();
      st.dish=await loadImage(opts.media.catedral.dish);
      const r=rand(31);
      st.sparks=Array.from({length:130},()=>({x:r(),y:r(),s:.4+r()*1.6,sp:.25+r()*.9,ph:r()*TAU}));
      st.tongues=Array.from({length:96},()=>({u:r(),ph:r()*TAU,f:.7+r()*.9,s:.55+r()*.8}));
    }
    /* recorrido de un arco en el mundo: columna izquierda ↑, arco apuntado hasta la clave, arco ↓, columna derecha ↓ */
    function archPoint(u){
      const SP=1.45,AP=2.85;                                 /* arranque del arco y clave */
      if(u<.3){const k=u/.3;return [-1,k*SP]}
      if(u<.5){const k=(u-.3)/.2,a=1-k;return [-(a*a*1+2*a*k*.96)+0,a*a*SP+2*a*k*2.45+k*k*AP]}
      if(u<.7){const k=(u-.5)/.2,a=1-k;return [2*a*k*.96+k*k*1,a*a*AP+2*a*k*2.45+k*k*SP]}
      const k=(u-.7)/.3;return [1,SP*(1-k)];
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,hy=h*(wide?.5:.44);
      const f=Math.min(w*(wide?.5:.9),h*.62);                  /* píxeles por unidad a distancia 1 */
      const travel=easeInOut(smooth(.1,.84,p));
      const camZ=lerp(-.9,GAP*(N-4),travel);
      const altar=easeOut(smooth(.66,.9,p));
      const heat=(.75+.25*Math.sin(t*2.3)*Math.sin(t*1.1))*(1-.35*altar);
      /* piedra y humo */
      const bg=ctx.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,'#050304');bg.addColorStop(.55,'#120706');bg.addColorStop(1,'#240b05');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const proj=(X,Y,Z)=>{const d=Z-camZ;if(d<.12)return null;const s=f/d;return [cx+X*s,hy-(Y-1.05)*s,s]};
      /* rosetón al fondo de la nave */
      const roseZ=GAP*(N-1)+.9,rose=smooth(.4,.62,p),rp=proj(0,2.1,roseZ);
      ctx.globalCompositeOperation='lighter';
      if(rp&&rose>0){
        const [rx,ry,s]=rp,R=1.9*s,flick=.85+.15*Math.sin(t*6.1)*Math.sin(t*2.3);
        ctx.save();ctx.translate(rx,ry);ctx.rotate(t*.08);
        const halo=ctx.createRadialGradient(0,0,R*.1,0,0,R*2.2);
        halo.addColorStop(0,`rgba(255,170,70,${.35*rose})`);halo.addColorStop(1,'rgba(120,20,0,0)');
        ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,R*2.2,0,TAU);ctx.fill();
        for(const [lw,col] of [[R*.16,`rgba(255,90,20,${.25*rose*flick})`],[R*.06,`rgba(255,170,60,${.6*rose*flick})`],[R*.018,`rgba(255,240,190,${.9*rose})`]]){
          ctx.lineWidth=lw;ctx.strokeStyle=col;
          ctx.beginPath();ctx.arc(0,0,R,0,TAU*rose);ctx.stroke();
          ctx.beginPath();ctx.arc(0,0,R*.42,0,TAU*rose);ctx.stroke();
          for(let i=0;i<12;i++){const a=i*TAU/12;if(i/12>rose)break;
            ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.42,Math.sin(a)*R*.42);ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R);ctx.stroke();
            ctx.beginPath();ctx.arc(Math.cos(a+TAU/24)*R*.72,Math.sin(a+TAU/24)*R*.72,R*.14,0,TAU);ctx.stroke()}
        }
        ctx.restore();
      }
      /* arcos de fuego, del fondo hacia la cámara */
      let lit=0;
      for(let k=N-1;k>=0;k--){
        const Z=k*GAP,ign=smooth(.12+k*.05,.26+k*.05,p);
        if(ign>.5)lit++;
        const near=clamp(1-(Z-camZ)/(GAP*N));                 /* cerca = más brillo */
        const pts=[];
        for(let i=0;i<=48;i++){const [X,Y]=archPoint(i/48),q=proj(X,Y,Z);if(!q){pts.length=0;break}pts.push(q)}
        if(!pts.length)continue;
        const s=pts[0][2],seg=(a,b)=>{ctx.beginPath();for(let i=a;i<=b;i++){const q=pts[i];i===a?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1])}ctx.stroke()};
        /* piedra apagada */
        ctx.globalCompositeOperation='source-over';ctx.lineCap='round';ctx.lineJoin='round';
        ctx.lineWidth=.2*s;ctx.strokeStyle=`rgba(60,28,18,${.35+.3*near})`;seg(0,48);
        if(ign<=0)continue;
        ctx.globalCompositeOperation='lighter';
        const upto=Math.round(24*ign);                        /* el fuego sube por las dos columnas a la vez */
        for(const [lw,col] of [[.42,`rgba(255,80,10,${.1*heat})`],[.17,`rgba(255,130,40,${.32*heat})`],[.05,`rgba(255,232,170,${.85*heat})`]]){
          ctx.lineWidth=lw*s;ctx.strokeStyle=col;seg(0,upto);seg(48-upto,48);
        }
        /* lenguas de fuego estampadas a lo largo del tramo encendido */
        for(const g of st.tongues){
          const u=g.u<.5?g.u*ign:1-(1-g.u)*ign,i=Math.round(u*48),q=pts[i];
          const fl=.65+.35*Math.sin(t*7*g.f+g.ph)*Math.sin(t*3.1*g.f+g.ph*2);
          const fh=Math.min(1.05*s,h*.2)*g.s*fl*heat,fw=fh*.42,sway=Math.sin(t*3.3*g.f+g.ph)*fw*.25;
          ctx.globalAlpha=clamp(.3+.35*near)*(.45+.55*fl)*(s>h*.5?.55:1);
          ctx.drawImage(st.sprite,q[0]-fw/2+sway,q[1]-fh*.85,fw,fh);
          ctx.globalAlpha*=.45;ctx.drawImage(st.sprite,q[0]-fw*.9+sway*1.6,q[1]-fh*1.5,fw*1.8,fh*1.7);
        }
        ctx.globalAlpha=1;
        /* reflejo del arco en el suelo de piedra pulida */
        const ref=[];for(let i=0;i<=48;i++){const [X,Y]=archPoint(i/48),q=proj(X,-Y*.9,Z);if(!q){ref.length=0;break}ref.push(q)}
        if(ref.length){ctx.lineWidth=.12*s;ctx.strokeStyle=`rgba(255,120,40,${.12*heat*ign})`;
          ctx.beginPath();for(let i=0;i<=upto;i++){const q=ref[i];i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();
          ctx.beginPath();for(let i=48-upto;i<=48;i++){const q=ref[i];i>48-upto?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke()}
        /* resplandor en el suelo al pie de cada columna */
        for(const q of [pts[0],pts[48]]){
          const g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],s*.9);
          g.addColorStop(0,`rgba(255,120,40,${.25*ign*heat})`);g.addColorStop(1,'rgba(0,0,0,0)');
          ctx.fillStyle=g;ctx.fillRect(q[0]-s,q[1]-s,s*2,s*2);
        }
      }
      el.dataset.lit=String(lit);
      /* brasas que suben, más deprisa cuanto más arde la nave */
      const blaze=smooth(.1,.4,p);
      for(const e of st.sparks){
        const y=h*(1-((e.y+t*e.sp*(.05+.08*blaze)+p*e.sp*.6)%1)),x=w*e.x+Math.sin(t*e.sp*2+e.ph)*14;
        const a=(.15+.85*blaze)*(y/h);
        ctx.fillStyle=`rgba(255,${150+e.s*40|0},70,${(a*.8).toFixed(3)})`;ctx.beginPath();ctx.arc(x,y,e.s*1.2,0,TAU);ctx.fill();
      }
      ctx.globalCompositeOperation='source-over';
      /* la primera brasa, sola, en el altar */
      const ember=1-smooth(.1,.22,p);
      if(ember>0){
        const ex=cx,ey=hy+h*.16,r=Math.min(w,h)*(.02+.006*Math.sin(t*3));
        const g=ctx.createRadialGradient(ex,ey,0,ex,ey,r*7);
        g.addColorStop(0,`rgba(255,235,190,${ember})`);g.addColorStop(.15,`rgba(255,140,50,${.8*ember})`);g.addColorStop(1,'rgba(120,20,0,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(ex,ey,r*7,0,TAU);ctx.fill();
      }
      /* altar: el chuletón sube sobre la parrilla, con la brasa debajo */
      if(altar>0&&st.dish){
        const D=Math.min(w*(wide?.29:.78),h*.46),dx=wide?w*.74:cx,dy=lerp(h*1.15,hy+h*(wide?.12:.06),altar);
        const glow=ctx.createRadialGradient(dx,dy+D*.25,0,dx,dy+D*.25,D*.9);
        glow.addColorStop(0,`rgba(255,120,30,${.55*altar})`);glow.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=glow;ctx.fillRect(dx-D,dy-D,D*2,D*2);
        ctx.save();ctx.strokeStyle=`rgba(40,22,16,${altar})`;ctx.lineWidth=Math.max(2,D*.012);
        for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(dx+i*D*.09-D*.04,dy+D*.3);ctx.lineTo(dx+i*D*.09+D*.04,dy+D*.12);ctx.stroke()}
        ctx.restore();
        const ar=st.dish.naturalWidth/st.dish.naturalHeight,dw=ar>=1?D:D*ar,dh=ar>=1?D/ar:D;
        ctx.globalAlpha=altar;ctx.drawImage(st.dish,dx-dw/2,dy-dh/2,dw,dh);ctx.globalAlpha=1;
        el.dataset.dish=altar>.5?'1':'0';
      }else el.dataset.dish='0';
      vignette(ctx,w,h,.72);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Fire Cathedral',title:'Donde nace el fuego.',text:'Un asador con alma de catedral.'},
      {from:.22,to:.62,kicker:'La nave',title:'Arcos de llama viva.',text:'Encina, sarmiento y brasa: cada fuego tiene su voz.'},
      {from:.88,to:1.01,kicker:opts.brand,title:'El fuego, en tu mesa.',text:'Reserva la barra frente a la brasa.',cta:true}
    ]};
  }

  /* ───────────────────────── 5 · OCEAN IN THE ROOM ─────────────────────────
     La barra de la marisquería, en calma. El agua entra por el suelo y sube con su oleaje;
     bajo la superficie todo se refracta, bailan las cáusticas, pasan bancos de peces y burbujas.
     El plato del día flota en el centro y, cuando el agua se retira, queda servido. */
  function oceanScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={room:null,dish:null,off:null,offKey:'',fish:[],bubbles:[]};
    async function load(){
      [st.room,st.dish]=await Promise.all([loadImage(opts.media.oceano.room),loadImage(opts.media.oceano.dish)]);
      const r=rand(47);
      st.fish=Array.from({length:48},(_,i)=>{const school=i%4;return {x:r(),y:.25+school*.17+(r()-.5)*.08,sp:.5+r()*.6,s:.6+r()*.9,ph:r()*TAU,dir:school%2?-1:1,near:r()>.7}});
      st.bubbles=Array.from({length:110},()=>({x:r(),y:r(),s:.6+r()*2.6,sp:.4+r()*.9,ph:r()*TAU}));
    }
    /* la sala ya escalada en un lienzo aparte, en píxeles reales, para recortarla en tiras refractadas */
    function roomCanvas(W,H,k){
      const key=`${W}x${H}x${k.toFixed(3)}`;if(st.offKey===key)return st.off;
      const c=st.off||document.createElement('canvas');c.width=W;c.height=H;
      const x=c.getContext('2d');x.fillStyle='#0b1418';x.fillRect(0,0,W,H);drawCover(x,st.room,W,H,k,.5,.55);
      /* copia desenfocada y fría para bajo el agua */
      const c2=st.offBlur||document.createElement('canvas');c2.width=W;c2.height=H;
      const x2=c2.getContext('2d');x2.filter='blur(5px) saturate(.8) brightness(.85)';x2.drawImage(c,0,0);x2.filter='none';
      st.off=c;st.offBlur=c2;st.offKey=key;return c;
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      if(!w||!h)return;   /* la vista previa puede estar oculta: sin tamaño no hay sala que recortar */
      const dpr=canvas.width/w,W=canvas.width,H=canvas.height;
      const wide=w>h*1.15,cx=wide?w*.71:w/2;
      const rise=easeInOut(smooth(.05,.4,p)),drain=easeInOut(smooth(.76,.93,p)),fill=rise*(1-drain);
      el.dataset.water=fill.toFixed(2);
      const L=lerp(h*1.04,-h*.1,fill);                       /* altura de la superficie en pantalla */
      const off=roomCanvas(W,H,1.02+.05*Math.round(fill*20)/20);
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(off,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
      /* la sala se oscurece un poco al llenarse */
      ctx.fillStyle=`rgba(6,16,22,${.25*fill})`;ctx.fillRect(0,0,w,h);
      const wave=x=>L+Math.sin(x*.012+t*2)*6*(.4+fill)+Math.sin(x*.031-t*1.3)*3;
      if(L<h){
        ctx.save();ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=12)ctx.lineTo(x,wave(x));ctx.lineTo(w,h);ctx.closePath();ctx.clip();
        /* refracción: la sala se redibuja en tiras finas desplazadas por ondas */
        ctx.setTransform(1,0,0,1,0,0);
        const top=Math.max(0,Math.floor((L-10)*dpr)),step=Math.max(2,Math.round(3*dpr));
        for(let y=top;y<H;y+=step){
          const yy=y/dpr,dz=clamp((yy-L)/h);
          const dx=(Math.sin(yy*.035+t*1.6)*6+Math.sin(yy*.011-t*.9)*4)*(.4+dz)*dpr;
          ctx.drawImage(st.offBlur,0,y,W,step,dx,y,W,step);
        }
        ctx.setTransform(dpr,0,0,dpr,0,0);
        const tint=ctx.createLinearGradient(0,Math.max(0,L),0,h);
        tint.addColorStop(0,'rgba(24,130,158,.5)');tint.addColorStop(.5,'rgba(8,62,96,.72)');tint.addColorStop(1,'rgba(2,16,34,.92)');
        ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
        ctx.globalCompositeOperation='lighter';
        /* rayos de luz desde la superficie */
        for(let i=0;i<6;i++){
          const x0=w*(.1+i*.17)+Math.sin(t*.4+i)*30,len=h*1.2;
          const g=ctx.createLinearGradient(0,L,0,L+len);g.addColorStop(0,`rgba(170,240,255,${.2*fill})`);g.addColorStop(1,'rgba(170,240,255,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0-20,L);ctx.lineTo(x0+20,L);ctx.lineTo(x0+110,L+len);ctx.lineTo(x0+30,L+len);ctx.fill();
        }
        /* cáusticas: redes de luz que se cruzan y ondulan */
        ctx.lineWidth=2.2;
        for(let i=0;i<16;i++){
          const yb=L+(h-L)*((i+.5)/16),amp=10+((i*7)%5)*4;
          ctx.strokeStyle=`rgba(180,250,255,${(.17*(1-i/18)).toFixed(3)})`;ctx.beginPath();
          for(let x=0;x<=w;x+=16){const y=yb+Math.sin(x*.02+t*(1+i*.07)+i)*amp+Math.sin(x*.047-t*1.4+i*2)*amp*.5;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
          ctx.stroke();
        }
        ctx.globalCompositeOperation='source-over';
        /* bancos de peces: siluetas sencillas que nadan y mueven la cola */
        const school=smooth(.3,.5,p)*(1-drain);
        if(school>0)for(const f of st.fish){
          const x=w*(((f.x+f.dir*(t*f.sp*.03+p*f.sp*.9))%1.25+1.25)%1.25-.12),y=L+(h-L)*f.y+Math.sin(t*1.5+f.ph)*8;
          if(y<L+18)continue;
          const S=(f.near?38:17)*f.s,wag=Math.sin(t*9*f.sp+f.ph)*.35;
          ctx.save();ctx.translate(x,y);ctx.scale(f.dir,1);ctx.globalAlpha=school*(f.near?.85:.45);
          let body='rgba(10,50,62,.9)';
          if(f.near){body=ctx.createLinearGradient(0,-S*.36,0,S*.36);body.addColorStop(0,'#5d8fa0');body.addColorStop(.5,'#d8eef2');body.addColorStop(1,'#f4fbfc')}
          ctx.fillStyle=body;
          ctx.beginPath();ctx.ellipse(0,0,S,S*.36,0,0,TAU);ctx.fill();
          ctx.beginPath();ctx.moveTo(-S*.2,-S*.3);ctx.lineTo(S*.2,-S*.62);ctx.lineTo(S*.35,-S*.3);ctx.closePath();ctx.fill();
          if(f.near){ctx.fillStyle='#0b2430';ctx.beginPath();ctx.arc(S*.62,-S*.06,S*.07,0,TAU);ctx.fill();ctx.fillStyle=body}
          ctx.beginPath();ctx.moveTo(-S*.85,0);ctx.lineTo(-S*1.5,-S*.4+wag*S*.3);ctx.lineTo(-S*1.5,S*.4+wag*S*.3);ctx.closePath();ctx.fill();
          ctx.restore();
        }
        /* burbujas */
        ctx.strokeStyle='rgba(225,250,255,.55)';ctx.lineWidth=1;
        for(const b of st.bubbles){
          const y=h-((b.y*h+t*b.sp*40+p*h*b.sp*1.4)%(h-Math.max(0,L)+20)),x=w*b.x+Math.sin(t*2*b.sp+b.ph)*10;
          if(y<L+4)continue;ctx.globalAlpha=.3+.5*fill;ctx.beginPath();ctx.arc(x,y,b.s,0,TAU);ctx.stroke();
        }
        ctx.globalAlpha=1;ctx.restore();
        /* línea de la superficie con su brillo */
        if(L>-20){
          ctx.strokeStyle='rgba(230,252,255,.75)';ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=w;x+=12){const y=wave(x);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
          const band=ctx.createLinearGradient(0,L-24,0,L+30);band.addColorStop(0,'rgba(200,245,255,0)');band.addColorStop(.5,'rgba(200,245,255,.18)');band.addColorStop(1,'rgba(200,245,255,0)');
          ctx.fillStyle=band;ctx.fillRect(0,L-24,w,54);
        }
      }
      /* el plato del día flota en el centro y, al vaciarse, se posa servido */
      const show=smooth(.42,.56,p);
      if(show>0&&st.dish){
        const D=Math.min(w*(wide?.31:.74),h*.44),bob=Math.sin(t*.8)*8*(1-drain);
        const dy=lerp(h*.46,h*.58,drain)+bob,rot=Math.sin(t*.5)*.05*(1-drain);
        const halo=ctx.createRadialGradient(cx,dy,0,cx,dy,D*.85);
        halo.addColorStop(0,`rgba(180,240,255,${.28*show*(1-drain*.6)})`);halo.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=halo;ctx.fillRect(cx-D,dy-D,D*2,D*2);
        const ar=st.dish.naturalWidth/st.dish.naturalHeight,dw=ar>=1?D:D*ar,dh=ar>=1?D/ar:D;
        ctx.save();ctx.translate(cx,dy);ctx.rotate(rot);ctx.globalAlpha=show;ctx.drawImage(st.dish,-dw/2,-dh/2,dw,dh);ctx.restore();
        el.dataset.dish=show>.5?'1':'0';
      }else el.dataset.dish='0';
      const veil=ctx.createLinearGradient(0,0,w*.62,0);veil.addColorStop(0,'rgba(2,10,16,.62)');veil.addColorStop(1,'rgba(2,10,16,0)');
      ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
      vignette(ctx,w,h,.55);
    }
    return {load,paint,beats:[
      {from:0,to:.1,kicker:'Ocean in the Room',title:'El mar entra en la sala.',text:'Pescado del día, a pie de barra.'},
      {from:.46,to:.72,kicker:'Bajo el agua',title:'Fresco como la marea.',text:'Lonja de esta mañana, sal y brasa.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Del mar a tu mesa.',text:'Reserva y te guardamos la pesca del día.',cta:true}
    ]};
  }

  /* ───────────────────────── 6 · BURGER BIG BANG ─────────────────────────
     Un punto de calor en el vacío. Estalla: las nueve capas de la hamburguesa salen disparadas
     y orbitan como planetas entre sésamo y chispas; luego la gravedad las devuelve una a una,
     de la base al pan de arriba, y la hamburguesa cierra con un golpe. */
  function bigBangScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={layers:[],stars:[],debris:[]};
    async function load(){
      const L=opts.media.bigbang.layers,imgs=await Promise.all(L.map(l=>loadImage(l.src)));
      st.layers=L.map((l,i)=>({...l,img:imgs[i]})).filter(l=>l.img);
      const r=rand(59);
      st.stars=Array.from({length:240},()=>({a:r()*TAU,r:r(),z:.3+r()*.7,tw:r()*TAU}));
      st.debris=Array.from({length:170},(_,i)=>({a:r()*TAU,r:.3+r()*.9,s:.6+r()*1.4,kind:i%4,sp:.5+r()*.9,tilt:r()*TAU}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,cy=h*(wide?.5:.42);
      const M=Math.max(w,h);
      ctx.fillStyle='#030207';ctx.fillRect(0,0,w,h);
      const bang=smooth(.13,.17,p),out=easeOut(smooth(.14,.36,p));
      /* nebulosa: aparece tras el estallido */
      for(const [ox,oy,r0,col] of [[-.2,-.1,.55,'120,40,160'],[.25,.15,.5,'255,120,40'],[0,.3,.45,'40,80,200']]){
        const g=ctx.createRadialGradient(cx+ox*w,cy+oy*h,0,cx+ox*w,cy+oy*h,M*r0);
        g.addColorStop(0,`rgba(${col},${.18*out})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      }
      /* estrellas: con el estallido se estiran hacia fuera (salto) y luego quedan quietas */
      const warp=smooth(.14,.3,p)*(1-smooth(.3,.5,p));
      for(const s of st.stars){
        const R=(.05+s.r*.95)*M*.75*(1+.25*out),x=cx+Math.cos(s.a)*R,y=cy+Math.sin(s.a)*R*.8;
        const a=(.25+.6*s.z)*(.5+.5*Math.sin(t*2+s.tw));
        if(warp>.05){const R2=R*(1-.35*warp*s.z);ctx.strokeStyle=`rgba(230,235,255,${a})`;ctx.lineWidth=s.z*1.4;
          ctx.beginPath();ctx.moveTo(cx+Math.cos(s.a)*R2,cy+Math.sin(s.a)*R2*.8);ctx.lineTo(x,y);ctx.stroke()}
        else{ctx.fillStyle=`rgba(230,235,255,${a})`;ctx.fillRect(x,y,s.z*1.6,s.z*1.6)}
      }
      /* la singularidad: un punto de calor que late y crece hasta estallar */
      const pre=1-smooth(.15,.2,p);
      if(pre>0){
        const r=(5+4*Math.sin(t*5))*(1+smooth(0,.14,p)*3);
        const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r*9);
        g.addColorStop(0,`rgba(255,255,240,${pre})`);g.addColorStop(.12,`rgba(255,200,120,${.9*pre})`);g.addColorStop(1,'rgba(255,90,20,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r*9,0,TAU);ctx.fill();
      }
      /* onda expansiva y destello */
      const ring=smooth(.14,.42,p);
      if(ring>0&&ring<1){ctx.strokeStyle=`rgba(255,220,170,${.7*(1-ring)})`;ctx.lineWidth=4+20*(1-ring);
        ctx.beginPath();ctx.ellipse(cx,cy,ring*M*.85,ring*M*.55,0,0,TAU);ctx.stroke()}
      /* capas: centro → órbita → caen apiladas, de la base al pan de arriba */
      const K=.6,HS=1.0102*K+.11,U=Math.min(h*(wide?.66:.52)/HS,w*(wide?.5:.9)/.52),stackTop=cy-U*HS/2;
      const Rorb=Math.min(w,h)*(wide?.38:.36),spin=lerp(0,Math.PI*3,smooth(.14,.72,p))+t*.12;
      const n=st.layers.length;let landed=0;
      const items=st.layers.map(l=>{
        const o=l.order,a=o*TAU/n+spin,rad=Rorb*(.72+.42*((o*.37)%1));
        const ox=cx+Math.cos(a)*rad*(wide?1.18:1),oy=cy+Math.sin(a)*rad*.52,depth=Math.sin(a);
        const fx=cx,fy=stackTop+(l.top*K+l.h/2)*U;
        const tl=.58+(n-1-o)*.03,land=smooth(tl,tl+.07,p),fall=land*land;
        if(land>=1)landed++;
        const x=lerp(lerp(cx,ox,out),fx,fall),y=lerp(lerp(cy,oy,out),fy,fall);
        const sc=lerp(.82+.22*depth,1,fall)*(.15+.85*out);
        const rot=(1-fall)*out*(o*1.3+spin*.55);
        const sq=Math.sin(Math.PI*clamp((p-(tl+.07))/.03))*.1;
        return {l,x,y,sc,rot,sq,depth,land,key:land>=1?10+(n-o):50+depth};
      }).sort((a,b)=>a.key-b.key);
      el.dataset.stack=String(landed);
      /* sombra bajo la hamburguesa montada */
      const built=smooth(.6,.9,p);
      if(built>0){ctx.save();ctx.globalAlpha=.6*built;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(14px)');
        ctx.beginPath();ctx.ellipse(cx,stackTop+U*HS,U*.28,U*.05,0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none')}
      if(out>0)for(const it of items){
        const l=it.l,lw=l.w*U*it.sc,lh=l.h*U*it.sc;
        ctx.save();ctx.translate(it.x,it.y);ctx.rotate(it.rot);ctx.scale(1+it.sq*.6,1-it.sq);
        ctx.globalAlpha=clamp(out*1.6);ctx.drawImage(l.img,-lw/2,-lh/2,lw,lh);ctx.restore();
      }
      /* sésamo, chispas, gotas de salsa y migas en el remolino */
      const fly=out*(1-smooth(.62,.86,p));
      if(fly>.02){
        ctx.globalCompositeOperation='lighter';
        for(const d of st.debris){
          const a=d.a+spin*d.sp*1.3,R=Rorb*d.r*1.8*out,x=cx+Math.cos(a)*R*(wide?1.3:1),y=cy+Math.sin(a)*R*.55;
          ctx.globalAlpha=fly*(.4+.6*(Math.sin(a)+1)/2);
          if(d.kind===0){ctx.fillStyle='#f6e7c4';ctx.beginPath();ctx.ellipse(x,y,2.2*d.s,1.1*d.s,d.tilt+a,0,TAU);ctx.fill()}
          else if(d.kind===1){ctx.fillStyle='#ffb050';ctx.fillRect(x,y,1.6*d.s,1.6*d.s)}
          else if(d.kind===2){ctx.fillStyle='#c8321f';ctx.beginPath();ctx.arc(x,y,1.8*d.s,0,TAU);ctx.fill()}
          else{ctx.fillStyle='#d9a05a';ctx.fillRect(x,y,2.4*d.s,1.4*d.s)}
        }
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      }
      /* golpe final: anillo de polvo dorado en la base */
      const slam=smooth(.88,.9,p)*(1-smooth(.9,.99,p));
      if(slam>0){const R=U*(.3+.5*smooth(.88,.99,p));ctx.strokeStyle=`rgba(255,214,150,${.5*slam})`;ctx.lineWidth=3;
        ctx.beginPath();ctx.ellipse(cx,stackTop+U*HS,R,R*.18,0,0,TAU);ctx.stroke()}
      /* nombre de la capa que pasa por delante, en órbita */
      const orbit=out*(1-smooth(.56,.62,p));
      if(orbit>.6&&items.length){
        const front=items.filter(i=>i.land<.01&&(!wide||i.x>w*.52)).sort((a,b)=>b.depth-a.depth)[0];
        if(front){ctx.save();ctx.globalAlpha=smooth(.6,1,orbit)*.95;ctx.fillStyle='#fff3df';
          ctx.font=`600 ${Math.max(14,Math.min(w,h)*.026)}px "Cormorant Garamond", Georgia, serif`;ctx.textAlign='center';
          ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=10;ctx.fillText(front.l.label,front.x,front.y+front.l.h*U*front.sc*.5+22);ctx.restore();
          el.dataset.front=front.l.id}
        else delete el.dataset.front;
      }else delete el.dataset.front;
      /* luz de contorno cuando ya está montada */
      if(built>0){const g=ctx.createRadialGradient(cx,cy,U*.2,cx,cy,U*.9);g.addColorStop(0,'rgba(255,190,110,0)');
        g.addColorStop(.6,`rgba(255,170,90,${.12*built})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      /* destello del estallido: luz cálida desde el centro, no un velo gris */
      const flash=bang*(1-smooth(.16,.24,p));
      if(flash>0){const g=ctx.createRadialGradient(cx,cy,0,cx,cy,M*.9);
        g.addColorStop(0,`rgba(255,252,240,${flash})`);g.addColorStop(.25,`rgba(255,200,120,${.75*flash})`);g.addColorStop(1,'rgba(255,90,20,0)');
        ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
      const veil=ctx.createLinearGradient(0,0,w*.6,0);veil.addColorStop(0,'rgba(3,2,7,.55)');veil.addColorStop(1,'rgba(3,2,7,0)');
      ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
      vignette(ctx,w,h,.55);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Burger Big Bang',title:'Al principio, un punto de calor.',text:'Brasa a trescientos grados.'},
      {from:.3,to:.56,kicker:'La expansión',title:'Nueve capas en órbita.',text:'Brioche, cheddar, carne a la brasa: cada una, su planeta.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Y todo encaja.',text:'Pídela a tu gusto: la gravedad la ponemos nosotros.',cta:true}
    ]};
  }

  HW.register('catedral',cathedralScene);
  HW.register('oceano',oceanScene);
  HW.register('bigbang',bigBangScene);
})(typeof window!=='undefined'?window:globalThis);
