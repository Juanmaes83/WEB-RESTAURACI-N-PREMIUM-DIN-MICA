/* CLASS 41 — RESERVAS CON ELECCIÓN DE MESA · MOTOR

   Encendido, los botones «Reservar» de la página (cabecera, visita, ficha, barra móvil)
   abren este diálogo en lugar del formulario o la URL externa. Apagado, no se descarga
   nada y «Reservar» sigue yendo donde el restaurante lo tenga configurado.

   El cliente elige fecha, hora y comensales; filtra por zona; elige mesa en el PLANO 2D
   o en la LISTA (los dos son listas de opciones accesibles con teclado); puede abrir la
   VISTA 3D de esa mesa (se carga a demanda: class41-reservations-3d.js) y la foto desde la
   mesa si el restaurante la tiene. Plano, lista, 3D y ficha leen la MISMA selección.

   «Reservar esta mesa» sólo aparece si el proveedor confirma la mesa exacta: retiene la
   mesa (cuenta atrás), pide nombre y email y confirma con esa retención. Si la mesa la
   gestiona el personal, «Solicitar esta mesa» deja la solicitud pendiente. Al cambiar
   fecha, hora o comensales se suelta la retención y se vuelve a validar la mesa.

   Proveedores en class41-reservations-provider.js (demo simulada o servidor del
   restaurante). La demo se anuncia en pantalla.

   Encima del plano: la foto del restaurante (si la hay) con el TIEMPO PREVISTO para el día
   y la hora elegidos (Open-Meteo, a demanda: class41-reservations-weather.js) y los pasos
   (cuándo, tu mesa, tus datos). Junto a las zonas, las PREFERENCIAS del cliente (ventana,
   barra, rincón tranquilo, aire libre): resaltan las mesas que las cumplen sin ocultar las
   demás. Si llueve a esa hora, la ficha de una mesa de terraza lo avisa.
*/
(() => {
  'use strict';
  const M=()=>window.RestaurantReservationsModel,P=()=>window.RestaurantReservationsProvider,cfg=()=>window.RestaurantStudioConfig,lib=()=>window.RestaurantMedia;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const KEY='modules.reservations';

  let settings=null,signature='',mounted=false,refs={},provider=null,passToken=0,chain=Promise.resolve();
  let view={open:false,date:'',time:'',party:2,zone:'all',pref:'any',mode:'plan',selected:'',focusPlan:'',focusList:''};
  let wx=null,wxSeq=0,coverUrl='',weatherPromise=null;
  let busy=new Set(),stats={},availSeq=0,loading=false;
  let phase='idle',hold=null,booking=null,message='',formError='',pickNote='',tick=0,pending=false,key='';
  let photos=new Map(),three={loaded:false,failed:false,api:null,promise:null},trigger=null;

  const brandName=()=>String(cfg()?.get?.('brand.name')||window.RestaurantDefaults?.brand?.name||'');
  const brandSlug=()=>M().slug(brandName())||'restaurant';
  const ns=()=>`${brandSlug()}.${settings?.provider.restaurantId||'demo'}`;
  const table=id=>settings?.tables.find(t=>t.id===id)||null;
  const zoneName=id=>settings?.plan.zones.find(z=>z.id===id)?.name||'';
  async function resolve(m){
    if(!m)return '';
    if(m.ref){try{const u=await lib()?.url?.(m.ref);if(u)return u}catch{}}
    return m.src||'';
  }
  const say=t=>{if(refs.live)refs.live.textContent=t};

  /* ------------------------------------------------------------------ montaje */
  function build(){
    const d=el('div','rv-dialog');d.id='reservations';d.hidden=true;
    d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','rv-title');
    d.innerHTML=`<div class="rv-backdrop" data-rv-close></div>
<div class="rv-sheet" tabindex="-1">
  <header class="rv-head"><div class="rv-head-text"><p class="rv-eyebrow"></p><h2 class="rv-title" id="rv-title"></h2><p class="rv-lead"></p>
      <div class="rv-meta"><p class="rv-notice"></p><ol class="rv-steps" aria-label="Pasos de la reserva"></ol></div></div>
    <figure class="rv-cover" hidden><img alt="" decoding="async"><figcaption class="rv-cover-note"></figcaption>
      <div class="rv-weather" hidden aria-live="polite"></div></figure>
    <button type="button" class="rv-close" data-rv-close aria-label="Cerrar reservas">×</button></header>
  <div class="rv-controls">
    <label class="rv-field"><span class="rv-k" data-rv-l="date"></span><select class="rv-date"></select></label>
    <div class="rv-field"><span class="rv-k" id="rv-time-k" data-rv-l="time"></span><div class="rv-times" role="radiogroup" aria-labelledby="rv-time-k"></div></div>
    <div class="rv-field"><span class="rv-k" id="rv-party-k" data-rv-l="party"></span>
      <div class="rv-party" role="group" aria-labelledby="rv-party-k"><button type="button" class="rv-step" data-rv-party="-1" aria-label="Un comensal menos">−</button><output class="rv-party-n" aria-live="polite"></output><button type="button" class="rv-step" data-rv-party="1" aria-label="Un comensal más">+</button></div></div>
  </div>
  <div class="rv-filters"><div class="rv-zones" role="group" aria-label="Zona"></div><div class="rv-prefs" role="group" aria-label="Preferencia"></div></div>
  <div class="rv-body">
    <div class="rv-stage">
      <div class="rv-views"><button type="button" class="rv-view" data-rv-view="plan"></button><button type="button" class="rv-view" data-rv-view="3d"></button></div>
      <div class="rv-plan" role="listbox" aria-label="Plano de mesas"><svg class="rv-floor" aria-hidden="true" focusable="false"></svg></div>
      <div class="rv-3d" hidden></div>
      <ul class="rv-legend" aria-hidden="true"></ul>
    </div>
    <aside class="rv-side">
      <h3 class="rv-k rv-list-k" id="rv-list-k" data-rv-l="list"></h3>
      <div class="rv-list" role="listbox" aria-labelledby="rv-list-k"></div>
      <p class="rv-pick" hidden></p>
      <article class="rv-card" hidden aria-live="polite">
        <p class="rv-card-zone"></p><h3 class="rv-card-name"></h3><p class="rv-card-meta"></p><p class="rv-card-note"></p><p class="rv-card-tags"></p><p class="rv-card-wx" hidden></p>
        <p class="rv-badge"></p>
        <figure class="rv-photo" hidden><img alt="" decoding="async"><figcaption></figcaption></figure>
        <p class="rv-msg" role="status"></p>
        <div class="rv-actions"></div>
        <form class="rv-form" hidden novalidate>
          <label class="rv-field"><span data-rv-l="name"></span><input name="name" autocomplete="name" required></label>
          <label class="rv-field"><span data-rv-l="email"></span><input name="email" type="email" autocomplete="email" required></label>
          <label class="rv-field"><span data-rv-l="phone"></span><input name="phone" type="tel" autocomplete="tel"></label>
          <label class="rv-field rv-wide"><span data-rv-l="notes"></span><textarea name="notes" rows="2"></textarea></label>
          <p class="rv-form-err" role="alert"></p>
          <button type="submit" class="rv-btn rv-primary rv-submit"></button>
        </form>
      </article>
    </aside>
  </div>
  <p class="rv-live" aria-live="polite"></p>
</div>`;
    document.body.append(d);
    refs={dialog:d,sheet:$('.rv-sheet',d),eyebrow:$('.rv-eyebrow',d),title:$('.rv-title',d),lead:$('.rv-lead',d),notice:$('.rv-notice',d),
      date:$('.rv-date',d),times:$('.rv-times',d),partyN:$('.rv-party-n',d),zones:$('.rv-zones',d),views:$('.rv-views',d),
      plan:$('.rv-plan',d),floor:$('.rv-floor',d),three:$('.rv-3d',d),legend:$('.rv-legend',d),list:$('.rv-list',d),
      card:$('.rv-card',d),cZone:$('.rv-card-zone',d),cName:$('.rv-card-name',d),cMeta:$('.rv-card-meta',d),cNote:$('.rv-card-note',d),
      badge:$('.rv-badge',d),photo:$('.rv-photo',d),msg:$('.rv-msg',d),actions:$('.rv-actions',d),form:$('.rv-form',d),
      formErr:$('.rv-form-err',d),submit:$('.rv-submit',d),live:$('.rv-live',d),pick:$('.rv-pick',d),
      cover:$('.rv-cover',d),coverNote:$('.rv-cover-note',d),weather:$('.rv-weather',d),steps:$('.rv-steps',d),prefs:$('.rv-prefs',d),
      cTags:$('.rv-card-tags',d),cWx:$('.rv-card-wx',d)};
    d.addEventListener('click',onClick);
    d.addEventListener('keydown',onKey);
    refs.date.addEventListener('change',()=>change({date:refs.date.value}));
    refs.form.addEventListener('submit',onSubmit);
    document.addEventListener('click',onCta,true);
    mounted=true;root.dataset.reservations='ready';
  }
  function unmount(){
    clearInterval(tick);tick=0;
    document.removeEventListener('click',onCta,true);
    if(view.open)close(true);
    three.api?.destroy?.();three={loaded:!!window.RestaurantReservations3D,failed:false,api:null,promise:null};
    refs.dialog?.remove();refs={};mounted=false;signature='';
    root.dataset.reservations='off';root.classList.remove('rv-lock');
  }

  /* ------------------------------------------------------------------ «Reservar» */
  function onCta(e){
    const b=e.target.closest?.('.reserve-open');
    if(!b||!mounted||refs.dialog?.contains(b))return;
    e.preventDefault();e.stopImmediatePropagation();
    open({from:b});
  }
  function open({table:id='',from=null}={}){
    if(!mounted)return false;
    trigger=from||document.activeElement;
    if(!view.open){
      view.open=true;refs.dialog.hidden=false;root.classList.add('rv-lock');
      requestAnimationFrame(()=>refs.dialog.classList.add('is-open'));
    }
    if(id&&table(id)){view.zone='all';paintZones()}
    refreshAvailability().then(()=>{if(id)select(id,{say:true})});
    paintWeather();fitPlan();
    setTimeout(()=>(id?$(`.rv-ltable[data-rv-table="${CSS.escape(id)}"]`,refs.list):refs.date)?.focus({preventScroll:true}),30);
    return true;
  }
  function close(silent=false){
    if(!view.open)return;
    view.open=false;refs.dialog.classList.remove('is-open');refs.dialog.hidden=true;root.classList.remove('rv-lock');
    if(!silent&&trigger?.isConnected)trigger.focus({preventScroll:true});
  }

  /* ------------------------------------------------------------------ pintar */
  function paintTexts(){
    const s=settings,L=s.labels;
    refs.eyebrow.textContent=s.eyebrow;refs.title.textContent=s.title;refs.lead.textContent=s.lead;refs.lead.hidden=!s.lead;
    refs.notice.textContent=provider.simulated?L.demo:L.server;refs.notice.classList.toggle('is-demo',!!provider.simulated);
    $$('[data-rv-l]',refs.dialog).forEach(n=>{n.textContent=L[n.dataset.rvL]||''});
    $('[data-rv-view="plan"]',refs.views).textContent=L.plan;$('[data-rv-view="3d"]',refs.views).textContent=L.view3d;
    $('[data-rv-view="3d"]',refs.views).hidden=!s.view3d;
    refs.legend.replaceChildren(...['free','busy','capacity','closed'].map(k=>{const li=el('li',`rv-lg is-${k}`);li.append(el('i'),el('span','',L[k]));return li}));
    refs.steps.replaceChildren(...L.steps.split('|').slice(0,3).map((t,i)=>{const li=el('li','rv-stepn');li.append(el('b','',String(i+1)),el('span','',t.trim()));return li}));
    paintCover();
  }
  /* la foto del restaurante arriba (con su aviso si es de demostración) */
  async function paintCover(){
    const s=settings,url=await resolve(s.cover);
    if(s!==settings)return;
    coverUrl=url||'';
    const im=$('img',refs.cover);if(coverUrl&&im.getAttribute('src')!==coverUrl)im.src=coverUrl;
    refs.coverNote.textContent=coverUrl?[s.weather.place,s.coverDemo?s.labels.coverDemo:''].filter(Boolean).join(' · '):'';
    syncCover();
  }
  const syncCover=()=>{refs.cover.hidden=!coverUrl&&refs.weather.hidden;refs.cover.classList.toggle('is-bare',!coverUrl);fitPlan()};
  /* escritorio: el plano entero cabe bajo los controles sin desplazar el diálogo (con un mínimo
     tocable: en pantallas muy bajas, el diálogo se desplaza). En móvil manda el plano deslizable. */
  function fitPlan(){
    if(!refs.plan||!view.open)return;
    const sh=refs.sheet;
    if(innerWidth<=820){sh.style.removeProperty('--rv-plan-max');return}
    requestAnimationFrame(()=>{
      const W=settings.plan.width,H=settings.plan.height,top=refs.plan.getBoundingClientRect().top-sh.getBoundingClientRect().top+sh.scrollTop;
      const room=sh.clientHeight-top-(refs.legend.offsetHeight||0)-34;
      sh.style.setProperty('--rv-plan-max',`${Math.round(Math.max(300,room)*W/H)}px`);
    });
  }
  addEventListener('resize',()=>{clearTimeout(fitPlan.t);fitPlan.t=setTimeout(fitPlan,120)});
  /* pasos: 1 cuándo · 2 tu mesa · 3 tus datos (hecho: todos marcados) */
  function paintSteps(){
    const n=phase==='confirmed'||phase==='requested'?4:phase==='holding'||phase==='requesting'?3:view.selected?2:1;
    $$('li',refs.steps).forEach((li,i)=>{li.classList.toggle('is-on',i+1===n);li.classList.toggle('is-done',i+1<n);
      if(i+1===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
    refs.steps.dataset.rvStep=String(n);
  }
  function paintDates(){
    const list=M().dates(settings);
    /* por defecto, el primer día abierto que aún tenga horas: a última hora «hoy» ya no tiene ninguna y
       dejaba al visitante (y a la retención) sin hora. Si el visitante eligió un día, se respeta. */
    if(!list.includes(view.date))view.date=list.find(d=>M().times(settings,d).length)||list[0]||'';
    refs.date.replaceChildren(...list.map(d=>{const o=el('option','',M().dateLabel(d));o.value=d;return o}));
    refs.date.value=view.date;
  }
  function paintTimes(){
    const list=M().times(settings,view.date);
    if(!list.includes(view.time))view.time=list[0]||'';
    refs.times.replaceChildren(...list.map(t=>{const b=el('button','rv-time',t);b.type='button';b.setAttribute('role','radio');b.dataset.rvTime=t;
      const on=t===view.time;b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1;return b}));
    if(!list.length)refs.times.append(el('p','rv-none','No quedan horas hoy: elige otro día.'));
  }
  function paintParty(){
    refs.partyN.textContent=`${view.party}`;
    $('[data-rv-party="-1"]',refs.dialog).disabled=view.party<=settings.party.min;
    $('[data-rv-party="1"]',refs.dialog).disabled=view.party>=settings.party.max;
  }
  function paintZones(){
    const zs=settings.plan.zones;
    const opts=[{id:'all',name:settings.labels.all},...zs];
    refs.zones.replaceChildren(...opts.map(z=>{const b=el('button','rv-zone',z.name);b.type='button';b.dataset.rvZone=z.id;b.setAttribute('aria-pressed',view.zone===z.id?'true':'false');return b}));
    refs.zones.hidden=zs.length<2;
  }
  /* preferencias: sólo las que cumple alguna mesa; «Me da igual» las apaga */
  function paintPrefs(){
    const L=settings.labels,offered=M().prefsOffered(settings);
    if(view.pref!=='any'&&!offered.includes(view.pref))view.pref='any';
    refs.prefs.replaceChildren(el('span','rv-prefs-k',L.prefs),...['any',...offered].map(p=>{
      const b=el('button','rv-pref',p==='any'?L.anyPref:L[p]);b.type='button';b.dataset.rvPref=p;
      b.setAttribute('aria-pressed',view.pref===p?'true':'false');return b}));
    refs.prefs.hidden=!offered.length;
  }
  function setPref(p){
    view.pref=p==='any'||M().prefsOffered(settings).includes(p)?p:'any';
    paintPrefs();paintList();paintStates();
    if(view.pref==='any'){say(settings.labels.anyPref);return}
    const n=M().visible(settings,view.zone).filter(t=>stats[t.id]==='free'&&M().matches(settings,t,view.pref)).length;
    say(n?`${n} ${n===1?'mesa libre':'mesas libres'}: ${settings.labels[view.pref].toLowerCase()}`:settings.labels.noPref);
  }
  const prefText=t=>M().prefsOf(settings,t).map(p=>settings.labels[p]);

  /* el plano: zonas y elementos en SVG, mesas como opciones HTML encima (en %) */
  function paintPlan(){
    const s=settings,W=s.plan.width,H=s.plan.height,NS='http://www.w3.org/2000/svg';
    refs.plan.style.setProperty('--rv-ar',`${W}/${H}`);refs.plan.style.setProperty('--rv-arn',String(W/H));refs.dialog.style.setProperty('--rv-arn',String(W/H));
    const svg=refs.floor;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.replaceChildren();
    const mk=(tag,a)=>{const n=document.createElementNS(NS,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,v));return n};
    s.plan.zones.forEach(z=>{
      const g=mk('g',{class:`rv-z is-${z.kind}${z.bookable?'':' is-off'}`,'data-rv-zone-shape':z.id});
      g.classList.add(`is-${z.shape}`);
      g.append(z.shape==='round'?mk('ellipse',{cx:z.x+z.w/2,cy:z.y+z.h/2,rx:z.w/2,ry:z.h/2}):mk('rect',{x:z.x,y:z.y,width:z.w,height:z.h,rx:1.2}));
      const t=mk('text',z.shape==='round'?{x:z.x+z.w/2,y:z.y+3.6,'text-anchor':'middle'}:{x:z.x+1.6,y:z.y+3.2});t.textContent=z.name.toUpperCase();g.append(t);svg.append(g);
    });
    s.plan.features.forEach(f=>{
      const g=mk('g',{class:`rv-f is-${f.type}`});
      if(f.w&&f.h)g.append(mk('rect',{x:f.x,y:f.y,width:f.w,height:f.h,rx:.6}));
      if(f.label){const t=mk('text',{x:f.x+(f.w||0)/2,y:f.y+(f.h||0)/2+1,'text-anchor':'middle'});t.textContent=f.label;g.append(t)}
      svg.append(g);
    });
    $$('.rv-ptable',refs.plan).forEach(n=>n.remove());
    s.tables.forEach(t=>{
      const b=el('button',`rv-ptable is-${t.shape}`);b.type='button';b.setAttribute('role','option');b.dataset.rvTable=t.id;b.tabIndex=-1;
      Object.assign(b.style,{left:`${t.x/W*100}%`,top:`${t.y/H*100}%`,width:`${t.w/W*100}%`,height:`${t.h/H*100}%`});
      if(t.rot)b.style.setProperty('--rv-rot',`${t.rot}deg`);
      const kind=s.plan.zones.find(z=>z.id===t.zone)?.kind||'';
      M().chairs(t,kind).forEach(p=>{const c=el('i','rv-chair');c.style.left=`${p.x}%`;c.style.top=`${p.y}%`;b.append(c)});
      const top=el('span','rv-top');top.append(el('span','rv-tname',M().short(t)));b.append(top);
      refs.plan.append(b);
    });
  }
  function paintList(){
    const s=settings;
    const vis=M().visible(s,view.zone),on=t=>M().matches(s,t,view.pref)?0:1;
    refs.list.replaceChildren(...(view.pref==='any'?vis:vis.slice().sort((a,b)=>on(a)-on(b))).map(t=>{
      const b=el('button','rv-ltable');b.type='button';b.setAttribute('role','option');b.dataset.rvTable=t.id;b.tabIndex=-1;
      b.append(el('span','rv-lname',t.name),el('span','rv-lmeta',[zoneName(t.zone),M().seatsText(t)].filter(Boolean).join(' · ')),el('span','rv-lstate'));
      const tg=prefText(t);if(tg.length)b.append(el('span','rv-ltags',tg.join(' · ')));
      return b;
    }));
    if(!refs.list.children.length)refs.list.append(el('p','rv-none',s.labels.none));
  }
  /* estados en plano, lista y 3D a la vez; selección y foco itinerante */
  function paintStates(){
    const s=settings,vis=new Set(M().visible(s,view.zone).map(t=>t.id));
    stats=M().statuses(s,view.party,busy);
    const sel=view.selected;
    const mark=(b,id)=>{
      const st=stats[id],on=id===sel;
      b.className=b.className.replace(/\bis-(free|busy|capacity|closed|sel|held|done|dim|pref|nopref)\b/g,'').replace(/\s+/g,' ').trim();
      if(view.pref!=='any')b.classList.add(M().matches(s,table(id),view.pref)?'is-pref':'is-nopref');
      b.classList.add(`is-${st}`);if(on)b.classList.add('is-sel');
      if(on&&phase==='holding')b.classList.add('is-held');
      if(on&&(phase==='confirmed'||phase==='requested'))b.classList.add('is-done');
      if(!vis.has(id))b.classList.add('is-dim');
      b.setAttribute('aria-selected',on?'true':'false');
      b.setAttribute('aria-disabled',st==='free'||on?'false':'true');
      const t=table(id);b.setAttribute('aria-label',M().describe(s,t,view.party,st)+(on?` · ${s.labels.selected}`:''));
    };
    $$('.rv-ptable',refs.plan).forEach(b=>mark(b,b.dataset.rvTable));
    $$('.rv-ltable',refs.list).forEach(b=>{mark(b,b.dataset.rvTable);
      const st=stats[b.dataset.rvTable];$('.rv-lstate',b).textContent=st==='free'?s.labels.free:M().reason(s,table(b.dataset.rvTable),view.party,st)});
    /* foco itinerante: la seleccionada o la primera libre (visible) */
    const first=list=>list.find(b=>b.dataset.rvTable===sel)||list.find(b=>stats[b.dataset.rvTable]==='free'&&!b.classList.contains('is-dim'))||list[0];
    const pl=$$('.rv-ptable',refs.plan),ll=$$('.rv-ltable',refs.list);
    const pf=pl.find(b=>b.dataset.rvTable===view.focusPlan)||first(pl),lf=ll.find(b=>b.dataset.rvTable===view.focusList)||first(ll);
    pl.forEach(b=>b.tabIndex=b===pf?0:-1);ll.forEach(b=>b.tabIndex=b===lf?0:-1);
    refs.plan.classList.toggle('is-loading',loading);refs.list.classList.toggle('is-loading',loading);
    three.api?.update?.({statuses:stats,selected:sel,zone:view.zone,phase});
    paintCard();
  }
  async function paintCard(){
    const s=settings,L=s.labels,t=table(view.selected);
    refs.card.hidden=!t;paintSteps();
    /* sin mesa elegida, la columna lo dice (y, si se soltó al cambiar de zona, por qué) */
    refs.pick.hidden=!!t;
    const prefNone=view.pref!=='any'&&!M().visible(s,view.zone).some(x=>stats[x.id]==='free'&&M().matches(s,x,view.pref));
    if(!t){refs.pick.textContent=pickNote||(prefNone?L.noPref:view.zone==='all'?'Elige una mesa en el plano o en la lista.':`Elige una mesa de ${zoneName(view.zone)} en el plano o en la lista.`);
      refs.actions.replaceChildren();refs.form.hidden=true;return}
    const st=stats[t.id];
    refs.card.dataset.rvTable=t.id;
    refs.cZone.textContent=zoneName(t.zone);refs.cName.textContent=t.name;refs.cMeta.textContent=M().seatsText(t)+(t.mode==='request'||!M().canBook(s,t)?' · la asigna el personal':'');
    refs.cNote.textContent=t.note;refs.cNote.hidden=!t.note;
    const tg=prefText(t);refs.cTags.replaceChildren(...tg.map(x=>el('span','rv-tag',x)));refs.cTags.hidden=!tg.length;
    const kind=s.plan.zones.find(z=>z.id===t.zone)?.kind;
    const wet=wx?.kind==='forecast'&&kind==='terraza'&&((wx.rain??0)>=50||wx.code>=61);
    refs.cWx.textContent=wet?L.weatherRain:'';refs.cWx.hidden=!wet;
    const badge={selected:L.selected,holding:`${L.holding} · ${hold?M().countdown(hold.expiresAt-Date.now()):''}`,confirmed:L.confirmed,requested:L.requested,expired:L.expired,requesting:L.selected}[phase]||L.selected;
    refs.badge.textContent=badge;refs.badge.className=`rv-badge is-${phase}`;
    refs.msg.textContent=message;refs.msg.hidden=!message;
    /* foto desde la mesa */
    const url=photos.get(t.id)||'';
    refs.photo.hidden=!url;
    if(url){const im=$('img',refs.photo);if(im.getAttribute('src')!==url)im.src=url;im.alt=`${L.photo}: ${t.name}`;
      $('figcaption',refs.photo).textContent=[t.photoCaption||L.photo,t.photoDemo?'imagen de demostración':''].filter(Boolean).join(' · ');document.dispatchEvent(new Event('reservas:ficha'))}
    /* acciones según la fase */
    const A=[];const btn=(txt,act,cls='rv-btn')=>{const b=el('button',cls,txt);b.type='button';b.dataset.rvAct=act;b.disabled=pending;return b};
    const book=M().canBook(s,t);
    /* sin hora elegida (día sin horas) no se puede retener ni solicitar */
    if(phase==='selected'&&st==='free'){const b=book?btn(L.book,'hold','rv-btn rv-primary'):btn(L.request,'request','rv-btn rv-primary');if(!view.time)b.disabled=true;A.push(b)}
    if(phase==='selected'&&!book)A.push(el('p','rv-help',L.requestHelp));
    if(phase==='holding')A.push(btn(L.release,'release'));
    if(phase==='expired')A.push(btn(L.retry,'hold','rv-btn rv-primary'));
    if(phase==='confirmed'||phase==='requested'){
      A.unshift(el('p','rv-ref',`${phase==='confirmed'?'Reserva':'Solicitud'} ${booking.ref} · ${M().dateLabel(booking.date)} · ${booking.time} · ${booking.party} ${booking.party===1?'persona':'personas'}`));
      A.push(btn(L.cancel,'cancel'));
    }
    if(s.view3d&&view.mode!=='3d')A.push(btn(`${L.view3d} de esta mesa`,'show3d','rv-btn rv-ghost'));
    refs.actions.replaceChildren(...A);
    const showForm=phase==='holding'||phase==='requesting';
    refs.form.hidden=!showForm;
    refs.submit.textContent=phase==='requesting'?L.sendRequest:L.confirm;refs.submit.disabled=pending;
    refs.formErr.textContent=formError;
  }

  /* ------------------------------------------------------------------ disponibilidad */
  async function refreshAvailability(){
    if(!mounted||!view.date||!view.time){busy=new Set();paintStates();return}
    const seq=++availSeq;loading=true;paintStates();
    try{
      const r=await provider.availability({date:view.date,time:view.time,party:view.party});
      if(seq!==availSeq)return;
      busy=new Set(r.busy||[]);
      if(hold)busy.delete(hold.table);   // mi propia retención no me ocupa la mesa
    }catch(e){if(seq!==availSeq)return;message=e.message||'Sin conexión con el servidor de reservas';busy=new Set(settings.tables.map(t=>t.id))}
    loading=false;
    /* la mesa elegida ¿sigue valiendo? (sólo si aún no hay reserva) */
    if(view.selected&&(phase==='selected'||phase==='expired'||phase==='requesting')){
      const v=M().revalidate(settings,view.selected,view.party,busy);
      if(!v.keep){const n=table(view.selected)?.name;view.selected='';phase='idle';message='';say(`${n}: ${v.why}`);refs.live.dataset.rvWhy=v.status||''}
    }
    /* al soltar una retención o cancelar con otra zona filtrada, la mesa queda fuera: se suelta */
    const cur=table(view.selected);
    if(cur&&!inZone(cur)&&(phase==='selected'||phase==='expired')){view.selected='';phase='idle';pickNote=`${cur.name} no está en ${zoneName(view.zone)}: elige una mesa de esta zona.`}
    paintStates();
  }
  async function change(next){
    if(phase==='confirmed'||phase==='requested'){phase='idle';view.selected='';booking=null}
    if(phase==='holding')await releaseHold(true);
    if(phase==='requesting')phase='selected';
    Object.assign(view,next);
    if('date' in next){paintTimes()}
    if('time' in next)$$('.rv-time',refs.times).forEach(b=>{const on=b.dataset.rvTime===view.time;b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1});
    if('party' in next)paintParty();
    message='';formError='';
    if('date' in next||'time' in next)paintWeather();
    await refreshAvailability();
  }

  /* ------------------------------------------------------------------ zona */
  /* El filtro de zona manda sobre lo que se ve: plano, lista, 3D y ficha cuentan lo mismo.
     Una mesa solo elegida (sin retener) que queda fuera de la zona nueva se suelta, para que
     la ficha no enseñe una mesa que ya no está en la lista. Retenida o reservada se mantiene:
     es un compromiso del cliente y se suelta con su botón. */
  const inZone=(t,zone=view.zone)=>!!t&&(zone==='all'||t.zone===zone);
  function setZone(id,{speak=false}={}){
    const zone=id==='all'||settings.plan.zones.some(z=>z.id===id)?id:'all';
    view.zone=zone;
    const t=table(view.selected);
    let note='';
    if(t&&!inZone(t)&&(phase==='selected'||phase==='expired'||phase==='requesting'||phase==='idle')){
      view.selected='';phase='idle';message='';formError='';
      note=`${t.name} no está en ${zoneName(zone)}: elige una mesa de esta zona.`;
    }
    pickNote=note;
    view.focusPlan=view.focusList=inZone(table(view.selected))?view.selected:'';
    paintZones();paintList();paintStates();
    if(speak){const n=M().visible(settings,zone).length;say(note||`${zone==='all'?settings.labels.all:zoneName(zone)}: ${n} ${n===1?'mesa':'mesas'}.`)}
    return true;
  }

  /* ------------------------------------------------------------------ selección */
  function select(id,{say:speak=false,focus=null}={}){
    const t=table(id);if(!t||!mounted)return false;
    if(phase==='holding'||phase==='confirmed'||phase==='requested'){
      if(id!==view.selected){message=phase==='holding'?'Suelta la mesa retenida antes de elegir otra.':'Ya tienes una reserva: cancélala para elegir otra mesa.';paintCard();say(message)}
      return id===view.selected;
    }
    const st=stats[id]||M().statusOf(settings,t,view.party,busy);
    if(st!=='free'){message='';say(`${t.name}: ${M().reason(settings,t,view.party,st)}`);return false}
    view.selected=id;view.focusPlan=view.focusList=id;phase='selected';message='';formError='';pickNote='';
    if(!inZone(t)){view.zone=t.zone;paintZones();paintList()}   // elegida en el plano o el 3D fuera del filtro
    paintStates();
    if(speak)say(`${settings.labels.selected}: ${M().describe(settings,t,view.party,st)}`);
    if(!focus||focus!=='.rv-ptable')centerStage();
    if(focus)$(`${focus}[data-rv-table="${CSS.escape(id)}"]`,refs.dialog)?.focus({preventScroll:true});
    return true;
  }

  /* en móvil el escenario se desliza en horizontal: centrarlo en la mesa elegida (o en la escena 3D) */
  function centerStage(){
    const st=refs.plan?.parentElement;if(!st||st.scrollWidth<=st.clientWidth+1)return;
    let x=(st.scrollWidth-st.clientWidth)/2;
    if(view.mode==='plan'){const b=view.selected&&$(`.rv-ptable[data-rv-table="${CSS.escape(view.selected)}"]`,refs.plan);if(!b)return;x=b.offsetLeft+b.offsetWidth/2-st.clientWidth/2}
    st.scrollTo({left:Math.max(0,x),behavior:reduced.matches?'auto':'smooth'});
  }
  /* ------------------------------------------------------------------ retención y reserva */
  const qOf=()=>({table:view.selected,date:view.date,time:view.time,party:view.party});
  async function placeHold(){
    const t=table(view.selected);if(!t||pending||!view.time)return;
    pending=true;message='';paintCard();
    try{
      const r=await provider.hold({...qOf(),current:hold?.id||null});
      hold={id:r.holdId,expiresAt:r.expiresAt,table:t.id};key=`k-${r.holdId}`;phase='holding';
      clearInterval(tick);tick=setInterval(onTick,1000);
      say(`${settings.labels.holding}: ${t.name}. ${M().countdown(hold.expiresAt-Date.now())}`);
      setTimeout(()=>refs.form.querySelector('input[name="name"]')?.focus({preventScroll:true}),40);
    }catch(e){
      if(e.code==='TABLE_HELD'){message='';phase='idle';const n=t.name;view.selected='';say(`${n}: ${settings.labels.taken}`);flash(settings.labels.taken);await refreshAvailability()}
      else{message=e.message||'Error';say(message)}
    }finally{pending=false;paintStates()}
  }
  function flash(t){message=t;refs.dialog.dataset.rvFlash=t}
  async function releaseHold(quiet=false){
    clearInterval(tick);tick=0;
    const h=hold;hold=null;phase=view.selected?'selected':'idle';
    if(h)await provider.release(h.id);
    if(!quiet){say(settings.labels.selected);await refreshAvailability()}
  }
  function onTick(){
    if(!hold){clearInterval(tick);return}
    if(Date.now()>=hold.expiresAt){clearInterval(tick);tick=0;hold=null;phase='expired';message='';say(settings.labels.expired);paintStates();return}
    if(view.open)refs.badge.textContent=`${settings.labels.holding} · ${M().countdown(hold.expiresAt-Date.now())}`;
  }
  /* aviso dentro de la propia página (La Vela de tu Reserva lo escucha). No sale del navegador */
  const tell=(b,status,name='')=>document.dispatchEvent(new CustomEvent('restaurant:reservation',{detail:{ref:b.ref,date:b.date,time:b.time,party:b.party,status,name,simulated:!!provider?.simulated}}));
  async function onSubmit(e){
    e.preventDefault();if(pending)return;
    const f=refs.form,g={name:f.name.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),notes:f.notes.value.trim()};
    const bad=[];if(!g.name)bad.push('name');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email))bad.push('email');
    ['name','email'].forEach(k=>f[k].setAttribute('aria-invalid',bad.includes(k)?'true':'false'));
    if(bad.length){formError=bad.includes('name')?'Escribe tu nombre.':'Escribe un email válido.';paintCard();f[bad[0]].focus();return}
    formError='';pending=true;paintCard();
    try{
      if(phase==='requesting'){
        key=key||`k-${Date.now().toString(36)}`;
        const r=await provider.request({...qOf(),guest:g,key});
        booking={...r,...qOf()};phase='requested';say(`${settings.labels.requested}. ${r.ref}`);tell(booking,'requested',g.name);
      }else{
        if(!hold){phase='expired';return}
        const r=await provider.book({...qOf(),holdId:hold.id,guest:g,key});
        clearInterval(tick);tick=0;hold=null;booking={...r,...qOf()};phase='confirmed';say(`${settings.labels.confirmed}. ${r.ref}`);tell(booking,'confirmed',g.name);
      }
      f.reset();
    }catch(err){
      if(err.code==='HOLD_EXPIRED'){clearInterval(tick);tick=0;hold=null;phase='expired';say(settings.labels.expired)}
      else if(err.code==='TABLE_HELD'){clearInterval(tick);hold=null;phase='idle';const n=table(view.selected)?.name;view.selected='';say(`${n}: ${settings.labels.taken}`);flash(settings.labels.taken);await refreshAvailability()}
      else{formError=err.message||'No se pudo completar'}
    }finally{pending=false;paintStates()}
  }
  async function cancelBooking(){
    if(!booking||pending)return;
    pending=true;paintCard();
    try{await provider.cancel(booking.ref);say(`${booking.ref} cancelada.`);tell(booking,'cancelled');booking=null;phase='selected';key=''}
    catch(e){message=e.message}
    finally{pending=false;await refreshAvailability()}
  }

  /* ------------------------------------------------------------------ el tiempo, a demanda */
  function loadWeather(){
    if(window.RestaurantReservationsWeather)return Promise.resolve(true);
    return weatherPromise??=(async()=>{
      const src='class41-reservations-weather.js',rt=window.RestaurantProgressiveRuntime;
      if(rt?.script)await rt.script(src,'reservationsWeatherRuntime');
      else await new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.append(s)});
      if(!window.RestaurantReservationsWeather)throw new Error('tiempo no disponible');
      return true;
    })().catch(e=>{weatherPromise=null;throw e});
  }
  /* sólo con el diálogo abierto y las coordenadas del restaurante; si falla, no se ve nada */
  async function paintWeather(){
    const W=settings?.weather,box=refs.weather;if(!box)return;
    const seq=++wxSeq;
    if(!W?.enabled||!view.open||!view.date){wx=null;box.hidden=true;box.dataset.rvWx='off';syncCover();return}
    box.hidden=false;box.dataset.rvWx='loading';box.classList.add('is-loading');syncCover();
    let r=null;
    try{await loadWeather();r=await window.RestaurantReservationsWeather.forecast({lat:W.lat,lon:W.lon,date:view.date,time:view.time||'20:00',endpoint:W.endpoint||undefined,provider:W.provider||'met-norway'})}
    catch(e){r=null}
    if(seq!==wxSeq||!refs.weather)return;
    wx=r;box.classList.remove('is-loading');box.replaceChildren();
    const L=settings.labels;
    if(!r){box.hidden=true;box.dataset.rvWx='none'}
    /* «llega N días antes»: N es el alcance de la fuente elegida (también en textos guardados con «16») */
    else if(r.kind==='far'){const H=window.RestaurantReservationsWeather.source?.(W.provider)?.horizon??16;
      box.append(el('span','rv-wx-far',String(L.weatherFar).replace('{dias}',H).replace(/\b16 días\b/,`${H} días`)));box.dataset.rvWx='far'}
    else{
      const ic=el('span','rv-wx-icon');ic.innerHTML=window.RestaurantReservationsWeather.icon(r.icon);
      const main=el('span','rv-wx-main');main.append(el('strong','rv-wx-temp',`${r.temp}°`),el('span','rv-wx-text',r.text));
      const sub=el('span','rv-wx-sub',[`${L.weather} · ${M().dateLabel(view.date)} · ${r.hour}`,r.rain!=null?`lluvia ${r.rain} %`:r.mm>0?`lluvia ${String(r.mm).replace('.',',')} mm`:''].filter(Boolean).join(' · '));
      /* la atribución la exige la licencia de cada fuente (CC BY 4.0): no se puede quitar */
      const SRC=window.RestaurantReservationsWeather.source?.(r.provider||W.provider)||{text:L.weatherSource,href:'https://open-meteo.com/'};
      const src=el('a','rv-wx-src',r.provider==='met-norway'?SRC.text:L.weatherSource);src.href=SRC.href;src.target='_blank';src.rel='noopener noreferrer';
      box.append(ic,main,sub,src);box.dataset.rvWx='forecast';
      box.setAttribute('aria-label',`${L.weather}: ${r.temp} grados, ${r.text}${r.rain!=null?`, lluvia ${r.rain} %`:''}`);
    }
    syncCover();paintCard();
  }

  /* ------------------------------------------------------------------ 3D a demanda */
  function load3d(){
    if(window.RestaurantReservations3D)return Promise.resolve(true);
    return three.promise??=(async()=>{
      const src='class41-reservations-3d.js';
      const rt=window.RestaurantProgressiveRuntime;
      if(rt?.script)await rt.script(src,'reservations3dRuntime');
      else await new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.append(s)});
      if(!window.RestaurantReservations3D)throw new Error('3D no disponible');
      return true;
    })().catch(e=>{three.promise=null;throw e});
  }
  async function setMode(mode){
    if(mode==='3d'&&!settings.view3d)return false;
    if(mode==='3d'){
      try{await load3d();three.loaded=true;three.failed=false}
      catch(e){three.failed=true;view.mode='plan';message='La vista 3D no se pudo cargar: el plano y la lista siguen funcionando.';paintModes();paintCard();say(message);return false}
      if(!three.api)three.api=window.RestaurantReservations3D.mount(refs.three,{settings,statuses:stats,selected:view.selected,zone:view.zone,phase,reduced:reduced.matches,
        onSelect:id=>select(id,{say:true}),labels:settings.labels});
      three.api.update({statuses:stats,selected:view.selected,zone:view.zone,phase});
    }
    view.mode=mode;paintModes();paintCard();centerStage();
    return true;
  }
  function paintModes(){
    refs.plan.hidden=view.mode!=='plan';refs.three.hidden=view.mode!=='3d';
    $$('.rv-view',refs.views).forEach(b=>b.setAttribute('aria-pressed',b.dataset.rvView===view.mode?'true':'false'));
  }

  /* ------------------------------------------------------------------ eventos */
  function onClick(e){
    const c=e.target.closest('[data-rv-close]');if(c){close();return}
    const tm=e.target.closest('.rv-time');if(tm){change({time:tm.dataset.rvTime});return}
    const pa=e.target.closest('[data-rv-party]');if(pa){change({party:M().clamp(view.party+Number(pa.dataset.rvParty),settings.party.min,settings.party.max)});return}
    const z=e.target.closest('.rv-zone');if(z){setZone(z.dataset.rvZone,{speak:true});return}
    const pr=e.target.closest('.rv-pref');if(pr){setPref(pr.dataset.rvPref);return}
    const v=e.target.closest('.rv-view');if(v){setMode(v.dataset.rvView);return}
    const t=e.target.closest('.rv-ptable,.rv-ltable');if(t){select(t.dataset.rvTable,{say:true});return}
    const a=e.target.closest('[data-rv-act]');
    if(a){const k=a.dataset.rvAct;
      if(k==='hold')placeHold();
      else if(k==='release')releaseHold();
      else if(k==='request'){phase='requesting';key='';paintStates();setTimeout(()=>refs.form.querySelector('input[name="name"]')?.focus({preventScroll:true}),40)}
      else if(k==='cancel')cancelBooking();
      else if(k==='show3d')setMode('3d');
    }
  }
  function onKey(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='Tab'){
      const f=$$('button:not([disabled]),select,input,textarea,[tabindex="0"]',refs.sheet).filter(n=>n.offsetParent!==null&&!n.closest('[hidden]'));
      if(!f.length)return;const a=f[0],b=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
      return;
    }
    const tm=e.target.closest?.('.rv-time');
    if(tm&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();const l=$$('.rv-time',refs.times),i=l.indexOf(tm),d=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1,n=l[(i+d+l.length)%l.length];
      n.focus();change({time:n.dataset.rvTime});return;
    }
    const opt=e.target.closest?.('.rv-ptable,.rv-ltable');
    if(!opt)return;
    const inPlan=opt.classList.contains('rv-ptable');
    if(e.key==='Enter'||e.key===' '){e.preventDefault();select(opt.dataset.rvTable,{say:true});return}
    let next=null;
    if(inPlan){
      const vis=M().visible(settings,view.zone);
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))next=M().neighbour(vis,opt.dataset.rvTable,e.key);
      else if(e.key==='Home')next=vis[0]?.id;else if(e.key==='End')next=vis.at(-1)?.id;
    }else{
      const l=$$('.rv-ltable',refs.list),i=l.indexOf(opt);
      if(e.key==='ArrowDown'||e.key==='ArrowRight')next=l[Math.min(l.length-1,i+1)]?.dataset.rvTable;
      else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=l[Math.max(0,i-1)]?.dataset.rvTable;
      else if(e.key==='Home')next=l[0]?.dataset.rvTable;else if(e.key==='End')next=l.at(-1)?.dataset.rvTable;
    }
    if(!next)return;
    e.preventDefault();
    const box=inPlan?refs.plan:refs.list,b=$(`[data-rv-table="${CSS.escape(next)}"]`,box);if(!b)return;
    $$(inPlan?'.rv-ptable':'.rv-ltable',box).forEach(x=>x.tabIndex=x===b?0:-1);
    if(inPlan)view.focusPlan=next;else view.focusList=next;
    b.focus();say(b.getAttribute('aria-label'));
  }

  /* ------------------------------------------------------------------ refresh */
  function refresh(){
    const token=++passToken;
    chain=chain.then(async()=>{
      if(token!==passToken)return;
      const next=M().normalize(cfg()?.get?.(KEY)??window.RestaurantDefaults?.modules?.reservations);
      if(!M().ready(next)){settings=next;if(mounted)unmount();return}
      const sig=JSON.stringify([next,brandSlug()]);
      if(mounted&&sig===signature)return;
      const resolved=new Map();
      await Promise.all(next.tables.map(async t=>{const u=await resolve(t.photo);if(u)resolved.set(t.id,u)}));
      if(token!==passToken)return;
      const fresh=!mounted,before=settings;
      settings=next;signature=sig;photos=resolved;
      if(fresh)build();
      provider=P().create(settings,ns());
      if(fresh||JSON.stringify(before?.party)!==JSON.stringify(next.party))view.party=next.party.start;
      if(!next.plan.zones.some(z=>z.id===view.zone))view.zone='all';
      if(phase==='holding'&&!table(view.selected)){await releaseHold(true)}
      if(view.selected&&!table(view.selected)){view.selected='';phase='idle'}
      three.api?.destroy?.();three.api=null;if(view.mode==='3d')view.mode='plan';
      paintTexts();paintDates();paintTimes();paintParty();paintZones();paintPrefs();paintPlan();paintList();paintModes();
      if(view.open)paintWeather();
      if(next.start&&!view.selected&&fresh)view.focusPlan=view.focusList=next.start;
      await refreshAvailability();
    }).catch(err=>{console.error('[reservations]',err);signature=''});
    return chain;
  }
  let debounce=0;const soon=()=>{clearTimeout(debounce);debounce=setTimeout(refresh,60)};
  document.addEventListener('restaurant:config-applied',soon);

  /* otra pieza de la web propone nombre, día, hora o personas. Solo entra lo que la reserva ofrece; devuelve qué ha entrado */
  async function prefill({name='',date='',time='',party=0}={}){
    if(!mounted||phase==='holding'||phase==='requesting')return {};
    const got={},next={};
    if(name&&!refs.form.name.value){refs.form.name.value=String(name).slice(0,60);got.name=true}
    if(date&&M().dates(settings).includes(date)){next.date=date;got.date=true}
    if(time&&M().times(settings,next.date||view.date).includes(time)&&(!date||got.date)){next.time=time;got.time=true}
    if(party>=settings.party.min&&party<=settings.party.max){next.party=party;got.party=true}
    if(next.date)refs.date.value=next.date;
    if(Object.keys(next).length)await change(next);
    return got;
  }
  /* anular por referencia, también tras recargar. true solo si el proveedor lo acepta */
  async function cancelRef(ref){
    if(!mounted||!ref)return false;
    if(booking?.ref===ref){await cancelBooking();return !booking}
    try{const r=await provider.cancel(ref);if(r?.ok===false)return false;await refreshAvailability();return true}catch{return false}
  }

  window.RestaurantReservations=Object.freeze({
    prefill,cancel:cancelRef,
    /* F63 · las mesas con foto, para «Vista desde la mesa» */
    vistas:()=>mounted?settings.tables.filter(t=>photos.get(t.id)).map(t=>({id:t.id,nombre:t.name,zonaId:t.zone,zona:zoneName(t.zone),plazas:M().seatsText(t),pie:t.photoCaption,nota:t.note,rasgos:prefText(t),demo:t.photoDemo,url:photos.get(t.id)})):[],
    refresh,open:o=>open(o||{}),close:()=>close(),
    select:id=>select(id,{say:true}),
    set:next=>mounted&&change(next),
    zone:id=>mounted&&setZone(id,{speak:true}),
    pref:p=>mounted&&setPref(p),
    mode:m=>mounted&&setMode(m),
    mediaNamespace:()=>`project/reservations/${brandSlug()}`,
    state(){
      if(!mounted)return {mounted:false,enabled:!!settings?.enabled};
      const sel=id=>$$(`[aria-selected="true"]`,id).map(b=>b.dataset.rvTable);
      return {mounted:true,open:view.open,provider:{kind:provider.kind,simulated:provider.simulated},notice:refs.notice.textContent,
        date:view.date,time:view.time,party:view.party,zone:view.zone,pref:view.pref,mode:view.mode,loading,
        prefs:M().prefsOffered(settings),matching:M().visible(settings,view.zone).filter(t=>M().matches(settings,t,view.pref)).map(t=>t.id),
        weather:wx?{...wx}:null,weatherState:refs.weather.dataset.rvWx||'off',cover:coverUrl,step:Number(refs.steps.dataset.rvStep||1),
        tags:view.selected?M().prefsOf(settings,table(view.selected)):[],terraceRain:!refs.cWx.hidden,
        selected:view.selected,phase,message,flash:refs.dialog.dataset.rvFlash||'',
        hold:hold?{id:hold.id,remaining:Math.max(0,hold.expiresAt-Date.now())}:null,booking:booking?{...booking}:null,
        statuses:{...stats},busy:[...busy],visible:M().visible(settings,view.zone).map(t=>t.id),
        planSelected:sel(refs.plan),listSelected:sel(refs.list),card:refs.card.hidden?'':refs.card.dataset.rvTable,pick:refs.pick.hidden?'':refs.pick.textContent,
        threeSelected:three.api?.selected?.()??null,three:{loaded:!!window.RestaurantReservations3D,failed:three.failed,mounted:!!three.api},
        photo:refs.photo.hidden?'':$('img',refs.photo).getAttribute('src'),form:!refs.form.hidden,
        actions:$$('[data-rv-act]',refs.actions).map(b=>b.dataset.rvAct),
        title:settings.title,tables:settings.tables.map(t=>({id:t.id,name:t.name,zone:t.zone,mode:t.mode,seats:{...t.seats}}))};
    }
  });
  refresh();
})();
