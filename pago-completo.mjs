/* C10 · Pagar completo (30/12/2026) · el pago online con todo: recogerlo o que lo traigan, a qué hora, y los puntos del club.
   Sustituye a la ventana de online-checkout.mjs cuando el servidor dice que está despierto (PAGO_COMPLETO_TEST); el cobro es el mismo (`pagar`).
   · No calcula ningún precio: cada cambio pide un presupuesto nuevo, y se cobra el que se ha visto.
   · Lo escrito no se guarda en el teléfono. La sesión del cliente es la de «Mi cuenta» en esta misma pestaña.
   · Colores y letra: la marca del local, medida (marca-datos.mjs). En español y en inglés. Ver docs/PAGAR-COMPLETO.md */
import {serverLines,pagar,notaCocina} from './online-checkout.mjs';
import {codeOf,maxPointBlocks} from './commerce/promotions.mjs';
import {normalize,palette,font,face,contrast} from './marca-datos.mjs';

const EN={'Cómo y cuándo':'How and when','Tus datos':'Your details','Pagar':'Pay','Cerrar':'Close','Pasos del pedido':'Order steps',
  '¿Cómo lo quieres?':'How would you like it?','Lo recojo':'I’ll pick it up','Me lo traéis':'Bring it to me','En el local':'At the restaurant','Sin coste':'No charge','Entrega a domicilio: {v}':'Home delivery: {v}','Entrega a domicilio gratis':'Free home delivery','Se recoge en el local':'Pick up at the restaurant','Te lo llevamos a casa':'We bring it to you','¿En qué local?':'Which restaurant?',
  '¿Dónde te lo llevamos?':'Where should we bring it?','Calle y número':'Street and number','Piso y puerta (opcional)':'Flat (optional)','Código postal':'Postcode','Para quien lo lleva (opcional)':'For the driver (optional)','El timbre, el portal…':'Bell, entrance…',
  '¿Para cuándo?':'What time?','Lo antes posible':'As soon as possible','Hoy':'Today','Mañana':'Tomorrow','sobre las {h}':'around {h}','Ver más horas':'See more times','Seguir':'Continue','Cargando las horas…':'Loading the times…',
  'La cocina va llena y ahora no entran más pedidos. Prueba otra vez a las {h}.':'The kitchen is full and is not taking more orders right now. Try again at {h}.','La cocina va llena: ahora no entran más pedidos.':'The kitchen is full: no more orders right now.',
  'Ahora no quedan horas para pedir. Prueba más tarde o llama al local.':'There are no times left to order right now. Try later or call the restaurant.','No hemos podido cargar las horas. Mira tu conexión.':'We could not load the times. Check your connection.','Probar otra vez':'Try again','Este local no acepta pedidos por aquí ahora.':'This restaurant is not taking orders here right now.',
  '¿Eres del club? Entra antes y usa tus puntos.':'In the club? Sign in first and use your points.','Entrar en mi cuenta':'Sign in','Lo que tienes en la bolsa te espera.':'Your bag will be waiting for you.',
  '¿A nombre de quién?':'Who is it for?','Nombre':'Name','Correo':'Email','Ahí te mandamos el recibo y cómo va tu pedido.':'We send your receipt and order updates there.','Teléfono (opcional)':'Phone (optional)','Teléfono':'Phone','Por si no te encuentran.':'In case we cannot find you.',
  'Acepto que el restaurante use estos datos para preparar y entregar mi pedido.':'I agree that the restaurant uses these details to prepare and deliver my order.','Opcional: pedidme opinión por correo cuando reciba el pedido.':'Optional: ask me for my opinion by email when I get my order.','Ver el total':'See the total','Calculando…':'Working it out…',
  'Tu pedido':'Your order','Nota para cocina':'Note for the kitchen','Recogida':'Pick-up','Entrega':'Delivery','Cambiar':'Change','Cambiar la hora o la entrega':'Change time or delivery','Cambiar tus datos':'Change your details','Descuento {c}':'Discount {c}','Puntos del club':'Club points','Total':'Total',
  'Tienes {n} puntos':'You have {n} points','Cada {p} puntos son {v} menos.':'Every {p} points take {v} off.','Usar menos puntos':'Use fewer points','Usar más puntos':'Use more points','Sin usar puntos':'Not using points','{v} menos':'{v} off','Gastas {n} puntos':'Using {n} points','Te faltan {n} para tener {v} de descuento.':'{n} more and you get {v} off.','En este pedido no caben más.':'You cannot use more on this order.','Este pedido es pequeño para usar puntos.':'This order is too small to use points.','Si al final no pagas, vuelven a tu cuenta en poco más de una hora.':'If you do not pay in the end, they return to your account in a little over an hour.',
  '¿Tienes un cupón?':'Do you have a coupon?','Aplicar':'Apply','Quitar':'Remove','Escribe el código.':'Enter the code.',
  'Pagar {v}':'Pay {v}','Abriendo el pago…':'Opening the payment…','El pago se hace en la página segura de Stripe, en la cuenta del restaurante.':'You pay on Stripe’s secure page, to the restaurant’s account.','1 plato':'1 item','{n} platos':'{n} items',
  'La hora que elegiste se acaba de llenar. Te proponemos las {h}.':'The time you chose has just filled up. We suggest {h}.','El pedido ha cambiado mientras lo mirabas. Revisa el total antes de pagar.':'The order changed while you were looking. Check the total before paying.','Tu sesión ha caducado. Entra otra vez para usar los puntos.':'Your session has expired. Sign in again to use your points.','Ha pasado un rato: hemos vuelto a mirar el precio y la hora.':'It has been a while: we have checked the price and time again.','Tus puntos han cambiado. Míralo antes de pagar.':'Your points have changed. Check before paying.',
  'Escribe tu nombre.':'Enter your name.','Escribe tu correo.':'Enter your email.','Revisa el correo.':'Check the email.','Escribe la calle y el número.':'Enter the street and number.','Son cinco números.':'It is five digits.','A ese código postal no llegamos. Puedes recogerlo en el local.':'We do not deliver to that postcode. You can pick it up instead.','A ese código postal no llegamos.':'We do not deliver to that postcode.','Marca la casilla para poder preparar tu pedido.':'Tick the box so we can prepare your order.',
  'Esa hora se ha llenado. Elige otra.':'That time has filled up. Choose another.','La carta no está publicada todavía.':'The menu is not published yet.','La bolsa está vacía.':'Your bag is empty.','El restaurante aún no puede cobrar por aquí. Llama y haz tu pedido por teléfono.':'The restaurant cannot take payments here yet. Please order by phone.','Hay algo en la bolsa que ya no se puede pedir. Ciérralo y revísala.':'Something in your bag is no longer available. Close this and check your bag.','No hay conexión. Inténtalo de nuevo.':'No connection. Try again.','No se ha podido seguir. Inténtalo de nuevo.':'We could not continue. Try again.',
  'No conocemos ese código.':'We do not know that code.','Ese código ya ha caducado.':'That code has expired.','Ese código todavía no ha empezado.':'That code is not active yet.','Ese código no vale en este local.':'That code is not valid at this restaurant.','Tu pedido no llega al mínimo de ese código.':'Your order does not reach the minimum for that code.','Ese código ya se ha usado.':'That code has already been used.','Ese código no vale para estos platos.':'That code does not apply to these dishes.'};
const CUPON={unknown:'No conocemos ese código.',expired:'Ese código ya ha caducado.',early:'Ese código todavía no ha empezado.',location:'Ese código no vale en este local.',min:'Tu pedido no llega al mínimo de ese código.',used:'Ese código ya se ha usado.',empty:'Ese código no vale para estos platos.'};
const NO={paused:'La cocina va llena: ahora no entran más pedidos.','slot-full':'Esa hora se ha llenado. Elige otra.','no-slot':'Ahora no quedan horas para pedir. Prueba más tarde o llama al local.','not-published':'La carta no está publicada todavía.',empty:'La bolsa está vacía.','restaurant-not-ready':'El restaurante aún no puede cobrar por aquí. Llama y haz tu pedido por teléfono.','clave de Stripe no configurada':'El restaurante aún no puede cobrar por aquí. Llama y haz tu pedido por teléfono.','compra desactivada':'El restaurante aún no puede cobrar por aquí. Llama y haz tu pedido por teléfono.','unknown-item':'Hay algo en la bolsa que ya no se puede pedir. Ciérralo y revísala.','not-orderable':'Hay algo en la bolsa que ya no se puede pedir. Ciérralo y revísala.',address:'Escribe la calle y el número.','no-delivery-zone':'A ese código postal no llegamos.'};
const FOTO={pickup:'./assets/biblioteca/envases/_fotogramas/bolsa/44.webp',delivery:'./assets/biblioteca/envases/_fotogramas/restaurante/44.webp'},A_LA_VISTA=8;
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}
  n.append(...kids.flat(9).filter(k=>k!=null&&k!==false));return n;
}
const put=(root,...kids)=>root.replaceChildren(...kids.flat(9).filter(k=>k!=null&&k!==false));
const foto=m=>h('img',{src:FOTO[m],alt:'','data-m':m,decoding:'async'});
async function idioma(){
  if(!window.RestaurantIdiomas)await new Promise((ok,ko)=>{const s=h('script',{src:new URL('./dos-idiomas.js',document.baseURI).href});s.onload=ok;s.onerror=ko;document.head.append(s)});
  window.RestaurantIdiomas.add(EN);return window.RestaurantIdiomas;
}
function hoja(){const href=new URL('./pago-completo.css',document.baseURI).href;if([...document.styleSheets].some(s=>s.href===href))return Promise.resolve();
  return new Promise(ok=>{const l=h('link',{rel:'stylesheet',href});l.onload=l.onerror=ok;document.head.append(l)})}

export async function openCheckout({restaurantId,lines,locationId,codes=[],nota='',nombre='',couponsEnabled=true,fetchImpl=fetch,assign=u=>location.assign(u),onClose=()=>{},brand=window.RestaurantStudioConfig?.get?.('brand')}={}){
  document.querySelector('dialog.pc')?.remove();
  const [I]=await Promise.all([idioma(),hoja()]),T=I.t,vuelve=document.activeElement;
  const token=()=>{try{return sessionStorage.getItem('rs-customer-session')}catch{return null}};
  const post=async(path,body,headers={})=>{try{const k=token(),r=await fetchImpl(path,{method:'POST',headers:{'Content-Type':'application/json',...(k?{Authorization:'Bearer '+k}:{}),...headers},body:JSON.stringify({restaurantId,...body})});
    return {...await r.json().catch(()=>({})),status:r.status}}catch{return {status:0}}};
  const leng=()=>I.lang()==='en'?'en-GB':'es-ES',money=(m,c='EUR')=>new Intl.NumberFormat(leng(),{style:'currency',currency:c,minimumFractionDigits:m%100?2:0}).format(m/100);
  const S={paso:1,modo:'pickup',sede:null,hora:null,dia:'',mas:false,dir:{street:'',floor:'',postcode:'',notes:''},yo:{name:nombre,email:'',phone:''},ok:false,opinion:false,cupon:'',puntos:0,ops:null,q:null,aviso:''};
  const cocina=notaCocina(lines,nota);
  {const c=[...new Set(codes.map(codeOf).filter(Boolean))];if(c.length===1)S.cupon=c[0]}

  /* la marca del local, con sus colores medidos. Un papel oscuro se respeta: de noche, letra clara */
  const m=normalize(brand||{}),noche=contrast(m.paper,'#ffffff')>contrast(m.paper,'#000000'),P=palette(noche?{...m,ink:m.paper,paper:m.ink}:m,noche?'oscuro':'claro'),F=font(m.font);
  if(F.file&&!document.getElementById('pc-letra-'+F.weight+F.family.length))document.head.append(h('style',{id:'pc-letra-'+F.weight+F.family.length},face(F,new URL('./',document.baseURI).href)));
  const dlg=h('dialog',{class:'pc','aria-labelledby':'pc-t'}),lado=h('aside',{class:'pc-lado','aria-hidden':'true'}),pasos=h('ol',{class:'pc-pasos','aria-label':T('Pasos del pedido')}),rollo=h('div',{class:'pc-rollo'}),pie=h('div',{class:'pc-pie'}),mal=h('p',{class:'pc-mal',role:'alert'});
  for(const [k,v] of Object.entries({bg:P.bg,fg:P.fg,campo:P.field,apagado:P.mute,linea:P.line,borde:P.edge,marca:P.brand,'marca-borde':P.brandEdge,sobre:P.onBrand,foco:P.focus,mal:P.bad,bien:P.ok,letra:F.stack,peso:F.weight}))dlg.style.setProperty('--pc-'+k,v);
  const cierra=()=>dlg.close(),x=h('button',{type:'button',class:'pc-x','aria-label':T('Cerrar'),onclick:cierra},h('span',{'aria-hidden':'true'},'×'));
  dlg.append(lado,h('div',{class:'pc-cuerpo'},h('div',{class:'pc-cab'},pasos,x),rollo,pie));
  const suelta=I.onChange(()=>{pasos.setAttribute('aria-label',T('Pasos del pedido'));x.setAttribute('aria-label',T('Cerrar'));pinta(false)});
  dlg.addEventListener('close',()=>{suelta();dlg.remove();vuelve?.isConnected&&vuelve.focus?.();onClose()});

  const sede=()=>S.ops?.sites.find(s=>s.id===S.sede)||null,tiene=(s,k)=>k==='delivery'?!!s?.delivery:!!s?.pickup;
  const reloj=iso=>{const s=sede();try{return new Date(iso).toLocaleTimeString(leng(),{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:s?.timezone})}catch{return ''}};
  const nombreDia=d=>{const s=sede(),man=new Date(s.today+'T12:00:00Z');man.setUTCDate(man.getUTCDate()+1);return d===s.today?T('Hoy'):d===man.toISOString().slice(0,10)?T('Mañana'):new Date(d+'T12:00:00Z').toLocaleDateString(leng(),{weekday:'long',day:'numeric',timeZone:'UTC'})};
  const diaDe=iso=>sede()?.slots.find(x=>x.start===iso)?.day||sede()?.today;
  const cuando=iso=>{const d=diaDe(iso);return (d&&d!==sede()?.today?nombreDia(d)+' · ':'')+reloj(iso)};
  const platos=(lines||[]).reduce((s,l)=>s+(l.qty||0),0),cuantos=()=>platos===1?T('1 plato'):T('{n} platos',{n:platos});
  const why=d=>T(d.reason==='coupon'?CUPON[d.detail?.reason]||'No conocemos ese código.':d.reason==='coupon-used'?CUPON.used:NO[d.reason]||(d.status===0?'No hay conexión. Inténtalo de nuevo.':'No se ha podido seguir. Inténtalo de nuevo.'));
  const cuenta=()=>`/cuenta.html?r=${encodeURIComponent(restaurantId)}&vuelve=${encodeURIComponent(location.pathname+location.search)}`;

  async function opciones(){
    const r=await post('/api/quotes',{action:'pago-opciones'});S.ops=r.ok&&Array.isArray(r.sites)?r:false;if(!S.ops)return;
    const L=S.ops.sites;if(!sede())S.sede=(L.find(s=>s.id===locationId)||(L.length===1?L[0]:null))?.id||null;ajusta();
  }
  /* lo elegido, siempre dentro de lo que este local ofrece ahora */
  function ajusta(){const s=sede();if(!s)return;if(!tiene(s,S.modo))S.modo=tiene(s,'pickup')?'pickup':'delivery';if(S.hora&&!s.slots.some(x=>x.start===S.hora))S.hora=null;if(!s.slots.some(x=>x.day===S.dia))S.dia=s.slots[0]?.day||''}

  /* una pieza: las casillas guardan lo escrito, y un fallo se dice al lado y se lleva el foco */
  const casilla=(obj,k,nombre,o={})=>{const id='pc-'+k,i=h('input',{id,type:o.type||'text',autocomplete:o.auto||'off',maxlength:o.max||120,inputmode:o.mode,placeholder:o.ph?T(o.ph):null,'aria-describedby':o.nota?id+'-n':null});i.value=obj[k];
    i.addEventListener('input',()=>{obj[k]=i.value;if(i.hasAttribute('aria-invalid')){i.removeAttribute('aria-invalid');mal.textContent=''}});
    return h('label',{class:'pc-c'+(o.medio?' medio':''),for:id},T(nombre),i,o.nota?h('span',{class:'pc-nota',id:id+'-n',style:'font-weight:400'},T(o.nota)):null)};
  const falla=(k,t)=>{mal.textContent=T(t);const i=dlg.querySelector('#pc-'+k);if(i){if(i.type!=='checkbox')i.setAttribute('aria-invalid','true');i.focus()}return false};
  const seguir=(t,k)=>h('button',{type:'submit',class:'pc-si','data-pc':k,form:'pc-f'},T(t));
  const ocupado=(b,t)=>{const antes=b.textContent;b.disabled=true;b.setAttribute('aria-busy','true');b.textContent=T(t);return ()=>{b.disabled=false;b.removeAttribute('aria-busy');b.textContent=antes}};
  const radio=(name,valor,sel,pon,dentro,cls='')=>{const i=h('input',{type:'radio',name,value:valor});i.checked=sel;i.addEventListener('change',()=>pon(valor));return h('label',{class:'pc-op '+cls},i,dentro)};
  const titulo=t=>h('h2',{id:'pc-t',tabindex:'-1'},T(t));

  function cabeza(){
    put(pasos,['Cómo y cuándo','Tus datos','Pagar'].map((t,i)=>h('li',{},i+1<S.paso?h('button',{type:'button','data-paso':i+1,onclick:()=>va(i+1)},T(t)):h('span',{'aria-current':i+1===S.paso?'step':null},T(t)))));
    lado.dataset.modo=S.modo;if(!lado.firstChild)lado.append(h('strong',{},m.name),foto('pickup'),foto('delivery'),h('div',{}));
    put(lado.lastChild,h('b',{},T(S.modo==='delivery'?'Te lo llevamos a casa':'Se recoge en el local')),cuantos());
  }
  const pinta=(foco=true)=>{const a=rollo.scrollTop,id=!foco&&dlg.contains(document.activeElement)?document.activeElement.id:'';mal.textContent='';cabeza();[paso1,paso2,paso3][S.paso-1]();rollo.scrollTop=foco?0:a;if(foco)dlg.querySelector('#pc-t')?.focus({preventScroll:true});else if(id)document.getElementById(id)?.focus({preventScroll:true})};
  const va=n=>{S.paso=n;pinta()};
  const form=(fn,...k)=>h('form',{id:'pc-f',class:'pc-paso',novalidate:true,onsubmit:e=>{e.preventDefault();const b=pie.querySelector('.pc-si');if(b&&!b.disabled)fn(b)}},...k);

  /* ---------- 1 · cómo y cuándo ---------- */
  function paso1(){
    if(S.ops===null){put(rollo,h('div',{class:'pc-paso'},titulo('¿Cómo lo quieres?'),h('div',{class:'pc-espera',role:'status'},h('span',{class:'pc-nota'},T('Cargando las horas…')),h('i'),h('i'))));put(pie);pie.hidden=true;return}
    pie.hidden=false;
    if(!S.ops){put(rollo,h('div',{class:'pc-paso'},titulo('¿Cómo lo quieres?'),h('p',{class:'pc-aviso'},T('No hemos podido cargar las horas. Mira tu conexión.'))));
      put(pie,h('button',{type:'button',class:'pc-si','data-pc':'otra',onclick:async e=>{ocupado(e.currentTarget,'Cargando las horas…');await opciones();pinta()}},T('Probar otra vez')));return}
    const L=S.ops.sites.filter(s=>s.pickup||s.delivery),s=sede(),k=[];
    if(!L.length){put(rollo,h('div',{class:'pc-paso'},titulo('¿Cómo lo quieres?'),h('p',{class:'pc-aviso'},T('Este local no acepta pedidos por aquí ahora.'))));pie.hidden=true;return}
    if(L.length>1)k.push(h('fieldset',{},h('legend',{},T('¿En qué local?')),h('div',{class:'pc-modos'},L.map(z=>radio('pc-sede',z.id,z.id===S.sede,v=>{S.sede=v;S.hora=null;S.dia='';S.mas=false;ajusta();pinta(false);dlg.querySelector(`[name=pc-sede][value="${v}"]`)?.focus({preventScroll:true})},h('span',{class:'pc-carta',style:'grid-template-rows:1fr'},h('span',{},h('b',{},z.name),z.address?h('small',{},z.address):null)))))));
    if(s){
      const tarifa=s.delivery?s.delivery.feeMinor?T('Entrega a domicilio: {v}',{v:money(s.delivery.feeMinor,s.currency)}):T('Entrega a domicilio gratis'):'',donde=s.address||T('En el local');
      if(s.pickup&&s.delivery)k.push(h('div',{class:'pc-modos',role:'radiogroup','aria-label':T('¿Cómo lo quieres?')},[['pickup','Lo recojo',donde],['delivery','Me lo traéis',tarifa]].map(([v,t,n])=>radio('pc-modo',v,S.modo===v,w=>{S.modo=w;pinta(false);dlg.querySelector(`[name=pc-modo][value=${w}]`)?.focus({preventScroll:true})},h('span',{class:'pc-carta'},h('i',{'aria-hidden':'true'},foto(v)),h('span',{},h('b',{},T(t)),h('small',{},n)))))));
      else k.push(h('div',{class:'pc-uno'},h('i',{'aria-hidden':'true'},foto(S.modo)),h('span',{},h('b',{},T(S.modo==='delivery'?'Te lo llevamos a casa':'Se recoge en el local')),h('small',{},S.modo==='delivery'?tarifa:s.address||s.name))));
      if(S.modo==='delivery')k.push(h('div',{},h('h3',{},T('¿Dónde te lo llevamos?')),h('div',{class:'pc-campos'},casilla(S.dir,'street','Calle y número',{auto:'street-address'}),casilla(S.dir,'postcode','Código postal',{auto:'postal-code',mode:'numeric',max:5,medio:true}),casilla(S.dir,'floor','Piso y puerta (opcional)',{auto:'address-line2',medio:true}),casilla(S.dir,'notes','Para quien lo lleva (opcional)',{ph:'El timbre, el portal…'}))));
      k.push(horas(s));
    }
    const club=S.ops.club;if(club&&!club.session)k.push(h('p',{class:'pc-nota'},T('¿Eres del club? Entra antes y usa tus puntos.'),' ',h('a',{href:cuenta(),'data-pc':'entrar'},T('Entrar en mi cuenta')),'. ',T('Lo que tienes en la bolsa te espera.')));
    put(rollo,form(sigue1,titulo('¿Cómo lo quieres?'),S.aviso?h('p',{class:'pc-aviso',role:'alert'},S.aviso):null,k));
    put(pie,mal,seguir('Seguir','seguir'));pie.querySelector('.pc-si').disabled=!s||!s.slots.length;
  }
  function horas(s){
    if(s.vuelve)return h('p',{class:'pc-aviso'},T('La cocina va llena y ahora no entran más pedidos. Prueba otra vez a las {h}.',{h:s.vuelve}));
    if(!s.slots.length)return h('p',{class:'pc-aviso'},T('Ahora no quedan horas para pedir. Prueba más tarde o llama al local.'));
    const dias=[...new Set(s.slots.map(x=>x.day))],pr=s.slots[0],otras=s.slots.filter(x=>x.day===S.dia),lista=S.mas||otras.findIndex(x=>x.start===S.hora)>=A_LA_VISTA?otras:otras.slice(0,A_LA_VISTA);
    const pon=(v,sel)=>{S.hora=v;S.aviso='';if(sel)pinta(false)};
    const box=h('fieldset',{},h('legend',{},T('¿Para cuándo?')),
      h('div',{class:'pc-horas'},radio('pc-hora','',!S.hora,()=>pon(null),h('span',{class:'pc-hora'},h('span',{},T('Lo antes posible')),h('span',{},pr.day===s.today?T('sobre las {h}',{h:reloj(pr.start)}):cuando(pr.start))),'pc-pronto')),
      dias.length>1?h('div',{class:'pc-dias',role:'radiogroup','aria-label':T('¿Para cuándo?')},dias.map(d=>radio('pc-dia',d,d===S.dia,v=>{S.dia=v;S.mas=false;pinta(false);dlg.querySelector(`[name=pc-dia][value="${v}"]`)?.focus({preventScroll:true})},h('span',{class:'pc-hora'},nombreDia(d))))):null,
      h('div',{class:'pc-horas'},lista.map(x=>radio('pc-hora',x.start,S.hora===x.start,v=>pon(v),h('span',{class:'pc-hora'},reloj(x.start))))),
      lista.length<otras.length?h('button',{type:'button',class:'pc-otra','data-pc':'mas',onclick:()=>{S.mas=true;const v=otras[A_LA_VISTA].start;pinta(false);dlg.querySelector(`[value="${v}"]`)?.focus()}},T('Ver más horas')):null);
    return box;
  }
  async function sigue1(b){
    mal.textContent='';
    if(S.modo==='delivery'){
      if(!S.dir.street.trim())return falla('street','Escribe la calle y el número.');if(!/^\d{5}$/.test(S.dir.postcode.trim()))return falla('postcode','Son cinco números.');
      const fin=ocupado(b,'Calculando…'),r=await post('/api/quotes',{action:'pago-opciones',cp:S.dir.postcode.trim()});fin();
      if(!r.ok){mal.textContent=why(r);return}if(!r.reparten?.includes(S.sede))return falla('postcode',sede().pickup?'A ese código postal no llegamos. Puedes recogerlo en el local.':'A ese código postal no llegamos.');
    }
    S.aviso='';va(2);
  }

  /* ---------- 2 · tus datos ---------- */
  function paso2(){
    const v=(k,id,t)=>{const i=h('input',{type:'checkbox',id:'pc-'+id});i.checked=S[k];i.addEventListener('change',()=>{S[k]=i.checked;mal.textContent=''});return h('label',{class:'pc-v',for:'pc-'+id},i,h('span',{},T(t)))};
    put(rollo,form(sigue2,titulo('¿A nombre de quién?'),
      h('div',{class:'pc-campos',style:'margin:0'},casilla(S.yo,'name','Nombre',{auto:'name',max:80}),casilla(S.yo,'email','Correo',{type:'email',auto:'email',mode:'email',nota:'Ahí te mandamos el recibo y cómo va tu pedido.'}),casilla(S.yo,'phone','Teléfono (opcional)',{type:'tel',auto:'tel',max:30,nota:'Por si no te encuentran.'})),
      h('div',{},v('ok','terms','Acepto que el restaurante use estos datos para preparar y entregar mi pedido.'),v('opinion','review','Opcional: pedidme opinión por correo cuando reciba el pedido.'))));
    put(pie,mal,seguir('Ver el total','total'));
  }
  async function sigue2(b){
    mal.textContent='';const y=S.yo;
    if(!y.name.trim())return falla('name','Escribe tu nombre.');if(!y.email.trim())return falla('email','Escribe tu correo.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(y.email.trim()))return falla('email','Revisa el correo.');
    if(!S.ok)return falla('terms','Marca la casilla para poder preparar tu pedido.');
    const fin=ocupado(b,'Calculando…'),r=await presupuesto();fin();if(r.ok){S.aviso=S.hora&&r.quote.slot!==S.hora?T('La hora que elegiste se acaba de llenar. Te proponemos las {h}.',{h:cuando(r.quote.slot)}):'';return va(3)}
    /* un cupón guardado en la bolsa que ya no vale no corta el paso: se quita y se dice */
    if(r.reason==='coupon'&&S.cupon){const t=why(r);S.cupon='';const z=await presupuesto();if(z.ok){S.aviso=t;return va(3)}}
    mal.textContent=why(r);if(['address','no-delivery-zone','no-slot','paused'].includes(r.reason)){S.aviso=why(r);await opciones();va(1)}
  }

  /* ---------- 3 · el total ---------- */
  const contacto=()=>({name:S.yo.name.trim(),email:S.yo.email.trim(),...(S.yo.phone.trim()?{phone:S.yo.phone.trim()}:{}),...(S.opinion?{reviewConsent:true}:{})});
  /* cada cambio, un presupuesto nuevo del servidor. Solo cuenta la última respuesta */
  let vez=0;
  async function presupuesto(){
    const n=++vez,r=await post('/api/quotes',{action:'create',locationId:S.sede,mode:S.modo,...(S.hora?{slot:S.hora}:{}),...(S.cupon?{coupon:S.cupon}:{}),...(S.puntos?{points:S.puntos}:{}),lines:serverLines(lines),...(cocina?{kitchenNote:cocina}:{}),contact:contacto(),
      ...(S.modo==='delivery'?{address:Object.fromEntries(Object.entries(S.dir).map(([k,v])=>[k,v.trim()]).filter(([,v])=>v))}:{})});
    if(n!==vez)return {ok:false,vieja:true};
    if(r.ok&&r.quote){S.q=r.quote;return r}return {...r,ok:false};
  }
  async function prueba(cambio,foco){
    const antes={cupon:S.cupon,puntos:S.puntos};Object.assign(S,cambio);const b=pie.querySelector('.pc-si');b.disabled=true;dlg.querySelector('.pc-paso')?.setAttribute('aria-busy','true');
    let r=await presupuesto();if(r.vieja)return r;
    if(!r.ok&&r.status===401){S.puntos=0;S.ops.club={...S.ops.club,session:false,balance:null};S.aviso=T('Tu sesión ha caducado. Entra otra vez para usar los puntos.');r=await presupuesto()}
    else if(!r.ok&&r.reason==='points-balance'){S.ops.club.balance=r.balance;S.puntos=0;S.aviso=T('Tus puntos han cambiado. Míralo antes de pagar.');r=await presupuesto()}
    else if(!r.ok&&r.reason==='points-limit'){S.puntos=Math.min(S.puntos,r.max||0);r=await presupuesto()}
    if(!r.ok)Object.assign(S,antes);
    pinta(false);(typeof foco==='string'?dlg.querySelector(foco):null)?.focus({preventScroll:true});return r;
  }
  function club(b){
    const c=S.ops.club,R=c?.redeem;if(!c)return null;
    if(!c.session)return h('section',{class:'pc-club','data-club':'fuera'},h('p',{},T('¿Eres del club? Entra antes y usa tus puntos.'),' ',T('Lo que tienes en la bolsa te espera.')),h('a',{class:'pc-b',href:cuenta(),'data-pc':'entrar'},T('Entrar en mi cuenta')));
    if(c.balance===null)return null;
    const v=money(R.valueMinor),tit=h('h3',{},T('Tienes {n} puntos',{n:I.number(c.balance)}));
    if(c.balance<R.points)return h('section',{class:'pc-club','data-club':'faltan'},tit,h('div',{class:'pc-barra','aria-hidden':'true'},h('i',{style:`width:${Math.max(4,c.balance/R.points*100)}%`})),h('p',{},T('Te faltan {n} para tener {v} de descuento.',{n:I.number(R.points-c.balance),v})));
    const cabe=maxPointBlocks({...b,totalMinor:b.totalMinor+(b.pointsMinor||0)},R.valueMinor),max=Math.min(cabe,Math.floor(c.balance/R.points));
    if(!max)return h('section',{class:'pc-club','data-club':'pequeno'},tit,h('p',{},T('Este pedido es pequeño para usar puntos.')));
    const bot=(d,t,s)=>h('button',{type:'button','data-pc':d>0?'mas-puntos':'menos-puntos','aria-label':T(t),disabled:d>0?S.puntos>=max:S.puntos<=0,onclick:()=>prueba({puntos:S.puntos+d,aviso:''},S.puntos+d<=0?'[data-pc=mas-puntos]':S.puntos+d>=max?'[data-pc=menos-puntos]':d>0?'[data-pc=mas-puntos]':'[data-pc=menos-puntos]')},h('span',{'aria-hidden':'true'},s));
    return h('section',{class:'pc-club','data-club':'dentro'},tit,h('p',{},T('Cada {p} puntos son {v} menos.',{p:I.number(R.points),v})),
      h('div',{class:'pc-mas'},bot(-1,'Usar menos puntos','−'),h('output',{'aria-live':'polite'},S.puntos?[T('{v} menos',{v:money(S.puntos*R.valueMinor)}),h('small',{},T('Gastas {n} puntos',{n:I.number(S.puntos*R.points)}))]:T('Sin usar puntos')),bot(1,'Usar más puntos','+')),
      S.puntos?h('p',{},T('Si al final no pagas, vuelven a tu cuenta en poco más de una hora.')):null,S.puntos&&S.puntos===cabe&&cabe<Math.floor(c.balance/R.points)?h('p',{},T('En este pedido no caben más.')):null);
  }
  function paso3(){
    const q=S.q,b=q.breakdown,c=q.currency,eur=v=>money(v,c),dl=q.mode==='delivery',s=sede();
    const fila=(izq,der,cls)=>h('li',{class:cls},h('span',{},izq),h('span',{},der)),menos=v=>'−'+eur(v);
    let ab=null;
    if(couponsEnabled||S.cupon){const i={c:S.cupon},m2=h('p',{class:'pc-mal',role:'alert'}),cs=casilla(i,'c','¿Tienes un cupón?',{max:64}),inp=cs.querySelector('input');
      const pon=async()=>{m2.textContent='';const v=S.cupon?'':codeOf(i.c);if(!S.cupon&&!v){m2.textContent=T('Escribe el código.');inp.focus();return}const r=await prueba({cupon:v,aviso:''},v?'[data-pc=cupon]':'#pc-c');if(!r.ok&&!r.vieja){const n=dlg.querySelector('.pc-cupon');n.querySelector('input').value=i.c;n.querySelector('.pc-mal').textContent=why(r);n.querySelector('input').focus()}};
      inp.readOnly=!!S.cupon;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pon()}});ab=h('div',{class:'pc-cupon'},cs,h('button',{type:'button','data-pc':'cupon',onclick:pon},T(S.cupon?'Quitar':'Aplicar')),m2)}
    put(rollo,form(paga,titulo('Tu pedido'),S.aviso?h('p',{class:'pc-aviso',role:'alert'},S.aviso):null,
      h('div',{class:'pc-datos'},
        h('div',{},h('div',{},h('span',{class:'pc-nota'},T(dl?'Entrega':'Recogida')),h('b',{'data-pc':'hora'},cuando(q.slot)),h('span',{},dl?[q.address?.street,q.address?.floor,q.address?.postcode].filter(Boolean).join(', '):s?.address||s?.name||'')),h('button',{type:'button','data-pc':'cambia-1','aria-label':T('Cambiar la hora o la entrega'),onclick:()=>va(1)},T('Cambiar'))),
        h('div',{},h('div',{},h('b',{},q.contact?.name),h('span',{},[q.contact?.email,q.contact?.phone].filter(Boolean).join(' · '))),h('button',{type:'button','aria-label':T('Cambiar tus datos'),onclick:()=>va(2)},T('Cambiar'))),
        cocina?h('div',{},h('div',{},h('div',{class:'pc-nota'},T('Nota para cocina')),h('div',{'data-pc':'nota'},cocina))):null),
      club(b),ab,
      h('div',{},h('ul',{class:'pc-l'},(q.lines||[]).map(l=>fila(l.qty+' × '+l.name,eur(l.totalMinor??l.unitMinor*l.qty))),
        b.deliveryMinor?fila(T('Entrega'),eur(b.deliveryMinor)):null,b.discountMinor?fila(T('Descuento {c}',{c:b.applied?.[0]?.code||''}),menos(b.discountMinor),'menos'):null,b.pointsMinor?fila(T('Puntos del club'),menos(b.pointsMinor),'menos'):null),
        h('p',{class:'pc-total'},h('span',{},T('Total')),h('b',{'data-oc-total':'','aria-live':'polite'},eur(b.totalMinor)))),
      h('p',{class:'pc-nota'},T('El pago se hace en la página segura de Stripe, en la cuenta del restaurante.'))));
    put(pie,mal,h('button',{type:'submit',form:'pc-f',class:'pc-si','data-pc':'pagar'},T('Pagar {v}',{v:eur(b.totalMinor)})));
  }
  async function paga(b){
    mal.textContent='';const fin=ocupado(b,'Abriendo el pago…');
    const repasa=async t=>{const r=await presupuesto();if(r.ok){S.aviso=T(t);pinta();return true}return false};
    try{assign((await pagar({post,quote:S.q,contact:contacto()})).url)}
    catch(e){
      const d=e.d||{status:0};fin();
      if(e.paso==='confirmar'){
        if(d.reason==='changed'&&d.quote?.digest){S.q=d.quote;S.aviso=S.hora&&d.quote.slot!==S.hora?T('La hora que elegiste se acaba de llenar. Te proponemos las {h}.',{h:cuando(d.quote.slot)}):T('El pedido ha cambiado mientras lo mirabas. Revisa el total antes de pagar.');return pinta()}
        if(d.status===410&&await repasa('Ha pasado un rato: hemos vuelto a mirar el precio y la hora.'))return;
        if(d.status===401){S.puntos=0;S.ops.club={...S.ops.club,session:false,balance:null};if(await repasa('Tu sesión ha caducado. Entra otra vez para usar los puntos.'))return}
        if(['points-balance','points-limit'].includes(d.reason)){S.puntos=0;if(d.balance!=null)S.ops.club.balance=d.balance;if(await repasa('Tus puntos han cambiado. Míralo antes de pagar.'))return}
        if(['slot-full','no-slot','paused'].includes(d.reason)){S.hora=null;await opciones();S.aviso=why(d);return va(1)}
        if(['coupon','coupon-used'].includes(d.reason)){S.cupon='';if(await repasa(d.reason==='coupon'?CUPON[d.detail?.reason]||CUPON.unknown:CUPON.used))return}
      }
      mal.textContent=why(d);
    }
  }

  document.body.append(dlg);pinta(false);dlg.showModal();dlg.querySelector('#pc-t')?.focus({preventScroll:true});
  opciones().then(()=>{if(dlg.isConnected&&S.paso===1)pinta()});
  return dlg;
}
