/* Pago online del pedido (une FS09–FS15 con Connect). Solo en una carta publicada (dataset.restaurantId) y con la
   salida «online» elegida en Studio → Pedido. Flujo: datos y permisos → presupuesto del SERVIDOR (precios de la carta
   publicada; si difiere de la bolsa, se enseña antes) → confirmar → pedido → pago en Stripe (cuenta del restaurante).
   El enlace de seguimiento se guarda en este navegador para seguir el pedido al volver. */
import {codeOf,REASONS} from './commerce/promotions.mjs';
import {notaLimpia} from './commerce/quote.mjs';
import {normalizeSites} from './commerce/locations.mjs';
const reasonsEn={unknown:'Code not found.',expired:'Code expired.',early:'Code not active yet.',location:'Code unavailable at this location.',
  min:'Minimum subtotal not reached.',used:'Code already used.',empty:'No eligible items.',stack:'Codes cannot be combined.'};
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const put=(root,...kids)=>root.replaceChildren(...kids.flat().filter(k=>k!=null&&k!==false));
const money=(m,c='EUR')=>{try{return (m/100).toLocaleString('es-ES',{style:'currency',currency:c})}catch{return ''}};
const hour=iso=>{try{return new Date(iso).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}catch{return ''}};
const store={set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const MSG={contact:'Escribe tu nombre y un correo o teléfono.','not-published':'La carta no está publicada todavía.',empty:'La bolsa está vacía.',
  'restaurant-not-ready':'El restaurante aún no puede cobrar online. Usa otro modo de pedido.','compra desactivada':'Los pedidos online no están activos ahora.',
  'clave de Stripe no configurada':'Los pagos online no están activos ahora.','slot-full':'Esa hora se ha llenado. Elige otra.','unknown-item':'Hay algo en la bolsa que ya no se puede pedir. Ciérralo y revísala.','not-orderable':'Hay algo en la bolsa que ya no se puede pedir. Ciérralo y revísala.'};

/* bolsa (Class 32) → líneas del servidor: platos por id con su tamaño y sus extras, menús (combo) por oferta y platos montados (M13) por
   plantilla con sus elecciones. Nunca viaja un precio: el servidor lo calcula. */
export function serverLines(lines){
  return (lines||[]).map(l=>l.type==='combo'?{kind:'combo',id:String(l.offerId||''),qty:l.qty}
    :l.type==='config'?{kind:'config',id:String(l.templateId||''),qty:l.qty,picks:(l.picks||[]).map(p=>({stepId:p.stepId,optionId:p.optionId})),suggestion:l.suggestion===true}
    :(!l.type||l.type==='dish')?{kind:'item',id:String(l.dishId),qty:l.qty,...(l.variant?{variant:String(l.variant)}:{}),...(l.extras?.length?{extras:l.extras.map(String)}:{})}:null)
    .filter(l=>l&&l.id&&l.qty>0);
}
/* la nota de cada plato y la del pedido, juntas: cocina las lee en «Nota». Van fuera de las líneas para que se borren con los datos del cliente */
export function notaCocina(lines,nota=''){
  return notaLimpia([...(lines||[]).filter(l=>l.note).map(l=>`${l.name||l.dishId}${l.variantLabel?` (${l.variantLabel})`:''}: ${l.note}`),nota].filter(x=>String(x||'').trim()).join(' · '));
}
/* presupuesto visto → confirmar → pedido → dirección del pago. Lo usan la bolsa y la mesa (C9). Lanza con .d si el servidor dice que no */
export async function pagar({post,quote,contact}){
  const no=(d,paso)=>{throw Object.assign(new Error('pago'),{d,paso})};
  const c=await post('/api/quotes',{action:'confirm',quoteId:quote.id,accept:quote.digest});
  if(!c.ok)no(c,'confirmar');
  const o=await post('/api/orders',{quoteId:quote.id,lines:[],contact},{'Idempotency-Key':'web-'+quote.id});
  if(!o.url)no(o,'pedir');
  if(o.trackingToken&&o.order?.ref)store.set('rs-track:'+o.order.ref,o.trackingToken);
  return {url:o.url,ref:o.order?.ref||''};
}
export function openCheckout({restaurantId,lines,locationId,locations,codes=[],nota='',nombre='',couponsEnabled=true,fetchImpl=fetch,assign=u=>location.assign(u),onClose=()=>{}}={}){
  const post=async(path,body,headers={})=>{const r=await fetchImpl(path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({restaurantId,...body})});
    return {...await r.json().catch(()=>({})),status:r.status}};
  const dlg=h('dialog',{class:'oc-dialog','aria-labelledby':'oc-title'});
  const body=h('div',{class:'oc-body'});
  const close=h('button',{type:'button',class:'oc-close','aria-label':'Cerrar'},'×');close.onclick=()=>{dlg.close();dlg.remove();onClose()};
  dlg.append(close,body);document.body.append(dlg);
  const style=h('style',{},`.oc-dialog{border:0;border-radius:16px;padding:0;width:min(30rem,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:#f6f1e7;color:#1d1a16;font:16px/1.5 system-ui,sans-serif}
.oc-dialog::backdrop{background:rgba(0,0,0,.55)}.oc-body{padding:20px;display:grid;gap:10px}.oc-close{position:absolute;right:10px;top:8px;border:0;background:none;font-size:28px;min-width:44px;min-height:44px;cursor:pointer}
.oc-body form,.oc-body label,.oc-body input,.oc-body select{min-width:0;max-width:100%;box-sizing:border-box}.oc-body select,.oc-body input[type=text]{min-height:44px}.oc-body h2{margin:0 0 4px;font-size:1.3rem}.oc-body label{display:grid;gap:4px}.oc-body input[type=text],.oc-body input[type=email],.oc-body input[type=tel],.oc-body select{font:inherit;font-size:16px;padding:10px;border-radius:10px;border:1px solid #b9b1a3;background:#fff}
.oc-check{display:flex!important;grid-template-columns:none;gap:10px;align-items:flex-start;font-size:.92rem}.oc-check input{width:22px;height:22px;margin-top:2px}
.oc-pay{min-height:52px;border-radius:999px;border:0;background:#1d1a16;color:#f6f1e7;font:inherit;font-weight:700;cursor:pointer}.oc-pay[disabled]{opacity:.5}
.oc-err{color:#a3261b;min-height:1.4em;margin:0}.oc-lines{list-style:none;padding:0;margin:0}.oc-lines li{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
.oc-total{display:flex;justify-content:space-between;font-weight:700;border-top:1px solid #b9b1a3;padding-top:6px}.oc-note{font-size:.85rem;color:#5c554b}`);
  dlg.append(style);
  const err=h('p',{class:'oc-err',role:'alert'});
  const en=window.RestaurantIdiomas?.lang()==='en';
  const why=d=>d.reason==='coupon'?((en?reasonsEn:REASONS)[d.detail?.reason]||(en?'Check the code.':'Revisa el código.')):
    d.reason==='coupon-used'?(en?reasonsEn.used:REASONS.used):d.status===410?(en?'Quote expired. Review again.':'El presupuesto ha caducado. Vuelve a consultar el total.'):MSG[d.reason]||(d.status===0?'Sin conexión. Inténtalo de nuevo.':'No se pudo continuar. Inténtalo de nuevo.');

  /* paso 1: datos, modo y permisos */
  const cocina=notaCocina(lines,nota);
  const name=h('input',{type:'text',value:nombre||null,id:'oc-name',autocomplete:'name',maxlength:'80',required:''});
  const email=h('input',{type:'email',id:'oc-email',autocomplete:'email',maxlength:'120'});
  const phone=h('input',{type:'tel',id:'oc-phone',autocomplete:'tel',maxlength:'30'});
  const review=h('input',{type:'checkbox',id:'oc-review'});
  const terms=h('input',{type:'checkbox',id:'oc-terms',required:''});
  const go=h('button',{type:'submit',class:'oc-pay'},'Ver el total');
  const sites=normalizeSites(locations);
  const site=h('select',{id:'oc-site'},h('option',{value:''},en?'Choose location':'Elige una sede'),
    sites.map(s=>h('option',{value:s.id},s.name)));
  site.value=sites.length===1?sites[0].id:locationId||'';
  const choices=[...new Set(codes.map(codeOf).filter(Boolean))];
  const coupon=h('input',{id:'oc-coupon',type:'text',autocomplete:'off',maxlength:64});
  if(choices.length===1)coupon.value=choices[0];
  const choose=h('select',{id:'oc-choose'},h('option',{value:''},en?'Choose one code':'Elige un código'),
    choices.map(code=>h('option',{value:code},code)),h('option',{value:'-'},en?'Other or none':'Otro o ninguno'));
  choose.onchange=()=>{coupon.value=choose.value==='-'?'':choose.value;coupon.focus()};
  const form=h('form',{novalidate:''},h('h2',{id:'oc-title'},'Tus datos'),
    h('label',{for:'oc-name'},'Nombre',name),h('label',{for:'oc-email'},'Correo (para el recibo y el seguimiento)',email),h('label',{for:'oc-phone'},'Teléfono (opcional)',phone),
    sites.length>1?h('label',{for:'oc-site'},en?'Pickup location':'Sede de recogida',site):null,
    choices.length>1?h('label',{for:'oc-choose'},en?'One coupon per order':'Un cupón por pedido',choose):null,
    couponsEnabled||choices.length?h('label',{for:'oc-coupon'},en?'Coupon (optional)':'Cupón (opcional)',coupon):null,
    h('label',{class:'oc-check',for:'oc-terms'},terms,h('span',{},'Acepto que el restaurante use estos datos para preparar y entregar mi pedido.')),
    h('label',{class:'oc-check',for:'oc-review'},review,h('span',{},'Opcional: pedidme opinión por correo cuando reciba el pedido.')),
    err,go,h('p',{class:'oc-note'},'Pago seguro con Stripe en la cuenta del restaurante. Recogida en el local.'));
  form.onsubmit=async e=>{e.preventDefault();err.textContent='';
    if(!name.value.trim()||!(email.value.trim()||phone.value.trim())){err.textContent=MSG.contact;return}
    if(email.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){err.textContent='Revisa el correo.';email.focus();return}
    if(!terms.checked){err.textContent='Marca la casilla para poder preparar tu pedido.';terms.focus();return}
    if(go.disabled)return;
    if(sites.length>1&&!site.value){err.textContent=en?'Choose a location.':'Elige una sede.';site.focus();return}
    if(choices.length>1&&!choose.value){err.textContent=en?'Choose one coupon.':'Elige un cupón o ninguno.';choose.focus();return}
    const selected=sites.length?site.value:locationId;
    const code=codeOf(coupon.value);
    go.disabled=true;go.textContent='Calculando…';
    const contact={name:name.value.trim(),...(email.value.trim()?{email:email.value.trim()}:{}),...(phone.value.trim()?{phone:phone.value.trim()}:{}),...(review.checked?{reviewConsent:true}:{})};
    let q;try{q=await post('/api/quotes',{action:'create',...(selected?{locationId:selected}:{}),...(code?{coupon:code}:{}),mode:'pickup',lines:serverLines(lines),...(cocina?{kitchenNote:cocina}:{}),contact})}catch{q={status:0}}
    go.disabled=false;go.textContent='Ver el total';
    if(q.status!==201||!q.quote){err.textContent=why(q);return}
    review_(q.quote,contact);
  };
  /* paso 2: total del servidor, confirmar y pagar */
  function review_(quote,contact){
    const b=quote.breakdown||{};
    const pay=h('button',{type:'button',class:'oc-pay'},'Pagar '+money(b.totalMinor,quote.currency));
    const err2=h('p',{class:'oc-err',role:'alert'});
    pay.onclick=async()=>{pay.disabled=true;pay.textContent='Abriendo el pago…';err2.textContent='';
      try{
        assign((await pagar({post,quote,contact})).url);
      }catch(e){
        const c=e.paso==='confirmar'?e.d:{};
        if(c.status===409&&c.reason==='changed'&&c.quote?.digest){
          review_(c.quote,contact);
          const warning=h('p',{role:'alert',tabindex:'-1'},en?'Order changed. Review the new total.':'El pedido ha cambiado. Revisa el nuevo total.');
          body.prepend(warning);warning.focus();return;
        }
        if([409,410,422].includes(c.status)){put(body,form);err.textContent=why(c);go.focus();return}
        pay.disabled=false;pay.textContent='Pagar '+money(b.totalMinor,quote.currency);err2.textContent=why(e.d||{status:0})}};
    put(body,h('h2',{id:'oc-title'},'Tu pedido'),
      h('ul',{class:'oc-lines'},(quote.lines||[]).map(l=>h('li',{},h('span',{},l.qty+' × '+l.name),h('span',{},money(l.unitMinor*l.qty,quote.currency))))),
      b.discountMinor?h('div',{class:'oc-total',style:'font-weight:400;border:0'},h('span',{},'Descuentos'),h('span',{},'−'+money(b.discountMinor,quote.currency))):null,
      h('div',{class:'oc-total'},h('span',{},'Total'),h('span',{'data-oc-total':''},money(b.totalMinor,quote.currency))),
      quote.slot?h('p',{},'Recogida a las ',h('strong',{},hour(quote.slot))):null,
      cocina?h('p',{'data-oc-nota':'',style:'margin:0;overflow-wrap:anywhere'},(en?'Note for the kitchen: ':'Nota para cocina: ')+cocina):null,
      h('p',{class:'oc-note'},'Precio de la carta publicada. Si cambia algo, te lo enseñamos antes de pagar.'),
      err2,pay);
  }
  put(body,form);dlg.showModal();name.focus();
  return dlg;
}
