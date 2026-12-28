/* Vídeo de tus platos (M14) y La Reseña en Escena · la parte que usa el dueño (28/12/2026, lote A).
   Un solo panel para la pestaña del Studio y para video-platos.html: elegir platos o pegar una reseña, ver el vídeo y descargarlo.
   No guarda nada en el proyecto ni sube nada: las fotos sueltas y la reseña viven en esta pestaña y se van al cerrarla.
   Sin las casillas de permiso no hay vídeo. Una reseña se copia tal cual y se avisa si no cabe.
   DORMIDO: solo se descarga con el Studio abierto y video-status encendido (VIDEO_PLATOS_TEST=1, nunca en Producción). Ver docs/VIDEO-DE-PLATOS.md */
(function(){
  'use strict';
  const V=window.VideoPlatos;if(!V||window.RestaurantVideoStudio)return;
  const C=()=>window.RestaurantStudioConfig,el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},R=':is(#studio,.vps-page) .vps';
  const css=`
  ${R}{font:15px/1.45 system-ui;color:#17140f}${R} h4{font:600 17px/1.25 system-ui;letter-spacing:0;text-transform:none;margin:28px 0 8px;color:inherit}${R} p{margin:0 0 10px;max-width:62ch;font:inherit;color:inherit}
  ${R} .vps-note{padding:10px 12px;background:#f1ebe0}
  ${R} .vps-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:0 0 12px}
  ${R} label{display:flex;flex-direction:row;gap:10px;align-items:center;width:auto;min-height:44px;margin:0;font:15px/1.35 system-ui;letter-spacing:0;text-transform:none;color:inherit}
  ${R} label.vps-f{flex-direction:column;align-items:stretch;gap:4px;flex:1 1 200px;min-width:0;min-height:0}
  ${R} input[type=checkbox]{width:22px;height:22px;margin:0;flex:none}
  ${R} input[type=text],${R} select,${R} textarea{font:16px/1.4 system-ui;min-height:44px;width:100%;min-width:0;margin:0;padding:10px;border:1px solid #17140f;border-radius:0;background:#fff;color:#17140f;box-sizing:border-box}
/* Safari de Mac no respeta la altura mínima de un desplegable suyo: se quita su aspecto y se pone la flecha */
${R} select{appearance:none;-webkit-appearance:none;min-height:44px;padding-right:38px;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-size:7px 7px;background-position:right 20px center,right 13px center;background-repeat:no-repeat}
  ${R} textarea{min-height:120px;resize:vertical}
  ${R} .vps-btn{font:600 15px/1.2 system-ui;min-height:44px;padding:0 16px;border:1px solid #17140f;border-radius:0;background:transparent;color:#17140f;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;box-sizing:border-box}
  ${R} .vps-btn[aria-pressed=true],${R} .vps-btn.vps-main{background:#17140f;color:#fff}${R} .vps-btn:disabled{opacity:.45;cursor:default}
  ${R} .vps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
  ${R} .vps-pick{display:flex;flex-direction:column;justify-content:flex-start;width:100%;text-align:left;padding:11px 12px;border:1px solid #17140f;border-radius:0;background:#fff;color:#17140f;font:14px/1.35 system-ui;cursor:pointer;margin:0}${R} .vps-pick b{display:block;font-weight:600;font-size:15px}
  ${R} .vps-pick[aria-pressed=true]{background:#17140f;color:#fff}
  ${R} .vps-dishes{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;max-height:348px;overflow:auto;padding:3px}
  ${R} .vps-dish{position:relative;display:flex;flex-direction:column;justify-content:flex-start;padding:0 0 8px;border:1px solid rgba(23,20,15,.35);border-radius:0;background:#fff;color:#17140f;font:13px/1.25 system-ui;text-align:left;cursor:pointer;margin:0;min-width:0}
  ${R} .vps-dish img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:#e8e0d2}${R} .vps-dish span{padding:7px 8px 0;overflow-wrap:anywhere}
  ${R} .vps-dish[aria-pressed=true]{outline:3px solid #17140f;outline-offset:-1px}${R} .vps-dish i{position:absolute;left:0;top:0;min-width:28px;height:28px;display:grid;place-items:center;background:#17140f;color:#fff;font:600 15px/1 system-ui}
  ${R} .vps-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:0 32px}${R} .vps-cols>*{min-width:0}${R} .vps-form>.vps-row:first-child{margin-top:18px}${R} .vps-dishes+.vps-row{margin-top:12px}${R} .vps-formats{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}${R} .vps-end{margin-top:14px}
  ${R} .vps-view canvas,${R} .vps-view video{display:block;max-width:100%;max-height:56vh;margin:0 auto;background:#0c0805}
  ${R} .vps-play{justify-content:center;margin-top:10px;flex-wrap:nowrap}${R} .vps-play input[type=range]{flex:1 1 auto;min-width:0;max-width:320px;height:44px;margin:0;accent-color:#17140f}
  ${R} [hidden]{display:none!important}${R} .vps-why{padding:26px 18px;margin:0;max-width:none;background:#e8e0d2;font-weight:600}
  ${R} progress{width:100%;height:10px;accent-color:#17140f}${R} .vps-say{min-height:1.45em;font-weight:600}
  ${R} ul{margin:0 0 12px;padding:0 0 0 20px;max-width:62ch}${R} li{margin:0 0 4px}
  ${R} button:focus-visible,${R} a:focus-visible,${R} input:focus-visible,${R} select:focus-visible,${R} textarea:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
  @media (min-width:980px){.vps-page .vps .vps-cols{grid-template-columns:minmax(0,1.25fr) minmax(300px,1fr)}.vps-page .vps .vps-view{grid-column:2;grid-row:1/3;position:sticky;top:16px;align-self:start}.vps-page .vps .vps-view canvas{max-height:78vh}.vps-page .vps .vps-form>.vps-row:first-child{margin-top:0}}`;
  function styles(){if(document.getElementById('vps-styles'))return;document.head.append(Object.assign(el('style'),{id:'vps-styles',textContent:css}))}

  /* solo cuenta como foto del local la que el local ha subido (a su nube o en su navegador); cualquier otra sale como orientativa.
     El nombre va en el idioma que enseña la web, como en Class 22 */
  const mine=new Map();
  async function dishesOf(project){
    const lang=document.documentElement.dataset.locale||'es',said=(project?.i18n||{})[lang]?.dishes||{},out=[];for(const [i,d] of (Array.isArray(project?.dishes)?project.dishes:[]).entries()){
      if(!d||d.enabled===false||d.hidden||!V.txt(d.name))continue;const id=V.txt(d.id)||`plato-${i+1}`;let src=V.txt(typeof d.image==='string'?d.image:d.image?.src),own=!!d.cloudPath&&!!src;
      if(d.localMedia===true&&!d.cloudPath){if(!mine.has(id)){const r=await window.RestaurantStore?.loadMedia?.(d.id).catch(()=>null);mine.set(id,r?.file?URL.createObjectURL(r.file):'')}src=mine.get(id);own=!!src}
      out.push({id,name:V.txt(said[d.id]?.name)||V.txt(d.name),price:V.txt(d.price),src,own});
    }
    return out;
  }

  function mount(host,{project,start={}}={}){
    styles();host.classList.add('vps');
    const st={mode:'platos',ids:[],format:'vertical',template:'turno',table:'madera',font:'rotunda',prices:true,closing:'',tags:['Antes','Después'],photos:false,review:{text:'',author:'',source:'Google',real:false,permission:false},...start};
    let dishes=[],loose=[],scene=null,token=0,timer=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,at=0,last=0,job=null,result=null,h264=null,problem='';
    const form=el('div','vps-form'),view=el('div','vps-view'),cols=el('div','vps-cols'),end=el('div','vps-end');cols.append(view,form,end);host.append(cols);
    const canvas=el('canvas');canvas.setAttribute('role','img');const x=canvas.getContext('2d',{alpha:false}),play=el('button','vps-btn'),bar=el('input'),say=el('p','vps-say'),made=el('div'),make=el('button','vps-btn vps-main','Crear vídeo'),notes=el('ul');
    play.type=make.type='button';bar.type='range';bar.min=0;bar.max=1000;bar.setAttribute('aria-label','Momento del vídeo');say.setAttribute('role','status');const pr=el('div','vps-row vps-play');pr.append(play,bar);const mk=el('div','vps-row');mk.append(make);
    const why=el('p','vps-why');why.hidden=true;view.append(canvas,why,pr);end.append(notes,say,mk,made);
    const all=()=>[...dishes.filter(d=>d.src),...loose],chosen=()=>st.ids.map(id=>all().find(d=>d.id===id)).filter(Boolean),T=()=>V.TEMPLATES[st.template],limit=()=>st.mode==='resena'?1:T().max;
    const button=(t,on,fn,key,c='vps-btn')=>{const b=el('button',c,t);b.type='button';b.dataset.vps=key;if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.addEventListener('click',fn);return b};
    const check=(k,t,on,fn)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=on;i.dataset.vps=k;i.addEventListener('change',()=>{fn(i.checked);changed(false)});l.append(i,t);return l};
    const field=(k,t,node,value,fn,ev='input')=>{const l=el('label','vps-f',t);node.value=value;node.dataset.vps=k;node.addEventListener(ev,()=>{fn(node.value);changed(false)});l.append(node);return l};
    const select=(k,t,opts,value,fn)=>{const s=el('select');for(const [v,n] of opts)s.append(new Option(n,v));return field(k,t,s,value,fn,'change')};
    const text=(k,t,value,fn,max=60)=>{const i=el('input');i.type='text';i.maxLength=max;return field(k,t,i,value,fn)};
    const row=(...n)=>{const r=el('div','vps-row');r.append(...n);return r};

    function draw(){
      const act=document.activeElement?.dataset?.vps,scroll=form.querySelector('.vps-dishes')?.scrollTop||0,review=st.mode==='resena';form.replaceChildren();
      form.append(row(button('Tus platos',!review,()=>{st.mode='platos';changed()},'modo-platos'),button('Una reseña',review,()=>{st.mode='resena';st.ids=st.ids.slice(0,1);changed()},'modo-resena')));
      if(review){
        const area=el('textarea'),r=st.review;area.rows=5;
        form.append(el('h4','','La reseña'),el('p','','Pega una reseña que te hayan escrito de verdad, entera y sin cambiar ni una palabra.'),field('texto','Lo que escribió',area,r.text,v=>{r.text=v}),
          row(text('autor','Nombre, como quiera aparecer',r.author,v=>{r.author=v},40),select('origen','Dónde la dejó',V.SOURCES.map(s=>[s,s]),r.source,v=>{r.source=v})),
          check('real','Es una reseña real y está entera',r.real,v=>{r.real=v}),check('permiso','Quien la escribió me ha dado permiso para usarla en un vídeo',r.permission,v=>{r.permission=v}));
      }else{
        const g=el('div','vps-grid');for(const [k,t] of Object.entries(V.TEMPLATES)){const b=button('',st.template===k,()=>{st.template=k;st.ids=st.ids.slice(0,t.max);changed()},'plantilla-'+k,'vps-pick');b.append(el('b','',t.name),t.text);g.append(b)}
        form.append(el('h4','','Movimiento'),g);
      }
      const n=limit(),list=el('div','vps-dishes');
      for(const d of all()){const i=st.ids.indexOf(d.id),b=button('',i>=0,()=>{if(i>=0)st.ids.splice(i,1);else{st.ids.push(d.id);while(st.ids.length>limit())st.ids.shift()}changed()},'plato-'+d.id,'vps-dish');
        const m=el('img');m.loading='lazy';m.alt='';m.src=d.src;b.append(m,el('span','',d.name||'Foto suelta'));if(i>=0&&n>1)b.append(el('i','',String(i+1)));list.append(b)}
      const up=el('input');up.type='file';up.accept='image/*';up.hidden=true;up.dataset.vps='archivo';up.addEventListener('change',()=>{const f=up.files[0];if(!f)return;const d={id:`suelta-${loose.length+1}-${f.size}`,name:'',price:'',src:URL.createObjectURL(f),own:true};loose.push(d);st.ids.push(d.id);while(st.ids.length>limit())st.ids.shift();changed()});
      form.append(el('h4','',review?'El plato que se ve detrás':n===1?'Elige un plato':n===2?'Elige dos fotos, en orden':`Elige hasta ${n} platos, en orden`),all().length?list:el('p','','Tu carta aún no tiene fotos. Sube una para empezar.'),row(button('Subir otra foto',null,()=>up.click(),'subir'),up,el('span','','Solo para este vídeo. No se guarda.')));
      const none=dishes.filter(d=>!d.src).map(d=>d.name);if(none.length)form.append(el('p','',`Sin foto en tu carta: ${none.slice(0,6).join(', ')}${none.length>6?` y ${none.length-6} más`:''}.`));
      const f=el('div','vps-grid vps-formats');for(const [k,o] of Object.entries(V.FORMATS)){const b=button('',st.format===k,()=>{st.format=k;changed()},'formato-'+k,'vps-pick');b.append(el('b','',o.name),o.use);f.append(b)}
      form.append(el('h4','','Formato'),f,el('h4','','Aspecto'),row(select('mesa','Mesa',Object.entries(V.TABLES).map(([k,t])=>[k,t.name]),st.table,v=>{st.table=v}),select('letra','Letra',Object.entries(V.FONTS).map(([k,t])=>[k,t.name]),st.font,v=>{st.font=v})));
      if(!review&&st.template==='cambio')form.append(row(text('antes','Texto de la primera foto',st.tags[0],v=>{st.tags[0]=v},24),text('despues','Texto de la segunda foto',st.tags[1],v=>{st.tags[1]=v},24)));
      form.append(row(text('cierre','Frase final, si quieres',st.closing,v=>{st.closing=v},70)));if(!review&&st.template!=='cambio')form.append(check('precios','Enseñar los precios',st.prices,v=>{st.prices=v}));
      form.append(check('fotos','Las fotos son mías o tengo permiso para usarlas',st.photos,v=>{st.photos=v}));
      const l=form.querySelector('.vps-dishes');if(l)l.scrollTop=scroll;if(act)form.querySelector(`[data-vps="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
    }
    const options=()=>{const p=project?.()||{},b=p.brand||{},r=st.review;return {format:st.format,template:st.mode==='resena'?'trailer':st.template,table:st.table,font:st.font,prices:st.prices,closing:st.closing,tags:st.tags,brand:b.name,brandFont:b.fontDisplay,accent:'',logo:p.media?.logo?.url||'',
      dishes:chosen(),review:st.mode==='resena'?{text:r.text,author:r.author,source:r.source}:null}};
    /* qué falta para poder crear el vídeo; '' si no falta nada */
    function missing(){const c=chosen();if(st.mode==='resena'){const p=V.reviewProblem(st.review);if(p)return p;if(!c.length)return 'Elige el plato que se ve detrás.'}else if(!c.length)return V.canUse(st.template,[]);if(problem)return problem;if(!st.photos)return 'Confirma que puedes usar las fotos.';return ''}
    function status(){
      const m=missing();make.disabled=!!job||!!m||h264===false;if(!job)say.textContent=h264===false?'Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.':m;
      why.hidden=!!scene;if(!scene)why.textContent=st.mode==='resena'&&!V.txt(st.review.text)?'Pega la reseña y la verás aquí.':problem||(st.mode==='resena'?V.reviewProblem({...st.review,real:true,permission:true}):V.canUse(st.template,chosen().map(()=>({top:true}))))||'Preparando la vista previa…';
      play.textContent=playing?'Pausa':'Ver';play.disabled=!scene;bar.disabled=!scene;notes.replaceChildren();
      if(scene){const c=chosen(),line=t=>notes.append(el('li','',t));line(`${V.FORMATS[st.format].w} × ${V.FORMATS[st.format].h}, ${Math.round(scene.duration)} segundos. Sin sonido: la música se añade al publicar, con la que te ofrezca la red social.`);
        const o=c.filter(d=>!d.own);if(o.length)line(`Dentro del vídeo se lee «Imagen orientativa» en ${o.map(d=>d.name).join(', ')}: no es una foto tuya.`);const w=scene.dishes.map((d,i)=>d.low?c[i]?.name||'la foto suelta':'').filter(Boolean);if(w.length)line(`La foto es pequeña y puede verse borrosa: ${w.join(', ')}.`)}
    }
    const swap=s=>{const old=scene;scene=s;if(old&&old!==s)V.free(old)};
    async function preview(){
      const my=++token,c=chosen(),text=V.txt(st.review.text);problem='';
      if(st.mode==='resena'?!c.length||!text||text.length>V.REVIEW_MAX:c.length<T().min){swap(null);canvas.hidden=true;status();return}
      try{const o=options(),F=V.FORMATS[st.format],s=await V.prepare({...o,scale:Math.min(1,Math.max(540,Math.min(900,canvas.clientWidth*(devicePixelRatio||1)))/F.w)});if(my!==token){V.free(s);return}
        if(st.mode!=='resena')problem=V.canUse(st.template,s.dishes);
        if(problem){V.free(s);swap(null);canvas.hidden=true}else{swap(s);canvas.hidden=false;canvas.width=s.W;canvas.height=s.H;if(at>s.duration)at=0;canvas.setAttribute('aria-label',st.mode==='resena'?`Vista previa: ${text}`:`Vista previa: ${c.map(d=>d.name||'foto suelta').join(', ')}`);if(!playing)at=at||Math.min(s.body*.8,s.duration);paint()}
      }catch{if(my!==token)return;swap(null);canvas.hidden=true;problem='No se ha podido abrir una de las fotos. Prueba con otra o súbela aquí.'}
      status();
    }
    const paint=()=>{if(!scene)return;V.paint(x,scene,at);bar.value=Math.round(at/scene.duration*1000)};
    /* el vídeo suelta el archivo antes de borrarlo: si aún lo estaba leyendo, daba un aviso de archivo perdido */
    function drop(){if(!result)return;const v=made.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}URL.revokeObjectURL(result);result=null}
    function changed(full=true){if(job)job.abort();drop();made.replaceChildren();if(full)draw();status();clearTimeout(timer);timer=setTimeout(preview,full?30:260)}
    function tick(now){if(!host.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;if(playing&&scene&&!job&&!result&&canvas.offsetParent&&!document.hidden){at+=dt;if(at>scene.duration+.6)at=0;paint()}requestAnimationFrame(tick)}
    play.addEventListener('click',()=>{playing=!playing;if(playing&&scene&&at>=scene.duration-.05)at=0;status()});
    bar.addEventListener('input',()=>{playing=false;at=scene?bar.value/1000*scene.duration:0;paint();status()});
    make.addEventListener('click',async()=>{
      if(missing()||job)return;const my=new AbortController(),o=options(),p=el('progress');p.max=1;p.value=0;p.setAttribute('aria-label','Creando el vídeo');job=my;drop();made.replaceChildren(p,row(button('Cancelar',null,()=>my.abort(),'cancelar')));status();say.textContent='Creando el vídeo. No cierres esta pestaña.';
      try{const r=await V.make(o,{signal:my.signal,onProgress:v=>{p.value=v}});if(my.signal.aborted)return;result=URL.createObjectURL(r.blob);
        const name=V.fileName(o),v=el('video'),a=el('a','vps-btn vps-main','Descargar');v.controls=true;v.playsInline=true;v.muted=true;v.src=result;v.setAttribute('aria-label','Tu vídeo');a.href=result;a.download=name;const acts=row(a),file=new File([r.blob],name,{type:'video/mp4'});
        if(navigator.canShare?.({files:[file]}))acts.append(button('Compartir',null,()=>navigator.share({files:[file]}).catch(()=>{}),'compartir'));
        made.replaceChildren(v,acts);job=null;status();say.textContent=`Tu vídeo está listo: ${(r.blob.size/1e6).toFixed(1).replace('.',',')} MB.`;a.focus({preventScroll:true})}
      catch(e){if(job===my)job=null;if(!result)made.replaceChildren();status();if(e?.name==='AbortError'){if(!missing())say.textContent='Cancelado. No se ha creado ningún vídeo.'}else say.textContent=e?.code==='h264'?'Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.':'No se ha podido crear el vídeo. Prueba otra vez o cierra otras pestañas.'}
      finally{if(job===my)job=null}
    });
    async function refresh(){dishes=await dishesOf(project?.()||{});const ids=new Set(all().map(d=>d.id));st.ids=st.ids.filter(i=>ids.has(i));if(!st.ids.length)st.ids=all().slice(0,st.mode==='resena'?1:Math.min(3,limit())).map(d=>d.id);draw();await preview()}
    V.support().then(c=>{h264=!!c;status()});status();requestAnimationFrame(t=>{last=t;tick(t)});
    return {refresh,state:()=>({...st,ids:[...st.ids],at,playing,busy:!!job,scene:!!scene,duration:scene?.duration||0,result}),set:p=>{Object.assign(st,p);changed()},seek:t=>{playing=false;at=t;paint();status()}};
  }

  /* ───────── pestaña del Studio ───────── */
  let nav=null,btn=null,panel=null,ui=null;
  function show(){nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});ui??=mount(panel.querySelector('.vps-host'),{project:()=>C()?.previewSnapshot?.()||C()?.snapshot?.()||{}});ui.refresh();const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    nav=document.querySelector('#studio .studio-nav');const scroll=document.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;styles();
    panel=el('section','studio-panel');panel.dataset.panel='video-platos';panel.hidden=true;const intro=el('div','panel-intro');intro.append(el('h3','','Vídeo de tus platos'),el('p','','De las fotos de tu carta, un vídeo corto listo para tus redes. Se crea en tu dispositivo y no se sube a ningún sitio.'));
    panel.append(intro,el('div','vps-host'));scroll.append(panel);btn=el('button','','Vídeo de tus platos');btn.type='button';btn.dataset.panel='video-platos';nav.append(btn);btn.addEventListener('click',show);document.documentElement.dataset.videoStudio='ready';return true;
  }
  window.RestaurantVideoStudio=Object.freeze({mount,show,get ui(){return ui}});
  if(document.documentElement.dataset.videoPage)return;
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
})();
