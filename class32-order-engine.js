/* CLASS 32 — PEDIDO · MOTOR

   La web enseñaba los platos pero no dejaba pedirlos. Este módulo añade lo mínimo para
   pasar de mostrar a vender sin tocar ningún motor:

     · en la ficha compartida (`#dish-detail`, la que abren los seis motores del
       GROUP A) aparece un bloque con los extras del plato, la cantidad y «Añadir»;
     · un botón «Pedido» con contador en la barra superior (y otro dentro de la ficha,
       porque la ficha la tapa), y una bolsa lateral con cantidades, total y el
       objetivo opcional («te faltan 6 € para…»);
     · al añadir, una copia de la foto vuela a la bolsa (no con movimiento reducido).

   Tres niveles, separados y visibles en la propia bolsa:
     · LOCAL: la bolsa vive en el navegador (localStorage, una por restaurante);
     · SIMULADO: «Confirmar pedido (prueba)» registra el pedido en el navegador con una
       referencia y lo dice claramente: no va a cocina ni se cobra nada;
     · REAL: WhatsApp (enlace wa.me con el pedido escrito) o el enlace de pedidos del
       restaurante. No hay pagos.

   Lee `modules.order` y `dishes`; no conoce ningún plato, extra ni texto concreto.
   Apagado = sin DOM, sin estilos y sin escuchas (la carga la decide el runtime guard). */
(() => {
  'use strict';
  const M=window.RestaurantOrderModel;
  if(!M||window.RestaurantOrder)return;
  const root=document.documentElement;
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const KEY='modules.order';
  const raw=()=>window.RestaurantStudioConfig?.get?.(KEY)??window.RestaurantDefaults?.modules?.order;
  /* la carta con los nombres en el idioma que está mostrando la web (Class 06 traduce
     con `i18n[idioma].dishes` y marca el idioma en <html lang>) */
  const dishes=()=>{
    const list=window.RestaurantStudioConfig?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const i18n=window.RestaurantStudioConfig?.get?.('i18n')??window.RestaurantDefaults?.i18n;
    const names=i18n?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?.name?{...d,name:names[d.id].name}:d);
  };
  /* los vinos de la Bodega (Class 36), si está publicada */
  /* Pizza (Class 11) tiene su propio modelo de producto (`pizzaSliceOrbit.products`): entran en el catálogo del
     pedido con su id, nombre, precio e imagen, sin volverse platos de la carta (un id que ya está en la carta manda). */
  const pizzas=()=>{
    const list=window.RestaurantStudioConfig?.get?.('pizzaSliceOrbit.products')??window.RestaurantDefaults?.pizzaSliceOrbit?.products??[];
    return (Array.isArray(list)?list:[]).filter(p=>p&&p.id).map(p=>({id:p.id,name:p.name||p.id,price:p.price??null,
      /* su foto es la porción que el motor ya enseña (viene de su manifiesto), no una fuente nueva */
      image:p.image||document.querySelector(`.ps-slice[data-id="${CSS.escape(p.id)}"] .ps-slice-img`)?.getAttribute('src')||''}));
  };
  const catalogDishes=()=>{const d=dishes(),ids=new Set(d.map(x=>x?.id));return d.concat(pizzas().filter(p=>!ids.has(p.id)))};
  const cellar=()=>window.RestaurantStudioConfig?.get?.('modules.cellar')??window.RestaurantDefaults?.modules?.cellar;
  const brand=()=>window.RestaurantStudioConfig?.get?.('brand.name')??window.RestaurantDefaults?.brand?.name??'restaurant';
  const slug=s=>String(s||'restaurant').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';

  let c=M.normalize(raw()),cat=new Map(),bag=[],storeKey='',mounted=false,lastOrder=null,sent=false;
  /* FS04 · ficha comprable (solo en la tienda: ?tienda=ensayo, o ?tienda=1 si el servidor la enciende): variante obligatoria, extras agotados,
     instrucciones por línea y «Consultar». Fuera del ensayo el pedido es el de siempre. */
  const FS04=(()=>{try{return new URLSearchParams(location.search).get('tienda')==='ensayo'||root.dataset.tienda==='on'}catch{return false}})();
  const FS_WHY={'variant-required':'Elige una opción para añadir.','extra-unavailable':'Hay un extra agotado: quítalo para añadir.',ask:'Precio a consultar en el restaurante.'};
  let nodes={},blockDish=null,blockEl=null,blockQty=1,drawerTrigger=null,pending=0;

  /* ---------- guardado local (una bolsa por restaurante) ---------- */
  const keyFor=()=>`restaurant-order:${slug(brand())}`;
  function load(){
    loadSold();
    storeKey=keyFor();
    try{const v=JSON.parse(localStorage.getItem(storeKey)||'{}');bag=Array.isArray(v.bag)?v.bag:[];lastOrder=v.last||null}
    catch{bag=[];lastOrder=null}
  }
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify({bag,last:lastOrder}))}catch{}
  }
  /* 5.16 · hornada: lo vendido HOY, por restaurante (nivel 1: este navegador). Otro día empieza de cero.
     Nivel 2 (Fase C): el mismo contador en el backend, compartido por todos los clientes. */
  let sold={},soldDay='';
  const batchKey=()=>`restaurant-batch:${slug(brand())}`;
  function loadSold(){
    const today=M.dayKey();
    try{const v=JSON.parse(localStorage.getItem(batchKey())||'{}');sold=v.day===today&&v.sold&&typeof v.sold==='object'?v.sold:{}}catch{sold={}}
    soldDay=today;
  }
  function saveSold(){try{localStorage.setItem(batchKey(),JSON.stringify({day:soldDay,sold}))}catch{}}
  function soldToday(){if(soldDay!==M.dayKey())loadSold();return sold}
  const batchOf=id=>M.batchInfo(c,id,{sold:soldToday(),bag});

  /* ---------- montaje ---------- */
  const BAG_ICON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 8h12l-1 12H7L6 8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function bagButton(where){
    const b=el('button',`ord-bag-btn ord-bag-${where}`);b.type='button';
    b.dataset.orderOpen=where;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','order-bag');
    b.innerHTML=`<span class="ord-bag-icon">${BAG_ICON}</span><span class="ord-bag-label"></span><span class="ord-count" data-order-count>0</span>`;
    b.addEventListener('click',()=>open(b));
    return b;
  }
  function mount(){
    if(mounted)return;
    mounted=true;
    load();
    const actions=$('.topbar .nav-actions');
    nodes.top=bagButton('top');
    if(actions)actions.insertBefore(nodes.top,$('.reserve-open',actions)||null);else document.body.append(nodes.top);
    nodes.drawer=buildDrawer();
    nodes.live=el('p','ord-live');nodes.live.setAttribute('aria-live','polite');nodes.live.dataset.orderLive='1';
    document.body.append(nodes.drawer,nodes.live);
    window.addEventListener('restaurant:dish-detail-open',onDetailOpen);
    window.addEventListener('restaurant:dish-detail-close',onDetailClose);
    window.addEventListener('restaurant:product-detail-open',onDetailOpen);
    window.addEventListener('restaurant:product-detail-close',onDetailClose);
    window.addEventListener('keydown',onKey,true);
    watchVisual();
    root.dataset.order='ready';
  }
  function unmount(){
    if(!mounted){root.dataset.order='off';return}
    close(true);
    window.removeEventListener('restaurant:dish-detail-open',onDetailOpen);
    window.removeEventListener('restaurant:dish-detail-close',onDetailClose);
    window.removeEventListener('restaurant:product-detail-open',onDetailOpen);
    window.removeEventListener('restaurant:product-detail-close',onDetailClose);
    window.removeEventListener('keydown',onKey,true);
    visualObs?.disconnect();visualObs=null;
    Object.values(nodes).forEach(n=>n?.remove?.());
    $$('[data-order-block],.ord-ghost').forEach(n=>n.remove());
    try{if(blockEl?.isConnected)blockEl.remove()}catch(e){}
    try{if(nodes.inDetail?.isConnected)nodes.inDetail.remove()}catch(e){}
    blockEl=null;
    nodes={};blockDish=null;mounted=false;
    delete root.dataset.orderCount;
    root.dataset.order='off';
  }

  /* ---------- la ficha compartida ---------- */
  /* Fichas donde va el bloque. La compartida (`#dish-detail`, GROUP A) y la propia de Pizza (`#product-detail`,
     el diálogo de Class 21). Gana la primera abierta. Cada una dice dónde va el bloque y de dónde vuela la foto. */
  const HOSTS=[
    {key:'shared',root:()=>$('#dish-detail'),
      open:r=>root.dataset.dishDetail==='open'||r.getAttribute('aria-hidden')==='false',
      copy:r=>$('.detail-copy',r),anchor:c=>$('#detail-description',c),before:c=>$('.detail-bottom',c),
      id:()=>$('#detail-visual .orbit-dish')?.dataset.id||null,
      from:()=>$('#detail-visual img')||$('#detail-visual .orbit-dish')},
    {key:'pizza',root:()=>$('#product-detail.upd-dialog'),
      open:r=>r.getAttribute('aria-hidden')==='false',
      copy:r=>$('.upd-copy',r),anchor:c=>$('[data-upd="description"]',c),before:c=>$('.upd-grid',c),
      id:r=>r.dataset.product||null,
      from:r=>$('.upd-image',r)}
  ];
  /* Fichas de las experiencias que la shell abre en un iframe (Dish Stage, Product Rail): el puente del hijo
     (`class32-order-frame.js`) registra la suya aquí. Una sola bolsa y un solo catálogo, los de esta página.
     Si el iframe ya no existe, su ficha se olvida sin error. */
  const frameHosts=new Set();
  /* un nodo de un iframe ya cerrado sigue «conectado» a su documento muerto (sin ventana) y Chrome le quita las
     escuchas: no vale como vivo */
  const alive=n=>{try{return !!n&&n.isConnected&&!!n.ownerDocument?.defaultView}catch(e){return false}};
  const openHost=()=>{
    for(const h of HOSTS){const r=h.root();if(r&&h.open(r))return {h,r}}
    for(const h of [...frameHosts]){
      try{const r=h.root();if(alive(r)&&h.open(r))return {h,r}}catch(e){frameHosts.delete(h)}
    }
    return null;
  };
  const detail=()=>openHost()?.r||$('#dish-detail');
  const detailOpen=()=>!!openHost();
  const detailDishId=()=>{const o=openHost();return o?o.h.id(o.r):null};
  function onDetailOpen(e){
    const id=e?.detail?.id||detailDishId();
    blockQty=1;
    renderBlock(id);
  }
  function onDetailClose(){blockDish=null}
  /* El aviso de «ficha abierta» lleva el plato que hay en #detail-visual EN ESE INSTANTE. Según el motor que la
     abre, el plato puede entrar en la ficha un poco después (en un equipo lento, fotogramas después): el bloque se
     quedaba con el plato anterior o sin plato. Si cambia el plato de la ficha abierta, el bloque se rehace. */
  let visualObs=null;
  function watchVisual(){
    const v=$('#detail-visual');if(!v||visualObs)return;
    visualObs=new MutationObserver(()=>{const id=detailDishId();if(id&&id!==blockDish&&detailOpen()){blockQty=1;renderBlock(id)}});
    visualObs.observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id']});
  }
  function ensureDetailBag(){
    const d=detail();
    if(!d)return null;
    if(!alive(nodes.inDetail)){nodes.inDetail=bagButton('detail');d.append(nodes.inDetail);paintButtons(M.totals(bag,cat,c))}
    else if(nodes.inDetail.parentNode!==d)d.append(nodes.inDetail);   // otra ficha abierta (Pizza): el botón va con ella
    return nodes.inDetail;
  }
  function renderBlock(id){
    const o=openHost(),d=o?.r||$('#dish-detail'),copy=d&&(o?o.h.copy(d):$('.detail-copy',d));
    $$('[data-order-block]').forEach(n=>{if(!copy||!copy.contains(n)||n.dataset.dish!==id)n.remove()});
    /* el bloque de otra ficha (la de un iframe) no está en este documento: se quita a mano */
    if(alive(blockEl)&&(!copy||!copy.contains(blockEl)||blockEl.dataset.dish!==id))blockEl.remove();
    if(!copy||!id){blockDish=null;blockEl=null;return}
    if(o?.h.bag!==false)ensureDetailBag();
    const dish=cat.get(id);
    let block=$('[data-order-block]',copy);
    const prevExtras=block&&block.dataset.dish===id?new Set($$('[data-order-extra]:checked',block).map(i=>i.value)):new Set();
    const prevVariant=block&&block.dataset.dish===id?blockVariant(block):'';
    /* junto al precio y la descripción: en una ficha larga, al final quedaría escondido */
    if(!block){block=el('div','ord-block');block.dataset.orderBlock='1';
      const h=o?.h||HOSTS[0],anchor=h.anchor(copy);
      if(anchor)anchor.after(block);else{const b=h.before(copy);copy.insertBefore(block,b&&b.parentNode===copy?b:null)}}
    block.dataset.dish=id;blockDish=id;blockEl=block;
    if(!dish){block.replaceChildren();block.hidden=true;return}
    block.hidden=false;
    /* con «La carta que reacciona» encendida, si sigue igual de agotado no se vacía: borraría el botón de recambio con el dedo encima */
    const pon=p=>{if(root.dataset.cartaReacciona!=='lista'||!block.firstElementChild?.isEqualNode(p))block.replaceChildren(p)};
    if(!dish.orderable){
      const p=el('p','ord-reason',dish.reason==='ask'?c.labels.ask:c.labels.unavailable);p.dataset.orderReason=dish.reason;
      pon(p);return;
    }
    const hb=batchOf(id);
    if(!hb.soldOut)block.replaceChildren();
    if(hb.limited){
      const p=el('p','ord-batch',hb.text);p.dataset.orderBatch=String(hb.left);p.classList.toggle('is-low',hb.low);p.classList.toggle('is-out',hb.soldOut);
      /* agotado: ni extras ni cantidad ni «Añadir» (lo que ya está en la bolsa sigue ahí) */
      if(hb.soldOut){pon(p);block.dataset.orderSoldOut='1';return}
      block.append(p);
    }
    delete block.dataset.orderSoldOut;
    blockQty=Math.max(1,hb.limited?Math.min(blockQty,hb.left):blockQty);
    /* variantes de precio (media / entera…): una sola elegida, la primera por defecto */
    if(dish.variants?.length){
      const fs=el('fieldset','ord-variants');fs.append(el('legend','',c.labels.variant));
      const chosen=FS04?(dish.variants.some(v=>v.id===prevVariant)?prevVariant:''):M.variantOf(cat,id,prevVariant);
      if(FS04){fs.dataset.fsRequired='1';fs.querySelector('legend').append(el('span','fs-req',' · obligatorio'))}
      dish.variants.forEach(v=>{
        const l=el('label','ord-variant');const i=el('input');i.type='radio';i.name=`ord-variant-${id}`;i.value=v.id;i.dataset.orderVariant=v.id;i.checked=v.id===chosen;
        i.addEventListener('change',updateBlockTotal);
        l.append(i,el('span','',v.label),el('b','',M.format(v.price,c)));fs.append(l);
      });
      block.append(fs);
    }
    if(dish.extras.length){
      const fs=el('fieldset','ord-extras');fs.append(el('legend','',c.labels.extras));
      dish.extras.forEach(x=>{
        const l=el('label','ord-extra');const i=el('input');i.type='checkbox';i.value=x.id;i.dataset.orderExtra=x.id;i.checked=prevExtras.has(x.id);
        i.addEventListener('change',updateBlockTotal);
        const off=FS04&&c.unavailable.includes(x.id);
        if(off){i.disabled=true;i.checked=false;l.classList.add('is-off')}
        l.append(i,el('span','',x.label),el('b','',off?'Agotado':`+ ${M.format(x.price,c)}`));fs.append(l);
      });
      block.append(fs);
    }
    if(FS04){
      const w=el('div','fs-line-note');const nid=`fs-note-${id}`;
      const lab=el('label','','Instrucciones para cocina (opcional)');lab.htmlFor=nid;
      const ta=el('textarea');ta.id=nid;ta.rows=2;ta.maxLength=M.NOTE_MAX;ta.dataset.orderLineNote='1';ta.placeholder='Ej.: sin cebolla';
      ta.setAttribute('aria-describedby',`${nid}-n`);ta.autocomplete='off';
      const cnt=el('small','fs-note-count',`0/${M.NOTE_MAX}`);cnt.id=`${nid}-n`;
      ta.addEventListener('input',()=>{cnt.textContent=`${ta.value.length}/${M.NOTE_MAX}`});
      w.append(lab,ta,cnt,el('small','fs-note-help','Se envía solo con este pedido; no sirve para avisar de alergias.'));
      const why=el('p','fs-why');why.dataset.orderWhy='1';why.setAttribute('role','status');
      block.append(w,why);
    }
    const row=el('div','ord-row');
    const q=el('div','ord-qty');q.setAttribute('role','group');q.setAttribute('aria-label',c.labels.quantity);
    const dec=el('button','','−');dec.type='button';dec.dataset.orderDec='1';dec.setAttribute('aria-label','Uno menos');
    const out=el('output','',String(blockQty));out.dataset.orderQty='1';
    const inc=el('button','','+');inc.type='button';inc.dataset.orderInc='1';inc.setAttribute('aria-label','Uno más');
    dec.onclick=()=>{blockQty=Math.max(1,blockQty-1);updateBlockTotal()};
    inc.onclick=()=>{const hb=batchOf(id);blockQty=Math.min(99,hb.limited?Math.max(1,hb.left):99,blockQty+1);updateBlockTotal()};
    q.append(dec,out,inc);
    const add=el('button','ord-add');add.type='button';add.dataset.orderAdd='1';
    add.append(el('span','',c.labels.add),el('span','ord-add-total'));
    add.querySelector('.ord-add-total').dataset.orderLineTotal='1';
    add.onclick=()=>addFromBlock(block);
    row.append(q,add);block.append(row);
    updateBlockTotal();
  }
  const curBlock=()=>alive(blockEl)?blockEl:$('[data-order-block]');
  function blockExtras(block=curBlock()){return block?$$('[data-order-extra]:checked',block).map(i=>i.value):[]}
  function blockVariant(block=curBlock()){return block?$('[data-order-variant]:checked',block)?.value||'':''}
  function updateBlockTotal(){
    const block=curBlock();if(!block||!blockDish)return;
    const unit=M.unitPrice(cat,blockDish,blockExtras(block),blockVariant(block));
    const out=$('[data-order-qty]',block);if(out)out.textContent=String(blockQty);
    const dec=$('[data-order-dec]',block);if(dec)dec.disabled=blockQty<=1;
    const hb=batchOf(blockDish),inc=$('[data-order-inc]',block);if(inc)inc.disabled=hb.limited&&blockQty>=hb.left;
    const t=$('[data-order-line-total]',block);if(t)t.textContent=unit===null?'':` · ${M.format(unit*blockQty,c)}`;
    if(FS04){
      const ok=M.canAdd(cat,{dishId:blockDish,variant:blockVariant(block),extras:blockExtras(block),requireVariant:true},c);
      const add=$('[data-order-add]',block),why=$('[data-order-why]',block);
      if(add){add.setAttribute('aria-disabled',String(!ok.ok));add.classList.toggle('is-blocked',!ok.ok);if(!ok.ok&&ok.reason==='ask'&&t)t.textContent=' · Consultar';if(!ok.ok&&ok.reason==='variant-required'&&t)t.textContent=''}
      if(why)why.textContent=ok.ok?'':(FS_WHY[ok.reason]||'');
    }
  }
  function addFromBlock(block){
    const id=block.dataset.dish,qty=blockQty,extras=blockExtras(block),variant=blockVariant(block);
    const noteEl=FS04?$('[data-order-line-note]',block):null,note=noteEl?noteEl.value:'';
    if(FS04){const ok=M.canAdd(cat,{dishId:id,variant,extras,requireVariant:true},c);
      if(!ok.ok){updateBlockTotal();const f=ok.reason==='variant-required'?$('[data-order-variant]',block):null;f?.focus();announce(FS_WHY[ok.reason]||c.labels.unavailable);return}}
    /* desde un iframe no vuela nada: sus coordenadas no son las de esta página */
    const o=openHost(),from=o?(o.h.from(o.r)||(frameHosts.has(o.h)?null:block)):block;
    if(!add(id,{qty,extras,variant,from,note}))return;
    blockQty=1;
    if(noteEl){noteEl.value='';noteEl.dispatchEvent(new Event('input'))}
    $$('[data-order-extra]',block).forEach(i=>{i.checked=false});
    updateBlockTotal();
  }

  /* ---------- bolsa ---------- */
  function buildDrawer(){
    const d=el('div','ord-drawer');d.id='order-bag';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
    d.setAttribute('aria-labelledby','ord-title');d.setAttribute('aria-hidden','true');
    d.innerHTML=`
      <div class="ord-scrim" data-order-close></div>
      <aside class="ord-panel" data-lenis-prevent>
        <div class="ord-head"><h2 id="ord-title" data-order-title></h2>
          <button type="button" class="ord-close" data-order-close aria-label="Cerrar el pedido">×</button></div>
        <p class="ord-level" data-order-level></p>
        <div class="ord-goal" data-order-goal><div class="ord-goal-bar"><i data-order-goal-bar></i></div><p data-order-goal-text></p></div>
        <ol class="ord-lines" data-order-lines></ol>
        <p class="ord-empty" data-order-empty></p>
        <div class="ord-form" data-order-form>
          <label><span data-order-name-label></span><input type="text" autocomplete="name" maxlength="60" data-order-name></label>
          <label><span data-order-note-label></span><textarea rows="2" maxlength="280" data-order-note></textarea></label>
        </div>
        <div class="ord-foot" data-order-foot>
          <div class="ord-total"><span data-order-total-label></span><strong data-order-subtotal></strong></div>
          <div class="ord-checkout-slot" data-order-checkout-slot></div>
          <p class="ord-mode-note" data-order-mode-note></p>
        </div>
        <section class="ord-done" data-order-done hidden></section>
      </aside>`;
    d.addEventListener('click',e=>{if(e.target.closest('[data-order-close]'))close()});
    /* el mensaje de WhatsApp lleva nombre y nota: el enlace se rehace al escribir */
    d.addEventListener('input',e=>{if(e.target.matches('[data-order-name],[data-order-note]'))renderCheckout()});
    return d;
  }
  function line(l){
    const li=el('li','ord-line');li.dataset.orderLine=l.key;
    const th=el('img','ord-thumb');th.alt='';
    // Una foto retirada no debe dejar un marco de imagen rota en el pedido.
    th.addEventListener('error',()=>{th.hidden=true},{once:true});
    if(l.image)th.src=l.image;else th.hidden=true;
    const info=el('div','ord-info');info.append(el('strong','',l.name));
    if(l.variantLabel){const v=el('small','ord-variant-label',l.variantLabel);v.dataset.orderLineVariant=l.variant;info.append(v)}
    if(l.type&&l.type!=='dish'){
      /* FS05 · un menú: sus elecciones una por línea y «Cambiar menú» (se edita entero) */
      l.extraLabels.forEach(t=>info.append(el('small','fs-combo-choice',t)));
      if(l.saving){const sv=el('small','fs-combo-saving',`Ahorras ${M.format(l.saving,c)}`);info.append(sv)}
      /* M13 (22/12): solo un menú se reabre en su constructor; un plato montado no tiene «Cambiar menú» (el botón no haría nada) */
      if(FS04&&l.type==='combo'){const e=el('button','fs-note-btn','Cambiar menú');e.type='button';e.dataset.orderLineEdit=l.key;e.setAttribute('aria-label',`Cambiar menú: ${l.name}`);
        e.onclick=()=>{const raw=bag.find(x=>x.key===l.key);if(raw)window.dispatchEvent(new CustomEvent('restaurant:order-line-edit',{detail:{line:JSON.parse(JSON.stringify(raw))}}))};info.append(e)}
    }
    else if(l.extraLabels.length)info.append(el('small','',`+ ${l.extraLabels.join(', ')}`));
    if(l.note){const n=el('small','fs-line-note-text',`«${l.note}»`);n.dataset.orderLineNoteText=l.key;info.append(n)}
    if(FS04&&!(l.type&&l.type!=='dish'))info.append(noteEditor(l));
    info.append(el('small','ord-unit',`${M.format(l.unit,c)} / ud.`));
    const q=el('div','ord-qty ord-qty-sm');q.setAttribute('role','group');q.setAttribute('aria-label',`${c.labels.quantity}: ${l.name}`);
    const dec=el('button','','−');dec.type='button';dec.dataset.orderLineDec=l.key;dec.setAttribute('aria-label','Uno menos');
    const out=el('output','',String(l.qty));
    const inc=el('button','','+');inc.type='button';inc.dataset.orderLineInc=l.key;inc.setAttribute('aria-label','Uno más');
    dec.onclick=()=>setQty(l.key,l.qty-1);inc.onclick=()=>setQty(l.key,Math.min(99,l.qty+1));
    const hb=batchOf(l.dishId);if(hb.limited&&hb.left<=0){inc.disabled=true;inc.title=hb.text}
    q.append(dec,out,inc);
    const tot=el('b','ord-line-total',M.format(l.total,c));
    const rm=el('button','ord-remove','Quitar');rm.type='button';rm.dataset.orderRemove=l.key;rm.onclick=()=>removeLine(l.key);
    li.append(th,info,q,tot,rm);
    return li;
  }
  function checkoutInfo(t){
    const o=c.output,empty=!t.lines.length;
    if(o.mode==='whatsapp'){
      const phone=o.whatsapp.phone||window.RestaurantStudioConfig?.get?.('modules.whatsapp.phone')||'';
      const href=empty?'':M.whatsappUrl(phone,M.orderText(t,c,{...formValues(),adjust:adjustOf(t)}));
      return {mode:'whatsapp',label:'Enviar el pedido por WhatsApp',href,
        disabled:empty||!M.validPhone(phone),
        note:M.validPhone(phone)?'Se abre WhatsApp con el pedido escrito. Se envía cuando tú lo mandes; no se cobra nada aquí.':'Falta el teléfono de WhatsApp del restaurante (Studio → Pedido).'};
    }
    if(o.mode==='link'){
      const href=M.validLink(o.link.url);
      return {mode:'link',label:o.link.label,href,disabled:empty||!href,
        note:href?'Te llevamos a la página de pedidos del restaurante.':'Falta un enlace https a la página de pedidos (Studio → Pedido).'};
    }
    if(o.mode==='online'){
      /* pago online: solo en una carta publicada (el restaurante se conoce) */
      const rid=document.documentElement.dataset.restaurantId||'';
      return {mode:'online',label:'Pagar online',href:'',disabled:empty||!rid,
        note:rid?'Pago con tarjeta en la cuenta del restaurante (Stripe). Te enseñamos el total antes de pagar.':'El pago online funciona en la carta publicada del restaurante.'};
    }
    return {mode:'simulated',label:'Confirmar pedido (prueba)',href:'',disabled:empty,
      note:'Modo de prueba: el pedido se registra sólo en este navegador. No llega a cocina ni se cobra nada.'};
  }
  const LEVEL={simulated:'Prueba · sin envío ni cobro',whatsapp:'Envío real · WhatsApp',link:'Envío real · página de pedidos',online:'Pago online · tarjeta'};
  /* FS07 · desglose de la bolsa (descuentos, entrega, IVA) que aporta la tienda de ensayo */
  const adjustOf=t=>{if(!FS04)return null;try{return window.RestaurantOrderExtras?.adjust?.(t)||null}catch(e){return null}};
  function formValues(){return {name:$('[data-order-name]',nodes.drawer)?.value||'',note:$('[data-order-note]',nodes.drawer)?.value||''}}
  function renderDrawer(t){
    const d=nodes.drawer;if(!d)return;
    $('[data-order-title]',d).textContent=c.labels.title;
    $('[data-order-level]',d).textContent=LEVEL[c.output.mode];
    d.dataset.mode=c.output.mode;
    const goal=$('[data-order-goal]',d);goal.hidden=!t.goal.enabled||!t.lines.length;goal.classList.toggle('is-reached',t.goal.reached);
    $('[data-order-goal-bar]',d).style.setProperty('--p',String(t.goal.progress));
    $('[data-order-goal-text]',d).textContent=t.goal.text;
    $('[data-order-lines]',d).replaceChildren(...t.lines.map(line));
    const empty=$('[data-order-empty]',d);empty.textContent=c.labels.empty;empty.hidden=!!t.lines.length;
    $('[data-order-form]',d).hidden=!t.lines.length||c.output.mode==='link';
    $('[data-order-name-label]',d).textContent=c.labels.name;
    $('[data-order-note-label]',d).textContent=c.labels.note;
    $('[data-order-total-label]',d).textContent=c.labels.total;
    $('[data-order-subtotal]',d).textContent=M.format(t.subtotal,c);
    renderCheckout(t);
    if(FS04)window.dispatchEvent(new CustomEvent('restaurant:order-paint',{detail:{count:t.count}}));
  }
  let completo=null;
  const preguntaCompleto=()=>{const id=document.documentElement.dataset.restaurantId;if(!id||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return Promise.resolve(false);
    const r=fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:id,action:'pago-opciones',solo:true})}).then(r=>r.json()).then(d=>d?.enabled===true).catch(()=>false);
    return Promise.race([r,new Promise(f=>setTimeout(f,2500,false))])};
  function renderCheckout(t=M.totals(bag,cat,c)){
    const d=nodes.drawer;if(!d)return;
    const info=checkoutInfo(t),slot=$('[data-order-checkout-slot]',d);
    let b;
    if(info.href&&!info.disabled){
      b=el('a','ord-checkout',info.label);b.href=info.href;b.target='_blank';b.rel='noopener noreferrer';
      b.addEventListener('click',()=>afterExternal(info.mode));
    }else{
      b=el('button','ord-checkout',info.label);b.type='button';b.disabled=info.disabled;
      if(info.mode==='simulated')b.addEventListener('click',confirmSimulated);
      /* C10 (30/12): con PAGO_COMPLETO_TEST, el pago lleva entrega, hora y puntos. Se pregunta una vez; dormido o sin respuesta, el de siempre */
      if(info.mode==='online')completo??=preguntaCompleto();
      if(info.mode==='online')b.addEventListener('click',()=>completo.then(si=>si?import('./pago-completo.mjs'):import('./online-checkout.mjs')).then(m=>m.openCheckout({restaurantId:document.documentElement.dataset.restaurantId,
        lines:t.lines,nota:formValues().note,nombre:formValues().name.trim(),locationId:window.RestaurantLocator?.state?.().selected?.id,
        locations:window.RestaurantStudioConfig?.get?.('modules.storefront.locations'),
        couponsEnabled:!!window.RestaurantStudioConfig?.get?.('modules.storefront.checkout.promos')?.length,
        codes:window.RestaurantOrderExtras?.codes?.()||[]})).catch(()=>announce('No se pudo abrir el pago.')));
    }
    b.dataset.orderCheckout=info.mode;
    slot.replaceChildren(b);
    $('[data-order-mode-note]',d).textContent=info.note;
  }
  function showDone(kind,detail){
    const d=nodes.drawer,done=$('[data-order-done]',d);
    done.replaceChildren();
    if(kind==='simulated'){
      done.append(el('p','ord-done-kicker','Pedido de prueba registrado'),el('h3','',detail.ref),
        el('p','',`${detail.count} ${detail.count===1?'plato':'platos'} · ${M.format(detail.total,c)}`),
        el('p','ord-done-note','Se ha guardado sólo en este navegador. No ha llegado a cocina ni se ha cobrado nada.'));
    }else{
      done.append(el('p','ord-done-kicker',kind==='whatsapp'?'WhatsApp abierto con tu pedido':'Página de pedidos abierta'),
        el('p','ord-done-note','Cuando termines allí, puedes vaciar la bolsa.'));
      const clr=el('button','ord-secondary','Vaciar la bolsa');clr.type='button';clr.dataset.orderClear='1';
      clr.onclick=()=>{clear();hideDone()};done.append(clr);
    }
    const back=el('button','ord-secondary','Volver a la carta');back.type='button';back.dataset.orderBack='1';back.onclick=()=>{hideDone();close()};
    done.append(back);
    done.hidden=false;d.classList.add('is-done');
    $('[data-order-close]',d)?.focus?.();
  }
  function hideDone(){const d=nodes.drawer;if(!d)return;$('[data-order-done]',d).hidden=true;d.classList.remove('is-done')}

  /* ---------- acciones ---------- */
  function announce(t){if(nodes.live){nodes.live.textContent='';requestAnimationFrame(()=>{if(nodes.live)nodes.live.textContent=t})}}
  function add(dishId,{qty=1,extras=[],variant='',from=null,note=''}={}){
    if(!mounted)return false;
    const dish=cat.get(dishId);
    if(!dish?.orderable)return false;
    const valid=new Set(dish.extras.map(x=>x.id));
    const hb=batchOf(dishId);
    if(hb.limited){if(hb.left<=0){announce(`${dish.name}: ${hb.text}`);return false}qty=Math.min(Math.max(1,Math.floor(Number(qty)||1)),hb.left)}
    const v=M.variantOf(cat,dishId,String(variant||''));
    bag=M.add(bag,{dishId,qty,extras:extras.filter(x=>valid.has(x)),variant:v,note:FS04?note:''});
    sent=false;
    commit();
    const vl=v?dish.variants.find(x=>x.id===v)?.label:'';
    announce(`Añadido: ${qty} × ${dish.name}${vl?` (${vl})`:''}`);
    fly(from,dish.image);
    return true;
  }
  function setQty(key,qty){
    const l=bag.find(x=>x.key===key),hb=l&&batchOf(l.dishId);
    if(hb?.limited&&qty>l.qty)qty=Math.min(qty,l.qty+hb.left);
    bag=M.setQty(bag,key,qty);commit();
  }
  function removeLine(key){bag=M.remove(bag,key);commit()}
  /* FS04 · editar la instrucción de una línea sin tocar las demás */
  function noteEditor(l){
    const w=el('div','fs-line-edit');
    const b=el('button','fs-note-btn',l.note?'Editar instrucciones':'Añadir instrucciones');b.type='button';
    b.setAttribute('aria-expanded','false');b.dataset.orderNoteEdit=l.key;b.setAttribute('aria-label',`${b.textContent}: ${l.name}`);
    const i=el('input');i.type='text';i.maxLength=M.NOTE_MAX;i.value=l.note||'';i.hidden=true;i.dataset.orderNoteInput=l.key;
    i.setAttribute('aria-label',`Instrucciones para ${l.name}`);i.autocomplete='off';
    const save=()=>{if(i.hidden)return;const k=l.key;i.hidden=true;b.setAttribute('aria-expanded','false');
      if(M.lineNote(i.value)!==(l.note||'')){bag=M.setNote(bag,k,i.value);commit();announce(`Instrucciones guardadas: ${l.name}`)}
      requestAnimationFrame(()=>{const nb=[...document.querySelectorAll('[data-order-note-edit]')].find(x=>x.closest('[data-order-line]')?.dataset.orderLine===M.lineKey(l.dishId,l.extras,l.variant||'',i.value))||document.querySelector('[data-order-note-edit]');nb?.focus()})};
    b.onclick=()=>{i.hidden=false;b.setAttribute('aria-expanded','true');i.focus()};
    i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save()}else if(e.key==='Escape'){e.stopPropagation();i.value=l.note||'';save()}});
    i.addEventListener('blur',save);
    w.append(b,i);return w;
  }
  function clear(){bag=[];sent=false;commit()}
  function commit(){bag=M.clampBag(M.sanitize(bag,cat),c,soldToday());save();paint()}
  function confirmSimulated(){
    const t=M.totals(bag,cat,c);if(!t.lines.length)return;
    const ref=M.reference();
    const adj=adjustOf(t);
    lastOrder={ref,mode:'simulated',at:new Date().toISOString(),count:t.count,total:adj?adj.totalMinor/100:t.subtotal,
      lines:t.lines.map(l=>({dishId:l.dishId,name:l.name,qty:l.qty,extras:l.extraLabels,...(l.variantLabel?{variant:l.variantLabel}:{}),total:l.total})),
      text:M.orderText(t,c,{...formValues(),ref,adjust:adj})};
    if(FS04)window.dispatchEvent(new CustomEvent('restaurant:order-confirmed',{detail:{ref,mode:'simulated'}}));
    /* 5.16 · el pedido confirmado cuenta como vendido hoy */
    if(c.batch.enabled){sold=M.addSold(soldToday(),t.lines);saveSold()}
    bag=[];save();paint();
    showDone('simulated',{ref,count:t.count,total:adj?adj.totalMinor/100:t.subtotal});
    announce(`Pedido de prueba ${ref} registrado.`);
  }
  function afterExternal(mode){sent=true;setTimeout(()=>showDone(mode,{}),60)}

  function visibleBag(){
    const cands=[nodes.inDetail,nodes.top].filter(b=>b&&b.isConnected);
    return cands.find(b=>{const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;
      const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&b.contains(hit)})||null;
  }
  function pop(b){if(!b||reduced.matches)return;b.classList.remove('is-pop');void b.offsetWidth;b.classList.add('is-pop')}
  function fly(from,src){
    const target=visibleBag();
    if(!c.fly||reduced.matches||!from||!target||typeof Element.prototype.animate!=='function'){pop(target);return null}
    const a=from.getBoundingClientRect(),b=target.getBoundingClientRect();
    if(!a.width||!a.height){pop(target);return null}
    const size=Math.min(a.width,a.height,220);
    const sx=a.left+a.width/2,sy=a.top+a.height/2,ex=b.left+b.width/2,ey=b.top+b.height/2;
    const g=el('img','ord-ghost');g.alt='';g.src=from.currentSrc||from.src||src||'';
    if(!g.src){pop(target);return null}
    Object.assign(g.style,{left:`${sx-size/2}px`,top:`${sy-size/2}px`,width:`${size}px`,height:`${size}px`});
    document.body.append(g);
    const cx=(sx+ex)/2,cy=Math.min(sy,ey)-Math.max(90,Math.abs(ex-sx)*.22),end=Math.max(.08,Math.min(b.width,b.height)/size);
    const frames=[];
    for(let i=0;i<=18;i++){
      const t=i/18,u=1-t;
      const x=u*u*sx+2*u*t*cx+t*t*ex,y=u*u*sy+2*u*t*cy+t*t*ey,s=1+(end-1)*t;
      frames.push({transform:`translate(${x-sx}px,${y-sy}px) scale(${s})`,opacity:t>.88?Math.max(0,(1-t)/.12):1});
    }
    const anim=g.animate(frames,{duration:760,easing:'cubic-bezier(.35,.1,.25,1)',fill:'forwards'});
    root.dataset.orderFlying='1';
    anim.finished.catch(()=>{}).then(()=>{g.remove();delete root.dataset.orderFlying;pop(target)});
    return anim;
  }

  function open(trigger){
    if(!mounted||!nodes.drawer)return false;
    hideDone();
    drawerTrigger=trigger instanceof HTMLElement?trigger:document.activeElement;
    paint();
    nodes.drawer.classList.add('is-open');nodes.drawer.setAttribute('aria-hidden','false');
    root.dataset.orderBag='open';
    requestAnimationFrame(()=>$('[data-order-close]',nodes.drawer)?.focus());
    return true;
  }
  function close(silent){
    const d=nodes.drawer;
    if(!d||!d.classList.contains('is-open'))return false;
    d.classList.remove('is-open');d.setAttribute('aria-hidden','true');
    delete root.dataset.orderBag;
    if(!silent&&drawerTrigger?.isConnected)drawerTrigger.focus();
    drawerTrigger=null;
    return true;
  }
  /* Escape cierra la bolsa antes que la ficha que pueda haber debajo */
  function onKey(e){
    if(e.key==='Escape'&&nodes.drawer?.classList.contains('is-open')){e.preventDefault();e.stopImmediatePropagation();close()}
  }

  function paintButtons(t){
    /* el botón de la ficha de un iframe no está en este documento: se pinta también */
    const list=$$('[data-order-open]');if(alive(nodes.inDetail)&&!list.includes(nodes.inDetail))list.push(nodes.inDetail);
    list.forEach(b=>{
      $('.ord-bag-label',b).textContent=c.labels.bag;
      $('[data-order-count]',b).textContent=String(t.count);
      b.classList.toggle('has-items',t.count>0);
      b.setAttribute('aria-label',`${c.labels.bag}: ${t.count} ${t.count===1?'plato':'platos'}, ${M.format(t.subtotal,c)}`);
    });
    root.dataset.orderCount=String(t.count);
  }
  function paint(){
    if(!mounted)return;
    const t=M.totals(bag,cat,c);
    paintButtons(t);
    renderDrawer(t);
    paintBatch();
  }
  /* 5.16 · la ficha abierta sigue al contador: «Quedan N» baja al añadir y pasa a «Agotado» en 0 */
  function paintBatch(){
    const block=curBlock();
    if(block&&blockDish&&detailOpen()){
      const hb=batchOf(blockDish),p=$('[data-order-batch]',block);
      if(!!p!==hb.limited||(p&&(p.dataset.orderBatch!==String(hb.left)))||(!!block.dataset.orderSoldOut)!==hb.soldOut)renderBlock(blockDish);
    }
    const out=c.batch.enabled?Object.keys(c.batch.units).filter(id=>batchOf(id).soldOut):[];
    if(out.join(',')!==(root.dataset.orderSoldOut||'')){
      if(out.length)root.dataset.orderSoldOut=out.join(',');else delete root.dataset.orderSoldOut;
      /* otros motores pueden marcar sus tarjetas: la lista de platos agotados hoy viaja en el evento */
      window.dispatchEvent(new CustomEvent('restaurant:batch-change',{detail:{soldOut:out}}));
    }
  }

  /* ---------- configuración ---------- */
  function refresh(){
    c=M.normalize(raw());
    if(!c.enabled){unmount();ready();return}
    mount();
    if(keyFor()!==storeKey)load();          // otro restaurante, otra bolsa
    cat=M.catalog(catalogDishes(),c,M.drinks(cellar()));
    bag=M.clampBag(M.sanitize(bag,cat),c,soldToday());save();
    paint();
    if(detailOpen())renderBlock(detailDishId()||blockDish);
    else{$$('[data-order-block]').forEach(n=>n.remove());if(blockEl?.isConnected)blockEl.remove();blockEl=null}
    ready();
  }
  /* otros motores (la Bodega) pintan su botón «Añadir» cuando el pedido está listo o cambia */
  const ready=()=>window.dispatchEvent(new CustomEvent('restaurant:order-ready',{detail:{mounted}}));
  const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(refresh)};
  document.addEventListener('restaurant:config-applied',schedule);
  window.addEventListener('restaurant:locale-change',schedule);
  /* Pizza monta sus porciones después: entonces el catálogo ya puede llevar su foto */
  new MutationObserver(()=>{if(mounted&&root.dataset.pizzaSliceOrbit==='ready')schedule()}).observe(root,{attributes:true,attributeFilter:['data-pizza-slice-orbit']});
  window.addEventListener('storage',e=>{if(mounted&&(e.key===storeKey||e.key===batchKey())){load();commit()}});

  window.RestaurantOrder=Object.freeze({
    refresh,open,close,clear,dishes,
    /* las pizzas de Pizza Slice Orbit que entran en el pedido [{id,name,price,image}] (las que no son platos de la carta) */
    pizzas:()=>{const ids=new Set(dishes().map(x=>x?.id));return JSON.parse(JSON.stringify(pizzas().filter(p=>!ids.has(p.id))))},
    add:(id,opts={})=>add(id,{...opts,from:opts.from instanceof Element?opts.from:null}),
    /* ¿se puede pedir ahora este plato o bebida? (para que otros motores enseñen o no su botón) */
    orderable:id=>mounted&&cat.get(id)?.orderable===true,
    /* variantes de precio de un plato [{id,label,price}] (vacío = sin variantes) */
    variants:id=>JSON.parse(JSON.stringify(cat.get(id)?.variants||[])),
    /* ficha de una experiencia en iframe: {key, root(), open(r), copy(r), anchor(c), before(c), id(r), from()}.
       Devuelve la función que la retira. `sync()` se llama cuando esa ficha se abre, se cierra o cambia de plato. */
    attachFrameHost(h){
      if(!h||typeof h.root!=='function')return ()=>{};
      const host={bag:true,from:()=>null,...h};frameHosts.add(host);
      return ()=>{frameHosts.delete(host);try{if(blockEl?.isConnected&&host.root()?.contains(blockEl)){blockEl.remove();blockEl=null;blockDish=null}}catch(e){blockEl=null;blockDish=null}};
    },
    sync(){
      if(!mounted)return false;
      const id=detailDishId();
      if(detailOpen()&&id){if(id!==blockDish||!alive(blockEl)){blockQty=1;renderBlock(id)}}
      else blockDish=null;
      return true;
    },
    /* VARIANTE 5.10 · otros módulos (la caja de regalo) dejan su texto en la nota del pedido, sin repetirlo */
    addNote(text){
      const v=String(text??'').trim(),ta=nodes.drawer&&$('[data-order-note]',nodes.drawer);if(!v||!ta)return false;
      if(!ta.value.includes(v))ta.value=(ta.value.trim()?`${ta.value.trim()}\n${v}`:v).slice(0,ta.maxLength>0?ta.maxLength:280);
      renderCheckout();return true;
    },
    note:()=>formValues().note,
    /* FS05 · líneas tipadas (menú combinado), solo en ensayo: el modelo las valida con su adaptador */
    addLine(line){
      if(!FS04||!mounted||!line||!line.type)return false;
      const ok=M.sanitize([line],cat)[0];if(!ok)return false;
      const hit=bag.find(x=>x.key===ok.key);
      if(hit)hit.qty+=ok.qty;else bag.push(ok);
      sent=false;commit();announce(`Añadido: ${ok.qty} × ${M.totals([ok],cat,c).lines[0]?.name||'menú'}`);return true;
    },
    replaceLine(key,line){
      if(!FS04||!mounted||!line||!line.type)return false;
      const ok=M.sanitize([line],cat)[0];if(!ok)return false;
      const i=bag.findIndex(x=>x.key===key);if(i<0)return false;
      bag.splice(i,1);const hit=bag.find(x=>x.key===ok.key);
      if(hit)hit.qty+=ok.qty;else bag.splice(i,0,ok);
      sent=false;commit();announce('Menú actualizado');return true;
    },
    bag:()=>JSON.parse(JSON.stringify(bag)),
    lastOrder:()=>lastOrder&&JSON.parse(JSON.stringify(lastOrder)),
    storageKey:()=>storeKey,
    /* 5.16 · hornada */
    batch:id=>batchOf(id),
    batchKey:()=>batchKey(),
    resetBatchDay(){sold={};soldDay=M.dayKey();saveSold();if(mounted)commit();return true},
    state(){
      const t=M.totals(bag,cat,c),info=mounted?checkoutInfo(t):null;
      return {enabled:c.enabled,mounted,count:t.count,subtotal:t.subtotal,lines:t.lines.map(l=>({key:l.key,dishId:l.dishId,qty:l.qty,unit:l.unit,total:l.total,extras:l.extras,...(l.variant?{variant:l.variant,variantLabel:l.variantLabel}:{}),...(l.note?{note:l.note}:{}),...(l.type?{type:l.type,offerId:l.offerId,choices:l.choices,name:l.name}:{}),...(l.type==='config'?{templateId:l.templateId,picks:l.picks,suggestion:l.suggestion}:{})})),
        goal:t.goal,mode:c.output.mode,open:!!nodes.drawer?.classList.contains('is-open'),block:blockDish,
        checkout:info&&{mode:info.mode,href:info.href,disabled:info.disabled},sent,reduced:reduced.matches,
        batch:{enabled:c.batch.enabled,day:soldDay,sold:{...soldToday()},
          items:Object.fromEntries(Object.keys(c.batch.units).map(id=>{const b=batchOf(id);return [id,{units:b.units,sold:b.sold,inBag:b.inBag,left:b.left,soldOut:b.soldOut,low:b.low,text:b.text}]}))}};
    }
  });
  refresh();
})();
