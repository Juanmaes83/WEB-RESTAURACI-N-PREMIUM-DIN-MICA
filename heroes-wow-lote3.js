/* Heroes WOW · lote 3 (25/12/2026): Coffee Eclipse, Vermut Solar, Champagne Supernova y Dessert Kaleidoscope.
   Se registran en el motor de heroes-wow.js (HeroesWow.register) con su kit común: progreso p ∈ [0,1] del scroll
   nativo y reloj t que solo corre con la sección a la vista.
   DORMIDO: heroes-wow-lote3.html solo arranca si heroes-status responde enabled:true (HEROES_WOW_TEST=1, nunca en
   Producción). Medios: demos del repo con procedencia; ver docs/HEROES-WOW-LOTES.md. */
(function(root){
  'use strict';
  const HW=root.HeroesWow;if(!HW||!HW.register)return;
  const {clamp,lerp,smooth,easeOut,easeInOut,rand,loadImage,fitCanvas,vignette}=HW.kit;
  const TAU=Math.PI*2;
  const fitImg=(img,D)=>{const ar=img.naturalWidth/img.naturalHeight;return ar>=1?[D,D/ar]:[D*ar,D]};
  const veil=(ctx,w,h,a=.55,col='3,2,7')=>{const g=ctx.createLinearGradient(0,0,w*.6,0);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)};
  const mixRGB=(a,b,k)=>a.map((v,i)=>Math.round(lerp(v,b[i],k)));
  const rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ───────────────────────── 7 · COFFEE ECLIPSE ─────────────────────────
     Un sol de leche en un cielo de mañana. La taza, vista desde arriba, avanza como una luna oscura
     y lo eclipsa: el cielo se vuelve noche, aparece la corona y el anillo de diamante. En plena totalidad
     la crema dibuja un corazón; al volver la luz, la luna es el café de verdad, con su vapor. */
  function eclipseScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const st={cup:null,stars:[],rays:[],steam:[]};
    const M=opts.media.eclipse;
    async function load(){
      st.cup=await loadImage(M.cup);
      const r=rand(71);
      st.stars=Array.from({length:160},()=>({x:r(),y:r(),s:.4+r()*1.4,tw:r()*TAU}));
      st.rays=Array.from({length:72},(_,i)=>({a:i*TAU/72+(r()-.5)*.05,l:.35+r()*.9,w:.4+r(),ph:r()*TAU}));
      st.steam=Array.from({length:5},(_,i)=>({x:(i-2)*.12+(r()-.5)*.04,ph:r()*TAU,sp:.6+r()*.5}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.66:w/2,cy=h*(wide?.46:.38);
      const R=Math.min(w,h)*(wide?.2:.24);
      const cover=easeInOut(smooth(.08,.48,p));                  /* la luna avanza hasta tapar el sol */
      const total=smooth(.46,.52,p)*(1-smooth(.72,.8,p));         /* totalidad */
      const back=easeInOut(smooth(.72,.94,p));                    /* vuelve la luz: la luna es la taza */
      const dark=clamp(cover*1.15-.15)*(1-back*.75);
      /* cielo: mañana dorada → noche café → mañana otra vez */
      const top=mixRGB([238,196,140],[16,9,6],dark),bot=mixRGB([255,232,196],[40,22,12],dark);
      const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,rgb(top));bg.addColorStop(1,rgb(bot));
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      for(const s of st.stars){const a=dark*(.35+.65*Math.sin(t*1.7+s.tw)**2);if(a<.02)continue;
        ctx.fillStyle=`rgba(255,240,220,${a})`;ctx.fillRect(s.x*w,s.y*h,s.s,s.s)}
      /* el sol de leche y su corona */
      const sx=cx,sy=cy;
      ctx.globalCompositeOperation='lighter';
      const halo=ctx.createRadialGradient(sx,sy,R*.9,sx,sy,R*(3.2+2*total));
      halo.addColorStop(0,`rgba(255,236,200,${.55-.25*dark+.35*total})`);halo.addColorStop(1,'rgba(255,200,140,0)');
      ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
      const corona=smooth(.36,.5,p)*(1-back);
      if(corona>0){
        ctx.lineCap='round';
        for(const r of st.rays){
          const len=R*(1+r.l*(.6+.4*Math.sin(t*.9+r.ph))*(1+total*.8));
          ctx.strokeStyle=`rgba(255,232,190,${.22*corona})`;ctx.lineWidth=r.w*2;
          ctx.beginPath();ctx.moveTo(sx+Math.cos(r.a)*R*.98,sy+Math.sin(r.a)*R*.98);
          const bend=Math.sin(t*.5+r.ph)*.08;
          ctx.quadraticCurveTo(sx+Math.cos(r.a+bend)*len*.7,sy+Math.sin(r.a+bend)*len*.7,sx+Math.cos(r.a+bend*2)*len,sy+Math.sin(r.a+bend*2)*len);ctx.stroke();
        }
      }
      ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#fff6e6';ctx.beginPath();ctx.arc(sx,sy,R,0,TAU);ctx.fill();
      /* la luna-café: entra desde abajo a la izquierda y se centra */
      const mx=lerp(cx+R*3.6,cx,cover),my=lerp(cy-R*1.3,cy,cover);
      const MR=R*1.015;
      /* anillo de diamante, justo antes de la totalidad */
      const diamond=smooth(.4,.46,p)*(1-smooth(.47,.52,p));
      if(diamond>0){const a=Math.atan2(sy-my,sx-mx)+Math.PI,dx=sx+Math.cos(a)*R,dy=sy+Math.sin(a)*R;
        ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(dx,dy,0,dx,dy,R*.9);
        g.addColorStop(0,`rgba(255,255,250,${diamond})`);g.addColorStop(.2,`rgba(255,240,210,${.6*diamond})`);g.addColorStop(1,'rgba(255,220,170,0)');
        ctx.fillStyle=g;ctx.fillRect(dx-R,dy-R,R*2,R*2);
        ctx.strokeStyle=`rgba(255,255,250,${.8*diamond})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(dx-R*.6,dy);ctx.lineTo(dx+R*.6,dy);ctx.moveTo(dx,dy-R*.6);ctx.lineTo(dx,dy+R*.6);ctx.stroke();
        ctx.globalCompositeOperation='source-over'}
      /* luna: café oscuro con su crema; al final se funde con la foto de la taza, alineada con su círculo */
      if(st.cup&&back>0){
        const k=MR/(M.r*st.cup.naturalWidth),dw=st.cup.naturalWidth*k,dh=st.cup.naturalHeight*k;
        ctx.save();ctx.globalAlpha=back;ctx.drawImage(st.cup,mx-M.cx*dw,my-M.cy*dh,dw,dh);ctx.restore();
      }
      if(back<1){
        ctx.save();ctx.globalAlpha=1-back;
        const g=ctx.createRadialGradient(mx-MR*.3,my-MR*.3,MR*.1,mx,my,MR);
        g.addColorStop(0,'#5a3420');g.addColorStop(.75,'#2a160c');g.addColorStop(.94,'#7a4a2a');g.addColorStop(1,'#a87448');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,my,MR,0,TAU);ctx.fill();
        /* corazón de crema que se traza en plena totalidad */
        const art=smooth(.5,.7,p);
        if(art>0){
          ctx.strokeStyle=`rgba(246,228,200,${.95})`;ctx.lineWidth=MR*.07;ctx.lineCap='round';
          const heart=u=>{const a=u*TAU,x=16*Math.sin(a)**3,y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));return [mx+x*MR*.032,my+y*MR*.032-MR*.04]};
          ctx.beginPath();for(let i=0;i<=80*art;i++){const [x,y]=heart(i/80);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        }
        ctx.restore();
      }
      /* vapor al volver la luz */
      const steam=smooth(.8,.95,p);
      if(steam>0){
        ctx.lineCap='round';
        for(const s of st.steam){
          ctx.strokeStyle=`rgba(255,250,240,${.22*steam})`;ctx.lineWidth=MR*.09;ctx.beginPath();
          for(let i=0;i<=20;i++){const k=i/20,y=my-MR*.4-k*MR*1.9,x=mx+s.x*MR*3+Math.sin(k*5+t*s.sp*2+s.ph)*MR*.16*(.4+k);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
          ctx.stroke();
        }
      }
      el.dataset.phase=back>.5?'taza':total>.5?'totalidad':cover>.05?'eclipse':'sol';
      veil(ctx,w,h,.5*(1-dark)+.35,'20,10,5');
      vignette(ctx,w,h,.5);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Coffee Eclipse',title:'Un café que eclipsa la mañana.',text:'Tueste de la casa, leche al punto.'},
      {from:.46,to:.72,kicker:'Totalidad',title:'Crema, sombra y luz.',text:'Un minuto de silencio antes del primer sorbo.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Tu café, en su momento.',text:'Pide para llevar o guárdate una mesa al sol.',cta:true}
    ]};
  }

  /* ───────────────────────── 8 · VERMUT SOLAR ─────────────────────────
     La hora del vermut como un sistema solar: una rodaja de naranja sale por el horizonte de la terraza
     y se convierte en sol; las tapas entran en órbita y un cinturón de aceitunas gira entre ellas.
     Al final sube la botella delante del sol y las tapas se alinean en la barra. */
  function vermutScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.vermut,st={bottle:null,tapas:[],olives:[]};
    async function load(){
      const [b,...t]=await Promise.all([loadImage(M.bottle),...M.tapas.map(s=>loadImage(s.src))]);
      st.bottle=b;st.tapas=M.tapas.map((s,i)=>({...s,img:t[i]})).filter(s=>s.img);
      const r=rand(83);
      st.olives=Array.from({length:70},()=>({a:r()*TAU,r:.85+r()*.3,s:.7+r()*.6,sp:.8+r()*.5,tilt:r()*TAU}));
    }
    function orange(x,y,R,rot,a){
      ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=a;
      ctx.fillStyle='#f08a1c';ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.fill();            /* piel */
      ctx.fillStyle='#fff1d6';ctx.beginPath();ctx.arc(0,0,R*.9,0,TAU);ctx.fill();         /* albedo */
      for(let i=0;i<10;i++){                                                                 /* gajos */
        const a0=i*TAU/10+.04,a1=(i+1)*TAU/10-.04;
        const g=ctx.createRadialGradient(0,0,R*.08,0,0,R*.84);g.addColorStop(0,'#ffb347');g.addColorStop(1,'#f47b12');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(Math.cos((a0+a1)/2)*R*.1,Math.sin((a0+a1)/2)*R*.1);
        ctx.arc(0,0,R*.84,a0,a1);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(255,230,180,.35)';ctx.lineWidth=R*.01;
        for(let k=1;k<4;k++){const aa=lerp(a0,a1,k/4);ctx.beginPath();ctx.moveTo(Math.cos(aa)*R*.25,Math.sin(aa)*R*.25);ctx.lineTo(Math.cos(aa)*R*.78,Math.sin(aa)*R*.78);ctx.stroke()}
      }
      ctx.fillStyle='#fff1d6';ctx.beginPath();ctx.arc(0,0,R*.08,0,TAU);ctx.fill();
      ctx.restore();ctx.globalAlpha=1;
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,cy=h*(wide?.44:.38);
      const rise=easeOut(smooth(.02,.26,p)),orbit=easeInOut(smooth(.2,.5,p)),line=easeInOut(smooth(.66,.88,p));
      /* cielo de mediodía de terraza: violeta → naranja */
      const bg=ctx.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,rgb(mixRGB([44,26,70],[120,40,30],rise)));bg.addColorStop(.7,rgb(mixRGB([150,70,90],[245,140,60],rise)));bg.addColorStop(1,rgb(mixRGB([200,110,90],[255,196,120],rise)));
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const R=Math.min(w,h)*(wide?.17:.2)*(1-line*.15);
      const sunY=lerp(h*1.05,cy,rise);
      /* rayos del sol-naranja */
      ctx.globalCompositeOperation='lighter';
      const glow=ctx.createRadialGradient(cx,sunY,R*.8,cx,sunY,R*4);glow.addColorStop(0,`rgba(255,170,60,${.55*rise})`);glow.addColorStop(1,'rgba(255,120,30,0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(cx,sunY);ctx.rotate(t*.05+p*1.2);
      for(let i=0;i<24;i++){ctx.rotate(TAU/24);const L=R*(1.6+.5*Math.sin(t*1.3+i*1.7));
        ctx.fillStyle=`rgba(255,200,110,${.12*rise})`;ctx.beginPath();ctx.moveTo(R*1.05,-R*.06);ctx.lineTo(L,0);ctx.lineTo(R*1.05,R*.06);ctx.fill()}
      ctx.restore();ctx.globalCompositeOperation='source-over';
      /* horizonte de la terraza: barandilla en silueta */
      const hz=h*(wide?.84:.8);
      ctx.fillStyle='rgba(30,12,18,.7)';ctx.fillRect(0,hz,w,h-hz);
      ctx.strokeStyle='rgba(30,12,18,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,hz-30);ctx.lineTo(w,hz-30);ctx.stroke();
      for(let x=12;x<w;x+=30){ctx.beginPath();ctx.moveTo(x,hz-30);ctx.lineTo(x,hz);ctx.stroke()}
      /* órbitas: elipse inclinada; lo de detrás se pinta antes que el sol */
      const n=st.tapas.length,spin=t*.12+p*TAU*.9,Ro=R*(wide?2.6:2.1);
      const tapas=st.tapas.map((s,i)=>{
        const a=i*TAU/n+spin,depth=Math.sin(a);
        const ox=cx+Math.cos(a)*Ro*(wide?1.25:1),oy=sunY+Math.sin(a)*Ro*.34;
        /* al final, en corona alrededor del sol y por encima de la botella */
        const ca=lerp(-Math.PI*1.02,Math.PI*.02,(i+.5)/n),lx=cx+Math.cos(ca)*Ro*.82*(wide?1.15:1),ly=sunY+Math.sin(ca)*Ro*.55;
        const x=lerp(lerp(cx,ox,orbit),lx,line),y=lerp(lerp(sunY+R*3,oy,orbit),ly,line);
        const sc=lerp(.75+.3*depth,.95,line)*R*1.35;
        return {s,x,y,sc,depth:line>.5?2:depth};
      });
      const drawTapa=it=>{const [dw,dh]=fitImg(it.s.img,it.sc);ctx.globalAlpha=clamp(orbit*1.4+line);ctx.drawImage(it.s.img,it.x-dw/2,it.y-dh/2,dw,dh);ctx.globalAlpha=1};
      const drawOlives=front=>{for(const o of st.olives){
        const a=o.a+spin*o.sp,depth=Math.sin(a);if((depth>0)!==front)continue;
        const x=cx+Math.cos(a)*Ro*o.r*.78*(wide?1.25:1),y=sunY+Math.sin(a)*Ro*o.r*.78*.34;
        const s=R*.07*o.s*(.8+.3*depth)*(1-line);if(s<.5)continue;
        ctx.save();ctx.translate(x,y);ctx.rotate(o.tilt+a);ctx.globalAlpha=orbit*(1-line);
        ctx.fillStyle='#6b7a2a';ctx.beginPath();ctx.ellipse(0,0,s*1.3,s,0,0,TAU);ctx.fill();
        ctx.fillStyle='#c8321f';ctx.beginPath();ctx.arc(s*.9,0,s*.35,0,TAU);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(-s*.4,-s*.4,s*.25,0,TAU);ctx.fill();ctx.restore()}};
      if(orbit>0){drawOlives(false);tapas.filter(i=>i.depth<0).forEach(drawTapa)}
      orange(cx,sunY,R,t*.08+p*2,1);
      if(orbit>0){tapas.filter(i=>i.depth>=0&&i.depth<2).forEach(drawTapa);drawOlives(true)}
      /* la botella sube delante del sol */
      const bottle=easeOut(smooth(.68,.9,p));
      if(st.bottle&&bottle>0){const [dw,dh]=fitImg(st.bottle,h*(wide?.56:.42));
        const bx=cx,by=lerp(h*1.3,hz-dh*.46,bottle);
        ctx.save();ctx.globalAlpha=.55*bottle;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(10px)');ctx.beginPath();ctx.ellipse(bx,hz+4,dw*.5,dw*.09,0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none');
        ctx.drawImage(st.bottle,bx-dw/2,by-dh/2,dw,dh)}
      if(line>0)tapas.filter(i=>i.depth===2).forEach(drawTapa);
      el.dataset.aligned=line>.95?'1':'0';el.dataset.orbit=orbit>.95&&line<.05?'1':'0';
      veil(ctx,w,h,.5,'30,12,18');
      vignette(ctx,w,h,.45);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Vermut Solar',title:'Sale el sol del vermut.',text:'Rodaja de naranja, hielo y aceituna.'},
      {from:.26,to:.62,kicker:'En órbita',title:'Todo gira alrededor.',text:'Boquerones, patatas, queso y jamón: la terraza a mediodía.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Es la hora del vermut.',text:'Reserva terraza para el aperitivo.',cta:true}
    ]};
  }

  /* ───────────────────────── 9 · CHAMPAGNE SUPERNOVA ─────────────────────────
     Una copa en la oscuridad con sus hilos de burbujas. La presión sube, las burbujas se aceleran
     y en la boca de la copa estalla una supernova dorada. El polvo de oro se ordena en una galaxia
     espiral que gira alrededor de la copa y, al final, la botella acompaña al brindis entre confeti. */
  function supernovaScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.supernova,st={flute:null,bottle:null,bubbles:[],dust:[],confetti:[]};
    async function load(){
      [st.flute,st.bottle]=await Promise.all([loadImage(M.flute),loadImage(M.bottle)]);
      const r=rand(97);
      st.bubbles=Array.from({length:90},()=>({x:r(),y:r(),s:.6+r()*1.4,sp:.6+r()*.8,ph:r()*TAU}));
      st.dust=Array.from({length:1400},()=>({arm:r()<.5?0:1,k:r(),off:(r()-.5)*.5,s:.4+r()*1.6,tw:r()*TAU,hue:r()}));
      st.confetti=Array.from({length:90},()=>({x:r(),y:r(),s:.6+r(),sp:.5+r(),rot:r()*TAU,c:(r()*3)|0}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2;
      const bg=ctx.createRadialGradient(cx,h*.45,0,cx,h*.45,Math.max(w,h)*.8);
      bg.addColorStop(0,'#141a33');bg.addColorStop(1,'#04050c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const pressure=smooth(.05,.3,p),boom=smooth(.29,.33,p),galaxy=easeInOut(smooth(.36,.66,p)),calm=smooth(.72,.92,p);
      const FH=h*(wide?.66:.5);const [fw,fh]=st.flute?fitImg(st.flute,FH):[0,0];
      const fx=cx,fy=h*(wide?.52:.44),rimY=fy-fh*.42;
      /* galaxia espiral de polvo de oro alrededor de la copa */
      const Rg=Math.min(w,h)*(wide?.48:.46);
      ctx.globalCompositeOperation='lighter';
      if(galaxy>0||boom>0){
        const rot=t*.06+p*1.6;
        for(const d of st.dust){
          /* antes de ordenarse, el polvo sale en todas direcciones desde la boca de la copa */
          const ang0=d.k*TAU*3+d.tw,blast=Rg*1.4*easeOut(smooth(.3,.5,p))*(.3+d.k);
          const bx=fx+Math.cos(ang0)*blast,by=rimY+Math.sin(ang0)*blast*.8;
          const r=Rg*(.12+.88*d.k),a=d.arm*Math.PI+Math.log(1+d.k*6)*1.9+rot+d.off*(.4+d.k);
          const gx=fx+Math.cos(a)*r*(wide?1.2:1),gy=fy-fh*.05+Math.sin(a)*r*.42;
          const x=lerp(bx,gx,galaxy),y=lerp(by,gy,galaxy);
          const al=Math.min(1,boom*(1-galaxy)*.95+galaxy*.95)*(.35+.65*Math.sin(t*2+d.tw)**2)*(1-calm*.45);
          ctx.fillStyle=d.hue<.7?`rgba(255,214,140,${al})`:`rgba(255,170,200,${al})`;
          ctx.beginPath();ctx.arc(x,y,d.s*(1.1+galaxy*.6),0,TAU);ctx.fill();
        }
        const core=ctx.createRadialGradient(fx,fy-fh*.05,0,fx,fy-fh*.05,Rg*.6);core.addColorStop(0,`rgba(255,214,150,${.4*galaxy*(1-calm*.5)})`);core.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=core;ctx.fillRect(0,0,w,h);
      }
      /* supernova: destello y anillos de choque en la boca de la copa */
      const nova=boom*(1-smooth(.33,.5,p));
      if(nova>0){
        const g=ctx.createRadialGradient(fx,rimY,0,fx,rimY,Math.max(w,h)*.7);
        g.addColorStop(0,`rgba(255,252,235,${nova})`);g.addColorStop(.2,`rgba(255,210,130,${.7*nova})`);g.addColorStop(1,'rgba(255,150,60,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        for(let k=0;k<3;k++){const q=clamp(smooth(.3+k*.025,.5+k*.03,p));if(q<=0||q>=1)continue;
          ctx.strokeStyle=`rgba(255,226,170,${.6*(1-q)})`;ctx.lineWidth=2+10*(1-q);ctx.beginPath();ctx.ellipse(fx,rimY,q*Rg*1.8,q*Rg*.9,0,0,TAU);ctx.stroke()}
        /* destellos de cuatro puntas */
        ctx.strokeStyle=`rgba(255,250,235,${nova})`;ctx.lineWidth=2;const L=Rg*.5*nova;
        ctx.beginPath();ctx.moveTo(fx-L,rimY);ctx.lineTo(fx+L,rimY);ctx.moveTo(fx,rimY-L);ctx.lineTo(fx,rimY+L);ctx.stroke();
      }
      ctx.globalCompositeOperation='source-over';
      /* la botella acompaña al brindis */
      const bottle=easeOut(smooth(.76,.92,p));
      if(st.bottle&&bottle>0){const [bw,bh]=fitImg(st.bottle,FH*1.05);ctx.globalAlpha=bottle;
        ctx.drawImage(st.bottle,fx-fw*.55-bw*.6-(1-bottle)*w*.1,fy-bh/2+fh*.04,bw,bh);ctx.globalAlpha=1}
      /* la copa y su brillo */
      if(st.flute){
        const lit=.4+.6*Math.max(pressure,galaxy);
        const g=ctx.createRadialGradient(fx,fy,0,fx,fy,fh*.6);g.addColorStop(0,`rgba(255,220,150,${.18*lit})`);g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(fx-fh,fy-fh,fh*2,fh*2);
        ctx.drawImage(st.flute,fx-fw/2,fy-fh/2,fw,fh);
      }
      /* hilos de burbujas dentro de la copa: se aceleran con la presión */
      ctx.globalCompositeOperation='lighter';
      const bowlTop=fy-fh*.46,bowlBot=fy+fh*.02,bw2=fw*.26;
      for(const b of st.bubbles){
        const speed=.06+pressure*.5+galaxy*.1;
        const k=((b.y+t*b.sp*speed+p*b.sp*2.2)%1);
        const y=lerp(bowlBot,bowlTop,k),x=fx+(b.x-.5)*bw2*2*(1-k*.1)+Math.sin(t*3*b.sp+b.ph)*1.5;
        ctx.fillStyle=`rgba(255,250,230,${(.35+.5*pressure)*(1-boom*.6+galaxy*.4)})`;
        ctx.beginPath();ctx.arc(x,y,b.s*(.7+.5*k),0,TAU);ctx.fill();
      }
      /* confeti dorado al final */
      if(calm>0)for(const c of st.confetti){
        const y=((c.y+t*c.sp*.05+p*c.sp)%1.1-.05)*h,x=c.x*w+Math.sin(t*c.sp+c.rot)*20;
        ctx.save();ctx.translate(x,y);ctx.rotate(c.rot+t*c.sp*2);ctx.globalAlpha=calm*.8;
        ctx.fillStyle=['#f1d49a','#ffd27a','#ffb3c7'][c.c];ctx.fillRect(-4*c.s,-1.5*c.s,8*c.s,3*c.s);ctx.restore();
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      el.dataset.phase=calm>.5?'brindis':galaxy>.5?'galaxia':boom>.5?'supernova':'burbujas';
      veil(ctx,w,h,.5,'4,5,12');
      vignette(ctx,w,h,.55);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Champagne Supernova',title:'Todo empieza con una burbuja.',text:'Frío, paciencia y una copa alta.'},
      {from:.4,to:.68,kicker:'La explosión',title:'Una galaxia en cada copa.',text:'Polvo de oro para las noches que merecen brindis.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Brindemos.',text:'Reserva la noche y nosotros ponemos el frío.',cta:true}
    ]};
  }

  /* ───────────────────────── 10 · DESSERT KALEIDOSCOPE ─────────────────────────
     Un postre solo, quieto. Al bajar, el mundo se dobla en espejo: macarons, tartaletas, bombones y fresas
     forman un caleidoscopio vivo que gira, gana segmentos y respira. Al final el mandala se cierra hacia
     el centro y queda la tarta, servida. */
  function kaleidoScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.caleido,st={pieces:[],cake:null,wedge:null,seeds:[]};
    async function load(){
      const [cake,...ps]=await Promise.all([loadImage(M.cake),...M.pieces.map(loadImage)]);
      st.cake=cake;st.pieces=ps.filter(Boolean);
      const r=rand(109);
      st.seeds=Array.from({length:16},(_,i)=>({img:i%st.pieces.length,r:.1+r()*.85,a:r(),s:.09+r()*.11,sp:(r()-.5)*.8,rot:r()*TAU}));
      st.wedge=document.createElement('canvas');
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,cy=h*(wide?.5:.42);
      const open=easeInOut(smooth(.1,.3,p)),close=easeInOut(smooth(.7,.9,p)),k=open*(1-close);
      const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.8);
      bg.addColorStop(0,rgb(mixRGB([60,30,40],[255,226,232],k*.9)));bg.addColorStop(1,rgb(mixRGB([20,10,16],[120,60,90],k)));
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const Rk=Math.max(w,h)*(wide?.62:.75)*(.25+.75*open)*(1-close*.9);
      const N=2*Math.round(lerp(3,6,smooth(.25,.6,p)));                       /* 6 → 12 segmentos, siempre par */
      el.dataset.segments=String(k>.05?N:0);
      if(k>.02&&st.pieces.length){
        /* cuña: un sector de ángulo TAU/N con piezas que se deslizan; luego se repite en espejo */
        const W=Math.ceil(Rk),H=Math.ceil(Rk*Math.tan(Math.PI/N))+2,wc=st.wedge;
        if(wc.width!==W||wc.height!==H){wc.width=W;wc.height=H}
        const x=wc.getContext('2d');x.clearRect(0,0,W,H);
        x.save();x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,H);x.closePath();x.clip();
        x.fillStyle='rgba(120,40,70,.35)';x.fillRect(0,0,W,H);
        const flow=t*.05+p*1.8;
        for(const s of st.seeds){
          const img=st.pieces[s.img],rr=((s.r+flow*s.sp*.3)%1+1)%1,aa=(s.a+flow*.15)%1;
          const px=W*(.12+.86*rr),py=px*Math.tan(Math.PI/N)*aa,S=Rk*s.s*(1+.25*Math.sin(t+s.rot));
          x.save();x.translate(px,py);x.rotate(s.rot+flow*s.sp*2);x.drawImage(img,-S/2,-S/2,S,S);x.restore();
        }
        x.restore();
        ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.04+p*2.4);ctx.globalAlpha=clamp(k*1.3);
        for(let i=0;i<N;i++){
          ctx.save();ctx.rotate(i*TAU/N);if(i%2)ctx.scale(1,-1);ctx.drawImage(wc,0,0);ctx.restore();
        }
        ctx.restore();ctx.globalAlpha=1;
        /* brillo de cristal en el centro */
        ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Rk*.5);
        g.addColorStop(0,`rgba(255,255,255,${.12*k})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        ctx.globalCompositeOperation='source-over';
      }
      /* el postre del principio y la tarta del final, en el centro */
      const D=Math.min(w*(wide?.34:.72),h*.5);
      const solo=1-open,cake=smooth(.78,.94,p);
      const piece=st.pieces[0];
      if(piece&&solo>0){const [dw,dh]=fitImg(piece,D*.7*(1+.3*open));ctx.globalAlpha=solo;ctx.drawImage(piece,cx-dw/2,cy-dh/2,dw,dh);ctx.globalAlpha=1}
      if(st.cake&&cake>0){const [dw,dh]=fitImg(st.cake,D*(.85+.15*cake));
        ctx.save();ctx.globalAlpha=.5*cake;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(14px)');ctx.beginPath();ctx.ellipse(cx,cy+dh*.42,dw*.42,dw*.07,0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none');
        ctx.globalAlpha=cake;ctx.drawImage(st.cake,cx-dw/2,cy-dh/2,dw,dh);ctx.globalAlpha=1}
      /* azúcar glas que cae al servir */
      if(cake>0){ctx.fillStyle=`rgba(255,255,255,${.6*cake*(1-smooth(.95,1,p)*.5)})`;
        for(let i=0;i<60;i++){const u=(i*.618+t*.03)%1,v=((i*.371)+t*.08+p)%1;ctx.fillRect(cx+(u-.5)*D,cy-D*.6+v*D*.8,1.6,1.6)}}
      el.dataset.served=cake>.5?'1':'0';
      veil(ctx,w,h,.5,'20,10,16');
      vignette(ctx,w,h,.45);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Dessert Kaleidoscope',title:'Un postre. Mil formas.',text:'Obrador propio, cada mañana.'},
      {from:.3,to:.66,kicker:'El caleidoscopio',title:'Dulce en espejo.',text:'Macarons, tartaletas y bombones que giran como un vitral.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'El final perfecto.',text:'Encarga tu tarta o guarda sitio para el postre.',cta:true}
    ]};
  }

  HW.register('eclipse',eclipseScene);
  HW.register('vermut',vermutScene);
  HW.register('supernova',supernovaScene);
  HW.register('caleidoscopio',kaleidoScene);
})(typeof window!=='undefined'?window:globalThis);
