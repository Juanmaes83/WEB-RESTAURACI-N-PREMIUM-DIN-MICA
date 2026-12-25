/* Heroes WOW · lote 5 (25/12/2026): Fresh Avalanche, Invisible Chef y Liquid Typography.
   Se registran en el motor de heroes-wow.js (HeroesWow.register) con su kit común: progreso p ∈ [0,1] del scroll
   nativo y reloj t que solo corre con la sección a la vista.
   DORMIDO: heroes-wow-lote5.html solo arranca si heroes-status responde enabled:true (HEROES_WOW_TEST=1, nunca en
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
  const shadow=(ctx,x,y,rx,ry,a)=>{ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(12px)');ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none')};

  /* ───────────────────────── 14 · FRESH AVALANCHE ─────────────────────────
     Una cumbre nevada y quieta. Al bajar se desprende una avalancha, pero no de nieve: hojas, tomates,
     pepino, cítricos, rábano y granada bajan rodando entre una bruma helada y caen, una a una, en el
     cuenco. Cuando se asienta la última, la ensalada está hecha. */
  function avalancheScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.avalancha,st={salad:null,bits:[],mist:[]};
    const N=150;
    async function load(){
      st.salad=await loadImage(M.salad);
      const r=rand(191);
      st.bits=Array.from({length:N},(_,i)=>({kind:(r()*6)|0,t0:.12+(i/N)*.4+r()*.04,x0:r(),y0:r(),
        bx:(r()-.5),by:(r()-.5),s:.6+r()*.8,rot:r()*TAU,spin:(r()-.5)*14,arc:.3+r()*.5}));
      st.mist=Array.from({length:60},()=>({x:r(),y:r(),s:.5+r(),ph:r()*TAU}));
    }
    function bit(b,x,y,S,rot){
      ctx.save();ctx.translate(x,y);ctx.rotate(rot);
      switch(b.kind){
        case 0:{const g=ctx.createLinearGradient(-S,0,S,0);g.addColorStop(0,'#3e8e2f');g.addColorStop(1,'#8fd052');ctx.fillStyle=g;  /* hoja */
          ctx.beginPath();ctx.moveTo(-S,0);ctx.bezierCurveTo(-S*.4,-S*.8,S*.5,-S*.7,S,0);ctx.bezierCurveTo(S*.4,S*.6,-S*.5,S*.6,-S,0);ctx.fill();
          ctx.strokeStyle='rgba(230,255,200,.6)';ctx.lineWidth=Math.max(1,S*.06);ctx.beginPath();ctx.moveTo(-S*.9,0);ctx.lineTo(S*.9,0);ctx.stroke();break}
        case 1:{const g=ctx.createRadialGradient(-S*.25,-S*.25,S*.05,0,0,S*.6);g.addColorStop(0,'#ff8a70');g.addColorStop(1,'#c8200f');ctx.fillStyle=g; /* tomate cherry */
          ctx.beginPath();ctx.arc(0,0,S*.55,0,TAU);ctx.fill();ctx.fillStyle='#3f7d22';ctx.beginPath();ctx.arc(0,-S*.5,S*.12,0,TAU);ctx.fill();
          ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-S*.2,-S*.22,S*.12,S*.07,-.6,0,TAU);ctx.fill();break}
        case 2:{ctx.fillStyle='#2f6b25';ctx.beginPath();ctx.arc(0,0,S*.55,0,TAU);ctx.fill();                                   /* pepino */
          ctx.fillStyle='#d9f2b4';ctx.beginPath();ctx.arc(0,0,S*.47,0,TAU);ctx.fill();ctx.fillStyle='rgba(160,200,110,.8)';
          for(let i=0;i<6;i++){const a=i*TAU/6;ctx.beginPath();ctx.ellipse(Math.cos(a)*S*.2,Math.sin(a)*S*.2,S*.05,S*.09,a,0,TAU);ctx.fill()}break}
        case 3:{ctx.fillStyle='#f6c21b';ctx.beginPath();ctx.arc(0,0,S*.6,0,TAU);ctx.fill();ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(0,0,S*.52,0,TAU);ctx.fill(); /* limón */
          ctx.fillStyle='#ffe066';for(let i=0;i<8;i++){const a0=i*TAU/8+.06,a1=(i+1)*TAU/8-.06;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,S*.46,a0,a1);ctx.fill()}break}
        case 4:{ctx.fillStyle='#d8254f';ctx.beginPath();ctx.arc(0,0,S*.45,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,S*.36,0,TAU);ctx.fill(); /* rábano */
          ctx.strokeStyle='rgba(216,37,79,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,S*.2,0,TAU);ctx.stroke();break}
        default:{ctx.fillStyle='#b5122e';ctx.beginPath();ctx.ellipse(0,0,S*.22,S*.28,0,0,TAU);ctx.fill();                       /* granada */
          ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-S*.07,-S*.1,S*.06,0,TAU);ctx.fill()}
      }
      ctx.restore();
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2;
      /* cielo de alta montaña */
      const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#bfe3ef');bg.addColorStop(.6,'#eef8f3');bg.addColorStop(1,'#dcefe4');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      /* cordillera: la cumbre que se desprende está arriba a la izquierda de la escena */
      const peakX=wide?w*.42:w*.2,peakY=h*.12;
      ctx.fillStyle='#8fb3c4';ctx.beginPath();ctx.moveTo(0,h*.62);ctx.lineTo(w*.18,h*.3);ctx.lineTo(peakX,peakY);ctx.lineTo(w*.62,h*.34);ctx.lineTo(w*.8,h*.22);ctx.lineTo(w,h*.4);ctx.lineTo(w,h*.7);ctx.lineTo(0,h*.7);ctx.fill();
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(w*.13,h*.36);ctx.lineTo(w*.18,h*.3);ctx.lineTo(peakX,peakY);ctx.lineTo(peakX+w*.09,h*.22);ctx.lineTo(peakX+w*.03,h*.25);ctx.lineTo(peakX-w*.04,h*.21);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(w*.74,h*.27);ctx.lineTo(w*.8,h*.22);ctx.lineTo(w*.86,h*.28);ctx.closePath();ctx.fill();
      /* el cuenco espera abajo */
      const D=Math.min(w*(wide?.36:.7),h*.44),bx=cx,by=h*(wide?.7:.5);
      const settle=smooth(.62,.86,p);
      const snow=ctx.createLinearGradient(0,h*.62,0,h);snow.addColorStop(0,'#e9f4f4');snow.addColorStop(1,'#cfe2dc');
      ctx.fillStyle=snow;ctx.beginPath();ctx.moveTo(0,h*.66);ctx.quadraticCurveTo(w*.5,h*.6,w,h*.68);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
      shadow(ctx,bx,by+D*.3,D*.44,D*.06,.3*smooth(.4,.8,p));
      /* ensalada real que aparece cuando la avalancha se asienta */
      if(st.salad&&settle>0){const [dw,dh]=fitImg(st.salad,D);ctx.globalAlpha=settle;ctx.drawImage(st.salad,bx-dw/2,by-dh/2,dw,dh);ctx.globalAlpha=1}
      /* avalancha */
      let fallen=0;
      const S0=Math.min(w,h)*.035;
      for(const b of st.bits){
        const q=clamp((p-b.t0)/.24);
        if(q>=1)fallen++;
        if(q<=0||settle>=1)continue;
        const k=easeInOut(q);
        const x0=peakX+(b.x0-.5)*w*.08,y0=peakY+b.y0*h*.05;
        const x1=bx+b.bx*D*.62,y1=by+b.by*D*.28;
        const mx=lerp(x0,x1,.5)-w*.05*b.arc,my=lerp(y0,y1,.5)-h*.1*b.arc;
        const x=(1-k)*(1-k)*x0+2*(1-k)*k*mx+k*k*x1,y=(1-k)*(1-k)*y0+2*(1-k)*k*my+k*k*y1;
        ctx.globalAlpha=1-settle;
        bit(b,x,y,S0*b.s*(1+.4*(1-k)),b.rot+b.spin*q);
      }
      ctx.globalAlpha=1;
      el.dataset.fallen=String(fallen);el.dataset.bowl=settle>.95?'1':'0';
      /* bruma helada que acompaña a la avalancha */
      const rush=smooth(.1,.2,p)*(1-smooth(.55,.7,p));
      if(rush>0){for(const m of st.mist){
        const k=(m.x+p*1.4)%1,x=lerp(peakX,bx,k)+Math.sin(t+m.ph)*30,y=lerp(peakY,by,k)+(m.y-.5)*h*.25;
        const g=ctx.createRadialGradient(x,y,0,x,y,80*m.s);g.addColorStop(0,`rgba(255,255,255,${.45*rush})`);g.addColorStop(1,'rgba(255,255,255,0)');
        ctx.fillStyle=g;ctx.fillRect(x-80*m.s,y-80*m.s,160*m.s,160*m.s)}}
      /* destellos de frescor sobre la ensalada final */
      if(settle>0){ctx.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=i*2.4+t*.4,rr=D*(.3+.15*Math.sin(i*1.7)),x=bx+Math.cos(a)*rr,y=by-D*.05+Math.sin(a)*rr*.45,s=3+2*Math.sin(t*3+i);
        ctx.fillStyle=`rgba(255,255,255,${.6*settle*(.5+.5*Math.sin(t*2+i))})`;ctx.fillRect(x-s,y-.5,s*2,1);ctx.fillRect(x-.5,y-s,1,s*2)}ctx.globalCompositeOperation='source-over'}
      veil(ctx,w,h,.55,'14,40,34');
      vignette(ctx,w,h,.3);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Fresh Avalanche',title:'Arriba, todo fresco.',text:'Verdura de temporada recogida esta mañana.'},
      {from:.3,to:.62,kicker:'La avalancha',title:'Todo lo fresco, cuesta abajo.',text:'Hojas, tomate, pepino, cítricos y granada.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Fresca, al momento.',text:'Ensaladas y bowls que se montan al pedir.',cta:true}
    ]};
  }

  /* ───────────────────────── 15 · INVISIBLE CHEF ─────────────────────────
     Un pase oscuro con un solo foco y un plato vacío. Una nube de harina en el aire se posa sobre algo
     que no vemos y dibuja a un cocinero. Sus manos invisibles colocan, pieza a pieza, el pescado, los
     cítricos y las hojas en el plato. Al terminar, la harina se va con el aire y queda el plato servido. */
  function chefScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.chef,st={plate:null,pieces:[],dust:[]};
    async function load(){
      const [plate,...ps]=await Promise.all([loadImage(M.plate),...M.pieces.map(q=>loadImage(q.src))]);
      st.plate=plate;st.pieces=M.pieces.map((q,i)=>({...q,img:ps[i]})).filter(q=>q.img);
      const r=rand(211);
      /* puntos de la silueta del cocinero (gorro, cabeza, torso, brazos hacia el plato), en unidades de la figura */
      const pts=[];
      const add=(fn,n)=>{for(let i=0;i<n*2.4;i++)pts.push(fn(r(),r()))};
      add((a,b)=>{const ang=a*TAU,rr=Math.sqrt(b);return [Math.cos(ang)*.16*rr,-1.15+Math.sin(ang)*.12*rr]},140);       /* gorro (copa) */
      add((a,b)=>[(a-.5)*.3,-1.02+b*.06],50);                                                                            /* banda del gorro */
      add((a,b)=>{const ang=a*TAU,rr=Math.sqrt(b);return [Math.cos(ang)*.12*rr,-.86+Math.sin(ang)*.14*rr]},120);         /* cabeza */
      add((a,b)=>{const y=-.68+b*.8,half=lerp(.2,.3,b);return [(a-.5)*2*half,y]},420);                                 /* torso y delantal */
      add((a,b)=>{const k=a;return [lerp(-.24,-.5,k)+(b-.5)*.07,lerp(-.6,-.08,k)+(b-.5)*.05]},110);                      /* brazo izq. */
      add((a,b)=>{const k=a;return [lerp(.24,.5,k)+(b-.5)*.07,lerp(-.6,-.08,k)+(b-.5)*.05]},110);                        /* brazo der. */
      st.dust=pts.map(([x,y])=>({x,y,sx:r(),sy:r(),ph:r()*TAU,s:.6+r()*1.2}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2;
      ctx.fillStyle='#07060a';ctx.fillRect(0,0,w,h);
      /* foco cenital sobre el pase */
      const counterY=h*(wide?.7:.66);
      const spot=ctx.createRadialGradient(cx,counterY,0,cx,counterY,Math.max(w,h)*.55);
      spot.addColorStop(0,'rgba(255,228,190,.32)');spot.addColorStop(.5,'rgba(120,90,70,.1)');spot.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=spot;ctx.fillRect(0,0,w,h);
      const cone=ctx.createLinearGradient(cx,0,cx,counterY);cone.addColorStop(0,'rgba(255,240,215,.0)');cone.addColorStop(1,'rgba(255,240,215,.07)');
      ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(cx-w*.05,0);ctx.lineTo(cx+w*.05,0);ctx.lineTo(cx+w*.32,counterY);ctx.lineTo(cx-w*.32,counterY);ctx.fill();
      /* el pase: encimera de acero */
      const top=ctx.createLinearGradient(0,counterY,0,h);top.addColorStop(0,'#3a3a40');top.addColorStop(.08,'#1c1c21');top.addColorStop(1,'#0d0d10');
      ctx.fillStyle=top;ctx.fillRect(0,counterY,w,h-counterY);
      ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(0,counterY,w,1.5);
      /* el plato */
      const PW=Math.min(w*(wide?.4:.86),h*.5),ppu=PW/25.764,PH=PW*851/1200;
      const px=cx,py=counterY+PH*.12;
      shadow(ctx,px,py+PH*.18,PW*.44,PH*.16,.6);
      if(st.plate)ctx.drawImage(st.plate,px-PW/2,py-PH/2,PW,PH);
      /* el cocinero de harina: aparece, trabaja y se desvanece */
      const form=easeInOut(smooth(.08,.34,p)),leave=smooth(.8,.95,p);
      const FH=h*(wide?.46:.38),fx=cx,fy=counterY-FH*.1;
      el.dataset.ghost=form>.5&&leave<.5?'1':'0';
      ctx.globalCompositeOperation='lighter';
      for(const d of st.dust){
        /* nube suelta → figura → se la lleva el aire hacia arriba */
        const tx=fx+d.x*FH,ty=fy+d.y*FH;
        const lx=d.sx*w,ly=d.sy*h*.8;
        const breathe=Math.sin(t*1.4+d.ph)*FH*.004;
        let x=lerp(lx,tx,form)+breathe,y=lerp(ly,ty,form);
        x+=Math.sin(d.ph+t)*FH*.15*leave;y-=leave*FH*(.4+d.sy*.6);
        const a=(.2+.7*form)*(1-leave)*(.6+.4*Math.sin(t*2+d.ph)**2);
        if(a<.02)continue;
        ctx.fillStyle=`rgba(255,246,232,${a})`;ctx.beginPath();ctx.arc(x,y,d.s*(.9+form*.5),0,TAU);ctx.fill();
      }
      /* halo suave de la figura */
      if(form>0&&leave<1){const g=ctx.createRadialGradient(fx,fy-FH*.45,0,fx,fy-FH*.45,FH*.55);g.addColorStop(0,`rgba(255,240,220,${.07*form*(1-leave)})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      ctx.globalCompositeOperation='source-over';
      /* las piezas: salen de las manos invisibles y se posan en el plato, una a una */
      let placed=0;const n=st.pieces.length;
      st.pieces.forEach((q,i)=>{
        const t0=.36+i*(.4/n),k=clamp((p-t0)/(.4/n*1.3));
        if(k>=1)placed++;
        if(k<=0)return;
        const side=i%2?1:-1;
        const hx=fx+side*.5*FH,hy=fy-.08*FH;                            /* mano */
        const ex=px+q.u[0]*ppu,ey=py+q.u[1]*ppu;                        /* sitio en el plato */
        const e=easeInOut(k),lift=Math.sin(e*Math.PI)*FH*.12;
        const x=lerp(hx,ex,e),y=lerp(hy,ey,e)-lift;
        const dw=q.units[0]*ppu,dh=q.units[1]*ppu;
        ctx.save();ctx.translate(x,y);ctx.rotate((1-e)*side*.6+(q.rot||0));ctx.globalAlpha=clamp(k*4);
        ctx.drawImage(q.img,-dw/2,-dh/2,dw,dh);ctx.restore();
        /* chispa de harina al posarse */
        if(k>.9&&k<1){ctx.fillStyle='rgba(255,246,232,.6)';for(let j=0;j<8;j++){const a=j*TAU/8;ctx.fillRect(ex+Math.cos(a)*dw*.4*(k-.9)*10,ey+Math.sin(a)*dh*.4*(k-.9)*10,2,2)}}
      });
      el.dataset.placed=String(placed);
      veil(ctx,w,h,.55,'7,6,10');
      vignette(ctx,w,h,.55);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Invisible Chef',title:'La cocina no se ve.',text:'Se nota en cada plato.'},
      {from:.36,to:.74,kicker:'Manos que no se ven',title:'Pieza a pieza.',text:'Lubina, cítricos y brotes, colocados al momento del pase.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Servido.',text:'Reserva y deja que la cocina haga el resto.',cta:true}
    ]};
  }

  /* ───────────────────────── 16 · LIQUID TYPOGRAPHY ─────────────────────────
     Una palabra enorme, vacía. Al bajar se llena de aceite de oliva que sube con su oleaje; luego el
     líquido se vuelve chocolate y después vino. Gotea por la base de las letras y, al final, el vino
     se vacía de la palabra y cae en la copa. */
  function liquidScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.liquido,st={glass:null,off:document.createElement('canvas'),drops:[]};
    const LIQ=[{id:'aceite',c:[196,160,32],d:[120,96,10]},{id:'chocolate',c:[110,56,30],d:[52,24,12]},{id:'vino',c:[150,16,44],d:[70,4,20]}];
    async function load(){
      st.glass=await loadImage(M.glass);
      const r=rand(227);st.drops=Array.from({length:26},()=>({x:r(),ph:r(),sp:.6+r()*.6,s:.6+r()*.8}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15;
      const bg=ctx.createRadialGradient(w*.6,h*.4,0,w*.6,h*.4,Math.max(w,h)*.8);bg.addColorStop(0,'#2a211c');bg.addColorStop(1,'#0b0807');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      const word=(M.word||'SABOR').toUpperCase();
      /* tamaño de la palabra: ocupa el ancho disponible a la derecha del texto */
      const areaX=wide?w*.36:w*.06,areaW=wide?w*.6:w*.88,cy=h*(wide?.44:.36);
      ctx.font=`900 100px Georgia,"Times New Roman",serif`;const mw=ctx.measureText(word).width;
      const size=Math.min(areaW/mw*100,h*(wide?.42:.22));
      const font=`900 ${size}px Georgia,"Times New Roman",serif`;
      const fill=easeOut(smooth(.06,.36,p)),drain=easeInOut(smooth(.74,.92,p)),level=fill*(1-drain);
      const shift=smooth(.4,.52,p),shift2=smooth(.58,.7,p);
      const li=shift2>.5?2:shift>.5?1:0;
      const c=mixRGB(mixRGB(LIQ[0].c,LIQ[1].c,shift),LIQ[2].c,shift2),d=mixRGB(mixRGB(LIQ[0].d,LIQ[1].d,shift),LIQ[2].d,shift2);
      el.dataset.liquid=LIQ[li].id;el.dataset.fill=level.toFixed(2);
      const top=cy-size*.72,bot=cy+size*.04,X=areaX+(areaW-Math.min(areaW,mw*size/100))/2,Wt=mw*size/100;
      /* contorno de la palabra vacía */
      ctx.font=font;ctx.textBaseline='alphabetic';ctx.textAlign='left';
      ctx.lineWidth=Math.max(1.5,size*.01);ctx.strokeStyle='rgba(255,236,210,.35)';ctx.strokeText(word,X,cy);
      ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillText(word,X,cy);
      /* el líquido se pinta fuera y se recorta con la forma de las letras */
      const off=st.off;if(off.width!==canvas.width||off.height!==canvas.height){off.width=canvas.width;off.height=canvas.height}
      const o=off.getContext('2d');o.setTransform(ctx.getTransform());o.clearRect(0,0,w,h);
      if(level>0){
        const surf=lerp(bot,top,level),slosh=(shift*(1-shift)+shift2*(1-shift2))*4;
        const amp=size*(.02+.05*slosh),tilt=Math.sin(t*1.1)*size*.04*slosh;
        o.beginPath();o.moveTo(X-10,h);
        for(let i=0;i<=60;i++){const x=X-10+(Wt+20)*i/60,u=i/60;o.lineTo(x,surf+Math.sin(u*9+t*2.2)*amp+Math.sin(u*23-t*3)*amp*.35+(u-.5)*tilt*2)}
        o.lineTo(X+Wt+10,h);o.closePath();
        const g=o.createLinearGradient(0,surf,0,bot);g.addColorStop(0,rgb(c));g.addColorStop(1,rgb(d));o.fillStyle=g;o.fill();
        /* brillo de la superficie y burbujas */
        o.strokeStyle='rgba(255,255,255,.35)';o.lineWidth=Math.max(1,size*.01);o.beginPath();
        for(let i=0;i<=60;i++){const x=X-10+(Wt+20)*i/60,u=i/60;const y=surf+Math.sin(u*9+t*2.2)*amp+Math.sin(u*23-t*3)*amp*.35+(u-.5)*tilt*2;i?o.lineTo(x,y+2):o.moveTo(x,y+2)}o.stroke();
        o.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<30;i++){const u=(i*.37)%1,v=((i*.61)+t*.15)%1;const y=lerp(bot,surf,v);o.beginPath();o.arc(X+u*Wt,y,size*.008*(1+i%3),0,TAU);o.fill()}
      }
      o.globalCompositeOperation='destination-in';o.font=font;o.textBaseline='alphabetic';o.textAlign='left';o.fillStyle='#000';o.fillText(word,X,cy);o.globalCompositeOperation='source-over';
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(off,0,0);ctx.restore();
      /* gotas que caen de la base de las letras */
      const dripping=fill*(1-smooth(.9,1,p));
      if(dripping>.3){for(const dr of st.drops){const k=((dr.ph+t*dr.sp*.35+p*dr.sp*2)%1),x=X+dr.x*Wt,y=bot+k*h*.35;
        ctx.globalAlpha=(1-k)*dripping;ctx.fillStyle=rgb(c);ctx.beginPath();ctx.moveTo(x,y-size*.05*dr.s);ctx.quadraticCurveTo(x+size*.02*dr.s,y,x,y+size*.02*dr.s);ctx.quadraticCurveTo(x-size*.02*dr.s,y,x,y-size*.05*dr.s);ctx.fill()}ctx.globalAlpha=1}
      /* el vino cae de la palabra a la copa */
      const glassIn=easeOut(smooth(.7,.84,p));
      el.dataset.poured=drain>.95?'1':'0';
      if(st.glass&&glassIn>0){
        const GH=h*(wide?.42:.3),[gw,gh]=fitImg(st.glass,GH),gx=wide?X+Wt*.5:w*.5,gy=lerp(h*1.3,wide?h-gh*.55:bot+gh*.62,glassIn);
        if(drain>0&&drain<1){ctx.strokeStyle=rgb(c,.9);ctx.lineWidth=Math.max(3,size*.03)*(1-Math.abs(drain-.5)*1.2);ctx.lineCap='round';
          ctx.beginPath();ctx.moveTo(gx+Math.sin(t*6)*2,bot);ctx.quadraticCurveTo(gx+6,lerp(bot,gy-gh*.3,.5),gx,gy-gh*.28);ctx.stroke()}
        shadow(ctx,gx,gy+gh*.48,gw*.4,gw*.06,.25*glassIn);
        ctx.globalAlpha=glassIn;ctx.drawImage(st.glass,gx-gw/2,gy-gh/2,gw,gh);ctx.globalAlpha=1;
      }
      veil(ctx,w,h,.45,'11,8,7');
      vignette(ctx,w,h,.45);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Liquid Typography',title:'Una palabra vacía.',text:'Hasta que la llenas de sabor.'},
      {from:.3,to:.66,kicker:'Aceite, cacao, vino',title:'Lo que llevamos dentro.',text:'Los líquidos que dan nombre a la casa.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Sírvete.',text:'Reserva mesa y brindamos con una copa de la casa.',cta:true}
    ]};
  }

  HW.register('avalancha',avalancheScene);
  HW.register('chef',chefScene);
  HW.register('liquido',liquidScene);
})(typeof window!=='undefined'?window:globalThis);
