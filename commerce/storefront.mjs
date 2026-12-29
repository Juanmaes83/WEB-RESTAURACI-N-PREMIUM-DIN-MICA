/* FS01 · Carta comercial — escaparate de compra rápida (demo con ?tienda=ensayo).

   Buscador, categorías y tarjetas sobre la carta real del Studio. Cada tarjeta abre la
   ficha compartida (Class 21, `RestaurantProductDetail.open`); la compra la sigue haciendo
   el Pedido (Class 32) dentro de la ficha. Sin Pedido activo se puede leer la carta.
   No cobra, no guarda pedidos y no sustituye la portada: se añade como una sección más.
   Al cambiar la configuración (`restaurant:config-applied`) se repinta conservando la
   búsqueda, la categoría y el foco por id; si el plato enfocado desaparece, el foco vuelve
   al título. `window.RestaurantStorefront.unmount()` lo retira y suelta los listeners. */
import {buildCatalog,filterCatalog,formatPrice,slug} from './catalog.mjs';
import {activeBlocks,featuredIds} from './blocks.mjs';
import * as Combo from './combo-order.mjs';
import * as ConfigOrder from './configurator-order.mjs';
import {t,lang as shopLang,dir as dirOf,intlLocale,setDemoLang,siteLang} from './i18n.mjs';
import {tokens as themeTokens} from './theme.mjs';
import {start as startBar} from './mobile-bar.mjs';
import {start as startBag} from './bag-extras.mjs';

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
  const title=el('h2','fs-title');title.id='fs-title';title.tabIndex=-1;
  const lede=el('p','fs-lede');
  const demo=el('p','fs-demo');
  const previewNote=el('p','fs-preview');previewNote.hidden=true;
  /* FS06: idioma de la tienda (ES/EN siguen al sitio; árabe = demostración solo de la tienda) */
  const langBox=el('div','fs-lang');
  const langLabel=el('label','fs-lang-label');langLabel.htmlFor='fs-lang';
  const langSel=el('select','fs-lang-select');langSel.id='fs-lang';
  [['es','Español'],['en','English'],['ar','العربية · demo']].forEach(([v,txt])=>{const o=el('option','',txt);o.value=v;o.lang=v;langSel.append(o)});
  langBox.append(langLabel,langSel);
  const arNote=el('p','fs-demo-lang');arNote.hidden=true;
  head.append(title,lede,demo,previewNote,langBox,arNote);
  const tools=el('div','fs-tools');
  const label=el('label','fs-label');label.htmlFor='fs-search';
  const field=el('div','fs-field');
  const input=el('input','fs-search');input.id='fs-search';input.type='search';input.autocomplete='off';input.setAttribute('enterkeyhint','search');
  const clear=el('button','fs-clear');clear.type='button';clear.hidden=true;
  field.append(input,clear);
  const chips=el('div','fs-chips');chips.setAttribute('role','group');
  const count=el('p','fs-count');count.setAttribute('aria-live','polite');count.id='fs-count';
  tools.append(label,field,chips,count);
  const grid=el('ul','fs-grid');grid.setAttribute('aria-describedby','fs-count');
  const empty=el('div','fs-empty');empty.hidden=true;
  const blocked=el('div','fs-blocked');blocked.hidden=true;blocked.setAttribute('role','alert');
  /* FS03: la carta (buscador + rejilla) es un bloque más; portada y carta conservan sus nodos */
  const catWrap=el('div','fs-catalog');catWrap.id='fs-b-carta';
  catWrap.append(tools,blocked,grid,empty);
  root.append(head,catWrap);
  const defaultTitle=()=>t('Pide en un momento'),defaultLede=()=>t('Busca un plato, filtra por categoría y abre su ficha para elegir opciones.');
  /* FS06: textos, idioma, dirección y tema se aplican en cada pintado */
  const mq=W.matchMedia?.('(prefers-color-scheme: dark)');
  function applyChrome(){
    const L=shopLang();
    root.lang=L;root.dir=dirOf(L);root.dataset.lang=L;
    demo.textContent=t('Demo de tienda · usa la carta del Studio · no cobra ni envía pedidos');
    previewNote.textContent=t('Vista previa del Studio · sin guardar');
    label.textContent=t('Buscar en la carta');input.placeholder=t('Pizza, rúcula, vino…');clear.textContent=t('Limpiar');
    chips.setAttribute('aria-label',t('Categorías'));
    langLabel.textContent=t('Idioma de la tienda');
    if(langSel.value!==L)langSel.value=L;
    arNote.hidden=L!=='ar';arNote.textContent=t('Demostración en árabe pendiente de revisión nativa');
    const th=get('modules.storefront.theme');
    const host=D.documentElement;
    if(th&&typeof th==='object'){
      const tk=themeTokens(th,!!mq?.matches);
      Object.entries(tk.vars).forEach(([k,v])=>host.style.setProperty(k.replace('--fs-','--fs-t-'),v));
      root.dataset.theme=tk.scheme;host.dataset.fsTheme=tk.scheme;
    }else{
      ['paper','cream','ink','muted','line','accent','on-accent','accent-text','focus','radius'].forEach(k=>host.style.removeProperty(`--fs-t-${k}`));
      delete root.dataset.theme;delete host.dataset.fsTheme;
    }
  }
  let blockSig='',blockNodes=new Map();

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
    const all=[{id:'all',label:t('Todo'),count:cat.items.length},...cat.categories];
    if(!all.some(c=>c.id===state.category))state.category='all';
    chips.innerHTML=all.map(c=>`<button type="button" class="fs-chip" data-fs-cat="${c.id}" aria-pressed="${c.id===state.category}">${c.id==='all'?'':iconFor(c.id)}<span></span><small>${c.count}</small></button>`).join('');
    chips.querySelectorAll('.fs-chip').forEach((b,i)=>{b.querySelector('span').textContent=all[i].label});
  }
  function card(it){
    const li=el('li','fs-card');li.dataset.fsId=it.id;li.dataset.status=it.status;
    const fig=el('div','fs-media');
    if(it.image){const img=el('img');img.src=it.image;img.alt='';img.loading='lazy';img.decoding='async';fig.append(img)}
    else fig.insertAdjacentHTML('beforeend',iconFor(it.categoryId));
    if(it.status==='sold_out')fig.append(el('span','fs-badge',t('Agotado')));
    else if(it.featured)fig.append(el('span','fs-badge fs-badge-rec',t('Recomendado')));
    const body=el('div','fs-body');
    const h=el('h3','fs-name',it.name);
    const p=el('p','fs-short',it.short||it.ingredients||'');
    const row=el('div','fs-row');
    const price=el('strong','fs-price');price.append(el('bdi','',formatPrice(it,cat.currency,intlLocale(shopLang()))));
    const fav=el('button','fs-fav');fav.type='button';fav.innerHTML=HEART;fav.dataset.fsFav=it.id;
    fav.setAttribute('aria-pressed',String(favs.has(it.id)));fav.setAttribute('aria-label',t('Guardar {name}',{name:it.name}));
    row.append(price,fav);
    const open=el('button','fs-open',it.status==='sold_out'?t('Ver ficha'):it.hasOptions?t('Ver opciones'):t('Ver ficha'));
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
    applyChrome();
    root.dataset.location=cat.locationId;
    root.dataset.preview=String(!!previewAdmin);
    if(!cat.ok){
      blocked.hidden=false;grid.hidden=true;grid.replaceChildren();empty.hidden=true;chips.innerHTML='';
      blocked.textContent=t('Esta carta no se puede publicar: hay platos con el mismo identificador ({ids}). Corrígelo en el Studio.',{ids:cat.errors.map(e=>e.id).join(', ')});
      count.textContent='';renderBlocks();return;
    }
    blocked.hidden=true;grid.hidden=false;
    renderChips();
    const list=filterCatalog(cat,state);
    grid.replaceChildren(...list.map(card));
    count.textContent=list.length===1?t('1 resultado'):t('{n} resultados',{n:list.length});
    clear.hidden=!state.query;
    empty.hidden=list.length>0;
    if(!list.length){
      empty.replaceChildren(el('p','',state.query?t('No hay nada que coincida con «{q}».',{q:state.query}):t('Esta categoría no tiene platos ahora mismo.')));
      const b=el('button','fs-reset',t('Ver toda la carta'));b.type='button';b.onclick=()=>{state={query:'',category:'all'};input.value='';save();render();input.focus()};
      empty.append(b);
    }
    renderBlocks();
    /* foco: por id; si el plato ya no está, al título */
    if(focusKind==='input')return;
    if(focusKind==='cat'){chips.querySelector(`[data-fs-cat="${CSS.escape(focusCat)}"]`)?.focus();return}
    if(focusId){
      const sel=focusKind==='fav'?`[data-fs-fav="${CSS.escape(focusId)}"]`:`[data-fs-open="${CSS.escape(focusId)}"]`;
      const n=grid.querySelector(sel);(n||title).focus({preventScroll:!n});
    }
  }
  const save=()=>write('state',{query:state.query,category:state.category});

  /* ---------- FS03 · bloques de la portada de la tienda ---------- */
  const byId=id=>cat?.items.find(i=>i.id===id);
  const openBtn=(it,label)=>{const b=el('button','fs-open',label||(it.hasOptions?t('Ver opciones'):t('Ver ficha')));b.type='button';b.dataset.fsOpen=it.id;b.setAttribute('aria-label',`${b.textContent}: ${it.name}`);return b};
  function section(b,heading){
    const s=el('section',`fs-block fs-block-${b.type}`);s.id=`fs-b-${b.id}`;s.dataset.block=b.type;
    if(heading){const h=el('h3','fs-block-title',heading);h.id=`fs-b-${b.id}-t`;s.setAttribute('aria-labelledby',h.id);s.append(h)}
    return s;
  }
  const BUILD={
    featured(b){
      const list=featuredIds(cat).map(byId).filter(Boolean);
      if(!list.length)return null;
      const s=section(b,t('Recomendados'));const ul=el('ul','fs-grid fs-rec');ul.append(...list.map(card));s.append(ul);return s;
    },
    offer(b){
      const s=section(b,b.title||t('Oferta'));if(b.text)s.append(el('p','fs-block-text',b.text));
      const its=b.dishIds.map(byId).filter(Boolean);
      if(its.length){const ul=el('ul','fs-offer-list');its.forEach(it=>{const li=el('li');const pr=el('strong');pr.append(el('bdi','',formatPrice(it,cat.currency,intlLocale(shopLang()))));li.append(el('span','',it.name),pr,openBtn(it));ul.append(li)});s.append(ul)}
      if(b.until)s.append(el('p','fs-block-note',t('Hasta el {d}',{d:b.until.split('-').reverse().join('/')})));
      return s;
    },
    combo(b){
      const list=Combo.activeOffers();
      if(!list.length)return null;
      const s=section(b,t('Menú combinado'));const ul=el('ul','fs-combo-offers');
      list.forEach(o=>{
        const li=el('li','fs-combo-offer');
        li.append(el('strong','',o.name),el('span','fs-combo-groups',o.groups.map(g=>g.label).join(' · ')),el('span','fs-price',t('Desde {p}',{p:new Intl.NumberFormat(intlLocale(shopLang()),{style:'currency',currency:'EUR'}).format(o.baseMinor/100)})));
        const go=el('button','fs-open',t('Elegir menú'));go.type='button';go.dataset.fsComboOpen=o.id;go.setAttribute('aria-label',t('Elegir menú: {name}',{name:o.name}));
        go.onclick=()=>Combo.open(o.id);
        li.append(go);ul.append(li);
      });
      s.append(ul);return s;
    },
    composer(b){
      const s=section(b,t('Compón tu plato'));s.append(el('p','fs-block-text',t('Elige base, acompañamientos y extras paso a paso.')));
      const go=el('button','fs-open',t('Empezar a componer'));go.type='button';go.onclick=()=>W.RestaurantComposer?.open?.();s.append(go);return s;
    },
    ingredients(b){
      const its=b.dishIds.map(byId).filter(it=>it&&it.ingredients);
      if(!its.length)return null;
      const s=section(b,t('Ingredientes'));const dl=el('dl','fs-ing');
      its.forEach(it=>dl.append(el('dt','',it.name),el('dd','',it.ingredients)));s.append(dl);return s;
    },
    delivery(b){
      const s=section(b,t('Recogida y entrega'));const ul=el('ul','fs-modes');
      if(b.pickup)ul.append(el('li','',t('Recogida en el local')));
      if(b.delivery)ul.append(el('li','',t('Entrega a domicilio · zonas y horarios por confirmar')));
      if(!ul.children.length)return null;
      s.append(ul);if(b.text)s.append(el('p','fs-block-text',b.text));return s;
    },
    story(b){
      const s=section(b,b.title||t('Nuestra historia'));
      if(b.media){
        const m=b.media.kind==='video'?el('video'):el('img');
        if(b.media.kind==='video'){m.muted=true;m.playsInline=true;m.controls=true;m.preload='none';m.src=b.media.src;if(b.media.alt)m.setAttribute('aria-label',b.media.alt)}
        else{m.src=b.media.src;m.alt=b.media.alt||'';m.loading='lazy';m.decoding='async'}
        m.className='fs-story-media';s.append(m);
      }
      if(b.text)s.append(el('p','fs-block-text',b.text));
      const row=el('div','fs-block-actions');
      const more=el('a','fs-link',t('Conoce la historia'));more.href=b.link;row.append(more);
      const res=el('button','fs-open',t('Reservar mesa'));res.type='button';
      res.onclick=()=>D.querySelector('.reserve-open:not(.fs-store *)')?.click();
      row.append(res);s.append(row);return s;
    },
    contact(b){
      if(!b.links.length)return null;
      const s=section(b,t('Contacto'));const ul=el('ul','fs-contact');
      b.links.forEach(l=>{const li=el('li');const a=el('a','fs-link',l.label);a.href=l.href;if(/^https:/.test(l.href)){a.target='_blank';a.rel='noopener noreferrer'}li.append(a);ul.append(li)});
      s.append(ul);return s;
    }
  };
  function renderBlocks(){
    const blocks=activeBlocks(get('modules.storefront.blocks'),{tz:get('modules.storefront.timezone')||'Europe/Madrid',composer:!!W.RestaurantComposer?.open});
    root.dataset.blocks=blocks?'custom':'default';
    if(!blocks){
      title.textContent=defaultTitle();lede.textContent=defaultLede();
      blockNodes.forEach(n=>n.remove());blockNodes=new Map();
      if(head.parentNode!==root||catWrap.parentNode!==root||root.firstElementChild!==head)root.replaceChildren(head,catWrap);
      blockSig='';return;
    }
    const hero=blocks.find(b=>b.type==='hero');
    title.textContent=hero?.title||defaultTitle();lede.textContent=hero?.text||defaultLede();
    const next=new Map(),order=[];
    for(const b of blocks){
      if(b.type==='hero'){order.push(head);continue}
      if(b.type==='categories'){order.push(catWrap);continue}
      const node=BUILD[b.type]?.(b);
      if(!node)continue;
      const old=blockNodes.get(b.id);
      if(old&&old.parentNode===root&&!old.contains(D.activeElement))old.replaceWith(node);
      next.set(b.id,old&&old.contains(D.activeElement)?old:node);
      order.push(next.get(b.id));
    }
    blockNodes.forEach((n,id)=>{if(!next.has(id))n.remove()});
    blockNodes=next;
    const sig=order.map(n=>n.id||'head').join('|');
    if(sig!==blockSig||[...root.children].some((n,i)=>n!==order[i])){
      /* solo se mueve lo que cambia de sitio, para no perder el foco de la búsqueda */
      order.forEach((n,i)=>{if(root.children[i]!==n)root.insertBefore(n,root.children[i]||null)});
      [...root.children].slice(order.length).forEach(n=>n.remove());
      blockSig=sig;
    }
  }

  /* ---------- eventos ---------- */
  const onInput=()=>{state.query=input.value;save();render()};
  const onClear=()=>{state.query='';input.value='';save();render();input.focus()};
  const onChips=e=>{const b=e.target.closest('[data-fs-cat]');if(!b)return;state.category=b.dataset.fsCat;save();render();chips.querySelector(`[data-fs-cat="${CSS.escape(state.category)}"]`)?.focus()};
  /* la ficha (u otro motor) puede mover el foco al cerrarse: se reafirma unos instantes después */
  const focusBack=()=>{const n=lastTrigger&&(grid.querySelector(`[data-fs-open="${CSS.escape(lastTrigger)}"]`)||root.querySelector(`[data-fs-open="${CSS.escape(lastTrigger)}"]`));(n||title).focus({preventScroll:true})};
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
  /* FS09: localizador de sedes (solo si hay `modules.storefront.locations`; se reintenta al cambiar la configuración) */
  /* FS17: formulario de contacto de ensayo (solo con `modules.storefront.contact.enabled`; no envía nada) */
  const startContact=()=>{if(!W.RestaurantContactForm&&get('modules.storefront.contact')?.enabled===true)import('./contact-form.mjs').then(m=>m.start()).catch(err=>console.error('[storefront] contacto',err))};
  const startLocator=()=>{if(!W.RestaurantLocator&&Array.isArray(get('modules.storefront.locations')))Promise.all([import('./locator.mjs'),import('./occupancy.mjs')]).then(([m,o])=>{let feed=null;const occ=()=>{const rid=D.documentElement.dataset.restaurantId;if(!feed&&rid){feed=o.occupancyFeed({restaurantId:rid});feed.refresh()}return feed?feed.booked():new Map()};occ();m.start({booked:occ})}).catch(err=>console.error('[storefront] localizador',err))};
  const onConfig=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{favs=favRead();render();startLocator();startContact()})};
  /* FS06: flechas entre categorías; en RTL la flecha izquierda avanza */
  const onChipKey=e=>{
    const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(e.key))return;
    const list=[...chips.querySelectorAll('.fs-chip')];const i=list.indexOf(D.activeElement);if(i<0)return;
    const rtl=root.dir==='rtl',next=e.key==='Home'?0:e.key==='End'?list.length-1:(e.key==='ArrowRight')!==rtl?Math.min(list.length-1,i+1):Math.max(0,i-1);
    e.preventDefault();list[next].focus();
  };
  chips.addEventListener('keydown',onChipKey);
  const onLang=()=>{
    const v=langSel.value;
    if(v==='ar'){setDemoLang('ar');render()}
    else{setDemoLang('');if(v!==siteLang())W.dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:v}}));render()}
    langSel.focus();
  };
  langSel.addEventListener('change',onLang);
  mq?.addEventListener?.('change',onConfig);
  const bar=startBar();
  /* FS07: recogida/entrega, código promocional, desglose y sugerencias en el cajón */
  startBag();
  startLocator();
  startContact();
  input.addEventListener('input',onInput);
  clear.addEventListener('click',onClear);
  chips.addEventListener('click',onChips);
  root.addEventListener('click',onGrid);
  D.addEventListener('restaurant:config-applied',onConfig);
  /* FS02: el editor del catálogo se descarga solo al abrir el Studio */
  const onStudio=e=>{if(e.target.closest?.('.studio-open'))Promise.all([import('./catalog-studio.mjs'),import('./blocks-studio.mjs'),import('./combo-studio.mjs'),import('./theme-studio.mjs'),import('./menu-draft-studio.mjs'),import('./configurator-studio.mjs')]).then(([c,b,m,th,m04,m13])=>{c.attach();b.attach();m.attach();th.attach();m04.attach();m13.attach()}).catch(err=>console.error('[storefront] studio',err))};
  D.addEventListener('click',onStudio,true);
  /* FS04: pestañas de ingredientes y alérgenos en la ficha */
  import('./detail-tabs.mjs').then(m=>m.start()).catch(err=>console.error('[storefront] ficha',err));
  /* FS05: el pedido aprende a leer menús combinados (si aún no estaba montado, se reintenta) */
  /* M13 · y los platos montados (`type:'config'`), con la misma espera */
  const regLines=()=>{const a=Combo.register(),b=ConfigOrder.register();return a&&b};
  if(regLines())W.RestaurantOrder?.refresh?.();
  const comboTry=setInterval(()=>{if(regLines()){clearInterval(comboTry);W.RestaurantOrder?.refresh?.()}},500);setTimeout(()=>clearInterval(comboTry),15000);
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
    /* FS07: artículos del catálogo (para sugerencias), copia */
    catalog:()=>cat?.ok?JSON.parse(JSON.stringify(cat.items)):[],
    preview(admin){previewAdmin=admin&&typeof admin==='object'?admin:null;previewNote.hidden=!previewAdmin;render()},
    unmount(){
      W.RestaurantLocator?.stop?.();W.RestaurantContactForm?.stop?.();clearInterval(watch);cancelAnimationFrame(pending);bar?.stop();mq?.removeEventListener?.('change',onConfig);
      D.removeEventListener('restaurant:config-applied',onConfig);D.removeEventListener('click',onStudio,true);langObs.disconnect();W.removeEventListener('restaurant:motion-change',onConfig);W.removeEventListener('restaurant:dish-detail-close',onDetailClose);
      root.remove();delete D.documentElement.dataset.storefront;delete W.RestaurantStorefront;
    }
  });
}
if((new URLSearchParams(location.search).get('tienda')==='ensayo'||D.documentElement.dataset.tienda==='on')&&W.top===W&&!W.RestaurantStorefront)start();
