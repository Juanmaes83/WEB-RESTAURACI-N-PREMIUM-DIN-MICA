/* M09 · «Repetir mi pedido» y estado honesto del pedido — funciones puras, sin red ni DOM.

   Repetir (ficha M09): el cliente identificado ve su pedido anterior y lo revisa con los precios y los alérgenos de HOY,
   nunca con los de la vez anterior. El historial solo guarda nombre, cantidad y precio pagado (FS14): de él se toma QUÉ
   se pidió; el precio, si se puede pedir y los alérgenos salen siempre de la carta publicada ahora.
   · Un plato que ya no está, que el local ha marcado como no disponible o que es a consultar: no entra en la bolsa y se dice.
   · Precio distinto: entra con el precio de hoy y se enseña «antes / hoy» antes de confirmar.
   · Alérgenos: los publicados hoy; vacíos o «sin confirmar» → se avisa de preguntar al equipo. Nunca se deducen.
   · Plato con opciones (tamaño, punto…) o menú: se elige de nuevo; no se adivina la opción de la otra vez.
   · El precio final lo calcula siempre el servidor al pedir (FS10): esto solo prepara la bolsa.

   Estado honesto (seguimiento): si la hora prevista ya pasó y el pedido no está listo, se dice que va con retraso en vez
   de quedarse congelado; si el local lo cancela, se explica qué pasa con el pago. Sin inventar tiempos nuevos. */

const text=v=>typeof v==='string'?v.trim():'';
const UNCONFIRMED=/sin confirmar|pendiente de (revisi|confirmar)/i;
export const ALLERGENS_ASK='Alérgenos sin confirmar: pregunta al equipo antes de pedir.';

/* alérgenos publicados HOY para un plato de la carta */
export function allergensNow(dish){
  const t=text(dish?.allergens),st=text(dish?.allergensStatus);
  if(!t||UNCONFIRMED.test(t)||st==='sin-confirmar'||st==='sin-confirmar-visible')return {confirmed:false,text:ALLERGENS_ASK};
  return {confirmed:true,text:t};
}

/* carta publicada (configuración de la web) → lo que hace falta para repetir. Usa el mismo catálogo que cobra el
   servidor (commerce/catalog.mjs + class32-order-model.js), así que «se puede pedir» y el precio coinciden.
   · Nombres y alérgenos en el idioma de la carta (i18n.<lang>.dishes), como los ve el cliente en la web.
   · Si la carta no admite pedidos desde la web (modules.order.enabled false), no hay bolsa a la que llevar nada:
     ordering:false (ensayo en Preview del 22/12: LÚMINA tiene el pedido apagado y se ofrecía la bolsa igualmente). */
export function menuFromConfig(config,{buildCatalog,orderModel,lang='es'}={}){
  const mods=config?.modules||{},sf=mods.storefront||{};
  const dishes=Array.isArray(config?.dishes)?config.dishes:[];
  const tr=config?.i18n?.[lang]?.dishes&&typeof config.i18n[lang].dishes==='object'?config.i18n[lang].dishes:{};
  const cat=buildCatalog({dishes,pizzas:[],drinks:orderModel.drinks(mods.cellar),order:mods.order,translations:tr,admin:sf.catalog||null,lang},orderModel);
  const raw=new Map(dishes.filter(d=>d&&d.id).map(d=>[d.id,d]));
  const local=id=>{const d=raw.get(id);const t=tr[id];return d&&t&&text(t.allergens)?{...d,allergens:t.allergens}:d};
  return {currency:cat.currency||'EUR',ordering:orderModel.normalize(mods.order).enabled!==false,
    items:new Map(cat.items.map(i=>[i.id,{name:i.name,priceMinor:i.priceMinor,status:i.status,
    orderable:i.orderable===true,hasOptions:i.hasOptions===true,drink:i.drink===true,allergens:allergensNow(local(i.id))}]))};
}

const NOTE={removed:'Ya no está en la carta.','sold-out':'Ahora no se puede pedir desde la web (agotado o retirado por el local).',ask:'Precio a consultar en el restaurante: pídelo en el local.',
  unavailable:'Ahora no se puede pedir online.',combo:'Los menús se eligen de nuevo en la carta.'};

/* pedido anterior (FS14: {ref, lines:[{id, kind, name, qty, unitMinor}]}) + carta de hoy → revisión y bolsa */
export function rebuildOrder(past,menu){
  const lines=[];
  for(const l of Array.isArray(past?.lines)?past.lines:[]){
    if(!l||!text(l.id))continue;
    const qty=Math.max(1,Math.floor(Number(l.qty)||1)),was=text(l.name);
    if(l.kind==='combo'){lines.push({id:l.id,name:was||'Menú',qty,state:'combo',note:NOTE.combo});continue}
    const now=menu?.items?.get(l.id);
    const state=!now?'removed':now.status==='sold_out'?'sold-out':(now.status==='ask'||now.priceMinor==null)?'ask':!now.orderable?'unavailable':null;
    if(state){lines.push({id:l.id,name:now?.name||was,qty,state,note:NOTE[state],...(now?{allergens:now.allergens}:{})});continue}
    const fromMinor=Number.isInteger(l.unitMinor)?l.unitMinor:null;
    const changed=fromMinor!==null&&fromMinor!==now.priceMinor;
    lines.push({id:l.id,name:now.name||was,qty,unitMinor:now.priceMinor,...(changed?{fromMinor}:{}),state:changed?'price-changed':'ok',
      options:now.hasOptions,allergens:now.allergens});
  }
  /* carta sin pedidos desde la web: se enseña lo de hoy, pero nada va a la bolsa */
  const ordering=menu?.ordering!==false;
  const ok=ordering?lines.filter(l=>l.state==='ok'||l.state==='price-changed'):[];
  const bag=ok.map(l=>({dishId:l.id,qty:l.qty,extras:[]}));
  const totalMinor=ok.reduce((s,l)=>s+l.unitMinor*l.qty,0);
  const warnings=lines.filter(l=>l.state!=='ok'||l.options||l.allergens?.confirmed===false).length;
  return {ref:text(past?.ref),lines,bag,totalMinor,currency:menu?.currency||'EUR',ordering,repeatable:bag.length>0,
    needsConfirmation:warnings>0,left:lines.length-ok.length};
}

/* misma bolsa que la carta (Class 32): una por restaurante, guardada en el navegador con la marca como clave */
export const bagSlug=s=>String(s||'restaurant').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
export const bagKey=brand=>`restaurant-order:${bagSlug(brand)}`;
/* añade (no sustituye) a lo que ya hubiera en la bolsa. La carta la vuelve a validar al abrirse (sanitize). */
export function addToBag(storage,brand,bag,lineKey=(id)=>id){
  const key=bagKey(brand);let v={};
  try{v=JSON.parse(storage.getItem(key)||'{}')||{}}catch{v={}}
  const cur=Array.isArray(v.bag)?v.bag:[];
  for(const l of bag){
    const k=lineKey(l.dishId,[],'','');const hit=cur.find(x=>x&&x.key===k);
    if(hit)hit.qty=(Number(hit.qty)||0)+l.qty;else cur.push({key:k,dishId:l.dishId,extras:[],qty:l.qty});
  }
  storage.setItem(key,JSON.stringify({...v,bag:cur}));
  return {key,count:cur.reduce((s,l)=>s+(Number(l.qty)||0),0)};
}

/* seguimiento: nota honesta según el estado y la hora prevista (slot). now en ms. Devuelve null si no hay nada que decir. */
const LATE_MS=10*60*1000;
export function statusNote(order,now=Date.now(),fmt=m=>String(m)){
  if(!order)return null;
  if(order.status==='cancelled'){
    const back=Number(order.refundedMinor)>0;
    return {kind:'cancelled',text:'El restaurante ha cancelado este pedido.'+(back?` Te ha devuelto ${fmt(order.refundedMinor)}; puede tardar unos días en verse en tu banco.`:' Si llegaste a pagar, recibirás la devolución.')
      +' Si tienes dudas, llama al restaurante y dales tu referencia.'};
  }
  const slot=Date.parse(order.slot||'');
  const waiting=['received','accepted','preparing'].includes(order.status)||(order.mode==='delivery'&&['ready','out_for_delivery'].includes(order.status));
  if(waiting&&Number.isFinite(slot)&&now-slot>LATE_MS){
    const mins=Math.floor((now-slot)/60000);
    return {kind:'late',minutes:mins,text:`Va con retraso: la hora prevista ya ha pasado (hace ${mins} min). El restaurante sigue con tu pedido y esta página cambiará en cuanto avance. Si tienes prisa, llama al restaurante.`};
  }
  return null;
}
