/* F6 · El tocadiscos de las noches (lote F, 28/12/2026, dormido con TOCADISCOS_TEST). Cada recuerdo de Class 23 es un disco con su portada.
   RestaurantTocadiscos.render(recuerdos,{open}) → {node,state,pick,play,stop,destroy} · recuerdo: {id,title,meta,text,src,kind,poster,more,sample,sound}
     sound: null (en silencio) · {track:'terraza'} música de la casa · {video:url} el sonido del vídeo de esa noche
   · Empieza en silencio. Solo suena cuando alguien pulsa «Poner el disco», y siempre se puede parar.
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
  I.add({'El tocadiscos de las noches':'Nights on vinyl','Poner el disco':'Play the record','Parar':'Stop','Abrir la noche':'Open the night','Noches':'Nights','En silencio. Pulsa «Poner el disco» para oírlo.':'Silent. Press “Play the record” to hear it.','Esta noche no tiene sonido. Su historia sigue aquí.':'This night has no sound. Its story is still here.','Bajando la aguja…':'Lowering the needle…','Suena «{x}», música de la casa.':'Playing “{x}”, house music.','Suena el vídeo de esa noche.':'Playing the video from that night.','No se ha podido poner el disco. Prueba otra vez.':'The record could not be played. Try again.','Sobremesa':'After dinner','Terraza':'Terrace','Barra llena':'Full bar','Imagen orientativa':'Illustrative image','Recuerdo':'Memory','{n} fotos':'{n} photos'});
  const h=(t,a={},...k)=>{const n=doc.createElement(t);for(const x in a)if(a[x]!=null&&a[x]!==false)x==='class'?n.className=a[x]:n.setAttribute(x,a[x]===true?'':a[x]);n.append(...k.filter(x=>x!=null&&x!==false));return n},clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* el título de la galleta va impreso en curva, como en un disco */
  let rings=0;
  function ring(){const N='http://www.w3.org/2000/svg',mk=(t,a)=>{const n=doc.createElementNS(N,t);for(const k in a)n.setAttribute(k,a[k]);return n},id='td-arco-'+(++rings),s=mk('svg',{viewBox:'0 0 100 100'}),tx=mk('text',{'text-anchor':'middle'}),tp=mk('textPath',{href:'#'+id,startOffset:'50%'});s.append(mk('path',{id,d:'M50 90a40 40 0 1 1 .01 0',fill:'none'}),tx);tx.append(tp);s.write=x=>{const c=[...x];tp.textContent=c.length>42?c.slice(0,41).join('').trim()+'…':x};return s}
  let live=0;/* reproductores abiertos en la página: nunca más de uno */
  /* ── el sonido. open() se llama dentro del toque (los móviles no dejan de otra forma); start() cuando baja la aguja; close() lo suelta todo ── */
  function player(sound,video){
    let ctx=null,src=null,gain=null,dead=false,ready;live++;
    if(sound.track){const T=TRACKS[sound.track],AC=root.AudioContext||root.webkitAudioContext;ready=(async()=>{if(!T||!AC)throw new Error('sonido');ctx=new AC();const wake=ctx.resume?.();const r=await root.fetch(T.src);if(!r.ok)throw new Error('sonido');const bytes=await r.arrayBuffer();if(dead)return;const buf=await new Promise((ok,no)=>{const p=ctx.decodeAudioData(bytes,ok,no);p?.catch?.(no)});if(dead)return;await wake;
        src=ctx.createBufferSource();gain=ctx.createGain();src.buffer=buf;src.loop=true;if(T.loop[1]<=buf.duration){src.loopStart=T.loop[0];src.loopEnd=T.loop[1]}src.connect(gain).connect(ctx.destination)})()}
    else{video.muted=true;video.loop=true;video.playsInline=true;video.src=sound.video;/* arranca mudo dentro del toque; el sonido entra al bajar la aguja */ready=Promise.resolve(video.play()).then(()=>{if(!dead){video.pause();video.currentTime=0}})}
    return {ready,
      async start(){if(dead)return;if(ctx){const t=ctx.currentTime,n=Math.round(ctx.sampleRate*.9),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);/* la aguja al caer: un golpe sordo y unas motas de polvo */for(let i=0;i<n;i++){const x=i/ctx.sampleRate;d[i]=Math.sin(x*340)*Math.exp(-x*38)*.35+(Math.random()<.0009?(Math.random()-.5)*.5:0)*Math.exp(-x*2)}const c=ctx.createBufferSource();c.buffer=b;c.connect(ctx.destination);c.start();gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.75,t+.7);src.start(0,src.loopStart)}else{video.muted=false;video.volume=.85;await video.play()}},
      close(){if(dead)return;dead=true;live--;try{src?.stop()}catch{}src?.disconnect();gain?.disconnect();ctx?.close?.().catch?.(()=>{});if(!ctx&&video){video.pause();video.muted=true;video.removeAttribute('src');video.load()}ctx=src=gain=null}};
  }
  function render(items,{open}={}){
    const t=I.t,calm=root.matchMedia('(prefers-reduced-motion: reduce)'),P=G.plato,Z=G.brazo,pic=it=>it.kind==='video'?it.poster:it.src,name=it=>it.title||it.meta||t('Recuerdo'),none=it=>h('span',{class:'td-nota'},it.text||name(it));
    const spinImg=h('img',{alt:''}),spinText=ring(),label=h('div',{class:'td-galleta'},spinImg,spinText),disc=h('div',{class:'td-disco'},label,h('div',{class:'td-luz'}),h('img',{class:'td-vinilo',src:D+'vinilo.webp',alt:''})),arm=h('div',{class:'td-brazo'}),deck=h('div',{class:'td-plato','aria-hidden':'true'},h('img',{class:'td-base',src:D+'base.webp',alt:''}),disc,arm);
    for(const [k,v] of Object.entries({px:P.x,py:P.y,pv:P.vinilo,pg:P.galleta,bx:Z.x,by:Z.y,bw:Z.w,bh:Z.h,ex:Z.ejex,ey:Z.ejey}))deck.style.setProperty('--'+k,v+'%');deck.style.setProperty('--bn',Z.n);
    const cover=h('button',{type:'button',class:'td-funda'}),say=h('div',{class:'td-dice'}),now=h('p',{class:'td-suena',role:'status'}),play=h('button',{type:'button',class:'td-b lleno','data-td':'poner'}),go=h('button',{type:'button',class:'td-b','data-td':'abrir'}),box=h('ul',{class:'td-caja'}),node=h('section',{class:'td','data-td-pieza':''},h('div',{class:'td-arriba'},deck,h('div',{class:'td-lado'},h('div',{class:'td-noche'},cover,h('div',{},say)),now,h('div',{class:'td-fila'},play,go))),box);
    let at=0,A=null,state='quieto',ang=0,to=0,raf=0,last=0,slow=0,dead=false,vid=null,began=0,tick=0,fail=false,swap=0,seen=true,starts=0,frees=0;
    /* ── la galleta gira a 33⅓: 1,8 s por vuelta, con su arranque y su frenada ── */
    const turn=label.animate?.([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:1800,iterations:Infinity});let speed=0,want=0;turn?.pause();
    /* ── el brazo: el fotograma más cercano y, entre uno y otro, unos grados de giro sobre su eje ── */
    function setArm(a){ang=a;const k=clamp(Math.round(a/Z.paso),0,Z.n-1);arm.style.backgroundPosition=`${Z.n>1?k/(Z.n-1)*100:0}% 0`;arm.style.transform=`rotate(${(a-k*Z.paso).toFixed(3)}deg)`}
    function step(ms){
      raf=0;if(dead)return;const gap=(ms-(last||ms-16))/1000;last=ms;slow=gap>.2?slow+1:0;const jump=calm.matches||slow>2;
      if(jump){ang=to;speed=want}else for(let left=Math.min(gap,.5);left>0;left-=.02){const dt=Math.min(left,.02),d=to-ang,v=clamp(d*3.4,-26,26);ang=Math.abs(d)<.05?to:ang+v*dt;speed+=clamp(want-speed,-dt/.9,dt/.7)}
      setArm(ang);if(turn&&!calm.matches){if(speed>.01){turn.playbackRate=speed;if(turn.playState!=='running')turn.play()}else turn.pause()}
      if(state==='bajando'&&ang===to)land();if(ang!==to||Math.abs(speed-want)>.001)wake();else{speed=want;last=slow=0;node.dataset.quieto='1'}
    }
    const wake=()=>{if(!raf&&!dead){raf=root.requestAnimationFrame(step);node.dataset.quieto='0'}};
    const moveTo=(a,s)=>{to=a;want=s;last=0;wake()};
    /* poner: se abre el sonido dentro del toque, baja el brazo y, cuando ha llegado y está listo, suena */
    let landed=null;
    function start(){
      const it=items[at];if(!it?.sound||state!=='quieto')return;fail=false;state='bajando';starts++;const me=A=player(it.sound,vid);const down=new Promise(ok=>{landed=ok});words();moveTo(Z.inicio,1);
      Promise.all([me.ready,down]).then(()=>{if(A!==me)return;return me.start()}).then(()=>{if(A!==me)return;state='sonando';began=root.performance.now();words();tick=root.setInterval(()=>{/* el surco avanza hacia dentro: tres minutos y vuelve a empezar */to=Z.inicio+(Z.fin-Z.inicio)*(((root.performance.now()-began)/18e4)%1);last=0;wake()},1000)}).catch(()=>{if(A!==me)return;fail=true;stop()});
    }
    const land=()=>{landed?.();landed=null};
    function stop(){root.clearInterval(tick);if(A){const x=A;A=null;x.close();frees++}state='quieto';landed=null;moveTo(0,0);words()}
    function dress(){
      const it=items[at],p=pic(it);cover.replaceChildren();vid=null;
      if(p)cover.append(Object.assign(h('img',{alt:'',decoding:'async',src:p}),{onerror(){this.replaceWith(none(it))}}));else cover.append(none(it));
      if(it.sound?.video){vid=h('video',{playsinline:true,preload:'none','aria-hidden':'true',tabindex:'-1',style:'opacity:0'});cover.append(vid)}
      if(it.sample)cover.append(h('span',{class:'td-ejemplo'}));if(p){spinImg.hidden=false;spinImg.src=p}else spinImg.hidden=true;
    }
    function pick(i,{focus=false}={}){
      i=clamp(i,0,items.length-1);const same=i===at&&node.dataset.id!=null;if(!same){fail=false;stop();at=i;node.dataset.id=items[i].id;root.clearTimeout(swap);if(calm.matches){dress();words()}else{disc.classList.add('fuera');swap=root.setTimeout(()=>{dress();words();disc.classList.remove('fuera')},300)}}
      const b=box.children[at]?.firstChild;if(b){const l=box.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.left<l.left||r.right>l.right)box.scrollBy({left:r.left-l.left-(l.width-r.width)/2,behavior:calm.matches?'auto':'smooth'});if(focus)b.focus({preventScroll:true})}words();
    }
    function words(){
      const it=items[at];if(!it)return;[...box.children].forEach((li,i)=>{const b=li.firstChild;b.tabIndex=i===at?0:-1;b.setAttribute('aria-current',String(i===at))});
      say.replaceChildren(h('b',{},name(it)),h('span',{},[it.title?it.meta:'',it.more>1?t('{n} fotos',{n:it.more}):''].filter(Boolean).join(' · ')));spinText.write(name(it));cover.setAttribute('aria-label',`${t('Abrir la noche')}: ${name(it)}`);go.textContent=t('Abrir la noche');
      const on=state!=='quieto';play.hidden=!it.sound;play.textContent=t(on?'Parar':'Poner el disco');play.setAttribute('aria-pressed',String(on));play.classList.toggle('lleno',!on);
      const line=fail?t('No se ha podido poner el disco. Prueba otra vez.'):!it.sound?t('Esta noche no tiene sonido. Su historia sigue aquí.'):state==='bajando'?t('Bajando la aguja…'):state==='sonando'?(it.sound.track?t('Suena «{x}», música de la casa.',{x:t(TRACKS[it.sound.track].name)}):t('Suena el vídeo de esa noche.')):t('En silencio. Pulsa «Poner el disco» para oírlo.');if(now.textContent!==line)now.textContent=line;
      if(vid)vid.style.opacity=state==='sonando'?1:0;const e=cover.querySelector('.td-ejemplo');if(e)e.textContent=t('Imagen orientativa');node.dataset.estado=state;
    }
    const tell=b=>{stop();open?.(items[at],b)};
    play.addEventListener('click',()=>state==='quieto'?start():stop());go.addEventListener('click',()=>tell(go));cover.addEventListener('click',()=>tell(cover));
    items.forEach((it,i)=>{const p=pic(it),b=h('button',{type:'button','data-td-item':it.id},h('i',{},p?Object.assign(h('img',{alt:'',loading:i<9?'eager':'lazy',decoding:'async',src:p}),{onerror(){this.replaceWith(none(it))}}):none(it)),h('span',{},name(it)));b.addEventListener('click',()=>pick(i));box.append(h('li',{},b))});
    box.addEventListener('keydown',e=>{const i={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:items.length-1}[e.key];if(i==null||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();pick(i,{focus:true})});
    const text=()=>{node.setAttribute('aria-label',t('El tocadiscos de las noches'));box.setAttribute('aria-label',t('Noches'));words()},off=I.onChange(text),hide=()=>{if(doc.hidden&&A)stop()},io=new root.IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;if(!seen&&A)stop()});io.observe(deck);doc.addEventListener('visibilitychange',hide);root.addEventListener('pagehide',hide);
    setArm(0);node.dataset.quieto='1';node.dataset.id=items[0]?.id??'';if(items.length){dress();text()}box.hidden=items.length<2;
    return {node,pick,play:start,stop,state:()=>({at,id:items[at]?.id,state,arm:ang,to,speed,live,starts,frees,count:items.length}),destroy(){stop();dead=true;root.cancelAnimationFrame(raf);root.clearTimeout(swap);turn?.cancel();off();io.disconnect();doc.removeEventListener('visibilitychange',hide);root.removeEventListener('pagehide',hide);node.remove()}};
  }
  root.RestaurantTocadiscos=Object.freeze({render,TRACKS});
})(window);
