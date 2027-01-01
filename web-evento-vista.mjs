/* La web viva del evento (C49, fases 1 y 2): la misma invitación, que cambia de portada y de primera acción según el momento.
   No repite nada: recibe de la página sus trozos (programa, guía, mesa, respuesta) y los ordena. Las reglas están en commerce/web-evento.mjs */
import {h,masEjemplo} from './celebraciones-api.mjs';
import {fase as faseActo,horario} from './commerce/programa-evento.mjs';
import {MOMENTOS,momentoDe} from './commerce/web-evento.mjs';
const I=window.RestaurantIdiomas,t=I.t,Z={timeZone:'Europe/Madrid'},M='./assets/momentos/',H='./assets/biblioteca/momentos-horas-grupos/',C='./assets/biblioteca/celebraciones/';
I.add({'Antes':'Before','Durante':'During','Después':'After','Ensayo: elige el momento':'Rehearsal: choose the moment','Reserva la fecha ':'Save the date','La invitación ':'The invitation','Al llegar':'On arrival','En plena fiesta':'In full swing','A la mañana siguiente':'The morning after','Los recuerdos':'The memories',
  'La celebración':'The celebration','En la fiesta':'At the party','Recuerdos':'Memories','Apartados':'Sections','Ver el programa':'See the schedule','Ver mi mesa':'See my table','Hacer una foto':'Take a photo','Ver qué pasa ahora':'See what is on now','Ver cuándo se revelan':'See when they are revealed','Abrir el álbum':'Open the album','Abrir el libro':'Open the book','Ver mi respuesta':'See my answer',
  'Es hoy. Os estamos esperando':'It’s today. We are waiting for you','Está pasando ahora':'Happening now','Gracias por venir':'Thank you for coming','Las fotos ya están aquí':'The photos are here','Os hemos echado de menos':'We missed you','Ahora':'Now','Después, a las {h}':'Next, at {h}','Pedir ayuda':'Ask for help',
  'La cámara de la fiesta':'The party camera','Las fotos de la fiesta':'The party photos','Fotos':'Photos','1 foto, elegida y lista':'1 photo, chosen and ready','Escanea el código de la cámara que hay en la sala, o entra con el enlace de tu familia.':'Scan the camera code in the room, or come in with your family’s link.','Este apartado se abre el día de la fiesta: tu mesa, la hora de cada cosa y la cámara.':'This section opens on the day: your table, the schedule and the camera.','Aquí estarán las fotos, cuando acabe la fiesta.':'The photos will be here once the party is over.','{n} fotos en cada móvil. Se revelan todas a la vez.':'{n} photos on each phone. They are all revealed at once.','Dejar un mensaje de voz':'Leave a voice message','Solo lo oyen {q}.':'Only {q} will hear it.','quienes celebran':'the hosts',
  'Este apartado se abre el día de la fiesta: tu mesa, la hora de cada cosa, la cámara y un mensaje para {q}.':'This section opens on the day: your table, what is on and when, the camera and a message for {q}.','Aquí estarán las fotos y el libro, cuando acabe la fiesta.':'The photos and the book will be here when the party is over.',
  'Este apartado se abre el día de la fiesta: tu mesa y la hora de cada cosa.':'This section opens on the day: your table and what is on and when.','Aquí estará el libro, cuando acabe la fiesta.':'The book will be here when the party is over.','Las fotos se están revelando':'The photos are being developed','Se enseñan todas a la vez, el {d}.':'They are all shown at once, on {d}.','{n} fotos, elegidas y listas':'{n} photos, chosen and ready','Fotos de muestra':'Sample photos','El libro de la fiesta':'The party book','Lo guarda el restaurante. Se abre con el código que os dieron.':'The restaurant keeps it. It opens with the code you were given.',
  'Todavía puedes dejar tu mensaje de voz.':'You can still leave your voice message.','Así fue el día':'How the day went','Lo que elegisteis':'What you chose','Todavía no tienes mesa asignada. Pregunta en la entrada.':'You do not have a table yet. Ask at the entrance.','Habéis dicho que no podíais venir. Gracias por avisar.':'You said you could not come. Thank you for letting us know.','Este enlace ha terminado.':'This link has ended.'});
const NOMBRE={reserva:'Reserva la fecha ',invitacion:'La invitación ',llegada:'Al llegar',fiesta:'En plena fiesta',noche:'A la mañana siguiente',recuerdos:'Los recuerdos'},GRUPO={before:'Antes',during:'Durante',after:'Después'};
/* la portada de cada momento. Antes, la que eligió quien invita */
const FOTO={llegada:M+'sala-alta.webp',fiesta:C+'tres-copas.webp',noche:M+'noche-alta-1.webp'};
/* las copias en papel del álbum de muestra: fotos de la casa, sin personas */
const COPIAS=[C+'tres-copas.webp',M+'vaho-templado.webp',C+'tarta-en-barra.webp',M+'sala-ancha.webp',H+'horas-ancha-vermut.webp'];
/* el mando del ensayo: vive fuera de la página, así que cambiar de momento no lo redibuja ni pierde el foco */
export function mando(q,cambia){
  const pinta=()=>{const k=momentoDe(q),g=MOMENTOS[k];caja.replaceChildren(h('legend',{class:'cb-vh'},t('Ensayo: elige el momento')),h('div',{class:'we-fases'},Object.keys(GRUPO).map(f=>op('fase',f,t(GRUPO[f]),f===g,()=>elige(f==='before'?'invitacion':Object.keys(MOMENTOS).find(m=>MOMENTOS[m]===f),'fase')))),h('div',{class:'we-paradas'},Object.keys(MOMENTOS).filter(m=>MOMENTOS[m]===g).map(m=>op('momento',m,t(NOMBRE[m]),m===k,()=>elige(m,'momento')))))};
  const op=(name,value,txt,checked,onchange)=>h('label',{},h('input',{type:'radio',class:'cb-vh',name:'we-'+name,value,checked,onchange}),h('span',{},txt));
  const elige=async(m,foco)=>{q.set('momento',m);history.replaceState(null,'',location.pathname+'?'+q.toString().replace(/=(?=&|$)/g,''));pinta();caja.querySelector(`[name=we-${foco}]:checked`)?.focus({preventScroll:true});await cambia()};
  const caja=h('fieldset',{class:'we-mando'});pinta();I.onChange(pinta);return caja;
}
/* x: {q, demo, main, d(), v(), saved(), ahora(), tuMesa, elegido, responder, agenda} */
export function monta(x){
  const web=()=>x.d().web,
    /* de verdad manda el servidor; el momento solo elige la foto */
    k=()=>x.demo?momentoDe(x.q):web().phase==='before'?'invitacion':web().phase==='after'?'noche':web().primary==='myTable'?'llegada':'fiesta',hay=b=>web().blocks.includes(b),fotos=()=>web().media?.photos??x.d().fotos,listas=()=>fotos()===1?t('1 foto, elegida y lista'):t('{n} fotos, elegidas y listas',{n:fotos()}),quien=()=>x.v().hosts||t('quienes celebran'),no=()=>x.saved()?.coming===false,mod=(pag,mas='')=>!x.demo?`./libro.html?r=${encodeURIComponent(x.q.get('r'))}&l=${encodeURIComponent(web().book||'')}`:`./${pag}?${mas?mas+'&':''}desde=fiesta&momento=${k()}${masEjemplo(x.q)}`;
  const ve=s=>()=>{const n=x.main.querySelector(`[data-we="${s}"]`);if(!n)return;n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  /* lo que pasa ahora y lo siguiente. Sale del mismo programa que se lee abajo */
  const ahora=()=>{const f=horario(x.v(),x.d().event).filas||[],i=f.findIndex(a=>faseActo(a,x.ahora(),x.v().zona)==='actual');return {es:f[i],luego:f.find(a=>a.desde>x.ahora())}};
  const revela=()=>new Date(web().media?.reveal??x.d().reveal).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{...Z,weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  const TXT={program:['Ver el programa','programa'],guide:['Cómo llegar','guia'],myTable:['Ver mi mesa','mesa'],reveal:['Ver cuándo se revelan','recuerdos']},FUERA={camera:['Hacer una foto',()=>mod('camara.html')],album:['Abrir el álbum',()=>mod('camara.html','ver=album')],book:['Abrir el libro',()=>mod('libro.html')]};
  function accion(){
    const p=web().primary,cls='inv-confirmar we-accion';let b=null;
    if(p==='rsvp')b=h('button',{type:'button',class:cls,'data-accion':p,onclick:x.responder},t('Confirmar asistencia'));
    else if(p==='save')b=h('a',{class:cls,'data-accion':p,href:x.agenda(),download:'reserva-la-fecha.ics'},t('Guardar en mi calendario'));
    else if(PASE[p]&&!x.demo)b=h('button',{type:'button',class:cls,'data-accion':p,onclick:e=>x.entra(PASE[p],e.currentTarget)},t(FUERA[p][0]));
    else if(FUERA[p])b=h('a',{class:cls,'data-accion':p,href:FUERA[p][1]()},t(FUERA[p][0]));
    else if(TXT[p])b=h('button',{type:'button',class:cls,'data-accion':p,onclick:ve(TXT[p][1])},t(p==='program'&&web().phase==='during'?'Ver qué pasa ahora':TXT[p][0]));
    const tel=web().phase==='during'&&!no()&&x.v().guia?.tel;return [b,tel?h('a',{class:'we-ayuda',href:'tel:'+tel.replace(/ /g,'')},t('Pedir ayuda')):null];
  }
  /* la línea que dice en qué momento estamos, encima del nombre */
  const sello=()=>{const f=web().phase;if(f==='before')return null;const a=hay('program')?ahora().es:null;return h('p',{class:'we-sello','data-fase':f},no()?t('Os hemos echado de menos'):f==='during'?k()==='llegada'?t('Es hoy. Os estamos esperando'):[t('Está pasando ahora'),a?h('b',{},a.titulo+(a.lugar?' · '+a.lugar:'')):null]:t(hay('album')?'Las fotos ya están aquí':'Gracias por venir'))};
  const copias=n=>h('div',{class:'we-copias'},COPIAS.slice(0,n).map((s,i)=>h('span',{style:`--i:${i-(n-1)/2};--g:${[-5,3,-2,6,-4][i]}deg`},h('img',{src:s,alt:''}))));
  const foto=()=>{const s=FOTO[k()];return s?h('img',{src:s,alt:''}):k()==='recuerdos'?h('span',{class:'we-mesa'},copias(3)):null};
  /* lo que se dibuja en cada losa es el objeto que hay detrás: las copias, el disco donde suenan las voces y el libro con sus nombres */
  const tapa=()=>h('span',{class:'we-tapa'},h('span',{},t('Fotos')));
  const TD='./assets/biblioteca/tocadiscos/',ARTE={camera:()=>copias(3),album:()=>tapa(),voice:()=>h('span',{class:'we-disco'},h('img',{src:TD+'base.webp',alt:''}),h('img',{class:'vinilo',src:TD+'vinilo.webp',alt:''})),book:()=>h('span',{class:'we-tapa'},h('span',{},x.v().hosts||x.v().title))};
  /* de verdad, la cámara y la voz se abren con un pase que se pide al tocar: por eso son botones y no direcciones */
  const PASE={camera:'camera',album:'camera',voice:'voice'},losa=(clave,href,tit,txt)=>h(...(PASE[clave]&&!x.demo?['button',{type:'button',class:'we-losa','data-losa':clave,onclick:e=>x.entra(PASE[clave],e.currentTarget)}]:['a',{class:'we-losa','data-losa':clave,href}]),h('span',{class:'we-arte','aria-hidden':'true'},ARTE[clave]()),h('span',{class:'we-dice'},h('b',{},tit),h('span',{},txt)));
  const voz=()=>hay('voice')?losa('voice',mod('voz.html'),t('Dejar un mensaje de voz'),t('Solo lo oyen {q}.',{q:quien()})):null;
  const franja=()=>{const {es,luego}=ahora();return es||luego?h('div',{class:'we-ahora'},es?h('div',{class:'we-es'},h('span',{},t('Ahora')),h('strong',{},es.titulo),es.lugar?h('span',{},es.lugar):null,es.nota?h('p',{},es.nota):null):null,luego?h('p',{class:'we-luego'},t('Después, a las {h}',{h:luego.inicio})+': ',h('b',{},luego.titulo+(luego.lugar?' · '+luego.lugar:''))):null):null};
  const caja=(id,tit,...k)=>h('section',{class:'we-parte',id:'we-'+id,'data-we':id,'aria-labelledby':'we-t-'+id},h('h2',{id:'we-t-'+id,class:'we-titulo'},t(tit)),...k),pronto=(id,tit,txt)=>h('section',{class:'we-parte we-pronto',id:'we-'+id,'data-we':id,'aria-labelledby':'we-t-'+id},h('h2',{id:'we-t-'+id,class:'we-titulo'},t(tit)),h('p',{},txt));
  const nav=ids=>h('nav',{class:'we-nav','aria-label':t('Apartados')},ids.map(([id,txt])=>h('button',{type:'button',onclick:ve(id)},t(txt)))),TRES=[['boda','La celebración'],['fiesta','En la fiesta'],['recuerdos','Recuerdos']];
  const marca=(id,...n)=>h('div',{'data-we':id,class:'we-ancla'},...n);
  /* lo que viene, sin prometer lo que quien invita no ha puesto */
  const luego=b=>x.demo||web().next?.[b]===true;
  /* p: los trozos de la página, cada uno una función que lo dibuja cuando hace falta */
  function papel(p){
    const f=web().phase,prog=()=>hay('program')?p.programa():[],guia=()=>hay('guide')?marca('guia',p.guia()):null,ver=(...ids)=>{const l=TRES.filter(([id])=>ids.includes(id)).sort((a,b)=>ids.indexOf(a[0])-ids.indexOf(b[0]));return l.length>1?nav(l):null},futuraFiesta=()=>pronto('fiesta','En la fiesta',x.demo?t('Este apartado se abre el día de la fiesta: tu mesa, la hora de cada cosa, la cámara y un mensaje para {q}.',{q:quien()}):t(web().next?.camera?'Este apartado se abre el día de la fiesta: tu mesa, la hora de cada cosa y la cámara.':'Este apartado se abre el día de la fiesta: tu mesa y la hora de cada cosa.')),futuro=()=>pronto('recuerdos','Recuerdos',t(x.demo||web().next?.camera&&web().next.book?'Aquí estarán las fotos y el libro, cuando acabe la fiesta.':web().next?.camera?'Aquí estarán las fotos, cuando acabe la fiesta.':'Aquí estará el libro, cuando acabe la fiesta.')),cita=()=>[p.nota(),p.firma(),p.cita()];
    if(x.v().avance)return [p.cita(),p.faltan(),p.avance()];
    if(no()&&f!=='before')return [h('p',{class:'we-gracias'},t('Habéis dicho que no podíais venir. Gracias por avisar.')),p.nota(),p.firma()];
    if(f==='before'){const r=x.saved(),fi=!no()&&luego('during'),re=!no()&&luego('after');return [ver('boda',fi&&'fiesta',re&&'recuerdos'),caja('boda','La celebración',...cita(),p.faltan(),r?p.responde():null,marca('programa',...prog()),p.ropa(),guia(),r?null:p.responde()),fi?futuraFiesta():null,re?futuro():null]}
    const sitio=()=>marca('mesa',hay('myTable')?x.tuMesa():!x.demo&&!x.saved()?null:h('p',{class:'we-gracias'},t('Todavía no tienes mesa asignada. Pregunta en la entrada.')),C2());
    const C2=()=>{const e=x.saved()?.coming?x.elegido():null;return e?h('details',{class:'inv-preguntas'},h('summary',{},t('Lo que elegisteis')),e):null};
    if(f==='during'){const llega=k()==='llegada',losas=()=>h('div',{class:'we-losas'},hay('camera')?losa('camera',mod('camara.html'),t('La cámara de la fiesta'),t('{n} fotos en cada móvil. Se revelan todas a la vez.',{n:web().media?.shots||24})):hay('album')?losa('album',mod('camara.html'),t('Las fotos de la fiesta'),listas()):web().qr?h('div',{class:'we-losa we-qr'},h('span',{class:'we-arte','aria-hidden':'true'},copias(3)),h('span',{class:'we-dice'},h('b',{},t('La cámara de la fiesta')),h('span',{},t('Escanea el código de la cámara que hay en la sala, o entra con el enlace de tu familia.')))):null,voz());
      return [ver('fiesta','boda',luego('after')&&'recuerdos'),caja('fiesta','En la fiesta',...(llega?[sitio(),hay('program')?franja():null,losas()]:[hay('program')?franja():null,losas(),sitio()]),marca('programa',...prog())),caja('boda','La celebración',...cita(),guia()),luego('after')?futuro():null]}
    const re=['album','reveal','book','voice'].some(hay),dia=hay('program');return [ver(re&&'recuerdos',dia&&'fiesta','boda'),!re?null:caja('recuerdos','Recuerdos',
      hay('album')?h(...(x.demo?['a',{class:'we-album',href:mod('camara.html','ver=album')}]:['button',{type:'button',class:'we-album',onclick:e=>x.entra('camera',e.currentTarget)}]),x.demo?copias(5):tapa(),h('b',{},listas()),x.demo?h('small',{},t('Fotos de muestra')):null):hay('reveal')?h('div',{class:'we-revela'},h('img',{src:C+'tela.webp',alt:''}),h('h3',{},t('Las fotos se están revelando')),h('p',{},t('Se enseñan todas a la vez, el {d}.',{d:revela()}))):null,
      h('div',{class:'we-losas'},hay('book')?losa('book',mod('libro.html'),t('El libro de la fiesta'),t('Lo guarda el restaurante. Se abre con el código que os dieron.')):null,voz())),
      dia?caja('fiesta','Así fue el día',p.programa()[0]):null,caja('boda','La celebración',...cita())];
  }
  return {accion,sello,foto,papel};
}
