/* FS07 · El cajón del pedido (Class 32) en la tienda de ensayo: recogida o entrega, código
   promocional, desglose (artículos, descuento, entrega, IVA incluido) y sugerencias.
   Configuración: `modules.storefront.checkout` = {pickup, delivery:{enabled, feeMinor},
   taxPercent, promos:[…]}. Sin esa configuración el cajón queda exactamente como antes.
   El simulador, el enlace y WhatsApp se conservan: el mensaje lleva el desglose (adjust).
   El canje aquí es de demostración (este navegador); FS10 lo hará en el servidor. */
import {breakdown,checkPromo,normalizePromos,browserRedemptions,REASONS,codeOf} from './promotions.mjs';
import {normalizeSites,localParts,validTimezone} from './locations.mjs';
import {suggest} from './suggestions.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const get=k=>{try{return W.RestaurantStudioConfig?.get?.(k)}catch{return undefined}};
function selection(){
  const sites=normalizeSites(get('modules.storefront.locations'));
  const selected=W.RestaurantLocator?.state?.().selected?.id;
  return sites.length===1?sites[0]:sites.find(s=>s.id===selected);
}
const scope=()=>JSON.stringify([D.documentElement.dataset.restaurantId||W.RestaurantLocal?.id?.()||get('brand.name'),selection()?.id]);
const eur=minor=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(minor/100);
const today=()=>{
  const zone=selection()?.timezone||get('modules.storefront.timezone');
  return localParts(Date.now(),zone&&validTimezone(zone)?zone:'Europe/Madrid').date;
};
export function config(){
  const c=get('modules.storefront.checkout');
  if(!c||typeof c!=='object')return null;
  return {pickup:c.pickup!==false,delivery:{enabled:c.delivery?.enabled===true,feeMinor:Math.max(0,Math.round(Number(c.delivery?.feeMinor)||0))},
    taxPercent:Math.max(0,Number(c.taxPercent)||0),promos:normalizePromos(c.promos)};
}
const KEY=()=>`restaurant.fs07.${scope()}`;
const readState=()=>{try{return {fulfilment:'pickup',codes:[],...JSON.parse(sessionStorage.getItem(KEY())||'{}')}}catch{return {fulfilment:'pickup',codes:[]}}};
const writeState=s=>{try{sessionStorage.setItem(KEY(),JSON.stringify(s))}catch{}};
const redemptions=()=>browserRedemptions(localStorage,`restaurant.fs07.redeemed.${scope()}`);
const minorLines=t=>(t?.lines||[]).map(l=>({...l,totalMinor:Math.round(Number(l.total)*100)}));

function compute(t){
  const c=config();if(!c)return null;
  const s=readState();
  const fulfilment=c.delivery.enabled&&s.fulfilment==='delivery'?'delivery':'pickup';
  return {c,s,d:breakdown({lines:minorLines(t),promos:c.promos,codes:s.codes,fulfilment,deliveryFeeMinor:c.delivery.feeMinor,taxPercent:c.taxPercent,
    context:{today:today(),locationId:selection()?.id,usedCount:redemptions().count}})};
}
/* lo que el pedido pone en el mensaje y en el pedido de prueba */
export function adjust(t){
  const r=compute(t);if(!r||!t?.lines?.length)return null;
  const {d}=r,lines=[];
  d.applied.forEach(a=>lines.push([`Descuento ${a.code}`,-a.discountMinor]));
  if(d.fulfilment==='delivery')lines.push(['Entrega a domicilio',d.deliveryMinor]);else lines.push(['Recogida en el local',0]);
  return {lines,totalLabel:'Total a pagar',totalMinor:d.totalMinor,
    note:[d.taxIncludedMinor?`IVA incluido (${d.taxPercent} %): ${eur(d.taxIncludedMinor)}`:'',d.applied.length?'Código pendiente de validar por el restaurante.':''].filter(Boolean).join(' ')};
}
const reasonText=r=>r.reason==='min'?`Faltan ${eur(r.missingMinor)} para usar ese código.`:REASONS[r.reason]||'Ese código no se puede usar.';

let lastMsg='';
function paint(){
  const drawer=D.querySelector('.ord-drawer, [data-order-drawer]')||D.querySelector('[data-order-foot]')?.closest('aside')?.parentElement;
  const foot=drawer?.querySelector('[data-order-foot]');if(!foot)return;
  let box=drawer.querySelector('[data-fs-bag]');
  const st=W.RestaurantOrder?.state?.();
  const t={lines:st?.lines||[]};
  const r=compute(t);
  if(!r||!t.lines.length){box?.remove();return}
  const focusKey=box&&box.contains(D.activeElement)?D.activeElement.dataset.fsBagFocus||'':'';
  const caret=focusKey==='code'?D.activeElement.value:'';
  const {c,s,d}=r;
  const next=el('div','fs-bag');next.dataset.fsBag='1';
  /* recogida o entrega */
  if(c.delivery.enabled){
    const fs=el('fieldset','fs-bag-mode');fs.append(el('legend','','¿Cómo lo recoges?'));
    [['pickup','Recogida en el local',''],['delivery','Entrega a domicilio',` + ${eur(c.delivery.feeMinor)}`]].forEach(([v,label,extra])=>{
      if(v==='pickup'&&!c.pickup)return;
      const l=el('label','fs-bag-opt');const i=el('input');i.type='radio';i.name='fs-bag-mode';i.value=v;i.checked=d.fulfilment===v;i.dataset.fsBagFocus=`mode-${v}`;
      i.onchange=()=>{writeState({...readState(),fulfilment:v});W.RestaurantOrder?.refresh?.();paint()};
      l.append(i,el('span','',label+extra));fs.append(l);
    });
    next.append(fs);
  }
  /* código promocional */
  if(c.promos.length){
    const row=el('form','fs-bag-code');row.noValidate=true;
    const lab=el('label','','Código promocional');lab.htmlFor='fs-bag-code';
    const inp=el('input');inp.id='fs-bag-code';inp.autocomplete='off';inp.autocapitalize='characters';inp.spellcheck=false;inp.dataset.fsBagFocus='code';inp.value=caret;
    const go=el('button','','Aplicar');go.type='submit';go.dataset.fsBagFocus='apply';
    row.onsubmit=e=>{e.preventDefault();applyCode(inp.value)};
    row.append(lab,inp,go);next.append(row);
    d.applied.forEach(a=>{const chip=el('p','fs-bag-applied');chip.append(el('span','',`${a.code} · − ${eur(a.discountMinor)}`));
      const x=el('button','','Quitar');x.type='button';x.setAttribute('aria-label',`Quitar el código ${a.code}`);x.dataset.fsBagFocus=`rm-${a.code}`;x.onclick=()=>removeCode(a.code);chip.append(x);next.append(chip)});
    d.rejected.forEach(x=>{const p=el('p','fs-bag-warn',`${x.code}: ${reasonText(x)}`);next.append(p)});
  }
  const live=el('p','fs-bag-live');live.setAttribute('role','status');live.dataset.fsBagLive='1';live.textContent=lastMsg;next.append(live);
  /* desglose */
  const dl=el('dl','fs-bag-sum');
  const row=(k,v,cls='')=>{const dt=el('dt',cls,k),dd=el('dd',cls,v);dl.append(dt,dd)};
  row('Artículos',eur(d.itemsMinor));
  d.applied.forEach(a=>row(`Descuento (${a.code})`,`− ${eur(a.discountMinor)}`,'is-discount'));
  if(d.fulfilment==='delivery')row('Entrega',eur(d.deliveryMinor));
  if(d.taxIncludedMinor)row(`IVA incluido (${d.taxPercent} %)`,eur(d.taxIncludedMinor),'is-tax');
  next.append(dl);
  /* sugerencias: solo lo que se puede pedir ahora; sin decir nada de alérgenos */
  const items=W.RestaurantStorefront?.catalog?.()||[];
  const sug=suggest(items,t.lines,{limit:3});
  if(sug.length){
    const sec=el('section','fs-bag-sug');const h=el('h3','','Para acompañar');h.id='fs-bag-sug-t';sec.setAttribute('aria-labelledby',h.id);
    const ul=el('ul');
    sug.forEach(it=>{const li=el('li');li.dataset.fsSug=it.id;
      li.append(el('span','fs-bag-sug-name',it.name),el('span','fs-bag-sug-price',eur(it.priceMinor)));
      const b=el('button','',it.hasOptions?'Ver opciones':'Añadir');b.type='button';b.dataset.fsBagFocus=`sug-${it.id}`;
      b.setAttribute('aria-label',`${b.textContent}: ${it.name}`);
      b.onclick=()=>{if(it.hasOptions){W.RestaurantOrder?.close?.();setTimeout(()=>W.RestaurantProductDetail?.open?.(it.id),80)}else{W.RestaurantOrder?.add?.(it.id,{qty:1});say(`Añadido: ${it.name}`)}};
      li.append(b);ul.append(li)});
    sec.append(h,ul);next.append(sec);
  }
  if(box)box.replaceWith(next);else foot.before(next);
  box=next;
  /* el total del pie pasa a ser el total a pagar */
  const lab=drawer.querySelector('[data-order-total-label]'),sum=drawer.querySelector('[data-order-subtotal]');
  if(lab)lab.textContent='Total a pagar';if(sum)sum.textContent=eur(d.totalMinor);
  if(focusKey)box.querySelector(`[data-fs-bag-focus="${CSS.escape(focusKey)}"]`)?.focus();
}
const say=m=>{lastMsg=m;const l=D.querySelector('[data-fs-bag-live]');if(l){l.textContent='';setTimeout(()=>{l.textContent=m},30)}};

export function applyCode(raw){
  const code=codeOf(raw),r0=compute({lines:W.RestaurantOrder?.state?.().lines||[]});if(!r0||!code)return false;
  const s=readState();
  if(!selection()&&normalizeSites(get('modules.storefront.locations')).length>1){
    say(W.RestaurantIdiomas?.lang()==='en'?'Choose a location first.':'Elige primero una sede.');return false;
  }
  if(s.codes.includes(code)){say(`${code} ya está aplicado.`);return false}
  const r=checkPromo(r0.c.promos,code,{lines:minorLines({lines:W.RestaurantOrder.state().lines}),today:today(),locationId:selection()?.id,applied:s.codes,usedCount:redemptions().count});
  if(!r.ok){say(reasonText(r));paint();D.getElementById('fs-bag-code')?.focus();return false}
  writeState({...s,codes:[...s.codes,code]});
  say(`Código ${code} aplicado: − ${eur(r.discountMinor)}.`);
  W.RestaurantOrder?.refresh?.();paint();
  const inp=D.getElementById('fs-bag-code');if(inp){inp.value='';inp.focus()}
  return true;
}
export function removeCode(code){
  const s=readState();writeState({...s,codes:s.codes.filter(c=>c!==codeOf(code))});
  say(`Código ${codeOf(code)} quitado.`);W.RestaurantOrder?.refresh?.();paint();D.getElementById('fs-bag-code')?.focus();
}

let started=false;
export function start(){
  if(started)return;started=true;
  W.RestaurantOrderExtras=Object.freeze({adjust,applyCode,removeCode,codes:()=>[...readState().codes],
    setFulfilment(f){writeState({...readState(),fulfilment:f==='delivery'?'delivery':'pickup'});W.RestaurantOrder?.refresh?.();paint()},
    state:()=>{const r=compute({lines:W.RestaurantOrder?.state?.().lines||[]});return r?JSON.parse(JSON.stringify(r.d)):null}});
  W.addEventListener('restaurant:order-paint',()=>queueMicrotask(paint));
  /* el pedido de prueba consume el código (una vez por pedido); luego se limpia */
  W.addEventListener('restaurant:order-confirmed',e=>{
    const ref=e.detail?.ref;const c=config();if(!c||!ref)return;
    const s=readState(),red=redemptions();
    s.codes.forEach(code=>{const p=c.promos.find(x=>x.code===code);red.redeem(code,ref,p?.maxUses||0)});
    writeState({...s,codes:[]});lastMsg='';
  });
  D.addEventListener('restaurant:config-applied',()=>W.RestaurantOrder?.refresh?.());
}
