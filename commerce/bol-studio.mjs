/* Monta tu bol en el Studio (29/12/2026): lo que se suma al editor de «Platos para montar». DORMIDO (BOL_TEST, nunca en Producción).
   Una casilla para que el plato se monte con las manos, la foto de cada ingrediente y un botón para probarlo tal cual está escrito. */
import {FOTOS,DIR,adivina,fotoDe,cuenta} from './bol-fotos.mjs';
import {normalizeTemplate} from './configurator.mjs';
const W=globalThis,D=globalThis.document,EN={
  'Se monta con las manos: el cliente coge cada ingrediente y lo pone en su bol':'Built by hand: customers pick up each ingredient and place it in their bowl','{n} de {m} opciones tienen foto. Las demás salen con su nombre escrito.':'{n} of {m} options have a photo. The rest show their name in writing.',
  'Sin una base con foto (arroz, quinoa…) el bol empieza vacío.':'With no base that has a photo (rice, quinoa…) the bowl starts empty.','Probarlo como lo verá el cliente':'Try it as customers will see it','Cerrar la prueba':'Close the test','Foto en el bol ':'Photo in the bowl ','Automática: {n}':'Automatic: {n}','Automática: no hay':'Automatic: none','Sin foto':'No photo',
  'Bases':'Bases','Ingredientes':'Ingredients','Salsas':'Sauces','Para espolvorear':'To sprinkle','Complétala antes de probarla.':'Complete it before trying it.','Prueba: no se guarda ni se envía nada.':'Test: nothing is saved or sent.','La foto es una ilustración: el nombre, el precio y los alérgenos son los que escribes tú.':'The photo is only an illustration: the name, price and allergens are the ones you write.'};
EN['Monta tu bol']='Build your bowl';
const en=()=>/^en/i.test(D.documentElement.dataset.locale||D.documentElement.lang||''),t=(s,v={})=>(en()&&EN[s]||s).replace(/\{(\w)\}/g,(m,k)=>v[k]??m),nom=k=>en()?FOTOS[k].en:FOTOS[k].es;
/* en localhost no se pregunta: la tienda no puede llamar al servidor si nadie ha hecho nada (lo vigila fs02) */
export async function encendido(f=W.fetch){if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(W.location.hostname))return false;try{const r=await f('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:W.RestaurantLocal?.id()||'00000000-0000-4000-8000-000000000000',action:'bol-status'})}).then(r=>r.json());return r.ok===true&&r.enabled===true}catch{return false}}
const mini=k=>DIR+(FOTOS[k].tipo==='salsa'?'bote-':'bandeja-')+k+'.webp';

/* la casilla y la prueba, para todo el plato */
export function casilla(h,draft,touch,render){
  const c=h('input',{type:'checkbox',checked:draft.manos===true,'data-bol-manos':''}),n=cuenta({steps:draft.steps}),av=h('p',{class:'fs-admin-help',role:'status'});
  c.onchange=()=>{if(c.checked)draft.manos=true;else delete draft.manos;touch();render();D.querySelector('[data-bol-manos]')?.focus()};
  return h('fieldset',{class:'fs-m13-suggestion','data-bol-studio':''},h('legend',{},t('Monta tu bol')),h('label',{class:'fs-admin-feat'},c,' '+t('Se monta con las manos: el cliente coge cada ingrediente y lo pone en su bol')),
    draft.manos?[h('p',{class:'fs-admin-help','data-bol-cuenta':''},t('{n} de {m} opciones tienen foto. Las demás salen con su nombre escrito.',{n:n.con,m:n.todas})+(n.base?'':' '+t('Sin una base con foto (arroz, quinoa…) el bol empieza vacío.'))),h('p',{class:'fs-admin-help'},t('La foto es una ilustración: el nombre, el precio y los alérgenos son los que escribes tú.')),h('div',{class:'fs-admin-actions'},h('button',{type:'button','data-bol-probar':'',onclick:e=>prueba(h,draft,e.currentTarget,s=>{av.textContent=s})},t('Probarlo como lo verá el cliente'))),av]:null);
}
/* la foto de una opción */
export function foto(h,o,paso,donde,touch){
  const im=h('img',{alt:'',width:48,height:48,style:'width:48px;height:48px;object-fit:contain;flex:none'}),auto=adivina(o.label,paso),g=(l,tipo)=>h('optgroup',{label:t(l)},Object.keys(FOTOS).filter(k=>FOTOS[k].tipo===tipo).map(k=>h('option',{value:k},nom(k)))),
    s=h('select',{'aria-label':`${donde} · ${t('Foto en el bol ').trim().toLowerCase()}`,'data-bol-foto':''},h('option',{value:''},auto?t('Automática: {n}',{n:nom(auto)}):t('Automática: no hay')),h('option',{value:'no'},t('Sin foto')),g('Bases','base'),g('Ingredientes','monton'),g('Salsas','salsa'),g('Para espolvorear','lluvia'));
  s.value=o.pic==='no'||FOTOS[o.pic]?o.pic:'';const pinta=()=>{const k=fotoDe(o,paso);im.src=k?mini(k):DIR+'bandeja-vacia.webp'};pinta();
  s.onchange=()=>{if(s.value)o.pic=s.value;else delete o.pic;pinta();touch()};
  return h('label',{class:'fs-m13-field',style:'display:flex;gap:8px;align-items:center;flex-wrap:wrap'},im,t('Foto en el bol '),s);
}
/* la prueba: el plato tal como está ahora, sin guardar */
async function prueba(h,draft,boton,di){
  const T=normalizeTemplate(draft);if(!T||!T.steps.length){di(t('Complétala antes de probarla.'));return}
  di('');if(!W.RestaurantIdiomas)await new Promise((ok,ko)=>D.head.append(Object.assign(D.createElement('script'),{src:'./dos-idiomas.js',onload:ok,onerror:ko})));
  if(!D.getElementById('bol-css'))await new Promise((ok,ko)=>D.head.append(Object.assign(D.createElement('link'),{id:'bol-css',rel:'stylesheet',href:'./monta-bol.css',onload:ok,onerror:ko})));
  const {monta}=await import('../monta-bol.mjs'),get=k=>W.RestaurantStudioConfig?.get?.(k),d=h('dialog',{'data-bol-prueba':'',style:'border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#262625;color:#f5f0e6;overflow:auto'}),nodo=h('div');
  const x=h('button',{type:'button','data-bol-cerrar':'',onclick:()=>d.close(),style:'font:600 15px/1.2 system-ui,sans-serif;min-height:44px;padding:8px 16px;border:1px solid #f5f0e6;border-radius:8px;background:#161615;color:#f5f0e6;cursor:pointer'},t('Cerrar la prueba'));
  d.append(h('div',{style:'display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px;font:15px/1.4 system-ui,sans-serif'},x,t('Prueba: no se guarda ni se envía nada.')),nodo);D.body.append(d);d.showModal();
  const m=monta(nodo,{template:T,marca:{nombre:get('brand.name')||'',acento:get('brand.accent')||''}});W.__bol=m;d.onclose=()=>{m.destruye();d.remove();delete W.__bol;boton.isConnected?boton.focus():D.querySelector('[data-bol-probar]')?.focus()};
}
