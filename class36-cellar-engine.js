/* CLASS 36 — BODEGA · MOTOR

   La carta de vinos como estantería sobre la pared del local (referencia: prompt
   «Record Wall»):
     · la escena es un LIENZO FIJO (1600 de ancho) escalado para cubrir la sección; la
       foto del local (o, sin foto, la pared y las baldas dibujadas con los colores del
       restaurante) y todo lo demás se colocan en píxeles del lienzo, así que la interfaz
       queda clavada a la foto a cualquier tamaño. En pantallas estrechas sólo se usa la
       parte de la pared y de las baldas que se ve;
     · las botellas esperan en las baldas (forma y vidrio según el tipo); al pasar por
       encima se levantan y dicen su nombre;
     · al sacar una, sube, y su etiqueta se despliega en la pared desde la propia botella;
       una copa se llena con el color del vino; abajo, el título (D.O., nombre, añada, uva,
       precios) y una ficha con copa / botella, notas, «Marida con» (platos de la carta,
       que abren su ficha de Class 21), anterior / siguiente y «Volver a la estantería»;
     · filtros por tipo; Escape, un clic en la etiqueta o «Volver» la devuelven;
     · sonido opcional, apagado por defecto y generado en el navegador (sin archivos):
       murmullo de sala y un tintineo al sacar una botella. Sólo se crea al pulsarlo.

   Accesible: cada botella es un botón «Nombre · D.O.»; la etiqueta se anuncia y recibe
   el foco; con movimiento reducido no hay animaciones.
   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (vinos, textos y escena llegan de `modules.cellar`; los platos, de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantCellarModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const btn=(cls,text)=>{const b=el('button',cls,text);b.type='button';return b};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const KEY='modules.cellar',SVGNS='http://www.w3.org/2000/svg';

  let section=null,settings=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let out='',landed=false,filter='',geo=null,photo={url:'',H:900},urls=new Map(),moveToken=0,anims=0;
  let audio=null;
  /* más de 24 vinos (29/12): la estantería enseña un tramo y las flechas pasan al siguiente. Con 24 o menos, todo como siempre */
  let page=0,per=24;
  const big=()=>settings.wines.length>M().SHELF,pool=()=>settings.wines.filter(w=>M().matches(w,filter));
  const onShelf=()=>big()?pool().slice(page*per,(page+1)*per):settings.wines,pages=()=>big()?Math.max(1,Math.ceil(pool().length/per)):1;
  const en=()=>(root.lang||'').slice(0,2)==='en';

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,...Object.fromEntries(Object.entries(names[d.id]).filter(([,v])=>typeof v==='string'&&v))}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.cellar,dishes());
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const loadSize=url=>new Promise(res=>{if(!url)return res(null);const i=new Image();i.onload=()=>res({w:i.naturalWidth,h:i.naturalHeight});i.onerror=()=>res(null);i.src=url});
  const W=()=>M().CANVAS_W;
  const H=()=>photo.H;
  const typeOf=w=>settings.types.find(t=>t.id===w.type)||M().TYPES[0];
  const wineById=id=>settings?.wines.find(w=>w.id===id);
  const dishName=id=>dishes().find(d=>d.id===id)?.name||id;

  /* ------------------------------------------------------------------ botellas */
  const SHAPE={
    bordeaux:{d:'M23 2H37V8H36V64C36 76 56 80 56 98V212Q56 218 50 218H10Q4 218 4 212V98C4 80 24 76 24 64V8H23Z',cap:[23,2,14,42],label:[8,128,44,56]},
    flute:{d:'M25 2H35V8H34.5V58C34.5 92 52 110 52 132V212Q52 218 46 218H14Q8 218 8 212V132C8 110 25.5 92 25.5 58V8H25Z',cap:[25,2,10,38],label:[12,142,36,46]},
    cava:{d:'M21 4H39V14H38V58C38 82 58 92 58 116V212Q58 218 52 218H8Q2 218 2 212V116C2 92 22 82 22 58V14H21Z',cap:[21,4,18,58],label:[7,136,46,52]},
    squat:{d:'M23 46H37V54H36V84C36 92 54 98 54 112V212Q54 218 48 218H12Q6 218 6 212V112C6 98 24 92 24 84V54H23Z',cap:[23,46,14,26],label:[10,128,40,62]},
    half:{d:'M26 24H34V30H33.5V78C33.5 104 46 116 46 134V212Q46 218 41 218H19Q14 218 14 212V134C14 116 26.5 104 26.5 78V30H26Z',cap:[26,24,8,28],label:[17,146,26,40]},
    beer:{d:'M25 70H35V76H34.5V112C34.5 128 46 134 46 148V212Q46 218 41 218H19Q14 218 14 212V148C14 134 25.5 128 25.5 112V76H25Z',cap:[25,70,10,14],label:[16,162,28,34]}
  };
  const initials=n=>String(n||'').split(/[\s·/]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  function bottleSVG(w){
    const t=typeOf(w),sh=SHAPE[w.shape]||SHAPE.bordeaux,[lx,ly,lw,lh]=sh.label,[cx,cy,cw,ch]=sh.cap;
    const svg=document.createElementNS(SVGNS,'svg');
    svg.setAttribute('viewBox','0 0 60 220');svg.setAttribute('preserveAspectRatio','xMidYMax meet');svg.setAttribute('aria-hidden','true');
    svg.classList.add('bd-svg');
    const mk=(tag,attrs)=>{const n=document.createElementNS(SVGNS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));svg.append(n);return n};
    mk('path',{d:sh.d,fill:t.glass});
    mk('rect',{x:cx-.5,y:cy,width:cw+1,height:ch,rx:1.5,fill:settings.scene.accent,opacity:.92});
    mk('rect',{x:lx,y:ly,width:lw,height:lh,rx:1.2,fill:w.label.color});
    mk('rect',{x:lx+2.5,y:ly+2.5,width:lw-5,height:lh-5,rx:.8,fill:'none',stroke:w.label.ink,'stroke-width':.5,opacity:.55});
    const tx=mk('text',{x:lx+lw/2,y:ly+lh*.58,'text-anchor':'middle','font-size':Math.min(11,lw*.34),fill:w.label.ink,class:'bd-svg-mono'});
    tx.textContent=initials(w.name);
    mk('path',{d:sh.d,fill:'url(#bd-shade)'});
    return svg;
  }
  /* el rectángulo de la etiqueta de una botella, en píxeles de pantalla */
  function labelRect(b,w){
    const r=b.getBoundingClientRect(),[lx,ly,lw,lh]=(SHAPE[w.shape]||SHAPE.bordeaux).label;
    const k=Math.min(r.width/60,r.height/220),ox=r.left+(r.width-60*k)/2,oy=r.bottom-220*k;
    return {left:ox+lx*k,top:oy+ly*k,width:lw*k,height:lh*k};
  }

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    section=el('section','bd-section');section.id='cellar';section.setAttribute('aria-labelledby','bd-title');section.tabIndex=-1;
    const viewport=el('div','bd-viewport');
    const stage=el('div','bd-stage');
    const defs=document.createElementNS(SVGNS,'svg');defs.setAttribute('class','bd-defs');defs.setAttribute('aria-hidden','true');
    defs.innerHTML='<defs><linearGradient id="bd-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".2" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>';
    const paint=el('div','bd-paint'),img=el('img','bd-photo');img.alt='';img.decoding='async';
    const planks=el('div','bd-planks'),shelf=el('div','bd-shelf');shelf.setAttribute('role','group');
    /* la pared: lo que se «proyecta» sobre ella */
    const wall=el('div','bd-wall');
    const head=el('header','bd-head'),eyebrow=el('p','bd-eyebrow'),title=el('h2','bd-title'),lead=el('p','bd-lead'),count=el('p','bd-count');
    title.id='bd-title';head.append(eyebrow,title,lead,count);
    const filters=el('div','bd-filters');filters.setAttribute('role','group');
    const hint=el('p','bd-hint');
    const label=btn('bd-label');label.dataset.bdClose='';
    const lType=el('span','bd-l-type'),lName=el('strong','bd-l-name'),lDo=el('span','bd-l-do'),lVintage=el('span','bd-l-vintage'),lGrape=el('span','bd-l-grape');
    label.append(lType,lName,lDo,lVintage,lGrape);
    const glass=el('div','bd-glass');glass.setAttribute('aria-hidden','true');
    const tblock=el('div','bd-tblock'),tDo=el('p','bd-t-do'),tName=el('h3','bd-t-name'),tMeta=el('p','bd-t-meta');tName.tabIndex=-1;tName.id='bd-t-name';
    tblock.append(tDo,tName,tMeta);
    const card=el('div','bd-card');card.setAttribute('role','group');card.setAttribute('aria-labelledby','bd-t-name');
    const prices=el('dl','bd-prices'),notes=el('p','bd-notes'),pairsWrap=el('div','bd-pairs'),pairsLabel=el('span','bd-pairs-label'),pairs=el('div','bd-pairs-list');
    pairsWrap.append(pairsLabel,pairs);
    const ctrls=el('div','bd-ctrls'),prev=btn('bd-ctrl bd-prev','←'),back=btn('bd-ctrl bd-back',''),next=btn('bd-ctrl bd-next','→'),sound=btn('bd-ctrl bd-sound','');
    prev.dataset.bdPrev='';next.dataset.bdNext='';back.dataset.bdBack='';sound.dataset.bdSound='';sound.setAttribute('aria-pressed','false');
    ctrls.append(prev,back,next,sound);
    card.append(prices,notes,pairsWrap,ctrls);
    wall.append(head,filters,hint,label,glass,tblock,card);
    stage.append(defs,paint,img,planks,shelf,wall);
    viewport.append(stage);
    const pager=el('div','bd-pages');pager.setAttribute('role','group');pager.hidden=true;const pPrev=btn('bd-ctrl','←'),pNow=el('span','bd-pages-now'),pNext=btn('bd-ctrl','→');
    pPrev.addEventListener('click',()=>turn(-1));pNext.addEventListener('click',()=>turn(1));pager.append(pPrev,pNow,pNext);viewport.append(pager);
    const live=el('p','bd-live');live.setAttribute('aria-live','polite');
    section.append(viewport,live);
    refs={viewport,stage,paint,img,planks,shelf,wall,eyebrow,title,lead,count,filters,hint,label,lType,lName,lDo,lVintage,lGrape,glass,
      tName,tDo,tMeta,card,prices,notes,pairsWrap,pairsLabel,pairs,prev,back,next,sound,live,pager,pPrev,pNow,pNext,bottles:new Map()};

    label.addEventListener('click',()=>putBack(true));
    back.addEventListener('click',()=>putBack(true));
    prev.addEventListener('click',()=>move(-1));
    next.addEventListener('click',()=>move(1));
    sound.addEventListener('click',()=>toggleSound());
    section.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&out&&!detailOpen()){e.preventDefault();putBack(true)}
      else if(out&&(e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest?.('.bd-filters')){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    });
    refs.ro=new ResizeObserver(()=>layout());refs.ro.observe(section);

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);
    mounted=true;root.dataset.cellar='ready';
  }
  function unmount(quiet=false){
    refs.ro?.disconnect?.();
    stopSound(true);
    section?.remove();section=null;mounted=false;refs={};out='';landed=false;geo=null;anims=0;moveToken++;
    if(!quiet){signature='';root.dataset.cellar='off'}
  }
  const detailOpen=()=>root.dataset.dishDetail==='open'||!!$('#dish-detail.is-open');

  /* ------------------------------------------------------------------ pintar */
  function paintTexts(){
    const s=settings,L=s.labels;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.count.textContent=M().fill(L.count,{n:s.wines.length});
    refs.hint.textContent=L.hint;
    refs.back.textContent=L.back;
    refs.prev.setAttribute('aria-label',L.prev);refs.next.setAttribute('aria-label',L.next);
    refs.sound.textContent=L.sound;refs.sound.hidden=!s.sound.enabled;
    refs.pairsLabel.textContent=L.pairs;
    refs.label.setAttribute('aria-label',L.back);
    const sc=s.scene;
    section.style.setProperty('--bd-wall',sc.wallColor);section.style.setProperty('--bd-ledge',sc.ledgeColor);section.style.setProperty('--bd-accent',sc.accent);section.style.setProperty('--bd-text',M().inkFor(sc.wallColor));
    section.dataset.scene=photo.url?'photo':'painted';section.classList.toggle('has-light',sc.light);
    refs.img.hidden=!photo.url;if(photo.url&&refs.img.getAttribute('src')!==photo.url)refs.img.src=photo.url;
    if(!photo.url)refs.img.removeAttribute('src');
  }
  function paintFilters(){
    const s=settings,L=s.labels;
    const chip=(type,text)=>{const b=btn('bd-filter',text);b.dataset.bdType=type;b.setAttribute('aria-pressed',String(filter===type));
      b.addEventListener('click',()=>setFilter(type));return b};
    if(filter&&!s.types.some(t=>t.id===filter))filter='';
    refs.filters.replaceChildren(...(s.types.length>1?[chip('',L.all),...s.types.map(t=>chip(t.id,t.label))]:[]));
  }
  function paintBottles(){
    const s=settings,L=s.labels;
    refs.bottles=new Map();
    refs.shelf.setAttribute('aria-label',s.title);
    refs.shelf.replaceChildren(...onShelf().map(w=>{
      const b=btn('bd-bottle','');b.dataset.bdWine=w.id;b.dataset.type=w.type;
      const name=[w.name,w.do].filter(Boolean).join(' · ');
      b.setAttribute('aria-label',M().fill(L.pull,{name}));
      const u=urls.get(w.id);
      if(u){const i=el('img','bd-bottle-img');i.alt='';i.src=u;i.draggable=false;b.append(i)}else b.append(bottleSVG(w));
      const tip=el('span','bd-tip');tip.append(el('b','',w.name));if(w.do)tip.append(el('span','',w.do));
      b.append(tip);
      b.addEventListener('click',()=>{if(out===w.id)putBack(true);else pull(w.id)});
      refs.bottles.set(w.id,b);return b;
    }));
    paintDim();
  }
  function paintDim(){
    refs.bottles.forEach((b,id)=>{
      const dim=!M().matches(wineById(id),filter);
      b.classList.toggle('is-dim',dim);b.tabIndex=dim||b.classList.contains('is-off')?-1:0;
      if(dim)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');
    });
    refs.filters.querySelectorAll('[data-bd-type]').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.bdType===filter)));
  }
  function setFilter(type){
    if(!mounted)return;
    filter=settings.types.some(t=>t.id===type)?type:'';
    if(big()){page=0;if(!out)repaint();else if(!M().matches(wineById(out),filter))putBack(false).then(repaint);else show(out)}
    paintDim();
    if(!big()&&out&&!M().matches(wineById(out),filter))putBack(false);
    const n=settings.wines.filter(w=>M().matches(w,filter)).length;
    announce(M().fill(settings.labels.count,{n}));
  }

  function repaint(){if(mounted){paintBottles();layout()}}
  /* la botella `id` a la vista: si está en otro tramo, se pasa a él */
  function show(id){if(!big())return;const i=pool().findIndex(w=>w.id===id);if(i<0)return;const p=Math.floor(i/per);if(p!==page||!refs.bottles.has(id)){page=p;repaint()}}
  function turn(d){if(!mounted||!big())return;const n=pages(),go=()=>{page=(page+d+n)%n;repaint();announce(refs.pNow.textContent)};if(out)putBack(false).then(go);else go()}
  function paintPager(){
    const n=big()?pages():1,t=pool().length;refs.pager.hidden=n<2;if(n<2)return;
    refs.pNow.textContent=`${page*per+1}–${Math.min(t,(page+1)*per)} ${en()?'of':'de'} ${t}`;refs.pager.setAttribute('aria-label',en()?'Shelf':'Estantería');
    refs.pPrev.setAttribute('aria-label',en()?'Previous bottles':'Botellas anteriores');refs.pNext.setAttribute('aria-label',en()?'More bottles':'Más botellas');
  }
  /* ------------------------------------------------------------------ geometría */
  function layout(){
    if(!mounted||!section)return;
    const s=settings,vw=section.clientWidth,vh=section.clientHeight;
    if(!vw||!vh)return;
    const Wc=W(),Hc=H(),c=M().cover(vw,vh,Wc,Hc),vis=M().visible(vw,vh,Wc,Hc),wb=M().wallBox(s.scene.wall,vis,Wc,Hc);
    const st=refs.stage.style;st.width=`${Wc}px`;st.height=`${Hc}px`;st.transform=`translate(${c.ox}px,${c.oy}px) scale(${c.s})`;
    const ws=refs.wall.style;ws.left=`${wb.x}px`;ws.top=`${wb.y}px`;ws.width=`${wb.w}px`;ws.height=`${wb.h}px`;
    /* por debajo de 1100 no caben las tres columnas (título | etiqueta y copa | ficha): todo apilado */
    const narrow=wb.w<1100;refs.wall.classList.toggle('is-narrow',narrow);section.classList.toggle('is-narrow',narrow);
    /* la pared dibujada (sin foto) y sus baldas */
    const sw=s.scene.wall;
    refs.paint.style.setProperty('--bd-wx',`${sw.x*Wc}px`);refs.paint.style.setProperty('--bd-wy',`${sw.y*Hc}px`);
    refs.paint.style.setProperty('--bd-ww',`${sw.w*Wc}px`);refs.paint.style.setProperty('--bd-wh',`${sw.h*Hc}px`);
    refs.planks.replaceChildren(...s.scene.ledges.map(l=>{const p=el('div','bd-plank');
      Object.assign(p.style,{left:`${l.x0*Wc}px`,top:`${l.y*Hc}px`,width:`${(l.x1-l.x0)*Wc}px`});
      const glow=el('div','bd-glow');Object.assign(glow.style,{left:`${l.x0*Wc}px`,width:`${(l.x1-l.x0)*Wc}px`,top:`${l.y*Hc-s.bottle.height*1.5}px`,height:`${s.bottle.height*1.5}px`});
      const frag=document.createDocumentFragment();frag.append(glow,p);return frag}));
    /* cuántas caben de verdad en esta pantalla: ese es el tramo */
    if(big()){const fits=Math.max(1,M().shelf(M().SHELF,s.scene.ledges,vis,Wc,Hc,{max:Math.max(40,s.bottle.height*.37)}).length);
      if(fits!==per){const first=page*per;per=fits;page=Math.min(Math.floor(first/per),pages()-1);paintBottles()}}
    const list=onShelf(),slots=M().shelf(list.length,s.scene.ledges,vis,Wc,Hc,{max:Math.max(40,s.bottle.height*.37)});
    const BH=s.bottle.height;
    list.forEach((w,i)=>{
      const b=refs.bottles.get(w.id);if(!b)return;
      const sl=slots[i];
      b.classList.toggle('is-off',!sl);
      if(!sl){b.tabIndex=-1;return}
      const h=Math.min(BH,sl.w*220/60*1.02);
      Object.assign(b.style,{left:`${sl.x-sl.w/2}px`,top:`${sl.y-h}px`,width:`${sl.w}px`,height:`${h}px`});
    });
    geo={s:c.s,ox:c.ox,oy:c.oy,W:Wc,H:Hc,vis,wall:wb,narrow,shown:slots.length};
    paintDim();paintPager();
  }

  /* ------------------------------------------------------------------ sacar y devolver */
  function fillOut(w){
    const s=settings,L=s.labels,t=typeOf(w);
    const one=t.label.replace(/s$/,'');
    refs.lType.textContent=one;refs.lName.textContent=w.name;
    refs.lDo.textContent=w.do;refs.lDo.hidden=!w.do;
    refs.lVintage.textContent=w.vintage;refs.lVintage.hidden=!w.vintage;
    refs.lGrape.textContent=w.grape;refs.lGrape.hidden=!w.grape;
    refs.label.style.setProperty('--bd-lc',w.label.color);refs.label.style.setProperty('--bd-li',w.label.ink);
    refs.label.dataset.wine=w.id;
    refs.glass.replaceChildren(glassSVG(t));
    refs.tDo.textContent=w.do||t.label;
    refs.tName.textContent=w.name;
    const meta=[w.winery,w.format&&w.format!==75&&`${String(w.format).replace('.',',')} cl`,w.vintage,w.grape,w.glass&&`${L.glass} ${w.glass}`,w.bottle&&`${L.bottle} ${w.bottle}`].filter(Boolean);
    refs.tMeta.textContent=meta.join(' · ');refs.tMeta.hidden=!meta.length;
    const row=(k,v,serving)=>{const d=el('div','bd-price');d.dataset.bdServing=serving;d.append(el('dt','',k),el('dd','',v||L.ask));return d};
    refs.prices.replaceChildren(...[w.glass&&row(L.glass,w.glass,'copa'),w.bottle&&row(L.bottle,w.bottle,'botella')].filter(Boolean));
    paintOrder(w);
    refs.prices.hidden=!w.glass&&!w.bottle;
    refs.notes.textContent=w.notes;refs.notes.hidden=!w.notes;
    refs.pairs.replaceChildren(...w.dishes.map(id=>{const b=btn('bd-pair',dishName(id));b.dataset.bdDish=id;
      b.addEventListener('click',()=>window.RestaurantProductDetail?.open?.(id));return b}));
    refs.pairsWrap.hidden=!w.dishes.length;
  }
  /* PEDIDO (Class 32): «Añadir» junto a la copa y a la botella, sólo cuando el Pedido está
     publicado y el precio se entiende. El id de la bebida lo da el modelo del Pedido. */
  function drinkOf(w,serving){
    const OM=window.RestaurantOrderModel;
    return OM?.drinkId?OM.drinkId(w.id,serving):`bodega:${w.id}:${serving}`;
  }
  function paintOrder(w=out&&wineById(out)){
    if(!refs.prices)return;
    const L=settings.labels,O=window.RestaurantOrder;
    refs.prices.querySelectorAll('.bd-price').forEach(row=>{
      row.querySelector('.bd-add')?.remove();
      if(!w)return;
      const id=drinkOf(w,row.dataset.bdServing);
      if(!O?.orderable?.(id))return;
      const serving=row.dataset.bdServing==='copa'?L.glass:L.bottle;
      const b=btn('bd-add',L.add);b.dataset.bdOrder=id;
      b.setAttribute('aria-label',L.addAria.replace('{serving}',serving.toLowerCase()).replace('{name}',w.name));
      b.addEventListener('click',()=>{if(O.add(id,{qty:1,from:b}))announce(`${w.name} · ${serving}`)});
      row.append(b);
    });
  }
  window.addEventListener('restaurant:order-ready',()=>paintOrder());

  function glassSVG(t){
    const svg=document.createElementNS(SVGNS,'svg');svg.setAttribute('viewBox','0 0 120 220');svg.classList.add('bd-glass-svg');
    const tall=t.shape==='beer';
    const bowl=tall?'M30 18 L90 18 L82 196 L38 196 Z':'M20 12 C16 70 30 112 60 114 C90 112 104 70 100 12 Z';
    const top=tall?40:62,bottom=tall?196:114;
    svg.innerHTML=`<defs><clipPath id="bd-bowl"><path d="${bowl}"/></clipPath></defs>
      <g clip-path="url(#bd-bowl)"><rect class="bd-liquid" x="0" y="${top}" width="120" height="${bottom-top+2}" fill="${t.liquid}"/></g>
      <path d="${bowl}" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".75"/>
      ${tall?'':'<path d="M60 114 V196 M34 202 Q60 194 86 202" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".75"/>'}
      <path d="${tall?'M38 26 L36 120':'M30 22 C28 56 34 84 44 98'}" stroke="#fff" stroke-width="3" opacity=".22" fill="none" stroke-linecap="round"/>`;
    return svg;
  }
  const EASE='cubic-bezier(.3,.7,.2,1)';
  function unfold(b,w,reverse){
    const lr=labelRect(b,w),c=refs.label.getBoundingClientRect(),k=geo?.s||1;
    if(!c.width||!lr.width)return Promise.resolve();
    const dx=(lr.left-c.left)/k,dy=(lr.top-c.top)/k,sx=lr.width/c.width,sy=lr.height/c.height;
    const from={transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,filter:'brightness(.7)'};
    const mid={offset:.45,transform:`translate(${dx*.45}px,${dy*.55}px) scale(${Math.max(sx,.26)},${Math.max(sy,.82)})`,filter:'brightness(.88)'};
    const to={transform:'translate(0px,0px) scale(1,1)',filter:'brightness(1)'};
    anims++;
    const a=refs.label.animate(reverse?[to,mid,from]:[from,mid,to],{duration:reverse?520:820,easing:EASE,fill:reverse?'forwards':'none'});
    return new Promise(res=>{let done=false;const end=()=>{if(done)return;done=true;anims=Math.max(0,anims-1);res(a)};
      a.finished.then(end,end);setTimeout(end,(reverse?520:820)+180)});
  }
  async function pull(id,{focus=true}={}){
    if(!mounted)return false;
    const w=wineById(id);if(!w)return false;
    if(!M().matches(w,filter)){filter='';paintDim()}
    show(id);
    const token=++moveToken;
    if(out&&out!==id)refs.bottles.get(out)?.classList.remove('is-out');
    out=id;landed=false;
    section.classList.remove('is-landed');section.classList.add('is-out');
    refs.label.getAnimations?.().forEach(a=>a.cancel());
    const b=refs.bottles.get(id);
    refs.bottles.forEach((x,k)=>x.setAttribute('aria-pressed',String(k===id)));
    b?.classList.add('is-out');
    fillOut(w);
    clink();
    if(!reduced.matches&&b&&!b.classList.contains('is-off'))await unfold(b,w,false);
    if(token!==moveToken)return true;
    landed=true;section.classList.add('is-landed');
    announce([w.name,w.do].filter(Boolean).join(' · '));
    if(focus)refs.tName.focus({preventScroll:true});
    return true;
  }
  async function putBack(returnFocus=false){
    if(!mounted||!out)return false;
    const id=out,w=wineById(id),b=refs.bottles.get(id),token=++moveToken;
    section.classList.remove('is-landed');landed=false;
    if(!reduced.matches&&b&&w&&!b.classList.contains('is-off')){
      await new Promise(r=>setTimeout(r,220));
      if(token!==moveToken)return true;
      const a=await unfold(b,w,true);
      if(token!==moveToken)return true;
      a?.cancel?.();
    }
    if(token!==moveToken)return true;
    section.classList.remove('is-out');b?.classList.remove('is-out');
    refs.bottles.forEach(x=>x.setAttribute('aria-pressed','false'));
    out='';
    if(returnFocus&&b&&!b.classList.contains('is-off'))b.focus({preventScroll:true});
    return true;
  }
  function move(d){
    if(!mounted)return;
    const ids=settings.wines.filter(w=>M().matches(w,filter)).map(w=>w.id);
    const id=M().step(ids,out||ids[0],out?d:0);
    if(id)pull(id);
  }

  /* ------------------------------------------------------------------ sonido (opcional) */
  function ensureAudio(){
    if(audio)return audio;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    const ctx=new AC(),master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    audio={ctx,master,on:false,noise:null};
    return audio;
  }
  function startRoom(){
    const a=audio,ctx=a.ctx,len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
    const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;
    src.connect(lp).connect(a.master);src.start();a.noise=src;
    a.master.gain.cancelScheduledValues(ctx.currentTime);a.master.gain.setValueAtTime(a.master.gain.value,ctx.currentTime);
    a.master.gain.linearRampToValueAtTime(.05,ctx.currentTime+1.2);
  }
  function stopSound(close=false){
    if(!audio)return;
    const a=audio,t=a.ctx.currentTime;
    a.on=false;
    try{a.master.gain.cancelScheduledValues(t);a.master.gain.setValueAtTime(a.master.gain.value,t);a.master.gain.linearRampToValueAtTime(0,t+.25);
      const n=a.noise;a.noise=null;if(n)setTimeout(()=>{try{n.stop()}catch{}},300)}catch{}
    if(close){const c=a.ctx;audio=null;setTimeout(()=>c.close?.().catch(()=>{}),350)}
    if(refs.sound)refs.sound.setAttribute('aria-pressed','false');
  }
  function toggleSound(on){
    if(!mounted||!settings.sound.enabled)return false;
    const want=typeof on==='boolean'?on:!audio?.on;
    if(!want){stopSound();return false}
    const a=ensureAudio();if(!a)return false;
    a.ctx.resume?.();a.on=true;startRoom();
    refs.sound.setAttribute('aria-pressed','true');
    return true;
  }
  /* al sacar una botella: dos parciales de cristal que se apagan rápido */
  function clink(){
    const a=audio;if(!a?.on)return;
    const ctx=a.ctx,t=ctx.currentTime,g=ctx.createGain();g.connect(ctx.destination);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.9);
    [2310,3460,5120].forEach((f,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;const og=ctx.createGain();og.gain.value=[1,.5,.22][i];
      o.connect(og).connect(g);o.start(t);o.stop(t+1)});
  }

  let liveTimer=0;
  function announce(t){clearTimeout(liveTimer);liveTimer=setTimeout(()=>{if(refs.live)refs.live.textContent=t},80)}

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#cellar'))unmount();return}
      const sig=JSON.stringify([next,brandSlug(),reduced.matches,(root.lang||'').slice(0,2)]);
      if(mounted&&sig===signature)return;
      const [purl,...list]=await Promise.all([resolve(next.scene.photo),...next.wines.map(w=>resolve(w.image))]);
      const size=purl?await loadSize(purl):null;
      if(token!==passToken)return;
      const keep=out;
      settings=next;signature=sig;
      photo={url:size?purl:'',H:Math.round(M().CANVAS_W*(size?size.h/size.w:next.scene.aspect))};
      urls=new Map(next.wines.map((w,i)=>[w.id,list[i]]));
      if(!mounted)build();
      paintTexts();paintFilters();paintBottles();layout();
      if(keep&&wineById(keep)){out='';section.classList.remove('is-out','is-landed');await pull(keep,{focus:false})}
      else{out='';landed=false;section.classList.remove('is-out','is-landed')}
    }).catch(err=>{console.error('[cellar]',err);signature='';root.dataset.cellar='error'});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',soon);

  window.RestaurantCellar=Object.freeze({
    refresh,
    pull:id=>pull(id),back:()=>putBack(false),next:()=>move(1),prev:()=>move(-1),
    filter:t=>setFilter(t),sound:on=>toggleSound(on),layout:()=>layout(),
    /* marcas de la pared y las baldas, para encajarlas sobre la foto desde el Studio */
    guides:on=>{section?.classList.toggle('show-guides',on!==false);return !!section?.classList.contains('show-guides')},
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const s=settings,r=refs.wall.getBoundingClientRect(),w=wineById(out);
      return {mounted:true,title:refs.title.textContent,count:refs.count.textContent,filter,
        types:s.types.map(t=>({id:t.id,label:t.label,n:s.wines.filter(x=>x.type===t.id).length})),
        filters:[...refs.filters.querySelectorAll('[data-bd-type]')].map(c=>({type:c.dataset.bdType,label:c.textContent,pressed:c.getAttribute('aria-pressed')==='true'})),
        pager:refs.pager.hidden?null:{text:refs.pNow.textContent,page,per,pages:pages()},
        bottles:onShelf().map(x=>{const b=refs.bottles.get(x.id),q=b.getBoundingClientRect();
          return {id:x.id,type:x.type,shape:x.shape,shown:!b.classList.contains('is-off'),dim:b.classList.contains('is-dim'),out:b.classList.contains('is-out'),
            img:b.querySelector('img')?.getAttribute('src')||'',rect:{x:q.left,y:q.top,w:q.width,h:q.height}}}),
        out,landed,animating:anims,
        label:w?{name:refs.lName.textContent,do:refs.lDo.hidden?'':refs.lDo.textContent,vintage:refs.lVintage.hidden?'':refs.lVintage.textContent,
          grape:refs.lGrape.hidden?'':refs.lGrape.textContent,color:w.label.color}:null,
        title2:w?{do:refs.tDo.textContent,name:refs.tName.textContent,meta:refs.tMeta.hidden?'':refs.tMeta.textContent}:null,
        card:w?{prices:[...refs.prices.querySelectorAll('.bd-price')].map(p=>[p.querySelector('dt').textContent,p.querySelector('dd').textContent]),
          notes:refs.notes.hidden?'':refs.notes.textContent,pairs:[...refs.pairs.children].map(b=>({id:b.dataset.bdDish,name:b.textContent}))}:null,
        wall:{x:r.left,y:r.top,w:r.width,h:r.height},narrow:!!geo?.narrow,
        geo:geo?{s:geo.s,ox:geo.ox,oy:geo.oy,W:geo.W,H:geo.H,shown:geo.shown}:null,
        scene:{mode:photo.url?'photo':'painted',photo:photo.url,guides:section.classList.contains('show-guides')},
        hint:{text:refs.hint.textContent,visible:getComputedStyle(refs.hint).opacity!=='0'&&!refs.hint.hidden},
        sound:{available:!refs.sound.hidden,on:!!audio?.on,context:!!audio}};
    },
    mediaNamespace:()=>`project/cellar/${brandSlug()}`
  });
  refresh();
})();
