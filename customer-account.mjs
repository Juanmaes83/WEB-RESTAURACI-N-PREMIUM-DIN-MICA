/* FS14 · «Mi cuenta» del cliente (cuenta.html?r=<restaurante>). Entrar con enlace por correo (Supabase Auth, sin
   contraseña). Ver pedidos, corregir datos, consentimientos (cada uno aparte y revocable), descargar mis datos y
   borrar la cuenta. Al cerrar sesión no queda nada del perfil en el navegador.
   M09 (dormido salvo M09_TEST, nunca en Producción): «Repetir» en cada pedido. Se revisa con la carta publicada HOY
   (precio, si se puede pedir, alérgenos; commerce/repeat-order.mjs) y lo que se puede pedir va a la bolsa de la carta. */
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
const money=(m,c)=>{try{return (m/100).toLocaleString('es-ES',{style:'currency',currency:c||'EUR'})}catch{return ''}};
const day=iso=>{try{return new Date(iso).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'})}catch{return ''}};
const KEY='rs-customer-session';
const CONSENTS=[['marketing-email','Quiero recibir novedades y promociones por correo'],['marketing-whatsapp','Quiero recibir novedades por WhatsApp'],
  ['sync-saved','Guardar mis platos favoritos en mi cuenta (para verlos en otros dispositivos)']];

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,storage=sessionStorage,bagStorage=globalThis.localStorage,assign=u=>location.assign(u)}={}){
  const rid=/^[0-9a-f-]{36}$/i.test(new URLSearchParams(loc.search).get('r')||'')?new URLSearchParams(loc.search).get('r'):'';
  const status=h('p',{class:'status',role:'status'});
  const say=(t,state='')=>{status.textContent=t;status.dataset.state=state};
  /* vuelta del enlace del correo: #access_token=… (se guarda solo en esta pestaña y se quita del URL) */
  const frag=new URLSearchParams(String(loc.hash||'').slice(1));
  if(frag.get('access_token')){try{storage.setItem(KEY,frag.get('access_token'))}catch{}try{history.replaceState(null,'',loc.pathname+loc.search)}catch{}}
  const token=()=>{try{return storage.getItem(KEY)}catch{return null}};
  const api=async body=>{const r=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:JSON.stringify({restaurantId:rid,...body})});
    return {...await r.json().catch(()=>({})),status:r.status}};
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
    const email=h('input',{type:'email',id:'acc-email',required:'',autocomplete:'email',placeholder:'tu@correo.com'});
    const f=h('form',{},h('label',{for:'acc-email'},'Tu correo'),email,h('button',{type:'submit'},'Enviarme el enlace'));
    f.onsubmit=async e=>{e.preventDefault();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){say('Revisa el correo.','bad');email.focus();return}
      say('Enviando…');
      try{
        const cfg=await (await fetchImpl('/api/restaurant-preview-config')).json();
        const r=await fetchImpl(cfg.url+'/auth/v1/otp',{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.key},
          body:JSON.stringify({email:email.value.trim(),create_user:true,options:{emailRedirectTo:loc.origin+loc.pathname+loc.search}})});
        if(!r.ok)throw new Error(r.status===429?'limit':'otp');
        put(root,h('h1',{},'Revisa tu correo'),h('p',{},'Te hemos enviado un enlace a '+email.value.trim()+'. Ábrelo en este dispositivo para entrar.'),
          h('p',{class:'note'},'Si no llega en unos minutos, mira en «Spam» o vuelve a pedirlo.'));
      }catch(e){say(e.message==='limit'?'Has pedido varios enlaces seguidos. Espera unos minutos.':'No se pudo enviar el enlace. Inténtalo de nuevo.','bad')}};
    put(root,h('h1',{},'Mi cuenta'),h('p',{},'Entra sin contraseña: te enviamos un enlace a tu correo.'),f,status,
      h('p',{class:'note'},'Usamos tu correo para mostrarte tus pedidos en este restaurante. Puedes descargar o borrar tus datos cuando quieras.'));
  }

  function profile(me){
    const name=h('input',{type:'text',id:'acc-name',maxlength:'80',value:me.profile.name||'',autocomplete:'name'});
    const phone=h('input',{type:'tel',id:'acc-phone',maxlength:'30',value:me.profile.phone||'',autocomplete:'tel'});
    const data=h('form',{},h('label',{for:'acc-name'},'Nombre'),name,h('label',{for:'acc-phone'},'Teléfono (opcional)'),phone,h('button',{type:'submit',class:'ghost'},'Guardar cambios'));
    data.onsubmit=async e=>{e.preventDefault();const r=await api({action:'me-update',patch:{name:name.value,phone:phone.value}});
      if(r.ok){say('Datos guardados.','ok');render(r.me)}else say(r.reason==='phone'?'Revisa el teléfono.':'No se pudo guardar.','bad')};
    const consents=CONSENTS.map(([k,label])=>{const cb=h('input',{type:'checkbox',id:'acc-c-'+k,'data-consent':k,...(me.consents?.[k]?{checked:''}:{})});
      cb.onchange=async()=>{const r=await api({action:'me-update',patch:{consents:{[k]:cb.checked}}});
        if(r.ok){say(cb.checked?'Permiso guardado.':'Permiso retirado.','ok');render(r.me)}else{cb.checked=!cb.checked;say('No se pudo guardar.','bad')}};
      return h('div',{class:'switch'},cb,h('label',{for:'acc-c-'+k},label))});
    const exp=h('button',{type:'button',class:'ghost'},'Descargar mis datos');
    exp.onclick=async()=>{const r=await api({action:'me-export'});if(!r.ok){say('No se pudo descargar.','bad');return}
      const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(r.export,null,2)],{type:'application/json'})),download:'mis-datos.json'});document.body.append(a);a.click();a.remove()};
    const del=h('button',{type:'button',class:'danger'},'Borrar mi cuenta');
    del.onclick=async()=>{const t=prompt('Se borrarán tu perfil y tus permisos. Tus pedidos quedan solo con importe y fecha, sin tus datos. Escribe BORRAR para confirmar.');
      if(t!=='BORRAR')return;const r=await api({action:'me-erase',confirm:'BORRAR'});
      if(r.ok){out();say('Cuenta borrada.','ok')}else say('No se pudo borrar.','bad')};
    const logout=h('button',{type:'button',class:'ghost'},'Cerrar sesión');logout.onclick=()=>{out();say('Sesión cerrada.','ok')};
    put(root,h('h1',{},'Hola'+(me.profile.name?', '+me.profile.name:'')),h('p',{},me.profile.email),status,
      h('h2',{},'Mis pedidos'),me.orders.length?h('ul',{class:'orders'},me.orders.map(o=>h('li',{'data-order-ref':o.ref},h('span',{},h('strong',{},o.ref),' · '+day(o.at)),h('span',{},money(o.totalMinor,o.currency)))))
        :h('p',{},'Todavía no hay pedidos con este correo.'),
      me.club?[h('h2',{},'Mi club'),h('p',{'data-club':''},h('strong',{},me.club.balance+' puntos'),me.club.valueMinor?' · equivalen a '+money(me.club.valueMinor,'EUR')+' de descuento':''),
        h('p',{class:'note'},'Ganas 1 punto por cada euro de tus pedidos recogidos o entregados (máximo 200 por pedido). Cada '+me.club.redeem.points+' puntos son '+money(me.club.redeem.valueMinor,'EUR')+' de descuento. Caducan a los 12 meses.')]:null,
      h('h2',{},'Mis datos'),data,
      h('h2',{},'Permisos'),h('p',{class:'note'},'Cada permiso es aparte y puedes retirarlo cuando quieras. Los avisos de tus pedidos no dependen de esto.'),consents,
      h('h2',{},'Privacidad'),h('div',{class:'row'},exp,del,logout),
      h('p',{class:'note'},'Si no pides en 24 meses, tus datos se anonimizan solos.'));
    ordersById=new Map((me.orders||[]).map(o=>[o.ref,o]));paintRepeat();
  }
  const render=me=>profile(me);
  function out(){try{storage.removeItem(KEY)}catch{}login()}
  async function load(){
    if(!token())return login();
    const r=await api({action:'me-enter'});
    if(r.ok)return render(r.me);
    if(r.status===401){try{storage.removeItem(KEY)}catch{}return login()}
    put(root,h('h1',{},'Mi cuenta'),h('p',{},r.reason==='email-unverified'?'Tu correo aún no está verificado: abre el enlace que te enviamos.':'No se pudo cargar tu cuenta. Inténtalo más tarde.'));
  }
  return Promise.all([load(),m09Ready]).then(()=>{});
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__noAutoStart)start();
