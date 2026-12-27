/* Momentos · lote 3 «Antojo» (27/12/2026): La Última Croqueta, Mordisco, Antojo y Se Oye Rico.
   Momentos.croqueta|mordisco|antojo|oye(sección, opciones) → {ready,state,destroy,…}. Necesita momentos-datos.js, momentos.js,
   momentos-antojo-datos.js y, para el cristal de Se Oye Rico, momentos-cena(-datos).js. Mismas reglas que los lotes 1 y 2:
   · Nombre, precio y alérgenos salen de la carta y son HTML: se leen y se pulsan sin fotos, sin WebGL y sin movimiento.
   · Nada secuestra el scroll. Nada suena sin que la persona lo toque, y siempre se puede apagar.
   · Nada se envía desde aquí: los botones llaman a opciones.action(tipo,datos) y la página decide.
   DORMIDO: ver docs/MOMENTOS-LOTE-3.md. */
(function(root){
  'use strict';
  const doc=root.document,M=root.Momentos,C=root.MomentosAntojoDatos,{clamp,mix,smooth,rand,el,img,calm,cover,fit,button,clock}=M._kit;
  const D=Math.PI/180,TAU=Math.PI*2;
  const buzz=ms=>{try{if(root.navigator.userActivation?.hasBeenActive)root.navigator.vibrate?.(ms)}catch{}};
  /* sample: la foto no es la del plato del local, y se dice */
  const legal=d=>el('p','mo-al',(d.sample?'Imagen orientativa. ':'')+(d.allergens?`Alérgenos: ${d.allergens}`:'Alérgenos: pregunta en sala.'));
  /* si la web no puede tomar el pedido (o.order===false), en vez de «pedir» va lo que sí puede hacer (o.cta) */
  const buy=(o,list)=>o.order===false?(o.cta||[]).slice(0,1).map(([t,k])=>button(t,'mo-b',()=>o.action?.(k))):list;
  const line=d=>el('p','mo-precio',[d.name,d.price].filter(Boolean).join(' · '));
  const pic=(src,cls)=>{const i=el('img',cls);i.src=src;i.alt='';i.draggable=false;i.decoding='async';return i};

  /* ── oído común ── un solo contexto de audio por página, creado al primer toque (los móviles no dejan antes) */
  const ear=(()=>{
    let ctx=null,an=null,bus=null,data=null,off=false;const raw=new Map(),dec=new Map(),watch=new Set();
    const Ctx=root.AudioContext||root.webkitAudioContext;
    const load=src=>{if(!raw.has(src))raw.set(src,root.fetch(src).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).catch(()=>{raw.delete(src);return null}));return raw.get(src)};
    const buffer=async src=>{if(!dec.has(src)){const b=await load(src);if(!b||!ctx)return null;dec.set(src,await new Promise(r=>{try{const p=ctx.decodeAudioData(b.slice(0),r,()=>r(null));p?.catch?.(()=>r(null))}catch{r(null)}}))}return dec.get(src)};
    function wake(){
      if(!Ctx)return false;
      if(!ctx){try{ctx=new Ctx()}catch{return false}an=ctx.createAnalyser();an.fftSize=1024;data=new Float32Array(an.fftSize);bus=ctx.createGain();bus.gain.value=off?0:1;const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;an.connect(lim);lim.connect(bus);bus.connect(ctx.destination)}
      if(ctx.state!=='running')ctx.resume?.().catch(()=>{});return true;
    }
    /* loop=[desde,largo] en segundos: el archivo trae la costura ya fundida, así que cualquier ventana de ese largo casa */
    async function play(src,{loop,gain=1,alive=()=>true}={}){
      if(!ctx)return null;const b=await buffer(src);if(!b||!alive())return null;const s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime;s.buffer=b;
      if(loop&&b.duration>=loop[0]+loop[1]){s.loop=true;s.loopStart=loop[0];s.loopEnd=loop[0]+loop[1]}
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+(loop?.09:.004));s.connect(g);g.connect(an);s.start(0,loop?.[0]||0);
      return {stop(){const n=ctx.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+.22);try{s.stop(n+.25)}catch{}}};
    }
    const wave=()=>{if(!an||ctx.state!=='running')return null;an.getFloatTimeDomainData(data);return data};
    return {load,wake,play,wave,ok:()=>!!Ctx,on:()=>!off,running:()=>ctx?.state==='running',
      mute(v){off=v;if(bus)bus.gain.setTargetAtTime(v?0:1,ctx.currentTime,.02);watch.forEach(f=>f())},
      toggle(){const b=button('','mo-son',()=>ear.mute(!off)),say=()=>{b.textContent=off?'Sonido apagado':'Sonido encendido';b.setAttribute('aria-pressed',String(!off))};say();watch.add(say);b._free=()=>watch.delete(say);return b}};
  })();

  /* migas que saltan y se quedan donde caen */
  function crumbs(max=90){
    const L=[],r=rand(77);
    return {L,burst(x,y,n,{speed=260,tone=['#d9942f','#b86d1c','#efc06c','#8d4c12'],up=.6,size=3,floor=null,span=null}={}){
      for(let i=0;i<n;i++){if(L.length>=max)L.shift();const a=r()*TAU,v=speed*(.25+r()*.9);L.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(floor!=null?speed*up:0),s:size*(.45+r()*1.1),a:r()*TAU,w:(r()-.5)*14,c:tone[Math.floor(r()*tone.length)],floor:floor!=null?floor+r()*26:null,span,e:3+Math.floor(r()*3),d:false})}
    },
    step(dt){let live=false;for(const m of L){if(m.d)continue;live=true;if(m.floor!=null){m.vy+=1500*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.a+=m.w*dt;if(m.y>m.floor+2400){m.d=true}else if(m.y>=m.floor&&!m.off&&m.span&&(m.x<m.span[0]||m.x>m.span[1])){m.off=true}else if(m.y>=m.floor&&!m.off){m.y=m.floor;m.vy*=-.24;m.vx*=.5;if(Math.abs(m.vy)<34)m.d=true}}else{const k=Math.exp(-6*dt);m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=k;m.vy*=k;m.a+=m.w*dt*k;if(Math.hypot(m.vx,m.vy)<5)m.d=true}}return live},
    draw(ctx){for(const m of L){const p=()=>{ctx.beginPath();for(let i=0;i<m.e;i++){const a=m.a+i/m.e*TAU,q=m.s*(i%2?.72:1);ctx.lineTo(m.x+Math.cos(a)*q,m.y+Math.sin(a)*q)}ctx.closePath();ctx.fill()};ctx.fillStyle='rgba(20,8,0,.42)';ctx.save();ctx.translate(m.s*.35,m.s*.5);p();ctx.restore();ctx.fillStyle=m.c;p()}}};
  }

  /* ══════════════════════════ 8 · LA ÚLTIMA CROQUETA ══════════════════════════
     Queda una. Se va a coger y se escapa. A la tercera ya no huye: llueven las demás y son dos raciones. */
  function croqueta(section,o={}){
    const ac=new AbortController(),still=calm(),say=o.say||['Queda una. Cógela.','Casi.','Es la última, y lo sabe.','Mejor pide dos raciones.'],d=o.dish;
    const stage=el('div','mo-stage mo-cro'),table=el('div','mo-cro-mesa'),plate=el('div','mo-cro-plato'),bed=el('div','mo-cro-capa'),cr=el('canvas'),cx=cr.getContext('2d'),shade=el('div','mo-cro-capa'),hit=button('','mo-cro-toca',e=>{if(!e.detail)attempt(null)});
    table.style.backgroundImage=`url("${o.media.table}")`;plate.append(pic(o.media.plate,'mo-cro-base'),cr,shade,bed,hit);hit.setAttribute('aria-label','Coger la última croqueta');cr.setAttribute('aria-hidden','true');
    const copy=el('div','mo-cro-t'),h=el('h2','mo-h',o.heading||'La última croqueta'),live=el('p','mo-text',say[0]),cta=el('div','mo-cta');live.setAttribute('role','status');copy.append(h,live,cta);
    stage.append(table,plate,copy);section.classList.add('mo-croqueta');section.replaceChildren(stage);
    let tries=0,R=0,rained=false,last=-1e9;const bits=crumbs(120),all=[];
    const make=(k,x,y,a)=>{const src=o.media.ones[k%o.media.ones.length],sh=pic(src,'mo-cro-s'),im=pic(src,'mo-cro-i');shade.append(sh);bed.append(im);const c={im,sh,x,y,a,tx:x,ty:y,ta:a,vx:0,vy:0,va:0,z:0,vz:0,on:true,wait:0};all.push(c);return c};
    const one=make(0,.02,.06,-14);
    const put=c=>{const w=c.im.offsetWidth||1,s=1+c.z*.42;c.im.style.transform=`translate(${c.x*R}px,${(c.y-c.z*.16)*R}px) translate(-50%,-50%) rotate(${c.a}deg) scale(${s})`;c.im.style.opacity=c.on?'1':'0';
      c.sh.style.transform=`translate(${(c.x+.035+c.z*.3)*R}px,${(c.y+.05+c.z*.34)*R}px) translate(-50%,-50%) rotate(${c.a}deg) scale(${1+c.z*.2})`;c.sh.style.opacity=c.on?String(clamp(.62-c.z*.42)):'0';return w};
    const say1=t=>{live.textContent=t};
    const near=(c,f)=>Math.hypot(c.x-f.x,c.y-f.y);
    function run(f,hop){
      const p=C.dodge(one,f||{x:one.x+.12,y:one.y+.1},tries),from=Math.atan2(p.y-one.y,p.x-one.x)/D;one.tx=p.x;one.ty=p.y;one.ta=clamp(((from+90)%180)-90,-52,52)*(tries%2?1:-1);
      if(still){Object.assign(one,{x:p.x,y:p.y,a:one.ta});put(one)}else{if(hop)one.vz=3.1;bits.burst(R+one.x*R,R+one.y*R,hop?14:8,{speed:R*.7,size:clamp(R*.016,2,5)})}k.kick();
    }
    function attempt(f){
      const t=root.performance.now();if(rained||t-last<(still?0:420))return;last=t;tries++;section.dataset.tries=String(tries);buzz(12);
      if(tries<3){run(f,tries===2);say1(say[tries]);return}rain();
    }
    function rain(){
      rained=true;section.dataset.croqueta='raciones';const n2=o.units?clamp(o.units*2,6,12):12,spots=C.pile(n2);let bi=0,bd=9;spots.forEach((s,i)=>{const q=near(one,s);if(q<bd){bd=q;bi=i}});
      const [mine]=spots.splice(bi,1);one.tx=mine.x;one.ty=mine.y;one.ta=mine.a;
      spots.forEach((s,i)=>{const c=make(s.k+i,s.x,s.y,s.a+(still?0:(i%2?70:-70)));c.ta=s.a;if(!still){c.on=false;c.z=2.6;c.vz=-1.2;c.wait=.12+i*.085}});
      if(still){Object.assign(one,{x:one.tx,y:one.ty,a:one.ta})}all.forEach(put);
      hit.hidden=true;h.textContent=say[3];say1(o.units===0?'Dos raciones, y nadie se queda sin la suya.':`Dos raciones: ${o.units?o.units*2:'doce'} croquetas.`);
      if(o.order===false)copy.append(line(d));cta.replaceChildren(...buy(o,[button(['Pedir dos raciones',C.price(d.price,2)].filter(Boolean).join(' · '),'mo-b',()=>o.action?.('add',{dish:d.id,qty:2})),button(['Solo una',C.price(d.price,1)].filter(Boolean).join(' · '),'mo-b mo-b2',()=>o.action?.('add',{dish:d.id,qty:1}))]),button('Otra vez','mo-b mo-b2',reset));
      copy.append(legal(d));if(doc.activeElement===hit||doc.activeElement===doc.body)cta.firstChild.focus({preventScroll:true});k.kick();
    }
    function reset(){all.splice(1).forEach(c=>{c.im.remove();c.sh.remove()});Object.assign(one,{tx:.02,ty:.06,ta:-14});if(still)Object.assign(one,{x:.02,y:.06,a:-14});bits.L.length=0;tries=0;rained=false;last=-1e9;section.dataset.croqueta='una';section.dataset.tries='0';hit.hidden=false;h.textContent=o.heading||'La última croqueta';say1(say[0]);cta.replaceChildren();copy.querySelectorAll('.mo-al,.mo-precio').forEach(n=>n.remove());put(one);hit.focus({preventScroll:true});k.kick()}
    const at=e=>{const b=plate.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*2-1,y:(e.clientY-b.top)/b.height*2-1}};
    /* con ratón basta acercarse; con el dedo hay que tocarla. Tocar el plato lejos de ella no cuenta */
    plate.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!rained&&root.performance.now()-last>900&&near(one,at(e))<.3)attempt(at(e))},{signal:ac.signal});
    plate.addEventListener('pointerdown',e=>{if(!rained&&near(one,at(e))<.52)attempt(at(e))},{signal:ac.signal});
    const size=()=>{R=plate.clientWidth/2;fit(cr,cx);all.forEach(put);k.kick()};
    function frame(t,dt){
      let live2=bits.step(dt);
      for(const c of all){
        if(c.wait>0){c.wait-=dt;live2=true;if(c.wait>0)continue;c.on=true}
        const ax=(c.tx-c.x)*95-c.vx*13,ay=(c.ty-c.y)*95-c.vy*13,aa=(c.ta-c.a)*80-c.va*12;c.vx+=ax*dt;c.vy+=ay*dt;c.va+=aa*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.va*dt;
        if(c.z>0||c.vz>0){c.vz-=(rained?13:11)*dt;c.z+=c.vz*dt;if(c.z<=0){c.z=0;if(c.vz<-1.6){bits.burst(R+c.x*R,R+c.y*R,rained?5:7,{speed:R*.5,size:clamp(R*.015,2,5)});c.vz*=-.27}else c.vz=0}}
        if(Math.abs(c.vx)+Math.abs(c.vy)>.004||Math.abs(c.va)>.3||c.z>0||c.vz)live2=true;put(c);
      }
      const {w,h:hh}=fit(cr,cx);cx.clearRect(0,0,w,hh);bits.draw(cx);return live2;
    }
    const k=clock(section,frame),ro=new ResizeObserver(size);ro.observe(plate);section.dataset.croqueta='una';section.dataset.tries='0';
    const ready=Promise.all([...o.media.ones,o.media.plate].map(img)).then(r=>{section.dataset.ready='1';size();return r.filter(Boolean).length});
    return {ready,state:()=>({tries,rained,count:all.filter(c=>c.on).length,x:one.x,y:one.y,z:one.z,rest:all.every(c=>c.on&&!c.z&&Math.abs(c.vx)+Math.abs(c.vy)<.01&&Math.hypot(c.tx-c.x,c.ty-c.y)<.01)}),attempt,reset,destroy(){ac.abort();k.stop();ro.disconnect();section.replaceChildren()}};
  }

  /* ══════════════════════════ 9 · MORDISCO ══════════════════════════
     Cada toque es un bocado de verdad: cruje, saltan migas y se ve lo de dentro. Al tercero queda la pregunta. */
  function mordisco(section,o={}){
    const ac=new AbortController(),still=calm(),d=o.dish,N=o.media.frames.length-1;let ims=[],n=0,mixk=1,jolt=0,cam=0,W=0,H=0,busy=0;
    const stage=el('div','mo-stage mo-mor'),c=el('canvas'),ctx=c.getContext('2d'),hit=button('','mo-mor-toca',e=>bite(e)),copy=el('div','mo-mor-t'),h=el('h2','mo-h',o.heading||'Dale un mordisco'),live=el('p','mo-text',o.hint||'Toca la hamburguesa.'),cta=el('div','mo-cta'),snd=o.sound&&ear.ok()?ear.toggle():null;
    c.setAttribute('aria-hidden','true');live.setAttribute('role','status');hit.setAttribute('aria-label',`Dar un mordisco a ${d.name}`);copy.append(h,live,cta);stage.append(c,hit,copy);if(snd)stage.append(snd);section.classList.add('mo-mordisco');section.replaceChildren(stage);
    const bits=crumbs(110),SAY=o.say||['','Uno.','Dos. Ya no hay vuelta atrás.'];
    /* dónde cae la foto en la pantalla; el fondo de la foto y el de la sección son el mismo negro */
    const box=()=>{const wide=W>H*1.05,s=wide?Math.min(H*.98,W*.62):Math.min(W*1.12,H*.5),ar=ims[0]?ims[0].width/ims[0].height:.8,hh=wide?s:s/ar,ww=hh*ar;return {x:wide?W*.66-ww/2:W/2-ww/2,y:wide?(H-hh)/2:H*.03,w:ww,h:hh}};
    function paint(){
      const f=fit(c,ctx);W=f.w;H=f.h;ctx.clearRect(0,0,W,H);if(!ims[0])return;const b=box(),z=1+cam*.05+jolt*.02,q=o.media.bites[Math.max(0,n-1)]||[.5,.5],px=b.x+b.w*q[0],py=b.y+b.h*q[1],sh=jolt*Math.sin(jolt*26)*b.w*.012;
      ctx.save();ctx.translate(px+sh,py);ctx.scale(z,z*(1-jolt*.012));ctx.rotate(-jolt*.012*(n%2?1:-1));ctx.translate(-px,-py);
      if(mixk<1&&n)ctx.drawImage(ims[n-1],b.x,b.y,b.w,b.h);ctx.globalAlpha=mixk;ctx.drawImage(ims[n],b.x,b.y,b.w,b.h);ctx.globalAlpha=1;
      /* los bordes de la foto se funden con la sección */
      const e=b.w*.17,edge=(x0,y0,x1,y1,r)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<=5;i++){const k=i/5;g.addColorStop(k,`rgba(13,8,5,${1-k*k*(3-2*k)})`)}ctx.fillStyle=g;ctx.fillRect(...r)},P=b.w*.04;
      edge(b.x+2,0,b.x+e,0,[b.x-P-2,b.y-P,e+P+2,b.h+2*P]);edge(b.x+b.w-2,0,b.x+b.w-e,0,[b.x+b.w-e,b.y-P,e+P+2,b.h+2*P]);edge(0,b.y+2,0,b.y+e*.8,[b.x-P,b.y-P-2,b.w+2*P,e*.8+P+2]);edge(0,b.y+b.h-2,0,b.y+b.h-e,[b.x-P,b.y+b.h-e,b.w+2*P,e+P+2]);ctx.restore();
      bits.draw(ctx);
    }
    function bite(){
      if(!ims[0]||n>=N||busy>0)return;ear.wake();n++;mixk=still?1:0;jolt=still?0:1;busy=still?0:.32;section.dataset.bites=String(n);buzz([14,24,18]);
      if(o.sound&&ear.on())ear.play(o.sound.src,{gain:o.sound.gain||1});
      const b=box(),q=o.media.bites[n-1];if(!still)bits.burst(b.x+b.w*q[0],b.y+b.h*q[1],34,{speed:b.w*.62,floor:b.y+b.h*o.media.floor,span:[b.x+b.w*.1,b.x+b.w*.9],size:clamp(b.w*.0075,2,5),tone:['#e8b46a','#c98634','#f3d9a4','#9a5a1f','#5d2f14']});
      if(n<N)live.textContent=SAY[n]||'';else end();if(still)paint();else k.kick();
    }
    function end(){
      hit.hidden=true;h.textContent=o.ask||'¿Te has quedado con hambre?';live.textContent='';live.append(line(d));
      cta.replaceChildren(...buy(o,[button('Pedir la mía','mo-b',()=>o.action?.('add',{dish:d.id,qty:1}))]),button('Otra entera','mo-b mo-b2',reset));copy.append(legal(d));if(doc.activeElement===hit||doc.activeElement===doc.body)cta.firstChild.focus({preventScroll:true});
    }
    function reset(){n=0;mixk=1;jolt=0;bits.L.length=0;section.dataset.bites='0';hit.hidden=false;h.textContent=o.heading||'Dale un mordisco';live.textContent=o.hint||'Toca la hamburguesa.';cta.replaceChildren();copy.querySelector('.mo-al')?.remove();hit.focus({preventScroll:true});if(still)paint();else k.kick()}
    function frame(t,dt){busy=Math.max(0,busy-dt);mixk=Math.min(1,mixk+dt/.07);jolt=Math.max(0,jolt-dt*3.4);cam+=(n-cam)*Math.min(1,dt*5);const l=bits.step(dt);paint();return l||jolt>0||mixk<1||busy>0||Math.abs(n-cam)>.01}
    const k=clock(section,frame),ro=new ResizeObserver(()=>{bits.L.length=0;paint()});ro.observe(stage);section.dataset.bites='0';
    /* la botonera cubre solo la hamburguesa: al lado se puede seguir bajando la página */
    const place=()=>{const b=box();Object.assign(hit.style,{left:`${b.x+b.w*.06}px`,top:`${b.y+b.h*.16}px`,width:`${b.w*.88}px`,height:`${b.h*.64}px`})};
    const ready=Promise.all(o.media.frames.map(img)).then(r=>{ims=r.every(Boolean)?r:[];section.dataset.ready='1';hit.disabled=!ims.length;if(!ims.length){end()}paint();place();return r.filter(Boolean).length});
    const ro2=new ResizeObserver(place);ro2.observe(stage);if(o.sound)ear.load(o.sound.src);
    return {ready,bite,reset,state:()=>({bites:n,crumbs:bits.L.length,box:box(),frames:ims.length,sound:ear.running()}),destroy(){ac.abort();k.stop();ro.disconnect();ro2.disconnect();snd?._free();section.replaceChildren()}};
  }

  /* ══════════════════════════ 10 · ANTOJO ══════════════════════════
     No hay categorías: hay texturas. Se toca una, la cámara se aleja y era un plato de la carta. */
  function antojo(section,o={}){
    const ac=new AbortController(),still=calm(),items=C.onMenu(o.items,o.menu),stage=el('div','mo-stage mo-ant'),c=el('canvas'),ctx=c.getContext('2d'),list=el('div','mo-ant-l'),card=el('div','mo-ant-f'),h=el('h2','mo-h mo-ant-h',o.heading||'¿Qué te apetece?');
    let W=0,H=0,open=-1,k0=0,goal=0,ims=[],hov=-1,w8=items.map(()=>1),tt=0;c.setAttribute('aria-hidden','true');card.hidden=true;section.classList.add('mo-antojo');
    if(!items.length){section.hidden=true;return {ready:Promise.resolve(0),state:()=>({items:0}),destroy(){}}}
    const btn=items.map((it,i)=>{const b=button('','mo-ant-b',()=>pick(i));b.append(el('span','',it.word));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hov=i;k.kick()}});b.addEventListener('pointerleave',()=>{hov=-1;k.kick()});b.addEventListener('focus',()=>{hov=i;k.kick()});b.addEventListener('blur',()=>{hov=-1;k.kick()});return b});
    list.append(...btn);stage.append(c,h,list,card);section.replaceChildren(stage);
    const tall=()=>H>W*1.05,rect=i=>{const T=w8.reduce((a,b)=>a+b,0),a=w8.slice(0,i).reduce((x,y)=>x+y,0)/T,b=w8[i]/T;return tall()?[0,a*H,W,b*H]:[a*W,0,b*W,H]};
    /* el plato, visto entero: en móvil arriba y sobresaliendo un poco; en ancho, a la derecha */
    const far=()=>tall()?{s:Math.max(W*1.3,H*.66),x:W/2,y:H*.36}:{s:H*1.22,x:Math.max(W*.66,W-H*.58),y:H/2};
    /* sitio de la foto para que su detalle llene la pantalla: el mismo punto de la misma foto */
    function cameraAt(it,k){const f=far(),[u,v,z]=it.focus,s0=Math.max(W,H)*1.02/z,s=C.zoom(s0,f.s,k),e=(s-s0)/(f.s-s0||1);return {s,x:mix(W/2+(.5-u)*s0,f.x,e),y:mix(H/2+(.5-v)*s0,f.y,e)}}
    function paint(){
      const f=fit(c,ctx);W=f.w;H=f.h;ctx.fillStyle='#0d0805';ctx.fillRect(0,0,W,H);if(!ims.length)return;
      const grow=open<0?0:smooth(0,.34,k0),cam=open<0?0:clamp((k0-.26)/.74);
      items.forEach((it,i)=>{if(i===open||(open>=0&&grow>=1))return;const [x,y,w,h2]=rect(i);panel(i,x,y,w,h2,1-grow*.6)});
      if(open>=0){
        const it=items[open],[x,y,w,h2]=rect(open),X=mix(x,0,grow),Y=mix(y,0,grow),WW=mix(w,W,grow),HH=mix(h2,H,grow);
        if(cam<=0)panel(open,X,Y,WW,HH,1,grow);else{
          const q=cameraAt(it,cam),dish=ims[open].dish,full=1-smooth(.02,.2,cam),mac=ims[open].macro,[u,v,z]=it.focus,m=1-smooth(.2,.66,cam),at=[q.x+(u-.5-z/2)*q.s,q.y+(v-.5-z/2)*q.s,z*q.s,z*q.s];
          if(dish)ctx.drawImage(dish,q.x-q.s/2,q.y-q.s/2,q.s,q.s);if(mac&&m>0){ctx.globalAlpha=m;ctx.drawImage(ims[open].soft,...at);if(full>0){ctx.globalAlpha=full;ctx.drawImage(mac,...at)}ctx.globalAlpha=1}
          const e=smooth(.55,1,cam);if(e>0){const g=(x0,y0,x1,y1,st)=>{const G=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach(([p,a])=>G.addColorStop(p,`rgba(13,8,5,${a*e})`));ctx.fillStyle=G;ctx.fillRect(0,0,W,H)};
            tall()?(g(0,H*.42,0,H*.74,[[0,0],[1,1]]),g(0,0,0,H*.14,[[0,.7],[1,0]])):(g(0,0,W*.62,0,[[0,1],[.45,.94],[1,0]]),g(W,0,W*.9,0,[[0,.8],[1,0]]))}
        }
      }
    }
    function panel(i,x,y,w,h2,a,full=0){
      const m=ims[i].macro;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h2);ctx.clip();if(m){const breathe=still?1.02:1.04+.03*Math.sin(tt*.35+i*1.7),s=Math.max(w,h2,mix(Math.max(w,h2),Math.max(W,H)*1.02/1.04,full))*mix(breathe,1.04,full);ctx.drawImage(m,x+w/2-s/2,y+h2/2-s/2,s,s)}
      const v=(1-full)*(hov===i?.12:.3);ctx.fillStyle=`rgba(13,8,5,${v+(1-a)})`;ctx.fillRect(x,y,w,h2);
      if(full<1){const g=tall()?ctx.createLinearGradient(x,0,x+w*.8,0):ctx.createLinearGradient(0,y+h2,0,y+h2*.45);g.addColorStop(0,`rgba(13,8,5,${.72*(1-full)})`);g.addColorStop(1,'rgba(13,8,5,0)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h2)}
      ctx.restore();if(full<1&&i){ctx.fillStyle='#0d0805';tall()?ctx.fillRect(x,y-1,w,2):ctx.fillRect(x-1,y,2,h2)}
    }
    const sync=()=>btn.forEach((b,i)=>{const [x,y,w,h2]=rect(i);Object.assign(b.style,{left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h2}px`})});
    function pick(i){
      if(open>=0||!ims.length)return;open=i;goal=1;k0=still?1:0;section.dataset.antojo=items[i].key;list.inert=true;list.classList.add('mo-ido');h.classList.add('mo-ido');const it=items[i];
      card.replaceChildren(el('p','mo-lead',it.word),el('h3','mo-h mo-h-s',it.name));if(it.price)card.append(el('p','mo-precio',it.price));card.append(legal(it));const a=el('div','mo-cta');a.append(...buy(o,[button('Lo quiero','mo-b',()=>o.action?.('add',{dish:it.dish,qty:1}))]),button('Otro antojo','mo-b mo-b2',back));card.append(a);
      if(still)show();k.kick();if(still)paint();
    }
    const show=()=>{if(!card.hidden)return;card.hidden=false;card.classList.add('mo-llega');card.querySelector('button').focus({preventScroll:true})};
    function back(){card.hidden=true;goal=0;if(still){k0=0;done()}k.kick()}
    function done(){const i=open;open=-1;section.dataset.antojo='';list.inert=false;list.classList.remove('mo-ido');h.classList.remove('mo-ido');btn[i]?.focus({preventScroll:true});paint()}
    function frame(t,dt){
      tt=t;let mv=false;w8=w8.map((v,i)=>{const g=hov===i&&!tall()&&open<0?1.5:1,n=still?g:v+(g-v)*Math.min(1,dt*7);if(Math.abs(n-g)>.002)mv=true;return n});sync();
      if(open>=0&&k0!==goal){mv=true;k0=goal?Math.min(1,k0+dt/2.1):Math.max(0,k0-dt/1.1);if(k0>.8&&goal)show();if(k0===0&&!goal)done()}
      paint();return still?mv:open<0||mv;
    }
    const k=clock(section,frame),ro=new ResizeObserver(()=>{paint();sync()});ro.observe(stage);section.dataset.antojo='';
    /* el detalle se funde por los bordes: al alejarse no se ve ningún recuadro */
    const soft=im=>{if(!im)return null;const N=900,x=el('canvas'),g=x.getContext('2d');x.width=x.height=N;g.drawImage(im,0,0,N,N);g.globalCompositeOperation='destination-in';for(const v of [0,1]){const G=v?g.createLinearGradient(0,0,0,N):g.createLinearGradient(0,0,N,0);for(let i=0;i<=8;i++){const k=i/8,a=k*k*(3-2*k);G.addColorStop(k*.24,`rgba(0,0,0,${a})`);G.addColorStop(1-k*.24,`rgba(0,0,0,${a})`)}g.fillStyle=G;g.fillRect(0,0,N,N)}return x};
    const ready=Promise.all(items.map(async it=>{const macro=await img(it.macro);return {macro,soft:soft(macro),dish:await img(it.src)}})).then(r=>{ims=r;section.dataset.ready='1';paint();sync();k.kick();return r.filter(x=>x.macro&&x.dish).length});
    return {ready,pick,back,state:()=>({items:items.length,open,k:k0,loaded:ims.filter(x=>x.macro&&x.dish).length,card:!card.hidden}),
      jump(){if(open>=0){k0=1;show();paint()}},destroy(){ac.abort();k.stop();ro.disconnect();section.replaceChildren()}};
  }

  /* ══════════════════════════ 11 · SE OYE RICO ══════════════════════════
     El plato está a oscuras. Se mantiene el dedo encima, suena, y la propia onda lo va dibujando. Al soltar, calla. */
  const GLASS=`uniform sampler2D uImg;uniform vec2 uRes,uPos,uTouch;uniform float uSide,uHold,uLevel,uT,uProg,uStart,uDone;
    void main(){vec2 p=(v*uRes-uPos)/uSide,d=p-uTouch;float r=length(d);
    float w=sin(r*74.-uT*17.)*exp(-r*4.2)*uLevel*uHold;vec2 q=p+(r>1e-4?d/r:vec2(0.))*w*.0085;
    vec2 e=smoothstep(vec2(0.),vec2(.07),q)*smoothstep(vec2(0.),vec2(.07),1.-q);float in1=e.x*e.y*(1.-smoothstep(.43,.58,length(q-.5)));
    vec3 c=texture2D(uImg,clamp(q,0.,1.)).rgb;float g=dot(c,vec3(.3,.59,.11));
    float a=mod(atan(p.y-.5,p.x-.5)-uStart,6.2831853)/6.2831853;float sec=(1.-smoothstep(uProg-.03,uProg+.004,a))*step(.001,uProg);
    float glow=uHold*exp(-r*r*(11.-5.*uLevel))*(.72+.4*uLevel);float l=max(max(uDone,sec*.92),glow);
    vec3 o=mix(vec3(g)*vec3(.17,.15,.14),c,clamp(l,0.,1.));o+=c*w*.35*uHold;gl_FragColor=vec4(mix(vec3(.051,.031,.02),o,in1),1.);}`;
  function oye(section,o={}){
    const ac=new AbortController(),still=calm(),items=C.onMenu(o.items,o.menu),stage=el('div','mo-stage mo-oye'),g=el('canvas'),c=el('canvas'),ctx=c.getContext('2d'),hit=el('button','mo-oye-toca'),copy=el('div','mo-oye-t'),h=el('h2','mo-h',o.heading||'Se oye rico'),live=el('p','mo-text'),cta=el('div','mo-cta'),tabs=el('div','mo-oye-tabs');
    if(!items.length){section.hidden=true;return {ready:Promise.resolve(0),state:()=>({items:0}),destroy(){}}}
    hit.type='button';for(const x of [g,c])x.setAttribute('aria-hidden','true');live.setAttribute('role','status');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Qué quieres oír');copy.append(h,live,cta);section.classList.add('mo-oyerico');
    const snd=ear.toggle();stage.append(g,c,hit,copy,tabs,snd);section.replaceChildren(stage);
    const GL=o.webgl===false||!M._kit.quad?null:M._kit.quad(g,GLASS,['uImg']);let tex=[],ims=[],at=0,mode='',hold=false,H1=0,lev=0,voice=null,tok=0,byKey=false,W=0,H=0,ft=0;const mem=items.map(()=>({p:0,start:-Math.PI/2,done:0}));const touch=[.5,.5];
    const line2=items.map(i=>C.outline(i.outline)),box=()=>{const tall=H>W*1.05,s=tall?Math.min(W,H*.46):Math.min(H*.98,W*.6);return tall?{s,x:W/2-s/2,y:Math.max(H*.05,Math.min(94,H*.12))}:{s,x:W*.67-s/2,y:(H-s)/2}};
    const it=()=>items[at],my=()=>mem[at];
    const chip=items.map((x,i)=>{const b=button(x.word,'mo-oye-c',()=>go(i));tabs.append(b);return b});
    function words(){
      const x=it(),m=my();section.dataset.oye=x.key;section.dataset.heard=m.p>=1?'1':'0';chip.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)));copy.querySelector('.mo-al')?.remove();cta.replaceChildren();
      hit.setAttribute('aria-label',mode?`Mantén pulsado para oír: ${x.name}`:'Tocar el plato para oírlo');
      if(!mode){live.textContent=items.length===1?'Un plato a oscuras. Se reconoce de oído.':`${items.length===2?'Dos':'Tres'} platos a oscuras. Se reconocen de oído.`;cta.append(button('Activar el sonido','mo-b',()=>start(true)),button('Seguir sin sonido','mo-b mo-b2',()=>start(false)));snd.hidden=true;return}
      snd.hidden=mode!=='oido';
      if(m.p>=1){h.textContent=x.name;live.textContent=x.caption;if(x.price)cta.before(Object.assign(el('p','mo-precio',x.price)));cta.append(...buy(o,[button('Lo quiero','mo-b',()=>o.action?.('add',{dish:x.dish,qty:1}))]));const nx=items.findIndex((_,i)=>mem[i].p<1);if(nx>=0)cta.append(button(`Ahora, ${items[nx].word.toLowerCase()}`,'mo-b mo-b2',()=>go(nx)));copy.append(legal(x))}
      else live.textContent=hold?x.caption:'Mantén el dedo en el plato.';
    }
    const clean=()=>copy.querySelectorAll('.mo-precio').forEach(n=>n.remove());
    function start(sound){mode=sound&&ear.wake()?'oido':'mudo';if(mode==='oido'&&!ear.on())ear.mute(false);clean();words();hit.focus({preventScroll:true});k.kick()}
    function go(i){release();at=i;h.textContent=my().p>=1?it().name:o.heading||'Se oye rico';clean();if(!mode){mode='';}words();if(still)frame(0,0);k.kick()}
    function press(u,v){
      if(!mode){return}if(hold)return;hold=true;touch[0]=u;touch[1]=v;const m=my(),x=it(),id=++tok;if(!m.p)m.start=Math.hypot(u-.5,v-.5)>.06?Math.atan2(v-.5,u-.5):-Math.PI/2;section.dataset.hold='1';buzz(10);
      if(m.p<1)live.textContent=x.caption;if(mode==='oido'){ear.wake();ear.play(x.sound.src,{loop:x.sound.loop,gain:x.sound.gain||1,alive:()=>hold&&id===tok}).then(s=>{if(!s)return;if(hold&&id===tok)voice=s;else s.stop()})}k.kick();
    }
    function release(){if(!hold)return;hold=false;byKey=false;tok++;section.dataset.hold='0';voice?.stop();voice=null;if(my().p<1)live.textContent='Mantén el dedo en el plato.';k.kick()}
    const uv=e=>{const r=stage.getBoundingClientRect(),b=box();return [(e.clientX-r.left-b.x)/b.s,(e.clientY-r.top-b.y)/b.s]};
    const S={signal:ac.signal};
    hit.addEventListener('pointerdown',e=>{if(e.button)return;const [u,v]=uv(e);press(u,v)},S);
    hit.addEventListener('pointermove',e=>{if(hold){const [u,v]=uv(e);touch[0]=clamp(u);touch[1]=clamp(v)}},S);
    for(const n of ['pointerup','pointercancel','pointerleave'])hit.addEventListener(n,release,S);root.addEventListener('blur',release,S);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)release()},S);
    hit.addEventListener('contextmenu',e=>e.preventDefault(),S);
    hit.addEventListener('click',()=>{if(!mode)start(true)},S);
    hit.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')){if(!mode)return;e.preventDefault();if(!e.repeat){byKey=true;press(.5,.5)}}},S);hit.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&mode){e.preventDefault();release()}},S);
    /* Safari no da el foco a un botón pulsado con el ratón o el dedo: perderlo solo suelta si se mantenía con el teclado */
    hit.addEventListener('blur',()=>{if(byKey)release()},S);
    function frame(t,dt){
      const f=fit(c,ctx);W=f.w;H=f.h;const b=box(),m=my(),x=it(),wv=hold&&mode==='oido'?ear.wave():null;let l=0;
      if(wv){let s=0;for(let i=0;i<wv.length;i+=4)s+=wv[i]*wv[i];l=clamp(Math.sqrt(s/(wv.length/4))*5.5)}
      /* sin sonido (o mientras carga) la onda se mueve con un pulso propio */
      if(hold&&!(l>.02))l=.34+.3*Math.abs(Math.sin(t*9.1)*Math.sin(t*3.7));
      lev+=(l*(hold?1:0)-lev)*Math.min(1,dt*(l>lev?26:7));H1+=((hold?1:0)-H1)*Math.min(1,dt*9);
      if(m.p<1){const was=m.p;m.p=C.heard(m.p,dt,hold);if(m.p>=1&&was<1){buzz([20,40,20]);clean();words()}}
      m.done+=((m.p>=1?1:0)-m.done)*Math.min(1,dt*3.2);if(still)m.done=m.p>=1?1:0;
      if(GL&&tex[at]){if(g.width!==c.width||g.height!==c.height){g.width=c.width;g.height=c.height}GL.draw({uImg:tex[at]},{uRes:[W,H],uPos:[b.x,b.y],uTouch:[touch[0],touch[1]],uSide:b.s,uHold:H1,uLevel:still?0:lev,uT:t%1000,uProg:m.p,uStart:m.start,uDone:m.done})}
      ctx.clearRect(0,0,W,H);if(!GL&&ims[at]){ctx.fillStyle='#0d0805';ctx.fillRect(0,0,W,H);ctx.globalAlpha=.16+.84*Math.max(m.done,m.p*.9,H1*.5);ctx.drawImage(ims[at],b.x,b.y,b.s,b.s);ctx.globalAlpha=1}
      if(m.p>0){
        const n=Math.max(2,Math.round(300*m.p)),cx=b.x+b.s/2,cy=b.y+b.s/2,path=()=>{ctx.beginPath();for(let i=0;i<=n;i++){const a=m.start+i/n*m.p*TAU,q=wv?(wv[(i*3)%wv.length]+wv[(i*3+2)%wv.length]+wv[(i*3+5)%wv.length]+wv[(i*3+9)%wv.length])*.95:Math.sin(i*.9+t*30)*Math.sin(i*.23+t*7)*lev,r=(line2[at](a)+(still?0:clamp(q,-1,1)*.045*H1))*b.s;ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}if(m.p>=1&&H1<.02)ctx.closePath()};
        ctx.lineJoin='round';const A=1-m.done*.5;path();ctx.strokeStyle=`rgba(255,206,122,${.2*A})`;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=`rgba(255,226,170,${A})`;ctx.lineWidth=2;ctx.stroke();
      }
      ft=t;return hold||H1>.004||lev>.004||(m.p>=1&&m.done<.995);
    }
    const k=clock(section,frame),place=()=>{frame(ft,0);const b=box(),x=it(),r=Math.max(...x.outline)*b.s;Object.assign(hit.style,{left:`${b.x+b.s/2-r}px`,top:`${b.y+b.s/2-r}px`,width:`${r*2}px`,height:`${r*2}px`})},ro=new ResizeObserver(place);ro.observe(stage);
    tabs.hidden=items.length<2;words();const ready=Promise.all(items.map(x=>img(x.src))).then(r=>{ims=r;if(GL)tex=r.map(i=>{if(!i)return null;const t=GL.texture();GL.put(t,i);return t});section.dataset.ready='1';place();k.kick();return r.filter(Boolean).length});
    const near=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){near.disconnect();if(!root.navigator.connection?.saveData)items.forEach(x=>ear.load(x.sound.src))}},{rootMargin:'600px'});near.observe(section);
    return {ready,start,press,release,go,state:()=>({mode,at,hold,p:my().p,done:my().done,level:lev,voice:!!voice,webgl:!!GL,running:ear.running(),loaded:ims.filter(Boolean).length,box:box()}),destroy(){ac.abort();release();k.stop();near.disconnect();ro.disconnect();snd._free();GL?.free();section.replaceChildren()}};
  }
  Object.assign(M,{croqueta,mordisco,antojo,oye});
})(window);
