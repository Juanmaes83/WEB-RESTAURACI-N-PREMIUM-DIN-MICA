/* FS05 · Menú combinado — editor mínimo en el Studio (Pedido, ?tienda=ensayo).
   Guarda `modules.composer.combo` = {enabled, offers:[…]} (contrato en commerce/combo.mjs).
   «Crear menú de ejemplo» arma uno con platos de la carta (datos ficticios). La oferta se
   edita como JSON validado: si no es válida no se guarda y se dice por qué. Cada guardado
   sube la revisión de la oferta (las líneas antiguas se recalculan con la vigente). */
import {normalizeOffer} from './combo.mjs';

const W=window,D=document,KEY='modules.composer.combo';
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const write=v=>W.RestaurantStudioConfig.patch({[KEY]:v},{immediate:true});
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};

export function example(dishes){
  const list=(dishes||[]).filter(d=>d&&d.id&&d.enabled!==false);
  const pick=(a,b)=>list.slice(a,b).map((d,i)=>({itemId:d.id,deltaMinor:i===1&&a===2?200:0}));
  return {id:'menu-del-dia',revision:1,name:'Menú del día',baseMinor:1990,
    groups:[{id:'principal',label:'Principal',min:1,max:1,options:pick(0,2)},
            {id:'acompanamiento',label:'Acompañamiento',min:1,max:1,options:pick(2,4)},
            {id:'postre',label:'Postre',min:1,max:1,options:pick(4,6)}].filter(g=>g.options.length)};
}

export function mount(panel){
  if(panel.querySelector('.fs-combo-admin'))return;
  const box=el('section','fs-admin fs-combo-admin');box.setAttribute('aria-labelledby','fs-combo-admin-t');
  const h=el('h4','fs-admin-title','Menú combinado · ensayo');h.id='fs-combo-admin-t';
  const help=el('p','fs-admin-help','Precio fijo por menú con grupos (principal, acompañamiento…) y suplementos. Para que el cliente lo vea, añade el bloque «Menú combinado» en Portada de la tienda.');
  const status=el('p','fs-admin-status');status.setAttribute('role','status');
  const on=el('label','fs-admin-feat');const chk=el('input');chk.type='checkbox';on.append(chk,D.createTextNode(' Menús combinados activos'));
  const ta=el('textarea','fs-combo-json');ta.rows=12;ta.spellcheck=false;ta.setAttribute('aria-label','Ofertas en JSON');
  const row=el('div','fs-admin-actions');
  const ex=el('button','','Crear menú de ejemplo');ex.type='button';
  const save=el('button','fs-admin-save','Guardar ofertas');save.type='button';
  row.append(ex,save);
  box.append(h,help,status,on,ta,row);panel.append(box);
  const say=t=>{status.textContent=t};
  const render=()=>{const c=get(KEY)||{};chk.checked=c.enabled!==false&&!!(c.offers||[]).length;ta.value=JSON.stringify(c.offers||[],null,2)};
  chk.onchange=()=>{const c=get(KEY)||{};write({...c,enabled:chk.checked,offers:c.offers||[]});say(chk.checked?'Menús activos.':'Menús apagados.')};
  ex.onclick=()=>{const c=get(KEY)||{};const offers=[...(c.offers||[]).filter(o=>o.id!=='menu-del-dia'),example(get('dishes'))];write({enabled:true,offers});render();say('Menú de ejemplo creado con platos de la carta.')};
  save.onclick=()=>{
    let raw;try{raw=JSON.parse(ta.value||'[]')}catch(e){say('El JSON no es válido: '+e.message);ta.focus();return}
    if(!Array.isArray(raw)){say('Debe ser una lista de ofertas.');return}
    const prev=new Map(((get(KEY)||{}).offers||[]).map(o=>[o.id,o]));
    const out=[];
    for(const r of raw){const o=normalizeOffer(r);if(!o){say(`Oferta no válida: ${r?.id||'(sin id)'} (necesita id y al menos un grupo con opciones).`);return}
      const old=prev.get(o.id);if(old&&JSON.stringify(normalizeOffer(old))!==JSON.stringify(o))o.revision=Math.max(o.revision,(old.revision|0)+1);out.push(o)}
    write({enabled:chk.checked||out.length>0,offers:out});render();say(`${out.length} ${out.length===1?'oferta guardada':'ofertas guardadas'}.`);
  };
  render();
}
export function attach(){
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  if(find()){mount(find());return}
  const mo=new MutationObserver(()=>{const p=find();if(p){mount(p);mo.disconnect()}});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),30000);
}
