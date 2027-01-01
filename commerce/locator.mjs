/* FS09 · Localizador y capacidad en la tienda de ensayo (?tienda=ensayo).
   Configuración: `modules.storefront.locations` = [sede, …] (ver commerce/locations.mjs).
   Sin esa configuración no se monta nada y la tienda queda como en FS01–FS08.

   · Búsqueda por código postal, recogida y reparto separados; lista con abierto/cerrado,
     próxima hora (en la hora de la sede) y motivo cuando no se puede pedir.
   · Nunca promete reparto sin cobertura, tarifa y franja libre (lo decide el modelo).
   · «Usar mi ubicación» pide la posición SOLO al pulsarlo; si se deniega, la lista sigue
     y se explica. La posición no se guarda ni sale del navegador. No hay mapa aquí: el
     mapa con consentimiento y retirada sigue siendo el de Class 16 (Visita).
   · Cambiar de sede con platos en el pedido: si alguno no se puede pedir en la nueva o
     cambia de precio, se enseña antes y se pide confirmación (commerce/bag-scope.mjs).
   · La ocupación de franjas vendrá del servidor (05, 21, 39): aquí está vacía, en memoria. */
import {normalizeSites,search,byDistance,evaluate,REASONS} from './locations.mjs';
import {switchLoss} from './bag-scope.mjs';

const W=window,D=document;
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const get=k=>{try{return W.RestaurantStudioConfig?.get?.(k)}catch{return undefined}};
const slug=()=>String(get('brand.name')||'local').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'local';
const KEY=()=>`restaurant.fs09.${slug()}`;
const readSel=()=>{try{return JSON.parse(sessionStorage.getItem(KEY())||'null')}catch{return null}};
const writeSel=v=>{try{sessionStorage.setItem(KEY(),JSON.stringify(v))}catch{}};
const money=(minor,cur)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:cur||'EUR'}).format(minor/100);
const EXTRA={'none-available':'Ningún local puede atenderte ahora con esta modalidad.'};

let ctl=null;
export function start({now=()=>Date.now(),booked=()=>new Map(),geo=()=>W.navigator?.geolocation}={}){
  if(ctl)return ctl;
  const raw=get('modules.storefront.locations');
  const store=D.getElementById('fs-tienda');
  if(!Array.isArray(raw)||!raw.length||!store)return null;
  let sites=normalizeSites(raw);if(!sites.length)return null;
  const unavailable=new Map(raw.map(r=>[String(r?.id||'').toLowerCase(),new Set(r?.unavailable||[])]));

  /* ---------- estructura ---------- */
  const box=el('section','fs-loc');box.id='fs-locator';box.setAttribute('aria-labelledby','fs-loc-title');
  const h=el('h3','fs-loc-title','Elige tu local');h.id='fs-loc-title';
  const current=el('p','fs-loc-current');current.id='fs-loc-current';current.setAttribute('aria-live','polite');
  const form=el('form','fs-loc-form');form.noValidate=true;form.setAttribute('role','search');
  const lab=el('label','fs-loc-label','Código postal');lab.htmlFor='fs-loc-cp';
  const cp=el('input','fs-loc-cp');cp.id='fs-loc-cp';cp.inputMode='numeric';cp.autocomplete='postal-code';cp.maxLength=5;cp.pattern='[0-9]{5}';cp.setAttribute('aria-describedby','fs-loc-msg');
  const modes=el('fieldset','fs-loc-modes');const lg=el('legend','fs-loc-legend','Cómo lo quieres');modes.append(lg);
  [['pickup','Recoger en el local'],['delivery','Reparto a domicilio']].forEach(([v,txt],i)=>{
    const l=el('label','fs-loc-mode');const r=el('input');r.type='radio';r.name='fs-loc-mode';r.value=v;r.checked=i===0;l.append(r,D.createTextNode(' '+txt));modes.append(l)});
  const go=el('button','fs-loc-go','Buscar');go.type='submit';
  const geoBtn=el('button','fs-loc-geo','Usar mi ubicación');geoBtn.type='button';
  const field=el('div','fs-loc-field');field.append(lab,cp);
  form.append(field,modes,go,geoBtn);
  const msg=el('p','fs-loc-msg');msg.id='fs-loc-msg';msg.setAttribute('role','status');
  const list=el('ul','fs-loc-list');list.setAttribute('aria-label','Locales');
  const dlg=el('div','fs-loc-dialog');dlg.hidden=true;dlg.setAttribute('role','alertdialog');dlg.setAttribute('aria-labelledby','fs-loc-dlg-t');dlg.setAttribute('aria-describedby','fs-loc-dlg-d');
  box.append(h,current,form,msg,list,dlg);
  (store.querySelector('.fs-head')||store.firstChild)?.after(box);

  const mode=()=>form.querySelector('input[name="fs-loc-mode"]:checked')?.value||'pickup';
  let last=null;
  const selected=()=>sites.find(s=>s.id===readSel()?.id)||null;
  function paintCurrent(){
    const s=selected(),sel=readSel();
    current.textContent=s?`Pedido para: ${s.name} · ${sel.mode==='delivery'?'reparto':'recogida'}`:'Aún no has elegido local.';
    D.documentElement.dataset.storeLocation=s?s.id:'';
  }

  function itemFor(r){
    const li=el('li','fs-loc-item');li.dataset.locId=r.id;li.dataset.available=String(r.available);
    const n=el('h4','fs-loc-name',r.name);
    const st=el('p','fs-loc-state',r.open?'Abierto ahora':'Cerrado ahora');st.dataset.open=String(r.open);
    const next=el('p','fs-loc-next');
    if(r.available){
      const s=sites.find(x=>x.id===r.id);
      next.textContent=`${r.mode==='delivery'?'Primera entrega':'Primera recogida'}: ${r.today?'hoy':'el '+r.nextSlot.localDate.split('-').reverse().slice(0,2).join('/')} a las ${r.nextSlot.localTime} (hora del local)`;
      if(r.mode==='delivery')next.textContent+=` · reparto ${money(r.feeMinor,r.currency)}`;
      if(s.timezone!=='Europe/Madrid')next.textContent+=` · ${s.timezone}`;
    }else{next.textContent=REASONS[r.reason]||'No disponible.';
      if(r.reopen)next.textContent+=` Vuelve a abrir el ${r.reopen.localDate.split('-').reverse().slice(0,2).join('/')} a las ${r.reopen.localTime}.`}
    if(r.vuelve)next.textContent+=` Prueba otra vez a las ${r.vuelve}.`;
    next.dataset.reason=r.reason||'';
    const pick=el('button','fs-loc-pick',`Elegir ${r.name}`);pick.type='button';pick.dataset.locPick=r.id;pick.disabled=!r.available;
    if(readSel()?.id===r.id&&readSel()?.mode===r.mode){pick.textContent='Elegido';pick.setAttribute('aria-pressed','true')}
    li.append(n,st,next,pick);return li;
  }
  function paint(res){
    last=res;list.replaceChildren();
    if(!res.ok){msg.textContent=REASONS[res.reason]||'';cp.setAttribute('aria-invalid',String(res.reason==='invalid-postcode'));return}
    cp.removeAttribute('aria-invalid');
    const n=res.results.filter(r=>r.available).length;
    msg.textContent=res.reason?EXTRA[res.reason]:`${n} ${n===1?'local disponible':'locales disponibles'} de ${res.results.length}.`;
    res.results.forEach(r=>list.append(itemFor(r)));
  }
  let requestId=0,locating=false,siteVersion=JSON.stringify(raw);
  function run(){requestId++;locating=false;paint(search(sites,{postcode:cp.value,mode:mode(),now:now(),booked:booked()}))}

  /* ---------- ubicación: solo por acción del visitante ---------- */
  function paintNearby(order){
    const results=order.map(({site,km})=>({...evaluate(site,{postcode:[...site.postcodes][0]||'',mode:'pickup',now:now(),booked:booked()}),km}));
    paint({nearby:true,ok:true,reason:results.some(r=>r.available)?null:'none-available',results});
    [...list.children].forEach((li,i)=>{const km=order[i].km;if(Number.isFinite(km)){const d=el('p','fs-loc-km',`A ${km<1?Math.round(km*1000)+' m':km.toFixed(1).replace('.',',')+' km'}`);li.querySelector('.fs-loc-state').after(d)}});
    msg.textContent+=' Ordenados por cercanía (para recoger). Tu ubicación no se guarda.';
  }
  function locate(){
    const id=++requestId;
    locating=false;
    const g=geo();
    if(!g?.getCurrentPosition){msg.textContent='Este navegador no puede dar tu ubicación. Escribe tu código postal.';return}
    locating=true;
    msg.textContent='Buscando los locales más cercanos…';
    g.getCurrentPosition(p=>{
      if(id!==requestId)return;
      locating=false;
      const order=byDistance(sites,{lat:p.coords.latitude,lon:p.coords.longitude});
      paintNearby(order);
    },error=>{
      if(id!==requestId)return;
      locating=false;
      if(error?.code===3){msg.textContent='Se agotó el tiempo de espera. Vuelve a intentarlo o escribe tu código postal.';return}
      if(error?.code===2){msg.textContent='Ubicación no disponible. Escribe tu código postal.';return}
      msg.textContent='No tenemos permiso para usar tu ubicación. Escribe tu código postal: la lista sigue disponible.';
    },{enableHighAccuracy:false,timeout:10000,maximumAge:300000});
  }

  /* ---------- elegir sede (con aviso de lo que se perdería) ---------- */
  function targetFor(site){
    const off=unavailable.get(site.id)||new Set(),cat=W.RestaurantStorefront?.catalog?.()||[];
    return new Map(cat.map(i=>[i.id,{orderable:i.orderable&&!off.has(i.id),priceMinor:i.priceMinor}]));
  }
  const bagLines=()=>{const names=new Map((W.RestaurantStorefront?.catalog?.()||[]).map(i=>[i.id,i.name]));
    return (W.RestaurantOrder?.state?.().lines||[]).map(l=>({...l,name:l.name||names.get(l.dishId)||l.dishId,unitMinor:l.type?undefined:Math.round(Number(l.unit)*100)}))};
  let back=null;
  function closeDlg(){dlg.hidden=true;dlg.replaceChildren();back?.focus?.();back=null}
  function confirmSwitch(site,m,loss,from){
    back=from;dlg.replaceChildren();
    const t=el('h4','fs-loc-dlg-t',`¿Cambiar a ${site.name}?`);t.id='fs-loc-dlg-t';
    const d=el('div','fs-loc-dlg-d');d.id='fs-loc-dlg-d';
    if(loss.reason==='currency')d.append(el('p','','Este local cobra en otra moneda: el pedido empezará de cero.'));
    if(loss.lost.length){d.append(el('p','','No se pueden pedir allí:'));const ul=el('ul');loss.lost.forEach(l=>ul.append(el('li','',`${l.qty} × ${l.name}`)));d.append(ul)}
    if(loss.repriced.length){d.append(el('p','','Cambian de precio:'));const ul=el('ul');loss.repriced.forEach(l=>ul.append(el('li','',`${l.name}: ${money(l.from,site.currency)} → ${money(l.to,site.currency)}`)));d.append(ul)}
    d.append(el('p','','Al cambiar, el pedido se vacía y vuelves a añadir lo que quieras en el nuevo local.'));
    const yes=el('button','fs-loc-yes','Cambiar de local y vaciar el pedido');yes.type='button';
    const no=el('button','fs-loc-no','Seguir en el local actual');no.type='button';
    yes.addEventListener('click',()=>{W.RestaurantOrder?.clear?.();apply(site,m);closeDlg();msg.textContent=`Local cambiado a ${site.name}. El pedido se ha vaciado.`});
    no.addEventListener('click',()=>{closeDlg();msg.textContent='Sigues en el local actual. No se ha cambiado nada.'});
    dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();no.click()}});
    dlg.append(t,d,yes,no);dlg.hidden=false;no.focus();
  }
  function apply(site,m){writeSel({id:site.id,mode:m});paintCurrent();if(last)paint(last.ok?search(sites,{postcode:cp.value,mode:mode(),now:now(),booked:booked()}):last);
    W.dispatchEvent(new CustomEvent('restaurant:store-location',{detail:{id:site.id,mode:m}}))}
  function choose(id,from){
    const site=sites.find(s=>s.id===id);if(!site)return false;
    const m=last?.results?.find(r=>r.id===id)?.mode||mode();
    const prev=selected(),lines=bagLines();
    if(prev&&prev.id!==site.id&&lines.length){
      const loss=switchLoss(lines,targetFor(site),{currency:prev.currency,targetCurrency:site.currency});
      if(loss.reason!=='none'){confirmSwitch(site,m,loss,from);return 'confirm'}
    }
    apply(site,m);msg.textContent=`Has elegido ${site.name}.`;return true;
  }

  const onSubmit=e=>{e.preventDefault();run()};
  const onClick=e=>{const b=e.target.closest('[data-loc-pick]');if(b&&!b.disabled)choose(b.dataset.locPick,b)};
  const onMode=e=>{if(e.target.name==='fs-loc-mode'&&cp.value)run()};
  const onConfig=()=>{
    const r=get('modules.storefront.locations');
    if(!Array.isArray(r))return;
    const version=JSON.stringify(r),changed=version!==siteVersion;
    siteVersion=version;
    const previous=sites;
    sites=normalizeSites(r);
    unavailable.clear();
    r.forEach(x=>unavailable.set(String(x?.id||'').toLowerCase(),new Set(x?.unavailable||[])));
    paintCurrent();
    const gone=()=>{last=null;list.replaceChildren();msg.textContent='Han cambiado los locales. Vuelve a buscar por ubicación o código postal.'};
    // Si hay una ubicación pendiente y cambian los locales, se descarta esa respuesta tardía.
    if(locating){if(changed){requestId++;locating=false;gone()}return}
    if(!last)return;
    if(!last.nearby){run();return}
    // Recalcular capacidad sin pedir otra vez la ubicación ni guardar coordenadas del visitante.
    const current=new Map(sites.map(s=>[s.id,s]));
    if(previous.length!==sites.length||previous.some(s=>{
      const next=current.get(s.id);
      return !next||s.lat!==next.lat||s.lon!==next.lon;
    })){gone();return}
    paintNearby(last.results.map(({id,km})=>({site:current.get(id),km})));
  };
  form.addEventListener('submit',onSubmit);list.addEventListener('click',onClick);modes.addEventListener('change',onMode);geoBtn.addEventListener('click',locate);
  D.addEventListener('restaurant:config-applied',onConfig);
  paintCurrent();
  ctl=Object.freeze({
    state:()=>({selected:readSel(),sites:sites.map(s=>s.id),results:last?.results?.map(r=>({id:r.id,available:r.available,reason:r.reason,open:r.open,next:r.nextSlot?.localTime||null}))||[],message:msg.textContent}),
    search:(postcode,m='pickup')=>{cp.value=postcode;const r=form.querySelector(`input[value="${m}"]`);if(r)r.checked=true;run();return ctl.state()},
    choose:id=>choose(id,null),
    stop(){requestId++;form.removeEventListener('submit',onSubmit);list.removeEventListener('click',onClick);modes.removeEventListener('change',onMode);geoBtn.removeEventListener('click',locate);
      D.removeEventListener('restaurant:config-applied',onConfig);box.remove();delete D.documentElement.dataset.storeLocation;ctl=null;delete W.RestaurantLocator}
  });
  W.RestaurantLocator=ctl;
  return ctl;
}
