/* Publicar en redes (C26, 29/12/2026) · la parte que usa el dueño. Tres pantallas en una sección del Studio:
   · Calendario: lo que toca hoy, el mes (o la lista), días señalados e ideas de su carta.
   · Preparar: su foto o su vídeo, con texto encima, el texto de la publicación, las redes y el día. Se guarda solo, según se escribe.
   · Publicar: un botón por red. En el móvil comparte el archivo; en el ordenador lo descarga, copia el texto y abre la red.
   El Studio no sabe si algo se ha publicado de verdad: lo marca el dueño, y así se dice en pantalla.
   DORMIDO: la carga class4-runtime-guard.js con redes-status encendido (PUBLICAR_REDES_TEST=1). Ver docs/PUBLICAR-EN-REDES.md */
(function(){
  'use strict';
  const R=window.PublicarRedes,V=window.VideoPlatos,I=window.RestaurantIdiomas,K=window.RestaurantVideoStudio?.kit;if(!R||!V||!I||!K||window.RestaurantPublicarStudio)return;
  const t=I.t,el=K.el,doc=document,C=()=>window.RestaurantStudioConfig,Q='#studio .prs';
  const css=`
  ${Q}{font:16px/1.45 system-ui;color:var(--studio-ink,#151512);padding-bottom:40px}${Q} *{box-sizing:border-box}
  ${Q} h4{font:600 20px/1.25 system-ui;letter-spacing:0;text-transform:none;margin:28px 0 8px;color:inherit}${Q} h4:focus{outline:none}${Q} p{margin:0 0 10px;font:16px/1.45 system-ui;color:inherit;max-width:62ch}${Q} .prs-peq{font-size:15px;color:#4d483f}
  ${Q} button,${Q} a.prs-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:auto;min-width:44px;min-height:44px;margin:0;padding:8px 14px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:#fffdf8;color:var(--studio-ink,#151512);font:600 15px/1.25 system-ui;letter-spacing:0;text-transform:none;text-align:center;text-decoration:none;cursor:pointer}
  ${Q} button[aria-pressed=true],${Q} .prs-ya{background:var(--studio-ink,#151512)!important;color:#fff!important}${Q} button:disabled{opacity:.45;cursor:default}
  ${Q} :is(button,a,input,select,textarea):focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}
  ${Q} .prs-fila{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}${Q} .prs-gran{width:100%;min-height:52px;font-size:17px}
  ${Q} label{display:flex;flex-direction:column;align-items:stretch;gap:5px;flex:1 1 180px;min-width:0;width:auto;margin:0 0 12px;font:600 15px/1.35 system-ui;letter-spacing:0;text-transform:none;color:inherit}${Q} label.prs-c{flex-direction:row;align-items:center;gap:10px;min-height:44px;flex:0 1 auto;margin:0;font-weight:400}${Q} label.prs-c input{width:22px;height:22px;margin:0;flex:none}
  ${Q} :is(input[type=text],input[type=date],input[type=time],select,textarea){font:16px/1.4 system-ui;width:100%;min-width:0;min-height:44px;margin:0;padding:10px;border:1px solid var(--studio-ink,#151512);border-radius:0;background:#fff;color:var(--studio-ink,#151512)}${Q} textarea{min-height:130px;resize:vertical}${Q} input[type=range]{width:100%;min-height:44px;margin:0;accent-color:#151512}
  ${Q} :is(input[type=date],input[type=time],select){-webkit-appearance:none;appearance:none}
  /* con su aspecto de siempre, Safari deja los desplegables en 20 px de alto: sin él hay que pintar la flecha */
  ${Q} select[data-prs]{padding-right:36px;text-overflow:ellipsis;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23151512' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 12px center}
  @media(forced-colors:active){${Q} select[data-prs]{-webkit-appearance:auto;appearance:auto;background-image:none}}
  ${Q} .prs-mes{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:20px 0 6px}${Q} .prs-mes h4{margin:0;text-align:center;flex:1}
  ${Q} table{width:100%;border-collapse:collapse;table-layout:fixed;margin:0 0 8px}${Q} th{font:600 14px/1 system-ui;padding:8px 0;text-align:center;color:#4d483f;letter-spacing:0;text-transform:none}${Q} td{padding:0;border:1px solid #d6cfc1;height:62px;vertical-align:top}
  ${Q} td button{position:relative;flex-direction:column;justify-content:flex-start;gap:4px;width:100%;height:62px;padding:5px 2px;border:0;background:transparent;font:500 15px/1.1 system-ui}${Q} td[data-fuera] button{color:#8a8375}${Q} td[data-hoy] button>b{background:#151512;color:#fff;padding:3px 6px;margin:-3px 0}${Q} td button>b{font:600 15px/1.1 system-ui}${Q} td button[aria-pressed=true]{background:#e9e2d3!important;color:#151512!important;box-shadow:inset 0 0 0 2px #151512}${Q} td.prs-cae button{box-shadow:inset 0 0 0 3px #1f5fd0}
  ${Q} td .prs-minis{display:flex;gap:2px;justify-content:center}${Q} td img{width:22px;height:22px;object-fit:cover;display:block}${Q} td .prs-mas{font:600 14px/22px system-ui}${Q} td .prs-fiesta{position:absolute;right:4px;top:6px;width:7px;height:7px;border-radius:50%;background:#a5402a}
  ${Q} .prs-post{display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-top:1px solid #d6cfc1}${Q} .prs-post>img{width:84px;height:84px;object-fit:cover;flex:none;background:#e9e2d3}${Q} .prs-post>div{min-width:0;flex:1}${Q} .prs-post b{display:block;font:600 17px/1.3 system-ui;overflow-wrap:anywhere}${Q} .prs-post small{display:block;font:15px/1.4 system-ui;margin:2px 0 8px;color:#4d483f}${Q} .prs-post .prs-fila{margin:0}${Q} .prs-post[draggable=true]{cursor:grab}
  ${Q} .prs-sem{display:grid;grid-template-columns:1fr auto;gap:0 10px;align-items:center;border-top:1px solid #d6cfc1;padding:6px 0}${Q} .prs-sem>b{font:600 16px/1.3 system-ui}${Q} .prs-sem>b[data-hoy]::after{content:' · '+attr(data-hoy)}${Q} .prs-sem>small{grid-column:1;font:15px/1.4 system-ui;color:#8a3420}${Q} .prs-sem>.prs-post{grid-column:1/-1;border-top:0;padding:8px 0}${Q} .prs-sem.prs-cae{box-shadow:inset 0 0 0 3px #1f5fd0}
  ${Q} .prs-hoy{padding:4px 14px;margin:0 0 16px;background:#e9e2d3}${Q} .prs-hoy .prs-post:first-of-type{border-top:0}${Q} .prs-hoy h4{margin:12px 0 0}
  ${Q} .prs-platos{display:flex;gap:10px;overflow-x:auto;padding:4px 4px 12px;margin:0 -4px}${Q} .prs-platos button{flex:0 0 112px;flex-direction:column;padding:0 0 8px;font-size:14px;justify-content:flex-start;overflow-wrap:anywhere}${Q} .prs-platos img{width:110px;height:92px;object-fit:cover;background:#e9e2d3}
  ${Q} .prs-vista{display:flex;flex-direction:column;align-items:center;gap:10px;margin:12px 0;padding:14px;background:#ddd5c4}${Q} canvas{display:block;max-width:100%;max-height:min(58vh,520px);width:auto;height:auto;box-shadow:0 10px 30px rgba(30,20,10,.25)}${Q} .prs-vista .prs-fila{margin:0;justify-content:center}
  ${Q} .prs-red{padding:16px 0;border-top:1px solid #d6cfc1}${Q} .prs-red h5{font:600 17px/1.3 system-ui;margin:0 0 6px;letter-spacing:0;text-transform:none;color:inherit}${Q} .prs-ok{color:#1f5c35;font-weight:600}
  ${Q} .prs-di{position:sticky;bottom:0;z-index:3;width:fit-content;max-width:100%;margin:16px 0 0 auto;padding:9px 14px;background:#151512;color:#fff;font-weight:600}${Q} .prs-di:empty{padding:0;margin:0}${Q} .prs-di[data-mal]{background:#8f2a18}${Q} .prs-texto{white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;background:#e9e2d3}${Q} progress{width:100%;height:14px}
  @media(min-width:700px) and (min-height:760px){${Q} .prs-taller .prs-vista{position:sticky;top:44px;z-index:2}${Q} .prs-taller canvas{max-height:min(38vh,380px)}}
  @media(max-width:400px){${Q} table{width:calc(100% + 24px);margin-left:-12px}${Q} td img{width:18px;height:18px}${Q} .prs-post>img{width:64px;height:64px}}
  @media(prefers-reduced-motion:reduce){${Q} *{scroll-behavior:auto!important}}`;
  I.add({
    'Publicar en redes':'Post to social media','Prepara una foto o un vídeo, ponle texto y elige el día. Publicar lo haces tú, con tu cuenta.':'Get a photo or a video ready, add words and pick a day. You do the posting, with your own account.',
    'Nueva publicación':'New post','Toca hoy':'Due today','Publicar ahora':'Post now','Cambiar':'Edit','Sin fecha':'No date yet','Mes':'Month','Semana':'Week','Semana anterior':'Previous week','Semana siguiente':'Next week','Del {a} al {b}':'{a} to {b}','Lista':'List','Mes anterior':'Previous month','Mes siguiente':'Next month','Hoy':'Today','Ver el calendario por':'View the calendar by','Volver a hoy':'Back to today',
    'Preparar una para este día':'Get one ready for this day','Nada para este día.':'Nothing on this day.','Todavía no hay nada en el calendario.':'There is nothing in the calendar yet.','{n} publicaciones':'{n} posts','1 publicación':'1 post','{n} más':'{n} more',
    'Ideas para publicar':'Ideas for posts','Platos de tu carta que aún no has usado aquí.':'Dishes from your menu you have not used here yet.','Días que se acercan':'Days coming up','Preparar':'Get ready','Preparar una publicación de {x}':'Get a post about {x} ready','Preparar una para {x}':'Get one ready for {x}',
    'Se guarda solo en este navegador: en otro móvil u ordenador no lo verás. Safari puede borrarlo si pasas una semana sin entrar.':'It is saved only in this browser: you will not see it on another phone or computer. Safari may delete it if you do not visit for a week.',
    '‹ Calendario':'‹ Calendar','Tu foto o tu vídeo':'Your photo or video','Subir una foto o un vídeo':'Upload a photo or a video','Cambiar la foto o el vídeo':'Change the photo or video','Elegir de tus fotos o de la Biblioteca':'Choose from your photos or the Library','Elegir una foto o un vídeo':'Choose a photo or a video','O una foto de tu carta':'Or a photo from your menu','Tu carta aún no tiene fotos.':'Your menu has no photos yet.','Foto':'Photo','Vídeo':'Video',
    'Preparando el archivo…':'Getting the file ready…','No se ha podido abrir esa foto. Prueba con un JPG o un PNG.':'That photo could not be opened. Try a JPG or a PNG.','No se ha podido abrir ese vídeo en este navegador. Prueba con un MP4 o ábrelo en Safari.':'That video could not be opened in this browser. Try an MP4 or open it in Safari.','Esa foto pesa más de 40 MB.':'That photo is over 40 MB.','Ese vídeo pesa más de 200 MB. Recórtalo en tu móvil y vuelve a subirlo.':'That video is over 200 MB. Trim it on your phone and upload it again.','No se ha podido guardar: este navegador no tiene sitio o no lo permite. Borra publicaciones antiguas o sal del modo privado.':'It could not be saved: this browser has no space or does not allow it. Delete old posts or leave private mode.','No se ha podido abrir el calendario en este navegador. Si estás en modo privado, prueba en una ventana normal.':'The calendar could not be opened in this browser. If you are in private mode, try a normal window.',
    '¿Dónde lo vas a publicar?':'Where will you post it?','Elige una o varias.':'Choose one or more.','Ver cómo queda en':'See how it looks on','Vista previa: {x}':'Preview: {x}','Ver el vídeo':'Play the video','Parar el vídeo':'Stop the video',
    'Facebook':'Facebook','Instagram':'Instagram','TikTok':'TikTok','Historias de Instagram':'Instagram Stories','Ficha de Google':'Google profile','YouTube Shorts':'YouTube Shorts','Estado de WhatsApp':'WhatsApp Status','WhatsApp a un cliente':'WhatsApp to a customer',
    'Texto encima de la imagen':'Words on the image','Titular':'Headline','Línea pequeña':'Small line','Poner nombre y precio del plato':'Use the dish’s name and price','Dónde va':'Position','Arriba':'Top','En el centro':'Middle','Abajo':'Bottom','Detrás del texto':'Behind the words','Sombra':'Shadow','Franja clara':'Light band','Franja oscura':'Dark band','Tu color':'Your colour','Letra':'Lettering','Rotunda':'Bold','La de tu web':'The one on your website','Poner el nombre de tu local':'Add your restaurant’s name',
    'Encuadre':'Framing','Llenar':'Fill','Entera':'Whole','Acercar':'Zoom','De lado a lado':'Side to side','De arriba abajo':'Up and down','Empieza en el segundo':'Starts at second','Duración':'Length','{n} segundos':'{n} seconds','Dejar el sonido del vídeo':'Keep the video’s sound',
    'Texto de la publicación':'Post text','Es lo que se lee junto a la foto. Revísalo antes de publicar.':'This is what people read next to the photo. Check it before posting.','Escribir con los datos del plato':'Write it from the dish’s details','Añadir el enlace de tu web':'Add your website link','{n} letras':'{n} characters','{n} letras. En {x} puede no caber entero.':'{n} characters. It may not all fit on {x}.','El enlace solo funciona si tu web está publicada.':'The link only works if your website is published.',
    '¿Qué día?':'Which day?','Día':'Day','Hora, si quieres':'Time, if you like','Quitar la fecha':'Remove the date','Guardar en el calendario':'Save to the calendar','Guardado':'Saved','Guardando…':'Saving…','Borrar':'Delete','¿Borrar esta publicación?':'Delete this post?','Sí, borrar':'Yes, delete','No, dejarla':'No, keep it','Publicación borrada.':'Post deleted.','Pasa al {x}.':'Moved to {x}.',
    'Publicar: {x}':'Post: {x}','Publicación sin título':'Untitled post','Pulsa el botón de cada red. Cuando la hayas publicado, márcala aquí: el Studio no puede saberlo.':'Press the button for each network. Once you have posted it, tick it here: the Studio has no way of knowing.',
    'Compartir en {x}':'Share on {x}','Preparar para {x}':'Get ready for {x}','Crear el vídeo para {x}':'Make the video for {x}','Creando el vídeo. No cierres esta pestaña.':'Making the video. Do not close this tab.','Cancelar':'Cancel','Descargar':'Download','Copiar el texto':'Copy the text','Abrir {x}':'Open {x}','Descargar y abrir {x}':'Download and open {x}','Escribir en WhatsApp':'Write on WhatsApp',
    'Ya la he publicado':'I have posted it','Marcada como publicada':'Marked as posted','Quitar la marca':'Remove the mark','Publicada':'Posted','Falta en: {x}':'Still to post on: {x}','Pendiente':'To do','Preparada':'Ready',
    'Texto copiado.':'Text copied.','No se ha podido copiar. Selecciona el texto y cópialo a mano.':'It could not be copied. Select the text and copy it by hand.','Archivo descargado y texto copiado. Súbelo en la pestaña que se ha abierto.':'File downloaded and text copied. Upload it in the tab that has opened.','Archivo descargado. Súbelo en la pestaña que se ha abierto.':'File downloaded. Upload it in the tab that has opened.','El navegador no ha dejado abrir la red. Usa el botón «Abrir {x}».':'The browser did not let the network open. Use the “Open {x}” button.','El texto está copiado: pégalo si {x} no lo pone solo.':'The text is copied: paste it if {x} does not fill it in.','No se ha compartido nada.':'Nothing was shared.','Archivo listo.':'File ready.','Vídeo listo: {n} segundos.':'Video ready: {n} seconds.','Vídeo listo: {n} segundos. El original no trae sonido.':'Video ready: {n} seconds. The original has no sound.','Vídeo listo: {n} segundos, pero sin sonido: este navegador no sabe crearlo. Prueba en Chrome o Safari, en un móvil o un ordenador al día.':'Video ready: {n} seconds, but with no sound: this browser cannot make it. Try an up-to-date Chrome or Safari on a phone or computer.','Cancelado.':'Cancelled.',
    'Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.':'This browser cannot make MP4 videos for social media. Open this page in an up-to-date Chrome, Edge or Safari.','No se ha podido preparar el archivo. Prueba otra vez.':'The file could not be prepared. Try again.',
    'Se abre WhatsApp y eliges tú a quién. Descarga antes la imagen si quieres mandarla. Para escribir a muchos a la vez hace falta una cuenta de empresa y el permiso de cada cliente.':'WhatsApp opens and you choose who to write to. Download the image first if you want to send it. Writing to many people at once needs a business account and each customer’s permission.','Aquí no se pega texto: va dentro de la imagen.':'There is no text to paste here: it goes inside the image.','En la Ficha de Google, mejor de 30 segundos o menos.':'On your Google profile, 30 seconds or less works best.','Solo para vídeo.':'Video only.',
    'Aviso en el calendario de tu móvil':'Reminder in your phone’s calendar','Descargar el aviso':'Download the reminder','Ábrelo y tu calendario te avisará ese día. Si cambias la fecha aquí, descárgalo otra vez.':'Open it and your calendar will remind you that day. If you change the date here, download it again.','Publicar en redes: {x}':'Post to social media: {x}','Texto que se copia':'Text to copy','Esta publicación aún no tiene texto.':'This post has no text yet.','Elige al menos una red.':'Choose at least one network.',
    'Año Nuevo':'New Year’s Day','Reyes':'Epiphany','San Valentín':'Valentine’s Day','Martes de Carnaval':'Shrove Tuesday','Día del Padre':'Father’s Day (Spain)','Jueves Santo':'Maundy Thursday','Viernes Santo':'Good Friday','Domingo de Pascua':'Easter Sunday','Sant Jordi':'Saint George’s Day','Día del Trabajo':'Labour Day','Día de la Madre':'Mother’s Day (Spain)','Noche de San Juan':'Midsummer’s Eve','La Asunción':'Assumption Day','Fiesta Nacional':'Spain’s National Day','Halloween':'Halloween','Todos los Santos':'All Saints’ Day','Día de la Constitución':'Constitution Day','La Inmaculada':'Immaculate Conception','Nochebuena':'Christmas Eve','Navidad':'Christmas Day','Nochevieja':'New Year’s Eve'});

  let verificar=null;
  const revisar='Revisa la acción y sus condiciones antes de compartir.';
  const repetir='Acción comprobada. Pulsa de nuevo para continuar.';
  I.add({[revisar]:'Review the action and terms before sharing.',[repetir]:'Action checked. Press again to continue.',
    'Comprobando la acción…':'Checking the action…',
    'Anuncio':'Announcement','Recordatorio':'Reminder','Resultado':'Result',
    'La fecha del calendario solo cambia la publicación.':'The calendar date only changes the post.'});
  const vigente=async q=>{
    try{return !!await verificar?.({local:q.local,accionId:q.accionId,accionVersion:q.accionVersion,finalidad:q.finalidad,texto:q.texto})}
    catch{return false}
  };
  const SIN_SITIO='No se ha podido guardar: este navegador no tiene sitio o no lo permite. Borra publicaciones antiguas o sal del modo privado.';
  function mount(host){
    if(!doc.getElementById('prs-css'))doc.head.append(Object.assign(el('style'),{id:'prs-css',textContent:css}));host.classList.add('prs');
    const di=el('p','prs-di'),caja=el('div');di.setAttribute('role','status');host.append(caja,di);
    let P=[],platos=[],vista='cal',p=null,elegido=R.hoy(),mesA=elegido.slice(0,7),modo='mes',media=null,S=null,como='',turno=0,reloj=0,cola=Promise.resolve(),trabajo=null,listo=new Map(),viva=false,roto=false;
    const boton=(x,f,k,a={})=>{const b=el('button',a.c||'',x);b.type='button';if(k)b.dataset.prs=k;if(a.on!=null)b.setAttribute('aria-pressed',String(!!a.on));if(a.di)b.setAttribute('aria-label',a.di);b.addEventListener('click',f);return b},fila=(...n)=>{const d=el('div','prs-fila');d.append(...n.filter(Boolean));return d},titulo=x=>{const h=el('h4','',x);h.tabIndex=-1;return h};
    let quitar=0;const habla=(x,mal)=>{clearTimeout(quitar);di.textContent=x||'';di.toggleAttribute('data-mal',!!mal);/* «Guardado» no se queda delante */if(x===t('Guardado'))quitar=setTimeout(()=>{di.textContent=''},2500)},nombre=q=>V.txt(q.titular)||V.txt(q.nombre)||t('Publicación sin título'),mini=q=>{const i=el('img');i.alt='';if(q.mini)i.src=q.mini;return i};
    const marca=()=>{const c=C()?.previewSnapshot?.()||C()?.snapshot?.()||{},b=c.brand||{},s=getComputedStyle(doc.documentElement);return {nombre:V.txt(b.name||c.name),color:V.txt(b.accent||c.theme?.accent||s.getPropertyValue('--accent'))||'#151512',letra:V.txt(s.getPropertyValue('--serif'))||''}};
    const webDe=()=>{const id=window.RestaurantLocal?.id?.()||'';return /^[0-9a-f-]{36}$/i.test(id)?location.origin+'/?restaurantSite='+id:''},studioDe=()=>location.origin+location.pathname+location.search+'#studio/redes';
    /* un cambio detrás de otro: nunca se pisa lo último que se ha escrito */
    function guarda(q=p){if(!q)return cola;const i=P.findIndex(x=>x.id===q.id);if(i<0)P.push(q);else P[i]=q;return cola=cola.then(()=>R.guarda({...q})).then(()=>true).catch(e=>{console.error('[redes]',e);habla(t(SIN_SITIO),true);return false})}
    const luego=()=>{clearTimeout(reloj);if(p)R.apunta(p);/* con algo sin guardar, «Guardado» se quita */if(di.textContent===t('Guardado'))habla('');reloj=setTimeout(()=>{reloj=0;/* se dice «Guardado» cuando lo está, no antes */guarda().then(ok=>{if(ok&&!reloj&&(!di.textContent||di.hasAttribute('data-mal')))habla(t('Guardado'))})},350)},yaMismo=()=>{if(reloj){clearTimeout(reloj);reloj=0;return guarda()}return cola};
    addEventListener('pagehide',()=>yaMismo());doc.addEventListener('visibilitychange',()=>{if(doc.hidden)yaMismo()});
    function suelta(){turno++;media?.suelta();media=null;S=null;viva=false;trabajo?.abort();trabajo=null;listo=new Map()}
    async function va(v,q=null){
      await yaMismo();
      if(v==='pub'&&q?.accionId){
        const id=++turno;
        habla(t('Comprobando la acción…'));
        const ok=await vigente(q);
        if(id!==turno)return;
        if(!ok){habla(t(revisar),true);return}
      }
      suelta();if(p&&p!==q)p.archivo=null;if(q?.tiene&&!q.archivo){try{q.archivo=await R.archivo(q.id)}catch(e){console.error('[redes]',e)}if(!q.archivo)q.tiene=false}vista=v;p=q;habla('');pinta();const h=caja.querySelector('h4');h?.focus({preventScroll:true});const sc=doc.querySelector('#studio-scroll');if(sc&&host.isConnected){const y=host.getBoundingClientRect().top-sc.getBoundingClientRect().top;if(y<0)sc.scrollTop+=y-70}}
    // La hoja nativa necesita un gesto nuevo tras la consulta asíncrona.
    let permiso=null,consultando=false;
    caja.addEventListener('click',async e=>{
      const b=e.target.closest('[data-prs]');
      if(!p?.accionId||vista!=='pub'||!['compartir','bajar-abrir','abrir','descargar','copiar'].includes(b?.dataset.prs))return;
      if(permiso?.boton===b&&permiso.hasta>performance.now()){permiso=null;return}
      e.preventDefault();e.stopImmediatePropagation();
      if(consultando)return;
      permiso=null;consultando=true;
      const q=p;
      habla(t('Comprobando la acción…'));
      const ok=await vigente(q);
      consultando=false;
      if(p!==q||vista!=='pub'||!b.isConnected)return;
      if(!ok){await va('edit',q);habla(t(revisar),true);return}
      permiso={boton:b,hasta:performance.now()+5000};
      habla(t(repetir));
    },true);
    const pinta=()=>{caja.replaceChildren(...(vista==='edit'?editar():vista==='pub'?publicar():calendario()))};

    /* ───── calendario ───── */
    const estado=q=>R.publicada(q)?t('Publicada'):Object.keys(q.hecha||{}).length?t('Falta en: {x}',{x:R.pendientes(q).map(r=>t(R.REDES[r].name)).join(', ')}):q.redes.map(r=>t(R.REDES[r].name)).join(', ')||t('Elige al menos una red.');
    function ficha(q,dia){const d=el('div','prs-post'),x=el('div');d.dataset.post=q.id;d.draggable=true;d.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',q.id);e.dataTransfer.effectAllowed='move'});x.append(el('b','',nombre(q)),el('small','',[dia&&q.dia?R.escribe(q.dia):'',q.hora,estado(q)].filter(Boolean).join(' · ')),fila(boton(t('Publicar ahora'),()=>va('pub',q),'publicar',{c:R.publicada(q)?'':'prs-ya',di:t('Publicar: {x}',{x:nombre(q)})}),boton(t('Cambiar'),()=>va('edit',q),'cambiar',{di:t('Cambiar')+': '+nombre(q)})));d.append(mini(q),x);return d}
    async function mueve(id,dia){const q=P.find(x=>x.id===id);if(!q||q.dia===dia)return;q.dia=dia;await guarda(q);elegido=dia;pinta();habla(t('Pasa al {x}.',{x:R.escribe(dia)}))}
    const recibe=(n,s)=>{n.addEventListener('dragover',e=>{e.preventDefault();n.classList.add('prs-cae')});n.addEventListener('dragleave',()=>n.classList.remove('prs-cae'));n.addEventListener('drop',e=>{e.preventDefault();mueve(e.dataTransfer.getData('text/plain'),s)})};
    function calendario(){
      const H=R.hoy(),out=[],toca=P.filter(q=>R.toca(q,H));
      if(roto)return [titulo(t('Publicar en redes')),el('p','',t('No se ha podido abrir el calendario en este navegador. Si estás en modo privado, prueba en una ventana normal.'))];
      if(toca.length){const d=el('div','prs-hoy');d.dataset.prs='toca';d.append(titulo(t('Toca hoy')),...toca.map(q=>ficha(q,q.dia!==H)));out.push(d)}
      out.push(boton(t('Nueva publicación'),()=>empieza({dia:''}),'nueva',{c:'prs-ya prs-gran'}));
      const [y,m]=mesA.split('-').map(Number),cab=el('div','prs-mes'),h=titulo(R.escribe(R.dia(y,m,1),{month:'long',year:'numeric'}));h.setAttribute('aria-live','polite');const salta=n=>()=>{mesA=R.dia(y,m+n,1).slice(0,7);pinta();caja.querySelector(`[data-prs=${n<0?'antes':'despues'}]`)?.focus()};
      const ver=el('div','prs-fila');ver.setAttribute('role','group');ver.setAttribute('aria-label',t('Ver el calendario por'));ver.style.marginTop='16px';for(const [k,n] of [['mes','Mes'],['semana','Semana'],['lista','Lista']])ver.append(boton(t(n),()=>{modo=k;pinta();caja.querySelector(`[data-prs=ver-${k}]`)?.focus()},'ver-'+k,{on:modo===k}));out.push(ver);
      if(modo==='mes'){
        cab.append(boton('‹',salta(-1),'antes',{di:t('Mes anterior')}),h,boton('›',salta(1),'despues',{di:t('Mes siguiente')}));out.push(cab);
        const T=el('table'),th=el('thead'),tr=el('tr'),tb=el('tbody'),S7=R.mes(y,m);for(const s of S7[0]){const c=el('th','',R.escribe(s,{weekday:'short'}).replace('.',''));c.scope='col';c.setAttribute('aria-label',R.escribe(s,{weekday:'long'}));tr.append(c)}th.append(tr);
        for(const w of S7){const r=el('tr');for(const s of w){const c=el('td'),L=P.filter(q=>q.dia===s),f=R.senalada(s),b=boton('',()=>{elegido=s;if(s.slice(0,7)!==mesA)mesA=s.slice(0,7);pinta();caja.querySelector(`[data-dia="${s}"]`)?.focus()},'',{on:s===elegido,di:[R.escribe(s),f&&t(f),L.length?L.length===1?t('1 publicación'):t('{n} publicaciones',{n:L.length}):''].filter(Boolean).join(', ')});b.dataset.dia=s;b.append(el('b','',String(Number(s.slice(8)))));if(f)b.append(el('span','prs-fiesta'));
          if(L.length){const g=el('span','prs-minis');g.append(...L.slice(0,L.length>2?1:2).map(mini));if(L.length>2)g.append(el('span','prs-mas','+'+(L.length-1)));b.append(g)}
          if(s.slice(0,7)!==mesA)c.dataset.fuera='';if(s===H){c.dataset.hoy='';b.setAttribute('aria-current','date')}
          recibe(c,s);c.append(b);r.append(c)}tb.append(r)}
        T.append(th,tb);out.push(T);if(mesA!==H.slice(0,7))out.push(boton(t('Volver a hoy'),()=>{mesA=H.slice(0,7);elegido=H;pinta()},'hoy'));
        const L=P.filter(q=>q.dia===elegido),f=R.senalada(elegido),d=el('div');d.dataset.prs='del-dia';const x=R.escribe(elegido);d.append(titulo(x[0].toUpperCase()+x.slice(1)));if(f)d.append(el('p','',t(f)));d.append(...(L.length?L.map(q=>ficha(q)):[el('p','prs-peq',t('Nada para este día.'))]),boton(t('Preparar una para este día'),()=>empieza({dia:elegido}),'nueva-dia'));out.push(d);
      }else if(modo==='semana'){
        const lun=R.suma(elegido,-((new Date(elegido+'T12:00').getDay()+6)%7)),corta={day:'numeric',month:'short'},anda7=n=>()=>{elegido=R.suma(elegido,n);mesA=elegido.slice(0,7);pinta();caja.querySelector(`[data-prs=${n<0?'antes':'despues'}]`)?.focus()};h.textContent=t('Del {a} al {b}',{a:R.escribe(lun,corta),b:R.escribe(R.suma(lun,6),corta)});
        cab.append(boton('‹',anda7(-7),'antes',{di:t('Semana anterior')}),h,boton('›',anda7(7),'despues',{di:t('Semana siguiente')}));out.push(cab);
        for(let i=0;i<7;i++){const s=R.suma(lun,i),f=R.senalada(s),x=R.escribe(s),d=el('div','prs-sem');d.dataset.semana=s;const dia=el('b','',x[0].toUpperCase()+x.slice(1));if(s===H)dia.dataset.hoy=t('Hoy');d.append(dia,boton('+',()=>empieza({dia:s}),'mas-'+s,{di:t('Preparar una para {x}',{x})}));if(f)d.append(el('small','',t(f)));d.append(...P.filter(q=>q.dia===s).map(q=>ficha(q)));recibe(d,s);out.push(d)}
      }else{const L=P.filter(q=>q.dia),d=el('div');d.append(...(L.length?L.map(q=>ficha(q,true)):[el('p','prs-peq',t('Todavía no hay nada en el calendario.'))]));out.push(d)}
      const sin=P.filter(q=>!q.dia);if(sin.length)out.push(titulo(t('Sin fecha')),...sin.map(q=>ficha(q)));
      const usados=new Set(P.map(q=>q.plato)),I3=platos.filter(d=>d.src&&!usados.has(d.id)).slice(0,6);
      if(I3.length){const g=el('div','prs-platos');g.append(...I3.map(d=>tarjeta(d,()=>empieza({plato:d}),t('Preparar una publicación de {x}',{x:d.name}))));out.push(titulo(t('Ideas para publicar')),el('p','prs-peq',t('Platos de tu carta que aún no has usado aquí.')),g)}
      const pr=R.proximas(H);if(pr.length){const g=el('div','prs-fila');g.append(...pr.map(([s,n])=>boton(t(n)+' · '+R.escribe(s,{day:'numeric',month:'short'}),()=>empieza({dia:s,nombre:t(n)}),'fecha-'+s,{di:t('Preparar una para {x}',{x:t(n)+', '+R.escribe(s)})})));out.push(titulo(t('Días que se acercan')),g)}
      out.push(Object.assign(el('p','prs-peq',t('Se guarda solo en este navegador: en otro móvil u ordenador no lo verás. Safari puede borrarlo si pasas una semana sin entrar.')),{style:'margin-top:24px'}));return out;
    }
    function tarjeta(d,f,di){const b=boton('',f,'plato-'+d.id,{di}),i=el('img');i.src=d.src;i.alt='';i.loading='lazy';b.append(i,d.name);return b}

    /* ───── preparar ───── */
    async function empieza({dia='',plato=null,nombre='',accionId,accionVersion,finalidad,titular,texto}={}){
      const q=R.nueva({dia,nombre,...(accionId?{accionId,accionVersion,finalidad,titular,texto}:{})});
      await va('edit',q);
      if(accionId)await guarda(q);
      if(plato)await dePlato(plato);
    }
    const datos=d=>({nombre:d.name,plato:d.id,propia:!!d.own});
    async function dePlato(d){const de=p;habla(t('Preparando el archivo…'));try{const r=await fetch(d.src);if(!r.ok)throw new Error('foto');const b=await r.blob(),m=await R.prepara(new File([b],d.id,{type:b.type||'image/webp'}));if(p!==de)return;await pon(m,datos(d))}catch(e){if(p===de)error(e)}}
    /* el selector de siempre: lo que el local ya ha subido y las imágenes de la Biblioteca, que se copian a sus fotos */
    async function deBiblioteca(){const de=p;try{await window.RestaurantProgressiveRuntime?.loadSharedMedia?.();const e=await window.RestaurantMediaPicker.open({title:t('Elegir una foto o un vídeo')});if(p!==de)return;if(!e){caja.querySelector('[data-prs=biblioteca]')?.focus();return}
      habla(t('Preparando el archivo…'));const b=await (await fetch(await window.RestaurantMedia.url(e.ref))).blob(),m=await R.prepara(new File([b],e.name||'foto',{type:b.type}));if(p!==de)return;await pon(m,{plato:'',propia:!/^biblioteca\//.test(e.ref),nombre:String(e.name||'').replace(/ · DEMO$|\.\w{3,4}$/,'')})}catch(e){console.error('[redes]',e);if(p===de)error(e)}}
    async function deArchivo(f){if(!f)return;const de=p;habla(t('Preparando el archivo…'));try{const m=await R.prepara(f);if(p!==de)return;await pon(m,{plato:'',propia:true,nombre:p.plato?'':p.nombre})}catch(e){if(p===de)error(e)}}
    async function pon(m,x){Object.assign(p,m,x,{desde:0,x:.5,y:.5,zoom:1,segundos:Math.min(p.segundos,60)});p.redes=p.redes.filter(r=>R.sirve(r,p.tipo));if(!p.redes.length)p.redes=['instagram'];suelta();const q=p;let ok=true;try{await R.guardaArchivo(q.id,q.archivo);q.tiene=true}catch(e){console.error('[redes]',e);ok=false}ok=ok&&await guarda(q);if(p!==q)return;pinta();if(!ok)habla(t(SIN_SITIO),true);if(ok)habla(t('Guardado'));navigator.storage?.persist?.().catch(()=>{});caja.querySelector('[data-prs=titular]')?.focus({preventScroll:true})}
    const error=e=>habla({'foto':t('No se ha podido abrir esa foto. Prueba con un JPG o un PNG.'),'video':t('No se ha podido abrir ese vídeo en este navegador. Prueba con un MP4 o ábrelo en Safari.'),'foto-grande':t('Esa foto pesa más de 40 MB.'),'video-grande':t('Ese vídeo pesa más de 200 MB. Recórtalo en tu móvil y vuelve a subirlo.')}[e?.code]||t('No se ha podido abrir esa foto. Prueba con un JPG o un PNG.'),true);
    const cambia=(o,entera)=>{Object.assign(p,o);luego();if(entera){const k=doc.activeElement?.dataset?.prs;suelta();pinta();if(k)caja.querySelector(`[data-prs="${CSS.escape(k)}"]`)?.focus({preventScroll:true})}else redibuja()};
    const campo=(k,x,n,v,f,ev='input')=>{const l=el('label','',x);n.value=v;n.dataset.prs=k;n.addEventListener(ev,()=>f(n.value));l.append(n);return l},elige=(k,x,O,v,f)=>{const s=el('select');for(const [a,b] of O)s.append(new Option(b,a));return campo(k,x,s,v,f,'change')},escribe=(k,x,v,f,max)=>{const i=el('input');i.type='text';i.maxLength=max;return campo(k,x,i,v,f)},casilla=(k,x,v,f)=>{const l=el('label','prs-c'),i=el('input');i.type='checkbox';i.checked=v;i.dataset.prs=k;i.addEventListener('change',()=>f(i.checked));l.append(i,x);return l},corre=(k,x,v,a,b,paso,f)=>{const i=el('input');i.type='range';i.min=a;i.max=b;i.step=paso;return campo(k,x,i,v,z=>f(Number(z)))};
    function editar(){
      const out=[fila(boton(t('‹ Calendario'),()=>va('cal'),'volver')),titulo(t('Tu foto o tu vídeo'))],sube=el('input');sube.type='file';sube.accept='image/*,video/*';sube.hidden=true;sube.dataset.prs='archivo';sube.dataset.noLibrary='';sube.setAttribute('data-no-library','');sube.addEventListener('change',()=>{const f=sube.files[0];sube.value='';deArchivo(f)});
      if(p.accionId){
        const purpose={anuncio:'Anuncio',aviso:'Recordatorio',resultado:'Resultado'}[p.finalidad];
        out.push(el('strong','',t(purpose||'Anuncio')+' · '+p.titular),el('p','prs-peq',t('La fecha del calendario solo cambia la publicación.')));
      }
      out.push(fila(boton(t(p.archivo?'Cambiar la foto o el vídeo':'Subir una foto o un vídeo'),()=>sube.click(),'subir',{c:p.archivo?'':'prs-ya prs-gran'}),boton(t('Elegir de tus fotos o de la Biblioteca'),deBiblioteca,'biblioteca'),sube));
      const L=platos.filter(d=>d.src);if(L.length){const g=el('div','prs-platos');g.append(...L.map(d=>tarjeta(d,()=>dePlato(d))));out.push(el('p','prs-peq',t('O una foto de tu carta')),g)}else if(!p.archivo)out.push(el('p','prs-peq',t('Tu carta aún no tiene fotos.')));
      if(!p.archivo&&p.accionId){
        out.push(el('p','prs-texto',p.texto),borrado());
      }
      if(!p.archivo)return out;
      if(!p.redes.includes(como))como=p.redes[0]||'instagram';
      const redes=el('div','prs-fila');redes.setAttribute('role','group');redes.setAttribute('aria-label',t('¿Dónde lo vas a publicar?'));for(const [k,r] of Object.entries(R.REDES)){if(!R.sirve(k,p.tipo))continue;redes.append(boton(t(r.name),()=>{const on=p.redes.includes(k);if(!on)como=k;cambia({redes:Object.keys(R.REDES).filter(x=>x===k?!on:p.redes.includes(x))},true)},'red-'+k,{on:p.redes.includes(k)}))}
      out.push(titulo(t('¿Dónde lo vas a publicar?')),el('p','prs-peq',t('Elige una o varias.')),redes);
      const vis=el('div','prs-vista'),c=el('canvas');c.setAttribute('role','img');c.dataset.prs='lienzo';vis.append(c);if(p.redes.length>1){const g=el('div','prs-fila');g.setAttribute('role','group');g.setAttribute('aria-label',t('Ver cómo queda en'));for(const k of p.redes)g.append(boton(t(R.REDES[k].name),()=>{como=k;monta(c);g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.prs==='como-'+k)))},'como-'+k,{on:k===como}));vis.append(el('p','prs-peq',t('Ver cómo queda en')),g)}
      if(p.tipo==='video'){const b=boton(t('Ver el vídeo'),()=>{viva=!viva;b.textContent=t(viva?'Parar el vídeo':'Ver el vídeo');if(viva)anda();else media?.n.pause()},'ver');vis.append(b)}monta(c);const taller=el('div','prs-taller'),fuera=out.push.bind(out);taller.append(vis);out.push(taller);out.push=(...n)=>taller.append(...n.filter(Boolean));
      const d=platos.find(x=>x.id===p.plato);out.push(titulo(t('Texto encima de la imagen')));if(d)out.push(fila(boton(t('Poner nombre y precio del plato'),()=>cambia({titular:d.name.slice(0,60),linea:d.price},true),'nombre-precio')));
      out.push(escribe('titular',t('Titular'),p.titular,v=>cambia({titular:v}),60),escribe('linea',t('Línea pequeña'),p.linea,v=>cambia({linea:v}),90),
        fila(elige('sitio',t('Dónde va'),Object.entries(R.SITIOS).map(([k,n])=>[k,t(n)]),p.sitio,v=>cambia({sitio:v})),elige('fondo',t('Detrás del texto'),Object.entries(R.FONDOS).map(([k,n])=>[k,t(n)]),p.fondo,v=>cambia({fondo:v})),elige('letra',t('Letra'),[['rotunda',t('Rotunda')],['marca',t('La de tu web')]],p.letra,v=>{cambia({letra:v});monta(c)})),casilla('firma',t('Poner el nombre de tu local'),p.firma,v=>cambia({firma:v})));
      out.push(titulo(t('Encuadre')));const en=el('div','prs-fila');en.setAttribute('role','group');en.setAttribute('aria-label',t('Encuadre'));for(const [k,n] of [['llenar','Llenar'],['entera','Entera']])en.append(boton(t(n),()=>cambia({encaje:k},true),'encaje-'+k,{on:p.encaje===k}));out.push(en);
      if(p.encaje==='llenar')out.push(fila(corre('zoom',t('Acercar'),p.zoom,1,3,.05,v=>cambia({zoom:v})),corre('x',t('De lado a lado'),p.x,0,1,.01,v=>cambia({x:v})),corre('y',t('De arriba abajo'),p.y,0,1,.01,v=>cambia({y:v}))));
      if(p.tipo==='video'){const D=p.dura||0;out.push(fila(D>6.5&&corre('desde',t('Empieza en el segundo'),p.desde,0,Math.max(0,Math.floor((D-1)*10)/10),.1,v=>{cambia({desde:v});if(media&&!viva){media.n.currentTime=Math.min(D-.05,v)}}),elige('segundos',t('Duración'),R.SEGUNDOS.map(n=>[n,t('{n} segundos',{n})]),p.segundos,v=>cambia({segundos:Number(v)},true))),casilla('sonido',t('Dejar el sonido del vídeo'),p.sonido,v=>{cambia({sonido:v});if(media)media.n.muted=!v}));if(p.redes.includes('google')&&p.segundos>30)out.push(el('p','prs-peq',t('En la Ficha de Google, mejor de 30 segundos o menos.')))}
      out.push=fuera;const a=el('textarea'),n=el('p','prs-peq');a.maxLength=5000;const cuenta=()=>{const L=p.texto.length,x=p.redes.find(r=>R.REDES[r].letras&&L>R.REDES[r].letras);n.textContent=!L?'':x?t('{n} letras. En {x} puede no caber entero.',{n:I.number(L),x:t(R.REDES[x].name)}):t('{n} letras',{n:I.number(L)})},escribeTexto=v=>{p.texto=v;a.value=v;cuenta();luego()};
      out.push(titulo(t('Texto de la publicación')),el('p','prs-peq',t('Es lo que se lee junto a la foto. Revísalo antes de publicar.')),fila(d&&boton(t('Escribir con los datos del plato'),()=>{const x=[d.name,d.text,d.price].filter(Boolean).join('\n');escribeTexto(p.texto.trim()?p.texto.trimEnd()+'\n\n'+x:x);a.focus()},'texto-plato'),webDe()&&boton(t('Añadir el enlace de tu web'),()=>{if(!p.texto.includes(webDe()))escribeTexto((p.texto.trimEnd()+'\n\n'+webDe()).trim());habla(t('El enlace solo funciona si tu web está publicada.'));a.focus()},'enlace')),campo('texto',t('Texto de la publicación'),a,p.texto,v=>{p.texto=v;cuenta();luego()}),n);cuenta();
      const f=el('input'),o=el('input');f.type='date';o.type='time';out.push(titulo(t('¿Qué día?')),fila(campo('dia',t('Día'),f,p.dia,v=>{if(v&&!R.valido(v))return;cambia({dia:v});if(v){elegido=v;mesA=v.slice(0,7)}aviso()},'change'),campo('hora',t('Hora, si quieres'),o,p.hora,v=>{cambia({hora:v});aviso()},'change')));
      const av=el('div'),aviso=()=>{av.replaceChildren(...recuerda())};aviso();out.push(av,fila(boton(t('Guardar en el calendario'),async()=>{if(p.dia){elegido=p.dia;mesA=p.dia.slice(0,7)}await va('cal');habla(t('Guardado'))},'listo'),boton(t('Publicar ahora'),()=>va('pub',p),'publicar',{c:'prs-ya'})));
      out.push(borrado());return out;
    }
    function borrado(){
      const zona=el('div','prs-fila');zona.style.marginTop='24px';const pide=()=>zona.replaceChildren(boton(t('Borrar'),()=>{zona.replaceChildren(el('p','',t('¿Borrar esta publicación?')),boton(t('Sí, borrar'),quita,'si-borrar'),boton(t('No, dejarla'),()=>{pide();zona.querySelector('button').focus()},'no-borrar'));zona.querySelector('[data-prs=no-borrar]').focus()},'borrar'));pide();return zona;
    }
    async function quita(){const q=p;clearTimeout(reloj);reloj=0;p=null;await cola;try{await R.borra(q.id);P=P.filter(x=>x.id!==q.id)}catch(e){console.error('[redes]',e)}await va('cal');habla(t('Publicación borrada.'))}
    function recuerda(){if(!p.dia)return [];const b=boton(t('Descargar el aviso'),()=>{const c=R.cita(p,{titulo:t('Publicar en redes: {x}',{x:nombre(p)}),texto:p.texto,enlace:studioDe()});baja(new File([c],(p.dia+'-'+R.nombreArchivo(p,'aviso',null,'ics')),{type:'text/calendar'}))},'aviso');const h=titulo(t('Aviso en el calendario de tu móvil'));return [h,el('p','prs-peq',t('Ábrelo y tu calendario te avisará ese día. Si cambias la fecha aquí, descárgalo otra vez.')),fila(b)]}
    async function monta(c){
      const yo=++turno,q=p;try{const f=R.formato(como,q.tipo),F=V.FORMATS[f];if(!media){const m=await R.abre(q);if(p!==q||!c.isConnected&&yo!==turno){m.suelta();return}media=m;if(q.tipo==='video'){m.n.muted=!q.sonido;m.n.addEventListener('seeked',()=>{if(!viva)redibuja()});m.n.currentTime=Math.min(m.dura-.05,q.desde+.05)}}
        if(yo!==turno)return;await V.letters();await doc.fonts?.load?.('700 100px "Barlow Condensed"').catch(()=>{});if(yo!==turno||!media)return;c.width=Math.round(F.w/2);c.height=Math.round(F.h/2);S={c,x:c.getContext('2d',{alpha:false}),f};redibuja()}catch(e){console.error('[redes]',e);if(yo===turno&&p===q)error(e.code?e:{code:q.tipo})}
    }
    function redibuja(){if(!S||!media||!p)return;S.e=R.escena(p,media,{formato:S.f,marca:marca(),escala:.5});R.pinta(S.x,S.e);S.c.setAttribute('aria-label',t('Vista previa: {x}',{x:[t(R.REDES[como].name),nombre(p),p.linea].filter(Boolean).join(', ')}))}
    function anda(){const m=media,v=m?.n;if(!v||!S)return;const fin=()=>p.desde+Math.min(p.segundos,m.dura-p.desde);v.muted=!p.sonido;if(v.currentTime<p.desde||v.currentTime>=fin()-.05)v.currentTime=p.desde;v.play().catch(()=>{});(function paso(){if(!viva||media!==m||!host.isConnected){v.pause();return}if(S.c.offsetParent&&!doc.hidden){if(v.currentTime>=fin()||v.ended){v.currentTime=p.desde;v.play().catch(()=>{})}redibuja()}else{v.pause();viva=false;const b=caja.querySelector('[data-prs=ver]');if(b)b.textContent=t('Ver el vídeo');return}requestAnimationFrame(paso)})()}

    /* ───── publicar ───── */
    const baja=f=>{const u=URL.createObjectURL(f),a=el('a');a.href=u;a.download=f.name;doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
    /* copiar no puede esperar: el navegador solo lo permite en el mismo toque */
    const copia=x=>{if(!x)return Promise.resolve(false);try{return navigator.clipboard.writeText(x).then(()=>true,()=>false)}catch{return Promise.resolve(false)}};
    const movil=()=>matchMedia('(pointer:coarse)').matches,comparte=f=>movil()&&!!navigator.canShare?.({files:[f]});
    function hazlo(f){if(listo.has(f))return listo.get(f);const q=p,c=trabajo=new AbortController(),r={p:0};r.promesa=R.haz(q,f,{marca:marca(),signal:c.signal,onProgress:v=>{r.p=v;caja.querySelectorAll(`progress[data-f=${f}]`).forEach(n=>{n.value=v})}}).then(x=>{r.hecho=x;return x},e=>{listo.delete(f);throw e}).finally(()=>{if(trabajo===c)trabajo=null});listo.set(f,r);return r}
    function publicar(){
      const q=p,out=[fila(boton(t('‹ Calendario'),()=>va('cal'),'volver'),boton(t('Cambiar'),()=>va('edit',q),'cambiar'))],h=titulo(t('Publicar: {x}',{x:nombre(q)})),redes=q.redes.filter(r=>R.sirve(r,q.tipo));out.push(h);
      if(!redes.length||!q.archivo){out.push(el('p','',t('Elige al menos una red.')));return out}
      out.push(el('p','',t('Pulsa el botón de cada red. Cuando la hayas publicado, márcala aquí: el Studio no puede saberlo.')));
      for(const k of redes)out.push(una(q,k));
      out.push(titulo(t('Texto que se copia')),el('p',q.texto?'prs-texto':'prs-peq',q.texto||t('Esta publicación aún no tiene texto.')));if(q.texto)out.push(fila(boton(t('Copiar el texto'),async()=>{const ok=await copia(q.texto);habla(t(ok?'Texto copiado.':'No se ha podido copiar. Selecciona el texto y cópialo a mano.'),!ok)},'copiar')));
      out.push(...recuerda());
      if(q.tipo==='foto')Promise.resolve().then(async()=>{for(const f of new Set(redes.map(k=>R.formato(k,q.tipo))))try{await hazlo(f).promesa;if(p===q&&vista==='pub')repinta()}catch(e){if(p===q)fallo(e)}});
      return out;
    }
    const repinta=()=>{for(const d of caja.querySelectorAll('.prs-red')){const k=doc.activeElement?.closest?.('.prs-red')===d?doc.activeElement.dataset.prs:'',n=una(p,d.dataset.red);d.replaceWith(n);if(k)(n.querySelector(`[data-prs="${CSS.escape(k)}"]`)||n.querySelector('button,a'))?.focus({preventScroll:true})}};
    const fallo=e=>habla(e?.name==='AbortError'?t('Cancelado.'):e?.code==='h264'?t('Este navegador no sabe crear vídeos MP4 para redes. Abre esta página en Chrome, Edge o Safari al día.'):t('No se ha podido preparar el archivo. Prueba otra vez.'),e?.name!=='AbortError');
    function una(q,k){
      const r=R.REDES[k],f=R.formato(k,q.tipo),J=listo.get(f),A=J?.hecho,d=el('div','prs-red'),N=t(r.name),texto=r.sinTexto?'':q.texto;d.dataset.red=k;d.append(el('h5','',N));if(r.mensaje)d.append(el('p','prs-peq',t('Se abre WhatsApp y eliges tú a quién. Descarga antes la imagen si quieres mandarla. Para escribir a muchos a la vez hace falta una cuenta de empresa y el permiso de cada cliente.')));if(r.sinTexto&&q.texto)d.append(el('p','prs-peq',t('Aquí no se pega texto: va dentro de la imagen.')));
      if(!A){
        if(J){const b=el('progress');b.max=1;b.value=J.p;b.dataset.f=f;b.setAttribute('aria-label',t(q.tipo==='video'?'Creando el vídeo. No cierres esta pestaña.':'Preparando el archivo…'));d.append(b);if(q.tipo==='video')d.append(fila(boton(t('Cancelar'),()=>trabajo?.abort(),'cancelar')))}
        else if(q.tipo==='video')d.append(fila(boton(t('Crear el vídeo para {x}',{x:N}),async()=>{if(trabajo)return;const j=hazlo(f);habla(t('Creando el vídeo. No cierres esta pestaña.'));repinta();try{const x=await j.promesa;if(p!==q)return;repinta();habla(t({original:'Vídeo listo: {n} segundos. El original no trae sonido.',navegador:'Vídeo listo: {n} segundos, pero sin sonido: este navegador no sabe crearlo. Prueba en Chrome o Safari, en un móvil o un ordenador al día.'}[x.mudo]||'Vídeo listo: {n} segundos.',{n:I.number(x.dura,Number.isInteger(x.dura)?0:1)}))}catch(e){if(p===q){repinta();fallo(e)}}},'crear',{c:'prs-ya'})));
        else d.append(el('p','prs-peq',t('Preparando el archivo…')));
      }else{
        const abrir=r.mensaje?R.enlaceCliente(q.texto):r.abre,a=el('a','prs-b'+(r.mensaje?' prs-ya':''),r.mensaje?t('Escribir en WhatsApp'):t('Abrir {x}',{x:N}));a.href=abrir;a.target='_blank';a.rel='noopener noreferrer';a.dataset.prs='abrir';const b=boton(t('Descargar'),()=>{baja(A.file);habla(t('Archivo listo.'))},'descargar',{di:t('Descargar')+': '+N});
        const primero=comparte(A.file)?boton(t('Compartir en {x}',{x:N}),()=>{/* el texto y la hoja de compartir, en el mismo toque: Safari no deja esperar entre los dos */const cp=copia(texto);navigator.share({files:[A.file],...(texto?{text:texto}:{})}).then(async()=>habla(texto&&await cp?t('El texto está copiado: pégalo si {x} no lo pone solo.',{x:N}):t('Archivo listo.')),()=>habla(t('No se ha compartido nada.')))},'compartir',{c:'prs-ya'})
          :r.mensaje?null:boton(t('Descargar y abrir {x}',{x:N}),async()=>{const cp=copia(texto),w=window.open(abrir,'_blank');if(w)w.opener=null;baja(A.file);const ok=await cp;habla(!w?t('El navegador no ha dejado abrir la red. Usa el botón «Abrir {x}».',{x:N}):t(ok?'Archivo descargado y texto copiado. Súbelo en la pestaña que se ha abierto.':'Archivo descargado. Súbelo en la pestaña que se ha abierto.'),!w)},'bajar-abrir',{c:'prs-ya'});
        d.append(fila(primero,...(r.mensaje?[a,b]:[b,a])));
      }
      const hecha=q.hecha?.[k];d.append(fila(hecha&&el('span','prs-ok','✓ '+t('Marcada como publicada')),boton(t(hecha?'Quitar la marca':'Ya la he publicado'),async()=>{q.hecha={...q.hecha};if(hecha)delete q.hecha[k];else q.hecha[k]=Date.now();await guarda(q);repinta();caja.querySelector(`[data-red=${k}] [data-prs=hecha]`)?.focus({preventScroll:true})},'hecha',{di:t(hecha?'Quitar la marca':'Ya la he publicado')+': '+N})));return d;
    }

    async function lee(){try{P=await R.lista();roto=false}catch(e){console.error('[redes]',e);roto=true}}
    async function carta(){const c=C()?.previewSnapshot?.()||C()?.snapshot?.()||{},said=(c.i18n||{})[I.lang()]?.dishes||{},m=new Map((c.dishes||[]).map(d=>[V.txt(d?.id),[said[d?.id]?.short,said[d?.id]?.description,d?.short,d?.description].map(V.txt).find(Boolean)||'']));platos=(await K.dishesOf(c)).map(d=>({...d,text:m.get(d.id)||''}))}
    async function refresca(){await yaMismo();if(vista==='cal'){await Promise.all([lee(),carta()]);if(vista==='cal')pinta()}}
    I.onChange(async()=>{if(!host.isConnected)return;await yaMismo();await carta();if(!trabajo){suelta();pinta()}});
    return {refresca,empieza,deArchivo,va,marca,async guardado(){await yaMismo();return R.lista()},estado:()=>({vista,elegido,mesA,modo,como,p:p&&{...p},total:P.length,media:!!media,pintado:!!S?.e,caja:S?.e?.caja||null,lienzo:S&&[S.c.width,S.c.height]})};
  }

  /* ───────── pestaña del Studio ───────── */
  let nav=null,btn=null,panel=null,ui=null;
  function show(){nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn));doc.querySelectorAll('#studio .studio-panel').forEach(x=>{x.hidden=x!==panel});ui??=mount(panel.querySelector('.prs-host'));ui.refresca();const sc=doc.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    nav=doc.querySelector('#studio .studio-nav');const scroll=doc.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    panel=el('section','studio-panel');panel.dataset.panel='publicar-redes';panel.hidden=true;const intro=el('div','panel-intro'),h=el('h3'),lead=el('p');intro.append(h,lead);btn=el('button');
    const di=()=>{h.textContent=btn.textContent=t('Publicar en redes');lead.textContent=t('Prepara una foto o un vídeo, ponle texto y elige el día. Publicar lo haces tú, con tu cuenta.')};di();I.onChange(di);
    panel.append(intro,el('div','prs-host'));scroll.append(panel);btn.type='button';btn.dataset.panel='publicar-redes';nav.append(btn);btn.addEventListener('click',show);doc.documentElement.dataset.publicarRedes='lista';
    doc.dispatchEvent(new Event('restaurant:redes-lista'));
    return true;
  }
  const tab=()=>{if(!install()){const mo=new MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(doc.documentElement,{childList:true,subtree:true})}};
  window.RestaurantPublicarStudio=Object.freeze({mount,show,tab,comprobarAccion(fn){verificar=fn},get ui(){return ui}});
})();
