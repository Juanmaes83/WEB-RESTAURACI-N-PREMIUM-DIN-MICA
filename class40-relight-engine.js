/* CLASS 40 — LUZ RASANTE · MOTOR

   Referencia: SHIO, «taller de luz» (vídeo 234239). Allí cada plato de la cinta lleva un
   mapa de normales hecho con Nano Banana y el autor mueve la luz con un panel de ajustes
   («Normal relight», «Specular sheen», «Light X/Y offset», «Light height Z», «Light
   warmth»…). Aquí esos ajustes viven en el Studio y la luz la mueve el visitante.

   Qué hace:
     · pinta la foto cenital del plato (su recorte con alfa) en un lienzo WebGL y la
       reilumina con su mapa de normales: lo que mira a la luz gana luz y un brillo suave;
       lo que le da la espalda, la pierde. La exposición general de la foto no cambia;
     · la luz sigue al cursor (en el centro, casi cenital; en el borde, rasante), al dedo
       (arrastrando sobre el plato), al teclado (flechas) o, si nadie la toca, al scroll:
       barre de rasante por la izquierda a rasante por la derecha mientras la sección cruza
       la pantalla;
     · el plato proyecta una sombra de contacto opuesta a la luz, más larga cuanto más baja;
     · «Foto original» enseña la foto sin reiluminar, para comparar;
     · a su lado, nombre, descripción y precio de la carta y «Ver la ficha» (Class 21);
       debajo, la tira de platos;
     · sin WebGL, o sin mapa para ese plato, una luz aproximada con CSS (sin relieve).
   Movimiento reducido: la luz no barre con el scroll y salta sin transición al moverla.

   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (platos, fotos, mapas y textos llegan de `modules.relight` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantRelightModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(hover: none), (pointer: coarse)');
  const root=document.documentElement;
  const KEY='modules.relight';
  const HOLD=1400;            /* ms que la luz se queda donde la dejó el visitante */

  let section=null,settings=null,signature='',structure='',mounted=false,refs={},io=null,ro=null;
  let passToken=0,chain=Promise.resolve();
  let active='',flat=false,mode='',gl=null,prog=null,uni={},tex={color:null,normal:null},loaded='',loadSeq=0,hasMap=false;
  let light={x:0,y:0,z:1},target={x:0,y:0,z:1},point={u:0,v:0},source='default',lastInput=0,raf=0,lastT=0,urls=new Map(),liveT=0;

  const lang=()=>(root.lang||'es').slice(0,2);
  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const tr=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang()]?.dishes||{};
    return list.map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta,short:tr[d.id].short||d.short}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.relight,dishes());
  const item=id=>settings?.items.find(i=>i.id===id)||null;
  const brandName=()=>String(cfg()?.get?.('brand.name')||window.RestaurantDefaults?.brand?.name||'');
  const brandSlug=()=>brandName().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const urlOf=(it,k)=>urls.get(`${it.id}:${k}`)||'';

  /* ------------------------------------------------------------------ WebGL */
  const VS=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  /* el MISMO cálculo que RestaurantRelightModel.shade (la prueba compara los dos) */
  const FS=`precision mediump float;varying vec2 v;
uniform sampler2D uC,uN;uniform vec3 uL,uTint;uniform float uRelief,uSheen,uPow,uAmb,uFlat,uMap;
void main(){
  vec4 c=texture2D(uC,v);
  if(c.a<.002){gl_FragColor=vec4(0.);return;}
  if(uFlat>.5){gl_FragColor=c;return;}
  vec3 n=texture2D(uN,v).xyz*2.-1.;
  n=mix(vec3(0.,0.,1.),n,uMap);
  n=normalize(vec3(n.xy*uRelief,max(n.z,.05)));
  vec3 L=normalize(uL);
  float d=max(dot(n,L),0.);
  float f=min(1.9,(uAmb+(1.-uAmb)*d)/(uAmb+(1.-uAmb)*max(L.z,.05)));
  vec3 h=normalize(L+vec3(0.,0.,1.));
  float s=uSheen*pow(max(dot(n,h),0.),uPow);
  gl_FragColor=vec4(min(c.rgb*f*uTint+s*uTint*c.a,vec3(c.a)),c.a);
}`;
  function initGL(canvas){
    let g=null;
    try{g=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false})}catch{g=null}
    if(!g)return null;
    const sh=(type,src)=>{const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));return s};
    try{
      const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);
      if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));
      g.useProgram(p);
      const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
      const a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      ['uC','uN','uL','uTint','uRelief','uSheen','uPow','uAmb','uFlat','uMap'].forEach(k=>uni[k]=g.getUniformLocation(p,k));
      g.uniform1i(uni.uC,0);g.uniform1i(uni.uN,1);
      prog=p;
      tex.color=g.createTexture();tex.normal=g.createTexture();
      [tex.color,tex.normal].forEach(t=>{g.bindTexture(g.TEXTURE_2D,t);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([128,128,255,0]))});
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toCSS('context-lost')});
      return g;
    }catch(e){console.warn('[relight] WebGL',e);return null}
  }
  function upload(t,img,premul){
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  }
  function loadImage(src){
    return new Promise((ok,ko)=>{const im=new Image();im.decoding='async';
      if(/^https?:/i.test(src)&&!src.startsWith(location.origin))im.crossOrigin='anonymous';
      im.onload=()=>ok(im);im.onerror=()=>ko(new Error(`No se pudo cargar ${src}`));im.src=src});
  }
  function toCSS(reason){
    mode='css';gl=null;section?.classList.add('is-css');section?.classList.remove('is-gl');
    if(section)section.dataset.lrMode='css';
    if(reason)console.info('[relight] luz aproximada con CSS:',reason);
    paintLight();
  }
  function sizeCanvas(){
    if(!refs.canvas)return;
    const r=refs.stage.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.max(2,Math.round(r.width*dpr)),h=Math.max(2,Math.round(r.height*dpr));
    if(refs.canvas.width!==w||refs.canvas.height!==h){refs.canvas.width=w;refs.canvas.height=h;draw()}
  }
  function draw(){
    if(mode!=='webgl'||!gl)return;
    const s=settings,t=M().tint(s.light.warmth);
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.color);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.normal);
    gl.uniform3f(uni.uL,light.x,light.y,light.z);gl.uniform3f(uni.uTint,t[0],t[1],t[2]);
    gl.uniform1f(uni.uRelief,s.relief);gl.uniform1f(uni.uSheen,s.sheen);gl.uniform1f(uni.uPow,8+(1-s.roughness)*120);
    gl.uniform1f(uni.uAmb,s.ambient);gl.uniform1f(uni.uFlat,flat?1:0);gl.uniform1f(uni.uMap,hasMap?1:0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','lr-section');section.id='relight';section.setAttribute('aria-labelledby','lr-title');
    const head=el('div','lr-head');
    const eyebrow=el('p','lr-eyebrow'),title=el('h2','lr-title'),lead=el('p','lr-lead');title.id='lr-title';
    head.append(eyebrow,title,lead);

    const body=el('div','lr-body');
    const stageWrap=el('div','lr-stage-wrap');
    const stage=el('div','lr-stage');stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-roledescription','control de luz');
    const hint=el('p','lr-hint');hint.id='lr-hint';stage.setAttribute('aria-describedby','lr-hint');
    const shadow=el('div','lr-shadow');shadow.setAttribute('aria-hidden','true');
    const canvas=el('canvas','lr-canvas');canvas.setAttribute('aria-hidden','true');
    const photo=el('img','lr-photo');photo.alt='';photo.decoding='async';photo.setAttribute('aria-hidden','true');
    const glow=el('div','lr-glow'),shade=el('div','lr-shade');glow.setAttribute('aria-hidden','true');shade.setAttribute('aria-hidden','true');
    const sun=el('span','lr-sun');sun.setAttribute('aria-hidden','true');
    stage.append(shadow,photo,canvas,glow,shade,sun);
    const tools=el('div','lr-tools');
    const toggle=el('button','lr-toggle');toggle.type='button';
    const where=el('p','lr-where');where.setAttribute('aria-hidden','true');
    tools.append(toggle,where);
    stageWrap.append(stage,hint,tools);

    const card=el('article','lr-card');
    const meta=el('p','lr-meta'),name=el('h3','lr-name'),short=el('p','lr-short'),price=el('p','lr-price');
    const demo=el('p','lr-demo'),nomap=el('p','lr-nomap');
    const open=el('button','lr-open');open.type='button';
    card.append(meta,name,short,price,demo,nomap,open);
    body.append(stageWrap,card);

    const strip=el('div','lr-strip');strip.setAttribute('role','radiogroup');
    const live=el('p','lr-live');live.setAttribute('aria-live','polite');
    section.append(head,body,strip,live);
    refs={head,eyebrow,title,lead,stage,hint,shadow,canvas,photo,glow,shade,sun,toggle,where,card,meta,name,short,price,demo,nomap,open,strip,live};

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);

    gl=initGL(canvas);mode=gl?'webgl':'css';
    section.classList.toggle('is-gl',mode==='webgl');section.classList.toggle('is-css',mode==='css');section.dataset.lrMode=mode;

    /* entrada: cursor, dedo, teclado */
    stage.addEventListener('pointermove',onPointer);
    stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){stage.setPointerCapture?.(e.pointerId);onPointer(e)}});
    stage.addEventListener('pointerup',e=>{stage.releasePointerCapture?.(e.pointerId);lastInput=performance.now()});
    stage.addEventListener('pointerleave',()=>{if(source==='pointer'||source==='touch')lastInput=performance.now()});
    stage.addEventListener('keydown',onStageKey);
    stage.addEventListener('blur',()=>{if(source==='keyboard')lastInput=performance.now()});
    toggle.addEventListener('click',()=>setFlat(!flat));
    open.addEventListener('click',()=>{const it=item(active);const id=it?.dishId||it?.id;if(id&&window.RestaurantProductDetail?.open){window.RestaurantProductDetail.open(id);live.textContent=it.name}});
    strip.addEventListener('click',e=>{const b=e.target.closest?.('.lr-dish');if(b&&strip.contains(b))select(b.dataset.lrDish,{announce:true})});
    strip.addEventListener('keydown',onStripKey);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll,{passive:true});
    ro=new ResizeObserver(sizeCanvas);ro.observe(stage);
    io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section.classList.add('is-in');io?.disconnect()}},{threshold:.2});
    io.observe(section);
    mounted=true;
    root.dataset.relight='ready';
  }
  function unmount(quiet=false){
    cancelAnimationFrame(raf);raf=0;lastT=0;io?.disconnect();io=null;ro?.disconnect();ro=null;
    window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);
    try{gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
    gl=null;prog=null;uni={};tex={color:null,normal:null};loaded='';loadSeq++;mode='';
    section?.remove();section=null;mounted=false;refs={};structure='';
    if(!quiet){signature='';active='';flat=false;source='default';root.dataset.relight='off'}
  }

  /* ------------------------------------------------------------------ pintar */
  function paintTexts(){
    const s=settings;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.hint.textContent=coarse.matches?s.hint.touch:s.hint.pointer;
    refs.demo.textContent=s.labels.demo;refs.nomap.textContent=s.labels.noMap;
    section.style.setProperty('--lr-ground',s.stage.ground||'');
    section.style.setProperty('--lr-ink',s.stage.ink||'');
    paintToggle();
  }
  function paintToggle(){
    const s=settings;
    refs.toggle.textContent=s.labels.flat;
    refs.toggle.setAttribute('aria-pressed',flat?'true':'false');
    section.classList.toggle('is-flat',flat);
  }
  function paintStrip(){
    refs.strip.replaceChildren();
    settings.items.forEach(it=>{
      const b=el('button','lr-dish');b.type='button';b.setAttribute('role','radio');b.dataset.lrDish=it.id;
      const th=el('span','lr-thumb');const im=el('img');im.alt='';im.decoding='async';im.loading='lazy';
      const u=urlOf(it,'image');if(u)im.src=u;th.append(im);
      b.append(th,el('span','lr-dish-name',it.name));b.setAttribute('aria-label',it.name);
      refs.strip.append(b);
    });
  }
  function paintActive(){
    const s=settings,it=item(active);
    if(!it)return;
    refs.card.dataset.lrDish=it.id;
    refs.meta.textContent=it.meta;refs.meta.hidden=!it.meta;
    refs.name.textContent=it.name;
    refs.short.textContent=it.short;refs.short.hidden=!it.short;
    refs.price.textContent=it.price;refs.price.hidden=!it.price;
    refs.demo.hidden=!it.demo;
    refs.nomap.hidden=!!it.normal&&mode==='webgl';
    refs.open.textContent=s.labels.open;refs.open.setAttribute('aria-label',`${s.labels.open}: ${it.name}`);
    refs.open.hidden=!window.RestaurantProductDetail?.open&&!window.RestaurantProgressiveRuntime;
    const src=urlOf(it,'image');if(refs.photo.getAttribute('src')!==src)refs.photo.src=src;
    refs.photo.alt='';
    refs.strip.querySelectorAll('.lr-dish').forEach(b=>{const on=b.dataset.lrDish===active;b.setAttribute('aria-checked',on?'true':'false');b.classList.toggle('is-active',on);b.tabIndex=on?0:-1});
    refs.stage.setAttribute('aria-label',`${it.name}. ${M().describe(light)}`);
    loadTextures(it);
  }
  async function loadTextures(it){
    const seq=++loadSeq;
    section?.classList.add('is-loading');
    if(mode!=='webgl'){loaded=it.id;hasMap=false;section?.classList.remove('is-loading');paintLight();return}
    try{
      const [c,n]=await Promise.all([loadImage(urlOf(it,'image')),urlOf(it,'normal')?loadImage(urlOf(it,'normal')).catch(()=>null):Promise.resolve(null)]);
      if(seq!==loadSeq||!gl)return;
      upload(tex.color,c,true);
      if(n)upload(tex.normal,n,false);
      hasMap=!!n;loaded=it.id;
      refs.nomap.hidden=hasMap;
      section.classList.remove('is-loading');
      sizeCanvas();draw();paintLight();
    }catch(e){
      if(seq!==loadSeq)return;
      console.warn('[relight]',e);section?.classList.remove('is-loading');loaded='';
    }
  }
  /* sombra, punto de luz, aproximación CSS y textos de la luz */
  function paintLight(){
    if(!mounted)return;
    const X=M(),s=settings,sh=X.shadowOf(light,s),p=X.toPointer(light);
    const st=refs.stage.style;
    st.setProperty('--lr-sx',`${(sh.dx*100).toFixed(2)}%`);st.setProperty('--lr-sy',`${(sh.dy*100).toFixed(2)}%`);
    st.setProperty('--lr-sb',`${(sh.blur*(refs.stage.clientWidth||400)).toFixed(1)}px`);st.setProperty('--lr-so',sh.opacity.toFixed(3));
    st.setProperty('--lr-u',`${(50+p.u*50).toFixed(2)}%`);st.setProperty('--lr-v',`${(50+p.v*50).toFixed(2)}%`);
    st.setProperty('--lr-low',(1-light.z).toFixed(3));
    st.setProperty('--lr-ang',`${(Math.atan2(-light.y,light.x)*180/Math.PI+90).toFixed(1)}deg`);
    const words=X.describe(light);
    refs.where.textContent=flat?s.labels.flat:words;
    const it=item(active);if(it)refs.stage.setAttribute('aria-label',`${it.name}. ${words}`);
    draw();
  }

  /* ------------------------------------------------------------------ la luz */
  function aim(next,why){
    target=M().unit(next);source=why;
    if(why!=='scroll'&&why!=='default')lastInput=performance.now();
    if(reduced.matches){light=target;paintLight();return}
    if(!raf){lastT=0;raf=requestAnimationFrame(tick)}
  }
  function tick(t){
    const dt=lastT?Math.min(.05,(t-lastT)/1000):1/60;lastT=t;
    light=M().approach(light,target,dt,source==='scroll'?7:12);
    paintLight();
    if(M().angle(light,target)<.15){light=target;paintLight();raf=0;lastT=0;return}
    raf=requestAnimationFrame(tick);
  }
  const follows=k=>settings.follow==='both'||settings.follow===k;
  function onPointer(e){
    if(!mounted||!follows('pointer'))return;
    if(e.pointerType==='mouse'&&e.buttons===0&&e.type==='pointerdown')return;
    const r=refs.stage.getBoundingClientRect();
    point={u:((e.clientX-r.left)/r.width-.5)*2,v:((e.clientY-r.top)/r.height-.5)*2};
    aim(M().fromPointer(point.u,point.v),e.pointerType==='mouse'?'pointer':'touch');
  }
  function onStageKey(e){
    if(!mounted)return;
    if(e.key==='Home'){e.preventDefault();point=M().toPointer(settings.light);aim(settings.light,'keyboard');announce();return}
    const p=M().step(source==='keyboard'||source==='pointer'||source==='touch'?point:M().toPointer(light),e.key);
    if(!p)return;
    e.preventDefault();point=p;aim(M().fromPointer(p.u,p.v),'keyboard');announce();
  }
  function announce(){clearTimeout(liveT);liveT=setTimeout(()=>{if(mounted)refs.live.textContent=M().describe(target)},250)}
  /* sin nadie tocándola, la luz sigue al scroll (o vuelve a su sitio) */
  function progress(){
    const r=section.getBoundingClientRect(),vh=innerHeight||1;
    return M().clamp((vh-r.top)/(vh+r.height),0,1);
  }
  function onScroll(){
    if(!mounted)return;
    if(source!=='default'&&source!=='scroll'&&performance.now()-lastInput<HOLD)return;
    if(document.activeElement===refs.stage&&source==='keyboard')return;
    if(follows('scroll')&&!reduced.matches){aim(M().fromScroll(progress()),'scroll');return}
    if(source!=='default'&&!follows('pointer'))aim(settings.light,'default');
  }
  function setFlat(v){
    flat=!!v;paintToggle();paintLight();
    refs.live.textContent=flat?settings.labels.flat:settings.labels.relit;
    return true;
  }

  /* ------------------------------------------------------------------ platos */
  function select(id,{announce:say=false,focus=false}={}){
    if(!mounted||!item(id))return false;
    active=id;paintActive();
    if(focus)refs.strip.querySelector(`.lr-dish[data-lr-dish="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
    if(say)refs.live.textContent=item(id).name;
    return true;
  }
  function onStripKey(e){
    const k=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(k))return;
    e.preventDefault();
    const list=settings.items;if(!list.length)return;
    if(k==='Home')return select(list[0].id,{announce:true,focus:true});
    if(k==='End')return select(list[list.length-1].id,{announce:true,focus:true});
    const i=list.findIndex(x=>x.id===active),d=k==='ArrowLeft'||k==='ArrowUp'?-1:1;
    select(list[((i+d)%list.length+list.length)%list.length].id,{announce:true,focus:true});
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#relight'))unmount();return}
      const sig=JSON.stringify([next,lang()]);
      if(mounted&&sig===signature)return;
      const resolved=new Map();
      await Promise.all(next.items.flatMap(it=>[['image',it.image],['normal',it.normal]].map(async([k,m])=>{const u=await resolve(m);if(u)resolved.set(`${it.id}:${k}`,u)})));
      if(token!==passToken)return;
      const before=settings;
      settings=next;signature=sig;urls=resolved;
      const fresh=!mounted;
      if(fresh)build();
      paintTexts();
      const shape=JSON.stringify([next.items.map(i=>[i.id,i.name,urlOf(i,'image')]),lang()]);
      if(shape!==structure){structure=shape;paintStrip()}
      active=fresh||!item(active)?next.start:active;
      if(fresh||JSON.stringify(before?.light)!==JSON.stringify(next.light)||before?.follow!==next.follow){
        light=target=M().unit(next.light);point=M().toPointer(next.light);source='default';
      }
      loaded='';
      paintActive();
      onScroll();paintLight();
    }).catch(err=>{console.error('[relight]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',()=>{if(mounted&&reduced.matches){cancelAnimationFrame(raf);raf=0;light=target;paintLight()}});

  window.RestaurantRelight=Object.freeze({
    refresh,
    select:id=>select(id,{announce:true}),
    flat:v=>mounted&&setFlat(v===undefined?!flat:v),
    /* mueve la luz como lo haría el cursor en (u,v) ∈ [-1,1] (para el Studio y la prueba) */
    pointAt(u,v){if(!mounted)return false;point={u,v};aim(M().fromPointer(u,v),'pointer');return true},
    spot(id){
      if(!mounted)return false;
      section.scrollIntoView({behavior:'instant',block:'start'});
      return select(id,{announce:true,focus:true});
    },
    mediaNamespace:()=>`project/relight/${brandSlug()}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const it=item(active);
      return {mounted:true,mode,active,loaded,hasMap,flat,source,moving:!!raf,
        light:{...light},target:{...target},point:{...point},
        words:refs.where.textContent,aria:refs.stage.getAttribute('aria-label')||'',
        card:{id:refs.card.dataset.lrDish||'',name:refs.name.textContent,price:refs.price.hidden?'':refs.price.textContent},
        demo:!refs.demo.hidden,noMap:!refs.nomap.hidden,
        image:it?urlOf(it,'image'):'',normal:it?urlOf(it,'normal'):'',photo:refs.photo.getAttribute('src')||'',
        canvas:{w:refs.canvas.width,h:refs.canvas.height},
        shadow:{x:refs.stage.style.getPropertyValue('--lr-sx'),y:refs.stage.style.getPropertyValue('--lr-sy'),o:refs.stage.style.getPropertyValue('--lr-so')},
        reduced:reduced.matches,coarse:coarse.matches,inView:section.classList.contains('is-in'),
        follow:settings.follow,title:settings.title,
        params:{relief:settings.relief,sheen:settings.sheen,roughness:settings.roughness,ambient:settings.ambient,shadow:settings.shadow,warmth:settings.light.warmth},
        items:settings.items.map(i=>({id:i.id,dishId:i.dishId,name:i.name,demo:i.demo,normal:!!i.normal}))};
    }
  });
  refresh();
})();
