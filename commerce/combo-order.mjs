/* FS05 · Menú combinado — adaptador para el pedido (Class 32) y constructor accesible.
   Solo con ?tienda=ensayo. Las ofertas viven en `modules.composer.combo` ({enabled, offers:[…]}).

   · El adaptador registra el tipo de línea 'combo' en RestaurantOrderModel: valida la línea
     contra la oferta vigente, le pone precio (la misma `quote` que usa el constructor) y dice
     qué platos consume (para la hornada y lo vendido). Si un componente deja de poder pedirse,
     el menú sale entero: nunca medio menú.
   · El constructor: un grupo por fieldset (radio si se elige uno, casillas si varios), bandeja
     con las fotos apiladas, total anunciado, sustituciones que hay que aceptar, cantidad.
     Editar un menú de la bolsa reabre el constructor con sus elecciones y lo cambia entero. */
import {lang as shopLang,dir as dirOf} from './i18n.mjs';
import {normalizeOffer,offerActive,quote,comboLine,orderChoices,availability,substitute,selectionErrors,components,adaptLine} from './combo.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const M=()=>W.RestaurantOrderModel;
const today=()=>{const tz=get('modules.storefront.timezone')||'Europe/Madrid';try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz}).format(new Date())}catch{return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date())}};
const eur=minor=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(minor/100);

export function offers(){
  const c=get('modules.composer.combo');
  if(!c||c.enabled===false)return [];
  return (Array.isArray(c.offers)?c.offers:[]).map(normalizeOffer).filter(Boolean);
}
export const activeOffers=()=>offers().filter(o=>offerActive(o,today()));
const offerById=id=>offers().find(o=>o.id===id)||null;

/* precio por separado de un plato, en céntimos, desde el catálogo del pedido */
const priceOfFor=cat=>(id,variant,extras)=>{const u=M().unitPrice(cat,id,extras||[],variant||'');return u===null||u===undefined?null:Math.round(u*100)};
const nameOf=(cat,id)=>cat.get(id)?.name||(get('dishes')||[]).find(d=>d?.id===id)?.name||id;

const adapter={
  sanitize(l,cat){
    const line=adaptLine(l);if(!line||line.unsupported)return l;          /* versión futura: se conserva */
    const o=offerById(line.offerId);
    if(!o||!offerActive(o,today()))return null;
    if(selectionErrors(o,line.choices).length)return null;
    if(line.choices.some(c=>!cat.get(c.itemId)?.orderable))return null;  /* un componente no se puede pedir: fuera entero */
    return {...comboLine(o,line.choices,line.qty)};                         /* revisión y clave de la oferta vigente */
  },
  price(l,cat){
    const o=offerById(l.offerId);if(!o)return null;
    const q=quote(o,l.choices,1,priceOfFor(cat));if(!q.ok)return null;
    const labels=orderChoices(o,l.choices).map(c=>`${o.groups.find(g=>g.id===c.groupId)?.label||c.groupId}: ${nameOf(cat,c.itemId)}`);
    return {name:o.name,image:cat.get(l.choices[0]?.itemId)?.image||'',labels,unit:q.unitMinor/100,saving:q.savingMinor?q.savingMinor/100:0};
  },
  components:l=>components(l)
};

let registered=false;
export function register(){
  if(registered||!M()?.registerLineType)return registered;
  registered=M().registerLineType('combo',adapter);
  return registered;
}

/* ---------- constructor ---------- */
let dlg=null,state=null,lastFocus=null;
const leftOf=id=>{const b=W.RestaurantOrder?.batch?.(id);const orderable=W.RestaurantOrder?.orderable?.(id);if(orderable===false)return 0;return b&&b.limited?b.left:null};
const catalog=()=>{const m=M(),cfg=m.normalize(get('modules.order'));return m.catalog(W.RestaurantOrder?.dishes?.()||get('dishes')||[],cfg)};

function close(){
  if(!dlg)return;dlg.hidden=true;D.documentElement.classList.remove('fs-combo-open');
  D.removeEventListener('keydown',onKey,true);
  (lastFocus&&lastFocus.isConnected?lastFocus:D.querySelector('[data-fs-combo-open]'))?.focus?.();
  state=null;
}
function onKey(e){
  if(!dlg||dlg.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='Tab'){
    const f=[...dlg.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(n=>!n.disabled&&!n.hidden&&n.offsetParent!==null);
    if(!f.length)return;const first=f[0],last=f.at(-1);
    if(e.shiftKey&&D.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&D.activeElement===last){e.preventDefault();first.focus()}
  }
}

export function open(offerId,{choices=[],qty=1,replaceKey=''}={}){
  register();
  const o=offerById(offerId);if(!o)return false;
  lastFocus=D.activeElement;
  state={o,choices:orderChoices(o,choices),qty:Math.max(1,qty|0),replaceKey,pendingSub:null};
  if(!dlg){
    dlg=el('div','fs-combo');dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-labelledby','fs-combo-title');dlg.hidden=true;
    dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
    D.body.append(dlg);
  }
  paint();
  dlg.hidden=false;D.documentElement.classList.add('fs-combo-open');
  D.addEventListener('keydown',onKey,true);
  dlg.querySelector('input:not([disabled])')?.focus();
  return true;
}

function paint(focusSel){
  const {o}=state,cat=catalog(),pf=priceOfFor(cat);
  {const L=shopLang();dlg.lang=L;dlg.dir=dirOf(L)}   /* FS06: el diálogo sigue el idioma y la dirección de la tienda */
  const card=el('div','fs-combo-card');
  const h=el('h2','fs-combo-title',o.name);h.id='fs-combo-title';
  const x=el('button','fs-combo-x','×');x.type='button';x.setAttribute('aria-label','Cerrar el menú');x.onclick=close;
  const tray=el('div','fs-combo-tray');tray.setAttribute('aria-hidden','true');
  state.choices.forEach((c,i)=>{const img=cat.get(c.itemId)?.image;const s=el('span','fs-tray-item');s.style.setProperty('--i',i);
    if(img){const im=el('img');im.src=img;im.alt='';im.loading='lazy';s.append(im)}else s.textContent=nameOf(cat,c.itemId).slice(0,1);tray.append(s)});
  const form=el('form','fs-combo-form');form.noValidate=true;form.onsubmit=e=>{e.preventDefault();addNow()};
  o.groups.forEach(g=>{
    const fs=el('fieldset','fs-combo-group');fs.dataset.group=g.id;
    const leg=el('legend','',g.label);leg.append(el('span','fs-combo-rule',g.min===g.max?` · elige ${g.min}`:` · elige de ${g.min} a ${g.max}`));fs.append(leg);
    const multi=g.max>1;
    g.options.forEach(op=>{
      const id=`fs-c-${g.id}-${op.itemId}${op.variant?'-'+op.variant:''}`;
      const lab=el('label','fs-combo-opt');lab.htmlFor=id;
      const i=el('input');i.type=multi?'checkbox':'radio';i.name=`fs-c-${g.id}`;i.id=id;i.value=op.itemId;i.dataset.group=g.id;i.dataset.item=op.itemId;
      const chosen=state.choices.some(c=>c.groupId===g.id&&c.itemId===op.itemId);i.checked=chosen;
      const left=leftOf(op.itemId),orderable=cat.get(op.itemId)?.orderable;
      const off=!orderable||left===0;
      if(off&&!chosen)i.disabled=true;
      i.onchange=()=>{
        let ch=state.choices.filter(c=>!(c.groupId===g.id&&(!multi||c.itemId===op.itemId)));
        if(i.checked){const n=ch.filter(c=>c.groupId===g.id).length;if(multi&&n>=g.max){i.checked=false;say(`${g.label}: como máximo ${g.max}.`);return}ch.push({groupId:g.id,itemId:op.itemId,...(op.variant?{variant:op.variant}:{})})}
        state.choices=orderChoices(o,ch);state.pendingSub=null;paint(`#${CSS.escape(id)}`);
      };
      lab.append(i,el('span','fs-combo-name',nameOf(cat,op.itemId)),el('span','fs-combo-delta',off?'Agotado':op.deltaMinor?`+ ${eur(op.deltaMinor)}`:'Incluido'));
      fs.append(lab);
    });
    form.append(fs);
  });
  const q=quote(o,state.choices,state.qty,pf);
  const qty=el('div','fs-combo-qty');qty.setAttribute('role','group');qty.setAttribute('aria-label','Cantidad de menús');
  const dec=el('button','','−');dec.type='button';dec.setAttribute('aria-label','Un menú menos');dec.disabled=state.qty<=1;dec.dataset.fsComboDec='1';
  const out=el('output','',String(state.qty));
  const inc=el('button','','+');inc.type='button';inc.setAttribute('aria-label','Un menú más');inc.dataset.fsComboInc='1';
  dec.onclick=()=>{state.qty=Math.max(1,state.qty-1);state.pendingSub=null;paint('[data-fs-combo-dec]')};
  inc.onclick=()=>{state.qty=Math.min(20,state.qty+1);state.pendingSub=null;paint('[data-fs-combo-inc]')};
  qty.append(dec,out,inc);
  const total=el('p','fs-combo-total');total.setAttribute('role','status');total.setAttribute('aria-live','polite');total.dataset.fsComboTotal='1';
  if(q.ok)total.textContent=`Total: ${eur(q.totalMinor)}${q.savingTotalMinor?` · Ahorras ${eur(q.savingTotalMinor)} frente a pedirlo por separado`:''}`;
  else{const miss=o.groups.filter(g=>q.errors.some(e=>e.groupId===g.id&&e.code==='min')).map(g=>g.label);total.textContent=miss.length?`Falta elegir: ${miss.join(', ')}.`:'Revisa la elección.'}
  const sub=el('div','fs-combo-sub');sub.dataset.fsComboSub='1';
  if(state.pendingSub){
    const s=state.pendingSub;
    sub.setAttribute('role','alert');
    sub.append(el('p','',`${nameOf(cat,s.itemId)} no llega para ${state.qty} ${state.qty>1?'menús':'menú'}. ${s.alternatives.length?'Puedes cambiarlo:':'No hay otra opción en este grupo.'}`));
    s.alternatives.forEach(a=>{const b=el('button','fs-combo-swap',`Aceptar ${nameOf(cat,a)} en su lugar`);b.type='button';b.dataset.fsComboSwap=a;
      b.onclick=()=>{state.choices=substitute(o,state.choices,s.groupId,s.itemId,a);state.pendingSub=null;paint('[data-fs-combo-add]');say(`Cambiado por ${nameOf(cat,a)}.`)};sub.append(b)});
  }
  const add=el('button','fs-combo-add',state.replaceKey?'Guardar cambios':'Añadir menú al pedido');add.type='submit';add.dataset.fsComboAdd='1';
  add.setAttribute('aria-disabled',String(!q.ok||!!state.pendingSub));
  const live=el('p','fs-combo-live');live.setAttribute('aria-live','assertive');live.dataset.fsComboLive='1';
  form.append(qty,total,sub,add,live);
  card.append(x,h,tray,form);
  dlg.replaceChildren(card);
  if(focusSel)dlg.querySelector(focusSel)?.focus();
}
const say=t=>{const l=dlg?.querySelector('[data-fs-combo-live]');if(l){l.textContent='';setTimeout(()=>{l.textContent=t},30)}};

function addNow(){
  const {o}=state;
  const err=selectionErrors(o,state.choices);
  if(err.length){const g=o.groups.find(x=>x.id===err[0].groupId);say(`Falta elegir: ${g.label}.`);dlg.querySelector(`fieldset[data-group="${g.id}"] input:not([disabled])`)?.focus();return}
  const av=availability(o,state.choices,state.qty,leftOf);
  if(!av.ok){state.pendingSub=av.out[0];paint();(dlg.querySelector('[data-fs-combo-swap]')||dlg.querySelector('[data-fs-combo-add]'))?.focus();return}
  const line=comboLine(o,state.choices,state.qty);
  const R=W.RestaurantOrder;
  const ok=state.replaceKey?R.replaceLine?.(state.replaceKey,line):R.addLine?.(line);
  if(!ok){say('No se ha podido añadir el menú.');return}
  close();
}

/* la bolsa pide editar un menú */
W.addEventListener('restaurant:order-line-edit',e=>{
  const l=e.detail?.line;if(!l||l.type!=='combo')return;
  open(l.offerId,{choices:l.choices,qty:l.qty,replaceKey:l.key});
});
