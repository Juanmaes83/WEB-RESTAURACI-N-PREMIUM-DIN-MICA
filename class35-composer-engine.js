/* CLASS 35 — ARMA TU PLATO · MOTOR

   Dos maneras de componer sobre la carta del restaurante (`modules.composer.mode`):

   · MENÚ (vídeo Fitting Room): los grupos (entrante, principal, postre…) a los lados con
     sus platos; la bandeja en el centro lleva el elegido de cada grupo. Al pulsar otro
     plato, su foto VUELA desde la miniatura a su sitio en la bandeja y la anterior se va;
     el pie dice «Entrante · … · Principal · …». Pulsar un plato de la bandeja abre su
     ficha al lado (flechas para cambiarlo, «Ver la ficha» de Class 21). Abajo, el total y
     «Añadir al pedido», que mete el menú entero en el Pedido (Class 32), plato a plato.

   · CAJA (vídeo sprig, «Your fridge»): una caja de N huecos. Cada pulsación en un plato
     lo hace volar al siguiente hueco libre; pulsar un hueco lo vacía. «Rellenar al azar»,
     «Vaciar», recuento «4 / 6» y, con la caja completa, «Añadir al pedido».

   Accesible: todo son botones con su nombre (aria-pressed en lo elegido), la ficha recibe
   el foco y Escape la cierra; con movimiento reducido no hay vuelos.
   Reglas heredadas: OFF desmonta todo; una pasada de refresh a la vez; nada fijado en el
   motor (grupos, platos, fotos y textos llegan de `modules.composer` y de la carta).
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantComposerModel,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const btn=(cls,text)=>{const b=el('button',cls,text);b.type='button';return b};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const KEY='modules.composer';

  let section=null,settings=null,signature='',mounted=false,refs={},passToken=0,chain=Promise.resolve();
  let picks={},fill=[],panelGroup='',urls=new Map(),flights=0;
  /* VARIANTE 5.10 · caja de regalo: tamaño elegido, paso actual, papel y tarjeta (sólo en memoria) */
  let sizeChoice=0,step='',wrapId='',noteText='';
  const SIZE=()=>{const b=settings.box;if(!b.sizes?.length)return b.size;return b.sizes.includes(sizeChoice)?sizeChoice:b.sizes.includes(b.size)?b.size:b.sizes[0]};
  const COLS=()=>settings.box.sizes?.length?(SIZE()<=4?2:SIZE()<=9?3:4):settings.box.columns;
  const gift=()=>!isMenu()&&settings?.box?.gift?.enabled===true;
  const stepsList=()=>isMenu()?[]:[...(settings.box.sizes?.length?['size']:[]),'fill',...(gift()?['wrap','note']:[])];
  const wrapNow=()=>gift()?settings.box.gift.wraps.find(w=>w.id===wrapId)||null:null;

  const dishes=()=>{
    const list=cfg()?.get?.('dishes')??window.RestaurantDefaults?.dishes??[];
    const lang=(root.lang||'').slice(0,2);
    const names=(cfg()?.get?.('i18n')??window.RestaurantDefaults?.i18n)?.[lang]?.dishes||{};
    return list.map(d=>d&&names[d.id]?{...d,...Object.fromEntries(Object.entries(names[d.id]).filter(([,v])=>typeof v==='string'&&v))}:d);
  };
  const settingsNow=()=>M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.composer,dishes());
  const brandSlug=()=>String(cfg()?.get?.('brand.name')||'restaurant').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
  const money=()=>{const o=cfg()?.get?.('modules.order')??window.RestaurantDefaults?.modules?.order??{};
    return {currency:String(o.currency||'EUR'),locale:String(o.locale||'es-ES')}};
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const src=c=>urls.get(c?.id)||'';
  const isMenu=()=>settings?.mode!=='box';

  /* ------------------------------------------------------------------ montaje */
  function build(){
    unmount(true);
    const s=settings;
    section=el('section','cp-section');section.id='composer';section.dataset.mode=s.mode;
    section.setAttribute('aria-labelledby','cp-title');
    const wrap=el('div','cp-wrap');
    const head=el('header','cp-head'),eyebrow=el('p','cp-eyebrow'),title=el('h2','cp-title'),lead=el('p','cp-lead');
    title.id='cp-title';head.append(eyebrow,title,lead);
    const body=el('div','cp-body');
    const stage=el('div','cp-stage');
    const bar=el('div','cp-bar');
    const sum=el('p','cp-sum'),sumLabel=el('span','cp-sum-label'),sumValue=el('strong','cp-sum-value');sum.append(sumLabel,sumValue);
    const pending=el('p','cp-pending');
    const tools=el('div','cp-tools');
    const add=btn('cp-add','');add.dataset.cpAdd='';
    const status=el('p','cp-status');status.setAttribute('aria-live','polite');
    refs={wrap,eyebrow,title,lead,body,stage,bar,sumLabel,sumValue,pending,tools,add,status};

    if(isMenu()){
      const railL=el('div','cp-rail cp-rail-l'),railR=el('div','cp-rail cp-rail-r');
      const tray=el('div','cp-tray'),slots=el('div','cp-slots'),caption=el('p','cp-caption');
      tray.append(slots);stage.append(tray,caption);
      const panel=el('aside','cp-panel');panel.setAttribute('aria-labelledby','cp-p-name');
      const ptop=el('div','cp-p-top'),pcount=el('span','cp-p-count'),pclose=btn('cp-p-close','×');pclose.dataset.cpClose='';
      ptop.append(pcount,pclose);
      const pimg=el('img','cp-p-img');pimg.alt='';pimg.decoding='async';
      const ptitle=el('div','cp-p-title'),pname=el('h3','cp-p-name'),pprice=el('span','cp-p-price');
      pname.id='cp-p-name';pname.tabIndex=-1;ptitle.append(pname,pprice);
      const pmeta=el('p','cp-p-meta');
      const pnav=el('div','cp-p-nav'),pprev=btn('cp-p-arrow','←'),pnext=btn('cp-p-arrow','→');
      pprev.dataset.cpPanelPrev='';pnext.dataset.cpPanelNext='';pnav.append(pprev,pnext);
      const pdish=btn('cp-p-dish','');pdish.dataset.cpDish='';
      panel.append(ptop,pimg,ptitle,pmeta,pnav,pdish);
      body.append(railL,stage,railR,panel);
      Object.assign(refs,{railL,railR,tray,slots,caption,panel,pcount,pclose,pimg,pname,pprice,pmeta,pprev,pnext,pdish});
      pclose.addEventListener('click',()=>closePanel());
      pprev.addEventListener('click',()=>cycle(-1));
      pnext.addEventListener('click',()=>cycle(1));
      pdish.addEventListener('click',()=>{const o=currentPanelOption();if(o?.dishId)window.RestaurantProductDetail?.open?.(o.dishId)});
      /* Escape cierra sólo lo de encima: si la ficha compartida (Class 21) está abierta, es suya */
      panel.addEventListener('keydown',e=>{if(e.key!=='Escape'||detailOpen())return;e.preventDefault();closePanel()});
      setPanel(false);
    }else{
      const box=el('div','cp-box'),cells=el('div','cp-cells'),count=el('p','cp-count');
      /* 5.10: el papel y el lazo cubren la caja al envolver; la tarjeta asoma encima */
      const paper=el('div','cp-paper');paper.setAttribute('aria-hidden','true');paper.append(el('span','cp-ribbon cp-ribbon-v'),el('span','cp-ribbon cp-ribbon-h'),el('span','cp-bow'));
      const card=el('div','cp-card');card.setAttribute('aria-hidden','true');
      box.append(cells,paper,card);stage.append(box,count);
      const steps=el('nav','cp-steps');
      const giftPanel=el('div','cp-gift');
      const sizes=el('div','cp-sizes');sizes.setAttribute('role','group');
      const wraps=el('div','cp-wraps');wraps.setAttribute('role','group');
      const noteBox=el('div','cp-note'),noteLab=el('label','cp-note-label'),noteArea=el('textarea','cp-note-text'),noteLeft=el('p','cp-note-left');
      noteArea.id='cp-note-text';noteLab.htmlFor='cp-note-text';noteArea.rows=3;
      noteBox.append(noteLab,noteArea,noteLeft);giftPanel.append(sizes,wraps,noteBox);
      noteArea.addEventListener('input',()=>setNote(noteArea.value,{fromInput:true}));
      const picker=el('div','cp-picker');picker.setAttribute('role','group');
      const random=btn('cp-tool','');random.dataset.cpRandom='';
      const clear=btn('cp-tool','');clear.dataset.cpClear='';
      tools.append(random,clear);
      const lines=el('ul','cp-lines');
      body.append(steps,stage,picker,giftPanel);
      Object.assign(refs,{box,cells,count,picker,random,clear,lines,paper,card,steps,giftPanel,sizes,wraps,noteBox,noteLab,noteArea,noteLeft});
      random.addEventListener('click',()=>boxRandom());
      clear.addEventListener('click',()=>boxClear());
    }
    bar.append(sum,refs.lines||el('span'),pending,tools,add,status);
    wrap.append(head,body,bar);section.append(wrap);
    add.addEventListener('click',addToOrder);

    const anchor=$('#visit')||$('main')?.lastElementChild;
    if(anchor?.parentNode)anchor.parentNode.insertBefore(section,anchor);else ($('main')||document.body).append(section);
    const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){section?.classList.add('is-in');io.disconnect()}},{threshold:.15});
    io.observe(section);refs.io=io;
    mounted=true;
    root.dataset.composer='ready';
  }
  function unmount(quiet=false){
    refs.io?.disconnect?.();
    document.querySelectorAll('.cp-fly').forEach(n=>n.remove());
    section?.remove();section=null;mounted=false;refs={};panelGroup='';flights=0;
    if(!quiet){signature='';root.dataset.composer='off'}
  }

  /* ------------------------------------------------------------------ textos */
  function paintTexts(){
    const s=settings,L=s.labels;
    refs.eyebrow.textContent=s.eyebrow;refs.eyebrow.hidden=!s.eyebrow;
    refs.title.textContent=s.title;
    refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.sumLabel.textContent=L.total;
    refs.add.textContent=L.add;
    if(refs.pdish)refs.pdish.textContent=L.dish;
    if(refs.pclose)refs.pclose.setAttribute('aria-label',L.close);
    if(refs.pprev){refs.pprev.setAttribute('aria-label',L.prev);refs.pnext.setAttribute('aria-label',L.next)}
    if(refs.random){refs.random.textContent=L.random;refs.clear.textContent=L.clear;refs.picker.setAttribute('aria-label',L.box)}
    const st=section.style;
    st.setProperty('--cp-surface',s.stage.surface);st.setProperty('--cp-rim',s.stage.rim);
    if(refs.box){st.setProperty('--cp-cols',String(COLS()));st.setProperty('--cp-cell-ratio',String(settings.box.cellRatio||1))}
    section.dataset.crop=s.stage.crop;
  }

  /* ------------------------------------------------------------------ menú */
  function optButton(g,o){
    const b=btn('cp-opt');b.dataset.cpGroup=g.id;b.dataset.cpOption=o.id;
    b.setAttribute('aria-label',[g.label,o.label,o.price].filter(Boolean).join(' · '));
    const img=el('img');img.alt='';img.draggable=false;img.decoding='async';img.src=src(o);
    img.decode?.().catch(()=>{}).then(()=>b.classList.add('is-loaded'));
    b.append(img,el('span','cp-opt-name',o.label));
    if(o.price)b.append(el('span','cp-opt-price',o.price));
    b.addEventListener('click',()=>pick(g.id,o.id,b));
    return b;
  }
  function paintRails(){
    const s=settings,L=s.labels;
    const blocks=s.groups.map((g,i)=>{
      const box=el('div','cp-group');box.dataset.cpGroupBox=g.id;box.style.setProperty('--cp-i',i);
      const h=el('h3','cp-group-label',g.label);
      const list=el('div','cp-opts');list.setAttribute('role','group');list.setAttribute('aria-label',g.label);
      list.append(...g.options.map(o=>optButton(g,o)));
      if(g.optional){const none=btn('cp-opt cp-opt-none',L.none);none.dataset.cpGroup=g.id;none.dataset.cpOption='';
        none.setAttribute('aria-label',`${g.label} · ${L.none}`);none.addEventListener('click',()=>pick(g.id,'',none));list.append(none)}
      box.append(h,list);return {box,i};
    });
    /* como en el probador: unos grupos a la izquierda y otros a la derecha */
    refs.railL.replaceChildren(...blocks.filter(b=>b.i%2===0).map(b=>b.box));
    refs.railR.replaceChildren(...blocks.filter(b=>b.i%2===1).map(b=>b.box));
    const pos=M().layout(s.groups.length);
    refs.slots.replaceChildren(...s.groups.map((g,i)=>{
      const p=pos[i];
      const slot=btn('cp-slot');slot.dataset.cpSlot=g.id;
      slot.style.left=`${(p.x*100).toFixed(2)}%`;slot.style.top=`${(p.y*100).toFixed(2)}%`;
      slot.style.width=`${(p.s*100).toFixed(2)}%`;slot.style.zIndex=String(p.z);
      slot.append(el('span','cp-slot-empty',g.label));
      slot.addEventListener('click',()=>{if(picks[g.id])openPanel(g.id)});
      return slot;
    }));
  }
  function markPicks(){
    section.querySelectorAll('.cp-opt').forEach(b=>b.setAttribute('aria-pressed',String((picks[b.dataset.cpGroup]||'')===b.dataset.cpOption)));
  }
  /* pone en su sitio la foto elegida de cada grupo; `arriving` = grupo cuyo plato llega volando */
  function paintSlots(arriving=''){
    const s=settings,L=s.labels;
    M().chosen(s,picks).forEach(({group:g,option:o})=>{
      const slot=refs.slots.querySelector(`[data-cp-slot="${CSS.escape(g.id)}"]`);if(!slot)return;
      const old=slot.querySelector('img.cp-slot-img');
      if(old&&old.dataset.option!==(o?.id||'')){
        /* el que se va: sale hacia abajo y se desvanece */
        old.classList.remove('cp-slot-img');old.classList.add('cp-slot-out');
        if(reduced.matches)old.remove();else setTimeout(()=>old.remove(),420);
      }
      slot.classList.toggle('is-empty',!o);
      slot.setAttribute('aria-label',o?`${g.label}: ${o.label}${o.price?` · ${o.price}`:''}. ${L.dish}`:`${g.label}: ${L.none}`);
      slot.disabled=!o;
      if(!o||slot.querySelector(`img.cp-slot-img[data-option="${CSS.escape(o.id)}"]`))return;
      const img=el('img','cp-slot-img');img.alt='';img.draggable=false;img.decoding='async';img.src=src(o);img.dataset.option=o.id;
      if(arriving===g.id&&!reduced.matches)img.classList.add('is-arriving');
      slot.append(img);
    });
    refs.caption.replaceChildren(...M().chosen(s,picks).filter(c=>c.option).flatMap(({group:g,option:o},i)=>{
      const part=el('span','cp-cap');part.append(el('small','',g.label),el('b','',o.label));
      return i?[el('span','cp-cap-dot','·'),part]:[part];
    }));
    markPicks();
  }
  function pick(groupId,optionId,from){
    if(!mounted||!isMenu())return false;
    const before=picks[groupId]||'';
    picks=M().choose(settings,picks,groupId,optionId);
    const now=picks[groupId]||'';
    if(now===before){markPicks();return false}
    const o=settings.groups.find(g=>g.id===groupId)?.options.find(x=>x.id===now);
    paintSlots(o&&from?groupId:'');
    const slot=refs.slots.querySelector(`[data-cp-slot="${CSS.escape(groupId)}"]`);
    const img=slot?.querySelector(`img.cp-slot-img[data-option="${CSS.escape(now)}"]`);
    if(o&&from&&img&&!reduced.matches)fly(from.querySelector('img'),slot,src(o)).then(()=>img.classList.remove('is-arriving'));
    if(panelGroup===groupId){if(now)fillPanel();else closePanel()}
    paintBar();
    refs.status.textContent='';
    const g=settings.groups.find(x=>x.id===groupId);
    announce(o?`${g.label}: ${o.label}`:`${g.label}: ${settings.labels.none}`);
    return true;
  }

  /* ---------- ficha del plato elegido ---------- */
  const detailOpen=()=>root.dataset.dishDetail==='open'||!!$('#dish-detail.is-open');
  const currentPanelOption=()=>{const g=settings.groups.find(x=>x.id===panelGroup);return g?.options.find(o=>o.id===picks[g.id])||null};
  function setPanel(on){
    if(!refs.panel)return;
    refs.panel.inert=!on;refs.panel.setAttribute('aria-hidden',String(!on));
    section?.classList.toggle('is-panel',on);
  }
  function fillPanel(){
    const g=settings.groups.find(x=>x.id===panelGroup),o=currentPanelOption();if(!g||!o)return;
    const i=g.options.indexOf(o),pad=k=>String(k+1).padStart(2,'0');
    refs.pcount.textContent=`${g.label} · ${pad(i)} / ${pad(g.options.length-1)}`;
    refs.pimg.src=src(o);refs.pimg.alt=o.label;
    refs.pname.textContent=o.label;refs.pprice.textContent=o.price;refs.pprice.hidden=!o.price;
    refs.pmeta.textContent=o.meta;refs.pmeta.hidden=!o.meta;
    refs.pprev.disabled=refs.pnext.disabled=g.options.length<2;
    refs.pdish.hidden=!(o.dishId&&window.RestaurantProductDetail?.open);
  }
  function openPanel(groupId){
    if(!mounted||!isMenu())return false;
    const g=settings.groups.find(x=>x.id===groupId);if(!g||!picks[g.id])return false;
    panelGroup=g.id;fillPanel();setPanel(true);
    section.querySelectorAll('.cp-slot').forEach(sl=>sl.classList.toggle('is-focus',sl.dataset.cpSlot===g.id));
    setTimeout(()=>{if(panelGroup)refs.pname?.focus({preventScroll:true})},reduced.matches?0:60);
    return true;
  }
  function closePanel({focus=true}={}){
    if(!panelGroup)return;
    const g=panelGroup;panelGroup='';setPanel(false);
    section?.querySelectorAll('.cp-slot').forEach(sl=>sl.classList.remove('is-focus'));
    if(focus)refs.slots?.querySelector(`[data-cp-slot="${CSS.escape(g)}"]`)?.focus({preventScroll:true});
  }
  function cycle(d){
    const g=settings.groups.find(x=>x.id===panelGroup);if(!g)return;
    const i=g.options.findIndex(o=>o.id===picks[g.id]),k=((i+d)%g.options.length+g.options.length)%g.options.length;
    pick(g.id,g.options[k].id,null);
  }

  /* ------------------------------------------------------------------ caja */
  function paintPicker(){
    const s=settings;
    refs.picker.replaceChildren(...s.box.items.map(it=>{
      const b=btn('cp-pick');b.dataset.cpPick=it.id;
      const img=el('img');img.alt='';img.draggable=false;img.decoding='async';img.src=src(it);
      img.decode?.().catch(()=>{}).then(()=>b.classList.add('is-loaded'));
      const badge=el('span','cp-pick-n');badge.dataset.cpPickN='';
      b.append(img,el('span','cp-opt-name',it.label));
      if(it.price)b.append(el('span','cp-opt-price',it.price));
      b.append(badge);
      b.addEventListener('click',()=>boxAdd(it.id,b));
      return b;
    }));
    refs.cells.replaceChildren(...Array.from({length:SIZE()},(_,i)=>{
      const c=btn('cp-cell');c.dataset.cpCell=String(i);
      c.addEventListener('click',()=>boxRemove(i));
      return c;
    }));
  }
  function paintBox(arriving=-1){
    const s=settings,L=s.labels,byId=new Map(s.box.items.map(it=>[it.id,it]));
    [...refs.cells.children].forEach((c,i)=>{
      const it=byId.get(fill[i]);
      const img=c.querySelector('img');
      if(!it){img?.remove();c.classList.remove('is-full');c.disabled=true;c.setAttribute('aria-label',`Hueco ${i+1} libre`);return}
      c.disabled=false;c.classList.add('is-full');c.setAttribute('aria-label',`${L.remove}: ${it.label}`);
      if(img&&img.dataset.item===it.id)return;
      img?.remove();
      const n=el('img');n.alt='';n.draggable=false;n.decoding='async';n.src=src(it);n.dataset.item=it.id;
      if(i===arriving&&!reduced.matches)n.classList.add('is-arriving');
      c.append(n);
    });
    const counts=new Map(M().boxCounts(fill,s.box.items).map(x=>[x.item.id,x.n]));
    refs.picker.querySelectorAll('.cp-pick').forEach(b=>{
      const k=counts.get(b.dataset.cpPick)||0,badge=b.querySelector('[data-cp-pick-n]');
      badge.textContent=k?`×${k}`:'';b.classList.toggle('is-in',k>0);
      b.disabled=fill.length>=SIZE();
    });
    refs.count.textContent=M().fill(L.count,{n:fill.length,max:SIZE()});
    refs.lines.replaceChildren(...M().boxCounts(fill,s.box.items).map(({item,n})=>{
      const li=el('li','cp-line');li.append(el('span','cp-line-n',`${n} ×`),el('span','',item.label));return li;
    }));
    refs.random.disabled=fill.length>=SIZE();refs.clear.disabled=!fill.length;
    section.classList.toggle('is-full',fill.length>=SIZE());
    paintGift();
  }
  /* 5.10 · pasos, tamaños, papeles y tarjeta */
  function paintGift(){
    if(!refs.steps)return;
    const s=settings,L=s.labels,list=stepsList(),full=fill.length>=SIZE();
    if(!list.includes(step))step=list[0]||'fill';
    if((step==='wrap'||step==='note')&&!full)step='fill';
    const show=list.length>1;
    refs.steps.hidden=!show;refs.giftPanel.hidden=!show;
    if(show)section.dataset.step=step;else delete section.dataset.step;
    const names={size:L.stepSize,fill:L.stepFill,wrap:L.stepWrap,note:L.stepNote};
    refs.steps.setAttribute('aria-label',L.box);
    refs.steps.replaceChildren(...list.map((k,i)=>{
      const b=btn('cp-step','');b.dataset.cpStep=k;
      b.append(el('span','cp-step-n',String(i+1)),el('span','cp-step-label',names[k]));
      b.disabled=(k==='wrap'||k==='note')&&!full;
      if(k===step)b.setAttribute('aria-current','step');
      b.addEventListener('click',()=>setStep(k));return b;
    }));
    refs.sizes.hidden=step!=='size';refs.sizes.setAttribute('aria-label',L.stepSize);
    refs.sizes.replaceChildren(...(s.box.sizes||[]).map(n=>{
      const b=btn('cp-size',M().fill(L.sizeOption,{n}));b.dataset.cpSize=String(n);
      b.setAttribute('aria-pressed',String(n===SIZE()));b.style.setProperty('--n',String(n));
      b.addEventListener('click',()=>setSize(n));return b;
    }));
    refs.wraps.hidden=step!=='wrap';refs.wraps.setAttribute('aria-label',L.stepWrap);
    if(gift()){
      const none=btn('cp-wrap-opt cp-wrap-none',L.noWrap);none.dataset.cpWrap='';none.setAttribute('aria-pressed',String(!wrapNow()));
      none.addEventListener('click',()=>setWrap(''));
      refs.wraps.replaceChildren(none,...s.box.gift.wraps.map(w=>{
        const b=btn('cp-wrap-opt','');b.dataset.cpWrap=w.id;b.setAttribute('aria-pressed',String(w.id===wrapId));
        b.style.setProperty('--gift-paper',w.paper);b.style.setProperty('--gift-ribbon',w.ribbon);
        b.append(el('span','cp-swatch'),el('span','cp-wrap-name',w.label));
        b.addEventListener('click',()=>setWrap(w.id));return b;
      }));
    }else refs.wraps.replaceChildren();
    refs.noteBox.hidden=step!=='note';
    refs.noteLab.textContent=L.noteLabel;refs.noteArea.placeholder=L.notePlaceholder;
    const max=s.box.gift?.noteMax||160;refs.noteArea.maxLength=max;
    if(refs.noteArea.value!==noteText)refs.noteArea.value=noteText;
    refs.noteLeft.textContent=M().fill(L.noteLeft,{n:max-noteText.length});
    const w=wrapNow();
    section.classList.toggle('is-wrapped',!!w);
    if(w){refs.box.style.setProperty('--gift-paper',w.paper);refs.box.style.setProperty('--gift-ribbon',w.ribbon)}
    const n=gift()?noteText.trim():'';
    refs.card.textContent=n;section.classList.toggle('has-card',!!n);
  }
  function setStep(k){
    if(!mounted||isMenu()||!stepsList().includes(k))return false;
    if((k==='wrap'||k==='note')&&fill.length<SIZE())return false;
    step=k;paintGift();
    refs.steps.querySelector(`[data-cp-step="${k}"]`)?.focus?.({preventScroll:true});
    return true;
  }
  function setSize(n){
    if(!mounted||isMenu()||!settings.box.sizes?.includes(n))return false;
    sizeChoice=n;fill=M().sanitizeFill(fill,settings.box.items,SIZE());
    section.style.setProperty('--cp-cols',String(COLS()));section.style.setProperty('--cp-cell-ratio',String(settings.box.cellRatio||1));
    paintPicker();paintBox();paintBar();refs.status.textContent='';
    return true;
  }
  function setWrap(id){
    if(!gift()||(id&&!settings.box.gift.wraps.some(w=>w.id===id)))return false;
    wrapId=id||'';paintGift();
    if(id&&!reduced.matches){refs.paper.classList.remove('is-folding');void refs.paper.offsetWidth;refs.paper.classList.add('is-folding')}
    return true;
  }
  function setNote(v,{fromInput=false}={}){
    if(!gift())return false;
    noteText=String(v??'').slice(0,settings.box.gift.noteMax);
    if(fromInput){const L=settings.labels,max=settings.box.gift.noteMax;refs.noteLeft.textContent=M().fill(L.noteLeft,{n:max-noteText.length});
      refs.card.textContent=noteText.trim();section.classList.toggle('has-card',!!noteText.trim())}
    else paintGift();
    return true;
  }
  function boxAdd(id,from){
    if(!mounted||isMenu())return false;
    const s=settings;if(fill.length>=SIZE()||!s.box.items.some(it=>it.id===id))return false;
    fill=M().boxAdd(fill,id,SIZE());
    const i=fill.length-1;paintBox(i);paintBar();refs.status.textContent='';
    const cell=refs.cells.children[i],img=cell?.querySelector('img');
    const it=s.box.items.find(x=>x.id===id);
    if(from&&img&&!reduced.matches)fly(from.querySelector('img'),cell,src(it)).then(()=>img.classList.remove('is-arriving'));
    announce(`${it.label} · ${M().fill(s.labels.count,{n:fill.length,max:SIZE()})}`);
    return true;
  }
  function boxRemove(i){
    if(!mounted||isMenu()||!fill[i])return false;
    fill=M().boxRemove(fill,i);paintBox();paintBar();refs.status.textContent='';
    return true;
  }
  function boxRandom(rand){
    if(!mounted||isMenu())return false;
    const s=settings,start=fill.length;
    fill=M().boxRandom(fill,s.box.items.map(it=>it.id),SIZE(),typeof rand==='function'?rand:Math.random);
    paintBox();paintBar();refs.status.textContent='';
    /* los nuevos caen uno detrás de otro */
    if(!reduced.matches)[...refs.cells.children].slice(start).forEach((c,k)=>{
      const img=c.querySelector('img');if(!img)return;img.style.animationDelay=`${k*55}ms`;img.classList.add('is-drop');
    });
    return true;
  }
  function boxClear(){
    if(!mounted||isMenu())return false;
    fill=[];paintBox();paintBar();refs.status.textContent='';return true;
  }

  /* ------------------------------------------------------------------ vuelo */
  function fly(fromImg,toBox,url){
    if(!fromImg||!toBox||!url)return Promise.resolve();
    const a=fromImg.getBoundingClientRect(),b=toBox.getBoundingClientRect();
    if(!a.width||!b.width)return Promise.resolve();
    const g=el('img','cp-fly');g.src=url;g.alt='';g.setAttribute('aria-hidden','true');
    if(section?.dataset.crop==='round')g.classList.add('is-round');
    Object.assign(g.style,{left:`${a.left}px`,top:`${a.top}px`,width:`${a.width}px`,height:`${a.height}px`});
    document.body.append(g);flights++;
    const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
    const k=Math.max(.2,Math.min(4,b.width/a.width));
    const anim=g.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:`translate(${dx*.55}px,${dy*.55-40}px) scale(${(1+k)/2})`,opacity:1,offset:.6},
      {transform:`translate(${dx}px,${dy}px) scale(${k})`,opacity:1}
    ],{duration:560,easing:'cubic-bezier(.2,.7,.2,1)'});
    /* con la pestaña en segundo plano la animación puede no terminar: a los 800 ms se da por llegada */
    return new Promise(res=>{
      let done=false;const end=()=>{if(done)return;done=true;g.remove();flights=Math.max(0,flights-1);res()};
      anim.finished.catch(()=>{}).then(end);setTimeout(end,800);
    });
  }

  /* ------------------------------------------------------------------ total y pedido */
  function orderReady(){
    const O=window.RestaurantOrder;
    try{const st=O?.state?.();return !!(st?.enabled&&st?.mounted)}catch{return false}
  }
  function orderable(dishId){
    const O=window.RestaurantOrder;if(!dishId||!orderReady())return false;
    try{
      const list=O.dishes?.(),d=Array.isArray(list)?list.find(x=>x&&x.id===dishId):null;if(!d)return false;
      /* si se puede pedir lo decide el Pedido (Class 32): su catálogo, con su configuración */
      const OM=window.RestaurantOrderModel;
      if(OM?.catalog&&OM?.normalize)return !!OM.catalog(list,OM.normalize(cfg()?.get?.('modules.order')??window.RestaurantDefaults?.modules?.order))?.get?.(dishId)?.orderable;
      return d.orderable!==false;
    }catch{return false}
  }
  /* lo que se va a pedir: [{dishId,label,value,n}] */
  function lines(){
    if(isMenu())return M().chosen(settings,picks).filter(c=>c.option).map(({option:o})=>({dishId:o.dishId,label:o.label,value:o.value,n:1}));
    return M().boxCounts(fill,settings.box.items).map(({item,n})=>({dishId:item.dishId,label:item.label,value:item.value,n}));
  }
  function paintBar(){
    const s=settings,L=s.labels,l=lines(),t=M().total(l);
    refs.sumValue.textContent=!l.length?M().format(0,money()):t===null?L.ask:M().format(t,money());
    let wait='';
    if(!isMenu()&&s.box.requireFull&&fill.length<SIZE())wait=M().fill(L.pending,{n:SIZE()-fill.length});
    else if(!isMenu()&&fill.length>=SIZE())wait=L.full;
    refs.pending.textContent=wait;refs.pending.hidden=!wait;
    const ready=orderReady();
    refs.add.hidden=!ready;
    const blocked=!l.length||l.some(x=>!orderable(x.dishId))||(!isMenu()&&s.box.requireFull&&fill.length<SIZE());
    refs.add.disabled=ready&&blocked;
    refs.add.dataset.reason=!ready?'':!l.length?'empty':(!isMenu()&&s.box.requireFull&&fill.length<SIZE())?'incomplete':blocked?'unavailable':'';
  }
  function addToOrder(){
    if(!mounted)return false;
    const l=lines(),O=window.RestaurantOrder;
    if(!orderReady()||!l.length)return false;
    if(!isMenu()&&settings.box.requireFull&&fill.length<SIZE()){refs.status.textContent=refs.pending.textContent;return false}
    if(l.some(x=>!orderable(x.dishId))){refs.status.textContent=settings.labels.unavailable;return false}
    const ok=l.every(x=>O.add(x.dishId,{qty:x.n}));
    const n=l.reduce((a,x)=>a+x.n,0);
    /* 5.10: el papel y la tarjeta viajan como nota del pedido (el Pedido no tiene líneas sin plato) */
    const giftText=ok&&gift()?M().giftNote(settings.labels,wrapNow(),noteText):'';
    if(giftText)O.addNote?.(giftText);
    refs.status.textContent=ok?`${settings.labels.added} · ${n} ${n===1?'plato':'platos'}${giftText?` · ${settings.labels.gift}`:''}`:settings.labels.unavailable;
    return ok;
  }
  let liveTimer=0;
  function announce(t){
    let live=section?.querySelector('.cp-live');
    if(!live){live=el('p','cp-live');live.setAttribute('aria-live','polite');section?.append(live)}
    clearTimeout(liveTimer);liveTimer=setTimeout(()=>{live.textContent=t},80);
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=settingsNow();
      if(!M().ready(next)){settings=next;if(mounted||$('#composer'))unmount();return}
      const sig=JSON.stringify([next,brandSlug(),reduced.matches]);
      if(mounted&&sig===signature){paintBar();return}
      const all=[...next.groups.flatMap(g=>g.options),...next.box.items];
      const list=await Promise.all(all.map(c=>resolve(c.image)));
      if(token!==passToken)return;
      const rebuild=!mounted||settings?.mode!==next.mode;
      const keepPanel=panelGroup;
      settings=next;signature=sig;
      urls=new Map(all.map((c,i)=>[c.id,list[i]]));
      if(rebuild)build();
      paintTexts();
      if(isMenu()){
        picks=M().initialPicks(settings,picks);
        paintRails();paintSlots();
        if(keepPanel&&picks[keepPanel]){panelGroup=keepPanel;fillPanel();setPanel(true)}else{panelGroup='';setPanel(false)}
      }else{
        if(wrapId&&!settings.box.gift?.wraps?.some(w=>w.id===wrapId))wrapId='';
        if(settings.box.gift?.noteMax)noteText=noteText.slice(0,settings.box.gift.noteMax);
        fill=M().sanitizeFill(fill,settings.box.items,SIZE());
        section.style.setProperty('--cp-cols',String(COLS()));section.style.setProperty('--cp-cell-ratio',String(settings.box.cellRatio||1));
        paintPicker();paintBox();
      }
      paintBar();
    }).catch(err=>{console.error('[composer]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);
  document.addEventListener('restaurant:locale-change',soon);
  window.addEventListener('restaurant:locale-change',soon);
  reduced.addEventListener?.('change',soon);
  /* el Pedido (Class 32) puede montarse después: el botón aparece cuando llega */
  document.addEventListener('restaurant:order-change',()=>{if(mounted)paintBar()});
  const orderPoll=setInterval(()=>{if(mounted&&refs.add&&refs.add.hidden===orderReady())paintBar()},700);
  window.addEventListener('pagehide',()=>clearInterval(orderPoll));

  window.RestaurantComposer=Object.freeze({
    refresh,
    pick:(g,o)=>pick(g,o,refs.slots?section.querySelector(`.cp-opt[data-cp-group="${CSS.escape(g)}"][data-cp-option="${CSS.escape(o||'')}"]`):null),
    open:g=>openPanel(g),close:()=>closePanel(),
    boxAdd:id=>boxAdd(id,section?.querySelector(`.cp-pick[data-cp-pick="${CSS.escape(id)}"]`)),
    boxRemove:i=>boxRemove(i),boxRandom:r=>boxRandom(r),boxClear:()=>boxClear(),
    add:()=>addToOrder(),
    setSize:n=>setSize(n),setStep:k=>setStep(k),setWrap:id=>setWrap(id),setNote:v=>setNote(v),
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const s=settings,l=lines(),r=refs.stage.getBoundingClientRect();
      const base={mounted:true,mode:s.mode,title:refs.title.textContent,
        stage:{left:r.left,top:r.top,w:r.width,h:r.height},
        total:{value:M().total(l),text:refs.sumValue.textContent},lines:l.map(x=>({...x})),
        add:{visible:!refs.add.hidden,disabled:refs.add.disabled,label:refs.add.textContent,reason:refs.add.dataset.reason||''},
        pending:refs.pending.hidden?'':refs.pending.textContent,status:refs.status.textContent,flights};
      if(isMenu()){
        return {...base,
          groups:s.groups.map(g=>({id:g.id,label:g.label,optional:g.optional,options:g.options.map(o=>o.id)})),
          picks:{...picks},
          slots:[...refs.slots.children].map(sl=>{const img=sl.querySelector('img.cp-slot-img'),b=sl.getBoundingClientRect();
            return {group:sl.dataset.cpSlot,option:img?.dataset.option||'',src:img?.getAttribute('src')||'',empty:sl.classList.contains('is-empty'),
              rect:{x:b.left+b.width/2,y:b.top+b.height/2,w:b.width}}}),
          rails:{left:[...refs.railL.querySelectorAll('[data-cp-group-box]')].map(n=>n.dataset.cpGroupBox),
            right:[...refs.railR.querySelectorAll('[data-cp-group-box]')].map(n=>n.dataset.cpGroupBox)},
          caption:[...refs.caption.querySelectorAll('.cp-cap')].map(c=>[c.querySelector('small')?.textContent||'',c.querySelector('b')?.textContent||'']),
          panel:{open:!!panelGroup,group:panelGroup,count:refs.pcount.textContent,name:refs.pname.textContent,price:refs.pprice.textContent,
            meta:refs.pmeta.hidden?'':refs.pmeta.textContent,dish:!refs.pdish.hidden,img:refs.pimg.getAttribute('src')||''}};
      }
      return {...base,
        box:{size:SIZE(),sizes:[...(s.box.sizes||[])],columns:COLS(),requireFull:s.box.requireFull,fill:[...fill],
          cells:[...refs.cells.children].map(c=>c.querySelector('img')?.dataset.item||''),
          count:refs.count.textContent,explicit:s.box.explicit,
          gift:{enabled:gift(),step:section.dataset.step||'',steps:stepsList(),wrap:wrapNow()?.id||'',note:noteText,card:refs.card?.textContent||'',wrapped:section.classList.contains('is-wrapped')}},
        picker:[...refs.picker.children].map(b=>({id:b.dataset.cpPick,n:b.querySelector('[data-cp-pick-n]').textContent,disabled:b.disabled})),
        summary:[...refs.lines.children].map(li=>li.textContent)};
    },
    mediaNamespace:()=>`project/composer/${brandSlug()}`
  });
  refresh();
})();
