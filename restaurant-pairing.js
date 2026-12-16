/* FICHA 26 — MARIDAJE DESDE LA BODEGA

   En la ficha de un plato, hasta dos bebidas de la Bodega que maridan con él y que se
   pueden servir, de precios distintos (la más asequible y la más alta). Cada una lleva el
   motivo que escribe sala en el Studio. «Para la mesa» adapta la sugerencia al grupo:
   1–2 personas → copa; 3 o más → botella.

   Disponibilidad: una bebida agotada (ficha 06: `modules.order.unavailable` con
   `bodega:<id>:copa|botella`) desaparece de la sugerencia. Si el Pedido está publicado,
   manda su propio criterio (`RestaurantOrder.orderable`).

   Medición (sin confundir con ventas): veces que se vio una sugerencia y bebidas añadidas
   a la bolsa DESDE la sugerencia. No son pedidos confirmados. Se guardan en este
   navegador (`restaurant.pairing.metrics`), sin datos personales.

   Datos: `modules.cellar.pairing.enabled`, `modules.cellar.wines[].dishes` y
   `modules.cellar.wines[].reasons[dishId]`. Apagado por defecto.
*/
(() => {
  'use strict';
  const C=()=>window.RestaurantStudioConfig,CM=()=>window.RestaurantCellarModel;
  const METRICS='restaurant.pairing.metrics';
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};

  /* «6 €», «24,50 €», «18.5» → número; sin cifra → null */
  function price(v){
    const m=String(v??'').replace(/\s/g,'').match(/(\d+(?:[.,]\d{1,2})?)/);
    return m?Number(m[1].replace(',','.')):null;
  }
  const drinkId=(wine,serving)=>globalThis.RestaurantOrderModel?.drinkId?.(wine,serving)||`bodega:${wine}:${serving}`;

  /* ¿se puede servir esta bebida en este formato? */
  function servable(wineId,serving,{unavailable=[],orderable=null}={}){
    const id=drinkId(wineId,serving);
    if(typeof orderable==='function')return !!orderable(id);
    return !unavailable.includes(id);
  }

  /* Puro: las sugerencias para un plato. `group` es el número de comensales. */
  function suggest(dishId,{wines=[],group=2,unavailable=[],orderable=null}={}){
    const serving=group>=3?'botella':'copa';
    const field=serving==='copa'?'glass':'bottle';
    const list=wines.filter(w=>(w.dishes||[]).includes(dishId)).map(w=>{
      /* el formato del grupo; sólo si no tiene precio en él se ofrece el otro. Agotado en ese
         formato → fuera de la sugerencia (no se cambia en silencio a otro precio) */
      const other=[serving==='copa'?'botella':'copa',field==='glass'?'bottle':'glass'];
      const [s,f]=price(w[field])!==null?[serving,field]:other;
      const p=price(w[f]);
      if(p===null||!servable(w.id,s,{unavailable,orderable}))return null;
      return {id:w.id,name:w.name,serving:s,label:w[f],price:p,reason:(w.reasons||{})[dishId]||'',drink:drinkId(w.id,s)};
    }).filter(Boolean).sort((a,b)=>a.price-b.price||a.name.localeCompare(b.name));
    if(!list.length)return [];
    const low=list[0],high=list[list.length-1];
    return high.price>low.price?[low,high]:[low];
  }

  /* ---------- medición local ---------- */
  function readMetrics(){
    try{const m=JSON.parse(localStorage.getItem(METRICS)||'{}');return {shown:Number(m.shown)||0,added:Number(m.added)||0}}catch{return {shown:0,added:0}}
  }
  function bump(key){
    const m=readMetrics();m[key]+=1;
    try{localStorage.setItem(METRICS,JSON.stringify(m))}catch{}
    return m;
  }
  function metrics(){
    const m=readMetrics();
    return {...m,rate:m.shown?Math.round(m.added/m.shown*1000)/10:null,note:'Bebidas añadidas a la bolsa desde la sugerencia, no pedidos confirmados.'};
  }

  /* ---------- en la página ---------- */
  let group=2,current='';
  function settings(){
    const raw=C()?.get?.('modules.cellar')||{},dishes=C()?.get?.('dishes')||[];
    return CM()?.normalize?CM().normalize(raw,dishes):null;
  }
  /* la ficha abierta: la del producto (Class 21) o la clásica (#dish-detail); el bloque va tras sus datos */
  function anchor(){
    const own=document.querySelector('#product-detail[aria-hidden="false"] .upd-grid');
    if(own)return own;
    const classic=document.querySelector('#dish-detail[aria-hidden="false"] .detail-columns, #dish-detail.open .detail-columns, #dish-detail.is-open .detail-columns');
    return classic||null;
  }

  function render(dishId,{count=false}={}){
    document.querySelectorAll('[data-rp-pairing]').forEach(n=>n.remove());
    current=dishId||'';
    const s=settings();
    if(!current||!s||!s.enabled||!s.pairing.enabled)return null;
    const O=window.RestaurantOrder;
    const orderOn=C()?.get?.('modules.order.enabled')===true&&typeof O?.orderable==='function';
    const items=suggest(current,{wines:s.wines,group,unavailable:C()?.get?.('modules.order.unavailable')||[],orderable:orderOn?O.orderable:null});
    if(!items.length)return null;
    const box=el('section','rp-pairing');box.dataset.rpPairing=current;box.setAttribute('aria-label',s.pairing.title);
    const head=el('div','rp-head');head.append(el('h4','rp-title',s.pairing.title));
    const pick=el('label','rp-group');const sel=el('select');sel.dataset.rpGroup='';
    [['2','Para 1–2 personas · copa'],['4','Para 3 o más · botella']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o)});
    sel.value=group>=3?'4':'2';
    sel.addEventListener('change',()=>{group=Number(sel.value);render(current);document.querySelector('[data-rp-group]')?.focus()});
    pick.append(el('span','rp-sr','Para la mesa'),sel);head.append(pick);box.append(head);
    const ul=el('ul','rp-list');
    items.forEach((it,k)=>{
      const li=el('li','rp-item');li.dataset.rpWine=it.id;
      const what=el('div','rp-what');
      what.append(el('strong','',it.name),el('span','rp-price',`${it.serving==='copa'?'Copa':'Botella'} · ${it.label}`));
      if(it.reason)what.append(el('p','rp-reason',it.reason));
      li.append(what);
      if(orderOn){
        const b=el('button','rp-add',`Añadir ${it.serving}`);b.type='button';b.dataset.rpAdd=it.drink;
        b.setAttribute('aria-label',`Añadir ${it.serving} de ${it.name} al pedido`);
        b.addEventListener('click',()=>{if(O.add(it.drink,{qty:1,from:b})){bump('added');b.textContent='Añadida';}});
        li.append(b);
      }
      li.dataset.rpRank=k===0?'asequible':'alta';
      ul.append(li);
    });
    box.append(ul);
    const host=anchor();
    if(!host)return null;
    host.after(box);
    if(count)bump('shown');
    return box;
  }

  const style=()=>{
    if(document.getElementById('rp-styles'))return;
    const st=el('style');st.id='rp-styles';
    st.textContent=`.rp-pairing{margin:18px 0;padding:14px 16px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:12px}
.rp-head{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between}
.rp-title{margin:0;font-size:1rem}.rp-group select{font:inherit;min-height:36px;padding:0 10px;border-radius:8px;border:1px solid color-mix(in srgb,currentColor 45%,transparent);background:transparent;color:inherit}
.rp-group option{color:#17130f;background:#f6f1e6}
.rp-add:focus-visible,.rp-group select:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.rp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rp-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}
.rp-item{display:flex;gap:12px;align-items:center;justify-content:space-between}
.rp-what{display:grid;gap:2px;min-width:0}.rp-what strong{overflow-wrap:anywhere}
.rp-price{opacity:.85}.rp-reason{margin:2px 0 0;font-style:italic;opacity:.9}
.rp-add{flex:none;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer}`;
    document.head.append(st);
  };

  /* el plato de la ficha abierta, si el aviso no lo trae: la clásica lo tiene en #detail-visual, la de Class 21 en su diálogo */
  const openDishId=()=>document.querySelector('#product-detail[aria-hidden="false"]')?.dataset.product
    ||(document.querySelector('#dish-detail.is-open, #dish-detail[aria-hidden="false"]')&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id)||'';
  function onOpen(e){style();render(e?.detail?.id||openDishId(),{count:true})}
  function onClose(){document.querySelectorAll('[data-rp-pairing]').forEach(n=>n.remove());current=''}
  if(typeof window!=='undefined'){
  window.addEventListener('restaurant:dish-detail-open',onOpen);
  window.addEventListener('restaurant:dish-detail-close',onClose);
  window.addEventListener('restaurant:product-detail-open',onOpen);
  window.addEventListener('restaurant:product-detail-close',onClose);
  /* con la ficha ya abierta, el plato puede llegar un poco después o cambiar (anterior / siguiente) */
  const visual=document.querySelector('#detail-visual');
  if(visual)new MutationObserver(()=>{const id=openDishId();if(id&&id!==current){style();render(id,{count:true})}})
    .observe(visual,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id']});
  /* un cambio de disponibilidad o de la bodega con la ficha abierta rehace la sugerencia */
  document.addEventListener('restaurant:config-applied',()=>{if(current&&document.querySelector('[data-rp-pairing]'))render(current)});
  }

  const api={price,suggest,servable,metrics,render};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.RestaurantPairing=Object.freeze(api);
})();
