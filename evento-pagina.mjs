/* C34 · E2 · El mismo evento, visto por quien lo organiza por quien está en la puerta o por cocina. Cada uno con su enlace.
   Quien organiza solo mira: quién viene, qué come y quién ha llegado. No ve alergias, y la página se lo dice.
   La puerta marca llegadas. Sin cobertura sigue marcando: la cola se guarda en ese móvil y sale sola al volver. Ver docs/INVITACIONES.md */
import {awake,h} from './celebraciones-api.mjs';
import {caminoDe} from './commerce/invitacion-guia.mjs';
import {FONTS,contentFrom,dayText,extras,initials,inkOn,summary,tally} from './commerce/invitacion.mjs';
import {cuentaAtras} from './commerce/programa-evento.mjs';
import {diceCuenta,palabrasCuenta} from './invitacion-programa.mjs';
import {byTable} from './commerce/evento-mesas.mjs';
import {BATCH,MOST,alergias,arrivals,compare,enqueue,withQueue} from './commerce/evento.mjs';
const I=window.RestaurantIdiomas,t=I.t,$=id=>document.getElementById(id),q=new URLSearchParams(location.search),UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,G='./assets/biblioteca/momentos-horas-grupos/',CAJON='fs-puerta:';
I.add({'Ensayo · datos ficticios':'Rehearsal · made-up data','No disponible.':'Not available.','No hay conexión. Prueba otra vez.':'No connection. Try again.','Probar otra vez':'Try again','Este enlace ya no vale. Pide otro al restaurante.':'This link no longer works. Ask the restaurant for a new one.','Este evento ya ha pasado.':'This event is over.',
  '{d}, a las {h}':'{d}, at {h}',...palabrasCuenta,'Alergia: avisa a cocina':'Allergy: tell the kitchen','Imagen orientativa':'For illustration only',
  /* quien organiza */
  'Tu evento':'Your event','{n} personas vienen':'{n} people are coming','1 persona viene':'1 person is coming','Aún no ha contestado nadie':'Nobody has answered yet','Hay sitio para {n}.':'There is room for {n}.','Han contestado {y} que sí y {n} que no.':'{y} said yes and {n} said no.','Se puede contestar hasta el {d}.':'Answers accepted until {d}.','Ya no se puede contestar.':'Answers are closed.',
  'Invita a quien falta':'Invite whoever is missing','Mandar la invitación':'Send the invitation','Copiar el enlace':'Copy the link','Ver la invitación':'See the invitation','Copiado. Pégalo donde quieras.':'Copied. Paste it wherever you like.','Dinos si vienes:':'Tell us if you are coming:',
  'Han llegado {n} de {m}':'{n} of {m} have arrived','Qué va a comer cada uno':'What everyone is eating','Sin elegir':'Not chosen','Quién viene':'Who is coming','No pueden venir':'Can’t make it','Han venido sin avisar':'Came without answering','Viene':'Coming','Viene, con 1 más':'Coming, with 1 more','Viene, con {n} más':'Coming, with {n} more','Ya está aquí':'Is here now','Han llegado {n}':'{n} have arrived','sin elegir':'not chosen','Acompañante {n}':'Guest {n}',
  'El presupuesto':'The quote','{m} para {n} personas, en «{r}».':'{m} for {n} people, in “{r}”.','Coincide con la gente que viene.':'It matches the people coming.','Vienen {n} más de las previstas. Habla con el restaurante.':'{n} more than planned are coming. Talk to the restaurant.','De momento faltan {n} para llegar a esa cifra.':'So far, {n} short of that number.','El precio ha cambiado desde entonces: hoy serían {x}.':'The price has changed since: today it would be {x}.','Este presupuesto ha caducado. Pide otro al restaurante.':'This quote has expired. Ask the restaurant for a new one.','Ese menú o esa sala ya no se ofrecen. Habla con el restaurante.':'That menu or room is no longer offered. Talk to the restaurant.','No reserva ni cobra nada.':'It books nothing and takes no payment.',
  'El libro de la celebración':'The celebration book','Abrir el libro':'Open the book','Se abre con el código que te da el restaurante.':'It opens with the code the restaurant gives you.','Las alergias no salen aquí: las ve solo el restaurante. Esta página deja de abrirse 30 días después de la celebración.':'Allergies are not shown here: only the restaurant sees them. This page stops opening 30 days after the celebration.','Quien tenga este enlace ve esta lista. No lo compartas.':'Anyone with this link can see this list. Don’t share it.',
  'Faltan por contestar':'Still to answer','{n} sitios':'{n} places','1 sitio':'1 place','Para preparar el día':'To plan the day','{n} menores':'{n} children','1 menor':'1 child','{n} bebés':'{n} babies','1 bebé':'1 baby','{n} en el autobús de ida':'{n} on the bus there','{n} en el autobús de vuelta':'{n} on the bus back','Las canciones':'The songs','pide {q}':'asked for by {q}','niño o niña':'child','bebé':'baby',
  'Que cada uno busque su mesa':'Let people find their table','Escribe tu nombre':'Write your name','Escribe al menos tres letras.':'Write at least three letters.','No te encontramos. Prueba con el nombre de quien contestó la invitación, o pregunta en la entrada.':'We cannot find you. Try the name of whoever answered the invitation, or ask at the entrance.','Hay varios. Escribe también tu apellido.':'There are several. Add your surname.','¿Cuál eres?':'Which one are you?','y 1 más':'and 1 more','y {n} más':'and {n} more','Salir':'Leave','¿Eres del local? Al salir se ve la lista de la puerta.':'Do you work here? Leaving shows the door list.','Encuentra tu mesa':'Find your table',
  'Las mesas':'The tables','En {m}':'At {m}','Por mesas':'By table','{q} y {n} más':'{q} and {n} more','{q} y 1 más':'{q} and 1 more','{n} sin mesa':'{n} without a table',
  /* cocina */
  'Para cocina':'For the kitchen','{n} a la mesa':'{n} at the table','Alergias':'Allergies','Nadie ha dicho que tenga alergias.':'Nobody has mentioned an allergy.','Confírmalas en la mesa antes de servir. Las ha escrito cada invitado.':'Confirm them at the table before serving. Each guest wrote these.','con {q}':'with {q}','Son varios: pregunta para quién es':'There are several of them: ask who it is for','Aún no ha elegido plato':'No dish chosen yet','Imprimir la hoja':'Print the sheet','Cuántos platos de cada':'How many of each dish','Todavía se puede contestar: esta hoja puede cambiar hasta el {d}.':'Answers are still open: this sheet may change until {d}.','Todavía se puede contestar: esta hoja puede cambiar.':'Answers are still open: this sheet may change.','Actualizada a las {h}':'Updated at {h}','Son datos de salud. No compartas este enlace fuera de la cocina. Deja de abrirse al día siguiente de la celebración.':'This is health data. Do not share this link outside the kitchen. It stops opening the day after the celebration.',
  /* la puerta */
  'La puerta':'The door','han llegado, de {n}':'have arrived, out of {n}','Busca un nombre':'Search a name','Todos':'Everyone','Faltan':'Still to come','Han llegado':'Arrived','Viene solo o sola':'On their own','Son {n}':'Party of {n}','Dijo que no venía':'Said they weren’t coming','Apuntado en la puerta':'Added at the door','Ha llegado':'Has arrived','Han llegado los {n}':'All {n} are here','Han llegado {n} de {m}, de {q}':'{n} of {m} have arrived, {q}','Uno más, de {q}':'One more, {q}','Uno menos, de {q}':'One fewer, {q}','{n} de {m}':'{n} of {m}','Deshacer':'Undo',
  'Nadie se llama así en la lista.':'Nobody on the list has that name.','Aquí no queda nadie.':'Nobody left here.','Apuntar a «{q}»':'Add “{q}”','Ha venido alguien que no está':'Someone not on the list has come','Su nombre':'Their name','Cuántos son':'How many they are','Apuntar':'Add','Cancelar':'Cancel','Escribe su nombre.':'Write their name.','Apuntado: {q}.':'Added: {q}.',
  'Todo guardado.':'All saved.','Guardando…':'Saving…','Sin cobertura. Sigue marcando: 1 por enviar.':'No signal. Keep going: 1 to send.','Sin cobertura. Sigue marcando: {n} por enviar.':'No signal. Keep going: {n} to send.','Sin cobertura. Esta lista es la última que llegó.':'No signal. This is the last list received.','Una marca no se ha podido guardar. Revisa la lista.':'One mark could not be saved. Check the list.','Ya no caben más personas en la lista.':'The list cannot take more people.','La lista se abre el día del evento. Hoy puedes mirar quién viene.':'The list opens on the day. Today you can see who is coming.',
  'Esta lista se borra de este móvil cuando acaba el evento.':'This list is deleted from this phone when the event is over.','Aviso: es un ensayo. Esta gente es inventada.':'Note: this is a rehearsal. These people are made up.'});
const gate=(k,again)=>{const g=$('gate');g.replaceChildren(t(k),...(again?[' ',h('button',{type:'button',class:'cb-sec',onclick:()=>location.reload()},t('Probar otra vez'))]:[]));g.hidden=false;$('cb').hidden=true;document.documentElement.dataset.celebraciones='asleep'};
const hoy=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}),dias=(a,b)=>Math.round((Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/864e5);
/* la copia de la puerta: solo mientras dura el evento. Al abrir la página se tiran las que ya no valen, sean de la lista que sean */
const cajon={lee(id){try{return JSON.parse(localStorage.getItem(CAJON+id))}catch{return null}},guarda(id,v){try{localStorage.setItem(CAJON+id,JSON.stringify(v))}catch{}},tira(id){try{localStorage.removeItem(CAJON+id)}catch{}},
  limpia(){try{for(const k of Object.keys(localStorage))if(k.startsWith(CAJON)){let d='';try{d=JSON.parse(localStorage.getItem(k)).board.event}catch{}if(!d||dias(hoy(),d)>1)localStorage.removeItem(k)}}catch{}}};
(async()=>{
  cajon.limpia();const r=q.get('r')||'',id=r?q.get('i')||'':'ensayo',m=location.hash.match(/^#([osc])=([A-Za-z0-9_-]{32})$/),role=r?{o:'organizer',s:'door',c:'kitchen'}[m?.[1]]:{puerta:'door',cocina:'kitchen'}[q.get('papel')]||'organizer',copia=role==='door'?cajon.lee(id):null;
  addEventListener('hashchange',()=>location.reload());
  if(r&&!UUID.test(r))return gate('No disponible.');
  /* con una lista guardada, la puerta entra aunque no haya red: la pregunta de si está encendido no llegaría */
  if(!await awake(r)&&!(copia&&copia.key===m?.[2]&&!navigator.onLine))return gate('No disponible.');
  if(!role||(r&&!UUID.test(id)))return gate('Este enlace ya no vale. Pide otro al restaurante.');
  const demo=r?null:await import('./evento-demo.mjs'),api=demo?demo.demoApi(q):async(action,b)=>{const x=await fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,restaurantId:r,action})}),d=await x.json().catch(()=>null);if(!d||x.status>=500)throw new Error('servidor');return {...d,status:x.status}};
  const call=(action,b={})=>api(action,{...b,invitation:id,role,key:m?.[2]||'demo'}),fuera=x=>{cajon.tira(id);gate(x.reason==='expired'?'Este evento ya ha pasado.':'Este enlace ya no vale. Pide otro al restaurante.')};
  let d;try{d=await call('eventoVer')}catch{if(role==='door'&&copia?.key===m?.[2]&&copia.board)d={...copia.board,ok:true,vieja:true};else return gate('No hay conexión. Prueba otra vez.',true)}
  if(!d.ok)return fuera(d);
  const u=(p,x)=>`${location.origin}/${p}?r=${encodeURIComponent(r)}&${x}`,ctx={d,demo,call,fuera,id,key:m?.[2],copia,invita:r?u('invitacion.html','i='+encodeURIComponent(id)):location.origin+'/invitacion.html',libro:d.book?r?u('libro.html','l='+encodeURIComponent(d.book)):'./libro.html':''};
  $('gate').hidden=true;$('cb').hidden=false;({door:puerta,kitchen:cocina}[role]||organiza)(ctx);document.documentElement.dataset.celebraciones='awake';
})();
/* el mismo vestido que la invitación */
function viste(main,c,papel){const k=c.color||c.brand||'#5b2230';main.className=`inv e-${c.style} ${papel}`;main.style.setProperty('--marca',k);main.style.setProperty('--sobre-marca',inkOn(k));main.style.setProperty('--letra',`"${FONTS[c.font]}"`)}
const cuando=(d,c)=>{const x=dayText(d.event,I.lang());return c.time?t('{d}, a las {h}',{d:x,h:c.time}):x},faltan=(e,c)=>diceCuenta(cuentaAtras(c,e,Date.now()),t);
const cada=(ms,fn)=>{setInterval(()=>{if(!document.hidden)fn()},ms);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fn()})};
const cuentas=(replies,choose)=>[tally(replies,choose).map(x=>h('div',{class:'ev-platos'},h('h3',{},x.label),h('ul',{},x.options.map(o=>h('li',{class:o.n?'':'cero'},h('img',{src:'./'+(o.photo||'assets/biblioteca/momentos-volver/campana-plata.webp'),alt:'',class:o.photo?'':'campana'}),h('strong',{},String(o.n)),h('span',{},o.label))),x.none?h('li',{class:'falta'},h('span',{class:'hueco','aria-hidden':'true'}),h('strong',{},String(x.none)),h('span',{},t('Sin elegir'))):null))),h('p',{class:'cb-nota'},t('Imagen orientativa'))];
const euros=n=>new Intl.NumberFormat(I.lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:'EUR'}).format(n/100);

/* ══════════ quien organiza ══════════ */
function organiza({d,demo,call,fuera,invita,libro}){
  const main=$('cb'),plano=h('div',{class:'ev-plano'}),dice=h('p',{class:'cb-say',role:'status'});let P=null,firma='';
  import('./fiesta-plano.mjs').then(m=>{P=m.create(plano);pone()}).catch(()=>{});
  const pone=()=>P?.set({people:summary(d.replies).people,style:d.quote?.style||'round',look:['comedor','salon','jardin'].includes(d.invitation.look)?d.invitation.look:'comedor'});
  const comparte=async c=>{const texto=`${c.title}. ${cuando(d,c)}. ${t('Dinos si vienes:')}`;if(navigator.share)try{return await navigator.share({title:c.title,text:texto,url:invita})}catch(e){if(e.name==='AbortError')return}window.open('https://wa.me/?text='+encodeURIComponent(texto+' '+invita),'_blank','noopener')};
  const copia=async()=>{try{await navigator.clipboard.writeText(invita);dice.textContent=t('Copiado. Pégalo donde quieras.')}catch{dice.textContent=invita}};
  const parte=(k,...x)=>h('section',{class:'ev-parte'},h('h2',{},t(k)),x);
  function gente(c){
    const plato=(r,i)=>!c.choose.some(s=>s.options.some(o=>o.id===r.picks?.[i]?.[s.id]))?t('Sin elegir'):c.choose.map(s=>s.options.find(o=>o.id===r.picks?.[i]?.[s.id])?.label||`${s.label}, ${t('sin elegir')}`).join(' · ');
    const quien=(r,i)=>{const g=r.guests?.[i-1];return (g?.name||t('Acompañante {n}',{n:i}))+(g?.age?` (${t(g.age==='bebe'?'bebé':'niño o niña')})`:'')};
    const fila=r=>h('li',{class:r.arrived?'ya':''},h('b',{class:'ev-ini','aria-hidden':'true'},[...r.name][0]?.toUpperCase()),h('div',{},h('strong',{},r.name),h('span',{},r.door?t('Han llegado {n}',{n:r.arrived}):t(!r.extra?'Viene':r.extra===1?'Viene, con 1 más':'Viene, con {n} más',{n:r.extra})+(r.arrived?' · '+(r.arrived>1+r.extra||r.extra?t('Han llegado {n}',{n:r.arrived}):t('Ya está aquí')):'')),r.coming&&c.choose.length?h('small',{},Array.from({length:1+r.extra},(_,i)=>h('i',{},(i?quien(r,i)+': ':'')+plato(r,i)))):r.coming&&r.guests?.some(g=>g.name)?h('small',{},h('i',{},r.guests.map((g,i)=>g.name&&quien(r,i+1)).filter(Boolean).join(', '))):null));
    const si=d.replies.filter(r=>r.coming),no=d.replies.filter(r=>!r.coming&&!r.door&&!r.arrived),mas=d.replies.filter(r=>r.arrived&&!r.coming);
    return [si.length?parte('Quién viene',h('ul',{class:'ev-gente'},si.map(fila))):null,mas.length?parte('Han venido sin avisar',h('ul',{class:'ev-gente'},mas.map(r=>fila({...r,door:true})))):null,no.length?parte('No pueden venir',h('p',{},no.map(r=>r.name).join(', '))):null];
  }
  /* las familias con enlace que aún no han dicho nada, y lo que hay que tener previsto */
  function falta(){const l=(d.units||[]).filter(u=>u.answer===null);return l.length?parte('Faltan por contestar',h('ul',{class:'ev-faltas'},l.map(u=>h('li',{},h('b',{},u.label),u.seats?h('span',{},t(u.seats===1?'1 sitio':'{n} sitios',{n:u.seats})):null)))):null}
  function previsto(){const e=extras(d.replies),n=(x,uno,k)=>x?h('li',{},h('b',{},String(x)),h('span',{},t(x===1&&uno?uno:k,{n:x}).replace(/^\d+\s/,''))):null,l=[n(e.menores,'1 menor','{n} menores'),n(e.bebes,'1 bebé','{n} bebés'),n(e.ida,'','{n} en el autobús de ida'),n(e.vuelta,'','{n} en el autobús de vuelta')].filter(Boolean);
    return [l.length?parte('Para preparar el día',h('ul',{class:'ev-cifras'},l)):null,e.canciones.length?parte('Las canciones',h('ol',{class:'ev-canciones'},e.canciones.map(x=>h('li',{},h('b',{},x.song),h('span',{},t('pide {q}',{q:x.name})))))):null]}
  /* quien no dio nombre se cuenta con su familia: «Los de Vigo y 5 más» */
  const juntos=l=>{const g=new Map();for(const x of l){const n=x.i?x.r.guests?.[x.i-1]?.name:x.r.name,y=g.get(x.r)||{l:[],n:0};if(n)y.l.push(n);else y.n++;g.set(x.r,y)}return [...g].map(([r,y])=>y.n?t(y.n===1?'{q} y 1 más':'{q} y {n} más',{q:y.l.join(', ')||r.name,n:y.n}):y.l.join(', ')).join(', ')};
  function sitios(n){const l=byTable(d.replies);if(!l.length)return null;const s=l.reduce((a,m)=>a+m.l.length,0);return parte('Las mesas',h('ul',{class:'ev-mesas'},l.map(m=>h('li',{},h('b',{},m.name),h('span',{},juntos(m.l))))),n>s?h('p',{class:'cb-nota'},t('{n} sin mesa',{n:n-s})):null)}
  function presupuesto(n){
    const x=d.quote;if(!x)return null;const k=compare(x,n),aviso=x.state==='expired'?t('Este presupuesto ha caducado. Pide otro al restaurante.'):x.state==='gone'?t('Ese menú o esa sala ya no se ofrecen. Habla con el restaurante.'):x.state==='changed'&&x.today!=null?t('El precio ha cambiado desde entonces: hoy serían {x}.',{x:euros(x.today)}):'';
    return parte('El presupuesto',h('div',{class:'ev-papelito'},h('b',{},x.menuName),h('p',{},t('{m} para {n} personas, en «{r}».',{m:euros(x.totalMinor),n:x.people,r:x.room})),h('p',{class:'ev-cmp '+k},t(k==='same'?'Coincide con la gente que viene.':k==='more'?'Vienen {n} más de las previstas. Habla con el restaurante.':'De momento faltan {n} para llegar a esa cifra.',{n:Math.abs(n-x.people)})),aviso?h('p',{class:'ev-cmp more'},aviso):null,h('p',{class:'cb-nota'},t('No reserva ni cobra nada.'))));
  }
  function draw(){
    const c=d.invitation,s=summary(d.replies),a=arrivals(d.replies),f=faltan(d.event,c);document.title=c.title||t('Tu evento');viste(main,c,'ev-org');
    const platos=c.choose.length&&s.yes?parte('Qué va a comer cada uno',cuentas(d.replies,c.choose)):null;
    main.replaceChildren(h('div',{class:'cb-bar'},h('span',{},demo?t('Ensayo · datos ficticios'):c.house),I.picker()),h('div',{class:'inv-dos'},
      h('header',{class:'ev-sala'},plano,h('div',{class:'ev-tarjeton'},h('p',{},cuando(d,c)),h('h1',{},c.title),h('p',{class:'ev-num'},s.people?[h('b',{},String(s.people)),h('span',{},t(s.people===1?'1 persona viene':'{n} personas vienen',{n:s.people}).replace(/^\d+\s/,''))]:h('span',{},t('Aún no ha contestado nadie'))),f?h('p',{class:'ev-faltan'},f):null)),
      h('div',{class:'inv-papel ev-hoja'},
        d.day!=='before'&&s.people?h('section',{class:'ev-llegan'},h('p',{},t('Han llegado {n} de {m}',{n:a.arrived,m:s.people})),h('div',{class:'ev-barra','aria-hidden':'true'},h('i',{style:`width:${Math.min(100,a.arrived/s.people*100)}%`}))):null,
        h('section',{class:'ev-parte'},h('p',{class:'ev-resumen'},[s.yes+s.no?t('Han contestado {y} que sí y {n} que no.',{y:s.yes,n:s.no}):'',d.capacity?t('Hay sitio para {n}.',{n:d.capacity}):'',d.open?t('Se puede contestar hasta el {d}.',{d:dayText(d.closes,I.lang())}):t('Ya no se puede contestar.')].filter(Boolean).join(' ')),
          h('div',{class:'cb-fila'},d.open?h('button',{type:'button',class:'cb-main','data-manda':'',onclick:()=>comparte(c)},t('Mandar la invitación')):null,h('button',{type:'button',class:'cb-sec','data-copia':'',onclick:copia},t('Copiar el enlace')),h('a',{class:'cb-sec',href:invita,target:'_blank',rel:'noopener'},t('Ver la invitación'))),dice),
        falta(),presupuesto(s.people),previsto(),sitios(s.people),platos,gente(c),
        libro?parte('El libro de la celebración',h('div',{class:'ev-libro'},h('span',{class:'ev-tapa','aria-hidden':'true'},h('i',{},c.title)),h('div',{},h('p',{},t('Se abre con el código que te da el restaurante.')),h('a',{class:'cb-sec',href:libro,target:'_blank',rel:'noopener'},t('Abrir el libro'))))):null,
        h('p',{class:'cb-nota'},t('Quien tenga este enlace ve esta lista. No lo compartas.')+' '+t('Las alergias no salen aquí: las ve solo el restaurante. Esta página deja de abrirse 30 días después de la celebración.')),demo?h('p',{class:'cb-nota'},t('Aviso: es un ensayo. Esta gente es inventada.')):null)));
    pone();
  }
  I.onChange(draw);draw();
  /* al día sin tocar nada: solo se vuelve a pintar si algo ha cambiado, para no mover la página bajo el dedo */
  const sello=x=>JSON.stringify([x.invitation,x.event,x.closes,x.open,x.day,x.capacity,x.replies,x.units,x.quote,x.book]);firma=sello(d);
  cada(30000,async()=>{let x;try{x=await call('eventoVer')}catch{return}if(!x.ok)return fuera(x);const s=sello(x);if(s===firma)return;firma=s;d=x;const y=scrollY;draw();scrollTo(0,y)});
}

/* ══════════ cocina: platos y alergias, para leer de pie o para imprimir ══════════ */
function cocina({d,demo,call,fuera}){
  const main=$('cb'),sello=x=>JSON.stringify([x.invitation,x.event,x.open,x.replies]);let firma=sello(d),hora=new Date();
  /* cada mesa con sus platos: es como se sirve */
  function porMesas(c){const l=byTable(d.replies);if(!l.length)return null;return h('section',{class:'ev-parte'},h('h2',{},t('Por mesas')),h('ul',{class:'ev-mesas'},l.map(m=>{const g=m.l.map(x=>({coming:true,extra:0,picks:[x.r.picks?.[x.i]||{}],ojo:x.i?x.r.guests?.[x.i-1]?.diet:x.r.diet})),pl=tally(g,c.choose).flatMap(s=>[...s.options.filter(o=>o.n).map(o=>`${o.n} ${o.label}`),...(s.none?[`${s.none} ${t('sin elegir')}`]:[])]),al=g.map(x=>x.ojo).filter(Boolean);return h('li',{},h('b',{},m.name),h('span',{},t('{n} a la mesa',{n:m.l.length})+(pl.length?': '+pl.join(', '):'')),al.length?h('strong',{class:'ev-alergia'},t('Alergias')+': '+al.join(' · ')):null)})))}
  function draw(){
    const c=d.invitation,s=summary(d.replies),e=extras(d.replies),al=alergias(d.replies,c.choose);document.title=t('Para cocina')+' · '+c.title;viste(main,c,'ev-cocina');
    const nota=[e.menores?t(e.menores===1?'1 menor':'{n} menores',{n:e.menores}):'',e.bebes?t(e.bebes===1?'1 bebé':'{n} bebés',{n:e.bebes}):''].filter(Boolean).join(' · ');
    main.replaceChildren(h('div',{class:'cb-bar'},h('span',{},demo?t('Ensayo · datos ficticios'):c.house),I.picker()),
      h('div',{class:'ev-comanda'},h('header',{},h('p',{},t('Para cocina')+' · '+cuando(d,c)),h('h1',{},c.title),h('p',{class:'ev-num'},h('b',{},String(s.people)),h('span',{},t('{n} a la mesa',{n:s.people}).replace(/^\d+\s/,'')+(nota?' · '+nota:''))),d.open?h('p',{class:'ev-abierta'},t('Todavía se puede contestar: esta hoja puede cambiar.')):null,h('div',{class:'cb-fila'},h('button',{type:'button',class:'cb-main','data-imprime':'',onclick:()=>print()},t('Imprimir la hoja')),h('p',{class:'cb-nota'},t('Actualizada a las {h}',{h:hora.toLocaleTimeString(I.lang()==='en'?'en-GB':'es-ES',{hour:'2-digit',minute:'2-digit'})})))),
        h('section',{class:'ev-parte ev-alergias'},h('h2',{},t('Alergias')),al.length?[h('ul',{},al.map(x=>h('li',{},h('strong',{},x.diet),h('b',{},(x.name||t('con {q}',{q:x.con}))+(x.age?` (${t(x.age==='bebe'?'bebé':'niño o niña')})`:'')),x.mesa?h('span',{class:'ev-donde'},t('En {m}',{m:x.mesa})):null,x.con&&x.name?h('span',{},t('con {q}',{q:x.con})):x.grupo?h('span',{},t('Son varios: pregunta para quién es')):null,c.choose.length?h('p',{},x.platos.length?x.platos.join(' · '):t('Aún no ha elegido plato')):null))),h('p',{class:'cb-nota'},t('Confírmalas en la mesa antes de servir. Las ha escrito cada invitado.'))]:h('p',{},t('Nadie ha dicho que tenga alergias.'))),
        c.choose.length&&s.yes?h('section',{class:'ev-parte'},h('h2',{},t('Cuántos platos de cada')),cuentas(d.replies,c.choose)):null,
        porMesas(c),
        h('p',{class:'cb-nota'},t('Son datos de salud. No compartas este enlace fuera de la cocina. Deja de abrirse al día siguiente de la celebración.')),demo?h('p',{class:'cb-nota'},t('Aviso: es un ensayo. Esta gente es inventada.')):null));
  }
  I.onChange(draw);draw();
  cada(30000,async()=>{let x;try{x=await call('eventoVer')}catch{return}if(!x.ok)return fuera(x);hora=new Date();const s=sello(x);if(s!==firma){firma=s;d=x}const y=scrollY,f=document.activeElement?.matches?.('[data-imprime]');draw();if(f)main.querySelector('[data-imprime]').focus({preventScroll:true});scrollTo(0,y)});
}

/* ══════════ la puerta ══════════ */
function puerta({d,demo,call,fuera,id,key,copia}){
  const main=$('cb');let board=d,cola=copia?.key===key&&Array.isArray(copia?.queue)?copia.queue:[],off=d.vieja?copia.off||0:d.now-Date.now(),busca='',filtro='todos',red=!d.vieja,enviando=false,aviso='',alta=null,orden='';const nodos=new Map();
  const c=()=>board.invitation,abierta=()=>board.day==='open',lista=()=>withQueue(board.replies,cola).filter(r=>r.arrived||!r.door).sort((a,b)=>Number(b.coming||b.arrived>0)-Number(a.coming||a.arrived>0)||a.name.localeCompare(b.name,'es',{sensitivity:'base'}));
  const guarda=()=>{const {ok,vieja,status,...b}=board;cajon.guarda(id,{key,off,board:b,queue:cola})},llano=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  /* ---- enviar ---- */
  async function sube(){
    if(enviando)return;enviando=true;let otra=false;const lote=cola.slice(0,BATCH);
    try{const x=lote.length&&abierta()?await call('eventoLlegada',{marks:lote}):await call('eventoVer');red=true;
      if(x.ok){const van=new Map(lote.map(m=>[m.id,m.at]));if(lote.length&&abierta())cola=cola.filter(m=>van.get(m.id)!==m.at);board=x;off=x.now-Date.now();otra=cola.length>0&&abierta();if(!lote.length)aviso=''}
      else if(x.reason==='key'||x.reason==='expired'){return fuera(x)}
      else if(x.reason==='many'){cola=cola.filter(m=>!m.name||board.replies.some(r=>r.id===m.id));aviso='Ya no caben más personas en la lista.'}
      else if(x.reason!=='early'){cola=cola.slice(lote.length);aviso='Una marca no se ha podido guardar. Revisa la lista.'}
    }catch{red=false}finally{enviando=false}
    guarda();pinta();if(otra)sube();
  }
  function marca(r,n,name){cola=enqueue(cola,{id:r.id,n:Math.max(0,Math.min(MOST,n)),at:Date.now()+off,...(name?{name}:r.door?{name:r.name}:{})});aviso='';guarda();pinta();$('ev-voz').textContent=n?t('Han llegado {n} de {m}, de {q}',{n,m:Math.max(n,r.coming?1+r.extra:n),q:r.name}):t('Deshacer')+': '+r.name;sube()}
  const nueva=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,x=>(+x^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+x/4).toString(16));
  /* ---- la ficha de cada familia: sus sillas, que se vuelven plato puesto según llegan ---- */
  function ficha(r){
    const n=r.coming?1+r.extra:Math.max(1,r.arrived),ver=Math.min(13,Math.max(n,r.arrived)),lleno=r.arrived>=n,F=(k,x)=>({'data-f':k+r.id,...x,onclick:e=>{e.currentTarget.focus({preventScroll:true});return x.onclick?.(e)}});/* Safari no da el foco al tocar un botón: sin esto, al redibujar la ficha se pierde el sitio */
    return h('li',{class:'ev-ficha'+(lleno?' lleno':r.arrived?' medio':'')+(r.coming||r.arrived?'':' no'),'data-id':r.id},h('div',{class:'ev-quien'},h('h2',{},r.name),h('p',{},r.door?t('Apuntado en la puerta'):!r.coming?t('Dijo que no venía'):n>1?t('Son {n}',{n}):t('Viene solo o sola')),r.tables?.some(Boolean)?h('p',{class:'ev-donde'},[...new Set(r.tables.filter(Boolean))].join(' · ')):null,r.alert?h('p',{class:'ev-alergia'},t('Alergia: avisa a cocina')):null),
      h('p',{class:'ev-sillas','aria-hidden':'true'},Array.from({length:ver},(_,i)=>h('img',{class:i<r.arrived?'puesto':'',src:G+(i<r.arrived?'cenital-servicio.webp':'cenital-silla.webp'),alt:''}))),
      abierta()?h('div',{class:'ev-mandos'},r.arrived||n>1?h('div',{class:'ev-paso',role:'group'},h('button',F('-',{type:'button',class:'cb-paso','aria-label':t('Uno menos, de {q}',{q:r.name}),'aria-disabled':String(!r.arrived),onclick:()=>r.arrived&&marca(r,r.arrived-1)}),'−'),h('output',{},t('{n} de {m}',{n:r.arrived,m:Math.max(n,r.arrived)})),h('button',F('+',{type:'button',class:'cb-paso','aria-label':t('Uno más, de {q}',{q:r.name}),'aria-disabled':String(r.arrived>=MOST),onclick:()=>r.arrived<MOST&&marca(r,r.arrived+1)}),'+')):null,
        lleno?h('button',F('x',{type:'button',class:'cb-sec','aria-label':t('Deshacer')+': '+r.name,onclick:()=>marca(r,0)}),t('Deshacer')):h('button',F('x',{type:'button',class:'cb-main','aria-label':t(n>1?'Han llegado los {n}':'Ha llegado',{n})+': '+r.name,onclick:()=>marca(r,n)}),t(n>1?'Han llegado los {n}':'Ha llegado',{n}))):null);
  }
  const estado=()=>aviso?t(aviso):!red?cola.length?t(cola.length===1?'Sin cobertura. Sigue marcando: 1 por enviar.':'Sin cobertura. Sigue marcando: {n} por enviar.',{n:cola.length}):t('Sin cobertura. Esta lista es la última que llegó.'):cola.length?t('Guardando…'):t('Todo guardado.');
  /* se cambia solo la ficha que cambia: la lista no salta bajo el dedo y el foco se queda donde estaba */
  function pinta(){
    const L=lista(),a=arrivals(L),b=llano(busca.trim()),ve=L.filter(r=>(!b||llano(r.name).includes(b))&&(filtro==='todos'||(filtro==='faltan'?r.coming&&r.arrived<1+r.extra:r.arrived>0))),ul=main.querySelector('.ev-lista');if(!ul)return;
    main.querySelector('.ev-cuenta b').textContent=a.arrived;main.querySelector('.ev-cuenta span').textContent=t('han llegado, de {n}',{n:a.expected});main.querySelector('.ev-barra i').style.width=Math.min(100,a.expected?a.arrived/a.expected*100:0)+'%';
    const e=main.querySelector('.ev-estado');e.textContent=estado();e.dataset.red=red?cola.length?'va':'si':'no';main.querySelector('.ev-antes').hidden=abierta();
    for(const x of main.querySelectorAll('[data-filtro]'))x.setAttribute('aria-pressed',String(x.dataset.filtro===filtro));
    const foco=document.activeElement?.dataset?.f,vivos=new Set();for(const r of ve){vivos.add(r.id);const s=JSON.stringify([r.name,r.coming,r.extra,r.arrived,r.door,r.alert,board.day,I.lang()]),o=nodos.get(r.id);if(o?.s===s)continue;const f=ficha(r);if(o){if(o.s.split(',')[3]!==s.split(',')[3])f.classList.add('cambia');o.n.replaceWith(f)}nodos.set(r.id,{s,n:f})}
    for(const k of [...nodos.keys()])if(!vivos.has(k))nodos.delete(k);const seq=ve.map(r=>r.id).join();if(seq!==orden||!ul.children.length){orden=seq;ul.replaceChildren(...ve.map(r=>nodos.get(r.id).n))}
    if(foco&&document.activeElement?.dataset?.f!==foco)main.querySelector(`[data-f="${foco}"]`)?.focus({preventScroll:true});
    const v=main.querySelector('.ev-nadie');v.hidden=ve.length>0;if(!ve.length)v.replaceChildren(h('p',{},t(b?'Nadie se llama así en la lista.':'Aquí no queda nadie.')),...(b&&abierta()?[h('button',{type:'button',class:'cb-main','data-apunta-ya':'',onclick:()=>abreAlta(busca.trim())},t('Apuntar a «{q}»',{q:busca.trim()}))]:[]));
  }
  function abreAlta(nombre=''){
    alta={name:nombre.slice(0,60),n:1};const dlg=h('dialog',{class:'ev-alta','aria-labelledby':'ev-alta-t'}),va=h('p',{class:'cb-say',role:'status'}),num=h('output',{},'1'),paso=k=>{alta.n=Math.max(1,Math.min(MOST,alta.n+k));num.textContent=alta.n};
    dlg.append(h('form',{method:'dialog',novalidate:true,onsubmit:e=>{e.preventDefault();const name=alta.name.replace(/\s+/g,' ').trim();if(!name){va.textContent=t('Escribe su nombre.');return dlg.querySelector('input').focus()}const n=alta.n;dlg.close();busca='';const s=main.querySelector('[name=busca]');s.value='';filtro='todos';const u=nueva();marca({id:u,name,coming:false,extra:0,door:true},n,name);$('ev-voz').textContent=t('Apuntado: {q}.',{q:name});main.querySelector(`[data-id="${u}"]`)?.scrollIntoView({block:'center'})}},
      h('h2',{id:'ev-alta-t'},t('Ha venido alguien que no está')),h('label',{},t('Su nombre'),h('input',{type:'text',name:'nombre',maxlength:'60',autocomplete:'off',value:alta.name,oninput:e=>{alta.name=e.target.value}})),h('div',{class:'ev-paso',role:'group','aria-label':t('Cuántos son')},h('span',{},t('Cuántos son')),h('button',{type:'button',class:'cb-paso','aria-label':'−1',onclick:()=>paso(-1)},'−'),num,h('button',{type:'button',class:'cb-paso','aria-label':'+1',onclick:()=>paso(1)},'+')),va,
      h('div',{class:'cb-fila'},h('button',{type:'submit',class:'cb-main','data-apunta':''},t('Apuntar')),h('button',{type:'button',class:'cb-sec',onclick:()=>dlg.close()},t('Cancelar')))));
    dlg.addEventListener('close',()=>{dlg.remove();main.querySelector('[data-alta]')?.focus({preventScroll:true})});main.append(dlg);dlg.showModal();dlg.querySelector('input').focus();
  }
  function draw(){
    const v=c();document.title=t('La puerta')+' · '+v.title;viste(main,v,'ev-puerta');nodos.clear();orden='';
    main.replaceChildren(h('div',{class:'cb-bar'},h('span',{},demo?t('Ensayo · datos ficticios'):v.house),I.picker()),
      h('header',{class:'ev-cab'},h('div',{class:'ev-cab-t'},h('p',{},cuando(board,v)),h('h1',{},v.title)),h('span',{class:'inv-sello','aria-hidden':'true'},initials(v))),
      h('div',{class:'ev-fijo'},h('p',{class:'ev-cuenta'},h('b',{},'0'),h('span',{})),h('div',{class:'ev-barra','aria-hidden':'true'},h('i',{})),h('p',{class:'ev-estado'}),
        h('input',{type:'search',name:'busca',value:busca,autocomplete:'off',placeholder:t('Busca un nombre'),'aria-label':t('Busca un nombre'),oninput:e=>{busca=e.target.value;pinta()}}),
        h('div',{class:'ev-filtros',role:'group'},[['todos','Todos'],['faltan','Faltan'],['han','Han llegado']].map(([k,x])=>h('button',{type:'button','data-filtro':k,onclick:()=>{filtro=k;pinta()}},t(x))))),
      h('p',{class:'ev-antes'},t('La lista se abre el día del evento. Hoy puedes mirar quién viene.')),h('ul',{class:'ev-lista'}),h('div',{class:'ev-nadie',hidden:true}),
      h('div',{class:'ev-pie'},abierta()?h('button',{type:'button',class:'cb-sec','data-alta':'',onclick:()=>abreAlta()},t('Ha venido alguien que no está')):null,board.replies.some(r=>r.tables?.some(Boolean))?h('button',{type:'button',class:'cb-sec','data-kiosco':'',onclick:buscaMesa},t('Que cada uno busque su mesa')):null,h('p',{class:'cb-nota'},t('Esta lista se borra de este móvil cuando acaba el evento.')),demo?h('p',{class:'cb-nota'},t('Aviso: es un ensayo. Esta gente es inventada.')):null),h('p',{id:'ev-voz',class:'cb-vh',role:'status'}));
    pinta();
  }
  /* un móvil o una tableta en la entrada: cada invitado escribe su nombre y ve su mesa. Con tres letras y como mucho cuatro nombres, para que nadie lea la lista entera.
     Solo nombre y mesa: ni alergias, ni quién ha llegado. Se busca por quien contestó: los acompañantes no llegan a la puerta. Funciona sin cobertura, con la última lista */
  function buscaMesa(){
    const v=c(),sale=h('ul',{class:'ev-kl'}),dice=h('p',{class:'ev-kd',role:'status'}),campo=h('input',{type:'search',name:'mesa',autocomplete:'off',autocapitalize:'words',spellcheck:'false',maxlength:'60',placeholder:t('Escribe tu nombre'),'aria-label':t('Escribe tu nombre'),oninput:()=>ve()});let olvido;
    const gente=()=>board.replies.filter(r=>r.coming&&r.tables?.some(Boolean)).map(r=>({name:r.name,mesas:[...new Set(r.tables.filter(Boolean))],con:r.extra?t(r.extra===1?'y 1 más':'y {n} más',{n:r.extra}):''}));
    function ve(){clearTimeout(olvido);const b=llano(campo.value).split(/\s+/).filter(Boolean),largo=b.join('').length;sale.replaceChildren();if(largo<3){dice.textContent=largo?t('Escribe al menos tres letras.'):'';return}
      olvido=setTimeout(()=>{campo.value='';ve()},30000);const l=gente().filter(x=>{const w=llano(x.name).split(/\s+/);return b.every(k=>w.some(y=>y.startsWith(k)))});
      if(!l.length){dice.textContent=t('No te encontramos. Prueba con el nombre de quien contestó la invitación, o pregunta en la entrada.');return}if(l.length>4){dice.textContent=t('Hay varios. Escribe también tu apellido.');return}
      dice.textContent=l.length>1?t('¿Cuál eres?'):'';sale.append(...l.map(x=>h('li',{},h('span',{},x.name,x.con?h('small',{},' '+x.con):null),h('strong',{},x.mesas.join(' · ')),x.mesas.map(m=>{const s=caminoDe(v,m);return s?h('p',{},s):null}))))}
    const dlg=h('dialog',{class:'ev-kiosco','aria-labelledby':'ev-k'},h('div',{class:'ev-kb'},I.picker(),h('button',{type:'button',class:'cb-sec','data-k-sale':'',onclick:()=>{if(confirm(t('¿Eres del local? Al salir se ve la lista de la puerta.')))dlg.close()}},t('Salir'))),h('div',{class:'ev-kc'},h('p',{},v.title),h('h2',{id:'ev-k'},t('Encuentra tu mesa')),campo,dice,sale));
    dlg.addEventListener('cancel',e=>{e.preventDefault();campo.value='';ve()});dlg.addEventListener('close',()=>{clearTimeout(olvido);dlg.remove();main.querySelector('[data-kiosco]')?.focus()});main.append(dlg);dlg.showModal();campo.focus();
  }
  I.onChange(()=>{const k=main.querySelector('.ev-kiosco');draw();if(k)buscaMesa()});draw();guarda();if(cola.length||d.vieja)sube();addEventListener('online',sube);cada(15000,sube);
}
