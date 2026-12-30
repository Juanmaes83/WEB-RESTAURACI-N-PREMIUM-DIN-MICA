/* Recogida y entrega (C48, 31/12/2026) · la pantalla que faltaba: el dueño pone sus locales, su horario, dónde reparte, cuánto cobra y a qué ritmo puede cocinar.
   · No decide nada: las reglas son las de siempre, commerce/locations.mjs. Aquí solo se escriben, en `modules.storefront.locations`, que es de donde ya las leen
     el pago (server/quotes.mjs, server/pago-completo.mjs), la tienda y pedir desde la mesa. Cuentan cuando se publica la web.
   · Nada se guarda hasta pulsar «Guardar». Lo que está a medias se conserva al cambiar de local o de sección.
   · Lo que no enseña (coordenadas, moneda, códigos cercanos, festivos pasados) se conserva tal cual. El identificador de un local no cambia nunca: los pedidos lo usan.
   DORMIDO: lo carga class4-runtime-guard.js con entrega-status encendido (ENTREGA_TEST). Ver docs/RECOGIDA-Y-ENTREGA.md */
import {normalizeSite,evaluate,freeSlots,serviceDay,validPostcode} from './commerce/locations.mjs';
import {normalize,palette,font,face,contrast} from './marca-datos.mjs';

export const RUTA='modules.storefront.locations',TARIFA='modules.storefront.checkout.delivery',SEMANA=['mon','tue','wed','thu','fri','sat','sun'];
const DIA=/^\d{4}-\d{2}-\d{2}$/,HORA=/^([01]\d|2[0-3]):[0-5]\d$/,lista=v=>Array.isArray(v)?v:[],min=h=>+h.slice(0,2)*60+ +h.slice(3),limpio=s=>String(s??'').replace(/\s+/g,' ').trim();
/* «2,50», «2.5 €» → céntimos; vacío o lo que no se entiende → NaN */
export function centimos(v){const s=String(v??'').replace(/[€\s]/g,'').replace(',','.');return /^\d{1,4}(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN}
export const codigos=v=>[...new Set(String(v??'').split(/[^0-9A-Za-z]+/).filter(Boolean))];
const entero=(v,a,b)=>{const s=limpio(v);return /^\d{1,4}$/.test(s)&&+s>=a&&+s<=b?+s:NaN};

/* lo guardado → lo que se ve en las casillas. Las 24:00 se escriben 00:00: es como se dice y como lo entiende la casilla */
const turnos=L=>lista(L).filter(x=>Array.isArray(x)&&x.length>1).map(([a,b])=>({a:String(a).padStart(5,'0'),b:/^24:/.test(b)?'00:00':String(b).padStart(5,'0')}));
export const vacio=(o={})=>({id:'',name:'',address:'',timezone:'Europe/Madrid',pickup:true,delivery:false,fee:'',zonas:'',hours:Object.fromEntries(SEMANA.map(d=>[d,[]])),especiales:[],prep:'20',slot:'15',cap:'',dias:'0',...o});
export function deLocal(r={}){
  const fee=r.delivery?.feeMinor;
  return vacio({id:String(r.id||''),name:limpio(r.name),address:limpio(r.address),timezone:limpio(r.timezone)||'Europe/Madrid',pickup:r.pickup?.enabled!==false,delivery:r.delivery?.enabled===true,
    fee:Number.isInteger(fee)&&fee>=0?String(fee/100).replace('.',','):'',zonas:lista(r.delivery?.postcodes).join(', '),hours:Object.fromEntries(SEMANA.map(d=>[d,turnos(r.hours?.[d])])),
    especiales:lista(r.exceptions).filter(e=>DIA.test(e?.date||'')).map(e=>({date:e.date,closed:!!e.closed||!lista(e.hours).length,hours:turnos(e.hours)})),
    prep:String(Math.max(0,Math.round(+r.prepMinutes||0))),slot:String([5,10,15,20,30,60].includes(+r.slotMinutes)?+r.slotMinutes:15),cap:Number.isInteger(r.capacityPerSlot)?String(r.capacityPerSlot):'',dias:String(Math.min(7,Math.max(0,Math.round(+r.preorderDays||0))))});
}
/* unos turnos: bien, o qué les pasa. De 20:00 a 02:00 pasa de medianoche y es de ese día; de 00:00 a 00:00 es el día entero */
export function revisaTurnos(L){
  const T=[];
  for(const [i,{a,b}] of L.entries()){if(!HORA.test(a||''))return {i,k:'a',texto:'Pon a qué hora abres.'};if(!HORA.test(b||''))return {i,k:'b',texto:'Pon a qué hora cierras.'};
    const x=min(a),y=min(b);if(x===y&&x)return {i,k:'b',texto:'Abres y cierras a la misma hora.'};T.push({i,x,y:y<=x?y+1440:y,v:[a,x===0&&y===0?'24:00':b]})}
  T.sort((p,q)=>p.x-q.x);for(let j=1;j<T.length;j++)if(T[j].x<T[j-1].y)return {i:T[j].i,k:'a',texto:'Este turno se pisa con otro del mismo día.'};
  return {v:T.map(t=>t.v)};
}
export function nuevoId(nombre,usados=[]){const base=limpio(nombre).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'local';let id=base,n=2;while(usados.includes(id))id=base+'-'+n++;return id}

/* lo escrito → el local que se guarda, o la casilla que hay que mirar y por qué */
export function revisa(f,{antes=null,otros=[],hoy=''}={}){
  const mal=(campo,texto,datos)=>({ok:false,campo,texto,datos}),name=limpio(f.name);
  if(!name)return mal('name','Pon el nombre del local. Tu cliente lo ve al elegir.');
  if(otros.some(o=>limpio(o?.name).toLowerCase()===name.toLowerCase()))return mal('name','Ya tienes otro local con ese nombre.');
  if(!f.pickup&&!f.delivery)return mal('pickup','Elige al menos una forma: recogerlo o llevarlo a casa.');
  if(f.pickup&&!limpio(f.address))return mal('address','Pon la dirección: es donde vienen a recogerlo.');
  const fee=centimos(f.fee),cps=codigos(f.zonas),raros=cps.filter(c=>!validPostcode(c));
  if(f.delivery){
    if(!(fee>=0))return mal('fee','Pon cuánto cobras por llevarlo. Si es gratis, pon 0.');
    if(raros.length)return mal('zonas','Esto no es un código postal: {x}',{x:raros.slice(0,3).join(', ')});
    if(!cps.length)return mal('zonas','Pon al menos un código postal al que llegues.');
  }
  const hours={};for(const d of SEMANA){const r=revisaTurnos(f.hours[d]);if(!r.v)return mal(`${d}-${r.i}-${r.k}`,r.texto);hours[d]=r.v}
  if(!SEMANA.some(d=>hours[d].length))return mal('mon-si','Abre al menos un día. Sin horario nadie puede pedir.');
  const E=[],vistos=new Set();
  for(const [i,e] of f.especiales.entries()){
    if(!DIA.test(e.date||''))return mal(`e${i}-date`,'Pon qué día es.');if(vistos.has(e.date))return mal(`e${i}-date`,'Ese día ya está en la lista.');vistos.add(e.date);
    if(e.closed){E.push({date:e.date,closed:true});continue}
    const r=revisaTurnos(e.hours);if(!r.v)return mal(`e${i}-${r.i}-${r.k}`,r.texto);if(!r.v.length)return mal(`e${i}-date`,'Pon el horario de ese día o márcalo como cerrado.');E.push({date:e.date,hours:r.v});
  }
  const prep=entero(f.prep,0,240);if(!(prep>=0))return mal('prep','Pon los minutos que tardas, de 0 a 240.');
  const cap=limpio(f.cap)===''?null:entero(f.cap,1,999);if(Number.isNaN(cap))return mal('cap','Pon cuántos pedidos caben, o déjalo vacío.');
  const {unavailable,capacityPerSlot,...resto}=antes||{},sede={...resto,...(unavailable?{unavailable}:{}),id:antes?.id||nuevoId(name,otros.map(o=>String(o?.id))),name,address:limpio(f.address),timezone:f.timezone,currency:antes?.currency||'EUR',
    pickup:{...(typeof antes?.pickup==='object'?antes.pickup:{}),enabled:!!f.pickup},delivery:{...(antes?.delivery||{}),enabled:!!f.delivery,postcodes:cps.filter(validPostcode),feeMinor:fee>=0?fee:null},
    hours,exceptions:E.sort((a,b)=>a.date<b.date?-1:1),prepMinutes:prep,slotMinutes:+f.slot,preorderDays:+f.dias,...(cap===null?{}:{capacityPerSlot:cap})};
  const n=normalizeSite(sede);return n.ok?{ok:true,sede}:mal('name','Revisa este local.');
}
/* lo que vería un cliente si pidiera ahora, aunque falte algo por rellenar */
export function comoSeVe(f,ahora){
  const hours={},cps=codigos(f.zonas).filter(validPostcode),fee=centimos(f.fee);for(const d of SEMANA)hours[d]=revisaTurnos(f.hours[d]).v||[];
  const s=normalizeSite({id:'x',name:limpio(f.name)||'-',timezone:f.timezone,pickup:{enabled:!!f.pickup},delivery:{enabled:!!f.delivery,postcodes:cps,feeMinor:fee>=0?fee:null},hours,
    exceptions:f.especiales.filter(e=>DIA.test(e.date||'')).map(e=>({date:e.date,closed:e.closed,hours:e.closed?[]:revisaTurnos(e.hours).v||[]})),prepMinutes:entero(f.prep,0,240)||0,slotMinutes:+f.slot,preorderDays:+f.dias}).site;
  const L=freeSlots(s,ahora),hoy=serviceDay(s,ahora),e=evaluate(s,{mode:'pickup',now:ahora});
  return {hoy,pickup:!!f.pickup,delivery:!!f.delivery&&cps.length&&fee>=0?fee:null,horas:L.map(x=>({day:x.serviceDay,time:x.localTime})),abre:SEMANA.some(d=>hours[d].length),vuelve:e.reopen||evaluate({...s,pickup:{enabled:true}},{mode:'pickup',now:ahora}).reopen||null};
}

export function monta(root=window){
  const doc=root.document,I=root.RestaurantIdiomas,C=()=>root.RestaurantStudioConfig;if(root.RestaurantEntregaStudio||!I)return;
  const t=I.t,el=(k,c,x)=>{const n=doc.createElement(k);if(c)n.className=c;if(x!=null)n.textContent=x;return n},base=new URL('./',import.meta.url).href;
  I.add({'Recogida y entrega':'Collection and delivery','Tus locales, tu horario, dónde repartes y cuánto cobras.':'Your places, your hours, where you deliver and what you charge.',
    'Tu local':'Your place','Nombre':'Name','Dirección':'Address','Tu cliente la ve para venir a recogerlo.':'Your customer sees it to come and collect.','La hora de':'Local time','Península y Baleares':'Mainland Spain and Balearics','Canarias':'Canary Islands',
    '¿Cómo pueden pedirte?':'How can people order?','Lo recogen en el local':'They collect it','Vienen a por él, sin coste.':'They come for it, at no cost.','Se lo llevas a casa':'You deliver it','Tú pones la zona y el precio.':'You set the area and the price.',
    'Cuánto cobras por llevarlo, en euros':'What you charge to deliver, in euros','Si es gratis, pon 0.':'If it is free, enter 0.','Códigos postales a los que llegas':'Postcodes you deliver to','Separados por comas o espacios.':'Separated by commas or spaces.','1 código postal':'1 postcode','{n} códigos postales':'{n} postcodes',
    'Tu horario de pedidos':'Your ordering hours','A qué horas pueden recogerlo o recibirlo. Si cierras después de medianoche, ponlo en el día en que abres.':'When orders can be collected or delivered. If you close after midnight, put it on the day you open.',
    'Lunes':'Monday','Martes':'Tuesday','Miércoles':'Wednesday','Jueves':'Thursday','Viernes':'Friday','Sábado':'Saturday','Domingo':'Sunday','Cerrado':'Closed','Abre':'Opens','Cierra':'Closes','a':'to','Otro turno':'Another shift','Quitar el turno':'Remove the shift','Copiar a toda la semana':'Copy to the whole week','Horario copiado a toda la semana.':'Hours copied to the whole week.',
    'Días especiales':'Special days','Festivos, vacaciones o un día con otro horario.':'Public holidays, time off or a day with different hours.','Añadir un día':'Add a day','Día':'Day','Ese día':'On that day','Otro horario':'Different hours','Quitar este día':'Remove this day',
    'El ritmo de tu cocina':'Your kitchen’s pace','Así no te comprometes a más de lo que puedes sacar.':'So you never promise more than you can send out.','Minutos para prepararlo':'Minutes to get it ready','Desde que piden hasta la primera hora que se ofrece.':'From the order to the first time offered.','Se ofrece una hora cada':'Offer a time every','{n} minutos':'{n} minutes','1 hora':'1 hour',
    'Pedidos para la misma hora':'Orders for the same time','Vacío: sin límite.':'Empty: no limit.','Hasta cuándo pueden pedir':'How far ahead they can order','Solo para hoy':'Today only','Hasta mañana':'Up to tomorrow','Hasta {n} días antes':'Up to {n} days ahead',
    'Guardar':'Save','Guardar este local':'Save this place','Dejarlo como estaba':'Leave it as it was','Tienes cambios sin guardar.':'You have unsaved changes.','{x} guardado. Contará cuando publiques tu web.':'{x} saved. It will count once you publish your website.','Todo guardado.':'Everything saved.','Aún no has guardado este local.':'You have not saved this place yet.',
    'Tus locales':'Your places','Local nuevo':'New place','Añadir otro local':'Add another place','Quitar este local':'Remove this place','{x} quitado. Dejará de salir cuando publiques tu web.':'{x} removed. It will stop showing once you publish your website.','Recuperarlo':'Bring it back','{x} recuperado.':'{x} is back.','sin guardar':'not saved',
    'Así lo ve tu cliente':'What your customer sees','Si pidiera ahora mismo':'If they ordered right now','Tu restaurante':'Your restaurant','Recogerlo':'Collect','Gratis':'Free','Que te lo lleven':'Get it delivered','Gratis, sin gastos':'Free of charge','Hoy':'Today','Mañana':'Tomorrow','y {n} horas más':'and {n} more times','y 1 hora más':'and 1 more time',
    'Pon tu horario y verás aquí las horas que se ofrecen.':'Add your hours and you will see here the times on offer.','Ahora no puede pedir. Vuelves a abrir {x}.':'They cannot order now. You open again {x}.','Ahora no puede pedir. Mira tu horario.':'They cannot order now. Check your hours.','Elige cómo pueden pedirte.':'Choose how people can order.','Falta el precio o la zona de entrega.':'The delivery price or area is missing.','hoy a las {h}':'today at {h}','{d} a las {h}':'{d} at {h}',
    'Este horario es solo para los pedidos. El que se lee en tu web se escribe en «Contacto, horario y enlaces».':'These hours are for orders only. The ones people read on your website are written in “Contact, hours and links”.',
    'Pon el nombre del local. Tu cliente lo ve al elegir.':'Enter the name of the place. Your customer sees it when choosing.','Ya tienes otro local con ese nombre.':'You already have another place with that name.','Elige al menos una forma: recogerlo o llevarlo a casa.':'Choose at least one way: collection or delivery.','Pon la dirección: es donde vienen a recogerlo.':'Enter the address: it is where they come to collect.','Pon cuánto cobras por llevarlo. Si es gratis, pon 0.':'Enter what you charge to deliver. If it is free, enter 0.','Esto no es un código postal: {x}':'This is not a postcode: {x}','Pon al menos un código postal al que llegues.':'Enter at least one postcode you deliver to.',
    'Pon a qué hora abres.':'Enter when you open.','Pon a qué hora cierras.':'Enter when you close.','Abres y cierras a la misma hora.':'You open and close at the same time.','Este turno se pisa con otro del mismo día.':'This shift overlaps another one on the same day.','Abre al menos un día. Sin horario nadie puede pedir.':'Open at least one day. Without hours nobody can order.','Pon qué día es.':'Enter which day it is.','Ese día ya está en la lista.':'That day is already on the list.','Pon el horario de ese día o márcalo como cerrado.':'Enter the hours for that day or mark it as closed.','Pon los minutos que tardas, de 0 a 240.':'Enter how many minutes you need, from 0 to 240.','Pon cuántos pedidos caben, o déjalo vacío.':'Enter how many orders fit, or leave it empty.','Revisa este local.':'Check this place.'});
  const DIAS={mon:'Lunes',tue:'Martes',wed:'Miércoles',thu:'Jueves',fri:'Viernes',sat:'Sábado',sun:'Domingo'},FOTO={pickup:'assets/biblioteca/envases/_fotogramas/bolsa/44.webp',delivery:'assets/biblioteca/envases/_fotogramas/restaurante/20.webp'};
  doc.head.append(Object.assign(el('link'),{rel:'stylesheet',href:base+'studio-entrega.css'}));

  const leng=()=>I.lang()==='en'?'en-GB':'es-ES',euros=m=>new Intl.NumberFormat(leng(),{style:'currency',currency:'EUR'}).format(m/100),fecha=(s,o)=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12).toLocaleDateString(leng(),o)};
  const todos=()=>lista(C()?.get(RUTA)).filter(x=>x&&typeof x==='object'),NUEVO='',copia=x=>JSON.parse(JSON.stringify(x));
  const hoy=tz=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz||'Europe/Madrid'}).format(new Date())}catch{return new Date().toISOString().slice(0,10)}};
  let host=null,cual=null,firma='',reloj=0;const borradores=new Map();   /* id → lo que se está escribiendo; '' es el local nuevo */
  const guardado=id=>todos().find(x=>String(x.id)===id),origen=id=>{const r=guardado(id);if(r)return deLocal(r);const web=C()?.get('visit.address'),solo=!todos().length;return vacio({name:solo?limpio(C()?.get('brand.name')):'',address:solo?limpio(web):''})};
  const F=()=>{if(!borradores.has(cual))borradores.set(cual,origen(cual));return borradores.get(cual)},cambiado=id=>borradores.has(id)&&JSON.stringify(borradores.get(id))!==JSON.stringify(origen(id));
  const $=s=>host.querySelector(s),busca=k=>host.querySelector(`[data-ent="${k}"]`);
  const boton=(x,k,f,c='',di)=>{const b=el('button',c,x);b.type='button';if(k)b.dataset.ent=k;if(di)b.setAttribute('aria-label',di);b.addEventListener('click',f);return b};
  function dice(x,extra){const d=$('.ent-di');if(!d)return;d.querySelector('button')?.remove();d.classList.toggle('nada',!x);d.firstChild.textContent='';root.setTimeout(()=>{d.firstChild.textContent=x},30);if(extra)d.append(extra)}
  const limpiaMal=()=>{host.querySelectorAll('[aria-invalid]').forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')});host.querySelectorAll('.ent-mal').forEach(x=>x.remove())};
  /* cada cambio: quita el aviso, repinta la vista del cliente y dice si queda algo sin guardar */
  function toca(){limpiaMal();estado();root.clearTimeout(reloj);reloj=root.setTimeout(pintaVista,160)}
  function estado(){const s=$('.ent-estado'),c=cambiado(cual),n=!guardado(cual);if(!s)return;s.textContent=t(c?'Tienes cambios sin guardar.':n?'Aún no has guardado este local.':'Todo guardado.');s.dataset.e=c||n?'falta':'bien';busca('dejar').hidden=!c;const b=host.querySelector('.ent-locales [aria-pressed=true] small');if(b)b.textContent=c||n?t('sin guardar'):''}

  function casilla(k,nombre,o={}){
    const l=el('label',o.c||'',''),i=el(o.op?'select':o.area?'textarea':'input'),id='ent-'+k;l.append(el('span','',t(nombre)));i.dataset.ent=k;
    if(o.op)for(const [v,x] of o.op){const q=el('option','',x);q.value=v;i.append(q)}else{if(!o.area)i.type='text';else i.rows=2;i.autocomplete='off';if(o.mode)i.inputMode=o.mode;if(o.ph)i.placeholder=o.ph;i.maxLength=o.max||120}
    i.value=F()[k];i.addEventListener(o.op?'change':'input',()=>{F()[k]=i.value;toca();o.al?.()});l.append(i);if(o.nota){const s=el('small','',o.cruda?o.nota:t(o.nota));s.id=id;i.setAttribute('aria-describedby',id);l.append(s)}return l;
  }
  const seccion=(titulo,frase,...n)=>{const s=el('section'),h=el('h4','',t(titulo));s.append(h);if(frase)s.append(el('p','ent-frase',t(frase)));s.append(...n.filter(Boolean));return s};

  /* las horas se eligen de una lista: siempre en 24 h, sin depender del idioma del aparato, y en el móvil sale su rueda. Una hora suelta ya guardada se conserva */
  function reloj24(v){const s=el('select'),L=Array.from({length:96},(_,i)=>`${String(i>>2).padStart(2,'0')}:${String(i%4*15).padStart(2,'0')}`);if(HORA.test(v)&&!L.includes(v))L.push(v),L.sort();for(const x of ['',...L]){const o=el('option','',x||'--:--');o.value=x;s.append(o)}s.value=v||'';return s}
  /* los turnos de un día: casillas de hora, «Otro turno» y su barra */
  function turnosDe(k,L,quien,pinta){
    const caja=el('div','ent-turnos');
    L.forEach((x,i)=>{const f=el('div','ent-turno');for(const [q,nom] of [['a','Abre'],['b','Cierra']]){const n=reloj24(x[q]);n.dataset.ent=`${k}-${i}-${q}`;n.setAttribute('aria-label',`${quien}, ${t(nom).toLowerCase()}`);n.addEventListener('change',()=>{x[q]=n.value;toca();barra()});f.append(n);if(q==='a')f.append(el('span','',t('a')))}
      if(L.length>1)f.append(boton('×',`${k}-${i}-x`,()=>{L.splice(i,1);toca();pinta();busca(`${k}-mas`)?.focus()},'ent-x',`${t('Quitar el turno')}: ${quien}`));caja.append(f)});
    if(L.length<3)caja.append(boton('+ '+t('Otro turno'),`${k}-mas`,()=>{const u=L[L.length-1];L.push(u&&u.b<'19:00'&&u.b>u.a?{a:'20:00',b:'23:30'}:{a:'',b:''});toca();pinta();busca(`${k}-${L.length-1}-a`)?.focus()},'ent-mas',`${t('Otro turno')}: ${quien}`));
    const raya=el('div','ent-raya');raya.setAttribute('aria-hidden','true');const barra=()=>{raya.replaceChildren(...L.filter(x=>HORA.test(x.a)&&HORA.test(x.b)).flatMap(x=>{let a=min(x.a),b=min(x.b);if(b<=a)b+=1440;/* el día se dibuja de 6 a 6 */return [[a,b],[a+1440,b+1440],[a-1440,b-1440]].map(([p,q])=>[Math.max(360,p),Math.min(1800,q)]).filter(([p,q])=>q>p).map(([p,q])=>{const i=el('i');i.style.left=(p-360)/14.4+'%';i.style.width=(q-p)/14.4+'%';return i})}))};barra();caja.append(raya);return caja;
  }
  function filaDia(d){
    const f=F(),fila=el('div','ent-dia'),l=el('label','ent-si'),c=el('input'),nombre=t(DIAS[d]);fila.dataset.dia=d;c.type='checkbox';c.dataset.ent=d+'-si';c.checked=f.hours[d].length>0;l.append(c,el('span','',nombre));
    const pinta=()=>{const n=filaDia(d);host.querySelector(`[data-dia="${d}"]`).replaceWith(n)};
    c.addEventListener('change',()=>{const otro=SEMANA.slice(0,SEMANA.indexOf(d)).reverse().map(x=>f.hours[x]).find(x=>x.length);f.hours[d]=c.checked?copia(otro||[{a:'13:00',b:'16:00'}]):[];toca();pinta();busca(d+'-si').focus()});
    fila.append(l,c.checked?turnosDe(d,f.hours[d],nombre,pinta):el('p','ent-cerrado',t('Cerrado')));return fila;
  }
  function horario(){
    const z=el('div','ent-semana');for(const d of SEMANA)z.append(filaDia(d));
    const b=boton(t('Copiar a toda la semana'),'copiar',()=>{const f=F(),d=SEMANA.find(x=>f.hours[x].length);if(!d){falla({campo:'mon-si',texto:'Abre al menos un día. Sin horario nadie puede pedir.'});return}for(const x of SEMANA)f.hours[x]=copia(f.hours[d]);toca();for(const x of SEMANA)host.querySelector(`[data-dia="${x}"]`).replaceWith(filaDia(x));dice(t('Horario copiado a toda la semana.'))});
    return seccion('Tu horario de pedidos','A qué horas pueden recogerlo o recibirlo. Si cierras después de medianoche, ponlo en el día en que abres.',z,b);
  }
  function especiales(){
    const f=F(),s=el('div','ent-esp'),ya=hoy(f.timezone),pinta=foco=>{s.replaceWith(especiales());if(foco)busca(foco)?.focus()};
    f.especiales.forEach((e,i)=>{
      if(e.date&&e.date<ya&&guardado(cual)&&lista(guardado(cual).exceptions).some(x=>x?.date===e.date))return;   /* los pasados no estorban, pero no se borran */
      const fila=el('div','ent-especial'),ld=el('label','',''),n=el('input'),lq=el('label','',''),q=el('select');n.type='date';n.min=ya;n.value=e.date;n.dataset.ent=`e${i}-date`;n.addEventListener('input',()=>{e.date=n.value;toca()});ld.append(el('span','',t('Día')),n);
      for(const [v,x] of [['1','Cerrado'],['','Otro horario']]){const o=el('option','',t(x));o.value=v;q.append(o)}q.value=e.closed?'1':'';q.dataset.ent=`e${i}-que`;q.addEventListener('change',()=>{e.closed=!!q.value;if(!e.closed&&!e.hours.length)e.hours=[{a:'13:00',b:'16:00'}];toca();pinta(`e${i}-que`)});lq.append(el('span','',t('Ese día')),q);
      fila.append(ld,lq,boton(t('Quitar'),`e${i}-x`,()=>{f.especiales.splice(i,1);toca();pinta('otro-dia')},'',t('Quitar este día')+(e.date?': '+fecha(e.date,{day:'numeric',month:'long'}):'')));if(!e.closed)fila.append(turnosDe('e'+i,e.hours,e.date?fecha(e.date,{day:'numeric',month:'long'}):t('Día'),()=>pinta()));s.append(fila)});
    s.append(boton('+ '+t('Añadir un día'),'otro-dia',()=>{f.especiales.push({date:'',closed:true,hours:[]});toca();pinta(`e${f.especiales.length-1}-date`)}));return s;
  }
  function modos(){
    const f=F(),z=el('div','ent-modos'),mas=el('div','ent-reparto');z.setAttribute('role','group');z.setAttribute('aria-label',t('¿Cómo pueden pedirte?'));
    const cuantos=()=>{const n=codigos(f.zonas).filter(validPostcode).length,o=mas.querySelector('.ent-cuenta');if(o)o.textContent=n?t(n===1?'1 código postal':'{n} códigos postales',{n}):''};
    for(const [k,a,b] of [['pickup','Lo recogen en el local','Vienen a por él, sin coste.'],['delivery','Se lo llevas a casa','Tú pones la zona y el precio.']]){const l=el('label','ent-modo'),c=el('input'),i=el('img'),x=el('span');c.type='checkbox';c.checked=f[k];c.dataset.ent=k;i.src=base+FOTO[k];i.alt='';i.dataset.m=k;x.append(el('b','',t(a)),el('small','',t(b)));l.append(c,i,x);l.classList.toggle('si',c.checked);c.addEventListener('change',()=>{f[k]=c.checked;l.classList.toggle('si',c.checked);mas.hidden=!f.delivery;toca()});z.append(l)}
    const zona=casilla('zonas','Códigos postales a los que llegas',{area:true,max:2000,ph:'03001, 03002',nota:'Separados por comas o espacios.',al:cuantos});zona.append(el('b','ent-cuenta'));
    mas.append(casilla('fee','Cuánto cobras por llevarlo, en euros',{mode:'decimal',max:7,ph:'2,50',nota:'Si es gratis, pon 0.'}),zona);mas.hidden=!f.delivery;cuantos();return [z,mas];
  }
  function falla(r){limpiaMal();const i=busca(r.campo)||busca('name'),p=el('p','ent-mal',t(r.texto,r.datos));p.id='ent-mal';p.setAttribute('role','alert');i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby','ent-mal');const casa=i.closest('.ent-reparto label,.ent-dos label,.ent-especial label');if(casa)casa.append(p);else(i.closest('.ent-modos')||i.closest('.ent-turno')||i.closest('.ent-si')||i).after(p);i.focus({preventScroll:true});i.scrollIntoView({block:'center'})}
  function guarda(e){
    e?.preventDefault();const L=todos(),antes=guardado(cual)||null,r=revisa(F(),{antes,otros:L.filter(x=>x!==antes&&String(x.id)!==cual),hoy:hoy(F().timezone)});if(!r.ok){dice('');falla(r);return}
    borradores.delete(cual);const N=antes?L.map(x=>String(x.id)===cual?r.sede:x):[...L,r.sede];cual=r.sede.id;firma=JSON.stringify(N);C().set(RUTA,N);
    /* la bolsa de la tienda guarda su propia tarifa: con un solo local, dice lo mismo que esta */
    const v=C().get(TARIFA);if(N.length===1&&v&&typeof v==='object')C().set(TARIFA,{...v,enabled:r.sede.delivery.enabled,feeMinor:r.sede.delivery.feeMinor||0});
    pinta();dice(t('{x} guardado. Contará cuando publiques tu web.',{x:r.sede.name}));busca('guardar').focus({preventScroll:true});
  }
  function quita(){
    const L=todos(),i=L.findIndex(x=>String(x.id)===cual);if(i<0){borradores.delete(cual);cual=String(L[0]?.id??NUEVO);pinta();host.querySelector('.ent-locales button')?.focus();return}
    const era=L[i];borradores.delete(cual);const N=L.filter((_,j)=>j!==i);cual=String(N[0]?.id??NUEVO);firma=JSON.stringify(N);C().set(RUTA,N);pinta();
    const b=boton(t('Recuperarlo'),'recuperar',()=>{const M=[...todos()];if(!M.some(x=>x.id===era.id))M.splice(i,0,era);cual=String(era.id);firma=JSON.stringify(M);C().set(RUTA,M);pinta();dice(t('{x} recuperado.',{x:era.name||era.id}));busca('name').focus({preventScroll:true})});
    dice(t('{x} quitado. Dejará de salir cuando publiques tu web.',{x:era.name||era.id}),b);b.focus({preventScroll:true});$('.ent-di').scrollIntoView({block:'nearest'});
  }
  function locales(){
    const L=todos(),z=el('div','ent-locales');if(!L.length)return null;z.setAttribute('role','group');z.setAttribute('aria-label',t('Tus locales'));
    const ir=id=>()=>{cual=id;pinta();host.querySelector('.ent-locales [aria-pressed=true]')?.focus()};
    for(const x of [...L.map(x=>[String(x.id),x.name||x.id]),...(borradores.has(NUEVO)||cual===NUEVO?[[NUEVO,t('Local nuevo')]]:[])]){const b=boton('', 'local-'+x[0],ir(x[0]));b.append(el('span','',x[1]),el('small','',cambiado(x[0])||x[0]===NUEVO?t('sin guardar'):''));b.setAttribute('aria-pressed',String(cual===x[0]));z.append(b)}
    if(cual!==NUEVO&&!borradores.has(NUEVO))z.append(boton('+ '+t('Añadir otro local'),'otro-local',()=>{const f=guardado(cual);cual=NUEVO;borradores.set(NUEVO,vacio({timezone:f?.timezone||'Europe/Madrid'}));pinta();busca('name').focus()},'ent-suave'));
    return z;
  }

  /* la vista del cliente: la misma foto, los mismos colores y las mismas horas que verá al pagar */
  function marca(v){
    const b=C()?.get('brand'),m=normalize(b||{}),noche=contrast(m.paper,'#ffffff')>contrast(m.paper,'#000000'),P=palette(noche?{...m,ink:m.paper,paper:m.ink}:m,noche?'oscuro':'claro'),G=font(m.font);
    if(G.file&&!doc.getElementById('ent-letra-'+G.family)){const s=el('style');s.id='ent-letra-'+G.family;s.textContent=face(G,base);doc.head.append(s)}
    for(const [k,x] of Object.entries({bg:P.bg,fg:P.fg,campo:P.field,apagado:P.mute,linea:P.line,borde:P.edge,marca:P.brand,'marca-borde':P.brandEdge,sobre:P.onBrand,letra:G.stack,peso:G.weight}))v.style.setProperty('--v-'+k,x);
  }
  function pintaVista(){
    const v=$('.ent-tel');if(!v)return;marca(v);const f=F(),x=comoSeVe(f,Date.now()),cab=el('div','ent-v-marca'),im=el('img');im.src=base+FOTO[f.delivery&&!f.pickup?'delivery':'pickup'];im.alt='';cab.append(im,el('strong','',limpio(C()?.get('brand.name'))||t('Tu restaurante')));
    const c=el('div','ent-v-cuerpo'),m=el('div','ent-v-modos'),op=(a,b)=>{const d=el('div');d.append(el('b','',a),el('small','',b));m.append(d)};
    if(x.pickup)op(t('Recogerlo'),limpio(f.address)||t('Gratis'));if(x.delivery!==null)op(t('Que te lo lleven'),x.delivery?euros(x.delivery):t('Gratis, sin gastos'));c.append(m);
    const nota=y=>c.append(el('p','ent-v-nota',y)),dias=[...new Set(x.horas.map(h=>h.day))],manana=(()=>{const d=new Date(x.hoy+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)})(),dia=d=>d===x.hoy?t('Hoy'):d===manana?t('Mañana'):fecha(d,{weekday:'long',day:'numeric'});
    if(!x.pickup&&x.delivery===null)nota(t(f.delivery?'Falta el precio o la zona de entrega.':'Elige cómo pueden pedirte.'));
    else if(!x.abre)nota(t('Pon tu horario y verás aquí las horas que se ofrecen.'));
    else if(!dias.length)nota(x.vuelve?t('Ahora no puede pedir. Vuelves a abrir {x}.',{x:x.vuelve.localDate===x.hoy?t('hoy a las {h}',{h:x.vuelve.localTime}):t('{d} a las {h}',{d:fecha(x.vuelve.localDate,{weekday:'long',day:'numeric',month:'long'}),h:x.vuelve.localTime})}):t('Ahora no puede pedir. Mira tu horario.'));
    else{
      const D=el('div','ent-v-dias');dias.slice(0,3).forEach((d,i)=>{const q=el('span',i?'':'si',dia(d));D.append(q)});const H=el('div','ent-v-horas'),L=x.horas.filter(h=>h.day===dias[0]);L.slice(0,6).forEach((h,i)=>H.append(el('span',i?'':'si',h.time)));c.append(D,H);if(L.length>6)nota(t(L.length===7?'y 1 hora más':'y {n} horas más',{n:L.length-6}));
      if(f.delivery&&x.delivery===null)nota(t('Falta el precio o la zona de entrega.'));
    }
    v.replaceChildren(cab,c);
  }

  function pinta(){
    if(!host)return;const L=todos();if(cual===null||cual!==NUEVO&&!guardado(cual)&&!borradores.has(cual))cual=String(L[0]?.id??NUEVO);
    const f=F(),form=el('form','ent-form'),di=el('div','ent-di nada'),s=el('span'),zonas=[['Europe/Madrid',t('Península y Baleares')],['Atlantic/Canary',t('Canarias')]];if(!zonas.some(z=>z[0]===f.timezone))zonas.push([f.timezone,f.timezone.split('/').pop().replace(/_/g,' ')]);
    form.noValidate=true;form.setAttribute('aria-label',t('Recogida y entrega'));form.addEventListener('submit',guarda);s.setAttribute('role','status');di.append(s);
    const datos=el('div','ent-dos');datos.append(casilla('name','Nombre',{max:60,ph:'Centro'}),casilla('timezone','La hora de',{op:zonas}),casilla('address','Dirección',{c:'ent-ancho',nota:'Tu cliente la ve para venir a recogerlo.'}));
    const ritmo=el('div','ent-dos');ritmo.append(casilla('prep','Minutos para prepararlo',{mode:'numeric',max:3,nota:'Desde que piden hasta la primera hora que se ofrece.'}),casilla('cap','Pedidos para la misma hora',{mode:'numeric',max:3,nota:'Vacío: sin límite.'}),
      casilla('slot','Se ofrece una hora cada',{op:[5,10,15,20,30,60].map(n=>[String(n),n===60?t('1 hora'):t('{n} minutos',{n})])}),casilla('dias','Hasta cuándo pueden pedir',{op:[0,1,2,3,4,5,6,7].map(n=>[String(n),n===0?t('Solo para hoy'):n===1?t('Hasta mañana'):t('Hasta {n} días antes',{n})])}));
    const pie=el('div','ent-pie'),est=el('span','ent-estado'),si=el('button','ent-guarda',t(L.length>1||L.length&&cual===NUEVO?'Guardar este local':'Guardar'));si.type='submit';si.dataset.ent='guardar';
    pie.append(est,boton(t('Dejarlo como estaba'),'dejar',()=>{borradores.delete(cual);if(cual===NUEVO&&todos().length)cual=String(todos()[0].id);pinta();busca('name').focus({preventScroll:true})},'ent-suave'),si);
    form.append(...[locales(),di,seccion('Tu local','',datos),seccion('¿Cómo pueden pedirte?','',...modos()),horario(),seccion('Días especiales','Festivos, vacaciones o un día con otro horario.',especiales()),seccion('El ritmo de tu cocina','Así no te comprometes a más de lo que puedes sacar.',ritmo),el('p','ent-frase',t('Este horario es solo para los pedidos. El que se lee en tu web se escribe en «Contacto, horario y enlaces».')),
      (guardado(cual)||cual===NUEVO&&L.length)&&boton(t('Quitar este local'),'quitar',quita,'ent-suave ent-quita'),pie].filter(Boolean));
    const vista=el('aside','ent-vista'),tel=el('div','ent-tel');vista.setAttribute('aria-label',t('Así lo ve tu cliente'));vista.append(el('h4','',t('Así lo ve tu cliente')),el('p','ent-frase',t('Si pidiera ahora mismo')),tel);
    host.replaceChildren(form,vista);firma=JSON.stringify(todos());estado();pintaVista();
  }
  /* deshacer, importar o cambiar de proyecto: se pone al día sin borrar lo que se está escribiendo */
  doc.addEventListener('restaurant:config-applied',()=>{if(!host)return;if(JSON.stringify(todos())===firma){pintaVista();return}for(const id of [...borradores.keys()])if(!cambiado(id)&&id!==NUEVO)borradores.delete(id);if(cambiado(cual)&&(cual===NUEVO||guardado(cual))){firma=JSON.stringify(todos());estado();return}borradores.delete(cual);pinta()});

  /* la barra de guardar se pega al borde: descuenta el hueco que deja debajo el panel del Studio, que cambia con el ancho */
  const mideHueco=()=>{const sc=doc.querySelector('#studio-scroll');if(host&&sc)host.style.setProperty('--ent-pie','-'+root.getComputedStyle(sc).paddingBottom)};const vigila=new root.ResizeObserver(mideHueco);
  let btn=null,panel=null;
  function show(){doc.querySelectorAll('#studio .studio-nav button').forEach(b=>b.classList.toggle('active',b===btn));doc.querySelectorAll('#studio .studio-panel').forEach(x=>{x.hidden=x!==panel});if(!host){host=panel.querySelector('.ent');pinta();vigila.observe(doc.querySelector('#studio-scroll'))}else pintaVista();mideHueco();const sc=doc.querySelector('#studio-scroll');if(sc)sc.scrollTop=0}
  function install(){
    const nav=doc.querySelector('#studio .studio-nav'),scroll=doc.querySelector('#studio-scroll');if(!nav||!scroll||btn)return !!btn;
    panel=el('section','studio-panel');panel.dataset.panel='entrega';panel.hidden=true;const intro=el('div','panel-intro'),h=el('h3'),p=el('p');intro.append(h,p);btn=el('button');btn.type='button';btn.dataset.panel='entrega';
    const di=()=>{h.textContent=btn.textContent=t('Recogida y entrega');p.textContent=t('Tus locales, tu horario, dónde repartes y cuánto cobras.')};di();I.onChange(()=>{di();pinta()});
    panel.append(intro,el('div','ent'));scroll.append(panel);nav.append(btn);btn.addEventListener('click',show);doc.documentElement.dataset.entrega='listo';return true;
  }
  if(!install()){const mo=new root.MutationObserver(()=>{if(install())mo.disconnect()});mo.observe(doc.documentElement,{childList:true,subtree:true})}
  root.RestaurantEntregaStudio=Object.freeze({show});
}
if(typeof window!=='undefined')monta();
