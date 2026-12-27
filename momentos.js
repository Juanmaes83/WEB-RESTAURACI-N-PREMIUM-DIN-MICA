/* Momentos · lote 1 (27/12/2026): La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés.
   Cuatro piezas independientes: Momentos.persiana|vaho|pizarra|cuenta(sección, opciones) → {ready,state,destroy,…}.
   · Los cálculos (horario, tiempo, menú, reparto) están en momentos-datos.js. Aquí solo se dibuja y se toca.
   · El texto importante es HTML real: sin imágenes, sin WebGL o sin movimiento, se lee y se pulsa igual.
   · No secuestran el scroll: la persiana sube CON el scroll y el cristal deja pasar el gesto vertical.
   · Nada se envía desde aquí: los botones llaman a opciones.action(tipo,datos) y la página decide.
   DORMIDO: ver docs/MOMENTOS.md. */
(function(root){
  'use strict';
  const doc=root.document,D=root.MomentosDatos;
  const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
  const rand=seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%100000)/100000}};
  const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  /* las fotos del local vienen de otro servidor: se piden con CORS para que el cristal pueda usarlas. Un lienzo ya pintado vale tal cual */
  const away=src=>{try{const u=new URL(src,root.location.href);return /^https?:$/.test(u.protocol)&&u.origin!==root.location.origin}catch{return false}};
  const img=src=>typeof src==='function'?Promise.resolve(src()).catch(()=>null):src&&typeof src!=='string'?Promise.resolve(src):new Promise(r=>{const i=new Image();i.decoding='async';if(away(src))i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const cv=(w,h)=>{const c=doc.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const calm=()=>!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /* espera la letra un momento; si llega más tarde, late() repinta con ella */
  const face=(font,text,late)=>{let slow=false;const l=Promise.resolve(doc.fonts?.load?.(font,text)).then(()=>{if(slow)late?.()}).catch(()=>{});return Promise.race([l,new Promise(r=>setTimeout(()=>{slow=true;r()},2500))])};
  function cover(ctx,im,w,h,k=1,fx=.5,fy=.5){
    if(!im)return;const s=Math.max(w/im.width,h/im.height)*k,dw=im.width*s,dh=im.height*s;
    ctx.drawImage(im,clamp(w/2-fx*dw,w-dw,0),clamp(h/2-fy*dh,h-dh,0),dw,dh);
  }
  function fit(c,ctx,max=1.75){
    const r=Math.min(root.devicePixelRatio||1,max),w=c.clientWidth,h=c.clientHeight;
    if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
    ctx?.setTransform(r,0,0,r,0,0);return {w,h,r};
  }
  const button=(text,cls,run)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',run);return b};
  function ctas(list,action){const n=el('div','mo-cta');(list||[]).forEach(([label,kind],i)=>n.append(button(label,i?'mo-b mo-b2':'mo-b',()=>action?.(kind))));return n}
  const buzz=ms=>{try{if(root.navigator.userActivation?.hasBeenActive)root.navigator.vibrate?.(ms)}catch{}};
  const pic=(src,cls)=>{const i=el('img',cls);i.src=src;i.alt='';i.draggable=false;i.decoding='sync';return i};
  /* lista de verdad: las fotos sueltas (agujas, platos) descargadas y decodificadas, para que no aparezcan tarde */
  const drawn=l=>Promise.all(l.filter(Boolean).map(i=>i.decode().catch(()=>{})));
  /* en vertical el texto va debajo de la escena: se reserva el alto del más largo, para que al cambiar no salte la página (Safari no lo compensa) ni se mueva el botón */
  function level(side,fill,draw,list,sig){
    let max=0,busy=false;
    const fit=()=>{if(busy)return;fill.style.minHeight='';if(!max)return;for(let i=0;i<2;i++){const d=max-side.offsetHeight;if(d>0)fill.style.minHeight=fill.offsetHeight+d+'px'}};
    const measure=()=>{busy=true;fill.style.minHeight='';max=0;if(root.matchMedia('(max-aspect-ratio:105/100)').matches){for(const v of list()){draw(v);max=Math.max(max,side.offsetHeight)}draw()}busy=false;fit()};
    doc.fonts?.addEventListener?.('loadingdone',measure,sig);
    /* Safari no avisa de las letras que llegan tarde: se piden y se vuelve a medir con ellas puestas */
    Promise.all(['700 1em "Barlow Condensed"','600 1em "Instrument Sans"'].map(f=>doc.fonts?.load?.(f).catch(()=>{}))).then(()=>{if(max&&!sig?.signal?.aborted)measure()});
    return {fit,measure,busy:()=>busy};
  }
  const again=(n,cls)=>{n.classList.remove(cls);void n.offsetWidth;n.classList.add(cls)};
  /* reloj común: solo late con la sección a la vista y la pestaña activa; frame() devuelve false para dormirse */
  function clock(section,frame){
    let vis=false,raf=0,last=0,dead=false;
    const loop=now=>{raf=0;if(dead||!vis||doc.hidden)return;const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;if(frame(now/1000,dt)!==false)kick();else last=0};
    const kick=()=>{if(!raf&&vis&&!dead&&!doc.hidden)raf=root.requestAnimationFrame(loop)};
    const io=new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;last=0;kick()},{rootMargin:'80px'});io.observe(section);
    doc.addEventListener('visibilitychange',kick);
    return {kick,visible:()=>vis,stop(){dead=true;io.disconnect();root.cancelAnimationFrame(raf);doc.removeEventListener('visibilitychange',kick)}};
  }

  /* ══════════════════════════ 1 · LA PERSIANA ══════════════════════════
     La persiana sube con el mismo gesto con el que se baja la página: el dedo la empuja hacia arriba.
     Abierto: sube entera y la sala se enciende. Cerrado: cede un palmo, sale luz, y el cartel dice cuándo abre. */
  function persiana(section,o={}){
    const ac=new AbortController(),still=calm();
    let st=o.state||D.openState(o.schedule,new Date()),open=0,vel=0,forced=null,door=null,im={},size='',shake=0,lit=0;
    const wrap=el('div','mo-sticky'),c=el('canvas'),ctx=c.getContext('2d');c.setAttribute('aria-hidden','true');
    const copy=el('div','mo-copy mo-copy-in'),title=el(o.heading||'h2','mo-h',o.brand),status=el('p','mo-lead'),sign=el('div','mo-cartel'),lift=button('Sube la persiana','mo-lift',()=>raise());
    copy.append(status,title);if(o.tagline)copy.append(el('p','mo-text',o.tagline));copy.append(ctas(o.cta,o.action));
    wrap.append(c,sign,copy,lift);section.classList.add('mo-persiana');section.replaceChildren(wrap);
    /* si no hay horario escrito no se dice ni abierto ni cerrado: la persiana simplemente sube */
    const shut=()=>st.known&&!st.open;
    function words(){
      const t=D.openText(st);section.dataset.open=shut()?'0':'1';status.textContent=t;status.hidden=!t;
      sign.replaceChildren();sign.hidden=!shut();
      if(shut()){sign.append(el('p','mo-cartel-k','Cerrado ahora'),el('p','mo-cartel-t',t==='Cerrado'?'Volvemos pronto':t));sign.append(ctas([o.cta?.[0]||['Reservar mesa','reserve']],o.action))}
      copy.inert=shut();lift.hidden=still;lift.textContent=shut()?'Asómate por debajo':'Sube la persiana';
      size='';layout();
    }
    function layout(){const h=root.innerHeight;section.style.height=still?'100svh':`${Math.round(shut()?h*1.34:h*2.3)}px`}
    const travel=()=>root.innerHeight*(shut()?.34:.95);
    const progress=()=>clamp(-section.getBoundingClientRect().top/travel());
    const target=()=>{if(forced!=null)return forced;if(still)return shut()?.16:1;const p=progress();return shut()?.2*(1-Math.exp(-2.6*p))/(1-Math.exp(-2.6)):p};
    function raise(){const y=section.getBoundingClientRect().top+root.scrollY+travel()+2;root.scrollTo({top:y,behavior:still?'instant':'smooth'})}
    /* la persiana ya pintada: el rótulo va debajo del relieve, así parece pintura sobre chapa */
    function bake(w,h,r){
      door=cv(w*r,h*r);const x=door.getContext('2d');x.scale(r,r);
      x.fillStyle='#59616b';x.fillRect(0,0,w,h);cover(x,im.shutter,w,h);
      const name=String(o.brand||'').toUpperCase(),portrait=h>w*1.1,lines=portrait||name.length>16?name.split(' '):[name];
      const L=cv(w*r,h*r),y=L.getContext('2d');y.scale(r,r);y.textAlign='center';y.textBaseline='alphabetic';y.fillStyle=o.paint||'#f0e6cf';
      let fs=Math.min(h*.36,400);const font=k=>`700 ${k}px "Barlow Condensed","Arial Narrow",sans-serif`;
      y.font=font(100);const widest=Math.max(...lines.map(t=>y.measureText(t).width),1);fs=Math.min(fs,w*.84/widest*100,h*.62/lines.length);
      y.font=font(fs);const top=h*(portrait?.33:.42)-(lines.length-1)*fs*.45+fs*.36;lines.forEach((t,i)=>y.fillText(t,w/2,top+i*fs*.9));
      if(o.tagline){y.font=`600 ${Math.max(15,fs*.13)}px "Barlow Condensed","Arial Narrow",sans-serif`;try{y.letterSpacing='.22em'}catch{}y.fillText(o.tagline.toUpperCase(),w/2,top+(lines.length-1)*fs*.9+fs*.3)}
      /* desgaste: faltan escamas de pintura */
      const R=rand(9);y.globalCompositeOperation='destination-out';for(let i=0;i<520;i++){y.globalAlpha=.25+R()*.6;y.beginPath();y.ellipse(R()*w,R()*h,R()*3.4+.4,R()*1.5+.3,R()*3,0,7);y.fill()}
      /* el relieve de las lamas, encima de la pintura */
      const G=cv(w*r,h*r),g=G.getContext('2d');g.scale(r,r);cover(g,im.shutter,w,h);
      y.globalCompositeOperation='multiply';y.globalAlpha=.5;y.drawImage(G,0,0,w,h);
      y.globalCompositeOperation='destination-in';y.globalAlpha=1;const M=cv(w*r,h*r),m=M.getContext('2d');m.scale(r,r);m.textAlign='center';m.fillStyle='#000';m.font=font(fs);lines.forEach((t,i)=>m.fillText(t,w/2,top+i*fs*.9));
      if(o.tagline){m.font=`600 ${Math.max(15,fs*.13)}px "Barlow Condensed","Arial Narrow",sans-serif`;try{m.letterSpacing='.22em'}catch{}m.fillText(o.tagline.toUpperCase(),w/2,top+(lines.length-1)*fs*.9+fs*.3)}
      y.drawImage(M,0,0,w,h);
      x.drawImage(L,0,0,w,h);x.globalCompositeOperation='screen';x.globalAlpha=.24;x.drawImage(L,0,0,w,h);x.globalCompositeOperation='source-over';x.globalAlpha=1;
      /* rail de abajo, goma, asas y cerradura */
      const bh=Math.max(26,h*.036),by=h-bh;let q=x.createLinearGradient(0,by,0,h);
      [[0,'#1d2127'],[.08,'#a9b4c0'],[.2,'#75808c'],[.55,'#4b545e'],[.78,'#8a7a68'],[.86,'#15171a'],[1,'#0b0c0d']].forEach(([k,v])=>q.addColorStop(k,v));x.fillStyle=q;x.fillRect(0,by,w,bh);
      for(const k of w>700?[.3,.7]:[.24,.76]){const hw=Math.min(120,w*.18),hx=w*k-hw/2,hy=by+bh*.24;x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.roundRect(hx,hy+3,hw,bh*.34,6);x.fill();q=x.createLinearGradient(0,hy,0,hy+bh*.3);q.addColorStop(0,'#d5dde4');q.addColorStop(1,'#5b636c');x.fillStyle=q;x.beginPath();x.roundRect(hx,hy,hw,bh*.26,5);x.fill()}
      x.fillStyle='#c9a35c';x.beginPath();x.arc(w/2,by+bh*.42,bh*.2,0,7);x.fill();x.fillStyle='#17120a';x.fillRect(w/2-1.2,by+bh*.3,2.4,bh*.26);
    }
    function paint(t){
      const {w,h,r}=fit(c,ctx,1.6);if(!w||!h)return;const key=`${w}x${h}x${r}`;if(size!==key){size=key;bake(w,h,r)}
      const closed=shut(),sill=Math.max(10,h*.016),b=mix(h-sill,-h*.02,open),room=h>w*1.1?im.tall||im.wide:im.wide||im.tall;
      ctx.fillStyle='#0a0705';ctx.fillRect(0,0,w,h);
      cover(ctx,room,w,h,mix(1.16,1.02,smooth(0,1,open)),.5,.56);
      /* luces: a oscuras hasta que la persiana pasa del primer tercio; entonces parpadean y se encienden */
      const flick=lit>0&&lit<1?(Math.sin(lit*46)>0?1:.35)*lit:lit,dark=closed?.34:mix(.62,0,flick);
      if(dark>.01){ctx.fillStyle=`rgba(9,8,16,${dark})`;ctx.fillRect(0,0,w,h)}
      if(b>0){
        /* sombra que echa la persiana y luz que se escapa por debajo */
        let g=ctx.createLinearGradient(0,b,0,b+h*.2);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,b,w,h*.2);
        const j=Math.min(2.4,Math.abs(vel)*1.5+shake*2),n=Math.max(16,Math.round(h/34)),sh=h/n,off=b-h;
        for(let i=0;i<n;i++){const y=off+i*sh;if(y+sh<0)continue;const dx=j?Math.sin(i*1.9+t*70)*j:0,dy=j?Math.cos(i*2.7+t*58)*j*.35:0;ctx.drawImage(door,0,i*sh*r,w*r,Math.min(sh*r+1,door.height-i*sh*r),dx,y+dy,w,sh+.8)}
        /* el tambor: arriba la chapa se curva hacia dentro */
        g=ctx.createLinearGradient(0,0,0,h*.13);g.addColorStop(0,`rgba(0,0,0,${mix(.45,.9,smooth(0,.12,open))})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,Math.min(b,h*.13));
        const leak=(closed?1:1-smooth(.5,.95,open)*.5)*(.86+.05*Math.sin(t*2.1));
        ctx.save();ctx.globalCompositeOperation='screen';
        g=ctx.createLinearGradient(0,b,0,b-h*.2);g.addColorStop(0,`rgba(255,176,92,${.62*leak})`);g.addColorStop(.18,`rgba(255,140,60,${.2*leak})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.fillRect(0,b-h*.2,w,h*.2);
        g=ctx.createRadialGradient(w/2,b,0,w/2,b,h*.42);g.addColorStop(0,`rgba(255,190,110,${.3*leak})`);g.addColorStop(1,'rgba(255,150,70,0)');ctx.save();ctx.translate(w/2,0);ctx.scale(Math.max(1,w/h),1);ctx.translate(-w/2,0);ctx.fillStyle=g;ctx.fillRect(0,b-h*.42,w,h*.84);ctx.restore();
        if(open<.12){ctx.fillStyle=`rgba(255,214,150,${(1-open/.12)*.8})`;ctx.fillRect(0,b,w,h-b)}
        ctx.restore();
      }
      /* polvo en la luz */
      if(open>.05&&!still){const R=rand(31);ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<34;i++){const px=R()*w,sp=R(),py=((R()*h-t*(6+sp*14))%h+h)%h,z=R();if(py<b)continue;ctx.globalAlpha=(.12+.4*z)*Math.abs(Math.sin(t*.6+i));ctx.fillStyle='#ffd9a0';ctx.beginPath();ctx.arc(px+Math.sin(t*.4+i)*12,py,.6+z*1.5,0,7);ctx.fill()}ctx.restore()}
      const v=smooth(.7,.95,open);if(v>0){const g=ctx.createLinearGradient(0,h*.35,0,h);g.addColorStop(0,'rgba(8,5,3,0)');g.addColorStop(1,`rgba(8,5,3,${.86*v})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      copy.style.opacity=closed?0:v;copy.style.transform=`translate3d(0,${((1-v)*26).toFixed(1)}px,0)`;copy.inert=closed||v<.5;
      sign.style.transform=`translate3d(-50%,${(b-h+sill).toFixed(1)}px,0) rotate(${(-1.4+Math.sin(t*22)*shake*1.2).toFixed(2)}deg)`;
      lift.style.opacity=String(1-smooth(closed?.02:.03,closed?.1:.14,open));lift.inert=open>.12;
      section.dataset.lift=open.toFixed(3);
    }
    function frame(t,dt){
      const to=target();
      if(still||forced!=null){open=to;vel=0;lit=open>.34?1:0}
      else{const prev=open;open+=(to-open)*(1-Math.exp(-dt*15));const v=(open-prev)/Math.max(dt,.001);shake=Math.max(0,shake-dt*3);if(Math.abs(vel)>1.2&&Math.abs(v)<.12)shake=.8;vel=mix(vel,v,.4);lit=clamp(lit+(open>.34?dt/.75:-dt/.35))}
      paint(t);return still?false:undefined;
    }
    const clk=clock(section,frame);
    const again=()=>{layout();clk.kick()};
    root.addEventListener('resize',again,{signal:ac.signal});
    const tick=o.state?0:setInterval(()=>{const n=D.openState(o.schedule,new Date());if(JSON.stringify([n.open,n.next,n.until])!==JSON.stringify([st.open,st.next,st.until])){st=n;words();clk.kick()}},20000);
    words();
    const ready=Promise.all([img(o.media.shutter),img(o.media.wide),img(o.media.tall),face('700 80px "Barlow Condensed"',o.brand,()=>{size='';clk.kick();if(still)frame(0,0)})]).then(([shutter,wide,tall])=>{im={shutter,wide,tall};size='';section.dataset.ready='1';frame(0,.016);clk.kick()});
    return {ready,state:()=>({...st,lift:open,text:D.openText(st)}),
      set(next){st=next||D.openState(o.schedule,new Date());words();clk.kick()},
      at(p,t=0){forced=p;open=shut()?p*.2:p;forced=open;lit=open>.34?1:0;vel=shake=0;paint(t)},release(){forced=null;clk.kick()},
      destroy(){ac.abort();clearInterval(tick);clk.stop();section.replaceChildren()}};
  }

  /* ══════════════════════════ 2 · VAHO ══════════════════════════
     Un cristal empañado que se limpia con el dedo. La máscara de vaho y las gotas se pintan en 2D y un
     sombreador las convierte en agua que refracta la foto. Sin WebGL: la misma máscara, sin refracción. */
  const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS=`precision highp float;varying vec2 v;uniform sampler2D uPhoto,uBlur,uMask,uDrops;uniform vec2 uCov,uFoc,uPx;uniform float uT,uSteam,uWarm;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  vec2 cv(vec2 p){return clamp((p-.5)*uCov+uFoc,.002,.998);}
  vec3 bl(vec2 p){vec2 e=uCov*.018;return (texture2D(uBlur,cv(p)).rgb*2.+texture2D(uBlur,cv(p)+e).rgb+texture2D(uBlur,cv(p)-e).rgb+texture2D(uBlur,cv(p)+vec2(e.x,-e.y)).rgb+texture2D(uBlur,cv(p)+vec2(-e.x,e.y)).rgb)/6.;}
  void main(){
    vec2 e=uPx*3.;float m=texture2D(uMask,v).a;
    vec2 g=vec2(texture2D(uMask,v+vec2(e.x,0.)).a-texture2D(uMask,v-vec2(e.x,0.)).a,texture2D(uMask,v+vec2(0.,e.y)).a-texture2D(uMask,v-vec2(0.,e.y)).a);
    vec3 clear=texture2D(uPhoto,cv(v+g*.022)).rgb;
    float s=fb(vec2(v.x*3.2+sin(v.y*4.+uT*.3)*.25,v.y*2.6+uT*.22))*fb(vec2(v.x*6.+3.,v.y*4.+uT*.35));
    s=smoothstep(.16,.52,s)*smoothstep(.72,.42,v.y)*smoothstep(.0,.2,v.y)*smoothstep(.34,.08,abs(v.x-.5))*uSteam;
    clear+=vec3(1.,.95,.88)*s*.36;
    vec3 b=bl(v);float L=dot(b,vec3(.3,.59,.11));
    vec3 tint=mix(vec3(.80,.87,.92),vec3(.95,.92,.86),uWarm);
    float grain=h(floor(v/uPx/1.6))-.5,cl=fb(v*vec2(5.,7.)+3.);
    vec3 fog=mix(b,tint*(L*.60+.43),.68)+grain*.05+(cl-.5)*.09;
    float k=smoothstep(.06,.86,m);vec3 col=mix(clear,fog,k);
    float ed=length(g);col+=(dot(normalize(g+1e-4),vec2(-.6,-.8))*.5+.35)*smoothstep(.12,.9,ed)*.24;
    vec4 d=texture2D(uDrops,v);
    if(d.a>.12){vec2 q=(d.rg-.5)*2.;float a=smoothstep(.12,.55,d.a);vec3 rf=mix(texture2D(uPhoto,cv(v-q*vec2(.16,.2))).rgb,bl(v-q*.3),.25);
      rf*=1.08-.55*smoothstep(.55,1.,length(q));rf+=smoothstep(.72,.98,dot(normalize(vec3(q,.55)),normalize(vec3(-.5,-.62,.6))))*.75;col=mix(col,rf,a);}
    col*=1.-.32*smoothstep(.45,.95,length((v-.5)*vec2(1.,.9)));
    gl_FragColor=vec4(col,1.);}`;
  function glass(c){
    const gl=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return null;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null};
    const a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS);if(!a||!b)return null;
    const P=gl.createProgram();gl.attachShader(P,a);gl.attachShader(P,b);gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;
    gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    const U=k=>gl.getUniformLocation(P,k),T=['uPhoto','uBlur','uMask','uDrops'].map((k,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
      for(const [q,z] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,q,z);gl.uniform1i(U(k),i);return t});
    const u=Object.fromEntries(['uCov','uFoc','uPx','uT','uSteam','uWarm'].map(k=>[k,U(k)]));
    return {gl,put(i,src){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)},
      draw(w,h,q){gl.viewport(0,0,c.width,c.height);gl.uniform2f(u.uCov,...q.cov);gl.uniform2f(u.uFoc,...q.foc);gl.uniform2f(u.uPx,1/w,1/h);gl.uniform1f(u.uT,q.t);gl.uniform1f(u.uSteam,q.steam);gl.uniform1f(u.uWarm,q.warm);gl.drawArrays(gl.TRIANGLES,0,3)},
      lost:()=>gl.isContextLost(),free(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
  }
  function blurred(im){let a=cv(256,256*im.height/im.width);a.getContext('2d').drawImage(im,0,0,a.width,a.height);
    for(const s of [96,40,24,40,96]){const b=cv(s,s*im.height/im.width),x=b.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,b.width,b.height);a=b}return a}
  /* gota: en rojo y verde va hacia dónde se curva el agua; en alfa, su forma */
  function dropSprite(){const s=64,c=cv(s,s),x=c.getContext('2d'),d=x.createImageData(s,s);
    for(let j=0;j<s;j++)for(let i=0;i<s;i++){const nx=(i+.5)/s*2-1,ny=(j+.5)/s*2-1,q=Math.hypot(nx,ny),k=(j*s+i)*4;d.data[k]=(nx*.5+.5)*255;d.data[k+1]=(ny*.5+.5)*255;d.data[k+2]=255;d.data[k+3]=255*(1-smooth(.78,1,q))}
    x.putImageData(d,0,0);return c}

  function vaho(section,o={}){
    const ac=new AbortController(),still=calm();
    const stage=el('div','mo-stage'),c=el('canvas'),copy=el('div','mo-copy'),k=el('p','mo-lead'),h2=el('h2','mo-h'),line=el('p','mo-text'),src=el('p','mo-src');c.setAttribute('aria-hidden','true');
    const wipeB=button('Limpiar el cristal','mo-b mo-b2',()=>{sweep=still?1:.001;if(still)wipeAll(1);clk.kick()});
    const row=ctas(o.cta,o.action);row.append(wipeB);copy.append(k,h2,line,row,src);
    stage.append(c,copy);section.classList.add('mo-vaho');section.replaceChildren(stage);
    let GL=o.webgl===false?null:glass(c),ctx=GL?null:c.getContext('2d');const sprite=dropSprite();
    let W=0,H=0,R=1,mask=null,mx=null,dc=null,dx=null,photo=null,soft=null,cl=null,dish=null,hand=0,wiped=new Set(),drops=[],drips=[],beads=null,acc=0,fogAcc=0,sweep=0,T=0,rnd=rand(77),turn=0,photoOn=false,touched=false;
    /* máscara a media resolución en escritorio y casi entera en móvil, para que lo escrito se lea */
    const mscale=()=>clamp(720/W,.5,1.25);
    const GX=24,GY=16,cleared=()=>wiped.size/(GX*GY);
    const wrote=()=>touched&&cleared()>.3;
    function text(){
      k.textContent=cl.source==='prevision'?`${cl.text||'Ahora'} · ${cl.temp} °C${o.weather?.place?' en '+o.weather.place:''}`:o.words?.[cl.scene]?.kicker||'';k.hidden=!k.textContent;
      h2.textContent=dish.name;line.textContent=[dish.text,dish.price].filter(Boolean).join(' · ');
      src.replaceChildren();if(cl.source==='prevision'){const S=root.RestaurantReservationsWeather?.source?.(cl.provider);if(S){const a=el('a','',S.text);a.href=S.href;a.target='_blank';a.rel='noopener';src.append(a)}}
      else src.textContent=cl.source==='manual'?'Ensayo: tiempo elegido a mano':'Sin previsión: escena de la estación del año';
      section.dataset.scene=cl.scene;section.dataset.source=cl.source;section.dataset.rain=cl.rain?'1':'0';
    }
    function writing(p){ /* lo que alguien ya ha escrito con el dedo en el cristal */
      if(!mx||p<=0||!dish.written)return;const S=mask.width/W;mx.save();mx.scale(S,S);mx.globalCompositeOperation='destination-out';
      const tall=H>W,ls=tall?dish.written.split(' '):[dish.written],wd=()=>Math.max(...ls.map(t=>mx.measureText(t).width),1);
      let fs=Math.min(W*.34,H*.2,190);const f=()=>`400 ${fs}px "Caveat Brush","Segoe Print",cursive`;mx.font=f();const tw=wd();if(tw>W*.8){fs*=W*.8/tw;mx.font=f()}
      const w2=wd(),y=H*(tall?.25:.33)-(ls.length-1)*fs*.45;
      mx.translate(W/2-w2/2,y);mx.rotate(-.045);mx.textBaseline='middle';mx.lineJoin='round';mx.lineWidth=fs*.02;
      ls.forEach((t,i)=>{const q=clamp(p*ls.length-i);if(!q)return;mx.save();mx.translate(i*fs*.12,i*fs*.92);mx.beginPath();mx.rect(-fs,-fs,fs+mx.measureText(t).width*q+4,fs*2);mx.clip();mx.strokeText(t,0,0);mx.fillText(t,0,0);mx.restore()});mx.restore();
    }
    function wipe(x0,y0,x1,y1,rad){
      const S=mask.width/W;mx.save();mx.scale(S,S);mx.globalCompositeOperation='destination-out';mx.lineCap=mx.lineJoin='round';
      for(const [q,a] of [[2.1,.35],[1.75,.6],[1.4,1]]){mx.globalAlpha=a;mx.lineWidth=rad*q;mx.beginPath();mx.moveTo(x0,y0);mx.lineTo(x1+.01,y1);mx.stroke()}mx.restore();
      const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/12));for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),y=mix(y0,y1,i/n);for(const [ax,ay] of [[0,0],[-rad*.6,0],[rad*.6,0],[0,rad*.6],[0,-rad*.6]]){const gx=Math.floor((x+ax)/W*GX),gy=Math.floor((y+ay)/H*GY);if(gx>=0&&gy>=0&&gx<GX&&gy<GY)wiped.add(gy*GX+gx)}}
      /* el agua que se arrastra se junta abajo y gotea */
      if(!still&&rnd()<.16&&drips.length<16)drips.push({x:x1+(rnd()-.5)*rad,y:y1+rad*.6,r:3+rnd()*3.5,v:10+rnd()*30,end:y1+H*(.12+rnd()*.42)});
      section.dataset.cleared=cleared().toFixed(2);
    }
    function wipeAll(p){const rows=5,q=clamp(p)*rows,i=Math.min(rows-1,Math.floor(q)),f=q-i;for(let j=0;j<=i;j++){const y=H*(j+.5)/rows,full=j<i?1:f,l=j%2?W*1.05:-W*.05,r=j%2?-W*.05:W*1.05;wipe(l,y,mix(l,r,full),y,H/rows*.62)}touched=true}
    function size(){
      const f=fit(c,ctx,GL?1.5:1.25);if(!f.w||!f.h)return false;if(f.w===W&&f.h===H&&mask)return true;
      W=f.w;H=f.h;R=f.r;mask=cv(W*mscale(),H*mscale());mx=mask.getContext('2d');mx.fillStyle='#fff';mx.fillRect(0,0,mask.width,mask.height);
      dc=cv(W*1.25,H*1.25);dx=dc.getContext('2d');wiped=new Set();touched=false;drops=[];drips=[];seed();if(hand>=1||still){hand=1;writing(1)}if(still){const m=Math.min(W*.42,H*.34);wipe(W/2,H*(W>H?.5:.47),W/2+1,H*(W>H?.5:.47),m)}
      return true;
    }
    function bead(x,y,r,sy=1){dx.drawImage(sprite,(x-r)*1.25,(y-r*sy)*1.25,r*2.5,r*2.5*sy)}
    function seed(){ /* perlitas quietas de condensación */
      const q=rand(5),n=Math.round(W*H/(cl?.scene==='calor'?2600:5200));beads=Array.from({length:Math.min(520,n)},()=>({x:q()*W,y:q()*H,r:.8+Math.pow(q(),3)*3.4}));
    }
    function simulate(dt){
      const rain=cl.rain,hot=cl.scene==='calor',max=rain?Math.min(110,W*H/7500):hot?34:10,rate=rain?26:hot?4:.8;
      acc+=dt*rate;while(acc>1){acc--;if(drops.length<max)drops.push({x:rnd()*W,y:rnd()*H*(rain?.95:.8),r:0,to:(rain?3:2.4)+Math.pow(rnd(),2.2)*(rain?10:6),v:0,s:1})}
      for(const d of drops){
        d.r=Math.min(d.to,d.r+dt*(d.r<2?30:3.2));
        if(d.v>0||(d.r>6.2&&rnd()<dt*.7)){d.v=Math.min(420,d.v+dt*(180+d.r*26)*(rnd()<.06?-1.4:1));if(d.v<0)d.v=0;const y0=d.y;d.y+=d.v*dt;d.x+=Math.sin(d.y*.06+d.to)*dt*9;d.s=1+Math.min(.7,d.v/330);
          if(d.v>8){const S=mask.width/W;mx.save();mx.scale(S,S);mx.globalCompositeOperation='destination-out';mx.globalAlpha=.75;mx.lineCap='round';mx.lineWidth=d.r*1.25;mx.beginPath();mx.moveTo(d.x,y0);mx.lineTo(d.x,d.y+.01);mx.stroke();mx.restore();
            d.trail=(d.trail||0)+d.y-y0;if(d.trail>16+rnd()*30){d.trail=0;d.to=Math.max(3.4,d.to-.32);d.r=Math.min(d.r,d.to);if(beads.length<760)beads.push({x:d.x+(rnd()-.5)*2,y:y0-d.r,r:.9+rnd()*1.7,t:7+rnd()*8})}
            for(const q of drops)if(q!==d&&!q.gone&&Math.abs(q.x-d.x)<d.r+q.r&&Math.abs(q.y-d.y)<d.r+q.r&&q.r<=d.r){q.gone=true;d.to=Math.min(13,d.to+q.r*.16)}}}
      }
      drops=drops.filter(d=>!d.gone&&d.y<H+30);
      for(const d of drips){d.y+=d.v*dt;d.v=Math.min(150,d.v+dt*50);const S=mask.width/W;mx.save();mx.scale(S,S);mx.globalCompositeOperation='destination-out';mx.globalAlpha=.8;mx.beginPath();mx.ellipse(d.x,d.y,d.r*.7,d.r*1.6,0,0,7);mx.fill();mx.restore()}
      drips=drips.filter(d=>d.y<d.end);
      beads=beads.filter(b=>b.t==null||(b.t-=dt)>0);
      /* el cristal se vuelve a empañar, muy despacio; lo escrito aguanta hasta que alguien lo borra */
      fogAcc+=dt;if(fogAcc>.35){fogAcc=0;mx.fillStyle=`rgba(255,255,255,${cl.scene==='frio'?.02:.012})`;mx.fillRect(0,0,mask.width,mask.height);if(!wrote()&&hand>=1)writing(1)}
    }
    function paintDrops(){dx.clearRect(0,0,dc.width,dc.height);for(const b of beads)bead(b.x,b.y,b.r);for(const d of drops)if(d.r>.5)bead(d.x,d.y,d.r,d.s*1.12);for(const d of drips)bead(d.x,d.y,d.r,1.35)}
    function render(){
      if(!photo)return;const s=Math.max(W/photo.width,H/photo.height),cov=[W/(photo.width*s),H/(photo.height*s)],fx=clamp(dish.focus?.[0]??.5,cov[0]/2,1-cov[0]/2),fy=clamp(dish.focus?.[1]??.5,cov[1]/2,1-cov[1]/2);
      if(GL){if(!photoOn){GL.put(0,photo);GL.put(1,soft);photoOn=true}GL.put(2,mask);GL.put(3,dc);GL.draw(W,H,{cov,foc:[fx,fy],t:T,steam:cl.scene==='calor'?0:cl.scene==='frio'?1:.55,warm:cl.scene==='templado'?1:cl.scene==='calor'?.5:0});return}
      /* sin WebGL */
      const sx=(fx-cov[0]/2)*photo.width,sy=(fy-cov[1]/2)*photo.height;ctx.drawImage(photo,sx,sy,cov[0]*photo.width,cov[1]*photo.height,0,0,W,H);
      const f=cv(mask.width,mask.height),x=f.getContext('2d');x.drawImage(soft,sx/photo.width*soft.width,sy/photo.height*soft.height,cov[0]*soft.width,cov[1]*soft.height,0,0,f.width,f.height);x.fillStyle='rgba(214,222,226,.52)';x.fillRect(0,0,f.width,f.height);x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);ctx.drawImage(f,0,0,W,H);
    }
    function frame(t,dt){
      if(!photo||!size())return photo?undefined:false;T=t;
      if(!still){
        if(hand<1){hand=Math.min(1,hand+dt/1.7);writing(hand)}
        if(sweep>0&&sweep<1){sweep=Math.min(1,sweep+dt/1.1);wipeAll(sweep);if(sweep===1)sweep=0}
        simulate(dt);
      }
      paintDrops();render();return still?false:undefined;
    }
    const clk=clock(section,frame);
    /* pan-y: arrastrar en horizontal limpia; en vertical, la página baja como siempre */
    let last=null;const at=e=>{const b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
    const rub=e=>{if(!mask)return;const [x,y]=at(e),rad=Math.max(24,Math.min(W,H)*(e.pointerType==='touch'?.075:.062));wipe(last?last[0]:x,last?last[1]:y,x,y,rad);last=[x,y];touched=true;if(still)frame(T,0);else clk.kick()};
    c.addEventListener('pointerdown',e=>{last=null;rub(e);if(e.pointerType!=='touch')c.setPointerCapture?.(e.pointerId)},{signal:ac.signal});
    c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'?true:e.buttons||last)rub(e)},{signal:ac.signal});
    for(const n of ['pointerup','pointercancel','pointerleave'])c.addEventListener(n,()=>{last=null},{signal:ac.signal});
    root.addEventListener('resize',()=>clk.kick(),{signal:ac.signal});
    async function show(next){
      const mine=++turn;cl=next;dish=o.dishes[cl.scene];text();
      const p=await img(dish.image);if(mine!==turn)return;photo=p;soft=p?blurred(p):null;photoOn=false;hand=0;W=H=0;section.dataset.ready='1';section.dataset.cleared='0.00';clk.kick();if(still)frame(0,0);
    }
    async function real(){
      const w=o.weather||{},now=new Date(),d=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const F=w.lat!=null&&root.RestaurantReservationsWeather?await root.RestaurantReservationsWeather.forecast({lat:w.lat,lon:w.lon,date:d,time:`${now.getHours()}:00`,provider:w.provider||'met-norway',endpoint:w.endpoint||undefined}):null;
      return D.climate(F,now,w.lat??40);
    }
    const ready=face('400 80px "Caveat Brush"','Hoy',()=>{if(!touched){W=0;clk.kick();if(still)frame(0,0)}}).then(async()=>show(o.climate||await real()));
    return {ready,state:()=>({...cl,cleared:cleared(),webgl:!!GL,drops:drops.length,written:hand}),
      async set(next){await show(next||await real())},wipe:(...a)=>{size();wipe(...a);touched=true},
      step(n=60,dt=1/60){size();for(let i=0;i<n;i++)frame(T+dt,dt)},pause(){clk.stop()},
      destroy(){turn++;ac.abort();clk.stop();GL?.free();section.replaceChildren()}};
  }

  root.Momentos={persiana,vaho,_kit:{clamp,mix,smooth,rand,hash,el,img,cv,calm,face,cover,fit,button,ctas,clock,buzz,pic,drawn,level,again,D}};
})(window);
