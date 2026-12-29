/* Publicar en redes (C26, 29/12/2026) · motor: qué redes hay, cómo se compone la imagen, dónde se guarda y qué día toca.
   Pedido por Juan: material propio con texto, un botón por red, WhatsApp y calendario.

   · Todo ocurre en el navegador del dueño. No se sube nada ni se manda nada: publicar lo hace él, en su red y con su cuenta.
   · NO va en el proyecto de la web: ese proyecto se publica, y los planes del local quedarían a la vista de cualquiera. Vive en IndexedDB, separado por local.
   · La foto no se retoca: se encuadra y se le pone texto. Si no es del local, lleva escrito «Imagen orientativa».
   · Cada red recibe su propio archivo, con su formato, a partir de la misma publicación.
   · El vídeo propio se recorre fotograma a fotograma y sale en H.264 con el motor de «Vídeo de tus platos», con su sonido si lo tiene.
   DORMIDO: solo se descarga con el Studio abierto y redes-status encendido (PUBLICAR_REDES_TEST=1). Ver docs/PUBLICAR-EN-REDES.md */
(function(root){
  'use strict';
  const V=root.VideoPlatos,N=root.VideoPlatosSonido,I=root.RestaurantIdiomas;if(!V||!N||!I||root.PublicarRedes)return;
  const doc=root.document,{wrap,safe,small}=V.kit;

  /* ───────── redes ─────────
     foto y video: el formato con el que se prepara cada una. abre: la página donde se sube desde un ordenador.
     letras: a partir de cuántas avisamos de que el texto puede no caber. Es una cifra prudente nuestra, no un límite prometido por la red */
  const REDES={
    instagram:{name:'Instagram',foto:'retrato',video:'vertical',abre:'https://www.instagram.com/',letras:2200},
    historias:{name:'Historias de Instagram',foto:'vertical',video:'vertical',abre:'https://www.instagram.com/',sinTexto:true},
    facebook:{name:'Facebook',foto:'retrato',video:'vertical',abre:'https://www.facebook.com/',letras:5000},
    tiktok:{name:'TikTok',foto:'vertical',video:'vertical',abre:'https://www.tiktok.com/tiktokstudio/upload',letras:2200},
    google:{name:'Ficha de Google',foto:'cuadrado',video:'cuadrado',abre:'https://business.google.com/',letras:1500,segundos:30},
    shorts:{name:'YouTube Shorts',video:'vertical',abre:'https://studio.youtube.com/',letras:5000},
    estado:{name:'Estado de WhatsApp',foto:'vertical',video:'vertical',abre:'https://web.whatsapp.com/',sinTexto:true},
    cliente:{name:'WhatsApp a un cliente',foto:'cuadrado',video:'vertical',abre:'https://wa.me/',mensaje:true,letras:2000}};
  const TIPOS={foto:'Foto',video:'Vídeo'},FONDOS={sombra:'Sombra',clara:'Franja clara',oscura:'Franja oscura',marca:'Tu color'},SITIOS={arriba:'Arriba',centro:'En el centro',abajo:'Abajo'};
  const SEGUNDOS=[6,10,15,30,60],MAX_FOTO=40e6,MAX_VIDEO=200e6,LADO=2400;
  const sirve=(red,tipo)=>!!REDES[red]?.[tipo],formato=(red,tipo)=>REDES[red]?.[tipo]||(tipo==='foto'?'retrato':'vertical');
  const enlaceCliente=texto=>REDES.cliente.abre+'?text='+encodeURIComponent(texto||'');

  /* ───────── días ───────── una fecha es siempre AAAA-MM-DD en la hora del local: sin zonas ni medianoches que bailen */
  const dos=n=>String(n).padStart(2,'0'),dia=(y,m,d)=>{const f=new Date(y,m-1,d,12);return `${f.getFullYear()}-${dos(f.getMonth()+1)}-${dos(f.getDate())}`},partes=s=>String(s).split('-').map(Number),valido=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&dia(...partes(s))===s;
  const hoy=(d=new Date())=>dia(d.getFullYear(),d.getMonth()+1,d.getDate()),suma=(s,n)=>{const [y,m,d]=partes(s);return dia(y,m,d+n)},fecha=s=>{const [y,m,d]=partes(s);return new Date(y,m-1,d,12)};
  const lengua=()=>I.lang()==='en'?'en-GB':'es-ES',escribe=(s,o={weekday:'long',day:'numeric',month:'long'})=>fecha(s).toLocaleDateString(lengua(),o);
  /* las semanas completas que pisa un mes, de lunes a domingo */
  function mes(y,m){const uno=dia(y,m,1),atras=(fecha(uno).getDay()+6)%7,L=[];let s=suma(uno,-atras);do{L.push(Array.from({length:7},(_,i)=>suma(s,i)));s=suma(s,7)}while(partes(s)[1]===((m-1)%12)+1);return L}
  /* Domingo de Pascua (algoritmo gregoriano anónimo) */
  function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+19*l)/433),n=h+l-7*m,p=Math.floor((n+90)/25);return dia(y,p,(n+33*p+19)%32)}
  /* días en los que un restaurante de España suele tener algo que contar */
  function senaladas(y){const P=pascua(y),mayo=fecha(dia(y,5,1)).getDay();return new Map([[dia(y,1,1),'Año Nuevo'],[dia(y,1,6),'Reyes'],[dia(y,2,14),'San Valentín'],[suma(P,-47),'Martes de Carnaval'],[dia(y,3,19),'Día del Padre'],[suma(P,-3),'Jueves Santo'],[suma(P,-2),'Viernes Santo'],[P,'Domingo de Pascua'],[dia(y,4,23),'Sant Jordi'],[dia(y,5,1),'Día del Trabajo'],[dia(y,5,1+(7-mayo)%7),'Día de la Madre'],[dia(y,6,23),'Noche de San Juan'],[dia(y,8,15),'La Asunción'],[dia(y,10,12),'Fiesta Nacional'],[dia(y,10,31),'Halloween'],[dia(y,11,1),'Todos los Santos'],[dia(y,12,6),'Día de la Constitución'],[dia(y,12,8),'La Inmaculada'],[dia(y,12,24),'Nochebuena'],[dia(y,12,25),'Navidad'],[dia(y,12,31),'Nochevieja']])}
  const senalada=s=>senaladas(partes(s)[0]).get(s)||'';
  const proximas=(desde,n=3,dias=60)=>{const y=partes(desde)[0],fin=suma(desde,dias);return [...senaladas(y),...senaladas(y+1)].filter(([d])=>d>=desde&&d<=fin).sort((a,b)=>a[0]<b[0]?-1:1).slice(0,n)};

  /* ───────── cita para el calendario del móvil ───────── el aviso lo da el teléfono del dueño; nosotros no mandamos nada */
  const escapa=s=>String(s??'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
  /* la norma (RFC 5545) corta las líneas a 75 octetos, sin partir una letra */
  function pliega(l){const E=new TextEncoder(),out=[];let s='',n=0;for(const c of l){const k=E.encode(c).length;if(n+k>(out.length?74:75)){out.push(s);s='';n=0}s+=c;n+=k}out.push(s);return out.join('\r\n ')}
  function cita(p,{titulo,texto='',enlace='',ahora=new Date()}={}){
    if(!valido(p.dia))return '';const d=p.dia.replaceAll('-',''),h=/^\d{2}:\d{2}$/.test(p.hora||'')?p.hora.replace(':',''):'',u=ahora.toISOString().replace(/[-:]|\.\d+/g,'');
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Food Studio//Publicar en redes//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+p.id+'@food-studio','DTSTAMP:'+u,
      ...(h?['DTSTART:'+d+'T'+h+'00','DURATION:PT15M']:['DTSTART;VALUE=DATE:'+d]),'SUMMARY:'+escapa(titulo),...(texto||enlace?['DESCRIPTION:'+escapa([texto,enlace].filter(Boolean).join('\n\n'))]:[]),...(enlace?['URL:'+enlace]:[]),
      'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+escapa(titulo),'TRIGGER:'+(h?'PT0M':'PT10H'),'END:VALARM','END:VEVENT','END:VCALENDAR'].map(pliega).join('\r\n')+'\r\n';
  }

  /* ───────── dónde se guarda ─────────
     La ficha y su archivo, por separado: la ficha se reescribe con cada letra, y un vídeo de 200 MB no puede ir detrás */
  let base=null;const abrir=()=>base??=new Promise((ok,no)=>{const r=root.indexedDB.open('food-studio-redes',1);r.onupgradeneeded=()=>{r.result.createObjectStore('publicaciones',{keyPath:'id'}).createIndex('local','local');r.result.createObjectStore('archivos')};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();base=null};ok(r.result)};r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('bloqueada'))}).catch(e=>{base=null;throw e});
  const con=async(donde,modo,f)=>{const b=await abrir();return new Promise((ok,no)=>{const x=b.transaction(donde,modo),r=f(...[donde].flat().map(k=>x.objectStore(k)));x.oncomplete=()=>ok(r?.result);x.onerror=x.onabort=()=>no(x.error||new Error('guardar'))})};
  const local=()=>root.RestaurantLocal?.id?.()||'sin-local';
  /* lo que se está escribiendo se apunta al momento y sin esperas: si la pestaña se cierra antes de llegar a la base, al volver sigue ahí.
     Sin la miniatura, que pesa. Se borra en cuanto la base tiene eso mismo */
  const NOTA='food-studio-redes:',nota=id=>{try{return root.localStorage.getItem(NOTA+id)}catch{return null}},tira=(id,v)=>{try{if(v===undefined||nota(id)===v)root.localStorage.removeItem(NOTA+id)}catch{}};
  const apunta=p=>{const {archivo,mini,...x}=p;x.local||=local();x.cambiada=Date.now();try{root.localStorage.setItem(NOTA+p.id,JSON.stringify(x));return true}catch{return false}};
  async function recupera(L){let K=[];try{K=Object.keys(root.localStorage).filter(k=>k.startsWith(NOTA))}catch{}
    for(const k of K){const id=k.slice(NOTA.length),v=nota(id);let x=null;try{x=JSON.parse(v)}catch{}if(!x||x.id!==id){tira(id,v);continue}if(x.local!==local())continue;const i=L.findIndex(q=>q.id===id);if(i>=0&&L[i].cambiada>x.cambiada){tira(id,v);continue}
      const q=i<0?{mini:'',...x}:{...L[i],...x};if(i<0)L.push(q);else L[i]=q;try{await guarda(q)}catch(e){console.error('[redes]',e)}}return L}
  const lista=async()=>(await recupera((await con('publicaciones','readonly',s=>s.index('local').getAll(local())))||[])).sort((a,b)=>(a.dia||'9')<(b.dia||'9')?-1:(a.dia||'9')>(b.dia||'9')?1:(a.hora||'')<(b.hora||'')?-1:(a.hora||'')>(b.hora||'')?1:a.creada-b.creada);
  const guarda=async p=>{const {archivo,...x}=p,v=nota(p.id);x.local||=local();x.cambiada=Date.now();await con('publicaciones','readwrite',s=>s.put(x));if(v)tira(p.id,v);return x};
  /* hay navegadores (Safari en privado) que no dejan guardar un archivo tal cual, pero sí sus bytes */
  async function guardaArchivo(id,b){try{await con('archivos','readwrite',s=>s.put(b,id))}catch(e){if(e?.name==='QuotaExceededError')throw e;const v={type:b.type,bytes:await b.arrayBuffer()};await con('archivos','readwrite',s=>s.put(v,id))}}
  const archivo=async id=>{const v=await con('archivos','readonly',s=>s.get(id));/* no se mira v.bytes: los archivos ya tienen un método con ese nombre */return !v||v instanceof Blob?v||null:new Blob([v.bytes],{type:v.type})};
  const borra=async id=>{await con(['publicaciones','archivos'],'readwrite',(s,a)=>{s.delete(id);a.delete(id)});tira(id)};
  const nueva=o=>({id:root.crypto?.randomUUID?.()||'p'+Date.now()+Math.random().toString(36).slice(2),local:local(),tipo:'foto',archivo:null,tiene:false,mini:'',nombre:'',plato:'',propia:true,redes:['instagram'],titular:'',linea:'',sitio:'abajo',fondo:'sombra',letra:'rotunda',firma:false,encaje:'llenar',zoom:1,x:.5,y:.5,desde:0,segundos:15,sonido:true,texto:'',dia:'',hora:'',hecha:{},creada:Date.now(),...o});
  /* una red está pendiente hasta que el dueño dice que la ha publicado */
  const pendientes=p=>p.redes.filter(r=>sirve(r,p.tipo)&&!p.hecha?.[r]),publicada=p=>p.redes.some(r=>sirve(r,p.tipo))&&!pendientes(p).length,toca=(p,h=hoy())=>!!p.dia&&p.dia<=h&&!publicada(p);

  /* ───────── material ───────── */
  const falla=(code,m=code)=>Object.assign(new Error(m),{code}),lienzo=(w,h)=>{const c=doc.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  const blob=(c,type='image/jpeg',q=.92)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(falla('foto')),type,q));
  function abreFoto(b){return new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>ok({n:i,w:i.naturalWidth,h:i.naturalHeight,suelta:()=>URL.revokeObjectURL(u)});i.onerror=()=>{URL.revokeObjectURL(u);no(falla('foto'))};i.src=u})}
  const espera=(v,ev,ms,code)=>new Promise((ok,no)=>{const fin=f=>()=>{clearTimeout(k);v.removeEventListener(ev,si);v.removeEventListener('error',mal);f()},si=fin(ok),mal=fin(()=>no(falla(code))),k=setTimeout(mal,ms);v.addEventListener(ev,si);v.addEventListener('error',mal)});
  async function abreVideo(b){
    const u=URL.createObjectURL(b),v=doc.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';const suelta=()=>{v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(u)};
    try{const l=espera(v,'loadeddata',20000,'video');v.src=u;v.load();await l;
      /* los vídeos grabados en el navegador no dicen cuánto duran hasta que se llega al final */
      if(!Number.isFinite(v.duration)){const s=espera(v,'durationchange',8000,'video');v.currentTime=1e7;await s;v.currentTime=0}
      if(!v.videoWidth||!(v.duration>.3)||!Number.isFinite(v.duration))throw falla('video');return {n:v,w:v.videoWidth,h:v.videoHeight,dura:v.duration,suelta};
    }catch(e){suelta();throw e}
  }
  const abre=p=>p.tipo==='video'?abreVideo(p.archivo):abreFoto(p.archivo);
  /* lo que se guarda: la foto, a un tamaño que sobra para cualquier red; el vídeo, tal cual */
  async function prepara(file){
    const tipo=/^video\//.test(file.type)||/\.(mp4|mov|m4v|webm)$/i.test(file.name||'')?'video':'foto';
    if(file.size>(tipo==='video'?MAX_VIDEO:MAX_FOTO))throw falla(tipo==='video'?'video-grande':'foto-grande');
    const m=tipo==='video'?await abreVideo(file):await abreFoto(file);
    try{
      if(tipo==='video'&&m.n.currentTime<.05){const s=espera(m.n,'seeked',8000,'video');m.n.currentTime=Math.min(.6,m.dura/3);await s}
      const k=Math.min(1,LADO/Math.max(m.w,m.h)),alfa=/png|webp|avif/.test(file.type);let archivo=file;
      if(tipo==='foto'&&(k<1||!/^image\/(jpeg|png|webp)$/.test(file.type))){const c=lienzo(m.w*k,m.h*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m.n,0,0,c.width,c.height);archivo=await blob(c,alfa?'image/png':'image/jpeg')}
      const q=Math.max(160/m.w,160/m.h),c=lienzo(160,160),x=c.getContext('2d');x.fillStyle='#e9e2d3';x.fillRect(0,0,160,160);x.imageSmoothingQuality='high';x.drawImage(m.n,(160-m.w*q)/2,(160-m.h*q)/2,m.w*q,m.h*q);
      return {tipo,archivo,mini:c.toDataURL('image/jpeg',.8),dura:m.dura||0};
    }finally{m.suelta()}
  }

  /* ───────── componer ───────── */
  const claro=h=>{const l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return l[0]*.2126+l[1]*.7152+l[2]*.0722},color=h=>/^#[0-9a-f]{6}$/i.test(h||'')?h:'#151512',tinta=h=>claro(color(h))>.18?'#151512':'#ffffff';
  function escena(p,m,{formato:f,marca={},escala=1}={}){
    const F=V.FORMATS[f]||V.FORMATS.retrato,W=Math.round(F.w*escala),H=Math.round(F.h*escala),S={W,H,u:Math.min(W,H)/1080,format:f,font:{...V.FONTS[p.letra==='marca'?'marca':'rotunda']},p,m,marca};if(p.letra==='marca'&&marca.letra)S.font.css=marca.letra;
    if(p.encaje==='entera'){const c=lienzo(24,24*H/W),x=c.getContext('2d');S.velo=c;S.pintaVelo=()=>cubre(x,m,c.width,c.height,1,.5,.5);S.pintaVelo()}return S;
  }
  function cubre(x,m,W,H,z,fx,fy){const k=Math.max(W/m.w,H/m.h)*z,w=m.w*k,h=m.h*k;x.drawImage(m.n,(W-w)*fx,(H-h)*fy,w,h)}
  function ajusta(x,S,texto,max,size,filas,min){let s=size,L;for(;;){x.font=`${S.font.w} ${s}px ${S.font.css}`;L=wrap(x,texto,max);if(L.length<=filas&&L.every(l=>x.measureText(l).width<=max)||s<=min*S.u)return {s,L};s*=.94}}
  /* pinta igual la vista previa y el archivo */
  function pinta(x,S){
    const {W,H,u,p,m}=S,M=safe(S);x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#17130f';x.fillRect(0,0,W,H);
    /* sin fondo, un plato recortado necesita uno: papel claro. Las fotos opacas lo tapan */
    if(S.velo){S.pintaVelo();x.drawImage(S.velo,0,0,W,H);x.fillStyle='rgba(12,8,5,.42)';x.fillRect(0,0,W,H);const k=Math.min(W/m.w,H/m.h);x.drawImage(m.n,(W-m.w*k)/2,(H-m.h*k)/2,m.w*k,m.h*k)}
    else{x.fillStyle='#e9e2d3';x.fillRect(0,0,W,H);cubre(x,m,W,H,Math.min(3,Math.max(1,p.zoom||1)),p.x,p.y)}
    const T=V.txt(p.titular),L=V.txt(p.linea),firma=p.firma?V.txt(S.marca.nombre):'',nota=p.propia?'':I.t('Imagen orientativa'),max=W-M.l-M.r;x.textBaseline='alphabetic';x.textAlign='left';
    if(T||L||firma){
      const franja=p.fondo!=='sombra',pad=franja?44*u:0,ancho=max-pad*2,t=T?ajusta(x,S,T,ancho,(S.format==='vertical'?132:116)*u,4,40):{s:0,L:[]},lh=t.s*S.font.lh;let ls=46*u,ll=[];
      if(L)for(;;){x.font=`500 ${ls}px "Instrument Sans",system-ui,sans-serif`;ll=wrap(x,L,ancho);if(ll.length<=4&&ll.every(l=>x.measureText(l).width<=ancho)||ls<=26*u)break;ls*=.94}
      const alto=(t.L.length?t.s*.78+(t.L.length-1)*lh:0)+(ll.length?(t.L.length?ls*1.5:ls*.8)+(ll.length-1)*ls*1.3:0)+(firma?(t.L.length||ll.length?72*u:28*u):0),caja=alto+pad*2,arriba=M.t,abajo=H-M.b-(nota?56*u:0)-caja,y0=p.sitio==='arriba'?arriba:p.sitio==='centro'?(H-caja)/2:abajo;
      let tono='#ffffff';
      if(franja){const c=p.fondo==='clara'?'#fffdf8':p.fondo==='oscura'?'#151512':color(S.marca.color);tono=tinta(c);x.font=`${S.font.w} ${t.s}px ${S.font.css}`;x.fillStyle=c;x.fillRect(M.l,y0,max,caja)}
      else{const g=p.sitio==='arriba'?x.createLinearGradient(0,0,0,Math.min(H,y0+caja+320*u)):p.sitio==='centro'?null:x.createLinearGradient(0,H,0,Math.max(0,y0-320*u));if(g){g.addColorStop(0,'rgba(10,7,4,.86)');g.addColorStop(.6,'rgba(10,7,4,.62)');g.addColorStop(1,'rgba(10,7,4,0)');x.fillStyle=g}else x.fillStyle='rgba(10,7,4,.58)';x.fillRect(0,0,W,H)}
      let y=y0+pad;const X=M.l+pad;x.fillStyle=tono;x.font=`${S.font.w} ${t.s}px ${S.font.css}`;t.L.forEach((l,i)=>x.fillText(l,X,y+t.s*.78+i*lh));if(t.L.length)y+=t.s*.78+(t.L.length-1)*lh;
      x.font=`500 ${ls}px "Instrument Sans",system-ui,sans-serif`;ll.forEach((l,i)=>x.fillText(l,X,y+(t.L.length?ls*1.5:ls*.8)+i*ls*1.3));if(ll.length)y+=(t.L.length?ls*1.5:ls*.8)+(ll.length-1)*ls*1.3;
      if(firma){x.font=`600 ${30*u}px "Instrument Sans",system-ui,sans-serif`;x.fillText(firma,X,y+(t.L.length||ll.length?68*u:26*u),ancho)}
      S.caja={x:M.l,y:y0,w:max,h:caja};
    }else S.caja=null;
    if(nota){x.font=small(S,28);const w=x.measureText(nota).width+32*u;x.fillStyle='rgba(12,8,5,.72)';x.fillRect(M.l,H-M.b-34*u,w,48*u);x.fillStyle='#fff';x.fillText(nota,M.l+16*u,H-M.b)}
    x.restore();
  }
  const slug=s=>V.txt(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
  const nombreArchivo=(p,f,marca,ext)=>[slug(marca?.nombre),slug(p.titular||p.nombre),f].filter(Boolean).join('-')+'.'+ext;
  async function haz(p,f,{marca,signal,onProgress}={}){
    await V.letters();const S0=V.FORMATS[f];if(p.letra!=='marca')await doc.fonts?.load?.(`700 100px "Barlow Condensed"`).catch(()=>{});await doc.fonts?.load?.('500 40px "Instrument Sans"').catch(()=>{});
    const m=await abre(p);
    try{
      const S=escena(p,m,{formato:f,marca});
      if(p.tipo==='foto'){const c=lienzo(S.W,S.H);pinta(c.getContext('2d',{alpha:false}),S);const b=await blob(c);c.width=c.height=0;return {blob:b,file:new File([b],nombreArchivo(p,f,marca,'jpg'),{type:'image/jpeg'}),w:S0.w,h:S0.h,sonido:false}}
      const desde=Math.min(Math.max(0,p.desde||0),Math.max(0,m.dura-.5)),dura=Math.min(p.segundos||15,60,m.dura-desde),v=m.n;v.pause();
      const irA=async t=>{const q=Math.min(m.dura-.02,desde+t+.002);if(Math.abs(v.currentTime-q)<.001)return;const s=espera(v,'seeked',8000,'video');v.currentTime=q;await s};
      const hace=async sonido=>V.makeScene({W:S.W,H:S.H,duration:dura,paint:async(x,t)=>{await irA(t);pinta(x,S)}},sonido?{file:p.archivo,start:desde,volume:100,fade:false,max:MAX_VIDEO}:null,{signal,onProgress});
      let r,mudo=p.sonido===false?'quitado':'';try{r=await hace(!mudo)}catch(e){/* sin pista de sonido, o un navegador que no sabe crearlo: sale mudo y se dice */if(!['aac','musica'].includes(e?.code))throw e;mudo=e.code==='aac'?'navegador':'original';r=await hace(false)}
      return {blob:r.blob,file:new File([r.blob],nombreArchivo(p,f,marca,'mp4'),{type:'video/mp4'}),w:r.width,h:r.height,sonido:r.sound,mudo,dura:r.duration};
    }finally{m.suelta()}
  }

  let preguntado=null;const encendido=()=>preguntado??=root.fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:local(),action:'redes-status'})}).then(async r=>{const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}).catch(()=>false);
  root.PublicarRedes=Object.freeze({REDES,TIPOS,FONDOS,SITIOS,SEGUNDOS,sirve,formato,enlaceCliente,dia,partes,valido,hoy,suma,escribe,mes,pascua,senaladas,senalada,proximas,cita,lista,guarda,apunta,guardaArchivo,archivo,borra,nueva,pendientes,publicada,toca,prepara,abre,escena,pinta,haz,nombreArchivo,tinta,encendido});
})(window);
