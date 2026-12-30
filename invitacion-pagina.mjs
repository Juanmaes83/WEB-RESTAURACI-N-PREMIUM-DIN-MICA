/* La invitación en un enlace (C33): el invitado dice si viene, con cuántos y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
   La llave de su respuesta se queda en este navegador. Quién más viene no se enseña. Ver docs/INVITACIONES.md */
import {awake,h} from './celebraciones-api.mjs';
import {MAX_EXTRA,PHOTOS,dayText,replyFrom} from './commerce/invitacion.mjs';
import {ALLERGEN_LABELS} from './commerce/allergens.mjs';
const I=window.RestaurantIdiomas,t=I.t,$=id=>document.getElementById(id),q=new URLSearchParams(location.search),UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
I.add({'Programa del día':'Schedule','Preguntas frecuentes':'Frequently asked questions','Confirmar asistencia':'RSVP','Ensayo · datos ficticios':'Rehearsal · made-up data','No disponible.':'Not available.','Tu invitación':'Your invitation','Imagen orientativa':'For illustration only','De parte de {h}':'{h} would love to see you','Cuándo':'When','{d}, a las {h}':'{d}, at {h}','Dónde':'Where','Qué se come':'What there is to eat',
  '¿Vienes?':'Are you coming?','Sí, voy':'Yes, I am','No puedo':'I can’t','Tu nombre':'Your name','¿Cuántos vienen contigo?':'How many are coming with you?','Voy solo o sola':'Just me','Alergias o algo que no coméis (si quieres)':'Allergies or food you don’t eat (optional)','Por ejemplo: Marta, frutos secos.':'For example: Marta, nuts.',
  'Acepto que el restaurante vea estas alergias para preparar la comida. Si son de otra persona, me ha dado permiso.':'I agree that the restaurant may see these allergies to prepare the food. If they are someone else’s, I have their permission.','Enviar mi respuesta':'Send my answer','Guardar el cambio':'Save the change','Enviando…':'Sending…',
  'Tu respuesta la ve el restaurante, que la comparte con quien organiza. Se borra 30 días después de la celebración.':'The restaurant sees your answer and shares it with the organiser. It is deleted 30 days after the celebration.','Puedes contestar hasta el {d}.':'You can answer until {d}.',
  'Di si vienes o no.':'Say whether you are coming.','Escribe tu nombre.':'Write your name.','Revisa cuántos sois.':'Check how many of you there are.','Marca la casilla para enviar las alergias, o deja ese hueco en blanco.':'Tick the box to send the allergies, or leave that field blank.',
  'Ya no quedan sitios para tantos. Habla con quien te ha invitado.':'There is no room left for that many. Talk to whoever invited you.','Ya no se puede contestar desde aquí. Habla con quien te ha invitado.':'You can no longer answer here. Talk to whoever invited you.','No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.':'It could not be sent. What you wrote is still here: try again.','No hay conexión. Prueba otra vez.':'No connection. Try again.','Probar otra vez':'Try again',
  '¡Te esperamos, {n}!':'See you there, {n}!','Gracias por avisar, {n}.':'Thanks for letting us know, {n}.','Vienes tú y {n} más.':'You and {n} more are coming.','Vienes solo o sola.':'Just you.','Alergias que has dicho: {a}':'Allergies you told us: {a}','Cambiar mi respuesta':'Change my answer','Borrar mi respuesta':'Delete my answer','¿Borrar tu respuesta? Podrás contestar otra vez mientras esté abierta.':'Delete your answer? You can answer again while it is open.','Respuesta borrada.':'Answer deleted.','No se ha podido borrar. Prueba otra vez.':'It could not be deleted. Try again.',
  'Esta invitación no existe o ya ha pasado.':'This invitation does not exist or is over.','Elige tu plato':'Choose your dish','Elige los platos de todos':'Choose everyone’s dishes','Tú':'You','Acompañante {n}':'Guest {n}','Aún no lo sé':'I don’t know yet','Contiene: {a}.':'Contains: {a}.','Alérgenos: pregunta al restaurante.':'Allergens: ask the restaurant.','Si tienes alergia, escríbela abajo: el restaurante lo confirma contigo.':'If you have an allergy, write it below: the restaurant will confirm it with you.','sin elegir todavía':'not chosen yet',
  'Gluten':'Gluten','Crustáceos':'Crustaceans','Huevos':'Eggs','Pescado':'Fish','Cacahuetes':'Peanuts','Soja':'Soya','Lácteos':'Milk','Frutos de cáscara':'Tree nuts','Apio':'Celery','Mostaza':'Mustard','Sésamo':'Sesame','Sulfitos':'Sulphites','Altramuces':'Lupin','Moluscos':'Molluscs',
  'Aviso: es un ensayo. Nadie recibe esta respuesta.':'Note: this is a rehearsal. Nobody receives this answer.'});
const gate=(k,again)=>{const g=$('gate');g.replaceChildren(t(k),...(again?[' ',h('button',{type:'button',class:'cb-sec',onclick:()=>location.reload()},t('Probar otra vez'))]:[]));g.hidden=false;$('cb').hidden=true;document.documentElement.dataset.celebraciones='asleep'};
(async()=>{
  const r=q.get('r')||'';if(!await awake(r)||(r&&!UUID.test(r)))return gate('No disponible.');
  const demo=r?null:await import('./invitacion-demo.mjs'),id=demo?demo.DEMO_ID:q.get('i')||'',post=demo?demo.demoApi(q):async(action,b)=>{const x=await fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,restaurantId:r,action})}),d=await x.json().catch(()=>null);if(!d||x.status>=500)throw new Error('servidor');return {...d,status:x.status}};
  const K='fs-invitacion:'+id;let key='',mem='';try{key=localStorage.getItem(K)||''}catch{}
  const mine=()=>{if(/^[A-Za-z0-9_-]{32}$/.test(key))return key;key=mem||=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g,'-').replace(/\//g,'_');try{localStorage.setItem(K,key)}catch{}return key},call=(a,b={})=>post(a,{...b,invitation:id});
  let d;try{d=await call('invitacionVer',key?{key}:{})}catch{return gate('No hay conexión. Prueba otra vez.',true)}
  if(!d.ok)return gate('Esta invitación no existe o ya ha pasado.');
  const v=d.invitation,C=v.choose||[],main=$('cb'),vacio=()=>({name:'',coming:null,extra:0,diet:'',consent:false,picks:[]}),copia=s=>({...s,consent:!!s.diet,picks:(s.picks||[]).map(p=>({...p}))});let saved=d.mine,F=saved?copia(saved):vacio(),edit=!saved,msg='',busy=false;
  $('gate').hidden=true;main.hidden=false;if(v.brand)main.style.setProperty('--marca',v.brand);
  const WHY={coming:'Di si vienes o no.',name:'Escribe tu nombre.',extra:'Revisa cuántos sois.',consent:'Marca la casilla para enviar las alergias, o deja ese hueco en blanco.'};
  const say=k=>{msg=k;const p=main.querySelector('.cb-say');if(p)p.textContent=k?t(k):''},foco=s=>main.querySelector(s)?.focus();
  async function send(e){
    e.preventDefault();if(busy)return;const c=replyFrom(F);if(!c.ok){say(WHY[c.field]);return foco({coming:'[name=coming]',name:'[name=name]',extra:'[name=extra]',consent:'[name=consent]'}[c.field])}
    busy=true;const go=main.querySelector('[data-enviar]');go.setAttribute('aria-disabled','true');go.textContent=t('Enviando…');say('');let x;try{x=await call('invitacionResponder',{...c.reply,key:mine()})}catch{x={}}busy=false;
    if(!x.ok){if(x.reason==='closed'){d.open=false}go.removeAttribute('aria-disabled');go.textContent=t(saved?'Guardar el cambio':'Enviar mi respuesta');return say(x.reason==='full'?'Ya no quedan sitios para tantos. Habla con quien te ha invitado.':x.reason==='closed'?'Ya no se puede contestar desde aquí. Habla con quien te ha invitado.':WHY[x.field]||'No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.')}
    saved=x.mine;F=copia(saved);edit=false;msg='';draw();foco('.inv-hecho');
  }
  async function forget(){if(!confirm(t('¿Borrar tu respuesta? Podrás contestar otra vez mientras esté abierta.')))return;try{const x=await call('invitacionBorrar',{key});if(!x.ok)throw 0}catch{return say('No se ha podido borrar. Prueba otra vez.')}
    try{localStorage.removeItem(K)}catch{}key=mem='';saved=null;F=vacio();edit=true;msg='Respuesta borrada.';draw();foco('[name=coming]')}
  /* los platos: cada persona elige el suyo. Quien aún no lo sabe puede decirlo luego. Una lista vacía de alérgenos no se cuenta como «sin alérgenos» */
  const quien=i=>t(i?'Acompañante {n}':'Tú',{n:i}),lleva=o=>o.allergens?.length?t('Contiene: {a}.',{a:o.allergens.map(a=>t(ALLERGEN_LABELS[a])).join(', ')}):t('Alérgenos: pregunta al restaurante.');
  const platos=()=>{const n=1+F.extra;return h('div',{class:'inv-platos'},h('h2',{},t(n>1?'Elige los platos de todos':'Elige tu plato')),h('p',{class:'cb-nota'},t('Si tienes alergia, escríbela abajo: el restaurante lo confirma contigo.')),
    Array.from({length:n},(_,i)=>{const yo=F.picks[i]??={},sets=C.map(s=>{const va=s.options.some(x=>x.id===yo[s.id])?yo[s.id]:'';return h('fieldset',{},h('legend',{},n>1?`${quien(i)} · ${s.label}`:s.label),h('div',{class:'inv-carta'},[...s.options,{id:'',label:t('Aún no lo sé')}].map(o=>h('label',{class:'inv-plato'},h('input',{type:'radio',class:'cb-vh',name:`p${i}-${s.id}`,value:o.id,checked:va===o.id,onchange:()=>{if(o.id)yo[s.id]=o.id;else delete yo[s.id]}}),h('span',{},h('b',{},o.label),o.id?h('small',{},lleva(o)):null)))))});
      return n>1?h('div',{class:'inv-persona'},sets):sets}))};
  const elegido=()=>C.length?h('ul',{class:'inv-elegido'},Array.from({length:1+saved.extra},(_,i)=>h('li',{},h('strong',{},quien(i)+': '),C.map(s=>s.options.find(o=>o.id===saved.picks?.[i]?.[s.id])?.label||`${s.label}, ${t('sin elegir todavía')}`).join(' · ')))):null;
  const form=()=>{
    const op=(val,label)=>h('label',{class:'inv-op'},h('input',{type:'radio',name:'coming',class:'cb-vh',value:val?'si':'no',checked:F.coming===val,onchange:()=>{F.coming=val;more.hidden=!val;say('')}}),h('span',{},t(label)));
    const hueco=h('div'),pinta=()=>{if(C.length)hueco.replaceChildren(platos())};pinta();
    const more=h('div',{class:'inv-si',hidden:F.coming!==true},h('label',{},t('¿Cuántos vienen contigo?'),h('select',{name:'extra',onchange:e=>{F.extra=+e.target.value;pinta()}},Array.from({length:MAX_EXTRA+1},(_,i)=>h('option',{value:String(i),selected:F.extra===i},i?`+${i}`:t('Voy solo o sola'))))),C.length?hueco:null,
      h('label',{},t('Alergias o algo que no coméis (si quieres)'),h('textarea',{name:'diet',rows:'2',maxlength:'300',placeholder:t('Por ejemplo: Marta, frutos secos.'),oninput:e=>{F.diet=e.target.value;ok.hidden=!F.diet.trim()}},F.diet)));
    const ok=h('label',{class:'inv-c',hidden:!F.diet.trim()},h('input',{type:'checkbox',name:'consent',checked:F.consent,onchange:e=>{F.consent=e.target.checked}}),h('span',{},t('Acepto que el restaurante vea estas alergias para preparar la comida. Si son de otra persona, me ha dado permiso.')));more.append(ok);
    return h('form',{class:'inv-f',novalidate:true,onsubmit:send},h('fieldset',{},h('legend',{},t('¿Vienes?')),h('div',{class:'inv-ops'},op(true,'Sí, voy'),op(false,'No puedo'))),h('label',{},t('Tu nombre'),h('input',{type:'text',name:'name',maxlength:'60',autocomplete:'name',value:F.name,oninput:e=>{F.name=e.target.value}})),more,
      h('p',{class:'cb-say',role:'status'},msg?t(msg):''),h('button',{type:'submit',class:'cb-main','data-enviar':''},t(saved?'Guardar el cambio':'Enviar mi respuesta')),h('p',{class:'cb-nota'},t('Tu respuesta la ve el restaurante, que la comparte con quien organiza. Se borra 30 días después de la celebración.')+' '+t('Puedes contestar hasta el {d}.',{d:dayText(d.closes,I.lang())})))};
  const hecho=()=>h('div',{class:'inv-hecho',tabIndex:-1,role:'group','aria-labelledby':'inv-ok'},h('h2',{id:'inv-ok'},t(saved.coming?'¡Te esperamos, {n}!':'Gracias por avisar, {n}.',{n:saved.name})),saved.coming?h('p',{},t(saved.extra?'Vienes tú y {n} más.':'Vienes solo o sola.',{n:saved.extra})):null,saved.diet?h('p',{},t('Alergias que has dicho: {a}',{a:saved.diet})):null,saved.coming?elegido():null,
    h('div',{class:'cb-fila'},d.open?h('button',{type:'button',class:'cb-sec','data-cambiar':'',onclick:()=>{edit=true;msg='';draw();foco('[name=coming]:checked')}},t('Cambiar mi respuesta')):null,h('button',{type:'button',class:'cb-sec','data-borrar':'',onclick:forget},t('Borrar mi respuesta'))),h('p',{class:'cb-say',role:'status'},msg?t(msg):''));
  function guide(label,value){
    if(!value)return null;
    return h('details',{class:'inv-guia'},h('summary',{},t(label)),h('p',{},value));
  }
  function draw(){
    const guided=v.programa||v.faq;
    const jump=()=>{
      const f=main.querySelector('.inv-f');
      (f.querySelector('input[name=coming]:checked')||f.querySelector('input[name=coming]')).focus({preventScroll:true});
      f.scrollIntoView({block:'start'});
    };
    document.title=v.title||t('Tu invitación');const when=dayText(d.event,I.lang()),dt=(a,b)=>b?h('div',{},h('dt',{},t(a)),h('dd',{},b)):null;
    main.replaceChildren(h('header',{class:'cb-bar'},h('span',{},demo?t('Ensayo · datos ficticios'):v.house),I.picker()),h('div',{class:'inv-dos'},h('div',{class:'inv-foto'},h('img',{src:'./'+(PHOTOS[v.look]||PHOTOS.comedor),alt:''}),h('small',{},t('Imagen orientativa'))),
      h('section',{class:'inv-papel'},v.hosts?h('p',{},t('De parte de {h}',{h:v.hosts})):null,h('h1',{},v.title),h('dl',{class:'inv-cita'},dt('Cuándo',v.time?t('{d}, a las {h}',{d:when,h:v.time}):when),dt('Dónde',v.place||v.house),guided?null:dt('Qué se come',v.menu)),
        guided&&d.open&&edit?h('button',{class:'cb-main inv-ir',type:'button',onclick:jump},t('Confirmar asistencia')):null,
        guide('Programa del día',v.programa),guide('Preguntas frecuentes',v.faq),
        guided&&v.menu?h('dl',{class:'inv-cita'},dt('Qué se come',v.menu)):null,v.note?h('p',{},v.note):null,
        saved&&!edit?hecho():d.open?form():h('p',{class:'cb-say',role:'status'},t('Ya no se puede contestar desde aquí. Habla con quien te ha invitado.')),demo?h('p',{class:'cb-nota'},t('Aviso: es un ensayo. Nadie recibe esta respuesta.')):null)));
    if(v.lacre&&d.open&&!saved)import('./invitacion-sobre.mjs').then(({sobre})=>{
      if(!saved&&!main.querySelector('.lac-sello'))sobre(main,v,K,I);
    }).catch(()=>{ /* la invitación sigue accesible sin la apertura */ });
  }
  I.onChange(draw);draw();document.documentElement.dataset.celebraciones='awake';
})();
