/* C49, fase 3 · La pantalla de una celebración (pantalla.html?r=<local>&i=<invitación>), para la tele de su sala.
   La bienvenida, lo que pasa ahora con lo que viene después, y las gracias. Se sirve de la tablilla, el cartón con sello y el QR de la pantalla del local.
   Solo de la fiesta que dice el enlace. Si el dueño deja ver las mesas, se turna con su plano (B53): nombres de mesa, nunca de personas. Quién va a cuál lo ve cada uno en su móvil. Ver docs/SALA-Y-ESPERA.md */
import {codigoQR,evento,h,hora} from './sala-api.mjs';
import {serverClock} from './commerce/sala.mjs';
import {ahoraEn,invitadosUrl,SIN_PERMISO} from './commerce/pantalla-evento.mjs';
import {createFlap,fitCols,wrap} from './tablilla.mjs';
import {inkOn} from './commerce/invitacion.mjs';
import {grupos,mapa} from './pantalla-mesas.mjs';
import {brindis} from './brindis.mjs';
const I=window.RestaurantIdiomas,t=I.t,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ROWS=4,M='assets/momentos/',FOTO={during:'assets/biblioteca/celebraciones/tres-copas.webp',after:M+'noche-alta-1.webp'};
I.add({'Os damos la bienvenida':'Welcome','Está pasando ahora':'Happening now','Gracias por venir':'Thank you for coming','Ahora':'Now','Luego':'Next','Hoy':'Today','Después, a las {h}':'Next, at {h}','Vuestra mesa y el programa, en el móvil':'Your table and the schedule, on your phone','Apunta con la cámara.':'Point your camera here.','Vuestra mesa está en vuestro enlace':'Your table is in your own link','Abre en el móvil el que os mandaron. Si no lo encuentras, pregunta en la entrada.':'Open the one you were sent on your phone. If you can’t find it, ask at the entrance.',
  'Código QR de la invitación':'Invitation QR code','Esta pantalla se enciende el día de la fiesta.':'This screen turns on on the day of the party.','Sin conexión. Vuelve sola en cuanto haya red.':'No connection. It comes back on its own once there is a network.'});
/* cuánto se queda cada cosa: da tiempo a leer ocho nombres desde el fondo */
export const TURNO={ahora:24e3,mesas:16e3};
export async function abre({q,id,gate,root,sleep}){
  const cual=q.get('i')||'',demo=id?null:await import('./sala-demo.mjs'),pide=demo?demo.demoFiesta(q):()=>evento(id,cual),CADA=demo?4e3:3e4,clock=serverClock(),html=document.documentElement;
  let d=null,visto=0,luz=null,vista='',clave='',cols=0,flap=null,giro=0,plano=null,turno=0,desde=0,parado=false;const ya=()=>clock.now();
  if(['es','en'].includes(q.get('idioma')))html.lang=html.dataset.locale=q.get('idioma');
  const tele=h('div',{class:'pe'}),lee=h('p',{class:'pl-lee',role:'status'}),red=h('span',{class:'pl-red'}),plena=h('button',{type:'button',class:'pe-plena',onclick:()=>document.fullscreenElement?document.exitFullscreen():html.requestFullscreen?.()}),para=h('button',{type:'button',class:'pe-plena','data-para':'',hidden:true,onclick:()=>{parado=!parado;desde=performance.now();palabras()}}),pasa=h('button',{type:'button',class:'pe-plena','data-pasa':'',hidden:true,onclick:()=>ve(turno+1)}),mandos=h('div',{class:'pl-mandos'},demo?h('span',{class:'pl-ensayo'}):null,red,para,pasa,I.picker(),html.requestFullscreen?plena:null);
  root.replaceChildren(tele,lee,mandos);root.classList.add('pe-tele');
  /* B65 · el brindis tapa la pantalla dos minutos; debajo, todo sigue igual */
  const B=brindis({donde:root,tele:true,hora:demo?async()=>(await pide()).at:()=>hora(id),titulo:()=>d?titulo():'',marca:()=>/^#[0-9a-f]{6}$/i.test(d?.color||'')?d.color:''});
  /* B53 · los turnos: lo que pasa ahora y, después, cada grupo de mesas */
  const ve=n=>{const k=plano?1+grupos(d.mesas):1;turno=n%k;desde=performance.now();tele.dataset.ve=turno?'mesas':'ahora';if(turno)plano.pon(turno-1)},suelta=()=>{plano?.quita();plano=null};
  const calla=txt=>{B.pon(null);suelta();turno=0;d=null;vista='';clave='';flap?.stop();flap=null;tele.replaceChildren();lee.textContent='';root.hidden=true;gate.hidden=false;sleep(t(txt))};
  let otra=0;async function mira(){
    clearTimeout(otra);
    try{const x=await pide();if(x.ok){d=x.fiesta;clock.set(x.at);visto=performance.now();root.dataset.red='1';pinta();if(d)B.pon(d.brindis,x.at)}else calla('Esta pantalla se enciende el día de la fiesta.')}
    catch{root.dataset.red='0';if(d)pinta();if(!d)calla('Sin conexión. Vuelve sola en cuanto haya red.')}
    palabras();
    clearTimeout(otra);otra=setTimeout(mira,B.activo()?Math.min(CADA,1e4):CADA);
  }
  const en=()=>I.lang()==='en',titulo=()=>en()?d.titleEn:d.title,acto=a=>en()?a.tituloEn:a.titulo,dia=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
  const carton=(linea,...mas)=>h('div',{class:'pl-carton'},h('span',{class:'pl-sello','aria-hidden':'true'},d.seal),h('p',{},linea),h('h1',{class:titulo().length>34?'largo':''},titulo()),...mas);
  const foto=s=>h('img',{class:'pe-foto',src:'./'+s,alt:''});
  /* la tablilla: arriba, cuándo; debajo, qué. Las columnas se eligen con el acto más largo y así no cambia de tamaño */
  function letras({es,luego}){
    const a=es||luego,cuando=es?t('Ahora'):vista==='during'?t('Luego'):dia(ya())===d.event?t('Hoy'):new Date(a.desde).toLocaleDateString(en()?'en-GB':'es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short'}).replace('.','');
    const arriba=cuando.toUpperCase().slice(0,cols-6).padEnd(cols-5)+a.inicio,l=wrap(acto(a),cols,ROWS-1).lines.map(text=>({text}));flap.set([{text:arriba,ink:1},...l]);
  }
  const pasos=()=>d.actos.flatMap(a=>[a.titulo,a.tituloEn]);
  const ayuda=b=>{
    const pie=d.familia?h('div',{class:'pl-qr'},h('p',{},h('b',{},t('Vuestra mesa está en vuestro enlace')),h('span',{},t('Abre en el móvil el que os mandaron. Si no lo encuentras, pregunta en la entrada.')))):h('div',{class:'pl-qr'},h('p',{},h('b',{},t(b||'Vuestra mesa y el programa, en el móvil')),h('span',{},t('Apunta con la cámara.'))));
    if(!d.familia)codigoQR(invitadosUrl(location.origin,id||demo.DEMO_ID,cual||demo.DEMO_ID),t('Código QR de la invitación')).then(s=>{if(s)pie.prepend(s)});
    return pie};
  function lado(x){
    const pie=ayuda();
    const lienzo=x.es||x.luego?h('canvas',{class:'pl-tablilla','aria-hidden':'true'}):null;
    return {lienzo,nodo:h('div',{class:'pl-lado'},h('p',{class:'pl-casa'},d.house),lienzo?h('div',{class:'pe-pasa'},h('div',{class:'pl-marco'},lienzo),h('p',{class:'pe-luego'})):h('p',{class:'pe-hora'},h('b',{},d.time),d.place),pie)};
  }
  function pinta(otra){
    if(!d)return;const x=ahoraEn(d,ya());if(x.fase==='ended'||!x.fase)return calla('Esta pantalla se enciende el día de la fiesta.');
    /* solo familias y sin poder preguntar: no se sigue enseñando lo que quizá ya se retiró */
    if(d.familia&&performance.now()-visto>SIN_PERMISO)return calla('Sin conexión. Vuelve sola en cuanto haya red.');
    const forma=JSON.stringify([x.fase,!!(x.es||x.luego),d.title,d.titleEn,d.image,d.color,d.seal,d.hosts,d.time,d.place,d.house,d.familia,pasos(),d.mesas,d.look,I.lang()]),k=JSON.stringify([x.es,x.luego]);
    gate.hidden=true;root.hidden=false;html.lang=html.dataset.locale=I.lang();if(!otra&&forma===clave&&k===tele.dataset.k)return;
    const c=/^#[0-9a-f]{6}$/i.test(d.color||'')?d.color:'#5b2230';tele.style.setProperty('--marca',c);tele.style.setProperty('--sobre',inkOn(c));vista=x.fase;tele.dataset.fase=x.fase;tele.dataset.k=k;
    if(otra||forma!==clave){
      clave=forma;flap?.stop();flap=null;suelta();const quien=d.hosts&&!d.title.includes(d.hosts)?h('p',{},d.hosts):null;
      if(x.fase==='after')tele.replaceChildren(h('section',{class:'pe-gracias'},foto(FOTO.after),carton(t('Gracias por venir'),quien)));
      else{const l=lado(x);tele.replaceChildren(h('section',{class:'pe-dos'},h('div',{class:'pe-izq'},foto(x.fase==='during'?FOTO.during:d.image),carton(t(x.fase==='during'?'Está pasando ahora':'Os damos la bienvenida'),quien,x.fase==='before'&&l.lienzo?h('p',{class:'pl-hora'},[d.time,d.place].filter(Boolean).join(' · ')):null)),l.nodo));
        if(l.lienzo){cols=fitCols(pasos(),ROWS-1);flap=createFlap(l.lienzo,{cols,rows:ROWS,calm})}
        if(d.mesas?.length){plano=mapa(d,ayuda('¿Cuál es la tuya? Míralo en el móvil'));tele.append(plano.nodo)}}
      const t0=desde;ve(Math.min(turno,plano?grupos(d.mesas):0));if(t0)desde=t0;
    }
    if(flap){letras(x);const a=x.es||x.luego,sig=x.es?x.luego:null,largo=wrap(acto(a),cols,ROWS-1).cut?acto(a):'';tele.querySelector('.pe-luego').replaceChildren(...[largo?h('span',{},largo):null,a.lugar?h('span',{},a.lugar):null,sig?h('span',{},t('Después, a las {h}',{h:sig.inicio})+': ',h('b',{},acto(sig))):null].filter(Boolean))}
    const a=x.es||x.luego;lee.textContent=[t({before:'Os damos la bienvenida',during:'Está pasando ahora',after:'Gracias por venir'}[x.fase]),titulo(),...(a&&x.fase!=='after'?[`${a.inicio} ${acto(a)}`,a.lugar]:[]),plano?t('Mesas')+': '+d.mesas.map(m=>m.name).join(', '):''].filter(Boolean).join('. ');palabras();
  }
  /* Safari pierde el clic si al pulsar se cambia el texto del botón: solo se escribe cuando de verdad es otro */
  const di=(e,x)=>{if(e&&e.textContent!==x)e.textContent=x};
  const palabras=()=>{const e=mandos.querySelector('.pl-ensayo');di(e,t('Ensayo · datos ficticios'));di(plena,t(document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'));di(red,root.dataset.red==='0'?t('Sin conexión'):'');para.hidden=pasa.hidden=!plano;di(para,t(parado?'Seguir':'Parar'));di(pasa,t('Pasar'))};
  let esconde=0;const muestra=()=>{palabras();mandos.dataset.ver='1';clearTimeout(esconde);esconde=setTimeout(()=>{if(!mandos.matches(':focus-within'))mandos.dataset.ver='0'},3500)};for(const e of ['pointermove','pointerdown','keydown','focusin'])addEventListener(e,muestra,{passive:true});document.addEventListener('fullscreenchange',palabras);
  /* con un mando o un teclado: espacio para, la flecha pasa */
  addEventListener('keydown',e=>{if(!plano||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('button'))return;if(e.key===' '){e.preventDefault();para.click()}else if(e.key==='ArrowRight')pasa.click()});
  I.onChange(()=>{const f=document.activeElement?.dataset?.idioma;pinta(true);if(f)mandos.querySelector(`[data-idioma=${f}]`)?.focus()});
  /* cada segundo, por si toca otra cosa; cada minuto, unos píxeles de aquí para allá: una tele no debe quedarse con la imagen marcada */
  setInterval(()=>{pinta();if(plano&&!parado&&!document.hidden&&performance.now()-desde>(turno?TURNO.mesas:TURNO.ahora)/(demo?2:1))ve(turno+1);if(++giro%60===0){const n=giro/60;root.style.setProperty('--dx',[0,5,-4,3][n%4]+'px');root.style.setProperty('--dy',[0,-4,3,5][n%4]+'px')}},1e3);
  const enciende=async()=>{try{if(!document.hidden)luz=await navigator.wakeLock?.request('screen')}catch{}};enciende();document.addEventListener('visibilitychange',enciende);
  await mira();html.dataset.pantalla='viva';muestra();window.pantallaEvento={mira,brindis:B,estado:()=>({d,ahora:ya(),flap:flap?.read?.()||null,cols,turno,parado})};
}
