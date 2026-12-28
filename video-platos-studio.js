/* Vídeo de tus platos (M14) y La Reseña en Escena · la parte que usa el dueño (28/12/2026, lote A).
   Un solo panel para la pestaña del Studio y para video-platos.html: elegir platos o pegar una reseña, ver el vídeo y descargarlo.
   No guarda nada en el proyecto ni sube nada: las fotos sueltas, la música y la reseña viven en esta pestaña y se van al cerrarla.
   Sin las casillas de permiso no hay vídeo. Una reseña se copia tal cual y se avisa si no cabe.
   DORMIDO: solo se descarga con el Studio abierto y video-status encendido (VIDEO_PLATOS_TEST=1, nunca en Producción). Ver docs/VIDEO-DE-PLATOS.md */
(function(){
  'use strict';
  const V=window.VideoPlatos,N=window.VideoPlatosSonido,I=window.RestaurantIdiomas;if(!V||!N||!I||window.RestaurantVideoStudio)return;const t=I.t;
  const C=()=>window.RestaurantStudioConfig,el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},R=':is(#studio,.vps-page) .vps';
  const css=`
  ${R}{font:15px/1.45 system-ui;color:var(--studio-ink,#151512)}${R} h4{font:400 24px/1.15 var(--serif,Georgia,serif);letter-spacing:0;text-transform:none;margin:28px 0 8px;color:inherit}${R} p{margin:0 0 10px;max-width:62ch;font:inherit;color:inherit}
  ${R} .vps-note{padding:10px 12px;background:var(--studio-bg,#f3efe6)}
  ${R} .vps-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:0 0 12px}
  ${R} label{display:flex;flex-direction:row;gap:10px;align-items:center;width:auto;min-height:44px;margin:0;font:15px/1.35 system-ui;letter-spacing:0;text-transform:none;color:inherit}
  ${R} label.vps-f{flex-direction:column;align-items:stretch;gap:4px;flex:1 1 200px;min-width:0;min-height:0}
  ${R} input[type=checkbox]{width:22px;height:22px;margin:0;flex:none}
  ${R} input[type=text],${R} input[type=number],${R} select,${R} textarea{font:16px/1.4 system-ui;min-height:44px;width:100%;min-width:0;margin:0;padding:10px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:#fff;color:var(--studio-ink,#151512);box-sizing:border-box}
/* Safari de Mac no respeta la altura mínima de un desplegable suyo: se quita su aspecto y se pone la flecha */
${R} select{appearance:none;-webkit-appearance:none;min-height:44px;padding-right:38px;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-size:7px 7px;background-position:right 20px center,right 13px center;background-repeat:no-repeat}
  ${R} textarea{min-height:120px;resize:vertical}
  ${R} .vps-btn{font:600 15px/1.2 system-ui;min-height:44px;padding:0 16px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:transparent;color:var(--studio-ink,#151512);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;box-sizing:border-box}
  ${R} .vps-btn[aria-pressed=true],${R} .vps-btn.vps-main{background:var(--studio-ink,#151512);color:#fff}${R} .vps-btn:disabled{opacity:.45;cursor:default}
  ${R} .vps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
  ${R} .vps-pick{display:flex;flex-direction:column;justify-content:flex-start;width:100%;text-align:left;padding:11px 12px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:#fff;color:var(--studio-ink,#151512);font:14px/1.35 system-ui;cursor:pointer;margin:0}${R} .vps-pick b{display:block;font-weight:600;font-size:15px}
  ${R} .vps-pick[aria-pressed=true]{background:var(--studio-ink,#151512);color:#fff}
  ${R} .vps-dishes{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;max-height:348px;overflow:auto;padding:3px}
  ${R} .vps-dish{position:relative;display:flex;flex-direction:column;justify-content:flex-start;padding:0 0 8px;border:1px solid var(--studio-line,#d6cfc1);border-radius:0;background:#fff;color:var(--studio-ink,#151512);font:13px/1.25 system-ui;text-align:left;cursor:pointer;margin:0;min-width:0}
  ${R} .vps-dish img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:var(--studio-line,#d6cfc1)}${R} .vps-dish span{padding:7px 8px 0;overflow-wrap:anywhere}
  ${R} .vps-dish[aria-pressed=true]{outline:3px solid var(--studio-ink,#151512);outline-offset:-1px}${R} .vps-dish i{position:absolute;left:0;top:0;min-width:28px;height:28px;display:grid;place-items:center;background:var(--studio-ink,#151512);color:#fff;font:600 15px/1 system-ui}
  ${R} .vps-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:0 32px}${R} .vps-cols>*{min-width:0}${R} .vps-form>.vps-row:first-child{margin-top:18px}${R} .vps-dishes+.vps-row,${R} .vps-grid+.vps-row,${R} .vps-grid+label{margin-top:12px}${R} .vps-formats{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}${R} .vps-end{margin-top:14px}
  ${R} .vps-view canvas,${R} .vps-view video{display:block;max-width:100%;max-height:56vh;margin:0 auto;background:#0c0805}
  ${R} .vps-play{justify-content:center;margin-top:10px;flex-wrap:nowrap}${R} .vps-play input[type=range]{flex:1 1 auto;min-width:0;max-width:320px;height:44px;margin:0;accent-color:var(--studio-ink,#151512)}
  ${R} .vps-f input[type=range]{height:44px;margin:0;width:100%;accent-color:var(--studio-ink,#151512)}${R} .vps-secs{gap:8px}${R} .vps-secs .vps-btn{flex:1 0 auto;justify-content:center}${R} li.vps-warn{font-weight:600}
  ${R} [hidden]{display:none!important}${R} .vps-why{padding:26px 18px;margin:0;max-width:none;background:var(--studio-line,#d6cfc1);font-weight:600}
  ${R} progress{width:100%;height:10px;accent-color:var(--studio-ink,#151512)}${R} .vps-say{min-height:1.45em;font-weight:600}
  ${R} ul{margin:0 0 12px;padding:0 0 0 20px;max-width:62ch}${R} li{margin:0 0 4px}
  ${R} button:focus-visible,${R} a:focus-visible,${R} input:focus-visible,${R} select:focus-visible,${R} textarea:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
  @media (min-width:980px){.vps-page .vps .vps-cols{grid-template-columns:minmax(0,1.25fr) minmax(300px,1fr)}.vps-page .vps .vps-view{grid-column:2;grid-row:1/3;position:sticky;top:16px;align-self:start}.vps-page .vps .vps-view canvas{max-height:78vh}.vps-page .vps .vps-form>.vps-row:first-child{margin-top:0}}`;
  /* inglés de este panel; la clave es la frase en español */
  I.add({
    'Momento del vídeo':'Moment of the video',
    'Tus platos':'Your dishes',
    'Una reseña':'A review',
    'Crear vídeo':'Create video',
    'La reseña':'The review',
    'Pega una reseña que te hayan escrito de verdad, entera y sin cambiar ni una palabra.':'Paste a review someone really wrote about you, complete and without changing a single word.',
    'Lo que escribió':'What they wrote',
    'Nombre, como quiera aparecer':'Name, as they want it to appear',
    'Dónde la dejó':'Where they left it',
    'Google':'Google',
    'Tripadvisor':'Tripadvisor',
    'TheFork':'TheFork',
    'Libro de visitas':'Guest book',
    'En persona':'In person',
    'Es una reseña real y está entera':'It is a real review and it is complete',
    'Quien la escribió me ha dado permiso para usarla en un vídeo':'Whoever wrote it has given me permission to use it in a video',
    'Movimiento':'Movement',
    'Foto suelta':'Loose photo',
    'El plato que se ve detrás':'The dish shown behind',
    'Elige un plato':'Choose a dish',
    'Elige dos fotos, en orden':'Choose two photos, in order',
    'Elige hasta {n} platos, en orden':'Choose up to {n} dishes, in order',
    'Tu carta aún no tiene fotos. Sube una para empezar.':'Your menu has no photos yet. Upload one to start.',
    'Subir otra foto':'Upload another photo',
    'Solo para este vídeo. No se guarda.':'Only for this video. It is not saved.',
    'Sin foto en tu carta: {l} y {n} más.':'No photo on your menu: {l} and {n} more.',
    'Sin foto en tu carta: {l}.':'No photo on your menu: {l}.',
    'Formato':'Format',
    'Aspecto':'Look',
    'Mesa':'Table',
    'Letra':'Typeface',
    'Idioma del vídeo':'Video language',
    'Texto de la primera foto':'Text for the first photo',
    'Texto de la segunda foto':'Text for the second photo',
    'Frase final, si quieres':'Closing line, if you like',
    'Enseñar los precios':'Show prices',
    'Las fotos son mías o tengo permiso para usarlas':'The photos are mine or I have permission to use them',
    'Elige el plato que se ve detrás.':'Choose the dish shown behind.',
    'Confirma que puedes usar las fotos.':'Confirm that you may use the photos.',
    'Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.':'This browser cannot create MP4 videos for social media. Open this page in an up-to-date Chrome, Edge or Safari.',
    'Pega la reseña y la verás aquí.':'Paste the review and you will see it here.',
    'Preparando la vista previa…':'Preparing the preview…',
    'Pausa':'Pause',
    'Ver':'Play',
    '{w} × {h}, {s} segundos.':'{w} × {h}, {s} seconds.',
    'Dentro del vídeo se lee «{x}» en {l}: no es una foto tuya.':'The video says “{x}” on {l}: it is not your own photo.',
    'la foto suelta':'the loose photo',
    'La foto es pequeña y puede verse borrosa: {l}.':'The photo is small and may look blurry: {l}.',
    'Vista previa: {l}':'Preview: {l}',
    '¿Dónde lo vas a poner?':'Where will you post it?',
    'Al elegir, se ponen el formato y los segundos que recomendamos. Luego puedes cambiarlos.':'Choosing one sets the format and the length we recommend. You can change them afterwards.',
    'Instagram Reels':'Instagram Reels','Historias de Instagram':'Instagram stories','TikTok':'TikTok','Facebook':'Facebook','Ficha de Google':'Google Business Profile','YouTube':'YouTube','YouTube Shorts':'YouTube Shorts','Estado de WhatsApp':'WhatsApp status','La tele del local':'The TV at your venue',
    'Los de más de 3 minutos no se recomiendan a gente nueva.':'Videos over 3 minutes are not recommended to new people.','Con la cuenta verificada admite más.':'A verified account allows more.',
    '{f}, {n} segundos':'{f}, {n} seconds','Duración':'Length','{n} segundos':'{n} seconds','{n} minutos':'{n} minutes','La justa':'Just enough',
    '{r} admite hasta {n}. Límite comprobado en su ayuda oficial el {d}.':'{r} allows up to {n}. Limit checked in its official help on {d}.','{r} no pone un máximo de duración (comprobado el {d}).':'{r} sets no maximum length (checked on {d}).','En la tele del local no hay límite: el vídeo se puede repetir solo.':'There is no limit on your venue TV: the video can loop.',
    '{r} admite hasta {n} y este vídeo dura {s}. Elige menos segundos, menos platos o una reseña más corta.':'{r} allows up to {n} and this video lasts {s}. Choose a shorter length, fewer dishes or a shorter review.',
    'No da tiempo a leer bien: {l}. Elige más segundos o menos platos.':'There is not enough time to read: {l}. Choose a longer video or fewer dishes.','La reseña necesita {n} segundos para leerse entera, así que el vídeo durará eso.':'The review needs {n} seconds to be read in full, so the video will last that long.','Son muchos segundos para tan poco. Añade platos o elige menos tiempo.':'That is a long time for so little. Add dishes or choose a shorter length.',
    'Ritmo':'Pace','Normal':'Normal','Tranquilo':'Calm','Ágil':'Brisk','Orden':'Order','Como los he elegido':'As I chose them','Al revés':'Reversed','Del precio más bajo al más alto':'From lowest to highest price','Del precio más alto al más bajo':'From highest to lowest price',
    'Portada y cierre':'Opening and ending','Empezar con una portada':'Start with an opening card','Título de la portada, si quieres':'Opening title, if you like','Cerrar con tu logotipo o tu nombre':'End with your logo or your name',
    'Música':'Music','Sin música':'No music','Puedes añadirla al publicar':'You can add it when you post','Sobremesa':'After dinner','Piano eléctrico y contrabajo, tranquila':'Electric piano and double bass, calm','Terraza':'Terrace','Guitarra suave, aire de bossa':'Soft guitar with a bossa feel','Barra llena':'Full bar','Guitarra, palmas y cajón':'Guitar, handclaps and box drum','La tuya':'Your own','Un archivo de tu dispositivo':'A file from your device',
    'Las tres primeras son de la casa: música propia, libre para tus vídeos.':'The first three are ours: original music, free for your videos.','Elegir archivo de música':'Choose a music file','Volumen':'Volume','Empieza en el segundo':'Start at second','Entra y sale suave':'Fade in and out','Esta música es mía o tengo permiso para usarla en redes':'This music is mine or I have permission to use it on social media',
    'En Instagram y TikTok suele convenir la música de la propia app, que ya viene con permiso para usarse allí. Para eso, crea el vídeo sin música.':'On Instagram and TikTok the music offered by the app itself is often the better choice, as it comes with permission to be used there. For that, create the video without music.',
    'Elige el archivo de música.':'Choose the music file.','Confirma que puedes usar esa música.':'Confirm that you may use that music.','Este navegador no sabe poner sonido en el vídeo. Puedes crearlo sin música o abrir la página en otro.':'This browser cannot add sound to the video. You can create it without music or open the page in another one.','Crear sin música':'Create without music','No se ha podido abrir esa música. Prueba con un MP3, M4A o WAV de menos de 60 MB.':'That music could not be opened. Try an MP3, M4A or WAV under 60 MB.',
    'Sin sonido: puedes añadir la música al publicar, con la que te ofrezca la red social.':'No sound: you can add music when you post, from what the social network offers.','Con música: {m}.':'With music: {m}.',
    'No se ha podido abrir una de las fotos. Prueba con otra o súbela aquí.':'One of the photos could not be opened. Try another or upload it here.',
    'Creando el vídeo':'Creating the video',
    'Cancelar':'Cancel',
    'Creando el vídeo. No cierres esta pestaña.':'Creating the video. Do not close this tab.',
    'Descargar':'Download',
    'Tu vídeo':'Your video',
    'Compartir':'Share',
    'Tu vídeo está listo: {n} MB.':'Your video is ready: {n} MB.',
    'Cancelado. No se ha creado ningún vídeo.':'Cancelled. No video has been created.',
    'No se ha podido crear el vídeo. Prueba otra vez o cierra otras pestañas.':'The video could not be created. Try again or close other tabs.',
    'Vídeo de tus platos':'Video of your dishes',
    'De las fotos de tu carta, un vídeo corto listo para tus redes. Se crea en tu dispositivo y no se sube a ningún sitio.':'From your menu photos, a short video ready for social media. It is created on your device and is not uploaded anywhere.',
    'Vertical':'Vertical',
    'Reels, historias y TikTok':'Reels, stories and TikTok',
    'Retrato':'Portrait',
    'Publicación de Instagram':'Instagram post',
    'Cuadrado':'Square',
    'Google y Facebook':'Google and Facebook',
    'Horizontal':'Landscape',
    'Web, YouTube y la tele del local':'Web, YouTube and the TV at your venue',
    'Madera':'Wood',
    'Mantel blanco':'White tablecloth',
    'Mantel azul noche':'Midnight blue tablecloth',
    'Pizarra':'Slate',
    'Rotunda':'Bold',
    'La de tu web':'The one on your website',
    'Un plato por turno':'One dish at a time',
    'La cámara recorre la mesa y para en cada plato, con su nombre y su precio.':'The camera travels along the table and stops at each dish, with its name and price.',
    'Paseo tranquilo':'Gentle stroll',
    'Se acerca despacio a cada plato y funde con el siguiente.':'It moves slowly towards each dish and fades into the next.',
    'Tráiler':'Trailer',
    'Empieza pegada al detalle, se abre el cuadro y aparece el plato entero.':'It starts close on a detail, the frame opens and the whole dish appears.',
    'Golpe de cine':'Cinema zoom',
    'El plato no se mueve y la mesa se aleja debajo. Necesita una foto sin fondo, hecha desde arriba.':'The dish stays still while the table moves away beneath it. It needs a photo with no background, taken from above.',
    'Un plato dentro de otro':'A dish inside another',
    'Se entra en un plato y dentro está el siguiente.':'You go into one dish and inside is the next.',
    'Antes y después':'Before and after',
    'Dos fotos en tiras, como los cromos que cambian al girarlos.':'Two photos in strips, like the picture cards that change when you tilt them.'});
  /* el precio sale con el color de tu marca si se lee sobre el fondo oscuro del vídeo; si no, con el de siempre */
  const legible=h=>{if(!/^#[0-9a-f]{6}$/i.test(h||''))return '';const l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return (l[0]*.2126+l[1]*.7152+l[2]*.0722+.05)/.06>=4.5?h:''};
  function styles(){if(document.getElementById('vps-styles'))return;document.head.append(Object.assign(el('style'),{id:'vps-styles',textContent:css}))}

  /* solo cuenta como foto del local la que el local ha subido (a su nube o en su navegador); cualquier otra sale como orientativa.
     El nombre va en el idioma que enseña la web, como en Class 22 */
  const mine=new Map();
  async function dishesOf(project,lang=I.lang()){
    const said=(project?.i18n||{})[lang]?.dishes||{},out=[];for(const [i,d] of (Array.isArray(project?.dishes)?project.dishes:[]).entries()){
      if(!d||d.enabled===false||d.hidden||!V.txt(d.name))continue;const id=V.txt(d.id)||`plato-${i+1}`;let src=V.txt(typeof d.image==='string'?d.image:d.image?.src),own=!!d.cloudPath&&!!src;
      if(d.localMedia===true&&!d.cloudPath){if(!mine.has(id)){const r=await window.RestaurantStore?.loadMedia?.(d.id).catch(()=>null);mine.set(id,r?.file?URL.createObjectURL(r.file):'')}src=mine.get(id);own=!!src}
      out.push({id,name:V.txt(said[d.id]?.name)||V.txt(d.name),price:V.txt(d.price),src,own});
    }
    return out;
  }

  function mount(host,{project,start={}}={}){
    styles();host.classList.add('vps');
    const st={mode:'platos',ids:[],network:'reels',seconds:15,pace:'normal',order:'mio',cover:false,title:'',ending:true,music:{kind:'no',file:null,start:0,volume:80,fade:true,permission:false},format:'vertical',template:'turno',table:'madera',font:'rotunda',prices:true,closing:'',tags:[null,null],lang:'',photos:false,review:{text:'',author:'',source:'Google',real:false,permission:false},...start};
    let dishes=[],loose=[],scene=null,token=0,timer=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,at=0,last=0,job=null,result=null,h264=null,aac=null,problem='';
    const form=el('div','vps-form'),view=el('div','vps-view'),cols=el('div','vps-cols'),end=el('div','vps-end');cols.append(view,form,end);host.append(cols);
    const canvas=el('canvas');canvas.setAttribute('role','img');const x=canvas.getContext('2d',{alpha:false}),play=el('button','vps-btn'),bar=el('input'),say=el('p','vps-say'),made=el('div'),make=el('button','vps-btn vps-main'),notes=el('ul');
    play.type=make.type='button';bar.type='range';bar.min=0;bar.max=1000;bar.setAttribute('aria-label',t('Momento del vídeo'));say.setAttribute('role','status');const pr=el('div','vps-row vps-play');pr.append(play,bar);const mk=el('div','vps-row');mk.append(make);const mute=el('button','vps-btn');mute.type='button';mute.hidden=true;mute.addEventListener('click',()=>{st.music.kind='no';changed()});mk.append(mute);
    const why=el('p','vps-why');why.hidden=true;view.append(canvas,why,pr);end.append(notes,say,mk,made);
    /* idioma del vídeo: el de la página, salvo que se elija otro. Los textos del panel siguen siempre a la página */
    const lang=()=>st.lang||I.lang(),words=()=>{if(!job)make.textContent=t('Crear vídeo');bar.setAttribute('aria-label',t('Momento del vídeo'))};words();
    const all=()=>[...dishes.filter(d=>d.src),...loose],money=d=>{const n=parseFloat(String(d.price).replace(/[^\d,.]/g,'').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return Number.isFinite(n)?n:null},
      picked=()=>st.ids.map(id=>all().find(d=>d.id===id)).filter(Boolean),free=()=>st.mode==='resena'||st.template==='cambio',
      /* sin precio, al final; a igual precio, el orden en que se eligieron */
      chosen=()=>{const l=picked();if(free()||st.order==='mio')return l;if(st.order==='reves')return l.reverse();const k=st.order==='caro'?-1:1;return l.map((d,i)=>[d,money(d),i]).sort((a,b)=>a[1]==null||b[1]==null?(a[1]==null)-(b[1]==null)||a[2]-b[2]:k*(a[1]-b[1])||a[2]-b[2]).map(a=>a[0])},T=()=>V.TEMPLATES[st.template],limit=()=>st.mode==='resena'?1:T().max;
    const button=(t,on,fn,key,c='vps-btn')=>{const b=el('button',c,t);b.type='button';b.dataset.vps=key;if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.addEventListener('click',fn);return b};
    const check=(k,t,on,fn)=>{const l=el('label'),i=el('input');i.type='checkbox';i.checked=on;i.dataset.vps=k;i.addEventListener('change',()=>{fn(i.checked);changed(false)});l.append(i,t);return l};
    const field=(k,t,node,value,fn,ev='input')=>{const l=el('label','vps-f',t);node.value=value;node.dataset.vps=k;node.addEventListener(ev,()=>{fn(node.value);changed(false)});l.append(node);return l};
    const select=(k,t,opts,value,fn)=>{const s=el('select');for(const [v,n] of opts)s.append(new Option(n,v));return field(k,t,s,value,fn,'change')};
    const text=(k,t,value,fn,max=60)=>{const i=el('input');i.type='text';i.maxLength=max;return field(k,t,i,value,fn)};
    const row=(...n)=>{const r=el('div','vps-row');r.append(...n);return r};

    const span=s=>s>90?t('{n} minutos',{n:Math.round(s/60)}):t('{n} segundos',{n:s});
    function draw(){
      const act=document.activeElement?.dataset?.vps,scroll=form.querySelector('.vps-dishes')?.scrollTop||0,review=st.mode==='resena';form.replaceChildren();
      form.append(row(button(t('Tus platos'),!review,()=>{st.mode='platos';changed()},'modo-platos'),button(t('Una reseña'),review,()=>{st.mode='resena';st.ids=st.ids.slice(0,1);changed()},'modo-resena')));
      const where=el('div','vps-grid vps-formats');for(const [k,w] of Object.entries(V.NETWORKS)){const b=button('',st.network===k,()=>{st.network=k;st.format=w.format;st.seconds=w.seconds;changed()},'red-'+k,'vps-pick');b.append(el('b','',t(w.name)),t('{f}, {n} segundos',{f:t(V.FORMATS[w.format].name),n:w.seconds}));where.append(b)}
      const net=V.NETWORKS[st.network],secs=row(...V.SECONDS.map(s=>{const b=button(t('{n} segundos',{n:s}),st.seconds===s,()=>{st.seconds=s;changed()},'dura-'+s);b.disabled=!!net.max&&s>net.max;return b}),button(t('La justa'),!st.seconds,()=>{st.seconds=0;changed()},'dura-0'));secs.classList.add('vps-secs');
      form.append(el('h4','',t('¿Dónde lo vas a poner?')),el('p','',t('Al elegir, se ponen el formato y los segundos que recomendamos. Luego puedes cambiarlos.')),where,el('h4','',t('Duración')),secs,el('p','vps-limit',st.network==='tele'?t('En la tele del local no hay límite: el vídeo se puede repetir solo.'):net.max?t('{r} admite hasta {n}. Límite comprobado en su ayuda oficial el {d}.',{r:t(net.name),n:span(net.max),d:V.CHECKED})+(net.note?' '+t(net.note):''):t('{r} no pone un máximo de duración (comprobado el {d}).',{r:t(net.name),d:V.CHECKED})));
      if(review){
        const area=el('textarea'),r=st.review;area.rows=5;
        form.append(el('h4','',t('La reseña')),el('p','',t('Pega una reseña que te hayan escrito de verdad, entera y sin cambiar ni una palabra.')),field('texto',t('Lo que escribió'),area,r.text,v=>{r.text=v}),
          row(text('autor',t('Nombre, como quiera aparecer'),r.author,v=>{r.author=v},40),select('origen',t('Dónde la dejó'),V.SOURCES.map(s=>[s,t(s)]),r.source,v=>{r.source=v})),
          check('real',t('Es una reseña real y está entera'),r.real,v=>{r.real=v}),check('permiso',t('Quien la escribió me ha dado permiso para usarla en un vídeo'),r.permission,v=>{r.permission=v}));
      }else{
        const g=el('div','vps-grid');for(const [k,m] of Object.entries(V.TEMPLATES)){const b=button('',st.template===k,()=>{st.template=k;st.ids=st.ids.slice(0,m.first||m.max);changed()},'plantilla-'+k,'vps-pick');b.append(el('b','',t(m.name)),t(m.text));g.append(b)}
        form.append(el('h4','',t('Movimiento')),g);
      }
      const n=limit(),list=el('div','vps-dishes'),seq=chosen().map(d=>d.id);
      for(const d of all()){const i=st.ids.indexOf(d.id),b=button('',i>=0,()=>{if(i>=0)st.ids.splice(i,1);else{st.ids.push(d.id);while(st.ids.length>limit())st.ids.shift()}changed()},'plato-'+d.id,'vps-dish');
        const m=el('img');m.loading='lazy';m.alt='';m.src=d.src;b.append(m,el('span','',d.name||t('Foto suelta')));if(i>=0&&n>1)b.append(el('i','',String(seq.indexOf(d.id)+1)));list.append(b)}
      const up=el('input');up.type='file';up.accept='image/*';up.hidden=true;up.dataset.vps='archivo';up.addEventListener('change',()=>{const f=up.files[0];if(!f)return;const d={id:`suelta-${loose.length+1}-${f.size}`,name:'',price:'',src:URL.createObjectURL(f),own:true};loose.push(d);st.ids.push(d.id);while(st.ids.length>limit())st.ids.shift();changed()});
      form.append(el('h4','',review?t('El plato que se ve detrás'):n===1?t('Elige un plato'):n===2?t('Elige dos fotos, en orden'):t('Elige hasta {n} platos, en orden',{n})),all().length?list:el('p','',t('Tu carta aún no tiene fotos. Sube una para empezar.')),row(button(t('Subir otra foto'),null,()=>up.click(),'subir'),up,el('span','',t('Solo para este vídeo. No se guarda.'))));
      const none=dishes.filter(d=>!d.src).map(d=>d.name);if(none.length)form.append(el('p','',none.length>6?t('Sin foto en tu carta: {l} y {n} más.',{l:none.slice(0,6).join(', '),n:none.length-6}):t('Sin foto en tu carta: {l}.',{l:none.join(', ')})));
      const f=el('div','vps-grid vps-formats');for(const [k,o] of Object.entries(V.FORMATS)){const b=button('',st.format===k,()=>{st.format=k;changed()},'formato-'+k,'vps-pick');b.append(el('b','',t(o.name)),t(o.use));f.append(b)}
      form.append(el('h4','',t('Formato')),f,el('h4','',t('Aspecto')),row(select('mesa',t('Mesa'),Object.entries(V.TABLES).map(([k,m])=>[k,t(m.name)]),st.table,v=>{st.table=v}),select('letra',t('Letra'),Object.entries(V.FONTS).map(([k,m])=>[k,t(m.name)]),st.font,v=>{st.font=v}),select('idioma',t('Idioma del vídeo'),[['es','Español'],['en','English']],lang(),v=>{st.lang=v;refresh()})));
      if(!review&&st.template==='cambio')form.append(row(text('antes',t('Texto de la primera foto'),st.tags[0]??t('Antes',null,lang()),v=>{st.tags[0]=v},24),text('despues',t('Texto de la segunda foto'),st.tags[1]??t('Después',null,lang()),v=>{st.tags[1]=v},24)));
      const pace=select('ritmo',t('Ritmo'),Object.entries(V.PACES).map(([k,m])=>[k,t(m.name)]),st.pace,v=>{st.pace=v});
      if(!review)form.append(free()?row(pace):row(pace,select('orden',t('Orden'),[['mio',t('Como los he elegido')],['reves',t('Al revés')],['barato',t('Del precio más bajo al más alto')],['caro',t('Del precio más alto al más bajo')]],st.order,v=>{st.order=v;draw()})));
      form.append(el('h4','',t('Portada y cierre')),check('portada',t('Empezar con una portada'),st.cover,v=>{st.cover=v;draw()}));if(st.cover)form.append(row(text('titulo',t('Título de la portada, si quieres'),st.title,v=>{st.title=v},60)));
      form.append(check('final',t('Cerrar con tu logotipo o tu nombre'),st.ending,v=>{st.ending=v}),row(text('cierre',t('Frase final, si quieres'),st.closing,v=>{st.closing=v},70)));if(!review&&st.template!=='cambio')form.append(check('precios',t('Enseñar los precios'),st.prices,v=>{st.prices=v}));
      const m=st.music,songs=el('div','vps-grid vps-formats');for(const [k,name,about] of [['no','Sin música','Puedes añadirla al publicar'],...Object.entries(N.TRACKS).map(([k,s])=>[k,s.name,s.text]),['propia','La tuya','Un archivo de tu dispositivo']]){const b=button('',m.kind===k,()=>{m.kind=k;m.start=0;wake();changed()},'musica-'+k,'vps-pick');b.append(el('b','',t(name)),t(about));songs.append(b)}
      form.append(el('h4','',t('Música')),el('p','',t('Las tres primeras son de la casa: música propia, libre para tus vídeos.')),songs);
      if(m.kind!=='no'){
        if(m.kind==='propia'){const s=el('input');s.type='file';s.accept='audio/*,.mp3,.m4a,.wav,.ogg';s.hidden=true;s.dataset.vps='cancion';s.addEventListener('change',()=>{if(!s.files[0])return;if(m.file)N.forget(m.file);m.file=s.files[0];m.start=0;wake();changed()});form.append(row(button(t('Elegir archivo de música'),null,()=>s.click(),'subir-musica'),s,el('span','',m.file?.name||'')),check('permiso-musica',t('Esta música es mía o tengo permiso para usarla en redes'),m.permission,v=>{m.permission=v}))}
        const vol=el('input'),from=el('input');vol.type='range';vol.min=0;vol.max=100;vol.step=5;from.type='number';from.min=0;from.max=3600;from.step=1;from.inputMode='numeric';
        form.append(row(field('volumen',t('Volumen'),vol,m.volume,v=>{m.volume=+v}),field('desde',t('Empieza en el segundo'),from,m.start,v=>{m.start=Math.max(0,+v||0)})),check('suave',t('Entra y sale suave'),m.fade,v=>{m.fade=v}));
        if(['reels','historias','publicacion','tiktok','facebook'].includes(st.network))form.append(el('p','',t('En Instagram y TikTok suele convenir la música de la propia app, que ya viene con permiso para usarse allí. Para eso, crea el vídeo sin música.')));
      }
      form.append(check('fotos',t('Las fotos son mías o tengo permiso para usarlas'),st.photos,v=>{st.photos=v}));
      const l=form.querySelector('.vps-dishes');if(l)l.scrollTop=scroll;if(act)form.querySelector(`[data-vps="${CSS.escape(act)}"]`)?.focus({preventScroll:true});
    }
    const song=()=>{const m=st.music;return m.kind==='no'||m.kind==='propia'&&!m.file?null:{...(m.kind==='propia'?{file:m.file}:{track:m.kind}),start:m.start,volume:m.volume,fade:m.fade}};
    const options=()=>{const p=project?.()||{},b=p.brand||{},r=st.review;return {seconds:st.seconds,pace:st.pace,cover:st.cover,title:st.title,ending:st.ending,music:song(),format:st.format,template:st.mode==='resena'?'trailer':st.template,table:st.table,font:st.font,prices:st.prices,closing:st.closing,tags:st.tags.map((g,i)=>g??t(['Antes','Después'][i],null,lang())),lang:lang(),brand:b.name,brandFont:b.fontDisplay,accent:legible(b.accent),logo:p.media?.logo?.url||'',
      dishes:chosen(),review:st.mode==='resena'?{text:r.text,author:r.author,source:r.source}:null}};
    /* qué falta para poder crear el vídeo; '' si no falta nada */
    function missing(){const c=chosen();if(st.mode==='resena'){const p=V.reviewProblem(st.review);if(p)return p;if(!c.length)return t('Elige el plato que se ve detrás.')}else if(!c.length)return V.canUse(st.template,[]);if(problem)return problem;const net=V.NETWORKS[st.network];if(scene&&net.max&&scene.duration>net.max+.05)return t('{r} admite hasta {n} y este vídeo dura {s}. Elige menos segundos, menos platos o una reseña más corta.',{r:t(net.name),n:span(net.max),s:span(Math.round(scene.duration))});
      if(st.music.kind!=='no'){if(aac===false)return t('Este navegador no sabe poner sonido en el vídeo. Puedes crearlo sin música o abrir la página en otro.');if(st.music.kind==='propia'&&!st.music.file)return t('Elige el archivo de música.');if(tune.bad)return t('No se ha podido abrir esa música. Prueba con un MP3, M4A o WAV de menos de 60 MB.');if(st.music.kind==='propia'&&!st.music.permission)return t('Confirma que puedes usar esa música.')}if(!st.photos)return t('Confirma que puedes usar las fotos.');return ''}
    function status(){
      mute.hidden=!(st.music.kind!=='no'&&aac===false&&h264!==false);mute.textContent=t('Crear sin música');const m=missing();make.disabled=!!job||!!m||h264===false;if(!job)say.textContent=h264===false?t('Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.'):m;
      why.hidden=!!scene;why.textContent=scene?'':st.mode==='resena'&&!V.txt(st.review.text)?t('Pega la reseña y la verás aquí.'):problem||(st.mode==='resena'?V.reviewProblem({...st.review,real:true,permission:true}):V.canUse(st.template,chosen().map(()=>({top:true}))))||t('Preparando la vista previa…');
      play.textContent=playing?t('Pausa'):t('Ver');play.disabled=!scene;bar.disabled=!scene;notes.replaceChildren();
      if(scene){const c=chosen(),line=(m,warn)=>notes.append(el('li',warn?'vps-warn':'',m)),secs=Math.round(scene.duration*10)/10;line(t('{w} × {h}, {s} segundos.',{w:V.FORMATS[st.format].w,h:V.FORMATS[st.format].h,s:I.number(secs,Number.isInteger(secs)?0:1)}));
        if(scene.late.length)line(t('No da tiempo a leer bien: {l}. Elige más segundos o menos platos.',{l:scene.late.map(i=>scene.dishes[i].name).join(', ')}),true);if(scene.tight)line(t('La reseña necesita {n} segundos para leerse entera, así que el vídeo durará eso.',{n:Math.ceil(scene.duration)}),true);if(scene.idle)line(t('Son muchos segundos para tan poco. Añade platos o elige menos tiempo.'),true);
        const s=song();line(s?t('Con música: {m}.',{m:s.file?s.file.name:t(N.TRACKS[s.track].name)}):t('Sin sonido: puedes añadir la música al publicar, con la que te ofrezca la red social.'));
        const o=c.filter(d=>!d.own);if(o.length)line(t('Dentro del vídeo se lee «{x}» en {l}: no es una foto tuya.',{x:t('Imagen orientativa',null,lang()),l:o.map(d=>d.name).join(', ')}));const w=scene.dishes.map((d,i)=>d.low?c[i]?.name||t('la foto suelta'):'').filter(Boolean);if(w.length)line(t('La foto es pequeña y puede verse borrosa: {l}.',{l:w.join(', ')}))}
    }
    const swap=s=>{const old=scene;scene=s;if(old&&old!==s)V.free(old)};
    async function preview(){
      const my=++token,c=chosen(),text=V.txt(st.review.text);problem='';
      if(st.mode==='resena'?!c.length||!text||text.length>V.REVIEW_MAX:c.length<T().min){swap(null);canvas.hidden=true;status();return}
      try{const o=options(),F=V.FORMATS[st.format],s=await V.prepare({...o,scale:Math.min(1,Math.max(540,Math.min(900,canvas.clientWidth*(devicePixelRatio||1)))/F.w)});if(my!==token){V.free(s);return}
        if(st.mode!=='resena')problem=V.canUse(st.template,s.dishes);
        if(problem){V.free(s);swap(null);canvas.hidden=true}else{swap(s);canvas.hidden=false;canvas.width=s.W;canvas.height=s.H;if(at>s.duration)at=0;tune();canvas.setAttribute('aria-label',st.mode==='resena'?t('Vista previa: {l}',{l:text}):t('Vista previa: {l}',{l:c.map(d=>d.name||t('Foto suelta')).join(', ')}));if(!playing)at=at||Math.min(s.body*.8,s.duration);paint()}
      }catch{if(my!==token)return;swap(null);canvas.hidden=true;problem=t('No se ha podido abrir una de las fotos. Prueba con otra o súbela aquí.')}
      status();
    }
    /* ── la música en la vista previa: el mismo sonido que irá en el archivo. Solo suena después de que el dueño elija una ── */
    let ctx=null,heard=null,node=null,zero=0,round=0;
    const wake=()=>{if(st.music.kind==='no')return;try{ctx??=new AudioContext({sampleRate:N.RATE});ctx.resume?.()}catch{}},hush=()=>{if(!node)return;try{node.stop()}catch{}node.disconnect();node=null};
    async function tune(){
      const my=++round,o=song();hush();heard=null;tune.bad=false;if(!o||!scene)return;
      try{const b=await N.render(o,scene.duration);if(my===round)heard=b}catch{if(my===round){tune.bad=true;status()}}
    }
    function follow(on){if(!on||!heard||ctx?.state!=='running'||at>=heard.duration){hush();return}
      if(node&&Math.abs(ctx.currentTime-zero-at)<.09){at=ctx.currentTime-zero;return}hush();node=ctx.createBufferSource();node.buffer=heard;node.connect(ctx.destination);node.start(0,at);zero=ctx.currentTime-at}
    const paint=()=>{if(!scene)return;V.paint(x,scene,at);bar.value=Math.round(at/scene.duration*1000)};
    /* el vídeo suelta el archivo antes de borrarlo: si aún lo estaba leyendo, daba un aviso de archivo perdido */
    function drop(){if(!result)return;const v=made.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}URL.revokeObjectURL(result);result=null}
    function changed(full=true){if(job)job.abort();drop();made.replaceChildren();if(full)draw();status();clearTimeout(timer);timer=setTimeout(preview,full?30:260)}
    function tick(now){if(!host.isConnected){hush();ctx?.close?.();return}const dt=Math.min(.1,(now-last)/1000);last=now;if(playing&&scene&&!job&&!result&&canvas.offsetParent&&!document.hidden){at+=dt;if(at>scene.duration+.6)at=0;follow(true);paint()}else follow(false);requestAnimationFrame(tick)}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
    play.addEventListener('click',()=>{playing=!playing;wake();if(playing&&scene&&at>=scene.duration-.05)at=0;status()});
    bar.addEventListener('input',()=>{playing=false;at=scene?bar.value/1000*scene.duration:0;paint();status()});
    make.addEventListener('click',async()=>{
      if(missing()||job)return;const my=new AbortController(),o=options(),p=el('progress');p.max=1;p.value=0;p.setAttribute('aria-label',t('Creando el vídeo'));job=my;drop();made.replaceChildren(p,row(button(t('Cancelar'),null,()=>my.abort(),'cancelar')));status();say.textContent=t('Creando el vídeo. No cierres esta pestaña.');
      try{const r=await V.make(o,{signal:my.signal,onProgress:v=>{p.value=v}});if(my.signal.aborted)return;result=URL.createObjectURL(r.blob);
        const name=V.fileName(o),v=el('video'),a=el('a','vps-btn vps-main',t('Descargar'));v.controls=true;v.playsInline=true;v.muted=!r.sound;v.src=result;v.setAttribute('aria-label',t('Tu vídeo'));a.href=result;a.download=name;const acts=row(a),file=new File([r.blob],name,{type:'video/mp4'});
        if(navigator.canShare?.({files:[file]}))acts.append(button(t('Compartir'),null,()=>navigator.share({files:[file]}).catch(()=>{}),'compartir'));
        made.replaceChildren(v,acts);job=null;status();say.textContent=t('Tu vídeo está listo: {n} MB.',{n:I.number(r.blob.size/1e6,1)});a.focus({preventScroll:true})}
      catch(e){if(job===my)job=null;if(!result)made.replaceChildren();status();if(e?.name==='AbortError'){if(!missing())say.textContent=t('Cancelado. No se ha creado ningún vídeo.')}else say.textContent=e?.code==='musica'||e?.code==='aac'?t('No se ha podido abrir esa música. Prueba con un MP3, M4A o WAV de menos de 60 MB.'):e?.code==='h264'?t('Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.'):t('No se ha podido crear el vídeo. Prueba otra vez o cierra otras pestañas.')}
      finally{if(job===my)job=null}
    });
    async function refresh(){words();dishes=await dishesOf(project?.()||{},lang());const ids=new Set(all().map(d=>d.id));st.ids=st.ids.filter(i=>ids.has(i));if(!st.ids.length)st.ids=all().slice(0,st.mode==='resena'?1:Math.min(3,limit())).map(d=>d.id);draw();await preview()}
    I.onChange(()=>{if(!job&&host.isConnected)refresh()});V.support().then(c=>{h264=!!c;status()});N.support().then(c=>{aac=!!c;status()}).catch(()=>{aac=false;status()});status();requestAnimationFrame(t=>{last=t;tick(t)});
    return {refresh,state:()=>({...st,ids:[...st.ids],at,playing,busy:!!job,scene:!!scene,duration:scene?.duration||0,result,sound:heard?{seconds:heard.duration,on:!!node}:null}),set:p=>{Object.assign(st,p,p.music?{music:{...st.music,...p.music}}:{});changed()},seek:t=>{playing=false;at=t;paint();status()}};
  }

  /* ───────── pestaña del Studio ───────── */
  let nav=null,btn=null,panel=null,ui=null;
  function show(){nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('#studio .studio-panel').forEach(p=>{p.hidden=p!==panel});ui??=mount(panel.querySelector('.vps-host'),{project:()=>C()?.previewSnapshot?.()||C()?.snapshot?.()||{}});ui.refresh();const sc=document.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    nav=document.querySelector('#studio .studio-nav');const scroll=document.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;styles();
    panel=el('section','studio-panel');panel.dataset.panel='video-platos';panel.hidden=true;const intro=el('div','panel-intro'),h=el('h3'),lead=el('p');intro.append(h,lead);btn=el('button');
    const words=()=>{h.textContent=btn.textContent=t('Vídeo de tus platos');lead.textContent=t('De las fotos de tu carta, un vídeo corto listo para tus redes. Se crea en tu dispositivo y no se sube a ningún sitio.')};words();I.onChange(words);
    panel.append(intro,el('div','vps-host'));scroll.append(panel);btn.type='button';btn.dataset.panel='video-platos';nav.append(btn);btn.addEventListener('click',show);document.documentElement.dataset.videoStudio='ready';return true;
  }
  window.RestaurantVideoStudio=Object.freeze({mount,show,get ui(){return ui}});
  if(document.documentElement.dataset.videoPage)return;
  if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(document.documentElement,{childList:true,subtree:true})}
})();
