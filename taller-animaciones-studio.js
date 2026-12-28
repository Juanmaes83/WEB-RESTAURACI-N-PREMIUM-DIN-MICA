/* Taller de Animaciones · la parte que usa el dueño (28/12/2026, lote C). El mismo panel en la pestaña del Studio y en taller-animaciones.html.
   Comparte estilo, lista de platos y música con «Vídeo de tus platos». No guarda ni sube nada. Sin la casilla de permiso no hay vídeo.
   DORMIDO: lo descarga taller-cargar.js solo si taller-status responde encendido (TALLER_TEST, solo en Preview). */
(function(){
  'use strict';
  const T=window.TallerAnimaciones,V=window.VideoPlatos,N=window.VideoPlatosSonido,I=window.RestaurantIdiomas,K=window.RestaurantVideoStudio?.kit;if(!T||!V||!N||!K||window.TallerPanel)return;
  const t=I.t,{el,styles,dishesOf}=K;
  /* el resto de frases ya las trae el panel de vídeos */
  I.add({'Taller de Animaciones':'Animation Workshop','Tus platos, pintados. Al final sale siempre la foto de verdad, con su precio y sus alérgenos. Se crea en tu dispositivo y no se sube a ningún sitio.':'Your dishes, painted. The real photo always appears at the end, with its price and allergens. It is created on your device and is not uploaded anywhere.',
    '¿Qué quieres animar?':'What would you like to animate?','Plato al óleo':'Dish in oils','Tu plato se pinta pincelada a pincelada y acaba enmarcado en la pared.':'Your dish is painted stroke by stroke and ends up framed on the wall.','La cuadrilla del muro':'The mural crew','Un cocinero de plastilina pinta en una pared de ladrillo, con el color de tu marca.':'A clay chef paints on a brick wall, in your brand colour.',
    '¿Qué pinta el cocinero?':'What does the chef paint?','Un plato':'A dish','El nombre del local':'The name of your venue','Un texto tuyo':'Your own text','Frase debajo del nombre, si quieres':'Line under the name, if you like','Una línea por renglón, hasta {n}':'One line per row, up to {n}','Menú del día, una fiesta, un horario especial…':'Set menu, a party, special opening hours…',
    'Marco':'Frame','Escribe lo que tiene que pintar.':'Write what the chef should paint.','Caben {n} líneas. Sobran {m}.':'There is room for {n} lines. Remove {m}.','Tu local aún no tiene nombre. Escribe una frase.':'Your venue has no name yet. Write a line.','Elige un plato con foto.':'Choose a dish with a photo.',
    'En la cartela: {l}.':'On the label: {l}.','Este navegador no puede pintar al óleo. En su lugar sale la foto.':'This browser cannot paint in oils. The photo is shown instead.','No se ha podido preparar la escena. Prueba con otra foto.':'The scene could not be prepared. Try another photo.','La tarjeta gráfica se ha parado a mitad. No se ha creado el vídeo: prueba otra vez.':'The graphics card stopped halfway. The video was not created: try again.',
    'Red':'Network','Plato':'Dish'});
  const css=`:is(#studio,.vps-page) .ta .vps-view canvas{max-height:64vh}:is(#studio,.vps-page) .ta textarea{min-height:150px}`;

  function mount(host,{project,start={}}={}){
    styles();if(!document.getElementById('ta-styles'))document.head.append(Object.assign(el('style'),{id:'ta-styles',textContent:css}));host.classList.add('vps','ta');
    const st={piece:'oil',kind:'dish',id:'',frame:'nogal',line:'',text:'',network:'reels',format:'vertical',seconds:15,lang:'',music:'no',volume:80,photos:false,...start},calm=matchMedia('(prefers-reduced-motion: reduce)');
    let dishes=[],loose=[],scene=null,token=0,timer=0,raf=0,last=0,at=0,playing=!calm.matches,seen=false,job=null,result=null,h264=null,aac=null,problem='',badSong=false;
    const form=el('div','vps-form'),view=el('div','vps-view'),end=el('div','vps-end'),cols=el('div','vps-cols'),canvas=el('canvas'),x=canvas.getContext('2d',{alpha:false}),play=el('button','vps-btn'),bar=el('input'),why=el('p','vps-why'),notes=el('ul'),say=el('p','vps-say'),make=el('button','vps-btn vps-main'),mute=el('button','vps-btn'),made=el('div'),sound=N.player();
    const row=(...n)=>{const r=el('div','vps-row');r.append(...n);return r},controls=row(play,bar);controls.classList.add('vps-play');play.type=make.type=mute.type='button';canvas.setAttribute('role','img');say.setAttribute('role','status');bar.type='range';bar.min=0;bar.max=1000;view.append(canvas,why,controls);end.append(notes,say,row(make,mute),made);cols.append(view,form,end);host.append(cols);
    const lang=()=>st.lang||I.lang(),all=()=>[...dishes.filter(d=>d.src),...loose],kind=()=>st.piece==='crew'?st.kind:'dish',chosen=()=>kind()==='dish'?all().find(d=>d.id===st.id):null,brand=()=>project?.()?.brand||{};
    const lines=()=>st.text.split('\n').map(V.txt).filter(Boolean),song=()=>st.music==='no'?null:{track:st.music,volume:st.volume};
    const button=(name,on,fn,key,c='vps-btn')=>{const b=el('button',c,name);b.type='button';b.dataset.ta=key;if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.addEventListener('click',fn);return b};
    const picks=(entries,value,fn,key)=>{const g=el('div','vps-grid'+(entries.length>2?' vps-formats':''));for(const [k,name,about] of entries){const b=button('',value===k,()=>fn(k),key+'-'+k,'vps-pick');b.append(el('b','',t(name)),about?t(about):'');g.append(b)}return g};
    const field=(key,name,node,value,fn,ev='input')=>{const l=el('label','vps-f',name);node.value=value;node.dataset.ta=key;node.addEventListener(ev,()=>{fn(node.value);changed(false)});l.append(node);return l};
    const select=(key,name,opts,value,fn)=>{const s=el('select');for(const [v,n] of opts)s.append(new Option(n,v));return field(key,name,s,value,fn,'change')};

    function draw(){
      const act=document.activeElement?.dataset?.ta,scroll=form.querySelector('.vps-dishes')?.scrollTop||0;form.replaceChildren();
      form.append(el('h4','',t('¿Qué quieres animar?')),picks([['oil','Plato al óleo','Tu plato se pinta pincelada a pincelada y acaba enmarcado en la pared.'],['crew','La cuadrilla del muro','Un cocinero de plastilina pinta en una pared de ladrillo, con el color de tu marca.']],st.piece,k=>{st.piece=k;changed()},'pieza'));
      if(st.piece==='crew')form.append(el('h4','',t('¿Qué pinta el cocinero?')),row(...[['dish','Un plato'],['name','El nombre del local'],['text','Un texto tuyo']].map(([k,n])=>button(t(n),st.kind===k,()=>{st.kind=k;changed()},'pinta-'+k))));
      if(kind()==='name'){const i=el('input');i.type='text';i.maxLength=60;form.append(row(field('frase',t('Frase debajo del nombre, si quieres'),i,st.line,v=>{st.line=v})))}
      else if(kind()==='text'){const a=el('textarea');a.rows=T.TEXT_LINES;a.maxLength=260;form.append(field('texto',t('Una línea por renglón, hasta {n}',{n:T.TEXT_LINES}),a,st.text,v=>{st.text=v}),el('p','',t('Menú del día, una fiesta, un horario especial…')))}
      else{
        const list=el('div','vps-dishes');for(const d of all()){const b=button('',st.id===d.id,()=>{st.id=d.id;changed()},'plato-'+d.id,'vps-dish'),m=el('img');m.loading='lazy';m.alt='';m.src=d.src;b.append(m,el('span','',d.name||t('Foto suelta')));list.append(b)}
        const up=el('input');up.type='file';up.accept='image/*';up.hidden=true;up.dataset.ta='archivo';up.addEventListener('change',()=>{const f=up.files[0];if(!f)return;const d={id:`suelta-${loose.length+1}-${f.size}`,name:'',price:'',src:URL.createObjectURL(f),own:true,allergens:''};loose.push(d);st.id=d.id;changed()});
        form.append(el('h4','',t('Elige un plato')),all().length?list:el('p','',t('Tu carta aún no tiene fotos. Sube una para empezar.')),row(button(t('Subir otra foto'),null,()=>up.click(),'subir'),up,el('span','',t('Solo para este vídeo. No se guarda.'))));
        if(chosen()?.id.startsWith('suelta-')){const d=chosen(),i=el('input');i.type='text';i.maxLength=60;form.append(row(field('nombre',t('Plato'),i,d.name,v=>{d.name=v})))}
      }
      if(st.piece==='oil')form.append(el('h4','',t('Marco')),row(...Object.entries(T.FRAMES).map(([k,n])=>button(t(n),st.frame===k,()=>{st.frame=k;changed()},'marco-'+k))));
      const net=V.NETWORKS[st.network];form.append(el('h4','',t('¿Dónde lo vas a poner?')),row(select('red',t('Red'),Object.entries(V.NETWORKS).map(([k,n])=>[k,t(n.name)]),st.network,k=>{const n=V.NETWORKS[k];st.network=k;st.format=n.format;st.seconds=n.seconds;draw()}),select('formato',t('Formato'),Object.entries(V.FORMATS).map(([k,f])=>[k,`${t(f.name)} · ${f.w} × ${f.h}`]),st.format,k=>{st.format=k}),select('idioma',t('Idioma del vídeo'),[['es','Español'],['en','English']],lang(),v=>{st.lang=v;refresh()})));
      const secs=row(...T.SECONDS.map(s=>{const b=button(t('{n} segundos',{n:s}),st.seconds===s,()=>{st.seconds=s;changed()},'dura-'+s);b.disabled=!!net.max&&s>net.max;return b}));secs.classList.add('vps-secs');form.append(el('h4','',t('Duración')),secs);
      form.append(el('h4','',t('Música')),picks([['no','Sin música','Puedes añadirla al publicar'],...Object.entries(N.TRACKS).map(([k,s])=>[k,s.name,s.text])],st.music,k=>{st.music=k;if(k!=='no')sound.wake();changed()},'musica'));
      if(st.music!=='no'){const v=el('input');v.type='range';v.min=0;v.max=100;v.step=5;form.append(row(field('volumen',t('Volumen'),v,st.volume,n=>{st.volume=+n})))}
      if(kind()==='dish'){const l=el('label'),i=el('input');i.type='checkbox';i.checked=st.photos;i.dataset.ta='fotos';i.addEventListener('change',()=>{st.photos=i.checked;status()});l.append(i,t('Las fotos son mías o tengo permiso para usarlas'));form.append(l)}
      const l=form.querySelector('.vps-dishes');if(l)l.scrollTop=scroll;if(act)form.querySelector(`[data-ta="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
    }

    /* por qué no hay escena; '' si se puede preparar */
    function gap(){const k=kind();if(k==='dish')return chosen()?'':t('Elige un plato con foto.');if(k==='name')return V.txt(brand().name)||V.txt(st.line)?'':t('Tu local aún no tiene nombre. Escribe una frase.');const n=lines().length;return !n?t('Escribe lo que tiene que pintar.'):n>T.TEXT_LINES?t('Caben {n} líneas. Sobran {m}.',{n:T.TEXT_LINES,m:n-T.TEXT_LINES}):''}
    function missing(){const g=gap()||problem;if(g)return g;if(st.music!=='no'){if(aac===false)return t('Este navegador no sabe poner sonido en el vídeo. Puedes crearlo sin música o abrir la página en otro.');if(badSong)return t('No se ha podido abrir esa música. Prueba con un MP3, M4A o WAV de menos de 60 MB.')}return kind()==='dish'&&!st.photos?t('Confirma que puedes usar las fotos.'):''}
    const noVideo=()=>t('Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.');
    function status(){
      const m=missing();make.disabled=!!job||!scene||!!m||h264!==true;if(!job){make.textContent=t('Crear vídeo');say.textContent=h264===false?noVideo():m}mute.textContent=t('Crear sin música');mute.hidden=!(st.music!=='no'&&aac===false&&h264===true);
      why.hidden=!!scene;canvas.hidden=!scene;why.textContent=gap()||problem||t('Preparando la vista previa…');bar.setAttribute('aria-label',t('Momento del vídeo'));play.disabled=bar.disabled=!scene;play.textContent=playing?t('Pausa'):t('Ver');notes.replaceChildren();if(!scene)return;
      const F=V.FORMATS[st.format],line=(s,w)=>notes.append(el('li',w?'vps-warn':'',s)),d=chosen(),s=song();line(t('{w} × {h}, {s} segundos.',{w:F.w,h:F.h,s:scene.duration}));if(!scene.gpu)line(t('Este navegador no puede pintar al óleo. En su lugar sale la foto.'),true);
      if(scene.said.length)line(t('En la cartela: {l}.',{l:scene.said.join(' · ')}));if(scene.low)line(t('La foto es pequeña y puede verse borrosa: {l}.',{l:d?.name||t('la foto suelta')}));
      line(s?t('Con música: {m}.',{m:t(N.TRACKS[s.track].name)}):t('Sin sonido: puedes añadir la música al publicar, con la que te ofrezca la red social.'));
    }
    const options=scale=>({piece:st.piece,kind:kind(),dish:chosen(),text:kind()==='name'?st.line:st.text,brand:brand().name,accent:brand().accent,frame:st.frame,lang:lang(),format:st.format,seconds:st.seconds,scale});
    const paint=()=>{if(!scene)return;scene.paint(x,at);bar.value=Math.round(at/scene.duration*1000)};
    const swap=s=>{if(scene&&scene!==s)scene.dispose();scene=s};
    async function preview(){
      const my=++token;problem='';badSong=false;if(gap()){swap(null);sound.hush();status();return}
      const F=V.FORMATS[st.format],scale=Math.min(.8,Math.max(.5,(canvas.clientWidth||400)*(devicePixelRatio||1)/F.w));
      try{let s=null;s=await T.create({...options(scale),onState:()=>{if(s&&s===scene){paint();status()}}});if(my!==token||!host.isConnected){s.dispose();return}swap(s);canvas.width=Math.round(F.w*scale);canvas.height=Math.round(F.h*scale);
        /* con «reducir movimiento» se enseña la obra acabada; solo se mueve si alguien pulsa «Ver» */
        if(!playing)at=s.duration;else at=0;paint();canvas.setAttribute('aria-label',t('Vista previa: {l}',{l:[t(st.piece==='oil'?'Plato al óleo':'La cuadrilla del muro'),...(s.said.length?s.said:[brand().name,kind()==='name'?st.line:lines().join(', ')])].filter(Boolean).join(' · ')}));
        sound.tune(song(),s.duration).then(ok=>{if(!ok){badSong=true;status()}})}
      catch(e){if(my!==token)return;swap(null);problem=e?.code==='foto'?t('No se ha podido abrir una de las fotos. Prueba con otra o súbela aquí.'):t('No se ha podido preparar la escena. Prueba con otra foto.');if(e?.code!=='foto')console.error('[taller]',e)}
      status();go();
    }
    /* solo hay fotogramas cuando se está viendo y en marcha: ni en otra pestaña, ni fuera de la pantalla, ni en pausa */
    const live=()=>playing&&!!scene&&!job&&!result&&seen&&!document.hidden&&host.isConnected;
    function go(){if(!live()){cancelAnimationFrame(raf);raf=0;sound.hush();if(!host.isConnected)close();return}if(!raf){last=0;raf=requestAnimationFrame(tick)}}
    function tick(now){raf=0;if(!live()){go();return}if(last)at+=Math.min(.1,(now-last)/1000);last=now;if(at>scene.duration+.8)at=0;at=sound.follow(true,at);paint();raf=requestAnimationFrame(tick)}
    const eye=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;go()});eye.observe(view);document.addEventListener('visibilitychange',go);
    function close(){eye.disconnect();document.removeEventListener('visibilitychange',go);token++;swap(null);sound.close();stop()}
    calm.addEventListener('change',()=>{if(calm.matches){playing=false;at=scene?.duration||0;paint();status();go()}});
    function drop(){if(!result)return;const v=made.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}URL.revokeObjectURL(result);result=null}
    function changed(full=true){job?.abort();drop();made.replaceChildren();if(full)draw();status();clearTimeout(timer);timer=setTimeout(preview,full?30:320)}
    play.addEventListener('click',()=>{playing=!playing;if(st.music!=='no')sound.wake();if(playing){if(result){drop();made.replaceChildren()}if(scene&&at>=scene.duration-.05)at=0}status();go()});
    bar.addEventListener('input',()=>{playing=false;at=scene?bar.value/1000*scene.duration:0;paint();status();go()});
    mute.addEventListener('click',()=>{st.music='no';changed()});
    make.addEventListener('click',async()=>{
      if(missing()||job||!scene)return;const my=new AbortController(),p=el('progress'),music=song();p.max=1;p.value=0;p.setAttribute('aria-label',t('Creando el vídeo'));job=my;go();drop();made.replaceChildren(p,row(button(t('Cancelar'),null,()=>my.abort(),'cancelar')));status();say.textContent=t('Creando el vídeo. No cierres esta pestaña.');let big=null;
      try{
        big=await T.create(options(1));const oil=big.gpu,r=await V.makeScene(big,music,{signal:my.signal,onProgress:v=>{p.value=v}});if(my.signal.aborted)return;if(big.losses||oil!==big.gpu)throw Object.assign(new Error('gpu'),{code:'gpu'});
        result=URL.createObjectURL(r.blob);const name=V.fileName({brand:brand().name,dishes:[{name:chosen()?.name||t(st.piece==='oil'?'Plato al óleo':'La cuadrilla del muro',null,lang())}],format:st.format}),v=el('video'),a=el('a','vps-btn vps-main',t('Descargar'));v.controls=v.playsInline=true;v.muted=!r.sound;v.src=result;v.setAttribute('aria-label',t('Tu vídeo'));a.href=result;a.download=name;const acts=row(a),file=new File([r.blob],name,{type:'video/mp4'});
        if(navigator.canShare?.({files:[file]}))acts.append(button(t('Compartir'),null,()=>navigator.share({files:[file]}).catch(()=>{}),'compartir'));made.replaceChildren(v,acts);job=null;status();say.textContent=t('Tu vídeo está listo: {n} MB.',{n:I.number(r.blob.size/1e6,1)});a.focus({preventScroll:true});
      }catch(e){if(job===my)job=null;if(!result)made.replaceChildren();status();if(e?.name==='AbortError'){if(!missing())say.textContent=t('Cancelado. No se ha creado ningún vídeo.')}else say.textContent=e?.code==='gpu'?t('La tarjeta gráfica se ha parado a mitad. No se ha creado el vídeo: prueba otra vez.'):e?.code==='musica'||e?.code==='aac'?t('No se ha podido abrir esa música. Prueba con un MP3, M4A o WAV de menos de 60 MB.'):e?.code==='h264'?noVideo():t('No se ha podido crear el vídeo. Prueba otra vez o cierra otras pestañas.')}
      finally{big?.dispose();if(job===my)job=null;go()}
    });
    async function refresh(){dishes=await dishesOf(project?.()||{},lang());if(!all().some(d=>d.id===st.id))st.id=all()[0]?.id||'';draw();await preview()}
    const stop=I.onChange(()=>{if(!host.isConnected)close();else if(!job)refresh()});V.support().then(c=>{h264=!!c;status()}).catch(()=>{h264=false;status()});N.support().then(c=>{aac=!!c;status()}).catch(()=>{aac=false;status()});status();
    return {refresh,close,state:()=>({...st,at,playing,running:!!raf,busy:!!job,scene:!!scene,gpu:!!scene?.gpu,duration:scene?.duration||0,said:scene?.said||[],result,sound:sound.heard}),set:p=>{Object.assign(st,p);changed()},seek:s=>{playing=false;at=s;paint();status();go()},get scene(){return scene}};
  }

  /* ───────── pestaña del Studio ───────── */
  let btn=null,panel=null,ui=null;
  const C=()=>window.RestaurantStudioConfig;
  function install(){
    const nav=document.querySelector('#studio .studio-nav'),scroll=document.querySelector('#studio-scroll');if(!nav||!scroll)return false;if(btn)return true;
    panel=el('section','studio-panel');panel.dataset.panel='taller';panel.hidden=true;const intro=el('div','panel-intro'),h=el('h3'),lead=el('p');intro.append(h,lead);btn=el('button');btn.type='button';btn.dataset.panel='taller';
    const words=()=>{h.textContent=btn.textContent=t('Taller de Animaciones');lead.textContent=t('Tus platos, pintados. Al final sale siempre la foto de verdad, con su precio y sus alérgenos. Se crea en tu dispositivo y no se sube a ningún sitio.')};words();I.onChange(words);
    panel.append(intro,el('div','vps-host'));scroll.append(panel);nav.append(btn);btn.addEventListener('click',()=>{nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});ui??=mount(panel.querySelector('.vps-host'),{project:()=>C()?.previewSnapshot?.()||C()?.snapshot?.()||{}});ui.refresh();scroll.scrollTop=0});
    document.documentElement.dataset.taller='ready';return true;
  }
  const tab=()=>{if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}};
  window.TallerPanel=Object.freeze({mount,tab,get ui(){return ui}});
})();
