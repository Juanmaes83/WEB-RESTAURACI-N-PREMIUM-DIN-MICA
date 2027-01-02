/* EX13 · La portada de tu noche. El cliente elige una foto y sale en la portada de la revista del restaurante.
   mount(host, opciones) → cerrar(). Importar este archivo no hace nada.
   La foto y los textos viven solo en memoria: ni se suben, ni se guardan, ni se le dan al anfitrión. Al cerrar o salir se borran.
   Opciones y contrato: README.md */
import * as M from '../memory-maker/index.mjs';
import {ESTILOS,TITULARES} from './plantillas.mjs';

const MAX={titular:44,linea:70,quien:36};
const FALLOS={
  vacia:['Esa foto está vacía. Prueba con otra.','That photo is empty. Try another one.'],
  tipo:['Ese archivo no es una foto. Vale JPG, PNG, WebP o HEIC.','That file is not a photo. JPG, PNG, WebP or HEIC will work.'],
  pesada:['Esa foto pesa demasiado. Prueba con una de menos de 45 MB.','That photo is too heavy. Try one under 45 MB.'],
  enorme:['Esa foto es demasiado grande para este aparato. Prueba con otra más pequeña.','That photo is too big for this device. Try a smaller one.'],
  pequena:['Esa foto es muy pequeña y saldría borrosa. Elige otra.','That photo is very small and would look blurry. Choose another one.'],
  formato:['Este navegador no abre fotos HEIC o AVIF. Hazle una captura de pantalla y elige la captura.','This browser cannot open HEIC or AVIF photos. Take a screenshot of it and choose the screenshot.'],
  leer:['No se ha podido abrir la foto. Puede estar dañada. Prueba con otra.','The photo could not be opened. It may be damaged. Try another one.']
};

export function mount(host,opciones={}){
  const o=opciones,marca=M.marcaDe(o.marca,o.brand),lista=Array.isArray(o.titulares)&&o.titulares.length&&o.titulares.every(t=>t?.es&&t.en)?o.titulares.slice(0,6):TITULARES;
  let idioma=o.lang==='en'?'en':'es',vivo=true,turno=0,foto=null,paso='inicio',pestana='foto',avisoFoto='',suelta=[],limpiaPaso=()=>{};
  const nuevo=()=>({formato:'historia',estilo:'casa',recorte:{...M.RECORTE},conFecha:true,quien:'',titular:lista[0][idioma],linea:lista[0].linea?.[idioma]||''});
  let E=nuevo();const t=(es,en)=>idioma==='es'?es:en;
  const dia=()=>{const d=o.fecha?new Date(o.fecha):new Date();if(isNaN(d))return '';try{return new Intl.DateTimeFormat(idioma==='es'?'es-ES':'en-GB',{day:'numeric',month:'long',year:'numeric',...(o.zona?{timeZone:o.zona}:{})}).format(d)}catch{return ''}};

  const caja=document.createElement('div'),raiz=caja.attachShadow({mode:'open'}),hoja=document.createElement('link'),app=document.createElement('section');
  hoja.rel='stylesheet';hoja.href=new URL('./style.css',import.meta.url);app.hidden=true;hoja.onload=hoja.onerror=()=>{app.hidden=false;avisaTam()};raiz.append(hoja,app);
  const g=marca.tono;for(const [k,v] of Object.entries({bg:g.bg,fg:g.fg,mute:g.mute,line:g.line,edge:g.edge,field:g.field,brand:g.brand,'brand-edge':g.brandEdge,on:g.onBrand,foco:g.focus,bad:g.bad}))app.style.setProperty('--'+k,v);
  app.style.colorScheme=g.tone==='claro'?'light':'dark';

  /* solo textContent: lo que escriba la persona nunca es código */
  const n=(tag,props={},...hijos)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v==null||v===false)continue;if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}e.append(...hijos.flat().filter(Boolean));return e};
  const boton=(texto,click,props={})=>n('button',{type:'button',text:texto,...props,onclick:click});
  const estado=n('p',{class:'dice',role:'status'});const dice=(s='',mal=false)=>{estado.textContent=s;estado.classList.toggle('mal',mal)};

  /* ───────── la portada ───────── */
  const regla=M.regla(marca);
  const textos=()=>({titular:E.titular||lista[0][idioma],linea:E.linea,quien:E.quien,edicion:t('Edición de una noche','One-night edition'),fecha:E.conFecha?dia():''});
  const portada=(formato=E.formato,estilo=E.estilo)=>M.compon(ESTILOS.find(e=>e.id===estilo).plantilla,{formato,marca,textos:textos(),foto,mide:regla});
  const alt=()=>t('Portada de ','Cover of ')+marca.nombre+': '+textos().titular+(E.quien?'. '+E.quien:'');
  /* un lienzo que se repinta como mucho una vez por fotograma */
  function vista(clase){
    const c=n('canvas',{class:clase,role:'img'});let C=null,F=0,ancho=0,R=0,veces=0;
    /* cuando se queda quieto se mira si de verdad hay algo pintado: si el aparato ha perdido el lienzo o la foto, se rehacen */
    const revisa=async()=>{const f=foto;if(!vivo||!C||veces>2)return;const bien=M.pintado(c);if(bien&&(!f||f.viva())){veces=0;return}veces++;await f?.asegura().catch(()=>{});if(!vivo||!C||foto!==f)return;if(!bien)c.width=0;v.ya()};
    const v={c,plano:()=>C,recompon(...a){C=portada(...a);v.pinta()},pinta(){if(F||!vivo)return;F=requestAnimationFrame(()=>{F=0;v.ya()})},
      ya(){if(!C)return;const f=C.formato,w=Math.min(f.w,Math.round((c.clientWidth||320)*Math.min(3,devicePixelRatio||1)));if(!w)return;ancho=w;const h=Math.round(w*f.h/f.w);if(c.width!==w||c.height!==h){c.width=w;c.height=h}c.style.aspectRatio=f.w+' / '+f.h;M.pinta(c.getContext('2d',{alpha:false}),C,{marca,foto,recorte:E.recorte,escala:w/f.w});c.setAttribute('aria-label',alt());clearTimeout(R);R=setTimeout(revisa,300)},
      fin(){cancelAnimationFrame(F);clearTimeout(R);c.width=c.height=0;C=null},ancho:()=>ancho};
    c.addEventListener('contextrestored',()=>{veces=0;v.pinta()});return v;
  }
  /* cada pantalla dice cómo se repinta y qué rehace si la letra o el logotipo llegan más tarde */
  let repinta=()=>{},refresca=()=>{};const avisaTam=()=>repinta();const ojo=new ResizeObserver(avisaTam);ojo.observe(app);

  /* ───────── elegir la foto ───────── */
  /* sin «capture»: el teléfono pregunta si cámara o galería. No se pide ningún permiso */
  const selector=n('input',{type:'file',accept:'image/*',class:'oculto',tabindex:'-1','aria-hidden':'true',onchange:async()=>{const f=selector.files?.[0];selector.value='';if(f)await usa(f)}});
  const elige=()=>selector.click();
  async function usa(archivo){
    const mio=++turno,sigue=()=>vivo&&mio===turno;app.setAttribute('aria-busy','true');dice(t('Abriendo la foto…','Opening the photo…'));
    try{const f=await M.abre(archivo,{sigue});if(!sigue()){f.suelta();return}foto?.suelta();foto=f;E.recorte={...M.RECORTE};avisoFoto='';pestana='foto';app.removeAttribute('aria-busy');va('editar')}
    catch(e){if(!sigue())return;app.removeAttribute('aria-busy');const [es,en]=FALLOS[e.message]||FALLOS.leer;dice(t(es,en),true)}
  }
  function borra(){turno++;foto?.suelta();foto=null;E=nuevo();avisoFoto='';app.removeAttribute('aria-busy')}

  /* ───────── las tres pantallas ───────── */
  function va(p,{foco='h1'}={}){
    limpiaPaso();limpiaPaso=()=>{};repinta=refresca=()=>{};dice();paso=p;app.dataset.paso=p;app.lang=idioma;app.setAttribute('aria-label',t('La portada de tu noche','Your night on the cover'));
    const otro=boton(t('English','Español'),()=>cambiaIdioma(),{class:'idioma',lang:t('en','es')});
    const principal=n('main',{});app.replaceChildren(n('header',{},n('span',{class:'casa',text:marca.nombre}),otro),principal,selector);PASOS[p](principal);
    if(foco){const e=foco==='idioma'?otro:app.querySelector(foco);if(e&&foco==='h1')e.tabIndex=-1;e?.focus({preventScroll:foco==='idioma'})}
  }
  function cambiaIdioma(){
    const de=idioma;idioma=t('en','es');
    /* lo que ha escrito la persona no se toca; lo nuestro, sí */
    const p=lista.find(x=>x[de]===E.titular);if(p)E.titular=p[idioma];const q=lista.find(x=>x.linea&&x.linea[de]===E.linea);if(q)E.linea=q.linea[idioma];va(paso,{foco:'idioma'});
  }
  const privado=()=>n('p',{class:'nota',text:t('Tu foto se queda en este aparato. No la subimos ni la guardamos.','Your photo stays on this device. We do not upload it or keep it.')});

  const PASOS={
    inicio(m){
      const v=vista('muestra');v.c.addEventListener('click',elige);v.recompon();
      m.append(n('div',{class:'dos'},n('div',{class:'marco quieto'},v.c),n('div',{class:'lado'},
        n('h1',{text:t('La portada de tu noche','Your night on the cover')}),n('p',{class:'entrada',text:t('Pon una foto de esta mesa y llévate vuestra portada.','Add a photo from this table and take your cover home.')}),
        boton(t('Elegir una foto','Choose a photo'),elige,{class:'si','data-k':'elegir'}),estado,privado())));
      repinta=()=>v.ya();refresca=()=>v.recompon();limpiaPaso=()=>v.fin();v.ya();
    },

    editar(m){
      const v=vista('lienzo'),capa=n('div',{class:'marco',tabindex:'0',role:'group','aria-describedby':'ayuda'},v.c),aviso=n('p',{class:'aviso'}),dentro=n('div',{class:'panel',id:'panel',role:'tabpanel',tabindex:'-1'}),ayuda=n('p',{id:'ayuda',class:'oculto',text:t('Con las flechas mueves la foto. Con más y menos la acercas y la alejas.','Use the arrow keys to move the photo. Use plus and minus to zoom.')});
      capa.setAttribute('aria-label',t('Encuadre de la foto','Photo framing'));let zoom=null;
      const sitio=()=>M.marco(v.plano());
      const pon=r=>{E.recorte=r;const s=sitio();if(zoom){zoom.value=r.zoom;zoom.setAttribute('aria-valuetext',Math.round(r.zoom*100)+' %')}
        const b=foto&&M.nitidez(foto,r,s.w,s.h)<.6?(r.zoom>1.05?t('Así de cerca puede salir borrosa. Aléjala un poco.','This close it may look blurry. Zoom out a little.'):t('Esta foto es pequeña y puede salir algo borrosa. Si tienes otra más grande, mejor.','This photo is small and may look a little blurry. A bigger one would be better.')):'';if(b!==avisoFoto){avisoFoto=b;aviso.textContent=b}v.pinta()};
      const todo=()=>{v.recompon();const s=sitio();pon(M.ajusta(foto,E.recorte,s.w,s.h))};
      const paso1=(dx,dy)=>{const s=sitio();pon(M.mueve(foto,E.recorte,s.w,s.h,dx*s.w*.05,dy*s.h*.05))},alejar=(z,x,y)=>{const s=sitio();pon(M.acerca(foto,E.recorte,s.w,s.h,z,x,y))};

      /* un dedo arrastra, dos pellizcan. Solo con «Foto» abierta: en las otras pestañas el dedo mueve la página */
      const D=new Map();let antes=null;const activo=()=>pestana==='foto',escala=()=>v.plano().formato.w/v.c.getBoundingClientRect().width;
      const lugar=e=>{const b=v.c.getBoundingClientRect(),k=escala();return {x:(e.clientX-b.left)*k,y:(e.clientY-b.top)*k}};
      const medio=()=>{const P=[...D.values()],x=P.reduce((a,p)=>a+p.x,0)/P.length,y=P.reduce((a,p)=>a+p.y,0)/P.length;return {x,y,d:P.length>1?Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y):0,z:E.recorte.zoom}};
      capa.addEventListener('pointerdown',e=>{if(!activo()||e.button||D.size>1)return;D.set(e.pointerId,lugar(e));try{capa.setPointerCapture(e.pointerId)}catch{}antes=medio();capa.classList.add('cogida')});
      capa.addEventListener('pointermove',e=>{if(!D.has(e.pointerId))return;D.set(e.pointerId,lugar(e));const s=sitio(),q=medio();
        if(q.d&&antes.d){const z=M.acerca(foto,E.recorte,s.w,s.h,antes.z*q.d/antes.d,q.x-s.x,q.y-s.y);pon(M.mueve(foto,z,s.w,s.h,q.x-antes.x,q.y-antes.y));antes={...antes,x:q.x,y:q.y}}
        else{pon(M.mueve(foto,E.recorte,s.w,s.h,q.x-antes.x,q.y-antes.y));antes=q}});
      const deja=e=>{if(!D.delete(e.pointerId))return;antes=D.size?medio():null;capa.classList.toggle('cogida',!!D.size)};for(const k of ['pointerup','pointercancel','lostpointercapture'])capa.addEventListener(k,deja);
      /* la rueda baja la página, como siempre; con Ctrl, o pellizcando en el panel táctil, acerca */
      capa.addEventListener('wheel',e=>{if(!activo()||!e.ctrlKey)return;e.preventDefault();const l=lugar(e),s=sitio();alejar(E.recorte.zoom*Math.exp(-e.deltaY*.01),l.x-s.x,l.y-s.y)},{passive:false});
      capa.addEventListener('keydown',e=>{if(!activo()||e.ctrlKey||e.metaKey||e.altKey)return;const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k)paso1(...k);else if(e.key==='+'||e.key==='=')alejar(E.recorte.zoom+.15);else if(e.key==='-')alejar(E.recorte.zoom-.15);else return;e.preventDefault()});

      const campo=(k,nombre,extra={})=>{const cuenta=n('small',{id:'c-'+k}),i=n('input',{type:'text',id:'f-'+k,maxlength:MAX[k],autocomplete:'off',autocapitalize:'sentences',spellcheck:'true',enterkeyhint:'done','aria-describedby':'c-'+k,...extra}),dq=()=>{cuenta.textContent=i.value.length>=MAX[k]?t('No caben más letras','No more letters fit'):''};i.value=E[k];i.addEventListener('input',()=>{E[k]=M.limpia(i.value,MAX[k]);dq();todo();marcaIdeas()});return n('div',{class:'campo'},n('label',{for:'f-'+k,text:nombre}),i,cuenta)};
      let marcaIdeas=()=>{};
      const grupo=(nombre,valores,actual,cambia,cl='')=>{const id='g-'+cl;return n('div',{class:'grupo'},n('h2',{id,text:nombre}),n('div',{class:'opciones '+cl,role:'group','aria-labelledby':id},valores.map(([k,s,mini])=>{const b=boton('',()=>{for(const x of b.parentNode.children)x.setAttribute('aria-pressed',String(x===b));cambia(k)},{'aria-pressed':String(k===actual),'data-v':k});b.append(...[mini,n('span',{text:s})].filter(Boolean));return b})))};
      const PANEL={
        foto(){
          zoom=n('input',{type:'range',id:'zoom',min:1,max:M.ZOOM_MAX,step:.01});zoom.value=E.recorte.zoom;zoom.addEventListener('input',()=>alejar(+zoom.value));
          const fl=(s,nombre,x,y,cl)=>boton(s,()=>paso1(x,y),{'aria-label':nombre,class:'flecha '+cl});
          return [n('p',{class:'pista',text:matchMedia('(pointer:coarse)').matches?t('Arrastra la foto. Con dos dedos la acercas.','Drag the photo. Use two fingers to zoom.'):t('Arrastra la foto hasta que quede bien.','Drag the photo until it looks right.')}),n('div',{class:'zoom'},n('label',{for:'zoom',text:t('Acercar','Zoom')}),zoom),
            n('div',{class:'mando'},n('div',{class:'cruz',role:'group','aria-label':t('Mover la foto','Move the photo')},fl('←',t('A la izquierda','Left'),-1,0,'i'),fl('↑',t('Arriba','Up'),0,-1,'a'),fl('↓',t('Abajo','Down'),0,1,'b'),fl('→',t('A la derecha','Right'),1,0,'d')),
              n('div',{class:'fila'},boton(t('Girar','Rotate'),()=>{foto=M.gira(foto);E.recorte={...M.RECORTE};todo()},{'data-k':'girar'}),boton(t('Cambiar foto','Change photo'),elige,{'data-k':'cambiar'})))];
        },
        texto(){
          const ideas=n('div',{class:'ideas',role:'group','aria-label':t('Titulares para empezar','Headlines to start from')});marcaIdeas=()=>{for(const b of ideas.children)b.setAttribute('aria-pressed',String(b.textContent===E.titular))};
          for(const x of lista)ideas.append(boton(x[idioma],()=>{E.titular=x[idioma];E.linea=x.linea?.[idioma]||'';dentro.querySelector('#f-titular').value=E.titular;dentro.querySelector('#f-linea').value=E.linea;for(const c of dentro.querySelectorAll('.campo small'))c.textContent='';marcaIdeas();todo()}));marcaIdeas();
          const f=n('input',{type:'checkbox',id:'f-fecha',onchange:()=>{E.conFecha=f.checked;todo()}});f.checked=E.conFecha;
          return [campo('titular',t('Titular','Headline')),ideas,campo('quien',t('¿Quién sale en portada? (si quieres)','Who is on the cover? (optional)')),campo('linea',t('Una frase debajo (si quieres)','A line below (optional)')),n('label',{class:'casilla',for:'f-fecha'},f,n('span',{text:t('Poner la fecha','Add the date')}))];
        },
        estilo(){
          const mini=[];const M3=ESTILOS.map(e=>{const w=vista('mini');w.c.setAttribute('aria-hidden','true');mini.push([w,e.id]);return [e.id,e[idioma],w.c]});
          pintaMinis=()=>{for(const [w,id] of mini)w.recompon(E.formato,id)};finPanel=()=>mini.forEach(([w])=>w.fin());requestAnimationFrame(()=>pintaMinis());
          return [grupo(t('Portada','Cover'),M3,E.estilo,k=>{E.estilo=k;todo()},'estilos'),grupo(t('Tamaño','Size'),[['historia',t('Historia','Story')],['mensaje',t('Publicación','Post')]],E.formato,k=>{E.formato=k;todo();pintaMinis()},'formas')];
        }
      };
      let finPanel=()=>{},pintaMinis=()=>{};
      const T3=[['foto',t('Foto','Photo')],['texto',t('Texto','Text')],['estilo',t('Estilo','Style')]],barra=n('div',{class:'pestanas',role:'tablist','aria-label':t('Tu portada','Your cover')});
      const abrePanel=(k,foco)=>{finPanel();finPanel=pintaMinis=()=>{};zoom=null;marcaIdeas=()=>{};pestana=k;capa.classList.toggle('mueve',k==='foto');for(const b of barra.children){const s=b.dataset.t===k;b.setAttribute('aria-selected',String(s));b.tabIndex=s?0:-1;if(s&&foco)b.focus()}dentro.setAttribute('aria-labelledby','t-'+k);dentro.replaceChildren(...PANEL[k]())};
      for(const [k,s] of T3)barra.append(boton(s,()=>abrePanel(k),{role:'tab',id:'t-'+k,'data-t':k,'aria-controls':'panel'}));
      barra.addEventListener('keydown',e=>{const i=T3.findIndex(x=>x[0]===pestana),j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:2}[e.key];if(j==null)return;e.preventDefault();abrePanel(T3[(j+3)%3][0],true)});

      m.append(n('div',{class:'dos'},n('div',{class:'vista'},capa,ayuda),n('div',{class:'lado'},n('h1',{class:'chico',text:t('Haz tu portada','Make your cover')}),barra,dentro,aviso,boton(t('Ver mi portada','See my cover'),()=>va('final'),{class:'si','data-k':'hacer'}),estado,quita())));
      abrePanel(pestana);aviso.textContent=avisoFoto;todo();v.ya();repinta=()=>v.ya();refresca=()=>{todo();pintaMinis()};limpiaPaso=()=>{finPanel();finPanel=pintaMinis=()=>{};v.fin();D.clear()};
    },

    final(m){
      const hechas=new Map(),marcoF=n('div',{class:'marco lista'}),acciones=n('div',{class:'acciones'}),consejo=n('p',{class:'nota'});let url='',aqui=true,actual=null;
      const comparte=boton(t('Compartir','Share'),async()=>{if(!actual)return;const f=actual,frase=enlace?`${marca.nombre}\n${enlace}`:'',r=await M.comparte(f,frase);if(!aqui)return;if(r==='fallo')dice(t('No se ha podido compartir. Prueba a guardarla.','It could not be shared. Try saving it.'),true);else dice()},{class:'si','data-k':'compartir'});
      const guarda=boton(t('Guardar la imagen','Save the image'),()=>{if(!actual)return;try{M.descarga(actual);dice(t('Mira en las descargas de tu aparato.','Look in the downloads on your device.'))}catch{dice(t('No se ha podido guardar. Mantén el dedo sobre la portada.','It could not be saved. Press and hold the cover.'),true)}},{'data-k':'guardar'});
      const enlace=(()=>{try{const u=new URL(o.enlace);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}})();
      const formas=n('div',{class:'opciones formas',role:'group','aria-label':t('Tamaño','Size')});for(const [k,s] of [['historia',t('Historia','Story')],['mensaje',t('Publicación','Post')]])formas.append(boton(s,()=>saca(k),{'data-v':k}));
      async function saca(k){
        E.formato=k;for(const b of formas.children)b.setAttribute('aria-pressed',String(b.dataset.v===k));actual=null;comparte.disabled=guarda.disabled=true;app.dataset.imagen='haciendo';dice(t('Preparando la portada…','Preparing the cover…'));
        try{
          if(!hechas.has(k))hechas.set(k,M.exporta(portada(k),{marca,foto,recorte:E.recorte},M.nombreArchivo('portada',marca.nombre,t(k==='historia'?'historia':'publicacion',k==='historia'?'story':'post'))));
          const f=await hechas.get(k);if(!aqui||E.formato!==k)return;const nueva=URL.createObjectURL(f),i=n('img',{alt:alt(),src:nueva});try{await i.decode()}catch{}if(!aqui||E.formato!==k){URL.revokeObjectURL(nueva);return}
          const primera=!url;URL.revokeObjectURL(url);url=nueva;actual=f;i.style.aspectRatio=M.FORMATOS[k].w+' / '+M.FORMATOS[k].h;marcoF.replaceChildren(i);marcoF.classList.toggle('estreno',primera);
          const puede=M.puedeCompartir(f);comparte.hidden=!puede;guarda.classList.toggle('si',!puede);comparte.disabled=guarda.disabled=false;app.dataset.imagen='lista';dice();
        }catch(e){hechas.delete(k);if(!aqui||E.formato!==k)return;console.error('[portada]',e?.message);app.dataset.imagen='fallo';dice(t('No se ha podido hacer la imagen. Vuelve a intentarlo.','The image could not be made. Please try again.'),true);acciones.querySelector('.otra')?.remove();acciones.append(boton(t('Volver a intentarlo','Try again'),e=>{e.currentTarget.remove();saca(k)},{class:'otra'}))}
      }
      consejo.textContent=t('¿No se guarda? Mantén el dedo sobre la portada. Si sale alguien más, pregúntale antes de compartirla.','Not saving? Press and hold the cover. If someone else is in it, ask them before you share it.');
      acciones.append(comparte,guarda);const A=Array.isArray(o.actions)&&typeof o.onAction==='function'?o.actions.filter(a=>a?.id&&a.es&&a.en).slice(0,2):[];
      const extra=A.length?n('div',{class:'fila'},A.map(a=>boton(a[idioma],async()=>{dice();
        /* al anfitrión se le dice qué botón se ha tocado. Ni la foto, ni la portada, ni los textos */
        try{await o.onAction({experience:'EX13',action:a.id,ids:[]})}catch{if(aqui)dice(t('No se ha podido abrir. Vuelve a intentarlo.','It could not be opened. Please try again.'),true)}}))):null;
      m.append(n('div',{class:'dos'},n('div',{class:'vista'},marcoF),n('div',{class:'lado'},n('h1',{text:t('Tu noche, en portada','Your night made the cover')}),formas,acciones,estado,consejo,extra,n('div',{class:'fila'},boton(t('Cambiar algo','Change something'),()=>va('editar'),{'data-k':'volver'})),quita(),privado())));
      limpiaPaso=()=>{aqui=false;URL.revokeObjectURL(url);marcoF.replaceChildren();hechas.clear();actual=null;delete app.dataset.imagen};refresca=()=>{hechas.clear();saca(E.formato)};saca(E.formato);
    }
  };
  /* «Borrar» pregunta antes, en el mismo sitio */
  function quita(){
    const c=n('div',{class:'quita'}),pide=boton(t('Borrar y empezar de nuevo','Delete and start again'),()=>{const no=boton(t('No, seguir','No, keep it'),()=>{c.replaceChildren(pide);pide.focus()}),si=boton(t('Sí, borrar','Yes, delete'),()=>{borra();va('inicio')},{'data-k':'borrar'});c.replaceChildren(n('p',{text:t('Se borran la foto y los textos.','The photo and the text will be deleted.')}),n('div',{class:'fila'},si,no));no.focus()},{class:'liso','data-k':'reiniciar'});c.append(pide);return c;
  }

  /* en un aparato que se comparte, «atrás» no puede devolver la foto de la mesa anterior */
  const sale=()=>{if(foto||paso!=='inicio'){borra();va('inicio',{foco:''})}};window.addEventListener('pagehide',sale);
  host.append(caja);va('inicio',{foco:''});
  const pon=()=>{app.style.setProperty('--titular',marca.familia);refresca()};app.style.setProperty('--titular',marca.familia);
  for(const [carga,arg] of [[M.cargaLetra],[M.cargaLogo,o.marca?.logo]])carga(marca,arg).then(f=>{if(!vivo)return f();suelta.push(f);pon()});

  return function cerrar(){if(!vivo)return;limpiaPaso();borra();vivo=false;ojo.disconnect();window.removeEventListener('pagehide',sale);suelta.forEach(f=>f());suelta=[];caja.remove()};
}
