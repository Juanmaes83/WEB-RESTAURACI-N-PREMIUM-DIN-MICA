/* FS01 · Carta comercial — escaparate de compra rápida (demo con ?tienda=ensayo).

   Buscador, categorías y tarjetas sobre la carta real del Studio. Cada tarjeta abre la
   ficha compartida (Class 21, `RestaurantProductDetail.open`); la compra la sigue haciendo
   el Pedido (Class 32) dentro de la ficha. Sin Pedido activo se puede leer la carta.
   No cobra, no guarda pedidos y no sustituye la portada: se añade como una sección más.
   Al cambiar la configuración (`restaurant:config-applied`) se repinta conservando la
   búsqueda, la categoría y el foco por id; si el plato enfocado desaparece, el foco vuelve
   al título. `window.RestaurantStorefront.unmount()` lo retira y suelta los listeners. */
import {buildCatalog,filterCatalog,formatPrice,slug} from './catalog.mjs';

const W=window,D=document;
const wait=async(test,ms=20000)=>{const t0=performance.now();while(!test()){if(performance.now()-t0>ms)return false;await new Promise(r=>setTimeout(r,80))}return true};
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const get=k=>{try{return W.RestaurantStudioConfig?.get?.(k)}catch{return undefined}};

const ICONS={
  pizza:'<path d="M12 21 3.5 6.5a14 14 0 0 1 17 0Z"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="13" r="1.2"/>',
  bodega:'<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0Z"/><path d="M12 12.5V20M8.5 20h7"/>',
  postre:'<path d="M5 11h14l-2 9H7Z"/><path d="M7 11a5 5 0 0 1 10 0"/>',
  platos:'<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M4 4v5M20 4v5"/>'
};
const iconFor=id=>{const k=/pizza/.test(id)?'pizza':/bodega|bebida|vino|drink/.test(id)?'bodega':/postre|dulce|dessert/.test(id)?'postre':'platos';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`};
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>';

async function start(){
  if(!await wait(()=>W.RestaurantStudioConfig?.get&&W.RestaurantOrderModel&&W.RestaurantOrder?.dishes))return;
  const model=W.RestaurantOrderModel,order=W.RestaurantOrder;
  const locationId=()=>slug(get('brand.name')||'local');
  const store=k=>`restaurant.fs01.${k}.${locationId()}`;
  const read=(k,f)=>{try{return JSON.parse(sessionStorage.getItem(store(k))||'null')??f}catch{return f}};
  const write=(k,v)=>{try{sessionStorage.setItem(store(k),JSON.stringify(v))}catch{}};
  const favRead=()=>{try{return new Set(JSON.parse(localStorage.getItem(store('fav'))||'[]'))}catch{return new Set()}};
  const favWrite=s=>{try{localStorage.setItem(store('fav'),JSON.stringify([...s]))}catch{}};

  /* ---------- estructura ---------- */
  const root=el('section','fs-store');root.id='fs-tienda';root.setAttribute('aria-labelledby','fs-title');root.dataset.fs01='mounted';
  const head=el('header','fs-head');
  const title=el('h2','fs-title','Pide en un momento');title.id='fs-title';title.tabIndex=-1;
  const lede=el('p','fs-lede','Busca un plato, filtra por categoría y abre su ficha para elegir opciones.');
  const demo=el('p','fs-demo','Demo de tienda · usa la carta del Studio · no cobra ni envía pedidos');
  const previewNote=el('p','fs-preview','Vista previa del Studio · sin guardar');previewNote.hidden=true;
  head.append(title,lede,demo,previewNote);
  const tools=el('div','fs-tools');
  const label=el('label','fs-label','Buscar en la carta');label.htmlFor='fs-search';
  const field=el('div','fs-field');
  const input=el('input','fs-search');input.id='fs-search';input.type='search';input.autocomplete='off';input.placeholder='Pizza, rúcula, vino…';input.setAttribute('enterkeyhint','search');
  const clear=el('button','fs-clear','Limpiar');clear.type='button';clear.hidden=true;
  field.append(input,clear);
  const chips=el('div','fs-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label','Categorías');
  const count=el('p','fs-count');count.setAttribute('aria-live','polite');count.id='fs-count';
  tools.append(label,field,chips,count);
  const grid=el('ul','fs-grid');grid.setAttribute('aria-describedby','fs-count');
  const empty=el('div','fs-empty');empty.hidden=true;
  const blocked=el('div','fs-blocked');blocked.hidden=true;blocked.setAttribute('role','alert');
  root.append(head,tools,blocked,grid,empty);

  const anchor=D.querySelector('main > section, main .hero, .hero');
  if(anchor&&anchor.parentNode)anchor.after(root);else (D.querySelector('main')||D.body).prepend(root);

  /* ---------- estado ---------- */
  let state={query:'',category:'all',...read('state',{})};
  let cat=null,favs=favRead(),lastTrigger='',watch=0,previewAdmin=null;
  input.value=state.query||'';

  const snapshot=()=>{
    const pizzas=get('motion.orbitalStyle')==='pizza-slice-orbit'?order.pizzas():[];
    const lang=(D.documentElement.lang||'es').slice(0,2);
    return buildCatalog({
      locationId:locationId(),revision:Number(get('revision'))||0,currency:model.normalize(get('modules.order')).currency||'EUR',
      dishes:get('dishes')||[],pizzas,drinks:model.drinks(get('modules.cellar')),
      order:get('modules.order'),translations:get('i18n')?.[lang]?.dishes,
      /* FS02: catálogo administrable (o la copia en vista previa del Studio) */
      admin:previewAdmin||get('modules.storefront.catalog')||null,lang
    },model);
  };

  function renderChips(){
    const all=[{id:'all',label:'Todo',count:cat.items.length},...cat.categories];
    if(!all.some(c=>c.id===state.category))state.category='all';
    chips.innerHTML=all.map(c=>`<button type="button" class="fs-chip" data-fs-cat="${c.id}" aria-pressed="${c.id===state.category}">${c.id==='all'?'':iconFor(c.id)}<span></span><small>${c.count}</small></button>`).join('');
    chips.querySelectorAll('.fs-chip').forEach((b,i)=>{b.querySelector('span').textContent=all[i].label});
  }
  function card(it){
    const li=el('li','fs-card');li.dataset.fsId=it.id;li.dataset.status=it.status;
    const fig=el('div','fs-media');
    if(it.image){const img=el('img');img.src=it.image;img.alt='';img.loading='lazy';img.decoding='async';fig.append(img)}
    else fig.insertAdjacentHTML('beforeend',iconFor(it.categoryId));
    if(it.status==='sold_out')fig.append(el('span','fs-badge','Agotado'));
    else if(it.featured)fig.append(el('span','fs-badge fs-badge-rec','Recomendado'));
    const body=el('div','fs-body');
    const h=el('h3','fs-name',it.name);
    const p=el('p','fs-short',it.short||it.ingredients||'');
    const row=el('div','fs-row');
    const price=el('strong','fs-price',formatPrice(it,cat.currency));
    const fav=el('button','fs-fav');fav.type='button';fav.innerHTML=HEART;fav.dataset.fsFav=it.id;
    fav.setAttribute('aria-pressed',String(favs.has(it.id)));fav.setAttribute('aria-label',`Guardar ${it.name}`);
    row.append(price,fav);
    const open=el('button','fs-open',it.status==='sold_out'?'Ver ficha':it.hasOptions?'Ver opciones':'Ver ficha');
    open.type='button';open.dataset.fsOpen=it.id;open.setAttribute('aria-label',`${open.textContent}: ${it.name}`);
    body.append(h,p,row,open);
    li.append(fig,body);
    return li;
  }
  function render(){
    const active=D.activeElement,focusId=root.contains(active)?(active.dataset.fsOpen||active.dataset.fsFav||''):'';
    const focusKind=active?.dataset?.fsFav?'fav':active?.dataset?.fsOpen?'open':active?.dataset?.fsCat?'cat':active===input?'input':'';
    const focusCat=active?.dataset?.fsCat||'';
    cat=snapshot();
    root.dataset.location=cat.locationId;
    root.dataset.preview=String(!!previewAdmin);
    if(!cat.ok){
      blocked.hidden=false;grid.hidden=true;grid.replaceChildren();empty.hidden=true;chips.innerHTML='';
      blocked.textContent=`Esta carta no se puede publicar: hay platos con el mismo identificador (${cat.errors.map(e=>e.id).join(', ')}). Corrígelo en el Studio.`;
      count.textContent='';return;
    }
    blocked.hidden=true;grid.hidden=false;
    renderChips();
    const list=filterCatalog(cat,state);
    grid.replaceChildren(...list.map(card));
    count.textContent=list.length===1?'1 resultado':`${list.length} resultados`;
    clear.hidden=!state.query;
    empty.hidden=list.length>0;
    if(!list.length){
      empty.replaceChildren(el('p','',state.query?`No hay nada que coincida con «${state.query}».`:'Esta categoría no tiene platos ahora mismo.'));
      const b=el('button','fs-reset','Ver toda la carta');b.type='button';b.onclick=()=>{state={query:'',category:'all'};input.value='';save();render();input.focus()};
      empty.append(b);
    }
    /* foco: por id; si el plato ya no está, al título */
    if(focusKind==='input')return;
    if(focusKind==='cat'){chips.querySelector(`[data-fs-cat="${CSS.escape(focusCat)}"]`)?.focus();return}
    if(focusId){
      const sel=focusKind==='fav'?`[data-fs-fav="${CSS.escape(focusId)}"]`:`[data-fs-open="${CSS.escape(focusId)}"]`;
      const n=grid.querySelector(sel);(n||title).focus({preventScroll:!n});
    }
  }
  const save=()=>write('state',{query:state.query,category:state.category});

  /* ---------- eventos ---------- */
  const onInput=()=>{state.query=input.value;save();render()};
  const onClear=()=>{state.query='';input.value='';save();render();input.focus()};
  const onChips=e=>{const b=e.target.closest('[data-fs-cat]');if(!b)return;state.category=b.dataset.fsCat;save();render();chips.querySelector(`[data-fs-cat="${CSS.escape(state.category)}"]`)?.focus()};
  /* la ficha (u otro motor) puede mover el foco al cerrarse: se reafirma unos instantes después */
  const focusBack=()=>{const n=lastTrigger&&grid.querySelector(`[data-fs-open="${CSS.escape(lastTrigger)}"]`);(n||title).focus({preventScroll:true})};
  const restore=()=>{
    clearInterval(watch);watch=0;
    focusBack();
    const again=()=>{const a=D.activeElement;if(!W.RestaurantProductDetail?.isOpen?.()&&(!a||a===D.body||!root.contains(a)))focusBack()};
    requestAnimationFrame(again);setTimeout(again,120);setTimeout(()=>{again();lastTrigger=''},400);
  };
  const onGrid=e=>{
    const f=e.target.closest('[data-fs-fav]');
    if(f){const id=f.dataset.fsFav;favs.has(id)?favs.delete(id):favs.add(id);favWrite(favs);f.setAttribute('aria-pressed',String(favs.has(id)));return}
    const o=e.target.closest('[data-fs-open]');if(!o)return;
    lastTrigger=o.dataset.fsOpen;
    const PD=W.RestaurantProductDetail;
    const okOpen=PD?.open?.(lastTrigger)!==false&&!!PD;
    if(!okOpen){root.dataset.fsNotice='sin-ficha';return}
    clearInterval(watch);
    let seen=false;
    watch=setInterval(()=>{const open=!!PD.isOpen?.();if(open)seen=true;else if(seen)restore()},150);
    setTimeout(()=>{if(!seen){clearInterval(watch);watch=0}},8000);
  };
  let pending=0;
  const onDetailClose=()=>{if(watch)restore()};
  const onConfig=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{favs=favRead();render()})};
  input.addEventListener('input',onInput);
  clear.addEventListener('click',onClear);
  chips.addEventListener('click',onChips);
  grid.addEventListener('click',onGrid);
  D.addEventListener('restaurant:config-applied',onConfig);
  /* FS02: el editor del catálogo se descarga solo al abrir el Studio */
  const onStudio=e=>{if(e.target.closest?.('.studio-open'))import('./catalog-studio.mjs').then(m=>m.attach()).catch(err=>console.error('[storefront] catalog studio',err))};
  D.addEventListener('click',onStudio,true);
  /* el selector ES/EN cambia <html lang> sin evento: se observa el atributo */
  const langObs=new MutationObserver(onConfig);langObs.observe(D.documentElement,{attributes:true,attributeFilter:['lang']});
  W.addEventListener('restaurant:motion-change',onConfig);
  W.addEventListener('restaurant:dish-detail-close',onDetailClose);

  render();
  D.documentElement.dataset.storefront='ready';

  W.RestaurantStorefront=Object.freeze({
    state:()=>({locationId:cat?.locationId,revision:cat?.revision,ok:cat?.ok,query:state.query,category:state.category,
      visible:[...grid.querySelectorAll('[data-fs-id]')].map(n=>n.dataset.fsId)}),
    render,
    preview(admin){previewAdmin=admin&&typeof admin==='object'?admin:null;previewNote.hidden=!previewAdmin;render()},
    unmount(){
      clearInterval(watch);cancelAnimationFrame(pending);
      D.removeEventListener('restaurant:config-applied',onConfig);D.removeEventListener('click',onStudio,true);langObs.disconnect();W.removeEventListener('restaurant:motion-change',onConfig);W.removeEventListener('restaurant:dish-detail-close',onDetailClose);
      root.remove();delete D.documentElement.dataset.storefront;delete W.RestaurantStorefront;
    }
  });
}
if(new URLSearchParams(location.search).get('tienda')==='ensayo'&&W.top===W&&!W.RestaurantStorefront)start();
