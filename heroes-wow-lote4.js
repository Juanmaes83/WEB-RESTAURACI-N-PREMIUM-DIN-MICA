/* Heroes WOW · lote 4 (25/12/2026): Neon Night Market, Four Seasons in a Glass y Bakery Sunrise.
   Se registran en el motor de heroes-wow.js (HeroesWow.register) con su kit común: progreso p ∈ [0,1] del scroll
   nativo y reloj t que solo corre con la sección a la vista.
   DORMIDO: heroes-wow-lote4.html solo arranca si heroes-status responde enabled:true (HEROES_WOW_TEST=1, nunca en
   Producción). Medios: demos del repo con procedencia; ver docs/HEROES-WOW-LOTES.md. */
(function(root){
  'use strict';
  const HW=root.HeroesWow;if(!HW||!HW.register)return;
  const {clamp,lerp,smooth,easeOut,easeInOut,rand,loadImage,drawCover,fitCanvas,vignette}=HW.kit;
  const TAU=Math.PI*2;
  const fitImg=(img,D)=>{const ar=img.naturalWidth/img.naturalHeight;return ar>=1?[D,D/ar]:[D*ar,D]};
  const veil=(ctx,w,h,a=.55,col='3,2,7')=>{const g=ctx.createLinearGradient(0,0,w*.6,0);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)};
  const mixRGB=(a,b,k)=>a.map((v,i)=>Math.round(lerp(v,b[i],k)));
  const rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const shadow=(ctx,x,y,rx,ry,a)=>{ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(12px)');ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none')};

  /* ───────────────────────── 11 · NEON NIGHT MARKET ─────────────────────────
     Una calle de noche bajo la lluvia. Al bajar, los rótulos de neón de los puestos se encienden uno a uno,
     con su reflejo en el asfalto mojado, y la cámara avanza entre ellos. Cada puesto lanza su plato hacia
     nosotros al pasar y, al final, llegamos al mostrador del puesto de la casa, con su rótulo encendido. */
  function marketScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.mercado,st={dishes:[],rain:[],steam:[]};
    const SIGNS=[['RAMEN','#ff3b8d'],['TACOS','#2ee6ff'],['GYOZA','#ffd23b'],['SUSHI','#8b5bff'],['DIM SUM','#4dff9b'],['NOODLES','#ff6a3b']];
    async function load(){
      const imgs=await Promise.all(M.dishes.map(loadImage));
      st.dishes=imgs.filter(Boolean);
      const r=rand(131);
      st.rain=Array.from({length:260},()=>({x:r(),y:r(),l:.5+r(),sp:.8+r()*.6}));
      st.steam=Array.from({length:30},()=>({x:r(),ph:r()*TAU,s:.5+r()}));
    }
    function neonText(txt,x,y,size,col,on,flick,t,vertical){
      const a=on*(flick?(.55+.45*Math.sign(Math.sin(t*23+x))*Math.sin(t*7+y)**2):1);
      ctx.save();ctx.font=`700 ${size}px "Segoe UI",system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
      const draw=()=>{if(vertical){[...txt].forEach((c,i)=>ctx.fillText(c,x,y+(i-(txt.length-1)/2)*size*1.05))}else ctx.fillText(txt,x,y)};
      ctx.globalAlpha=.18;ctx.fillStyle='#000';draw();                                  /* tubo apagado */
      if(a>0){ctx.globalAlpha=a;ctx.shadowColor=col;ctx.shadowBlur=size*.9;ctx.fillStyle=col;draw();
        ctx.shadowBlur=size*.25;ctx.fillStyle='#fff';ctx.globalAlpha=a*.85;draw()}
      ctx.restore();
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.62:w/2,hz=h*(wide?.44:.4);
      /* cielo de noche */
      const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#05040d');bg.addColorStop(.45,'#140b24');bg.addColorStop(1,'#07060c');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const travel=easeInOut(smooth(.2,.8,p));
      const N=SIGNS.length,f=Math.min(w,h)*(wide?.9:1.1);
      let lit=0;
      /* puestos: dos filas, izquierda y derecha, a profundidad creciente; se pintan de lejos a cerca */
      const stalls=[];
      for(let i=0;i<N;i++){
        const side=i%2?1:-1,z=1.4+i*1.25-travel*(N*1.25-1.2);
        stalls.push({i,side,z});
      }
      stalls.sort((a,b)=>b.z-a.z);
      const glowLayer=[];
      for(let i=0;i<N;i++)if(smooth(.04+i*.035,.1+i*.035,p)>.5)lit++;
      /* bruma de neón sobre el horizonte */
      const haze=ctx.createRadialGradient(cx,hz,0,cx,hz,w*.6);haze.addColorStop(0,`rgba(150,60,200,${.08+.25*clamp(lit/N)})`);haze.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
      for(const s of stalls){
        if(s.z<.6)continue;
        const fade=smooth(.6,1.1,s.z);
        const k=f/s.z,X=cx+s.side*1.25*k,Y=hz,W=k*.9,H=k*1.1;
        const on=smooth(.04+s.i*.035,.1+s.i*.035,p)*fade;
        const [txt,col]=SIGNS[s.i];
        /* fachada del puesto */
        ctx.globalAlpha=fade;
        ctx.fillStyle='rgb(22,14,34)';ctx.fillRect(X-W/2,Y-H*.55,W,H*1.25);
        ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillRect(X-W/2,Y-H*.55,W*.06,H*1.25);
        /* ventana del puesto con la cocina encendida */
        const win=ctx.createLinearGradient(0,Y+H*.05,0,Y+H*.42);win.addColorStop(0,`rgba(255,196,120,${.75*on})`);win.addColorStop(1,`rgba(140,60,40,${.5*on})`);
        ctx.fillStyle=win;ctx.fillRect(X-W*.4,Y+H*.05,W*.8,H*.36);
        ctx.fillStyle='rgba(10,6,16,.9)';ctx.fillRect(X-W*.46,Y+H*.4,W*.92,H*.07);
        /* guirnalda de bombillas */
        for(let j=0;j<9;j++){const bx=X-W*.45+j*W*.9/8,byy=Y-H*.12+Math.sin(j/8*Math.PI)*H*.05;
          ctx.fillStyle=`rgba(255,220,150,${.3+.7*on*(.7+.3*Math.sin(t*3+j))})`;ctx.beginPath();ctx.arc(bx,byy,Math.max(1,k*.012),0,TAU);ctx.fill()}
        /* toldo y luz cálida del mostrador */
        const lamp=ctx.createLinearGradient(0,Y,0,Y+H*.5);lamp.addColorStop(0,`rgba(255,170,90,${.55*on})`);lamp.addColorStop(1,'rgba(255,120,60,0)');
        ctx.fillStyle=lamp;ctx.fillRect(X-W*.45,Y,W*.9,H*.5);
        ctx.fillStyle=col;ctx.globalAlpha=.55*on+.1;
        for(let j=0;j<6;j++){ctx.fillRect(X-W/2+j*W/6,Y-H*.08,W/12,H*.08)}
        ctx.globalAlpha=1;
        neonText(txt,X,Y-H*.32,clamp(k*.15,8,h*.07),col,on,s.i===2,t,false);ctx.globalAlpha=1;
        glowLayer.push({X,Y,W,H,col,on,k});
      }
      el.dataset.signs=String(lit);
      /* suelo mojado y reflejos de neón */
      ctx.fillStyle='#08070d';ctx.fillRect(0,hz+f*.42/1.4,w,h);
      const ground=hz+f*.42/1.4;
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(const g of glowLayer){
        const rg=ctx.createLinearGradient(0,ground,0,h);rg.addColorStop(0,g.col);rg.addColorStop(1,'rgba(0,0,0,0)');
        ctx.globalAlpha=.22*g.on;ctx.fillStyle=rg;
        const wob=Math.sin(t*2+g.X*.01)*g.W*.04;
        ctx.fillRect(g.X-g.W*.18+wob,ground,g.W*.36,h-ground);
      }
      ctx.restore();ctx.globalAlpha=1;
      /* líneas de la calle hacia el punto de fuga */
      ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=1;
      for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(cx,hz);ctx.lineTo(cx+i*w*.4,h);ctx.stroke()}
      /* platos que salen de cada puesto hacia la cámara al pasar */
      const nd=st.dishes.length;
      for(let i=0;i<nd&&i<N;i++){
        const q=smooth(.2+i*.075,.32+i*.075,p)*(1-smooth(.32+i*.075,.39+i*.075,p));
        if(q<=0)continue;
        const side=i%2?1:-1,img=st.dishes[i],D=Math.min(w,h)*lerp(.12,.42,q);
        const x=lerp(cx+side*w*.18,cx+side*w*(wide?.3:.22),q),y=lerp(hz,h*.55,q);
        const [dw,dh]=fitImg(img,D);ctx.globalAlpha=clamp(q*3);ctx.drawImage(img,x-dw/2,y-dh/2,dw,dh);ctx.globalAlpha=1;
      }
      /* final: mostrador de la casa, rótulo con el nombre y el plato estrella */
      const home=easeOut(smooth(.78,.95,p));
      el.dataset.home=home>.95?'1':'0';
      if(home>0){
        const by=lerp(h*1.1,h*(wide?.62:.6),home);
        ctx.fillStyle='rgba(20,12,30,.92)';ctx.fillRect(0,by,w,h-by);
        ctx.fillStyle='rgba(255,180,100,.18)';ctx.fillRect(0,by,w,4);
        neonText((opts.brand||'').toUpperCase().slice(0,18),cx,lerp(-h*.1,h*(wide?.22:.18),home),Math.min(w*(wide?.05:.08),h*.09),'#ff3b8d',home,false,t,false);
        const img=st.dishes[0];
        if(img){const D=Math.min(w*(wide?.32:.7),h*.42),[dw,dh]=fitImg(img,D);shadow(ctx,cx,by+dh*.05,dw*.4,dw*.06,.6*home);
          ctx.globalAlpha=home;ctx.drawImage(img,cx-dw/2,by-dh*.62,dw,dh);ctx.globalAlpha=1}
        /* vapor */
        ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=6;ctx.lineCap='round';
        for(const s of st.steam.slice(0,5)){ctx.beginPath();for(let i=0;i<=16;i++){const k=i/16;const x=cx+(s.x-.5)*D(w,h,wide)+Math.sin(k*6+t*1.5+s.ph)*14;const y=by-h*.22-k*h*.22;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.globalAlpha=home;ctx.stroke()}
        ctx.globalAlpha=1;
      }
      /* lluvia */
      ctx.strokeStyle='rgba(180,200,255,.28)';ctx.lineWidth=1;ctx.beginPath();
      for(const r of st.rain){const y=((r.y+t*r.sp*.9+p*3)%1)*h,x=((r.x+y/h*.06)%1)*w;ctx.moveTo(x,y);ctx.lineTo(x-3,y+18*r.l)}
      ctx.stroke();
      veil(ctx,w,h,.6,'5,4,12');
      vignette(ctx,w,h,.55);
    }
    const D=(w,h,wide)=>Math.min(w*(wide?.32:.7),h*.42);
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Neon Night Market',title:'La noche tiene hambre.',text:'Puestos, vapor y neón bajo la lluvia.'},
      {from:.3,to:.7,kicker:'De puesto en puesto',title:'Ramen, tacos, gyozas.',text:'Cada rótulo es una cocina abierta hasta tarde.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Nuestro puesto, encendido.',text:'Pide para llevar o ven a cenar a la barra.',cta:true}
    ]};
  }

  /* ───────────────────────── 12 · FOUR SEASONS IN A GLASS ─────────────────────────
     Una copa en el centro y el año pasando a su alrededor. Primavera con pétalos y menta; verano con
     sol y destellos; otoño con hojas que caen; invierno con nieve. En cada estación la bebida se llena
     con su color y cambia por el cóctel de temporada. Al final, las cuatro copas en fila. */
  function seasonsScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.estaciones,st={glasses:[],parts:[]};
    const SEASONS=[
      {id:'primavera',name:'Primavera',top:[132,190,150],bot:[240,210,220],pc:['#ffc4d6','#ffe3ec','#c9f2b5']},
      {id:'verano',name:'Verano',top:[255,170,60],bot:[255,226,150],pc:['#fff3b0','#ffffff','#ffd36b']},
      {id:'otono',name:'Otoño',top:[120,52,24],bot:[214,128,60],pc:['#d9531e','#f2a23a','#8c2f13']},
      {id:'invierno',name:'Invierno',top:[24,36,70],bot:[120,146,190],pc:['#ffffff','#e6f0ff','#cfe0ff']}
    ];
    async function load(){
      const imgs=await Promise.all(M.glasses.map(loadImage));
      st.glasses=imgs;
      const r=rand(151);
      st.parts=Array.from({length:150},()=>({x:r(),y:r(),s:.5+r(),sp:.4+r()*.7,rot:r()*TAU,c:(r()*3)|0,ph:r()*TAU}));
    }
    function particle(si,x,y,s,rot,c,a){
      const col=SEASONS[si].pc[c];ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=a;ctx.fillStyle=col;
      if(si===0){ctx.beginPath();ctx.ellipse(0,0,6*s,3.2*s,0,0,TAU);ctx.fill()}                       /* pétalo */
      else if(si===1){ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.arc(0,0,2.2*s,0,TAU);ctx.fill();
        ctx.fillRect(-7*s,-.5,14*s,1);ctx.fillRect(-.5,-7*s,1,14*s)}                                    /* destello */
      else if(si===2){ctx.beginPath();ctx.moveTo(0,-8*s);ctx.quadraticCurveTo(7*s,-2*s,0,8*s);ctx.quadraticCurveTo(-7*s,-2*s,0,-8*s);ctx.fill();
        ctx.strokeStyle='rgba(60,20,5,.5)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-7*s);ctx.lineTo(0,7*s);ctx.stroke()} /* hoja */
      else{ctx.beginPath();ctx.arc(0,0,2.4*s,0,TAU);ctx.fill()}                                          /* nieve */
      ctx.restore();
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,cy=h*(wide?.5:.42);
      const year=clamp((p-.04)/.72)*3.999,lineup=easeInOut(smooth(.8,.95,p));
      const si=Math.min(3,Math.floor(year)),fr=year-si,next=Math.min(3,si+1);
      const blend=smooth(.75,1,fr)*(si<3?1:0);
      const A=SEASONS[si],B=SEASONS[next];
      const bg=ctx.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,rgb(mixRGB(A.top,B.top,blend)));bg.addColorStop(1,rgb(mixRGB(A.bot,B.bot,blend)));
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      /* sol de verano / luna de invierno */
      if(si===1||(si===0&&blend>0)){const a=si===1?1-blend:blend;const g=ctx.createRadialGradient(w*.8,h*.18,0,w*.8,h*.18,h*.5);
        g.addColorStop(0,`rgba(255,250,220,${.8*a})`);g.addColorStop(1,'rgba(255,200,100,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      el.dataset.season=lineup>.5?'todas':A.id;
      /* partículas de la estación (y de la siguiente al fundirse) */
      const drawParts=(s,a)=>{if(a<=0)return;for(const q of st.parts){
        const fall=s===1?-.25:1,y=(((q.y+t*q.sp*.06*fall+p*q.sp*1.5*fall)%1)+1)%1*h*1.1-h*.05;
        const x=(q.x*w+Math.sin(t*q.sp+q.ph)*30*(s===3?.5:1)+w)%w;
        particle(s,x,y,q.s*(s===3?.9:1.2),q.rot+t*q.sp*(s===2?2:1),q.c,a*(s===1?.7:.85))}};
      drawParts(si,(1-blend)*(1-lineup));drawParts(next,blend*(1-lineup));
      /* la copa: se llena con el cóctel de la estación, con un barrido de nivel */
      const G=st.glasses;
      if(G.length===4){
        const H=h*(wide?.62:.48);
        if(lineup<1){
          ctx.save();ctx.globalAlpha=(1-lineup)*(1-blend*.85);
          const cur=G[si],[dw,dh]=fitImg(cur,H);
          shadow(ctx,cx,cy+dh*.48,dw*.42,dw*.07,.35);
          ctx.drawImage(cur,cx-dw/2,cy-dh/2,dw,dh);
          ctx.globalAlpha=1-lineup;
          if(blend>0&&next!==si){const nx=G[next],[nw,nh]=fitImg(nx,H);
            /* el siguiente cóctel sube desde la base como un líquido */
            const lvl=cy+nh/2-nh*blend;ctx.save();ctx.beginPath();
            ctx.moveTo(cx-nw,cy+nh);for(let i=0;i<=24;i++){const x=cx-nw+i*nw*2/24;ctx.lineTo(x,lvl+Math.sin(i*.9+t*4)*6)}
            ctx.lineTo(cx+nw,cy+nh);ctx.closePath();ctx.clip();
            ctx.drawImage(nx,cx-nw/2,cy-nh/2,nw,nh);ctx.restore()}
          ctx.restore();
        }
        if(lineup>0){
          const Hs=H*(wide?.62:.42);
          for(let i=0;i<4;i++){
            const x=lerp(cx,wide?lerp(w*.4,w*.92,i/3):lerp(w*.14,w*.86,i/3),lineup),[dw,dh]=fitImg(G[i],Hs);
            shadow(ctx,x,cy+dh*.48,dw*.4,dw*.06,.35*lineup);
            ctx.globalAlpha=lineup;ctx.drawImage(G[i],x-dw/2,cy-dh/2,dw,dh);
            ctx.font=`600 ${Math.max(11,Hs*.07)}px "Segoe UI",system-ui,sans-serif`;ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.9)';
            ctx.fillText(SEASONS[i].name,x,cy+dh*.62);ctx.globalAlpha=1;
          }
        }
      }
      el.dataset.lineup=lineup>.95?'1':'0';
      veil(ctx,w,h,.5,'10,8,14');
      vignette(ctx,w,h,.4);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Four Seasons in a Glass',title:'El año entero, en una copa.',text:'Coctelería de temporada.'},
      {from:.3,to:.66,kicker:'De temporada',title:'Menta, sol, hojas, nieve.',text:'Cada estación cambia la carta de la barra.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Elige tu estación.',text:'Reserva barra para esta noche.',cta:true}
    ]};
  }

  /* ───────────────────────── 13 · BAKERY SUNRISE ─────────────────────────
     Es de noche en el campo de trigo. Por el horizonte asoma un sol que es una hogaza: sale cruda y,
     mientras sube y amanece, se hornea y se dora. El cielo pasa de azul noche a naranja; las espigas
     se mecen, vuelan los pájaros del alba y al final la bandeja recién salida del horno sube al frente. */
  function sunriseScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.amanecer,st={raw:null,baked:null,tray:null,stars:[],wheat:[],flour:[]};
    async function load(){
      [st.raw,st.baked,st.tray]=await Promise.all([M.raw,M.baked,M.tray].map(loadImage));
      const r=rand(173);
      st.stars=Array.from({length:140},()=>({x:r(),y:r()*.6,s:.5+r()*1.2,tw:r()*TAU}));
      st.wheat=Array.from({length:150},()=>({x:r(),h:.6+r()*.5,ph:r()*TAU,row:(r()*3)|0}));
      st.flour=Array.from({length:80},()=>({x:r(),y:r(),s:.5+r(),sp:.2+r()*.4}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,hz=h*(wide?.72:.66);
      const rise=easeInOut(smooth(.05,.6,p)),bake=smooth(.22,.6,p),dawn=smooth(.1,.6,p),tray=easeOut(smooth(.74,.92,p));
      el.dataset.baked=bake.toFixed(2);el.dataset.phase=tray>.5?'bandeja':dawn>.6?'manana':dawn>.15?'alba':'noche';
      /* cielo: noche → alba → mañana */
      const top=dawn<.5?mixRGB([8,12,36],[90,60,120],dawn*2):mixRGB([90,60,120],[120,170,230],(dawn-.5)*2);
      const mid=dawn<.5?mixRGB([16,22,60],[240,120,80],dawn*2):mixRGB([240,120,80],[255,210,150],(dawn-.5)*2);
      const bg=ctx.createLinearGradient(0,0,0,hz);bg.addColorStop(0,rgb(top));bg.addColorStop(1,rgb(mid));
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,hz+2);
      for(const s of st.stars){const a=(1-dawn*1.6)*(.4+.6*Math.sin(t*1.5+s.tw)**2);if(a<=0)continue;ctx.fillStyle=`rgba(255,255,240,${a})`;ctx.fillRect(s.x*w,s.y*hz,s.s,s.s)}
      /* sol-hogaza: cruda al asomar, dorada arriba */
      const R=Math.min(w,h)*(wide?.17:.22);
      const sy=lerp(hz+R*.9,h*(wide?.3:.26),rise);
      ctx.globalCompositeOperation='lighter';
      const glow=ctx.createRadialGradient(cx,sy,R*.6,cx,sy,R*(3+dawn*2));glow.addColorStop(0,`rgba(255,190,100,${.15+.5*bake})`);glow.addColorStop(1,'rgba(255,150,60,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(cx,sy);ctx.rotate(t*.02);
      for(let i=0;i<28;i++){ctx.rotate(TAU/28);ctx.fillStyle=`rgba(255,210,140,${.08*bake})`;ctx.beginPath();ctx.moveTo(R*1.05,-R*.05);ctx.lineTo(R*(2.4+.4*Math.sin(t+i)),0);ctx.lineTo(R*1.05,R*.05);ctx.fill()}
      ctx.restore();ctx.globalCompositeOperation='source-over';
      ctx.save();ctx.beginPath();ctx.rect(0,0,w,hz);ctx.clip();
      if(st.raw&&st.baked){const [dw,dh]=fitImg(st.baked,R*2.3);
        ctx.globalAlpha=1-bake;ctx.drawImage(st.raw,cx-dw/2,sy-dh/2,dw,dh);
        ctx.globalAlpha=bake;ctx.drawImage(st.baked,cx-dw/2,sy-dh/2,dw,dh);ctx.globalAlpha=1}
      ctx.restore();
      /* bandada del alba que cruza el cielo, en silueta */
      const fly=smooth(.4,.85,p);
      if(fly>0&&fly<1){
        ctx.fillStyle=rgb(mixRGB([20,14,30],[70,40,30],dawn),.85);
        for(let i=0;i<9;i++){
          const k=clamp(fly*1.5-(i%5)*.06-(i>4?.12:0));if(k<=0||k>=1)continue;
          const x=lerp(-w*.1,w*1.1,k)-(i%3)*R*.5,y=hz*(.22+.06*(i%5))+Math.sin(k*8+i)*hz*.03,S=R*(.16-.008*i),fl=Math.sin(t*9+i*1.3);
          ctx.beginPath();ctx.moveTo(x-S,y-S*.3*fl);ctx.quadraticCurveTo(x-S*.4,y-S*.2,x,y+S*.12);ctx.quadraticCurveTo(x+S*.4,y-S*.2,x+S,y-S*.3*fl);
          ctx.quadraticCurveTo(x+S*.4,y+S*.05,x,y+S*.3);ctx.quadraticCurveTo(x-S*.4,y+S*.05,x-S,y-S*.3*fl);ctx.fill();
        }
      }
      /* campo de trigo en tres filas, a contraluz */
      const land=mixRGB([10,10,22],[120,78,30],dawn);
      ctx.fillStyle=rgb(land);ctx.fillRect(0,hz,w,h-hz);
      for(let row=0;row<3;row++){
        const base=hz+(h-hz)*(.15+row*.38),len=(h-hz)*(.3+row*.25);
        ctx.strokeStyle=rgb(mixRGB(mixRGB([20,18,30],[200,150,60],dawn),[255,220,140],row*.18*dawn));
        ctx.lineWidth=1+row;
        for(const s of st.wheat){if(s.row!==row)continue;
          const x=s.x*w,sway=Math.sin(t*1.2+s.ph+x*.004)*len*.12,top=base-len*s.h;
          ctx.beginPath();ctx.moveTo(x,base+len*.2);ctx.quadraticCurveTo(x+sway*.3,base-len*s.h*.5,x+sway,top);ctx.stroke();
          ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.ellipse(x+sway,top-len*.06,2+row*1.2,len*.07,sway*.004,0,TAU);ctx.fill();
        }
      }
      /* harina en el aire */
      for(const f of st.flour){const y=((f.y-t*f.sp*.03-p*f.sp)%1+1)%1*h,x=(f.x*w+Math.sin(t*f.sp+f.y*9)*20);
        ctx.fillStyle=`rgba(255,248,235,${.25+.35*dawn})`;ctx.fillRect(x,y,f.s*1.5,f.s*1.5)}
      /* bandeja recién salida del horno */
      if(st.tray&&tray>0){const D=Math.min(w*(wide?.42:.9),h*.42),[dw,dh]=fitImg(st.tray,D);
        const ty=lerp(h*1.2,h*(wide?.7:.66),tray);shadow(ctx,cx,ty+dh*.42,dw*.46,dw*.06,.55*tray);
        ctx.drawImage(st.tray,cx-dw/2,ty-dh/2,dw,dh);
        /* vapor */
        ctx.strokeStyle=`rgba(255,255,255,${.18*tray})`;ctx.lineWidth=7;ctx.lineCap='round';
        for(let j=0;j<4;j++){ctx.beginPath();for(let i=0;i<=14;i++){const k=i/14,x=cx+(j-1.5)*dw*.2+Math.sin(k*6+t*1.6+j)*12,y=ty-dh*.25-k*h*.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}}
      veil(ctx,w,h,.5,'14,10,20');
      vignette(ctx,w,h,.42);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Bakery Sunrise',title:'Antes del sol, el horno.',text:'Masa madre, harina y madrugada.'},
      {from:.32,to:.68,kicker:'Amanece',title:'El pan sale con el día.',text:'Cada mañana, horneado a la vista.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Recién hecho.',text:'Encarga tu pan o pasa a desayunar.',cta:true}
    ]};
  }

  HW.register('mercado',marketScene);
  HW.register('estaciones',seasonsScene);
  HW.register('amanecer',sunriseScene);
})(typeof window!=='undefined'?window:globalThis);
