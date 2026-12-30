/* La invitación en un enlace (C33): el invitado dice si viene, con cuántos y, si quiere, sus alergias. Puede cambiarlo o borrarlo desde el mismo móvil.
   La llave de su respuesta se queda en este navegador. Quién más viene no se enseña. Ver docs/INVITACIONES.md */
import {awake,h} from './celebraciones-api.mjs';
import {programaInvitado,palabras} from './invitacion-programa.mjs';
import {FONTS,MAX_EXTRA,PHOTOS,contentFrom,dayText,initials,inkOn,isDay,replyFrom} from './commerce/invitacion.mjs';
import {ALLERGEN_LABELS} from './commerce/allergens.mjs';
const I=window.RestaurantIdiomas,t=I.t,$=id=>document.getElementById(id),q=new URLSearchParams(location.search),UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
I.add({'Nombre opcional':'Optional name','Alergias de esta persona':'Allergies for this person'});I.add(palabras);I.add({'Ensayo · datos ficticios':'Rehearsal · made-up data','No disponible.':'Not available.','Tu invitación':'Your invitation','Imagen orientativa':'For illustration only','De parte de {h}':'{h} would love to see you','Cuándo':'When','{d}, a las {h}':'{d}, at {h}','Dónde':'Where','Qué se come':'What there is to eat',
  '¿Vienes?':'Are you coming?','Sí, voy':'Yes, I am','No puedo':'I can’t','Tu nombre':'Your name','¿Cuántos vienen contigo?':'How many are coming with you?','Voy solo o sola':'Just me','Alergias o algo que no coméis (si quieres)':'Allergies or food you don’t eat (optional)','Por ejemplo: Marta, frutos secos.':'For example: Marta, nuts.',
  'Acepto que el restaurante vea estas alergias para preparar la comida. Si son de otra persona, me ha dado permiso.':'I agree that the restaurant may see these allergies to prepare the food. If they are someone else’s, I have their permission.','Enviar mi respuesta':'Send my answer','Guardar el cambio':'Save the change','Enviando…':'Sending…',
  'El restaurante ve tu respuesta. Quien organiza ve tu nombre, si vienes, con cuántos y los platos, pero no las alergias. Se borra 30 días después de la celebración.':'The restaurant sees your answer. The host sees your name, whether you are coming, with how many and the dishes, but not the allergies. It is deleted 30 days after the celebration.','Puedes contestar hasta el {d}.':'You can answer until {d}.',
  'Di si vienes o no.':'Say whether you are coming.','Escribe tu nombre.':'Write your name.','Revisa cuántos sois.':'Check how many of you there are.','Marca la casilla para enviar las alergias, o deja ese hueco en blanco.':'Tick the box to send the allergies, or leave that field blank.',
  'Ya no quedan sitios para tantos. Habla con quien te ha invitado.':'There is no room left for that many. Talk to whoever invited you.','Ya no se puede contestar desde aquí. Habla con quien te ha invitado.':'You can no longer answer here. Talk to whoever invited you.','No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.':'It could not be sent. What you wrote is still here: try again.','No hay conexión. Prueba otra vez.':'No connection. Try again.','Probar otra vez':'Try again',
  '¡Te esperamos, {n}!':'See you there, {n}!','Gracias por avisar, {n}.':'Thanks for letting us know, {n}.','Vienes tú y {n} más.':'You and {n} more are coming.','Vienes solo o sola.':'Just you.','Alergias que has dicho: {a}':'Allergies you told us: {a}','Cambiar mi respuesta':'Change my answer','Borrar mi respuesta':'Delete my answer','¿Borrar tu respuesta? Podrás contestar otra vez mientras esté abierta.':'Delete your answer? You can answer again while it is open.','Respuesta borrada.':'Answer deleted.','No se ha podido borrar. Prueba otra vez.':'It could not be deleted. Try again.',
  'Esta invitación no existe o ya ha pasado.':'This invitation does not exist or is over.','Elige tu plato':'Choose your dish','Elige los platos de todos':'Choose everyone’s dishes','Tú':'You','Acompañante {n}':'Guest {n}','Aún no lo sé':'I don’t know yet','Contiene: {a}.':'Contains: {a}.','Alérgenos: pregunta al restaurante.':'Allergens: ask the restaurant.','Si tienes alergia, escríbela abajo: el restaurante lo confirma contigo.':'If you have an allergy, write it below: the restaurant will confirm it with you.','sin elegir todavía':'not chosen yet',
  'Gluten':'Gluten','Crustáceos':'Crustaceans','Huevos':'Eggs','Pescado':'Fish','Cacahuetes':'Peanuts','Soja':'Soya','Lácteos':'Milk','Frutos de cáscara':'Tree nuts','Apio':'Celery','Mostaza':'Mustard','Sésamo':'Sesame','Sulfitos':'Sulphites','Altramuces':'Lupin','Moluscos':'Molluscs',
  'Aviso: es un ensayo. Nadie recibe esta respuesta.':'Note: this is a rehearsal. Nobody receives this answer.'});
I.add({'Abrir la invitación':'Open the invitation','Tienes una invitación':'You have an invitation','Vuestra mesa':'Your table','Tu sitio en la mesa':'Your place at the table','Toca una silla para elegir sus platos.':'Tap a chair to choose its dishes.','Añadir una silla':'Add a chair','Quitar una silla':'Remove a chair','Vienes tú':'Just you','Venís {n} personas':'{n} of you are coming','Falta 1 día':'1 day to go','Faltan {n} días':'{n} days to go','Es hoy':'It’s today','Guardar en mi calendario':'Save to my calendar','Seguir con {q}':'Go on to {q}','Todos los platos elegidos':'All dishes chosen','{q}: {p}':'{q}: {p}','nada elegido todavía':'nothing chosen yet','Muévete hacia abajo para contestar':'Scroll down to answer','Ver la carta en grande':'See the full-size menu','Volver a la invitación':'Back to the invitation','Elegir para mí':'Choose for me','Elegir para {q}':'Choose for {q}','Del menú':'On the menu','Elegido: {p}':'Chosen: {p}','¡Te esperamos!':'See you there!','Las fotos de los platos son orientativas.':'Dish photos are for guidance only.','Firmado a mano':'Signed by hand','Esto es la vista previa. Aquí contestará cada invitado.':'This is the preview. Each guest will answer here.'});
const gate=(k,again)=>{const g=$('gate');g.replaceChildren(t(k),...(again?[' ',h('button',{type:'button',class:'cb-sec',onclick:()=>location.reload()},t('Probar otra vez'))]:[]));g.hidden=false;$('cb').hidden=true;document.documentElement.dataset.celebraciones='asleep'};
(async()=>{
  const r=q.get('r')||'';if(!await awake(r)||(r&&!UUID.test(r)))return gate('No disponible.');
  if(q.has('taller')&&window.parent!==window)return taller();
  const demo=r?null:await import('./invitacion-demo.mjs'),id=demo?demo.DEMO_ID:q.get('i')||'',post=demo?demo.demoApi(q):async(action,b)=>{const x=await fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,restaurantId:r,action})}),d=await x.json().catch(()=>null);if(!d||x.status>=500)throw new Error('servidor');return {...d,status:x.status}};
  const personal=location.hash.startsWith('#unidad=')?location.hash.slice(8):null;
  if(personal!==null){
    history.replaceState(null,'',location.pathname+location.search);
    if(!r||!/^[A-Za-z0-9_-]{43}$/.test(personal))return gate('No disponible.');
  }
  const K='fs-invitacion:'+id;let key='',mem='';if(personal)key=personal;else try{key=localStorage.getItem(K)||''}catch{}
  const mine=()=>{if(personal)return personal;if(/^[A-Za-z0-9_-]{32}$/.test(key))return key;key=mem||=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g,'-').replace(/\//g,'_');try{localStorage.setItem(K,key)}catch{}return key},call=(a,b={})=>post(a,{...b,invitation:id});
  let d;try{d=await call('invitacionVer',key?{key}:{})}catch{return gate('No hay conexión. Prueba otra vez.',true)}
  if(!d.ok||(personal&&!d.unit))return gate('Esta invitación no existe o ya ha pasado.');
  pagina({d,id,demo,call,K:personal?'':K,mine,olvida:()=>{if(!personal)key=mem=''},suya:()=>key});
})();
function pagina({d,id='',demo=null,call,K='',mine,olvida,suya,vista=null}){
  let v=contentFrom(d.invitation),C=v.choose;const main=$('cb'),vacio=()=>({guests:[],name:d.unit||'',coming:vista?true:null,extra:0,diet:'',consent:false,picks:[]}),copia=s=>({...s,guests:(s.guests||[]).map(g=>({...g})),consent:!!s.diet||!!s.guests?.some(g=>g.diet),picks:(s.picks||[]).map(p=>({...p}))});let saved=d.mine,F=saved?copia(saved):vacio(),edit=!saved,msg='',busy=false;
  $('gate').hidden=true;main.hidden=false;
  const WHY={coming:'Di si vienes o no.',name:'Escribe tu nombre.',extra:'Revisa cuántos sois.',consent:'Marca la casilla para enviar las alergias, o deja ese hueco en blanco.'};
  const say=k=>{msg=k;const p=main.querySelector('.cb-say');if(p)p.textContent=k?t(k):''},foco=s=>main.querySelector(s)?.focus();
  async function send(e){
    e.preventDefault();if(busy)return;const c=replyFrom(F);if(!c.ok){say(WHY[c.field]);return foco({coming:'[name=coming]',name:'[name=name]',extra:'[name=extra]',consent:'[name=consent]'}[c.field])}
    busy=true;const go=main.querySelector('[data-enviar]');go.setAttribute('aria-disabled','true');go.textContent=t('Enviando…');say('');let x;try{x=await call('invitacionResponder',{...c.reply,key:mine()})}catch{x={}}busy=false;
    if(!x.ok){if(x.reason==='closed'){d.open=false}go.removeAttribute('aria-disabled');go.textContent=t(saved?'Guardar el cambio':'Enviar mi respuesta');return say(x.reason==='full'?'Ya no quedan sitios para tantos. Habla con quien te ha invitado.':x.reason==='closed'?'Ya no se puede contestar desde aquí. Habla con quien te ha invitado.':WHY[x.field]||'No se ha podido enviar. Lo que has escrito sigue aquí: prueba otra vez.')}
    saved=x.mine;F=copia(saved);edit=false;msg='';draw();foco('.inv-hecho');
  }
  async function forget(){if(!confirm(t('¿Borrar tu respuesta? Podrás contestar otra vez mientras esté abierta.')))return;try{const x=await call('invitacionBorrar',{key:suya()});if(!x.ok)throw 0}catch{return say('No se ha podido borrar. Prueba otra vez.')}
    try{if(K)localStorage.removeItem(K)}catch{}olvida();saved=null;F=vacio();edit=true;msg='Respuesta borrada.';draw();foco('[name=coming]')}
  /* la mesa: una silla por persona. Se toca una y se eligen sus platos, con foto. Una lista vacía de alérgenos no se cuenta como «sin alérgenos» */
  let sitio=0;const quien=i=>i?t('Acompañante {n}',{n:i}):F.name.trim()||t('Tú'),lleva=o=>o.allergens?.length?t('Contiene: {a}.',{a:o.allergens.map(a=>t(ALLERGEN_LABELS[a])).join(', ')}):t('Alérgenos: pregunta al restaurante.');
  const suyo=i=>C.map(s=>s.options.find(o=>o.id===F.picks[i]?.[s.id])).filter(Boolean),lleno=i=>suyo(i).length===C.length;
  const mesa=(n,elige)=>{const gira=i=>`--a:${360/n*i+180}deg`,L=Array.from({length:n},(_,i)=>i),cenital=(x,cls)=>h('img',{class:cls,src:'./assets/biblioteca/momentos-horas-grupos/cenital-'+x+'.webp',alt:''});
    return h('div',{class:'inv-mesa',style:`--n:${n}`},L.map(i=>h(elige?'button':'span',{...(elige?{type:'button','data-silla':String(i),'aria-pressed':String(i===sitio),'aria-label':t('{q}: {p}',{q:quien(i),p:suyo(i).map(o=>o.label).join(', ')||t('nada elegido todavía')}),onclick:()=>elige(i)}:{}),class:'inv-silla',style:gira(i)},cenital('silla','inv-asiento'))),
      h('span',{class:'inv-tela','aria-hidden':'true'},cenital('vela-encendida')),L.map(i=>{const f=suyo(i).find(o=>o.photo);return h('span',{class:'inv-cubierto'+(C.length&&lleno(i)?' lista':''),'aria-hidden':'true',style:gira(i),onclick:elige?()=>elige(i):null},h('span',{},f?h('img',{class:'con',src:'./'+f.photo,alt:''}):cenital('servicio')))}))};
  const elegido=()=>C.length?h('ul',{class:'inv-elegido'},Array.from({length:1+saved.extra},(_,i)=>h('li',{},h('strong',{},(i?t('Acompañante {n}',{n:i}):t('Tú'))+': '),C.map(s=>s.options.find(o=>o.id===saved.picks?.[i]?.[s.id])?.label||`${s.label}, ${t('sin elegir todavía')}`).join(' · ')))):null;
  const form=()=>{
    const op=(val,label,foto)=>h('label',{class:'inv-op'},h('input',{type:'radio',name:'coming',class:'cb-vh',value:val?'si':'no',checked:F.coming===val,onchange:()=>{F.coming=val;more.hidden=!val;say('')}}),h('span',{},h('img',{src:'./assets/biblioteca/momentos-horas-grupos/'+foto+'.webp',alt:''}),h('b',{},t(label))));
    const sensible=()=>!!F.diet.trim()||F.guests.slice(0,F.extra).some(g=>g.diet.trim());
    const persona=(_,i)=>{
      const g=F.guests[i]??={name:'',diet:''};
      return h('fieldset',{class:'inv-acom'},h('legend',{},t('Acompañante {n}',{n:i+1})),
        h('label',{},t('Nombre opcional'),h('input',{name:'guest'+i,value:g.name,maxLength:60,oninput:e=>g.name=e.target.value})),
        h('label',{},t('Alergias de esta persona'),h('input',{name:'diet'+i,value:g.diet,maxLength:150,oninput:e=>{g.diet=e.target.value;ok.hidden=!sensible()}})));
    };
    const hueco=h('div',{class:'inv-sitios'}),gente=()=>1+F.extra;
    const pinta=foco=>{const n=gente();sitio=Math.min(sitio,n-1);const sig=C.length?Array.from({length:n},(_,k)=>(sitio+1+k)%n).find(k=>!lleno(k)):undefined;
      const ir=i=>{sitio=i;pinta('[data-silla="'+i+'"]')},sillas=d=>{F.extra=Math.max(0,Math.min(MAX_EXTRA,F.extra+d));if(d>0)sitio=F.extra;else{F.guests.length=F.extra;F.picks.length=Math.min(F.picks.length,F.extra+1)}ok.hidden=!sensible();pinta(d>0?'[data-mas]':'[data-menos]')};
      hueco.replaceChildren(h('h2',{},t(n>1?'Vuestra mesa':'Tu sitio en la mesa')),mesa(n,C.length?ir:null),
        h('div',{class:'inv-cuantos',role:'group','aria-label':t('¿Cuántos vienen contigo?')},h('button',{type:'button',class:'cb-paso','data-menos':'','aria-label':t('Quitar una silla'),'aria-disabled':String(!F.extra),onclick:()=>F.extra&&sillas(-1)},'−'),h('output',{'data-gente':String(n)},t(n>1?'Venís {n} personas':'Vienes tú',{n})),h('button',{type:'button',class:'cb-paso','data-mas':'','aria-label':t('Añadir una silla'),'aria-disabled':String(F.extra>=MAX_EXTRA),onclick:()=>F.extra<MAX_EXTRA&&sillas(1)},'+')),
        ...Array.from({length:F.extra},persona),
        ...(C.length?[h('div',{class:'inv-platos'},n>1?h('p',{class:'cb-nota'},t('Toca una silla para elegir sus platos.')):null,C.some(s=>s.options.some(o=>o.photo))?h('p',{class:'cb-nota'},t('Las fotos de los platos son orientativas.')):null,h('div',{class:'inv-de-quien'},h('p',{class:'inv-turno'},quien(sitio)),v.carta!=='no'?h('button',{type:'button',class:'cb-sec','data-carta':'',onclick:()=>cartaViva(()=>pinta('[data-carta]'))},t('Ver la carta en grande')):null),C.map(s=>{const yo=F.picks[sitio]??={},va=s.options.some(x=>x.id===yo[s.id])?yo[s.id]:'';
          return h('fieldset',{},h('legend',{},s.label),h('div',{class:'inv-carta'},[...s.options,{id:'',label:t('Aún no lo sé')}].map(o=>h('label',{class:'inv-plato'+(o.id?o.photo?' con':' tapado':' luego')},h('input',{type:'radio',class:'cb-vh',name:`p${sitio}-${s.id}`,value:o.id,checked:va===o.id,onchange:()=>{if(o.id)yo[s.id]=o.id;else delete yo[s.id];pinta(`[name="p${sitio}-${s.id}"]:checked`)}}),o.id?h('img',{src:'./'+(o.photo||'assets/biblioteca/momentos-volver/campana-plata.webp'),alt:'',loading:'lazy'}):null,h('span',{},h('b',{},o.label),o.id?h('small',{},lleva(o)):null)))))}),
          n>1&&lleno(sitio)?sig===undefined?h('p',{class:'inv-todo'},t('Todos los platos elegidos')):h('button',{type:'button',class:'cb-sec','data-seguir':'',onclick:()=>ir(sig)},t('Seguir con {q}',{q:quien(sig)})):null,h('p',{class:'cb-nota'},t('Si tienes alergia, escríbela abajo: el restaurante lo confirma contigo.')))]:[]));
      if(foco)hueco.querySelector(foco)?.focus({preventScroll:true})};pinta();
    const more=h('div',{class:'inv-si',hidden:F.coming!==true},hueco,
      h('label',{},t('Alergias o algo que no coméis (si quieres)'),h('textarea',{name:'diet',rows:'2',maxlength:'300',placeholder:t('Por ejemplo: Marta, frutos secos.'),oninput:e=>{F.diet=e.target.value;ok.hidden=!sensible()}},F.diet)));
    const ok=h('label',{class:'inv-c',hidden:!sensible()},h('input',{type:'checkbox',name:'consent',checked:F.consent,onchange:e=>{F.consent=e.target.checked}}),h('span',{},t('Acepto que el restaurante vea estas alergias para preparar la comida. Si son de otra persona, me ha dado permiso.')));more.append(ok);
    return h('form',{class:'inv-f',novalidate:true,onsubmit:vista?e=>{e.preventDefault();say('Esto es la vista previa. Aquí contestará cada invitado.')}:send},h('fieldset',{},h('legend',{},t('¿Vienes?')),h('div',{class:'inv-ops'},op(true,'Sí, voy','cenital-servicio'),op(false,'No puedo','cenital-silla'))),h('label',{},t('Tu nombre'),h('input',{type:'text',name:'name',maxlength:'60',autocomplete:'name',value:F.name,oninput:e=>{F.name=e.target.value;const q=hueco.querySelector('.inv-turno');if(q&&!sitio)q.textContent=quien(0)}})),more,
      h('p',{class:'cb-say',role:'status'},msg?t(msg):''),h('button',{type:'submit',class:'cb-main','data-enviar':''},t(saved?'Guardar el cambio':'Enviar mi respuesta')),h('p',{class:'cb-nota'},t('El restaurante ve tu respuesta. Quien organiza ve tu nombre, si vienes, con cuántos y los platos, pero no las alergias. Se borra 30 días después de la celebración.')+(isDay(d.closes)?' '+t('Puedes contestar hasta el {d}.',{d:dayText(d.closes,I.lang())}):'')))};
  const hecho=()=>h('div',{class:'inv-hecho',tabIndex:-1,role:'group','aria-labelledby':'inv-ok'},h('span',{class:'inv-sello','aria-hidden':'true'},initials(v)),h('h2',{id:'inv-ok'},t(saved.coming?'¡Te esperamos, {n}!':'Gracias por avisar, {n}.',{n:saved.name})),saved.coming?mesa(1+saved.extra):null,saved.coming?h('p',{},t(saved.extra?'Vienes tú y {n} más.':'Vienes solo o sola.',{n:saved.extra})):null,(saved.guests||[]).map((g,i)=>h('p',{},g.name||t('Acompañante {n}',{n:i+1}),g.diet?' · '+g.diet:'')),saved.diet?h('p',{},t('Alergias que has dicho: {a}',{a:saved.diet})):null,saved.coming?elegido():null,
    h('div',{class:'cb-fila'},saved.coming?h('a',{class:'cb-main','data-agenda':'',href:agenda(),download:'invitacion.ics'},t('Guardar en mi calendario')):null,d.open?h('button',{type:'button',class:'cb-sec','data-cambiar':'',onclick:()=>{edit=true;msg='';draw();foco('[name=coming]:checked')}},t('Cambiar mi respuesta')):null,h('button',{type:'button',class:'cb-sec','data-borrar':'',onclick:forget},t('Borrar mi respuesta'))),h('p',{class:'cb-say',role:'status'},msg?t(msg):''));
  /* la carta de la fiesta, con el motor de Carta Viva: cada nombre se transforma en su plato y se elige ahí mismo */
  const para=()=>sitio||F.name.trim()?t('Elegir para {q}',{q:quien(sitio)}):t('Elegir para mí');
  async function cartaViva(luego){
    const caja=h('div'),dice=h('p',{role:'status'}),cierra=()=>{inst?.destroy();dlg.close();dlg.remove();luego()},dlg=h('dialog',{class:'inv-viva','aria-label':t('Ver la carta en grande')},h('div',{class:'inv-viva-b'},h('button',{type:'button',class:'cb-sec','data-vuelve':'',onclick:()=>cierra()},t('Volver a la invitación')),dice),caja);let inst=null;dice.textContent=para();
    dlg.addEventListener('cancel',e=>{if(e.target===dlg){e.preventDefault();cierra()}});document.body.append(dlg);dlg.showModal();
    const platos=C.flatMap(s=>s.options.map(o=>({id:s.id+'~'+o.id,name:o.label,category:s.label,price:t('Del menú'),image:o.photo||'',allergens:o.allergens?.length?o.allergens.map(a=>t(ALLERGEN_LABELS[a])).join(', '):''})));
    try{await guion('carta-pop.js','CartaPop');const P=window.CartaPop;await P.styles(v.carta);if(!dlg.open)return;
      inst=P.mount(caja,{brand:{name:v.title},dishes:platos},{enabled:true,skin:v.carta,accent:v.color||v.brand||undefined},{lang:I.lang(),actions:()=>[{id:'elige',label:para(),run:x=>{const [s,o]=x.id.split('~');(F.picks[sitio]??={})[s]=o;inst.close().then(()=>{if(lleno(sitio))cierra();else dice.textContent=t('Elegido: {p}',{p:x.name})})}}]})}catch{cierra()}
  }
  /* la cita del calendario se escribe aquí mismo: hora local, sin huso, para que diga la hora del restaurante */
  const agenda=()=>{const limpia=x=>String(x||'').replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n'),dia=d.event.replace(/-/g,''),sig=new Date(Date.parse(d.event+'T12:00:00Z')+864e5).toISOString().slice(0,10).replace(/-/g,'');
    const fin=v.time?String((+v.time.slice(0,2)+3)%24).padStart(2,'0')+v.time.slice(3)+'00':'';return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Food Studio//Invitacion//ES','BEGIN:VEVENT','UID:'+(id||'vista')+'@invitacion','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),...(v.time?[`DTSTART:${dia}T${v.time.replace(':','')}00`,`DTEND:${+v.time.slice(0,2)>=21?sig:dia}T${fin}`]:['DTSTART;VALUE=DATE:'+dia,'DTEND;VALUE=DATE:'+sig]),'SUMMARY:'+limpia(v.title),'LOCATION:'+limpia(v.place||v.house),'END:VEVENT','END:VCALENDAR'].join('\r\n'))};
  const faltan=()=>{const n=Math.round((Date.parse(d.event+'T12:00:00Z')-Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})+'T12:00:00Z'))/864e5);return n<0?'':n?t(n===1?'Falta 1 día':'Faltan {n} días',{n}):t('Es hoy')};
  /* la portada: el mismo contenido, vestido de cinco maneras. En el taller, cada texto se escribe encima */
  const toca=(campo,tag,txt,x={})=>txt||vista?h(tag,{...x,'data-campo':campo,...(vista?{contenteditable:'plaintext-only',spellcheck:'false','data-vacio':vista.vacios[campo]||'',role:'textbox','aria-label':vista.vacios[campo]||campo,oninput:e=>vista.escribe(campo,e.target.textContent),onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}}}:{})},txt||''):null;
  /* escrito a mano: cada palabra se descubre de izquierda a derecha, una detrás de otra, al llegar a ella */
  const amano=(campo,txt,cls)=>{if(vista||!txt||!v.mano)return toca(campo,'p',txt,{class:cls+(v.mano?' mano':'')});let s=0;const p=h('p',{class:cls+' mano escribe'},txt.split(' ').flatMap((w,i)=>{const d=.09+w.length*.038,n=h('span',{style:`--s:${s.toFixed(2)}s;--d:${d.toFixed(2)}s`},w);s+=d;return i?[' ',n]:[n]}));mira(p);return p};
  const mira=n=>{if(vista||calma){n.classList.add('ya');return}const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)&&!document.querySelector('.inv-abrir')){n.classList.add('ya');o.disconnect();pend.delete(n)}},{threshold:.2});o.observe(n);pend.set(n,o)},calma=matchMedia('(prefers-reduced-motion:reduce)').matches,pend=new Map();
  const reanuda=()=>{for(const [n,o] of pend){o.unobserve(n);o.observe(n)}};
  /* la firma del dueño, trazo a trazo como la hizo */
  const firma=()=>{if(!v.firma)return null;const N='http://www.w3.org/2000/svg',g=document.createElementNS(N,'svg'),l=v.firma.split('|').map(k=>k.split(' ').map(p=>p.split(',').map(Number))),x=l.flat().map(p=>p[0]),y=l.flat().map(p=>p[1]),a=Math.min(...x)-12,b=Math.min(...y)-12;let s=0;
    g.setAttribute('viewBox',`${a} ${b} ${Math.max(...x)+12-a} ${Math.max(...y)+12-b}`);g.setAttribute('class','inv-firma');g.setAttribute('role','img');g.setAttribute('aria-label',t('Firmado a mano'));for(const k of l){const p=document.createElementNS(N,'path'),d=Math.min(1.1,.16+k.length*.03);p.setAttribute('d','M'+k.map(q=>q.join(' ')).join('L')+(k.length<2?'h.1':''));p.setAttribute('pathLength','1');p.setAttribute('style',`--s:${s.toFixed(2)}s;--d:${d.toFixed(2)}s`);s+=d;g.append(p)}mira(g);return g};
  const abre=k=>vista?{'data-abre':k,onclick:()=>vista.abre(k)}:{};
  function portada(){
    const fecha=isDay(d.event)?new Date(d.event+'T12:00:00Z'):null,f=o=>fecha.toLocaleDateString(I.lang()==='en'?'en-GB':'es-ES',{...o,timeZone:'UTC'});
    return h('header',{class:'inv-portada'},h('div',{class:'inv-foto',...abre('foto')},h('img',{src:'./'+(v.photo||PHOTOS[v.look]||PHOTOS.comedor),alt:''}),h('small',{},t('Imagen orientativa'))),v.style==='jardin'?h('img',{class:'inv-rama',src:'./assets/biblioteca/momentos-horas-grupos/cenital-centro.webp',alt:''}):null,
      v.style==='mantel'?[h('img',{class:'inv-cub',src:'./assets/biblioteca/momentos-horas-grupos/cenital-cubiertos.webp',alt:''}),h('img',{class:'inv-vela',src:'./assets/biblioteca/momentos-horas-grupos/cenital-vela-encendida.webp',alt:''})]:null,
      h('div',{class:'inv-tarjeta'},toca('hosts','p',v.hosts&&!vista?t('De parte de {h}',{h:v.hosts}):v.hosts,{class:'inv-de'}),toca('title','h1',v.title),fecha?h('p',{class:'inv-dia',...abre('datos')},h('span',{},f({weekday:'long'})),h('b',{},f({day:'numeric'})),h('span',{},f({month:'long'})+(v.time?' · '+v.time:''))):vista?h('p',{class:'inv-dia',...abre('datos')},h('span',{},vista.vacios.event)):null,toca('place','p',v.place||(vista?'':v.house),{class:'inv-donde'}),
        (v.actos.length||v.programa||v.faq)&&d.open&&edit?h('button',{class:'inv-confirmar',type:'button',onclick:()=>{
          const form=main.querySelector('.inv-f');
          (form.querySelector('[name=coming]:checked')||form.querySelector('[name=coming]')).focus({preventScroll:true});
          form.scrollIntoView({block:'start'});
        }},t('Confirmar asistencia')):null));
  }
  let reloj;
  function draw(){
    clearInterval(reloj);
    const programa=programaInvitado(v,d,t);
    if(programa.pintar)reloj=setInterval(programa.pintar,1000);
    document.title=v.title||t('Tu invitación');const when=dayText(d.event,I.lang()),dt=(a,b)=>b?h('div',{},h('dt',{},t(a)),h('dd',{},b)):null,c=v.color||v.brand||'#5b2230';
    main.className='inv e-'+v.style;main.style.setProperty('--marca',c);main.style.setProperty('--sobre-marca',inkOn(c));main.style.setProperty('--letra',`"${FONTS[v.font]}"`);
    main.replaceChildren(h('div',{class:'cb-bar'},h('span',{},demo?t('Ensayo · datos ficticios'):v.house),I.picker()),h('div',{class:'inv-dos'},portada(),
      h('section',{class:'inv-papel'},amano('note',v.note,'inv-nota'),firma(),h('dl',{class:'inv-cita'},dt('Cuándo',when&&v.time?t('{d}, a las {h}',{d:when,h:v.time}):when),dt('Dónde',v.place||v.house),v.menu||vista?h('div',{},h('dt',{},t('Qué se come')),toca('menu','dd',v.menu)):null),isDay(d.event)&&faltan()?h('p',{class:'inv-faltan'},faltan()):null,
        programa.nodos,
        saved&&!edit?hecho():d.open?form():h('p',{class:'cb-say',role:'status'},t('Ya no se puede contestar desde aquí. Habla con quien te ha invitado.')),demo?h('p',{class:'cb-nota'},t('Aviso: es un ensayo. Nadie recibe esta respuesta.')):null)));
  }
  if(vista){vista.pon=x=>{const y=scrollY;v=contentFrom(x.content);C=v.choose;d={...d,event:x.event,closes:x.closes};draw();scrollTo(0,y)};vista.sobre=()=>abrir(v,d.event,()=>{})}
  else if(!saved)abrir(v,d.event,()=>{reanuda();const y=main.querySelector('h1');if(y){y.tabIndex=-1;y.focus({preventScroll:true})}});
  I.onChange(draw);draw();document.documentElement.dataset.celebraciones='awake';
}
/* un motor de la casa, solo cuando hace falta */
const guion=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok();const s=document.createElement('script');s.src='./'+src;s.onload=ok;s.onerror=no;document.head.append(s)});
/* la apertura. «caja» es el envase de «La caja que se abre» (caja.mjs), impreso con el nombre de la fiesta; las otras tres se dibujan aquí.
   Un toque la abre. Si la caja no llega, se entra directamente; quien pide menos movimiento entra sin animación */
function abrir(v,dia,luego){
  document.querySelector('.inv-abrir')?.remove();if(v.open==='no')return luego();const c=v.color||v.brand||'#5b2230',calma=matchMedia('(prefers-reduced-motion:reduce)').matches,H=tag=>(cls,...k)=>h(tag,{class:cls},...k),i=H('i'),s=H('span'),foto=(x,cls)=>h('img',{class:cls,src:'./assets/biblioteca/'+x+'.webp',alt:''});let caja=null,hecho=false;
  const fin=()=>{if(hecho)return;hecho=true;capa.classList.add('fuera');setTimeout(()=>{caja?.destroy();capa.remove();$('cb').inert=false;luego()},calma?0:420)};
  const DIBUJO={caja:()=>s('inv-caja'),carta:()=>s('inv-pliego',s('hoja medio',s('inv-carton mano escribe',h('span',{style:'--s:1.3s;--d:1s'},v.title))),i('hoja alto'),i('hoja bajo'),s('inv-sello',initials(v))),sobre:()=>s('inv-sobre',i('fondo'),s('inv-carton',v.title),i('cuerpo'),i('solapa'),s('inv-sello',initials(v))),campana:()=>s('inv-pase',s('inv-carton',v.title),foto('momentos-volver/campana-plata'))};
  const escena=DIBUJO[v.open]();escena.setAttribute('aria-hidden','true');
  const capa=h('div',{class:'inv-abrir a-'+v.open,style:`--marca:${c};--sobre-marca:${inkOn(c)};--letra:"${FONTS[v.font]}"`},h('button',{type:'button','data-abrir':'',onclick:()=>{if(capa.dataset.abierta)return;capa.dataset.abierta='1';capa.querySelector('.escribe')?.classList.add('ya');if(calma)return fin();
      if(!caja)return setTimeout(fin,{campana:1300,sobre:1900,carta:3000}[v.open]||0);caja.set({ref:'',mode:'pickup',status:'ready',lines:[]});const t0=performance.now(),mira=()=>{const e=caja.state();if(performance.now()-t0>7000||e.at>=e.to)return setTimeout(fin,1100);setTimeout(mira,120)};mira()}},
    escena,s('inv-llama',v.hosts?t('De parte de {h}',{h:v.hosts}):t('Tienes una invitación')),h('b',{},t('Abrir la invitación'))));
  document.body.append(capa);$('cb').inert=true;if(window.parent===window)capa.querySelector('button').focus({preventScroll:true});
  if(v.open==='caja')import('./caja.mjs').then(async m=>{if(hecho)return;const dice={'¡Listo!':t('¡Te esperamos!'),'Que aproveche':dayText(dia,I.lang())};
    caja=m.create({brand:{name:v.title,accent:c},pack:{type:v.kind==='cumple'?'pasteleria':'restaurante',color:c,name:v.title.slice(0,40),qr:'no'},I:{...I,t:(k,x)=>dice[k]??(k==='Tu pedido'?v.title:k)}});escena.append(caja.node);caja.set({ref:'',mode:'pickup',status:'preparing',lines:[]})}).catch(()=>{});
}
/* dentro del taller del Studio: mismo sitio, sin red ni respuestas. Solo escucha a la ventana que la contiene */
function taller(){
  /* la clave la da el Studio en su primer mensaje: en Safari, «source» sale mal cuando el mensaje nace de una pulsación */
  let clave='';const manda=m=>parent.postMessage({invitacion:1,clave,...m},location.origin),vista={vacios:{},escribe:(campo,valor)=>manda({campo,valor}),abre:k=>manda({abre:k})};let lista=false;
  addEventListener('message',e=>{if(e.origin!==location.origin||!e.data?.invitacion||e.source!==parent&&(!clave||e.data.clave!==clave))return;const m=e.data;clave=m.clave||clave;if(m.lang)document.documentElement.lang=document.documentElement.dataset.locale=m.lang;if(m.vacios)vista.vacios=m.vacios;
    if(m.content&&!lista){lista=true;document.documentElement.classList.add('en-taller');pagina({d:{invitation:m.content,event:m.event,closes:m.closes,open:true,mine:null},vista,call:async()=>({}),mine:()=>'',olvida(){},suya:()=>''})}else if(m.content)vista.pon(m);
    if(m.abrir)vista.sobre();if(m.ver==='arriba')scrollTo(0,0);else if(m.ver)document.querySelector(m.ver)?.scrollIntoView({block:'start'})});
  document.documentElement.dataset.celebraciones='awake';manda({lista:1});
}
