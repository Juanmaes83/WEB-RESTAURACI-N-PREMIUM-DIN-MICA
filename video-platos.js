/* Vídeo de tus platos (M14) y La Reseña en Escena · motor (28/12/2026, lote A).
   De las fotos de la carta sale un MP4 corto para redes. Todo ocurre en el navegador del dueño: no se sube nada, no hay IA y no se inventa imagen.

   · Cada fotograma se dibuja a tamaño real (1080 × 1920…) y depende solo del segundo: paint(ctx,escena,t) pinta igual la vista previa y el archivo.
   · Mesas reales vistas desde arriba para los recortes cenitales, barra de noche para los platos vistos de frente y, si la foto trae fondo, llena el cuadro.
   · El plato no se retoca: ni color ni forma. Solo se mueve la cámara; el texto va sobre una sombra.
   · Un plato sin foto propia lleva escrito «Imagen orientativa» dentro del vídeo.
   · La reseña se copia entera: si no cabe, se avisa; nunca se recorta.
   · Sale en H.264. Si el navegador no sabe crearlo, se dice y no se entrega otro formato que Instagram rechazaría.
   DORMIDO: lo cargan video-platos.html y la pestaña del Studio solo con video-status encendido (VIDEO_PLATOS_TEST=1, nunca en Producción).
   Origen de cada movimiento y qué se rehizo: docs/VIDEO-DE-PLATOS.md */
(function(root){
  'use strict';
  if(root.VideoPlatos)return;
  const doc=root.document,A='assets/momentos/',G='assets/biblioteca/momentos-horas-grupos/',FPS=30;
  const FORMATS={vertical:{name:'Vertical',use:'Reels, historias y TikTok',w:1080,h:1920},retrato:{name:'Retrato',use:'Publicación de Instagram',w:1080,h:1350},cuadrado:{name:'Cuadrado',use:'Google y Facebook',w:1080,h:1080},horizontal:{name:'Horizontal',use:'Web, YouTube y la tele del local',w:1920,h:1080}};
  const TABLES={madera:{name:'Madera',src:A+'mesa.webp',ink:0},mantel:{name:'Mantel blanco',src:G+'mantel-dia.webp',ink:1},noche:{name:'Mantel azul noche',src:G+'mantel-noche.webp',ink:0},pizarra:{name:'Pizarra',src:A+'pizarra.webp',ink:0}};
  const BAR={tall:[A+'vela-fondo-alto.webp',.765],wide:[A+'vela-fondo-ancho.webp',.8]};
  /* each: segundos por plato; min y max: cuántos platos admite; top: solo recortes vistos desde arriba */
  const TEMPLATES={
    /* hold: tramos tranquilos, los únicos que se alargan o acortan al elegir duración · seen: cuándo se puede leer el nombre · first: cuántos platos quedan al elegirlo */
    turno:{name:'Un plato por turno',text:'La cámara recorre la mesa y para en cada plato, con su nombre y su precio.',min:1,max:10,each:2.7,hold:[[.76,2.06]],seen:[.2,2.2]},
    paseo:{name:'Paseo tranquilo',text:'Se acerca despacio a cada plato y funde con el siguiente.',min:1,max:10,each:3,hold:[[.82,2.48]],seen:[.35,2.75]},
    trailer:{name:'Tráiler',text:'Empieza pegada al detalle, se abre el cuadro y aparece el plato entero.',min:1,max:6,first:1,each:5.4,hold:[[3.5,5.3]],seen:[3,5.4]},
    golpe:{name:'Golpe de cine',text:'El plato no se mueve y la mesa se aleja debajo. Necesita una foto sin fondo, hecha desde arriba.',min:1,max:6,first:1,each:4.6,top:true,hold:[[3,4.5]],seen:[2.5,4.6]},
    dentro:{name:'Un plato dentro de otro',text:'Se entra en un plato y dentro está el siguiente.',min:2,max:10,each:2.6,hold:[[.62,1.74]],seen:[.25,1.95]},
    cambio:{name:'Antes y después',text:'Dos fotos en tiras, como los cromos que cambian al girarlos.',min:2,max:2,each:3.6,hold:[[.7,1.1],[2.4,3.5]],seen:[.35,1.5]}};
  /* k: cuánto dura cada plato si no se fija la duración · stay: cuánto puede quedarse un plato antes de dar otra vuelta */
  const PACES={normal:{name:'Normal',k:1,stay:5.5},tranquilo:{name:'Tranquilo',k:1.3,stay:8},agil:{name:'Ágil',k:.8,stay:3.5}},SECONDS=[6,10,15,30,60];
  /* Redes: formato, segundos que recomendamos NOSOTROS y tope publicado por cada red. Comprobado en su ayuda oficial el 28/12/2026; al cambiar algo, cambiar la fecha.
     Fuentes, una a una, en docs/VIDEO-DE-PLATOS.md */
  const CHECKED='28/12/2026',NETWORKS={
    reels:{name:'Instagram Reels',format:'vertical',seconds:15,max:180,note:'Los de más de 3 minutos no se recomiendan a gente nueva.'},
    historias:{name:'Historias de Instagram',format:'vertical',seconds:15,max:60},
    tiktok:{name:'TikTok',format:'vertical',seconds:15,max:3600},
    publicacion:{name:'Publicación de Instagram',format:'retrato',seconds:15,max:180,note:'Los de más de 3 minutos no se recomiendan a gente nueva.'},
    facebook:{name:'Facebook',format:'vertical',seconds:15,max:0},
    google:{name:'Ficha de Google',format:'cuadrado',seconds:15,max:30,mb:75},
    youtube:{name:'YouTube',format:'horizontal',seconds:30,max:900,note:'Con la cuenta verificada admite más.'},
    shorts:{name:'YouTube Shorts',format:'vertical',seconds:30,max:180},
    whatsapp:{name:'Estado de WhatsApp',format:'vertical',seconds:15,max:90},
    tele:{name:'La tele del local',format:'horizontal',seconds:30,max:0}};
  const REVIEW_MAX=320,SOURCES=['Google','Tripadvisor','TheFork','Libro de visitas','En persona'];
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),out=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  /* español e inglés: ver dos-idiomas.js. Lo que se escribe dentro del vídeo va en el idioma del vídeo; los avisos, en el de la página */
  const I=root.RestaurantIdiomas,T=(es,v,l)=>I.t(es,v,l);
  I.add({'Imagen orientativa':'Illustrative image','Antes':'Before','Después':'After','Un cliente':'A customer','Nos lo dijo en persona':'Told us in person','En nuestro libro de visitas':'From our guest book','Reseña en {s}':'Review on {s}',
    'Elige al menos un plato.':'Choose at least one dish.','Elige dos fotos.':'Choose two photos.','Elige al menos dos platos.':'Choose at least two dishes.','Este efecto necesita una foto sin fondo y hecha desde arriba. Elige otro plato u otro movimiento.':'This effect needs a photo with no background, taken from above. Choose another dish or another movement.',
    'Pega la reseña.':'Paste the review.','Tiene {n} letras y en un vídeo se leen bien {m}. Elige otra más corta: no la recortamos para no cambiar lo que dijo.':'It has {n} characters and a video reads well up to {m}. Choose a shorter one: we never trim it, so as not to change what was said.','Confirma que es real y que está entera.':'Confirm that it is real and complete.','Falta el permiso de quien la escribió.':'Permission from whoever wrote it is missing.'});
  const canvas=(w,h)=>{const c=doc.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

  /* ───────── fotos ───────── */
  const cache=new Map();
  function image(src){
    if(!cache.has(src)){const p=new Promise((ok,ko)=>{const i=new Image();if(/^https?:/i.test(src)&&!src.startsWith(root.location.origin))i.crossOrigin='anonymous';i.decoding='async';i.onload=()=>ok(i);i.onerror=()=>{cache.delete(src);ko(new Error('foto'))};i.src=src});cache.set(src,p)}
    return cache.get(src);
  }
  /* ¿recorte o foto con fondo? y, si es recorte, dónde está el plato y si se ve desde arriba (tan alto como ancho) */
  function look(img){
    const n=96,c=canvas(n,n),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,n,n);const d=x.getImageData(0,0,n,n).data,a=(i,j)=>d[(j*n+i)*4+3];
    if([a(1,1),a(n-2,1),a(1,n-2),a(n-2,n-2)].filter(v=>v>60).length>1)return {cut:false,w:img.naturalWidth,h:img.naturalHeight};
    let l=n,r=0,t=n,b=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(a(i,j)>90){l=Math.min(l,i);r=Math.max(r,i+1);t=Math.min(t,j);b=Math.max(b,j+1)}
    if(r<=l)return {cut:false,w:img.naturalWidth,h:img.naturalHeight};
    const W=img.naturalWidth/n,H=img.naturalHeight/n,q={x:l*W,y:t*H,w:(r-l)*W,h:(b-t)*H};return {cut:true,top:q.h/q.w>.86&&q.h/q.w<1.2,box:q,w:q.w,h:q.h};
  }
  const cover=(c,img,W,H,z=1,fx=.5,fy=.5)=>{const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,k=Math.max(W/iw,H/ih)*z,w=iw*k,h=ih*k;c.drawImage(img,(W-w)*fx,(H-h)*fy,w,h)};
  function dishLayer(img,q,size,u){
    const k=size/Math.max(q.w,q.h),w=q.w*k,h=q.h*k,pad=90*u,c=canvas(w+pad*2,h+pad*2),x=c.getContext('2d');x.imageSmoothingQuality='high';
    /* la luz de las mesas entra por arriba a la izquierda: sombra larga y suave más otra corta de contacto */
    for(const [blur,dx,dy,a] of [[60,22,34,.42],[14,5,8,.5]]){x.save();x.shadowColor=`rgba(8,5,3,${a})`;x.shadowBlur=blur*u;x.shadowOffsetX=dx*u;x.shadowOffsetY=dy*u;x.drawImage(img,q.x,q.y,q.w,q.h,pad,pad,w,h);x.restore()}
    return {c,w:c.width,h:c.height};
  }

  /* ───────── texto ───────── */
  const FONTS={rotunda:{name:'Rotunda',css:'"Barlow Condensed","Arial Narrow",sans-serif',load:'"Barlow Condensed"',w:700,lh:1},marca:{name:'La de tu web',css:'Georgia,serif',load:'',w:400,lh:1.08}};
  /* la hoja de letras tiene que haber llegado antes de medir: si no, el primer vídeo saldría con otra letra */
  let sheet=null;const letters=()=>sheet??=Promise.race([new Promise(ok=>{const l=doc.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Instrument+Sans:wght@400..600&display=swap';l.onload=l.onerror=ok;doc.head.append(l)}),new Promise(r=>setTimeout(r,4000))]);
  function wrap(x,text,max){const lines=[];let l='';for(const w of text.split(' ')){const n=l?l+' '+w:w;if(l&&x.measureText(n).width>max){lines.push(l);l=w}else l=n}if(l)lines.push(l);return lines}
  function fit(x,S,text,max,size,rows,min=34){let s=size,lines;for(;;){x.font=`${S.font.w} ${s}px ${S.font.css}`;lines=wrap(x,text,max);if(lines.length<=rows&&lines.every(l=>x.measureText(l).width<=max)||s<=min*S.u)break;s*=.94}return {s,lines}}
  const small=(S,s)=>`500 ${s*S.u}px "Instrument Sans",system-ui,sans-serif`;
  /* lo que tapan los botones de Instagram y TikTok se deja libre */
  const safe=S=>S.format==='vertical'?{l:80*S.u,r:150*S.u,t:270*S.u,b:430*S.u}:{l:76*S.u,r:76*S.u,t:76*S.u,b:84*S.u};
  /* antes del cierre el texto del plato se retira: nunca se pisan dos textos */
  const leave=S=>S.tail?1-seg(S.now,S.body-.4,S.body-.05):1;
  function shade(x,S,a,up){if(a<=0)return;
    if(up){const h=S.H*.5,g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(10,7,4,${.8*a})`);g.addColorStop(.55,`rgba(10,7,4,${.55*a})`);g.addColorStop(1,'rgba(10,7,4,0)');x.fillStyle=g;x.fillRect(0,0,S.W,h);return}
    const g=x.createLinearGradient(0,S.H*.42,0,S.H);g.addColorStop(0,'rgba(10,7,4,0)');g.addColorStop(.5,`rgba(10,7,4,${.62*a})`);g.addColorStop(1,`rgba(10,7,4,${.86*a})`);x.fillStyle=g;x.fillRect(0,S.H*.42,S.W,S.H*.58)}
  function label(x,S,d,a,rise=1){
    a*=leave(S);if(a<=0||!d.name)return;const m=safe(S),max=(S.format==='horizontal'?S.W*.31:S.W-m.l-m.r),f=fit(x,S,d.name,max,(S.format==='horizontal'?104:128)*S.u,3),lh=f.s*S.font.lh;
    x.save();x.globalAlpha=a;x.textBaseline='alphabetic';x.textAlign='left';const note=d.own?'':T('Imagen orientativa',null,S.lang),tall=(note?52:0)*S.u+(d.price?86*S.u:0)+(f.lines.length-1)*lh+f.s*.8;
    /* el plato visto de frente ocupa la parte baja: su nombre va arriba, y no tapa la comida */
    let y=(d.front?m.t+tall:S.H-m.b)+(1-out(rise))*46*S.u;
    x.fillStyle='#fff';if(note){x.font=small(S,30);x.fillText(note,m.l,y);y-=52*S.u}
    if(d.price){x.font=`${S.font.w} ${64*S.u}px ${S.font.css}`;x.fillStyle=S.accent;x.fillText(d.price,m.l,y);y-=86*S.u}
    x.fillStyle='#fff';x.font=`${S.font.w} ${f.s}px ${S.font.css}`;f.lines.slice().reverse().forEach((l,i)=>x.fillText(l,m.l,y-i*lh));x.restore();
  }
  /* cierre y portada: el nombre o el logotipo del local y una frase, sobre el plato en penumbra. big: título en grande en vez del nombre */
  function card(x,S,p,text,big,bare){
    if(p<=0)return;const a=out(p);x.save();x.fillStyle=`rgba(12,8,5,${.8*a})`;x.fillRect(0,0,S.W,S.H);x.globalAlpha=a;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';
    const max=S.W*.8,lines=[];let h=0;if(S.logo&&!big&&!bare){const k=Math.min(max*.6/S.logo.naturalWidth,S.H*.2/S.logo.naturalHeight);lines.push(['img',S.logo.naturalWidth*k,S.logo.naturalHeight*k]);h+=S.logo.naturalHeight*k+50*S.u}
    else if(big||S.brand&&!bare){const f=fit(x,S,big||S.brand,max,150*S.u,big?4:2);f.lines.forEach(l=>{lines.push(['big',l,f.s]);h+=f.s*S.font.lh})}
    if(text){x.font=small(S,50);wrap(x,text,max).slice(0,3).forEach((l,i)=>{lines.push(['small',l,i?64*S.u:92*S.u]);h+=i?64*S.u:92*S.u})}
    let y=S.H*.48-h/2+(1-a)*30*S.u;for(const [k,v,s] of lines){if(k==='img'){x.drawImage(S.logo,(S.W-v)/2,y,v,s);y+=s+50*S.u}else{y+=k==='big'?s*S.font.lh:s;x.font=k==='big'?`${S.font.w} ${s}px ${S.font.css}`:small(S,50);x.fillStyle=k==='big'?'#fff':'rgba(255,255,255,.88)';x.fillText(v,S.W/2,y)}}
    x.restore();
  }

  /* ───────── escena ───────── */
  const END=2.2,HEAD=1.8,FAST=1.6;
  /* de segundo real a segundo del movimiento, dentro de un plato: los pasos de cámara van siempre a su velocidad y solo cambia el tramo tranquilo.
     El tramo entra y sale con suavidad para que la cámara no dé un tirón. Si ni así cabe, se acelera todo por igual */
  function warp(l,real,E){
    const H=E.hold.reduce((n,[a,b])=>n+b-a,0),more=real-E.each;if(Math.abs(more)<1e-6)return l;if(-more>H*.6)return l*E.each/real;
    let at=0,t=l;for(const [a,b] of E.hold){const lead=a-at;if(t<=lead)return at+t;t-=lead;const h=b-a,h2=h+more*h/H;
      if(t<h2){const w=Math.min(.5,h2/3,h*.6),r=(h-w)/(h2-w),p=u=>u<w?r*u+(1-r)*w*(u/w-(u/w)**3+(u/w)**4/2):r*u+(1-r)*w/2;return a+(t<h2-w?p(t):h-p(h2-t))}t-=h2;at=b}
    return Math.min(E.each,at+t);
  }
  /* reparte los segundos: cuántas vueltas, cuánto cada plato y si da tiempo a leer (17 letras por segundo, como en los subtítulos) */
  function share(tpl,n,body,pace){
    const E=TEMPLATES[tpl],P=PACES[pace],one=tpl==='cambio';let slots=one?1:n;
    if(!body)return {slots,each:E.each*P.k};
    if(one){while(body/slots>P.stay*1.5&&body/(slots+2)>E.each*.85)slots+=2}
    else if(n>1){const r=Math.max(1,Math.min(Math.ceil(body/(n*P.stay)-.05),Math.floor(body/(n*E.each*.85))));slots=n*r}
    return {slots,each:body/slots};
  }
  const canUse=(tpl,dishes)=>{const E=TEMPLATES[tpl];if(dishes.length<E.min)return T(E.min===1?'Elige al menos un plato.':E.max===2?'Elige dos fotos.':'Elige al menos dos platos.');if(E.top&&!dishes.every(d=>d.top))return T('Este efecto necesita una foto sin fondo y hecha desde arriba. Elige otro plato u otro movimiento.');return ''};
  /* un valor desconocido vuelve siempre a lo seguro */
  const pick=(set,k,d)=>Object.hasOwn(set,k||'')?k:d;
  async function prepare(o){
    o={...o,format:pick(FORMATS,o.format,'vertical'),table:pick(TABLES,o.table,'madera'),font:pick(FONTS,o.font,'rotunda'),pace:pick(PACES,o.pace,'normal'),template:pick(TEMPLATES,o.template,'trailer')};
    const F=FORMATS[o.format],k=o.scale||1,W=Math.round(F.w*k),H=Math.round(F.h*k),u=Math.min(W,H)/1080,board=TABLES[o.table];
    const S={W,H,u,format:o.format,tpl:o.template,brand:txt(o.brand),closing:txt(o.closing),accent:/^#[0-9a-f]{6}$/i.test(o.accent||'')?o.accent:'#ffce7a',font:{...FONTS[o.font]},tags:(o.tags||[]).map(txt),logo:null,now:0,lang:['es','en'].includes(o.lang)?o.lang:I.lang()};
    if(o.font==='marca'&&txt(o.brandFont)){const n=txt(o.brandFont).replace(/["\\]/g,'');S.font.css=`"${n}",Georgia,serif`;S.font.load=`"${n}"`}
    await letters();await Promise.race([Promise.all([S.font.load&&`${S.font.w} 80px ${S.font.load}`,'500 40px "Instrument Sans"'].filter(Boolean).map(f=>doc.fonts.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
    if(o.logo)S.logo=await image(o.logo).catch(()=>null);
    const table=await image(board.src),vignette=canvas(W,H);{const x=vignette.getContext('2d'),g=x.createRadialGradient(W/2,H*.44,Math.min(W,H)*.5,W/2,H*.44,Math.hypot(W,H)*.56);g.addColorStop(0,'rgba(8,5,3,0)');g.addColorStop(1,`rgba(8,5,3,${board.ink?.26:.5})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
    S.vignette=vignette;S.table=canvas(W,H);{const x=S.table.getContext('2d');x.imageSmoothingQuality='high';if(H>W*1.2){x.translate(W/2,H/2);x.rotate(Math.PI/2);x.translate(-H/2,-W/2);cover(x,table,H,W)}else cover(x,table,W,H)}
    S.center=S.format==='horizontal'&&o.template!=='cambio'&&!o.review?.text?[.68,.5]:[.5,S.format==='vertical'?.395:.42];
    S.props=[];if(S.format!=='cuadrado')for(const [f,x,y,s,r] of S.format==='horizontal'?[['cenital-cubiertos',.43,.5,.62,0],['cenital-vela-encendida',.965,.1,.3,0]]:[['cenital-vela-encendida',.9,.07,.27,0]]){const i=await image(G+f+'.webp').catch(()=>null);if(i){const q={x:0,y:0,w:i.naturalWidth,h:i.naturalHeight};S.props.push({l:dishLayer(i,q,s*Math.min(W,H)*(f.endsWith('cubiertos')?1:1),u),x,y,r})}}
    S.dishes=await Promise.all(o.dishes.map(async d=>{
      const img=await image(d.src),q=look(img),r={name:txt(d.name),price:o.prices===false?'':txt(d.price),own:d.own===true,cut:q.cut,top:!!q.top,low:false,front:false,focus:[.5,.5]};
      if(q.cut&&q.top){const size=Math.min(W*(S.format==='vertical'?1.0:.86),H*(S.format==='horizontal'?.88:S.format==='vertical'?.6:.72));r.layer=dishLayer(img,q.box,size,u);r.low=Math.max(q.box.w,q.box.h)<size*.6}
      else if(q.cut){
        /* plato visto de frente: se posa en la barra de noche y a partir de ahí es una foto más */
        const [src,base]=S.H>S.W?BAR.tall:BAR.wide,c=canvas(W,H),x=c.getContext('2d'),bg=await image(src);x.imageSmoothingQuality='high';cover(x,bg,W,H,1,.5,1);
        const bk=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),by=H-bg.naturalHeight*bk*(1-base),w=Math.min(W*.86,H*.62*q.box.w/q.box.h),l=dishLayer(img,q.box,Math.max(w,w*q.box.h/q.box.w),u),floor=S.format==='horizontal'?by+H*.1:by+H*.045;
        x.drawImage(l.c,W*S.center[0]-l.w/2,floor-l.h+90*u);l.c.width=l.c.height=0;r.photo=c;r.front=S.format!=='horizontal';r.low=Math.max(q.box.w,q.box.h)<w*.6;
        /* al acercarse, la cámara busca el plato y no el centro del cuadro */
        r.focus=[S.center[0],(floor-l.h/2+90*u)/H].map(f=>clamp((f*1.9-.5)/.9));
      }else{r.photo=img;r.low=Math.max(W/q.w,H/q.h)>1.7}
      return r;
    }));
    const goal=clamp(Number(o.seconds)||0,0,120),quick=goal&&goal<=6;S.title=txt(o.title);S.head=o.cover===true&&(S.title||S.brand||S.logo)?quick?1.3:HEAD:0;S.end=o.ending!==false;S.tail=S.end&&(S.brand||S.logo)||S.closing?quick?FAST:END:0;
    const room=goal?Math.max(1,goal-S.head-S.tail):0;S.i=0;S.extra=0;S.late=[];S.tight=false;S.idle=false;
    if(o.review?.text){
      /* una reseña nunca va más deprisa de lo que se lee: si los segundos no llegan, el vídeo dura lo que haga falta y se avisa */
      S.review=review(S,o.review);S.tight=!!goal&&room<S.review.end-.05;if(goal&&room>S.review.end){S.idle=room>S.review.end*2.2;S.review=review(S,o.review,room-S.review.end)}S.body=S.review.end;
    }else{
      const q=share(o.template,S.dishes.length,room,o.pace),E=TEMPLATES[o.template],more=q.each-E.each,H=E.hold.reduce((n,[a,b])=>n+b-a,0);S.review=null;S.each=q.each;S.slots=q.slots;S.seq=o.template==='cambio'?S.dishes:Array.from({length:q.slots},(_,i)=>S.dishes[i%S.dishes.length]);S.body=q.each*q.slots;
      /* segundos que se ve cada nombre, frente a los que pide */
      S.seen=-more>H*.6?(E.seen[1]-E.seen[0])*q.each/E.each:E.seen[1]-E.seen[0]+Math.min(0,more)+Math.max(0,more)*(E.hold[0][1]-E.hold[0][0])/H;
      if(o.template!=='cambio')S.late=S.dishes.map((d,i)=>d.name&&S.seen+.05<Math.max(1,(d.name.length+d.price.length)/17)?i:-1).filter(i=>i>=0);
      S.idle=S.dishes.length===1&&S.each>12;
    }
    S.duration=goal&&!S.tight?goal:S.head+S.body+S.tail;S.frames=Math.round(S.duration*FPS);
    return S;
  }
  /* un plato en su sitio. z: cercanía del plato · zt: cercanía de la mesa · x,y: paneo en fracciones del cuadro */
  function place(x,S,d,{z=1,zt=z,px=0,py=0,flip=false}={},slot=-1){
    const {W,H}=S,[cx,cy]=S.center;if(slot>=0&&slot===S.i){z*=1+S.extra;zt*=1+S.extra}
    if(d.photo){const iw=d.photo.naturalWidth||d.photo.width,ih=d.photo.naturalHeight||d.photo.height,k=Math.max(W/iw,H/ih)*Math.max(1,z),w=iw*k,h=ih*k,fx=clamp(d.focus[0]-px),fy=clamp(d.focus[1]-py);x.drawImage(d.photo,(W-w)*fx,(H-h)*fy,w,h);return}
    /* la mesa nunca enseña el borde: por debajo de 1 se repite en espejo */
    x.save();x.translate(W*cx,H*cy);x.scale(zt,zt);x.translate(-W*cx+px*W,-H*cy+py*H);const n=zt<1||px||py?1:0;
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){x.save();x.translate(i*W,j*H);if(!!(i%2)!==flip){x.translate(W,0);x.scale(-1,1)}if(j%2){x.translate(0,H);x.scale(1,-1)}x.drawImage(S.table,0,0,W+1,H+1);x.restore()}
    x.restore();
    for(const p of S.props){const s=zt,X=W*cx+(p.x*W-W*cx+px*W)*s,Y=H*cy+(p.y*H-H*cy+py*H)*s;x.drawImage(p.l.c,X-p.l.w*s/2,Y-p.l.h*s/2,p.l.w*s,p.l.h*s)}
    x.drawImage(d.layer.c,W*(cx+px*z)-d.layer.w*z/2,H*(cy+py*z)-d.layer.h*z/2,d.layer.w*z,d.layer.h*z);
  }
  /* suelta los lienzos de una escena que ya no se usa. Safari tiene un tope de memoria para lienzos y no espera a que se limpien solos */
  function free(S){if(!S||S.freed)return;S.freed=true;for(const c of [S.vignette,S.table,S.mask,...(S.pair||[]),...S.props.map(p=>p.l.c),...S.dishes.flatMap(d=>[d.layer?.c,d.photo])])if(c instanceof root.HTMLCanvasElement)c.width=c.height=0}
  const vig=(x,S)=>x.drawImage(S.vignette,0,0);

  /* ───────── movimientos ───────── */
  const PAINT={
    turno(x,S,t){
      const n=S.seq.length,E=TEMPLATES.turno.each,M=.62,i=clamp(Math.floor(t/E+1e-9),0,n-1),l=t-i*E,go=i<n-1?io(seg(l,E-M,E)):0,pos=i+go;
      for(let k=Math.max(0,i);k<=Math.min(n-1,i+1);k++){const off=k-pos;if(Math.abs(off)>=1)continue;x.save();x.beginPath();x.rect(off*S.W-1,0,S.W+2,S.H);x.clip();x.translate(off*S.W,0);const own=clamp(t-k*E+M,0,E+M);place(x,S,S.seq[k],{z:1+own*.012,zt:1+own*.012,flip:k%2===1},k);x.restore()}
      vig(x,S);const a=out(seg(l,i?0:.25,i?.35:.6))*(i<n-1?1-seg(l,E-M,E-M*.55):1);shade(x,S,a,S.seq[i].front);label(x,S,S.seq[i],a,seg(l,i?0:.25,i?.45:.75));
    },
    paseo(x,S,t){
      const n=S.seq.length,E=TEMPLATES.paseo.each,X=.5,i=clamp(Math.floor(t/E+1e-9),0,n-1),l=t-i*E,dir=k=>k%2?-1:1,cam=(k,s)=>({z:1.02+s*.05,zt:1.02+s*.034,px:dir(k)*(s-1.5)*.012,py:(1.5-s)*.006});
      place(x,S,S.seq[i],cam(i,l+(i?X:0)),i);if(i<n-1&&l>E-X){x.save();x.globalAlpha=seg(l,E-X,E);place(x,S,S.seq[i+1],cam(i+1,l-(E-X)));x.restore()}
      vig(x,S);const a=Math.min(seg(l,.15,.6),i<n-1?1-seg(l,E-X,E-.1):1);shade(x,S,a,S.seq[i].front);label(x,S,S.seq[i],a,seg(l,.15,.8));
    },
    /* con varios platos, el tráiler y el golpe cambian de plato por corte */
    trailer(x,S,t){
      const E=TEMPLATES.trailer.each,i=Math.min(S.seq.length-1,Math.floor(t/E+1e-9)),d=S.seq[i];t-=i*E;const p=io(seg(t,.5,3)),z=mix(1.9,1,p)+Math.max(0,t-3)*.012+Math.min(t,.5)*.03;place(x,S,d,{z,zt:mix(1.55,1,p)+Math.max(0,t-3)*.008,py:mix(.03,0,p)},i);vig(x,S);
      const bar=S.H*(S.format==='vertical'?.2:.13)*(1-io(seg(t,1.1,2.9)));x.fillStyle='#000';x.fillRect(0,0,S.W,bar);x.fillRect(0,S.H-bar,S.W,bar+1);const a=seg(t,2.7,3.3);shade(x,S,a,d.front);label(x,S,d,a,seg(t,2.7,3.5));
    },
    golpe(x,S,t){
      /* zoom de retroceso: el plato conserva su tamaño y la mesa cambia de escala debajo */
      const E=TEMPLATES.golpe.each,i=Math.min(S.seq.length-1,Math.floor(t/E+1e-9)),d=S.seq[i];t-=i*E;const p=io(seg(t,.35,2.6));place(x,S,d,{z:1+p*.03,zt:mix(2.8,1,p)},i);vig(x,S);const a=seg(t,2.2,2.8);shade(x,S,a,d.front);label(x,S,d,a,seg(t,2.2,3));
    },
    dentro(x,S,t){
      const n=S.seq.length,E=TEMPLATES.dentro.each,M=.85,i=clamp(Math.floor(t/E+1e-9),0,n-1),l=t-i*E,g=i<n-1?seg(l,E-M,E):0,e=g*g*(3-2*g);
      place(x,S,S.seq[i],{z:(1+l*.02)*Math.pow(6,e*g),zt:(1+l*.02)*Math.pow(6,e*g)},i);
      if(g>0){/* el siguiente crece en el centro del plato, dentro de un círculo que se abre */
        const [cx,cy]=S.center,r=Math.hypot(S.W,S.H)*.62*Math.pow(e,1.5)+1,c=S.mask??=canvas(S.W,S.H),m=c.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,S.W,S.H);place(m,S,S.seq[i+1],{z:mix(.42,1,e),zt:mix(.62,1,e)});
        const h=m.createRadialGradient(S.W*cx,S.H*cy,r*.55,S.W*cx,S.H*cy,r);h.addColorStop(0,'#000');h.addColorStop(1,g>=1?'#000':'transparent');m.globalCompositeOperation='destination-in';m.fillStyle=h;m.fillRect(0,0,S.W,S.H);x.save();x.globalAlpha=seg(g,.12,.5);x.drawImage(c,0,0);x.restore()}
      vig(x,S);const a=Math.min(seg(l,i?.05:.25,i?.4:.6),i<n-1?1-seg(l,E-M,E-M*.6):1);shade(x,S,a,S.seq[i].front);label(x,S,S.seq[i],a,seg(l,.05,.6));
    },
    cambio(x,S,t){
      /* tiras verticales: cada una enseña una foto u otra según el ángulo, y el giro va de lado a lado */
      const N=S.format==='horizontal'?36:24,w=S.W/N,L=S.pair??=[0,1].map(k=>{const c=canvas(S.W,S.H),m=c.getContext('2d');place(m,S,S.dishes[k]);vig(m,S);return c}),E=TEMPLATES.cambio.each,i=Math.min(S.slots-1,Math.floor(t/E+1e-9)),back=i%2;t-=i*E;const turn=io(seg(t,1.1,2.3)),z=1+(back?E-t:t)*.008,[from,to]=back?[1,0]:[0,1];
      x.save();x.translate(S.W/2,S.H/2);x.scale(z,z);x.translate(-S.W/2,-S.H/2);x.drawImage(L[from],0,0);
      for(let i=0;i<N;i++){const p=clamp(turn*1.7-i/N*.7);if(p<=0)continue;const s=p*w;x.drawImage(L[to],i*w,0,s,S.H,i*w,0,s+.6,S.H);if(p<1){const g=x.createLinearGradient(i*w,0,i*w+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(clamp(p,.01,.99),`rgba(255,255,255,${.2*Math.sin(Math.PI*p)})`);g.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=g;x.fillRect(i*w,0,w+.6,S.H)}}
      x.restore();const late=turn>.5,k=late?to:from,a=late?seg(t,1.75,2.2):Math.min(i?1:seg(t,.15,.5),1-seg(t,1.35,1.65));shade(x,S,Math.max(a,(i?1:seg(t,.15,.5))*.8));label(x,S,{name:S.tags[k]||T(k?'Después':'Antes',null,S.lang),price:'',own:S.dishes[k].own,front:false},a,late?seg(t,1.75,2.4):i?1:seg(t,.15,.7));
    }};

  /* ───────── La Reseña en Escena ───────── */
  /* muelle amortiguado con fórmula cerrada: la palabra cae, se pasa un poco y se asienta; igual en cada fotograma se pinte cuando se pinte */
  const spring=t=>t<=0?0:1-Math.exp(-9*t)*(Math.cos(15*t)+.6*Math.sin(15*t));
  function pagesOf(text){
    const pages=[];let p=[],n=0;
    for(const w of text.split(' ')){
      p.push(w);n+=w.length+1;
      if(/[.!?…]["»”)]*$/.test(w)&&n>=24||/[,;:]$/.test(w)&&n>=40){pages.push(p);p=[];n=0}
      /* si hay que cortar a media frase, la página no acaba en «de», «la» o «que» */
      else if(n>=70){let k=p.length;while(k>3&&p[k-1].length<4)k--;pages.push(p.slice(0,k));p=p.slice(k);n=p.join(' ').length}
    }
    if(p.length){const last=pages[pages.length-1];if(last&&p.length<3&&last.join(' ').length+p.join(' ').length<84)last.push(...p);else pages.push(p)}
    return pages;
  }
  /* extra: segundos de más, repartidos entre las páginas y el final */
  function review(S,o,extra=0){
    const text=txt(o.text),x=canvas(4,4).getContext('2d'),m=safe(S),max=S.W-m.l-m.r,top=S.format==='vertical'?m.t+40*S.u:m.t,room=S.H-top-m.b;let t=.35;
    const parts=pagesOf('“'+text+'”'),add=extra/(parts.length+1),list=parts.map(words=>{
      const f=fit(x,S,words.join(' '),max,(S.format==='vertical'?168:S.format==='horizontal'?150:140)*S.u,S.format==='vertical'?6:4,56),lh=f.s*Math.max(1.02,S.font.lh);x.font=`${S.font.w} ${f.s}px ${S.font.css}`;
      const y0=top+Math.max(0,(room-f.lines.length*lh)*(S.format==='vertical'?.32:.5))+f.s*.86,gap=x.measureText(' ').width,items=[];
      f.lines.forEach((l,j)=>{let X=m.l;for(const w of l.split(' ')){items.push({w,x:X,y:y0+j*lh});X+=x.measureText(w).width+gap}});
      const step=.17,start=t,hold=Math.max(1,items.length*.13)+add;items.forEach((q,i)=>{q.t=start+i*step});t=start+items.length*step+hold+.28;return {items,size:f.s,start,end:t}});
    return {text,author:txt(o.author),source:txt(o.source),pages:list,reveal:t,end:t+3+add};
  }
  PAINT.resena=(x,S,t)=>{
    const R=S.review,p=seg(t,R.reveal-.25,R.reveal+.55),z=1.04+Math.min(t,R.reveal)*.006;place(x,S,S.dishes[0],{z:mix(z,1.02,io(p)),zt:mix(z,1.02,io(p))});vig(x,S);
    /* mientras se lee, el plato queda en penumbra; al final se enciende la luz y se ve de quién es la frase */
    x.fillStyle=`rgba(12,8,5,${.68*(1-io(p))})`;x.fillRect(0,0,S.W,S.H);
    for(const g of R.pages){if(t<g.start||t>=g.end)continue;const off=seg(t,g.end-.28,g.end);x.save();x.font=`${S.font.w} ${g.size}px ${S.font.css}`;x.fillStyle='#fff';x.textBaseline='alphabetic';x.textAlign='left';
      for(const q of g.items){const s=spring(t-q.t),a=seg(t,q.t,q.t+.1)*(1-off);if(a<=0)continue;x.globalAlpha=a;x.fillText(q.w,q.x,q.y-(1-s)*150*S.u-off*40*S.u)}x.restore()}
    const a=seg(t,R.reveal+.2,R.reveal+.8)*leave(S);if(a>0){shade(x,S,a);const m=safe(S);x.save();x.globalAlpha=a;x.textAlign='left';let y=S.H-m.b;x.fillStyle='rgba(255,255,255,.9)';x.font=small(S,40);
      if(!S.dishes[0].own){x.font=small(S,30);x.fillText(T('Imagen orientativa',null,S.lang),m.l,y);y-=54*S.u;x.font=small(S,40)}if(R.source){x.fillText(R.source==='En persona'?T('Nos lo dijo en persona',null,S.lang):R.source==='Libro de visitas'?T('En nuestro libro de visitas',null,S.lang):T('Reseña en {s}',{s:R.source},S.lang),m.l,y);y-=62*S.u}
      const f=fit(x,S,R.author||T('Un cliente',null,S.lang),S.W-m.l-m.r,120*S.u,2);x.fillStyle='#fff';x.font=`${S.font.w} ${f.s}px ${S.font.css}`;f.lines.slice().reverse().forEach((l,i)=>x.fillText(l,m.l,y-i*f.s*S.font.lh));x.restore()}
  };
  /* longitud, que sea real y permiso de quien la escribió: sin las tres cosas no hay vídeo */
  function reviewProblem(r){const t=txt(r?.text);if(!t)return T('Pega la reseña.');if(t.length>REVIEW_MAX)return T('Tiene {n} letras y en un vídeo se leen bien {m}. Elige otra más corta: no la recortamos para no cambiar lo que dijo.',{n:t.length,m:REVIEW_MAX});if(!r.real)return T('Confirma que es real y que está entera.');if(!r.permission)return T('Falta el permiso de quien la escribió.');return ''}

  function paint(x,S,t){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#0c0805';x.fillRect(0,0,S.W,S.H);t=clamp(t,0,S.duration);const b=clamp(t-S.head,0,S.body);S.now=b;
    if(S.review)PAINT.resena(x,S,b);
    else{const E=TEMPLATES[S.tpl],i=S.i=Math.min(S.slots-1,Math.floor(b/S.each+1e-9)),l=Math.max(0,b-i*S.each),w=warp(l,S.each,E);/* si el plato se queda más rato, la cámara no se para del todo */S.extra=Math.min(.1,Math.max(0,l-w)*.007);PAINT[S.tpl](x,S,i*E.each+Math.min(w,E.each-1e-7))}
    if(S.head&&t<S.head)card(x,S,1-seg(t,S.head-.45,S.head),S.title?S.brand:'',S.title);if(S.tail)card(x,S,seg(t-S.head,S.body-.1,S.body+.45),S.closing,'',!S.end)}

  /* ───────── archivo ───────── */
  const CODECS=['avc1.640028','avc1.4d0028','avc1.42e028'],RATE=10e6;
  async function support(W=1080,H=1920){
    if(typeof root.VideoEncoder!=='function'||typeof root.VideoFrame!=='function')return null;
    /* por programa primero: da el rango de color normal de vídeo (yuv420p), el que mejor leen las redes; la tarjeta gráfica, de reserva */
    for(const hardwareAcceleration of ['prefer-software','no-preference'])for(const codec of CODECS){const c={codec,width:W,height:H,bitrate:RATE,framerate:FPS,latencyMode:'quality',hardwareAcceleration,avc:{format:'avc'}};try{if((await root.VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}
    return null;
  }
  async function encode(S,config,{onProgress,signal,audio}={}){
    const c=canvas(S.W,S.H),x=c.getContext('2d',{alpha:false}),chunks=[];let meta=null,fail=null;
    const enc=new root.VideoEncoder({output(k,m){const data=new Uint8Array(k.byteLength);k.copyTo(data);if(m?.decoderConfig)meta=m.decoderConfig;chunks.push({data,pts:k.timestamp,dur:k.duration||1e6/FPS,key:k.type==='key'})},error(e){fail=e}});
    try{
      enc.configure(config);
      for(let i=0;i<S.frames;i++){
        if(signal?.aborted)throw new DOMException('Cancelado','AbortError');if(fail)throw fail;
        if(S.paint){const p=S.paint(x,i/FPS);if(p?.then)await p}else paint(x,S,i/FPS);const f=new root.VideoFrame(c,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:i%(FPS*2)===0});f.close();
        /* se deja respirar a la página y no se amontonan fotogramas en memoria */
        while(enc.encodeQueueSize>6&&!fail&&!signal?.aborted)await new Promise(r=>setTimeout(r,4));
        if(i%4===3){onProgress?.((i+1)/S.frames);await new Promise(r=>setTimeout(r))}
      }
      await enc.flush();if(fail)throw fail;
    }finally{if(enc.state!=='closed')enc.close();c.width=c.height=0}
    const d=meta?.description,avcC=d?new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0)):null;
    return root.VideoPlatosMp4.mp4({width:S.W,height:S.H,avcC,color:meta?.colorSpace,chunks,audio});
  }
  /* S: la escena de prepare(), o cualquier otra con {W,H,frames,paint(x,segundos)} (el Taller de Animaciones) */
  async function render(S,music,{onProgress,signal}={}){
    const config=await support(S.W,S.H);if(!config)throw Object.assign(new Error('sin H.264'),{code:'h264'});
    /* la música se prepara antes que la imagen: si falla, se sabe enseguida y no se entrega un vídeo mudo sin decirlo */
    let audio=null;if(music){const N=root.VideoPlatosSonido,c=await N?.support();if(!c)throw Object.assign(new Error('sin AAC'),{code:'aac'});try{audio=await N.encode(await N.render(music,S.frames/FPS),c,{signal})}catch(e){throw e?.name==='AbortError'?e:Object.assign(new Error('música'),{code:'musica'})}}
    let bytes;try{bytes=await encode(S,config,{onProgress,signal,audio})}catch(e){/* hay equipos que aceptan la configuración y luego fallan: segundo intento por el otro camino */
      if(e?.name==='AbortError')throw e;bytes=await encode(S,{...config,hardwareAcceleration:config.hardwareAcceleration==='prefer-software'?'no-preference':'prefer-software'},{onProgress,signal,audio})}
    onProgress?.(1);return {blob:new Blob([bytes],{type:'video/mp4'}),width:S.W,height:S.H,duration:S.frames/FPS,frames:S.frames,sound:!!audio};
  }
  async function make(o,how){const S=await prepare({...o,scale:1});try{return await render(S,o.music,how)}finally{free(S)}}
  const makeScene=(scene,music,how)=>render({W:scene.W,H:scene.H,frames:Math.round(scene.duration*FPS),paint:scene.paint},music,how);
  const slug=s=>txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
  const fileName=o=>[slug(o.brand),o.review?.text?(o.lang==='en'?'review':'resena'):slug(o.dishes?.[0]?.name),o.format].filter(Boolean).join('-')+'.mp4';
  /* el servidor decide; cualquier duda, apagado */
  let asked=null;const serverOn=()=>asked??=root.fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:root.RestaurantLocal?.id()||'00000000-0000-4000-8000-000000000000',action:'video-status'})}).then(async r=>{const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}).catch(()=>false);
  root.VideoPlatos=Object.freeze({FORMATS,NETWORKS,CHECKED,PACES,SECONDS,TABLES,TEMPLATES,FONTS,SOURCES,REVIEW_MAX,FPS,prepare,paint,free,make,makeScene,support,canUse,reviewProblem,pagesOf,look,image,letters,fileName,serverOn,txt,kit:Object.freeze({wrap,safe,small})});
})(window);
