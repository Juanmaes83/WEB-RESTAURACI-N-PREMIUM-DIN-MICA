/* FS14 · «Mi cuenta» del cliente (cuenta.html?r=<restaurante>). Entrar con enlace por correo (Supabase Auth, sin
   contraseña). Ver pedidos, corregir datos, consentimientos (cada uno aparte y revocable), descargar mis datos y
   borrar la cuenta. Al cerrar sesión no queda nada del perfil en el navegador.
   M09 (dormido salvo M09_TEST, nunca en Producción): «Repetir» en cada pedido. Se revisa con la carta publicada HOY
   (precio, si se puede pedir, alérgenos; commerce/repeat-order.mjs) y lo que se puede pedir va a la bolsa de la carta.
   C5 (dormido salvo SELLOS_TEST): la tarjeta de sellos encima de los pedidos (docs/TARJETA-DE-SELLOS.md).
   C38 (dormido salvo SELLOS_TEST y CLUB_ALTA_QR_TEST): la tarjeta del socio del QR, sin cuenta (docs/SOCIOS-DEL-QR.md).
   C6 (dormido salvo JUEGOS_TEST): la ruleta, el rasca o el sorteo debajo de la tarjeta (docs/JUEGOS-DEL-CLUB.md).
   F2 (dormido salvo CARNE_TEST, nunca en Producción): el carné vivo arriba y la página también en inglés (docs/CARNE-VIVO.md). */
import {menuFromConfig,rebuildOrder,addToBag} from './commerce/repeat-order.mjs';
const loadScript=(src,name)=>window[name]?Promise.resolve(window[name]):new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;
  s.onload=()=>window[name]?ok(window[name]):ko(new Error(name));s.onerror=ko;document.head.append(s)});
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const put=(root,...kids)=>root.replaceChildren(...kids.flat().filter(k=>k!=null&&k!==false));
let I=null;const T=(s,v)=>I?I.t(s,v):v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s,loc8=()=>I?.lang()==='en'?'en-GB':'es-ES';
const money=(m,c)=>{try{return (m/100).toLocaleString(loc8(),{style:'currency',currency:c||'EUR'})}catch{return ''}};
const day=iso=>{try{return new Date(iso).toLocaleDateString(loc8(),{day:'numeric',month:'short',year:'numeric'})}catch{return ''}};
const KEY='rs-customer-session';
const CONSENTS=[['marketing-email','Quiero recibir novedades y promociones por correo'],['marketing-whatsapp','Quiero recibir novedades por WhatsApp'],
  ['sync-saved','Guardar mis platos favoritos en mi cuenta (para verlos en otros dispositivos)']];

/* interruptor del servidor: apagado o sin respuesta, la página es la de siempre y no se carga nada más */
const brandAsk=(rid,f)=>rid?f('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'carne-status'})}).then(r=>r.json()).then(j=>j?.enabled===true&&'name' in j?{name:j.name||'',accent:j.accent||null}:null).catch(()=>null):Promise.resolve(null);
const stampsAsk=(rid,f)=>rid?f('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'sellos-status'})}).then(r=>r.json()).then(j=>j?.enabled===true&&j.ready===true?{name:j.name||'',accent:j.accent||null,...(j.socios===true?{socios:true}:{})}:null).catch(()=>null):Promise.resolve(null);
/* C6: se pregunta aunque hoy no haya juego, porque puede quedar un premio por recoger */
const gamesAsk=(rid,f)=>rid?f('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'juegos-status'})}).then(r=>r.json()).then(j=>j?.enabled===true&&'ready' in j?{name:j.name||'',accent:j.accent||null}:null).catch(()=>null):Promise.resolve(null);
export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,storage=sessionStorage,bagStorage=globalThis.localStorage,assign=u=>location.assign(u)}={}){
  const rid=/^[0-9a-f-]{36}$/i.test(new URLSearchParams(loc.search).get('r')||'')?new URLSearchParams(loc.search).get('r'):'';
  const status=h('p',{class:'status',role:'status'});
  const say=(t,state='')=>{status.textContent=t;status.dataset.state=state};
  /* C10: se vino desde el pago (?vuelve=/ruta de esta misma web); lo de fuera no se enlaza */
  const vuelve=(()=>{const v=new URLSearchParams(loc.search).get('vuelve')||'';try{const u=new URL(v,loc.origin);return v.startsWith('/')&&u.origin===loc.origin&&!u.pathname.startsWith('//')?u.pathname+u.search:''}catch{return ''}})();
  const volver=()=>vuelve?h('a',{class:'btn','data-volver':'',href:vuelve},T('Volver a tu pedido')):null;
  /* vuelta del enlace del correo: #access_token=… (se guarda solo en esta pestaña y se quita del URL) */
  const frag=new URLSearchParams(String(loc.hash||'').slice(1));
  if(frag.get('access_token')){try{storage.setItem(KEY,frag.get('access_token'))}catch{}try{history.replaceState(null,'',loc.pathname+loc.search)}catch{}}
  const token=()=>{try{return storage.getItem(KEY)}catch{return null}};
  const api=async body=>{const mine=token(),r=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+mine},body:JSON.stringify({restaurantId:rid,...body})}),d={...await r.json().catch(()=>({})),status:r.status};
    /* llegó tarde: ya se salió o se entró con otra cuenta. Lo de la cuenta anterior no se pinta */
    return token()===mine?d:new Promise(()=>{})};
  /* F2: el carné. Se borra (dibujo y datos) antes de pintar cualquier otra pantalla */
  let carne=null,brand=null,Carne=null,again=()=>{};
  /* C5: la tarjeta de sellos. Lo último visto se guarda solo mientras dura esta sesión */
  let Games=null,gamesBrand=null,games=null;
  let Stamps=null,stampsBrand=null,stamps=null,seen=null,Socio=null;
  const wipe=()=>{carne?.destroy();carne=null;if(stamps){seen=stamps.state();stamps.destroy();stamps=null}if(games){games.destroy();games=null}};
  const typed=()=>Object.fromEntries([...root.querySelectorAll('input[id]:not([type=checkbox])')].map(i=>[i.id,i.value])),bar=()=>I?h('div',{class:'cv-idioma'},I.picker()):null;
  const draw=()=>{const w=typed();again();for(const [k,x] of Object.entries(w)){const i=document.getElementById(k);if(i)i.value=x}document.title=T('Mi cuenta')};
  const wake=i=>{if(!I){I=i;I.onChange(draw)}draw()};
  const awake=Promise.all([brandAsk(rid,fetchImpl).then(async v=>{if(!v)return;const m=await import('./carne.mjs'),i=await m.idiomas();Carne=m;brand=v;wake(i)}).catch(()=>{}),
    stampsAsk(rid,fetchImpl).then(async v=>{if(!v)return;const m=await import('./sellos.mjs'),i=await m.idiomas();if(v.socios){Socio=await import('./socio-qr.mjs');i.add(Socio.EN)}Stamps=m;stampsBrand=v;wake(i)}).catch(()=>{}),
    gamesAsk(rid,fetchImpl).then(async v=>{if(!v)return;const m=await import('./juegos.mjs'),i=await m.idiomas();Games=m;gamesBrand=v;wake(i)}).catch(()=>{})]);
  if(!rid){put(root,h('h1',{},'Mi cuenta'),h('p',{},'Falta el restaurante en el enlace.'));return Promise.resolve()}
  /* M09: interruptor del servidor; si falla o está apagado, no hay botón */
  let m09=false;
  const m09Ready=fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'m09-status'})})
    .then(r=>r.json()).then(j=>{m09=j?.enabled===true;paintRepeat()}).catch(()=>{});
  let ordersById=new Map();
  function paintRepeat(){
    if(!m09)return;
    for(const li of root.querySelectorAll('[data-order-ref]')){
      const o=ordersById.get(li.dataset.orderRef);
      if(!o||!Array.isArray(o.lines)||!o.lines.length||li.querySelector('[data-repeat]'))continue;
      const b=h('button',{type:'button',class:'ghost','data-repeat':o.ref,'aria-label':'Repetir el pedido '+o.ref},'Repetir');
      b.onclick=()=>repeat(o,li);li.append(b);
    }
  }
  async function repeat(o,li){
    root.querySelector('[data-repeat-panel]')?.remove();
    const panel=h('section',{class:'card','data-repeat-panel':o.ref,'aria-labelledby':'rep-title'},h('h3',{id:'rep-title'},'Repetir '+o.ref),h('p',{class:'note'},'Mirando la carta de hoy…'));
    li.after(panel);panel.scrollIntoView?.({block:'nearest'});
    try{
      const [r,P,OM,{buildCatalog}]=await Promise.all([
        fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'site'})}).then(x=>x.json()),
        loadScript('./project-model.js','RestaurantProjectModel'),loadScript('./class32-order-model.js','RestaurantOrderModel'),import('./commerce/catalog.mjs')]);
      if(!r?.ok||!r.snapshot)throw new Error('site');
      const config=P.toRuntime(r.snapshot).config||{};
      const plan=rebuildOrder(o,menuFromConfig(config,{buildCatalog,orderModel:OM}));
      const cur=plan.currency;
      const rows=plan.lines.map(l=>h('li',{'data-repeat-line':l.id,'data-state':l.state},
        h('span',{},h('strong',{},l.qty+' × '+l.name),
          l.unitMinor!=null?' · '+money(l.unitMinor*l.qty,cur)+' hoy':null,
          l.fromMinor!=null?h('span',{class:'was'},' (antes '+money(l.fromMinor,cur)+' la unidad, hoy '+money(l.unitMinor,cur)+')'):null),
        l.note?h('span',{class:'note'},l.note):null,
        l.options?h('span',{class:'note'},'Tiene opciones: elígelas de nuevo en la bolsa.'):null,
        l.allergens?h('span',{class:'note','data-allergens':l.allergens.confirmed?'ok':'ask'},(l.allergens.confirmed?'Alérgenos hoy: ':'')+l.allergens.text):null));
      const go=h('button',{type:'button','data-repeat-go':''},'Llevar a la bolsa');
      go.onclick=()=>{
        try{addToBag(bagStorage,config.brand?.name,plan.bag,OM.lineKey)}catch{say('No se pudo preparar la bolsa en este navegador.','bad');return}
        assign('/?restaurantSite='+encodeURIComponent(rid));
      };
      const cancel=h('button',{type:'button',class:'ghost'},'Cancelar');cancel.onclick=()=>panel.remove();
      put(panel,h('h3',{id:'rep-title'},'Repetir '+o.ref),
        h('p',{},'Con los precios y los alérgenos de hoy, no los de la otra vez.'),
        h('ul',{class:'orders'},rows),
        plan.repeatable?[h('p',{'data-repeat-total':''},h('strong',{},'Total estimado hoy: '+money(plan.totalMinor,cur)),plan.left?' · '+plan.left+(plan.left===1?' plato no entra':' platos no entran'):''),
          h('p',{class:'note'},'El restaurante calcula el precio final al pedir. En la bolsa puedes cambiar cantidades, opciones y extras.'),h('div',{class:'row'},go,cancel)]
          :[h('p',{'data-repeat-none':plan.ordering?'nothing':'ordering-off'},plan.ordering?'Nada de este pedido se puede pedir hoy online.'
              :'Este restaurante no admite pedidos desde la web ahora. Puedes pedir lo mismo en el local: arriba tienes los precios y los alérgenos de hoy.'),
            h('div',{class:'row'},cancel)]);
    }catch{put(panel,h('h3',{id:'rep-title'},'Repetir '+o.ref),h('p',{},'No se pudo cargar la carta de hoy. Inténtalo más tarde.'))}
  }

  function login(){
    const kept=again===login&&!token()?stamps?.state()||seen:null;wipe();seen=kept;again=login;
    const email=h('input',{type:'email',id:'acc-email',required:'',autocomplete:'email',placeholder:T('tu@correo.com')});
    const f=h('form',{},h('label',{for:'acc-email'},T('Tu correo')),email,h('button',{type:'submit'},T('Enviarme el enlace')));
    f.onsubmit=async e=>{e.preventDefault();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){say(T('Revisa el correo.'),'bad');email.focus();return}
      say(T('Enviando…'));
      try{
        const cfg=await (await fetchImpl('/api/restaurant-preview-config')).json();
        const r=await fetchImpl(cfg.url+'/auth/v1/otp',{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.key},
          body:JSON.stringify({email:email.value.trim(),create_user:true,options:{emailRedirectTo:loc.origin+loc.pathname+loc.search}})});
        if(!r.ok)throw new Error(r.status===429?'limit':'otp');
        const to=email.value.trim();again=()=>put(root,bar(),h('h1',{},T('Revisa tu correo')),h('p',{},T('Te hemos enviado un enlace a {c}. Ábrelo en este dispositivo para entrar.',{c:to})),
          h('p',{class:'note'},T('Si no llega en unos minutos, mira en «Spam» o vuelve a pedirlo.')));again();
      }catch(e){say(T(e.message==='limit'?'Has pedido varios enlaces seguidos. Espera unos minutos.':'No se pudo enviar el enlace. Inténtalo de nuevo.'),'bad')}};
    /* C38: quien se hizo socio con el QR ve primero su tarjeta; entrar en la cuenta es lo siguiente */
    const club=Socio&&Stamps?Socio.guest({rid,storage:bagStorage,fetchImpl,I,onleft:t=>{login();say(t,'ok')}}):null;
    put(root,bar(),h('h1',{},T('Mi cuenta')),club?.node,club?h('h2',{},T('Entra en tu cuenta')):null,club?h('p',{},T('Con tu cuenta sumas puntos con cada pedido y no pierdes la tarjeta si cambias de móvil. Tus visitas de aquí se pueden pasar.')):null,h('p',{},T('Entra sin contraseña: te enviamos un enlace a tu correo.')),f,status,volver(),
      h('p',{class:'note'},T('Usamos tu correo para mostrarte tus pedidos en este restaurante. Puedes descargar o borrar tus datos cuando quieras.')),deviceCard());
    if(club)stamps=club.mount(Stamps,stampsBrand,seen);
  }

  /* el carné del alta por QR vive en este móvil, no en una cuenta: solo se ofrece sin sesión y no se abre solo */
  function deviceCard(){
    if(!Carne)return null;const key='club-qr:'+rid;let m=null;try{m=JSON.parse(bagStorage.getItem(key)||'null')}catch{}
    if(!/^[0-9A-F]{12}$/.test(m?.code||''))return null;
    const spot=h('div',{}),see=h('button',{type:'button',class:'ghost'},T('Ver el carné')),drop=h('button',{type:'button',class:'ghost'},T('Quitarlo de este móvil'));
    see.onclick=()=>{if(carne){wipe();see.textContent=T('Ver el carné');return}carne=Carne.mount(spot,{brand,code:m.code.replace(/(.{4})(?=.)/g,'$1-'),I});see.textContent=T('Guardar el carné')};
    drop.onclick=()=>{try{bagStorage.removeItem(key)}catch{}login();say(T('Carné quitado de este móvil.'),'ok')};
    return h('section',{'data-carne-movil':''},h('h2',{},T('En este móvil hay un carné del club')),h('div',{class:'row'},see,drop),spot);
  }

  function profile(me){
    wipe();again=()=>profile(me);
    const name=h('input',{type:'text',id:'acc-name',maxlength:'80',value:me.profile.name||'',autocomplete:'name'});
    const phone=h('input',{type:'tel',id:'acc-phone',maxlength:'30',value:me.profile.phone||'',autocomplete:'tel'});
    const data=h('form',{},h('label',{for:'acc-name'},T('Nombre')),name,h('label',{for:'acc-phone'},T('Teléfono (opcional)')),phone,h('button',{type:'submit',class:'ghost'},T('Guardar cambios')));
    data.onsubmit=async e=>{e.preventDefault();const r=await api({action:'me-update',patch:{name:name.value,phone:phone.value}});
      if(r.ok){render(r.me);say(T('Datos guardados.'),'ok')}else say(T(r.reason==='phone'?'Revisa el teléfono.':'No se pudo guardar.'),'bad')};
    const consents=CONSENTS.map(([k,label])=>{const cb=h('input',{type:'checkbox',id:'acc-c-'+k,'data-consent':k,...(me.consents?.[k]?{checked:''}:{})});
      cb.onchange=async()=>{const r=await api({action:'me-update',patch:{consents:{[k]:cb.checked}}});
        if(r.ok){const was=cb.checked;render(r.me);say(T(was?'Permiso guardado.':'Permiso retirado.'),'ok')}else{cb.checked=!cb.checked;say(T('No se pudo guardar.'),'bad')}};
      return h('div',{class:'switch'},cb,h('label',{for:'acc-c-'+k},T(label)))});
    const exp=h('button',{type:'button',class:'ghost'},T('Descargar mis datos'));
    exp.onclick=async()=>{const r=await api({action:'me-export'});if(!r.ok){say(T('No se pudo descargar.'),'bad');return}
      const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(r.export,null,2)],{type:'application/json'})),download:'mis-datos.json'});document.body.append(a);a.click();a.remove()};
    const del=h('button',{type:'button',class:'danger'},T('Borrar mi cuenta'));
    del.onclick=async()=>{const t=prompt(T('Se borrarán tu perfil y tus permisos. Tus pedidos quedan solo con importe y fecha, sin tus datos. Escribe BORRAR para confirmar.'));
      if(t!=='BORRAR')return;const r=await api({action:'me-erase',confirm:'BORRAR'});
      if(r.ok){out();say(T('Cuenta borrada.'),'ok')}else say(T('No se pudo borrar.'),'bad')};
    const logout=h('button',{type:'button',class:'ghost'},T('Cerrar sesión'));logout.onclick=()=>{out();say(T('Sesión cerrada.'),'ok')};
    const spot=Carne&&me.club?h('div',{}):null,card=Stamps?h('div',{}):null,play=Games?h('div',{}):null,pass=Socio?h('div',{}):null;
    put(root,bar(),h('h1',{},T('Hola')+(me.profile.name?', '+me.profile.name:'')),h('p',{},me.profile.email),status,volver(),spot,pass,card,play,
      h('h2',{},T('Mis pedidos')),me.orders.length?h('ul',{class:'orders'},me.orders.map(o=>h('li',{'data-order-ref':o.ref},h('span',{},h('strong',{},o.ref),' · '+day(o.at)),h('span',{},money(o.totalMinor,o.currency)))))
        :h('p',{},T('Todavía no hay pedidos con este correo.')),
      me.club?[h('h2',{},T('Mi club')),h('p',{'data-club':''},h('strong',{},T('{n} puntos',{n:me.club.balance})),me.club.valueMinor?T(' · equivalen a {v} de descuento',{v:money(me.club.valueMinor,'EUR')}):''),
        h('p',{class:'note'},T('Ganas 1 punto por cada euro de tus pedidos recogidos o entregados (máximo 200 por pedido). Cada {n} puntos son {v} de descuento. Caducan a los 12 meses.',{n:me.club.redeem.points,v:money(me.club.redeem.valueMinor,'EUR')}))]:null,
      h('h2',{},T('Mis datos')),data,
      h('h2',{},T('Permisos')),h('p',{class:'note'},T('Cada permiso es aparte y puedes retirarlo cuando quieras. Los avisos de tus pedidos no dependen de esto.')),consents,
      h('h2',{},T('Privacidad')),h('div',{class:'row'},exp,del,logout),
      h('p',{class:'note'},T('Si no pides en 24 meses, tus datos se anonimizan solos.')));
    ordersById=new Map((me.orders||[]).map(o=>[o.ref,o]));paintRepeat();
    if(card)stamps=Stamps.mount(card,{brand:stampsBrand,I,last:seen,ask:()=>api({action:'me-sellos'})});
    if(play)games=Games.mount(play,{brand:gamesBrand,I,ask:()=>api({action:'me-juegos'}),play:event=>api({action:'me-juegos',event,accept:true})});
    if(pass)Socio.offer(pass,{rid,storage:bagStorage,fetchImpl,I,api,done:t=>{seen=null;profile(me);say(t,'ok')}});
    if(spot)carne=Carne.mount(spot,{brand,name:me.profile.name,club:me.club,I});
  }
  const render=me=>profile(me);
  function out(){try{storage.removeItem(KEY)}catch{}login()}
  async function load(){
    if(!token())return login();
    const r=await api({action:'me-enter'});
    if(r.ok)return render(r.me);
    if(r.status===401){try{storage.removeItem(KEY)}catch{}return login()}
    again=()=>{wipe();put(root,bar(),h('h1',{},T('Mi cuenta')),h('p',{},T(r.reason==='email-unverified'?'Tu correo aún no está verificado: abre el enlace que te enviamos.':'No se pudo cargar tu cuenta. Inténtalo más tarde.')))};again();
  }
  /* entrar con otra cuenta en la misma pestaña (el enlace solo cambia el #) o volver atrás tras cerrar sesión */
  globalThis.addEventListener?.('hashchange',()=>{const f=new URLSearchParams(String(loc.hash||'').slice(1)).get('access_token');if(!f)return;wipe();seen=null;root.replaceChildren();try{storage.setItem(KEY,f)}catch{}try{history.replaceState(null,'',loc.pathname+loc.search)}catch{}load()});
  globalThis.addEventListener?.('pageshow',e=>{if(e.persisted&&!token())login()});
  return Promise.all([load(),m09Ready,awake]).then(()=>{});
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__noAutoStart)start();
