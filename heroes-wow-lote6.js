/* Heroes WOW · lote 6 (25/12/2026): Living Aquarium, Living Orchard y Secret Recipe Book (Milenario, Abuela, Grimorio).
   Se registran en el motor de heroes-wow.js (HeroesWow.register) con su kit común: progreso p ∈ [0,1] del scroll
   nativo y reloj t que solo corre con la sección a la vista.
   DORMIDO: heroes-wow-lote6.html solo arranca si heroes-status responde enabled:true (HEROES_WOW_TEST=1, nunca en
   Producción). Imágenes: demo generadas en Higgsfield para este lote (assets/heroes-wow/lote6/PROVENANCE.json) y
   platos de assets/biblioteca. Las etiquetas de origen y las recetas son ficticias y se configuran por restaurante. */
(function(root){
  'use strict';
  const HW=root.HeroesWow;if(!HW||!HW.register)return;
  const {clamp,lerp,smooth,easeOut,easeInOut,rand,loadImage,drawCover,fitCanvas,vignette}=HW.kit;
  const TAU=Math.PI*2;
  const fitImg=(img,D)=>{const ar=img.naturalWidth/img.naturalHeight;return ar>=1?[D,D/ar]:[D*ar,D]};
  const veil=(ctx,w,h,a=.55,col='3,2,7')=>{const g=ctx.createLinearGradient(0,0,w*.6,0);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)};
  const shadow=(ctx,x,y,rx,ry,a)=>{ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.filter&&(ctx.filter='blur(12px)');ctx.beginPath();ctx.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,TAU);ctx.fill();ctx.restore();ctx.filter&&(ctx.filter='none')};
  const roundRect=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()};
  const loadAll=async obj=>{const ks=Object.keys(obj),vs=await Promise.all(ks.map(k=>obj[k]?loadImage(obj[k]):null));return Object.fromEntries(ks.map((k,i)=>[k,vs[i]]))};
  /* tarjeta de origen: la trazabilidad que el restaurante enseña junto al plato */
  function originCard(ctx,x,y,lines,a,accent){
    lines=lines.filter(Boolean);
    if(a<=0||!lines.length)return;   /* sin datos del local no hay etiqueta */
    ctx.save();ctx.globalAlpha=a;
    const fs=Math.max(11,Math.min(15,ctx.canvas.clientWidth/90));
    ctx.font=`600 ${fs}px system-ui,-apple-system,"Segoe UI",sans-serif`;
    const pad=fs*.9,lh=fs*1.5,W=Math.max(...lines.map(l=>ctx.measureText(l).width))+pad*2+fs*.8,H=lines.length*lh+pad*1.4;
    ctx.fillStyle='rgba(10,14,16,.72)';roundRect(ctx,x,y,W,H,fs*.6);ctx.fill();
    ctx.strokeStyle=accent;ctx.globalAlpha=a*.7;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=a;
    ctx.fillStyle=accent;ctx.fillRect(x+pad*.55,y+pad*.8,2,H-pad*1.6);
    lines.forEach((l,i)=>{ctx.fillStyle=i?'rgba(255,255,255,.86)':accent;ctx.font=`${i?500:700} ${fs}px system-ui,-apple-system,"Segoe UI",sans-serif`;ctx.fillText(l,x+pad+fs*.5,y+pad*.7+lh*(i+.72))});
    ctx.restore();
  }
  /* un pez recortado que nada: la imagen mira a la derecha; la cola (42 % trasero) cimbrea sobre su unión */
  function swimSprite(ctx,img,x,y,L,dir,t,wag,amp=.16,tilt=0){
    if(!img)return;
    const H=L*img.naturalHeight/img.naturalWidth,J=.42,iw=img.naturalWidth,ih=img.naturalHeight;
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(tilt);
    ctx.drawImage(img,iw*(J-.02),0,iw*(1-J+.02),ih,-L/2+L*(J-.02),-H/2,L*(1-J+.02),H);
    ctx.save();ctx.translate(-L/2+L*J,0);ctx.rotate(Math.sin(t*wag)*amp);
    ctx.drawImage(img,0,0,iw*J,ih,-L*J,-H/2,L*J,H);ctx.restore();
    ctx.restore();
  }

  /* ───────────────────────── 17 · LIVING AQUARIUM ─────────────────────────
     Un mar vivo detrás del cristal: el fondo marino real con sus rayos de luz y su pradera de posidonia, un banco de
     doradas, lubinas, sardinas y salmonetes que nadan con su coleteo, una gamba roja sobre la arena y un pulpo que
     respira junto a la roca. Baja una red y saca una dorada; la cámara sube a la superficie y la dorada está en la
     brasa. Al final, servida, con su tarjeta de origen: dónde y a qué hora se pescó. */
  function aquariumScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.acuario,st={img:{},fish:[],bubbles:[],motes:[]};
    async function load(){
      st.img=await loadAll({sea:M.sea,grill:M.grill,dish:M.dish,...(M.sprites||{})});
      const r=rand(317);
      const add=(sp,n,y0,y1,d0,d1,size,speed,extra={})=>{for(let i=0;i<n;i++)st.fish.push({sp,y:y0+r()*(y1-y0),depth:d0+r()*(d1-d0),size,v:speed*(.8+r()*.4),
        dir:extra.dir??(r()<.5?-1:1),ph:r()*TAU,amp:.01+r()*.02,x0:r(),wag:6+r()*4,...extra})};
      const sx=r()<.5?-1:1;
      add('sardina',10,.2,.36,.5,.8,.07,.05,{dir:sx});                    /* banco de sardinas, todas a una */
      add('lubina',4,.3,.56,.6,1,.16,.025);
      add('dorada',3,.36,.6,.6,1,.15,.022);
      add('salmonete',3,.62,.74,.7,1,.12,.018);
      add('lubina',2,.22,.7,1.5,1.8,.2,.04,{front:true});                  /* pegados al cristal, desenfocados */
      add('dorada',1,.4,.7,1.5,1.7,.2,.035,{front:true});
      st.hero={sp:'dorada',y:.44,size:.2,wag:7};
      st.bubbles=Array.from({length:44},()=>({x:r(),ph:r(),sp:.05+r()*.08,s:1+r()*3}));
      st.motes=Array.from({length:80},()=>({x:r(),y:r(),ph:r()*TAU}));
    }
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.64:w/2,U=wide?Math.min(w,h*1.4):w*1.45;   /* en móvil, peces más grandes */
      /* fases: mar → pesca → brasa → plato */
      const lift=easeInOut(smooth(.5,.62,p)),serve=easeInOut(smooth(.78,.9,p));
      el.dataset.phase=serve>.5?'plato':lift>.5?'brasa':p>=.3?'pesca':'mar';
      const surfaceY=lerp(-h*.08,h*1.05,lift);
      const net=smooth(.3,.4,p),haul=easeInOut(smooth(.4,.52,p));
      let swimming=0;
      /* ── bajo el agua ── */
      ctx.save();ctx.beginPath();ctx.rect(0,surfaceY,w,h-surfaceY+2);ctx.clip();
      ctx.translate(0,lift*h*1.1);
      ctx.fillStyle='#04243a';ctx.fillRect(0,0,w,h);
      drawCover(ctx,st.img.sea,w,h,1.08+.02*Math.sin(t*.2),.5+.01*Math.sin(t*.13),.55);
      const tint=ctx.createLinearGradient(0,0,0,h);tint.addColorStop(0,'rgba(0,60,110,.05)');tint.addColorStop(1,'rgba(0,40,80,.35)');ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
      /* rayos de luz que se mueven y cáusticas */
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<6;i++){const x=w*(.12+i*.16)+Math.sin(t*.3+i)*w*.025,ww=w*(.025+.015*Math.sin(i*2.1+t*.4));
        const g=ctx.createLinearGradient(0,0,0,h*.85);g.addColorStop(0,'rgba(190,240,255,.12)');g.addColorStop(1,'rgba(190,240,255,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+ww,0);ctx.lineTo(x+ww*3-w*.05,h*.85);ctx.lineTo(x-w*.05,h*.85);ctx.fill()}
      ctx.strokeStyle='rgba(255,255,230,.08)';ctx.lineWidth=1.5;
      for(let i=0;i<22;i++){const x=(i*.137%1)*w,y=h*.74+(i*.31%1)*h*.22;ctx.beginPath();ctx.ellipse(x+Math.sin(t+i)*6,y,Math.max(1,w*.02*(1+.35*Math.sin(t*1.7+i))),Math.max(1,h*.006),0,0,TAU);ctx.stroke()}
      ctx.globalCompositeOperation='source-over';
      /* la gamba camina por la arena y el pulpo respira junto a la roca */
      const gx=w*(.16+.05*Math.sin(t*.25)),gy=h*.86;
      if(st.img.gamba){const L=U*.13;ctx.save();ctx.translate(gx,gy);ctx.rotate(Math.sin(t*2)*.02);const gw=L,gh=L*st.img.gamba.naturalHeight/st.img.gamba.naturalWidth;
        ctx.restore();shadow(ctx,gx,gy+gh*.4,gw*.4,gh*.08,.3);ctx.save();ctx.translate(gx,gy);ctx.rotate(Math.sin(t*2)*.02);ctx.drawImage(st.img.gamba,-gw/2,-gh/2,gw,gh);ctx.restore()}
      if(st.img.pulpo){const D=U*.2*(1+.03*Math.sin(t*1.3)),[pw,ph]=fitImg(st.img.pulpo,D),px=w*.86,py=h*.82;
        shadow(ctx,px,py+ph*.42,pw*.4,ph*.07,.35);ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(t*.6)*.03);ctx.drawImage(st.img.pulpo,-pw/2,-ph/2,pw,ph);ctx.restore()}
      /* el banco: nadan con su ondulación; al bajar la red se apartan */
      const flee=net*(1-lift);
      const pos=f=>{const u=((f.x0+f.dir*t*f.v)%1+1)%1;let x=lerp(-w*.15,w*1.15,u);const y=h*f.y+Math.sin(t*.8+f.ph)*h*f.amp;
        const dx=x-cx;x+=Math.sign(dx||1)*flee*w*.14*Math.exp(-Math.abs(dx)/(w*.3));return [x,y]};
      for(const f of st.fish.filter(f=>!f.front).sort((a,b)=>a.depth-b.depth)){
        const [x,y]=pos(f);swimming++;
        ctx.globalAlpha=.5+.5*Math.min(1,f.depth);swimSprite(ctx,st.img[f.sp],x,y,U*f.size*f.depth,f.dir,t+f.ph,f.wag,.14,Math.cos(t*.8+f.ph)*f.amp*2*f.dir);
      }
      ctx.globalAlpha=1;
      /* la dorada elegida: nada al centro, la red baja, la rodea y sube */
      const hf=st.hero,L=U*hf.size;
      const hx=lerp(cx-w*.12+Math.sin(t*.5)*w*.05,cx,net),hy=lerp(h*hf.y+Math.sin(t*.8)*h*.02,h*.46,net)-haul*h*.6;
      const caught=haul>.98;
      if(!caught){swimming++;swimSprite(ctx,st.img.dorada,hx,hy,L,net>.5?1:(Math.cos(t*.5)>0?1:-1),t*(1+net*2),hf.wag+net*8,.14+net*.12)}
      if(net>0){
        const ny=lerp(-h*.1,h*.46,easeOut(net))-haul*h*.6,R=L*.62;
        ctx.strokeStyle='rgba(230,220,190,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+R*.2,ny-R);ctx.lineTo(cx+R*.2,-h);ctx.stroke();
        ctx.strokeStyle='rgba(230,220,190,.55)';ctx.lineWidth=1;
        ctx.beginPath();ctx.ellipse(cx,ny-R*.6,R,R*.22,0,0,TAU);ctx.stroke();
        for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(cx+i*R/4.5,ny-R*.6);ctx.quadraticCurveTo(cx+i*R/7,ny+R*.4,cx,ny+R*.55);ctx.stroke()}
        for(let k=1;k<4;k++){ctx.beginPath();ctx.ellipse(cx,ny-R*.6+k*R*.3,R*(1-k*.22),R*.16,0,0,TAU);ctx.stroke()}
      }
      /* peces pegados al cristal, desenfocados, por delante de todo */
      for(const f of st.fish.filter(f=>f.front)){const [x,y]=pos(f);swimming++;
        ctx.save();ctx.filter&&(ctx.filter=`blur(${Math.round(f.depth*2.5)}px)`);ctx.globalAlpha=.92;swimSprite(ctx,st.img[f.sp],x,y,U*f.size*f.depth,f.dir,t+f.ph,f.wag);ctx.restore();ctx.filter&&(ctx.filter='none')}
      /* burbujas y partículas en suspensión */
      for(const b of st.bubbles){const k=(b.ph+t*b.sp)%1,x=b.x*w+Math.sin(k*12+b.ph*9)*6,y=lerp(h*.92,0,k);
        ctx.strokeStyle='rgba(220,250,255,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,b.s,0,TAU);ctx.stroke()}
      ctx.fillStyle='rgba(220,245,255,.3)';for(const m of st.motes){ctx.fillRect(m.x*w+Math.sin(t*.4+m.ph)*8,m.y*h+Math.cos(t*.3+m.ph)*6,1.5,1.5)}
      ctx.restore();
      /* la superficie del agua, con su brillo */
      if(surfaceY>-h*.05&&surfaceY<h){
        ctx.strokeStyle='rgba(220,250,255,.7)';ctx.lineWidth=3;ctx.beginPath();
        for(let i=0;i<=60;i++){const x=w*i/60,y=surfaceY+Math.sin(i*.6+t*2)*h*.008;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
        ctx.fillStyle='rgba(230,250,255,.5)';for(let i=0;i<30;i++){const x=(i*.173%1)*w,y=surfaceY-Math.abs(Math.sin(t*3+i))*h*.03;ctx.beginPath();ctx.arc(x,y,2+i%3,0,TAU);ctx.fill()}
      }
      /* ── arriba: la brasa y el plato ── */
      if(lift>0){
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,Math.max(0,surfaceY));ctx.clip();
        const cook=smooth(.6,.78,p);
        ctx.fillStyle='#120a06';ctx.fillRect(0,0,w,h);
        drawCover(ctx,st.img.grill,w,h,lerp(1.18,1.04,cook),wide?.42:.5,.55);
        /* las brasas laten y sube el humo */
        ctx.globalCompositeOperation='lighter';
        const glow=ctx.createRadialGradient(w*.5,h*.8,0,w*.5,h*.8,Math.max(w,h)*.5);glow.addColorStop(0,`rgba(255,110,30,${.16+.08*Math.sin(t*5)})`);glow.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
        for(let i=0;i<36;i++){const k=((i*.53)+t*.5)%1,x=w*(.2+(i*.271%1)*.6)+Math.sin(t+i)*10,y=h*(.95-k*.6);
          ctx.fillStyle=`rgba(255,${Math.round(180-k*100)},60,${.7*(1-k)})`;ctx.fillRect(x,y,2,2)}
        ctx.globalCompositeOperation='source-over';
        for(let i=0;i<9;i++){const k=((i*.37)+t*.1)%1,x=w*(.35+.3*Math.sin(i*2.3))+k*w*.06,y=h*(.6-k*.7);
          const g=ctx.createRadialGradient(x,y,0,x,y,U*.22*(.4+k));g.addColorStop(0,`rgba(225,215,205,${.1*(1-k)})`);g.addColorStop(1,'rgba(225,215,205,0)');
          ctx.fillStyle=g;ctx.fillRect(x-U*.3,y-U*.3,U*.6,U*.6)}
        /* servido: el plato real sobre la mesa */
        if(st.img.dish&&serve>0){
          ctx.fillStyle=`rgba(10,8,6,${.88*serve})`;ctx.fillRect(0,0,w,h);
          const D=Math.min(w*(wide?.34:.84),h*(wide?.6:.46)),[dw,dh]=fitImg(st.img.dish,D),dy=lerp(h*.62,wide?h*.5:h*.38,serve);
          const px=wide?lerp(cx,w*.72,serve):cx;
          shadow(ctx,px,dy+dh*.38,dw*.42,dh*.08,.5*serve);
          ctx.globalAlpha=serve;ctx.drawImage(st.img.dish,px-dw/2,dy-dh/2,dw,dh);ctx.globalAlpha=1;
          originCard(ctx,wide?Math.min(px+dw*.28,w-w*.2):w*.06,wide?dy-dh*.46:h*.06,M.origin||['Dorada de estero','Pescada hoy · 06:40','Lonja del puerto · 18 km','En la mesa a las 13:30'],smooth(.84,.94,p),'#7fd3e6');
        }
        ctx.restore();
      }
      el.dataset.swimming=String(swimming);el.dataset.caught=caught||lift>0?'1':'0';el.dataset.served=serve>.95?'1':'0';
      veil(ctx,w,h,.55,lift>.5?'10,8,6':'2,18,30');
      vignette(ctx,w,h,.4);
    }
    return {load,paint,beats:[
      {from:0,to:.14,kicker:'Living Aquarium',title:'Esta mañana estaba en el mar.',text:'Pescado y marisco vivos, del mar a la cocina sin rodeos.'},
      {from:.3,to:.52,kicker:'La pesca',title:'Se elige uno.',text:'El que se va a servir hoy, a la vista.'},
      {from:.58,to:.76,kicker:'A la brasa',title:'Sal, fuego y nada más.',text:'El mar ya pone el sabor.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Del mar a tu mesa.',text:'Cada plato con su origen: lonja, hora y kilómetros.',cta:true}
    ]};
  }

  /* ───────────────────────── 18 · LIVING ORCHARD ─────────────────────────
     Una huerta real al amanecer. Al bajar, la luz pasa del alba al día y las tomateras crecen en sus surcos: plántula,
     mata, flor con tomate verde y tomate maduro; la albahaca se abre. Llega la cosecha: los tomates maduros saltan a la
     caja del productor y en la mata quedan los verdes. Al final, el plato servido con su tarjeta de origen. */
  function orchardScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.huerta,st={img:{},plants:[],seeds:[]};
    const ROWS=3,PER=7;
    async function load(){
      st.img=await loadAll({field:M.field,dish:M.dish,...(M.sprites||{})});
      const r=rand(331);
      for(let row=0;row<ROWS;row++)for(let i=0;i<PER;i++)
        st.plants.push({row,i,kind:(row+i)%3===1?'albahaca':'tomate',t0:.06+row*.04+i*.012+r()*.03,ph:r()*TAU,s:.85+r()*.3,flip:r()<.5,
          fruits:Array.from({length:3},(_,k)=>({a:(k-1)*.5+(r()-.5)*.3,y:.35+k*.15+r()*.05}))});
      st.seeds=Array.from({length:40},()=>({x:r(),y:r(),ph:r()*TAU}));
    }
    const sprite=(img,x,y,H,a=1,flip=false,rot=0)=>{if(!img||a<=0)return;const W=H*img.naturalWidth/img.naturalHeight;
      ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);if(flip)ctx.scale(-1,1);ctx.drawImage(img,-W/2,-H,W,H);ctx.restore()};
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,cx=wide?w*.66:w/2;
      const day=smooth(0,.4,p);
      const harvest=easeInOut(smooth(.52,.72,p)),serve=easeInOut(smooth(.76,.9,p));
      const grow=smooth(.06,.42,p),ripe=smooth(.3,.5,p);
      el.dataset.phase=serve>.5?'plato':harvest>.05?'cosecha':grow>.05?'crece':'siembra';
      el.dataset.grown=grow.toFixed(2);
      /* la huerta real; la luz del alba se va abriendo */
      ctx.fillStyle='#2a2418';ctx.fillRect(0,0,w,h);
      drawCover(ctx,st.img.field,w,h,lerp(1.16,1.04,easeOut(p)),.5,wide?.62:.7);
      const dawn=1-day;
      if(dawn>0){const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(28,34,88,${.62*dawn})`);g.addColorStop(.5,`rgba(120,60,70,${.35*dawn})`);g.addColorStop(1,`rgba(20,16,30,${.5*dawn})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      /* el sol que sube: un halo cálido que cruza el cielo */
      const sx=lerp(w*.1,w*.82,day),sy=lerp(h*.42,h*.08,Math.sin(day*Math.PI*.5));
      ctx.globalCompositeOperation='lighter';const halo=ctx.createRadialGradient(sx,sy,0,sx,sy,Math.max(w,h)*.35);halo.addColorStop(0,`rgba(255,220,150,${.35+.15*day})`);halo.addColorStop(1,'rgba(255,220,150,0)');
      ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
      /* tomateras y albahaca en tres surcos, de lejos a cerca */
      const hor=h*(wide?.56:.36);
      const rowY=r=>lerp(hor+h*(wide?.08:.06),h*(wide?1.0:.6),(r+.5)/ROWS),rowS=r=>lerp(.5,wide?1.25:1,(r+.5)/ROWS);
      const span=wide?w*.62:w*.94,x0=wide?w*.36:w*.03;
      let ripeCount=0,picked=0;
      const crate={x:cx,y:h*(wide?.9:.6),W:Math.min(w*(wide?.3:.62),h*.4)};
      const flying=[];
      const TOM=['tomatera-1','tomatera-2','tomatera-3','tomatera-4'];
      for(const pl of st.plants){
        const S=Math.min(w,h*1.3)*.34*rowS(pl.row)*pl.s;
        const x=x0+span*(pl.i+.5)/PER+(pl.row%2)*span*.03,y=rowY(pl.row);
        const g=clamp((grow*1.25-(pl.t0-.06)*1.6));
        const sway=Math.sin(t*1.4+pl.ph)*.025;
        if(g<=0){ctx.fillStyle='rgba(60,90,40,.8)';ctx.beginPath();ctx.arc(x,y-2,2,0,TAU);ctx.fill();continue}
        if(pl.kind==='albahaca'){sprite(st.img.albahaca,x,y,S*.42*lerp(.25,1,easeOut(g)),clamp(g*4),pl.flip,sway);continue}
        /* etapas: plántula → mata → flor con tomate verde → maduro; cosechada, vuelve a la flor con los verdes */
        const H=S*lerp(.3,1,easeOut(g));
        const fruiting=clamp((g-.6)*3)>=.4;
        const ripeK=fruiting?ripe:0;
        const fruitsK=pl.fruits.map((f,fi)=>clamp((harvest-(pl.i/PER)*.5-fi*.05)/.45));
        const pickedK=fruitsK.reduce((a,b)=>a+b,0)/3;
        const stage=g<.34?g/.34:g<.66?1+(g-.34)/.32:2+ripeK*(1-pickedK);   /* 0..3 */
        const i0=Math.min(3,Math.floor(stage)),fr=stage-i0;
        sprite(st.img[TOM[i0]],x,y,H,1,pl.flip,sway);if(fr>0&&i0<3)sprite(st.img[TOM[i0+1]],x,y,H,fr,pl.flip,sway);
        /* los frutos: cuentan al madurar y, al cosechar, saltan a la caja */
        pl.fruits.forEach((f,fi)=>{
          if(!fruiting)return;
          if(ripe>.9)ripeCount++;
          const k=fruitsK[fi];
          if(k>=1){picked++;return}
          if(k<=0)return;
          const fx=x+Math.sin(f.a)*H*.18*(pl.flip?-1:1),fy=y-H*f.y;
          flying.push({k,fx,fy,tx:crate.x+((pl.i+fi*2)%9-4)*crate.W*.08,ty:crate.y-crate.W*.3,R:S*.05});
        });
      }
      el.dataset.ripe=String(ripeCount);el.dataset.harvested=String(picked);
      /* polen al sol */
      ctx.fillStyle=`rgba(255,250,210,${.55*day})`;for(const s of st.seeds){ctx.fillRect(s.x*w+Math.sin(t*.5+s.ph)*12,s.y*h*.8+Math.cos(t*.4+s.ph)*8,2,2)}
      /* la caja del productor y los tomates que vuelan hacia ella */
      const cIn=easeOut(smooth(.48,.58,p))*(1-serve);
      if(cIn>0&&st.img.caja){
        const {x,W}=crate,y=lerp(h*1.25,crate.y,cIn),H=W*st.img.caja.naturalHeight/st.img.caja.naturalWidth;
        shadow(ctx,x,y,W*.5,H*.1,.5*cIn);
        ctx.drawImage(st.img.caja,x-W/2,y-H,W,H);
        ctx.font=`700 ${Math.max(10,W*.05)}px system-ui,-apple-system,"Segoe UI",sans-serif`;ctx.textAlign='center';
        ctx.fillStyle='rgba(20,14,8,.75)';roundRect(ctx,x-W*.3,y-H*.32,W*.6,W*.08,W*.02);ctx.fill();
        ctx.fillStyle='#f3e6cf';ctx.fillText((M.producer||'Huerta de Ensayo').toUpperCase(),x,y-H*.32+W*.058);ctx.textAlign='left';
      }
      for(const f of flying){const e=easeInOut(f.k),X=lerp(f.fx,f.tx,e),Y=lerp(f.fy,f.ty,e)-Math.sin(e*Math.PI)*h*.18;
        sprite(st.img.tomate,X,Y+f.R,f.R*2.2*(1+e*.2),1,false,e*3)}
      /* servido */
      if(st.img.dish&&serve>0){
        ctx.fillStyle=`rgba(18,14,10,${.84*serve})`;ctx.fillRect(0,0,w,h);
        const D=Math.min(w*(wide?.34:.84),h*(wide?.6:.46)),[dw,dh]=fitImg(st.img.dish,D),dy=h*(wide?.5:.4),px=wide?w*.73:cx;
        shadow(ctx,px,dy+dh*.38,dw*.42,dh*.08,.5*serve);
        ctx.globalAlpha=serve;ctx.drawImage(st.img.dish,px-dw/2,lerp(dy+h*.08,dy,serve)-dh/2,dw,dh);ctx.globalAlpha=1;
        originCard(ctx,wide?Math.min(px+dw*.28,w-w*.2):w*.06,wide?dy-dh*.46:h*.06,M.origin||['Tomate y albahaca','Cosechado ayer al atardecer','Huerta de Ensayo · 12 km','Productor: Familia Ensayo'],smooth(.84,.94,p),'#c9e27a');
      }
      el.dataset.served=serve>.95?'1':'0';
      veil(ctx,w,h,.55,serve>.5?'18,14,10':'16,18,12');
      vignette(ctx,w,h,.3);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Living Orchard',title:'Todo empieza en la tierra.',text:'Huerta propia y productores que conocemos por su nombre.'},
      {from:.2,to:.46,kicker:'Crece a su ritmo',title:'Sol, agua y tiempo.',text:'Tomate y albahaca de temporada, sin prisas de cámara.'},
      {from:.54,to:.72,kicker:'La cosecha',title:'Se recoge en su punto.',text:'De la mata a la caja, y de la caja a la cocina.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Del campo a tu mesa.',text:'Cada plato con su origen: huerta, productor y kilómetros.',cta:true}
    ]};
  }

  /* ───────────────────────── 19 · SECRET RECIPE BOOK ─────────────────────────
     Un libro de recetas abierto a pantalla completa. Al bajar, entran los recortables en capas (grabados, sellos,
     fotos, flores secas, llaves) y la receta se escribe línea a línea con tipografías de distintas épocas. Se sella
     el secreto, las capas se apartan y del libro sale el plato firma, con su llamada a carta, reserva o pedido.
     Un motor, tres pieles (presets): Milenario (códice antiguo), Abuela (cuaderno de casa) y Grimorio (libro del chef).
     Las tipografías son del sistema (sin descargas): serif clásica, manuscrita, máquina de escribir y capitulares. */
  const SERIF='"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif',SCRIPT='"Segoe Script","Bradley Hand","Apple Chancery","Brush Script MT",cursive',
    TYPE='"Courier New",Courier,"Nimbus Mono PS",monospace',CAPS='"Copperplate Gothic Bold","Copperplate Gothic Light",Copperplate,"Trajan Pro",Georgia,serif';
  const BOOK_PRESETS={
    milenario:{page:{l:[.09,.5],r:[.52,.92],v:[.07,.92]},fade:[0,.05,.95,1],ink:'#3a2212',accent:'#8c1d14',stamp:'Receta de la casa · sellada',kicker:'Recetario de la casa',
      fonts:{kicker:`600 F ${SERIF}`,title:`italic 700 F ${SERIF}`,body:`F ${SERIF}`,note:`italic F ${SCRIPT}`},
      lines:[['kicker','Recetario de la casa'],['title','Cordero de los siete fuegos'],['body','Ajos, romero, tomillo y vino viejo.'],['body','Siete horas al rescoldo, sin prisa.'],['note','Que no lo sepa el vecino.']],
      beats:['Escrita a lo largo de siglos.','Cada generación añadió una línea.']},
    abuela:{page:{l:[.13,.5],r:[.51,.87],v:[.1,.94]},fade:[.075,.112,.885,.95],ink:'#23356b',accent:'#b3261e',stamp:'De la abuela · no se toca',kicker:'Cuaderno de casa',
      fonts:{kicker:`F ${TYPE}`,title:`700 F ${SCRIPT}`,body:`F ${TYPE}`,note:`F ${SCRIPT}`},
      lines:[['kicker','Cuaderno de la abuela · nº 3'],['title','Croquetas de los domingos'],['body','Leche entera, mantequilla, harina y jamón.'],['body','Remover sin parar · 40 min.'],['note','El secreto: la bechamel, de víspera.']],
      beats:['Con su letra y sus manchas.','Las cantidades, a ojo; el cariño, exacto.']},
    grimorio:{page:{l:[.2,.5],r:[.51,.85],v:[.07,.92]},fade:[.085,.15,.96,1],ink:'#e0bd63',accent:'#e0bd63',stamp:'Grimorio del chef · sellado',kicker:'Grimorio del chef',
      fonts:{kicker:`F ${CAPS}`,title:`700 F ${CAPS}`,body:`F ${CAPS}`,note:`italic F ${SERIF}`},
      lines:[['kicker','Grimorio del chef · Nº 7'],['title','Coulant de medianoche'],['body','Cacao 70 %, mantequilla tostada, sal.'],['body','7 min a 210 °C · ni uno más.'],['note','Solo para la casa.']],
      beats:['Anotada a medianoche.','Precisión de laboratorio, alma de cocina.']}
  };
  const SIZE={kicker:.042,title:.085,body:.05,note:.058};
  /* sitio de cada recortable. Escritorio: [u, v, tamaño] en la página izquierda. Móvil: [u, tamaño máximo] en la franja libre
     que queda en la página bajo la receta: nunca tapa el texto ni se sale de la pantalla */
  const CUT_WIDE=[[.36,.3,.56],[.64,.72,.5],[.2,.82,.28]],CUT_NARROW=[[.18,.3],[.5,.3],[.82,.26]];
  function bookScene(el,opts){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    const M=opts.media.libro||{},key=(el.dataset.preset in BOOK_PRESETS)?el.dataset.preset:(M.preset in BOOK_PRESETS?M.preset:'milenario');
    const P=BOOK_PRESETS[key],src=(M.presets||{})[key]||{};
    const st={img:{},cuts:[]};
    el.dataset.preset=key;
    async function load(){
      st.img=await loadAll({book:src.book,dish:src.dish,table:src.table});
      if(st.img.book)st.book=feather(st.img.book);
      st.cuts=(await Promise.all((src.cuts||[]).map(loadImage))).filter(Boolean);
    }
    /* la foto del libro con los bordes fundidos: se apoya en la mesa del fondo sin que se vea el recorte del rectángulo */
    function feather(img){
      const c=document.createElement('canvas'),W=c.width=1600,H=c.height=Math.round(1600*img.naturalHeight/img.naturalWidth),x=c.getContext('2d');
      x.drawImage(img,0,0,W,H);x.globalCompositeOperation='destination-in';
      const [l0,l1,r0,r1]=P.fade,tp=.07,b=.05;
      let g=x.createLinearGradient(0,0,W,0);g.addColorStop(l0,'rgba(0,0,0,0)');g.addColorStop(l1,'#000');g.addColorStop(r0,'#000');g.addColorStop(r1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
      g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(tp,'#000');g.addColorStop(1-b,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
      return c;
    }
    /* la receta: la del local si la hay (título, líneas y secreto); si no, la de demo de la piel */
    const own=M.recipe,LINES=(own?[['kicker',own.kicker||P.kicker],['title',own.title],...(own.body||[]).map(t=>['body',t]),...(own.note?[['note',own.note]]:[])]:P.lines).filter(l=>l[1]);
    const STAMP=own?(own.stamp||P.stamp):P.stamp;
    /* parte el texto en líneas que caben en el ancho */
    function wrap(text,maxW){const words=text.split(' '),out=[];let cur='';for(const wd of words){const s=cur?cur+' '+wd:wd;if(ctx.measureText(s).width>maxW&&cur){out.push(cur);cur=wd}else cur=s}if(cur)out.push(cur);return out}
    function paint(p,t){
      const {w,h}=fitCanvas(canvas,ctx);
      const wide=w>h*1.15,book=st.img.book;
      ctx.fillStyle='#0b0908';ctx.fillRect(0,0,w,h);
      el.dataset.lines='0';el.dataset.layers='0';el.dataset.revealed='0';
      /* la mesa llena la pantalla entera: el libro se apoya en ella, sin bandas negras */
      const zoom=lerp(.96,1.03,easeInOut(p));
      drawCover(ctx,st.img.table,w,h,1.06*zoom,.5,.5);
      if(!book)return;
      const AR=book.naturalWidth/book.naturalHeight,pg=P.page;
      /* encuadre: en escritorio el libro entero a la derecha del texto; en móvil, la página derecha, entera */
      let BW,BX,BY;
      if(wide){BW=Math.min(w*.7,h*.98*AR)*zoom;BX=w*.985-BW/2-Math.min(w*.7,h*.98*AR)*1.03/2;BY=h*.5-BW/AR/2}
      else{const rw=pg.r[1]-pg.r[0],BW0=Math.min(w*.94/rw,h*.615*AR);BW=BW0*zoom;BX=w/2-((pg.r[0]+pg.r[1])/2)*BW;BY=h*.065}
      const BH=BW/AR;
      const reveal=easeInOut(smooth(.74,.9,p)),sealK=smooth(.6,.7,p);
      shadow(ctx,BX+BW/2,BY+BH*.98,BW*.46,BH*.05,.6);
      ctx.drawImage(st.book||book,BX,BY,BW,BH);
      /* luz de vela / ventana que respira sobre el papel */
      const lg=ctx.createRadialGradient(BX+BW*.4,BY+BH*.3,0,BX+BW*.5,BY+BH*.5,BW*.8);lg.addColorStop(0,`rgba(255,220,160,${.06+.03*Math.sin(t*1.7)})`);lg.addColorStop(1,'rgba(0,0,0,.22)');
      ctx.fillStyle=lg;ctx.fillRect(0,0,w,h);
      const page=(side,u,v)=>{const [a,b]=pg[side];return [BX+BW*lerp(a,b,u),BY+BH*lerp(pg.v[0],pg.v[1],v)]};
      const PW=(pg.r[1]-pg.r[0])*BW;
      /* la receta se escribe, línea a línea, con la tipografía de su época */
      ctx.textBaseline='alphabetic';ctx.textAlign='left';
      const [tx0,ty0]=page('r',.1,.1),maxW=PW*.8,PH=(pg.v[1]-pg.v[0])*BH;let y=ty0,lines=0;
      /* una receta larga encoge la letra hasta caber en su parte de la página */
      const textH=k=>{let H=0;for(const [kind,text] of LINES){const fs=PW*SIZE[kind]*k;ctx.font=P.fonts[kind].replace('F',`${fs}px`);
        H+=fs*(kind==='title'?2.15:1.35)+(wrap(kind==='kicker'?text.toUpperCase():text,maxW).length-1)*fs*1.25}return H};
      const roomH=PH*(wide?.66:.56);let fit=1;while(fit>.5&&textH(fit)>roomH)fit-=.05;
      const fade=1-reveal*.85;
      LINES.forEach(([kind,text],i)=>{
        const fs=PW*SIZE[kind]*fit;ctx.font=P.fonts[kind].replace('F',`${fs}px`);
        const parts=wrap(kind==='kicker'?text.toUpperCase():text,maxW);
        const t0=.16+i*(.3/Math.max(4,LINES.length-1)),k=clamp((p-t0)/.07);
        y+=fs*(kind==='title'?1.7:1.35);
        parts.forEach((ln,j)=>{
          if(j)y+=fs*1.25;
          if(k<=0)return;
          const lw=ctx.measureText(ln).width,shown=lw*clamp(k*parts.length-j);
          if(shown<=0)return;
          ctx.save();ctx.beginPath();ctx.rect(tx0-2,y-fs*1.2,shown+2,fs*1.6);ctx.clip();
          ctx.globalAlpha=fade*(kind==='kicker'?.75:1);ctx.fillStyle=kind==='kicker'?P.accent:P.ink;
          if(key==='grimorio'){ctx.shadowColor='rgba(255,210,120,.35)';ctx.shadowBlur=fs*.3}
          ctx.fillText(ln,tx0,y);ctx.restore();
          /* la punta de la pluma */
          if(k<1&&shown<lw){ctx.fillStyle=P.ink;ctx.globalAlpha=.8*fade;ctx.beginPath();ctx.arc(tx0+shown,y-fs*.3,Math.max(1.5,fs*.06),0,TAU);ctx.fill();ctx.globalAlpha=1}
        });
        if(k>=1)lines++;
        if(kind==='title'&&k>0){ctx.strokeStyle=P.accent;ctx.globalAlpha=.6*fade*k;ctx.lineWidth=Math.max(1,fs*.04);ctx.beginPath();ctx.moveTo(tx0,y+fs*.35);ctx.lineTo(tx0+maxW*.5*k,y+fs*.35);ctx.stroke();ctx.globalAlpha=1}
        if(kind==='title')y+=fs*.45;   /* aire entre el título subrayado y la receta */
      });
      el.dataset.lines=String(lines);el.dataset.total=String(LINES.length);el.dataset.recipe=LINES[1]?.[1]||'';
      /* franja libre de la página bajo la receta */
      const pageB=page('r',0,1)[1],freeT=y+PW*.05,freeH=Math.max(0,pageB-freeT);
      /* los recortables entran en capas, con su sombra, y se apartan al revelar */
      let placed=0;const boxes=[[tx0,ty0,tx0+maxW,y]];   /* cajas de la receta, los recortables y el sello, para las pruebas */
      st.cuts.forEach((img,i)=>{
        const t0=.08+i*.1,k=easeOut(clamp((p-t0)/.14));
        if(k<=0)return;
        let ex,ey,D;
        if(wide){const [u,v,sz]=CUT_WIDE[i%3];[ex,ey]=page('l',u,v);D=PW*sz}
        else{const [u,sz]=CUT_NARROW[i%3];D=Math.min(PW*sz,freeH*.62);ex=page('r',u,0)[0];ey=freeT+freeH*.66}
        const [dw,dh]=fitImg(img,D);
        if(k>=1){placed++;if(!wide)boxes.push([ex-dw/2,ey-dh/2,ex+dw/2,ey+dh/2])}
        const from=[[-w*.3,-h*.2],[-w*.2,h*1.3],[w*1.3,-h*.3]][i%3];
        const par=(p-.5)*(i+1)*BW*(wide?.012:.004);
        const out=reveal*(i%2?1:-1);
        const x=lerp(from[0],ex,k)+par+out*w*.5,y2=lerp(from[1],ey,k)-reveal*h*.1;
        const rot=lerp((i%2?.9:-.8),[-.12,.08,.18][i%3],k);
        ctx.save();ctx.translate(x,y2);ctx.rotate(rot);ctx.globalAlpha=1-reveal;
        ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=D*.06*(1+(1-k)*3);ctx.shadowOffsetY=D*.03*(1+(1-k)*4);
        ctx.drawImage(img,-dw/2,-dh/2,dw,dh);ctx.restore();
      });
      el.dataset.layers=String(placed);
      /* el sello del secreto */
      if(sealK>0){
        /* siempre entero dentro de la página: en móvil, en la franja que hay entre la receta y los recortables */
        const th=1-easeOut(sealK),text=STAMP.toUpperCase();let fs=PW*.05;
        ctx.font=`800 ${fs}px ${CAPS}`;fs*=Math.min(1,PW*.76/(ctx.measureText(text).width+fs*1.2));
        const sx=page('r',.5,0)[0],sy=wide?freeT+freeH*.5:freeT+freeH*.2;
        ctx.save();ctx.translate(sx,sy);ctx.rotate(wide?-.12:-.07);ctx.scale(1+th*1.5,1+th*1.5);ctx.globalAlpha=sealK*(1-reveal);
        ctx.font=`800 ${fs}px ${CAPS}`;const sw=ctx.measureText(text).width+fs*1.2;
        if(sealK>.95)boxes.push([sx-sw/2,sy-fs*1.1,sx+sw/2,sy+fs*.8]);
        ctx.strokeStyle=P.accent;ctx.lineWidth=Math.max(2,fs*.12);roundRect(ctx,-sw/2,-fs*1.1,sw,fs*1.9,fs*.3);ctx.stroke();
        ctx.fillStyle=P.accent;ctx.textAlign='center';ctx.fillText(text,0,fs*.25);ctx.restore();
      }
      el.dataset.sealed=sealK>.95?'1':'0';el.dataset.boxes=boxes.map(b=>b.map(Math.round).join()).join(' ');
      /* del libro sale el plato firma */
      el.dataset.revealed=reveal>.95?'1':'0';
      if(reveal>0){
        ctx.fillStyle=`rgba(8,6,5,${.62*reveal})`;ctx.fillRect(0,0,w,h);
        const dish=st.img.dish;
        if(dish){
          const D=Math.min(wide?w*.36:w*.84,h*(wide?.62:.44))*lerp(.55,1,reveal),[dw,dh]=fitImg(dish,D);
          const px=wide?lerp(BX+BW/2,w*.72,reveal):w/2,py=wide?lerp(BY+BH/2,h*.5,reveal):lerp(BY+BH/2,h*.33,reveal);
          ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(px,py,0,px,py,D*.9);g.addColorStop(0,`rgba(255,215,150,${.22*reveal})`);g.addColorStop(1,'rgba(0,0,0,0)');
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
          shadow(ctx,px,py+dh*.4,dw*.42,dh*.08,.55*reveal);
          ctx.globalAlpha=reveal;ctx.drawImage(dish,px-dw/2,py-dh/2,dw,dh);ctx.globalAlpha=1;
        }
      }
      veil(ctx,w,h,wide?.78:.2,'8,6,5');
      if(!wide){const g=ctx.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,'rgba(8,6,5,0)');g.addColorStop(.32,'rgba(8,6,5,.72)');g.addColorStop(1,'rgba(8,6,5,.9)');ctx.fillStyle=g;ctx.fillRect(0,h*.6,w,h*.4)}
      vignette(ctx,w,h,.45);
    }
    return {load,paint,beats:[
      {from:0,to:.12,kicker:'Secret Recipe Book',title:'Lo que no se cuenta.',text:'Recetas que pasan de mano en mano.'},
      {from:.26,to:.56,kicker:'La receta',title:own?'Así se hace en casa.':P.beats[0],text:own?'Del cuaderno a tu mesa.':P.beats[1]},
      {from:.62,to:.74,kicker:'El secreto',title:'Sellado. Hasta hoy.',text:'Ahora, en la carta.'},
      {from:.9,to:1.01,kicker:opts.brand,title:'Ven a probarla.',text:own?'Te espera en la carta de la casa.':'El plato firma de la casa: en sala, con reserva o a domicilio.',cta:true}
    ]};
  }

  HW.register('acuario',aquariumScene);
  HW.register('huerta',orchardScene);
  HW.register('libro',bookScene);
})(typeof window!=='undefined'?window:globalThis);
