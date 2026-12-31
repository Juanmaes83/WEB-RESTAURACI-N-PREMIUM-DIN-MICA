/* F6 · El tocadiscos de las noches (lote F, 28/12/2026, dormido con TOCADISCOS_TEST). Cada recuerdo de Class 23 es un disco con su portada.
   RestaurantTocadiscos.render(recuerdos,{open}) → {node,state,pick,play,stop,destroy} · recuerdo: {id,title,meta,text,src,kind,poster,more,sample,sound}
     sound: null (en silencio) · {track:'terraza'} música de la casa · {video:url} el sonido del vídeo de esa noche
   · Empieza en silencio, con el disco asomando de su álbum. Al tocar un álbum, el disco sale y se posa en el plato; tocar el álbum grande otra vez lo guarda.
   · Suena de dos formas: con «Poner el disco» o llevando el brazo con el ratón o el dedo. Donde cae la aguja, empieza. Levantarla lo calla. Siempre se puede parar.
   · Un solo reproductor: al cambiar de disco, abrir la historia, salir de la vista o esconder la pestaña, se para y se LIBERA (contexto cerrado, vídeo sin fuente).
   · Sin sonido se ve todo igual. El sonido no se sube a ningún sitio. Ver docs/EL-TOCADISCOS.md */
(function(root){
  'use strict';
  if(root.RestaurantTocadiscos)return;
  const doc=root.document,I=root.RestaurantIdiomas,D='assets/biblioteca/tocadiscos/',MUS='assets/biblioteca/musica-casa/';
  /* de tools/tocadiscos-capas.py (medidas.json), en % del plato */
  const G=/*medidas*/{"plato":{"x":43.438,"y":50.0,"vinilo":47.292,"galleta":15.625},"brazo":{"x":44.063,"y":4.091,"w":50.0,"h":90.909,"ejex":62.5,"ejey":25.0,"paso":4,"n":13,"inicio":24.83,"fin":44.64},"aspecto":[6.4,4.4]}/*fin*/;
  /* obra propia de la plataforma; la vuelta exacta de cada una, la de su PROVENANCE.json */
  const TRACKS=Object.freeze({sobremesa:{name:'Sobremesa',src:MUS+'sobremesa.mp3',loop:[.1,36.1]},terraza:{name:'Terraza',src:MUS+'terraza.mp3',loop:[.1,31.0677]},barra:{name:'Barra llena',src:MUS+'barra-llena.mp3',loop:[.1,35.6556]}});
  I.add({'El tocadiscos de las noches':'Nights on vinyl','Poner el disco':'Play the record','Parar':'Stop','Abrir la noche':'Open the night','Noches':'Nights','En silencio. Toca el álbum y el disco sale, o pulsa «Poner el disco».':'Silent. Tap the album to take the record out, or press “Play the record”.','En silencio. Lleva el brazo hasta el disco, o pulsa «Poner el disco».':'Silent. Move the arm onto the record, or press “Play the record”.','Sacando el disco…':'Taking the record out…','Con el brazo en la mano. Suéltalo sobre el disco.':'Holding the arm. Let go over the record.','Sacar el disco':'Take out the record','Guardar el disco':'Put the record away','Esta noche no tiene sonido. Su historia sigue aquí.':'This night has no sound. Its story is still here.','Bajando la aguja…':'Lowering the needle…','Suena «{x}», música de la casa.':'Playing “{x}”, house music.','Suena el vídeo de esa noche.':'Playing the video from that night.','No se ha podido poner el disco. Prueba otra vez.':'The record could not be played. Try again.','Sobremesa':'After dinner','Terraza':'Terrace','Barra llena':'Full bar','Imagen orientativa':'Illustrative image','Recuerdo':'Memory','{n} fotos':'{n} photos'});
  const h=(t,a={},...k)=>{const n=doc.createElement(t);for(const x in a)if(a[x]!=null&&a[x]!==false)x==='class'?n.className=a[x]:n.setAttribute(x,a[x]===true?'':a[x]);n.append(...k.filter(x=>x!=null&&x!==false));return n},clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* el título de la galleta va impreso en curva, como en un disco */
  let rings=0;
  function ring(){const N='http://www.w3.org/2000/svg',mk=(t,a)=>{const n=doc.createElementNS(N,t);for(const k in a)n.setAttribute(k,a[k]);return n},id='td-arco-'+(++rings),s=mk('svg',{viewBox:'0 0 100 100'}),tx=mk('text',{'text-anchor':'middle'}),tp=mk('textPath',{href:'#'+id,startOffset:'50%'});s.append(mk('path',{id,d:'M50 90a40 40 0 1 1 .01 0',fill:'none'}),tx);tx.append(tp);s.write=x=>{const c=[...x];tp.textContent=c.length>42?c.slice(0,41).join('').trim()+'…':x};return s}
  const DESVIO=Math.atan2(.09,2.3)*180/Math.PI;/* lo que la aguja se aparta de la línea del brazo (tools/tocadiscos.blender.py) */
  let live=0;/* reproductores abiertos en la página: nunca más de uno */
  /* ── el sonido. open() se llama dentro del toque (los móviles no dejan de otra forma); start() cuando baja la aguja; close() lo suelta todo ── */
  function player(sound,video,parte=0){
    let ctx=null,src=null,gain=null,dead=false,ready;live++;
    if(sound.track){const T=TRACKS[sound.track],AC=root.AudioContext||root.webkitAudioContext;ready=(async()=>{if(!T||!AC)throw new Error('sonido');ctx=new AC();const wake=ctx.resume?.();const r=await root.fetch(T.src);if(!r.ok)throw new Error('sonido');const bytes=await r.arrayBuffer();if(dead)return;const buf=await new Promise((ok,no)=>{const p=ctx.decodeAudioData(bytes,ok,no);p?.catch?.(no)});if(dead)return;await wake;
        src=ctx.createBufferSource();gain=ctx.createGain();src.buffer=buf;src.loop=true;if(T.loop[1]<=buf.duration){src.loopStart=T.loop[0];src.loopEnd=T.loop[1]}src.connect(gain).connect(ctx.destination)})()}
    else{video.muted=true;video.loop=true;video.playsInline=true;video.src=sound.video;/* arranca mudo dentro del toque; el sonido entra al bajar la aguja */ready=Promise.resolve(video.play()).then(()=>{if(!dead){video.pause();video.currentTime=0}})}
    return {ready,
      async start(){if(dead)return;if(ctx){const t=ctx.currentTime,n=Math.round(ctx.sampleRate*.9),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);/* la aguja al caer: un golpe sordo y unas motas de polvo */for(let i=0;i<n;i++){const x=i/ctx.sampleRate;d[i]=Math.sin(x*340)*Math.exp(-x*38)*.35+(Math.random()<.0009?(Math.random()-.5)*.5:0)*Math.exp(-x*2)}const c=ctx.createBufferSource();c.buffer=b;c.connect(ctx.destination);c.start();gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.75,t+.7);{const a=src.loop&&src.loopEnd?src.loopStart:0,b=src.loopEnd||src.buffer.duration;src.start(0,a+parte*180%(b-a))}}else{video.muted=false;video.volume=.85;if(parte&&Number.isFinite(video.duration))video.currentTime=parte*180%video.duration;await video.play()}},
      close(){if(dead)return;dead=true;live--;try{src?.stop()}catch{}src?.disconnect();gain?.disconnect();ctx?.close?.().catch?.(()=>{});if(!ctx&&video){video.pause();video.muted=true;video.removeAttribute('src');video.load()}ctx=src=gain=null}};
  }
  function render(items,{open}={}){
    const t=I.t,calm=root.matchMedia('(prefers-reduced-motion: reduce)'),P=G.plato,Z=G.brazo,pic=it=>it.kind==='video'?it.poster:it.src,name=it=>it.title||it.meta||t('Recuerdo'),none=it=>h('span',{class:'td-nota'},it.text||name(it));
    const spinImg=h('img',{alt:''}),spinText=ring(),label=h('div',{class:'td-galleta'},spinImg,spinText),disc=h('div',{class:'td-disco'},label,h('div',{class:'td-luz'}),h('img',{class:'td-vinilo',src:D+'vinilo.webp',alt:''})),arm=h('div',{class:'td-brazo'}),asa=h('div',{class:'td-asa'}),deck=h('div',{class:'td-plato','aria-hidden':'true'},h('img',{class:'td-base',src:D+'base.webp',alt:''}),disc,arm,asa);
    for(const [k,v] of Object.entries({px:P.x,py:P.y,pv:P.vinilo,pg:P.galleta,bx:Z.x,by:Z.y,bw:Z.w,bh:Z.h,ex:Z.ejex,ey:Z.ejey}))deck.style.setProperty('--'+k,v+'%');deck.style.setProperty('--bn',Z.n);
    const cover=h('button',{type:'button',class:'td-funda'}),peek=h('div',{class:'td-asoma','aria-hidden':'true'}),album=h('div',{class:'td-album'},peek,cover),say=h('div',{class:'td-dice'}),now=h('p',{class:'td-suena',role:'status'}),play=h('button',{type:'button',class:'td-b lleno','data-td':'poner'}),go=h('button',{type:'button',class:'td-b','data-td':'abrir'}),box=h('ul',{class:'td-caja'}),node=h('section',{class:'td','data-td-pieza':''},h('div',{class:'td-arriba'},deck,h('div',{class:'td-lado'},h('div',{class:'td-noche'},album,h('div',{},say)),now,h('div',{class:'td-fila'},play,go))),box);
    let at=0,A=null,state='quieto',ang=0,to=0,raf=0,last=0,slow=0,dead=false,vid=null,began=0,tick=0,fail=false,seen=true,starts=0,frees=0,where='funda',placed=null,hold=null,flights=new Set();
    disc.classList.add('fuera');
    /* ── el disco sale de su álbum ── copia: el mismo disco del plato, a cualquier tamaño ── */
    const copia=it=>{const p=pic(it),r=ring();r.write(name(it));return h('div',{class:'td-copia'},h('div',{class:'td-copia-g'},p?Object.assign(h('img',{alt:'',src:p}),{onerror(){this.remove()}}):false,r),h('div',{class:'td-copia-l'}),h('img',{class:'td-copia-v',src:D+'vinilo.webp',alt:''}))};
    const LADO=.94,sube=()=>deck.getBoundingClientRect().bottom<=album.getBoundingClientRect().top+4;
    /* vuelo de un álbum al plato (o de vuelta). Mientras sale se recorta por el canto del álbum: parece que está dentro */
    function vuela(it,from,{back=false,asoma=0}={}){
      const a=from.getBoundingClientRect(),d=deck.getBoundingClientRect(),o=node.getBoundingClientRect(),S=d.width*P.vinilo/100,cx=d.left+d.width*P.x/100-o.left,cy=d.top+d.height*P.y/100-o.top,fuera=a.right<o.left+8||a.left>o.right-8;
      if(calm.matches||!node.animate||!d.width||!a.width||fuera||doc.hidden)return Promise.resolve(true);
      const up=from!==cover||sube(),k=a.width*LADO/S,x=a.left+a.width/2-o.left-cx,y=a.top+a.height/2-o.top-cy,ds=a.width*LADO,hueco=(a.width-ds)/2,at0=v=>{const m=hueco+v*ds;return `perspective(1500px) translate(${(x-(up?0:m)).toFixed(1)}px,${(y-(up?m:0)).toFixed(1)}px) rotate3d(1,.6,0,0deg) scale(${k.toFixed(4)})`},corte=v=>up?`inset(0 0 ${((1-v)*100).toFixed(2)}% 0)`:`inset(0 ${((1-v)*100).toFixed(2)}% 0 0)`,libre='inset(-60% -60% -60% -60%)';
      const c=copia(it),sombra=h('i'),n=h('div',{class:'td-vuelo','aria-hidden':'true',style:`width:${S}px;height:${S}px;left:${cx-S/2}px;top:${cy-S/2}px`},sombra,c);node.append(n);
      const m=hueco+ds,mx=(x-(up?0:m))*.44,my=(y-(up?m:0))*.44-S*.10,mk=(k+1)/2*1.12,dur=back?900:1250,opt={duration:dur,fill:'both',direction:back?'reverse':'normal'};
      const A1=n.animate([{transform:at0(asoma),clipPath:corte(asoma),easing:'cubic-bezier(.35,0,.7,.8)'},{transform:at0(1),clipPath:corte(1),offset:.32,easing:'cubic-bezier(.3,.3,.6,1)'},{transform:`perspective(1500px) translate(${mx.toFixed(1)}px,${my.toFixed(1)}px) rotate3d(1,.6,0,30deg) scale(${mk.toFixed(4)})`,clipPath:libre,offset:.68,easing:'cubic-bezier(.35,0,.25,1)'},{transform:'perspective(1500px) translate(0px,0px) rotate3d(1,.6,0,0deg) scale(1)',clipPath:libre}],opt),
        A2=sombra.animate([{opacity:0,transform:'translate(0,0) scale(1)'},{opacity:.2,transform:'translate(2%,3%) scale(1)',offset:.32},{opacity:.62,transform:'translate(12%,17%) scale(1.06)',offset:.68},{opacity:0,transform:'translate(0,0) scale(1)'}],opt);
      return new Promise(ok=>{const f={end:v=>{if(!flights.delete(f))return;A1.cancel();A2.cancel();n.remove();ok(v)}};flights.add(f);A1.onfinish=()=>f.end(true)})
    }
    const corta=()=>{for(const f of [...flights])f.end(false)};
    /* funda → plato. Devuelve una promesa: verdadera si el disco ha quedado puesto */
    function place(from=cover){
      if(where!=='funda')return placed??Promise.resolve(true);
      {const r=deck.getBoundingClientRect();/* en el móvil la cubeta queda abajo: que se vea dónde se posa */if(r.top<0||r.bottom>root.innerHeight)deck.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}
      where='vuela';const asoma=from===cover?.2:0,p=placed=vuela(items[at],from,{asoma}).then(v=>{if(!v||placed!==p||dead)return false;where='plato';disc.style.transition='none';disc.classList.remove('fuera');words();return true});words();return p;
    }
    /* plato → álbum. La próxima vez vuelve a salir de él */
    function away(to=cover){
      if(where==='funda')return;const it=items[at],puesto=where==='plato';stop();placed=null;corta();where='funda';disc.style.transition='none';disc.classList.add('fuera');
      if(puesto&&to){album.classList.toggle('vacio',to===cover);vuela(it,to,{back:true,asoma:to===cover?.2:0}).then(()=>{album.classList.remove('vacio')})}words();
    }
    /* ── la galleta gira a 33⅓: 1,8 s por vuelta, con su arranque y su frenada ── */
    const turn=label.animate?.([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:1800,iterations:Infinity});let speed=0,want=0;turn?.pause();
    /* ── el brazo: el fotograma más cercano y, entre uno y otro, unos grados de giro sobre su eje ── */
    function setArm(a){ang=a;const k=clamp(Math.round(a/Z.paso),0,Z.n-1);arm.style.backgroundPosition=`${Z.n>1?k/(Z.n-1)*100:0}% 0`;arm.style.transform=`rotate(${(a-k*Z.paso).toFixed(3)}deg)`;asa.style.transform=`rotate(${(a+DESVIO).toFixed(3)}deg)`}
    function step(ms){
      raf=0;if(dead)return;const gap=(ms-(last||ms-16))/1000;last=ms;slow=gap>.2?slow+1:0;const jump=calm.matches||slow>2;
      if(jump){ang=to;speed=want}else for(let left=Math.min(gap,.5);left>0;left-=.02){const dt=Math.min(left,.02),d=to-ang,v=clamp(d*3.4,-26,26);ang=Math.abs(d)<.05?to:ang+v*dt;speed+=clamp(want-speed,-dt/.9,dt/.7)}
      setArm(ang);if(turn&&!calm.matches){if(speed>.01){turn.playbackRate=speed;if(turn.playState!=='running')turn.play()}else turn.pause()}
      if(state==='bajando'&&where==='plato'&&to>=Z.inicio&&ang===to)land();if(ang!==to||Math.abs(speed-want)>.001)wake();else{speed=want;last=slow=0;node.dataset.quieto='1'}
    }
    const wake=()=>{if(!raf&&!dead){raf=root.requestAnimationFrame(step);node.dataset.quieto='0'}};
    const moveTo=(a,s)=>{to=a;want=s;last=0;wake()};
    /* poner: se abre el sonido dentro del toque, baja el brazo y, cuando ha llegado y está listo, suena */
    let landed=null;
    function start(en){
      const it=items[at];if(!it?.sound||state!=='quieto')return;const dejado=Number.isFinite(en),desde=dejado?clamp(en,Z.inicio,Z.fin):Z.inicio,parte=(desde-Z.inicio)/(Z.fin-Z.inicio);fail=false;state='bajando';starts++;const me=A=player(it.sound,vid,parte);const down=new Promise(ok=>{landed=ok});if(!dejado)moveTo(ang,1);
      place().then(ok=>{if(A===me&&ok){moveTo(desde,1);words()}});words();
      Promise.all([me.ready,down]).then(()=>{if(A!==me)return;return me.start()}).then(()=>{if(A!==me)return;state='sonando';began=root.performance.now()-parte*18e4;words();tick=root.setInterval(()=>{/* el surco avanza hacia dentro: tres minutos y vuelve a empezar */to=Z.inicio+(Z.fin-Z.inicio)*(((root.performance.now()-began)/18e4)%1);last=0;wake()},1000)}).catch(()=>{if(A!==me)return;fail=true;stop()});
    }
    const land=()=>{landed?.();landed=null};
    function stop(){root.clearInterval(tick);hold=null;node.classList.remove('en-mano');if(A){const x=A;A=null;x.close();frees++}state='quieto';landed=null;moveTo(0,0);words()}
    function dress(){
      const it=items[at],p=pic(it);cover.replaceChildren();vid=null;
      if(p)cover.append(Object.assign(h('img',{alt:'',decoding:'async',src:p}),{onerror(){this.replaceWith(none(it))}}));else cover.append(none(it));
      if(it.sound?.video){vid=h('video',{playsinline:true,preload:'none','aria-hidden':'true',tabindex:'-1',style:'opacity:0'});cover.append(vid)}
      if(it.sample)cover.append(h('span',{class:'td-ejemplo'}));if(p){spinImg.hidden=false;spinImg.src=p}else spinImg.hidden=true;peek.replaceChildren(copia(it));
    }
    function pick(i,{focus=false}={}){
      i=clamp(i,0,items.length-1);const same=i===at&&node.dataset.id!=null,caja=k=>box.children[k]?.querySelector('i');
      if(!same){fail=false;if(where==='funda')corta();away(caja(at));at=i;node.dataset.id=items[i].id;dress()}else if(where!=='funda')return words();
      const b=box.children[at]?.firstChild;if(b){const l=box.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.left<l.left||r.right>l.right)box.scrollBy({left:r.left-l.left-(l.width-r.width)/2,behavior:'auto'});if(focus)b.focus({preventScroll:true})}words();place(same&&!focus?cover:caja(at)??cover);
    }
    function words(){
      const it=items[at];if(!it)return;[...box.children].forEach((li,i)=>{const b=li.firstChild;b.tabIndex=i===at?0:-1;b.setAttribute('aria-current',String(i===at))});
      say.replaceChildren(h('b',{},name(it)),h('span',{},[it.title?it.meta:'',it.more>1?t('{n} fotos',{n:it.more}):''].filter(Boolean).join(' · ')));spinText.write(name(it));cover.setAttribute('aria-label',`${t(where==='funda'?'Sacar el disco':'Guardar el disco')}: ${name(it)}`);cover.setAttribute('aria-pressed',String(where!=='funda'));node.dataset.disco=where;go.textContent=t('Abrir la noche');
      const on=state!=='quieto';play.hidden=!it.sound;play.textContent=t(on?'Parar':'Poner el disco');play.setAttribute('aria-pressed',String(on));play.classList.toggle('lleno',!on);
      const line=hold?.lleva&&it.sound?t('Con el brazo en la mano. Suéltalo sobre el disco.'):fail?t('No se ha podido poner el disco. Prueba otra vez.'):!it.sound?t('Esta noche no tiene sonido. Su historia sigue aquí.'):state==='bajando'?t(where==='plato'?'Bajando la aguja…':'Sacando el disco…'):state==='sonando'?(it.sound.track?t('Suena «{x}», música de la casa.',{x:t(TRACKS[it.sound.track].name)}):t('Suena el vídeo de esa noche.')):t(where==='funda'?'En silencio. Toca el álbum y el disco sale, o pulsa «Poner el disco».':'En silencio. Lleva el brazo hasta el disco, o pulsa «Poner el disco».');if(now.textContent!==line)now.textContent=line;
      if(vid)vid.style.opacity=state==='sonando'?1:0;const e=cover.querySelector('.td-ejemplo');if(e)e.textContent=t('Imagen orientativa');node.dataset.estado=state;node.toggleAttribute('data-mudo',!it.sound);
    }
    const tell=b=>{stop();open?.(items[at],b)};
    play.addEventListener('click',()=>state==='quieto'?start():stop());go.addEventListener('click',()=>tell(go));cover.addEventListener('click',()=>where==='funda'?place():away());
    /* ── el brazo, con el ratón o el dedo ── se agarra por cualquier punto, gira sobre su eje y, al soltarlo sobre el disco, baja ahí la aguja */
    const angulo=e=>{const d=deck.getBoundingClientRect(),px=d.left+d.width*(Z.x+Z.w*Z.ejex/100)/100,py=d.top+d.height*(Z.y+Z.h*Z.ejey/100)/100;return Math.atan2(px-e.clientX,e.clientY-py)*180/Math.PI};
    asa.addEventListener('pointerdown',e=>{if(e.button||hold)return;e.preventDefault();hold={id:e.pointerId,x:e.clientX,y:e.clientY,g:angulo(e),a:ang,lleva:false};asa.setPointerCapture?.(e.pointerId)});
    asa.addEventListener('pointermove',e=>{const q=hold;if(!q||q.id!==e.pointerId)return;if(!q.lleva){if(Math.hypot(e.clientX-q.x,e.clientY-q.y)<6)return;/* al levantar la aguja, se calla */stop();hold=q;q.lleva=true;node.dataset.usado='1';node.classList.add('en-mano');if(items[at]?.sound)place();words()}ang=clamp(q.a+angulo(e)-q.g,0,Z.fin+3);moveTo(ang,items[at]?.sound&&ang>6?1:0)});
    const suelta=(e,ok)=>{const q=hold;if(!q||q.id!==e.pointerId)return;hold=null;node.classList.remove('en-mano');if(!q.lleva){if(ok&&items[at]?.sound){node.dataset.usado='1';state==='quieto'?start():stop()}return}if(ok&&items[at]?.sound&&ang>=Z.inicio-3.5)start(ang);else{moveTo(0,0);words()}};
    asa.addEventListener('pointerup',e=>suelta(e,true));asa.addEventListener('pointercancel',e=>suelta(e,false));
    items.forEach((it,i)=>{const p=pic(it),b=h('button',{type:'button','data-td-item':it.id},h('i',{},p?Object.assign(h('img',{alt:'',loading:i<9?'eager':'lazy',decoding:'async',src:p}),{onerror(){this.replaceWith(none(it))}}):none(it)),h('span',{},name(it)));b.addEventListener('click',()=>pick(i));box.append(h('li',{},b))});
    box.addEventListener('keydown',e=>{const i={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:items.length-1}[e.key];if(i==null||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();pick(i,{focus:true})});
    const text=()=>{node.setAttribute('aria-label',t('El tocadiscos de las noches'));box.setAttribute('aria-label',t('Noches'));words()},off=I.onChange(text),hide=()=>{if(doc.hidden&&A)stop()},io=new root.IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;if(!seen&&A)stop()});io.observe(deck);doc.addEventListener('visibilitychange',hide);root.addEventListener('pagehide',hide);
    for(const [k,v] of Object.entries({ax:Z.x+Z.w*Z.ejex/100,ay:Z.y+Z.h*Z.ejey/100}))deck.style.setProperty('--'+k,v+'%');setArm(0);node.dataset.quieto='1';node.dataset.id=items[0]?.id??'';if(items.length){dress();text()}box.hidden=items.length<2;
    return {node,pick,play:()=>start(),stop,place:()=>place(),away:()=>away(),state:()=>({disco:where,vuelos:flights.size,mano:!!hold?.lleva,at,id:items[at]?.id,state,arm:ang,to,speed,live,starts,frees,count:items.length}),destroy(){stop();dead=true;corta();root.cancelAnimationFrame(raf);turn?.cancel();off();io.disconnect();doc.removeEventListener('visibilitychange',hide);root.removeEventListener('pagehide',hide);node.remove()}};
  }
  root.RestaurantTocadiscos=Object.freeze({render,TRACKS,piezas:{G,D,ring}});
})(window);
