/* C38 · El socio del QR en «Mi cuenta» (30/12/2026). Dormido: solo se carga si sellos-status contesta socios (SELLOS_TEST y CLUB_ALTA_QR_TEST). Ver docs/SOCIOS-DEL-QR.md
   · Sin sesión: su tarjeta de sellos, con el código que guarda este móvil, y cómo salir del club.
   · Con sesión: pasar esas visitas a la cuenta. Hace falta pulsarlo, porque un móvil puede ser de dos personas.
   Los sellos los pone el local; aquí solo se enseñan. */
export const EN={
'Eres del club':'You are in the club','Hola, {n}. Este móvil guarda tu tarjeta.':'Hello, {n}. This phone keeps your card.','Este móvil guarda tu tarjeta.':'This phone keeps your card.',
'Un sello por día, cuando vienes al local. Caducan a los 12 meses. Para sumar también con tus pedidos, entra en tu cuenta.':'One stamp a day, when you visit us. They expire after 12 months. To earn with your orders too, sign in to your account.',
'Entra en tu cuenta':'Sign in to your account','Con tu cuenta sumas puntos con cada pedido y no pierdes la tarjeta si cambias de móvil. Tus visitas de aquí se pueden pasar.':'With your account you earn points on every order and keep your card if you change phones. You can move the visits you have here.',
'Tus visitas ya están en tu cuenta. Entra para verlas.':'Your visits are already in your account. Sign in to see them.','Esta tarjeta ya no existe. Puedes unirte otra vez con el código QR del local.':'This card no longer exists. You can join again with the restaurant’s QR code.',
'Salir del club':'Leave the club','¿Salir del club? Se borran tu nombre, tu contacto y tus sellos de este local. No se puede deshacer.':'Leave the club? Your name, your contact and your stamps at this restaurant will be deleted. This cannot be undone.','Sí, salir y borrarlo':'Yes, leave and delete','No, seguir':'No, stay','Has salido del club. Tus datos se han borrado.':'You have left the club. Your details have been deleted.','No se ha podido ahora. Inténtalo otra vez.':'It could not be done now. Try again.',
'En este móvil hay visitas del club':'There are club visits on this phone','Llevas {n} sin pasar. Súmalas a tu cuenta y no las pierdes si cambias de móvil.':'You have {n} not moved yet. Add them to your account and you will not lose them if you change phones.','1 visita':'1 visit','{n} visitas':'{n} visits',
'Pasar mis visitas a esta cuenta':'Move my visits to this account','Hecho: tus visitas ya están en tu cuenta.':'Done: your visits are now in your account.','Esa tarjeta ya está en otra cuenta.':'That card is already in another account.'};
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);return n};
const key=rid=>'club-qr:'+rid;
export function code(storage,rid){try{const c=JSON.parse(storage.getItem(key(rid))||'null')?.code;return /^[0-9A-F]{12}$/.test(c||'')?c:null}catch{return null}}
const drop=(storage,rid)=>{for(const k of [key(rid),'club-qr-marcas:'+rid])try{storage.removeItem(k)}catch{}};
export const ask=(fetchImpl,rid,body)=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,...body})}).then(async r=>({...await r.json().catch(()=>({})),status:r.status}));

/* sin sesión. Devuelve {node,mount(Stamps,brand,last)}; onleft se llama al salir del club */
export function guest({rid,storage,fetchImpl,I,onleft}){
  const c=code(storage,rid);if(!c)return null;const t=I.t,caja=h('div'),hola=h('p',{},t('Este móvil guarda tu tarjeta.')),voz=h('p',{class:'status',role:'status'}),fila=h('div',{class:'row'}),box=h('section',{'data-socio':'','aria-labelledby':'so-t'},h('h2',{id:'so-t'},t('Eres del club')),hola,caja,voz,fila);
  const B=(k,on,x={})=>h('button',{type:'button',class:'ghost',onclick:on,...x},t(k));
  const leave=()=>fila.replaceChildren(B('Salir del club',()=>{voz.dataset.state='';voz.textContent=t('¿Salir del club? Se borran tu nombre, tu contacto y tus sellos de este local. No se puede deshacer.');fila.replaceChildren(B('Sí, salir y borrarlo',go,{class:'danger'}),B('No, seguir',()=>{voz.textContent='';leave();fila.firstChild.focus()}));fila.lastChild.focus()},{'data-socio-salir':''}));
  async function go(){for(const b of fila.children)b.disabled=true;const r=await ask(fetchImpl,rid,{action:'socio-salir',code:c}).catch(()=>null);
    if(r?.ok){drop(storage,rid);return onleft(t('Has salido del club. Tus datos se han borrado.'))}voz.dataset.state='bad';voz.textContent=t('No se ha podido ahora. Inténtalo otra vez.');leave();fila.firstChild.focus()}
  const only=(msg,gone)=>{if(gone)drop(storage,rid);hola.textContent=t(msg);fila.replaceChildren()};
  leave();
  return {node:box,mount:(Stamps,brand,last)=>Stamps.mount(caja,{brand,I,last,note:'Un sello por día, cuando vienes al local. Caducan a los 12 meses. Para sumar también con tus pedidos, entra en tu cuenta.',ask:async()=>{
    const r=await ask(fetchImpl,rid,{action:'socio-tarjeta',code:c});
    if(r.ok&&r.linked){only('Tus visitas ya están en tu cuenta. Entra para verlas.');return {ok:false,status:404}}
    if(r.reason==='no-member')only('Esta tarjeta ya no existe. Puedes unirte otra vez con el código QR del local.',true);
    else if(r.ok&&r.name)hola.textContent=t('Hola, {n}. Este móvil guarda tu tarjeta.',{n:r.name});
    return r}})};
}
/* con sesión: ofrece pasar las visitas de este móvil. Si no hay nada que pasar, no enseña nada */
export function offer(host,{rid,storage,fetchImpl,I,api,done}){
  const c=code(storage,rid);if(!c)return;const t=I.t;
  ask(fetchImpl,rid,{action:'socio-tarjeta',code:c}).then(r=>{
    if(!host.isConnected||!r.ok||r.linked)return;const n=r.card.stamps,voz=h('p',{class:'status',role:'status'}),b=h('button',{type:'button','data-socio-pasar':''},t('Pasar mis visitas a esta cuenta'));if(!n)return;
    b.onclick=async()=>{b.disabled=true;const x=await api({action:'me-socio',code:c}).catch(()=>null);if(x?.ok)return done(t('Hecho: tus visitas ya están en tu cuenta.'));b.disabled=false;voz.dataset.state='bad';voz.textContent=t(x?.reason==='linked'?'Esa tarjeta ya está en otra cuenta.':'No se ha podido ahora. Inténtalo otra vez.')};
    host.replaceChildren(h('section',{class:'so-pasar','data-socio-oferta':''},h('h2',{},t('En este móvil hay visitas del club')),h('p',{},t('Llevas {n} sin pasar. Súmalas a tu cuenta y no las pierdes si cambias de móvil.',{n:n===1?t('1 visita'):t('{n} visitas',{n})})),b,voz));
  }).catch(()=>{});
}
