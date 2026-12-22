/* M04 · Alta desde la carta — pantalla de revisión en el Studio (panel Pedido, ?tienda=ensayo).
   Se pega el texto de la carta (el lector de la foto aún no está decidido) y una persona revisa plato a plato:
   nombre, precio, alérgenos (los 14 de la UE, nunca adivinados) y repetidos. «Añadir a la carta» solo se habilita
   con todo revisado. Los platos entran OCULTOS en la web (`enabled:false`) y en borrador del catálogo FS02: no se
   publica nada desde aquí. El borrador de la revisión se guarda en este navegador para no perderlo al recargar.
   Foto (22/12): se lee en este dispositivo con tesseract.js (menu-ocr.mjs) y el texto pasa al mismo borrador.
   Cierre del alta (22/12): varias fotos de una vez; al añadir, resumen con la métrica de la ficha (tiempo y correcciones,
   guardada en este navegador) y el QR de la carta pública del local, el mismo enlace estable que el QR de la carta (#258).
   Sin web en la nube no hay QR: se dice, no se inventa una dirección.
   M05: el mismo alta deja el primer borrador del informe de mejoras (menu-audit.js) de esa carta; una persona lo
   revisa y firma en la hoja de visita antes de entregarlo. */
import {draftFromText,review,blockers,toStudio,priceText,metrics,EU_ALLERGENS} from './menu-draft.mjs';
import {normalizeAdmin} from './catalog-admin.mjs';
import {slug} from './catalog.mjs';
import {readPhoto,confidenceNote} from './menu-ocr.mjs';

const W=globalThis,D=globalThis.document,CAT='modules.storefront.catalog';
const get=k=>W.RestaurantStudioConfig?.get?.(k);
const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const brand=()=>slug(get('brand.name')||'local');
const draftKey=()=>`restaurant.m04.draft.${brand()}`;
const catMark=()=>`restaurant.fs02.catalog.${brand()}`;
const metricsKey=()=>`restaurant.m04.metrics.${brand()}`;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* la carta pública del local en la nube (Studio con cuenta: ?cloud=1&restaurant=<id>); en ensayo no hay → null */
export function publicMenuUrl(loc=W.location){
  try{const p=new URLSearchParams(loc.search);const id=p.get('restaurant');
    if(p.get('cloud')!=='1'||!UUID.test(id||''))return null;
    const u=new URL('/',loc.origin);u.searchParams.set('restaurantSite',id);u.searchParams.set('carta','lectura');return u.href}catch{return null}
}
/* «4 min 05 s», «35 s» */
export function durationText(s){
  if(!Number.isFinite(s))return '';const m=Math.floor(s/60),r=s%60;return m?`${m} min ${String(r).padStart(2,'0')} s`:`${r} s`;
}
let auditLib=null;
function loadAudit(){
  if(W.RestaurantMenuAudit)return Promise.resolve(W.RestaurantMenuAudit);
  auditLib??=new Promise((ok,ko)=>{const s=D.createElement('script');s.src='/menu-audit.js';s.onload=()=>ok(W.RestaurantMenuAudit);s.onerror=e=>{auditLib=null;ko(e)};D.head.append(s)});
  return auditLib;
}
let qrLib=null;
function loadQr(){
  if(W.qrcode)return Promise.resolve(W.qrcode);
  qrLib??=new Promise((ok,ko)=>{const s=D.createElement('script');s.src='/vendor/qrcode-generator.js';s.onload=()=>ok(W.qrcode);s.onerror=e=>{qrLib=null;ko(e)};D.head.append(s)});
  return qrLib;
}
const FLAG={'precio-ilegible':'Precio ilegible','plato-del-dia':'Del día / según mercado','varios-precios':'Dos precios en la línea',
  'revisar-texto':'Revisa el texto','repetido':'Repetido'};
const STATUS={'sin-confirmar':'Alérgenos sin confirmar','sin-confirmar-visible':'Se mostrará «alérgenos sin confirmar»','confirmado':'Alérgenos confirmados'};

/* «9,50», «9.5», «9,50 €» → céntimos; vacío o raro → null */
export function parseEuros(v){
  const m=String(v??'').replace(/€|eur(os)?/gi,'').trim().match(/^(\d{1,3})(?:[.,](\d{1,2}))?$/);
  if(!m)return null;const minor=Number(m[1])*100+Number((m[2]||'0').padEnd(2,'0'));return minor>0?minor:null;
}

export function mount(panel){
  if(!panel||panel.querySelector('.fs-m04-admin'))return;
  const box=el('section','fs-admin fs-m04-admin');box.setAttribute('aria-labelledby','fs-m04-title');box.dataset.m04='';
  const h=el('h4','fs-admin-title','Alta desde la carta · ensayo');h.id='fs-m04-title';
  const help=el('p','fs-admin-help','Haz una foto de tu carta o pega su texto. Revisa cada plato: nada se inventa y los alérgenos los confirmas tú. Los platos entran ocultos y en borrador; se hacen visibles después, plato a plato.');
  /* botón propio en español: el nativo sale en el idioma del navegador («Choose File»). Es un botón de verdad que abre
     el selector; el control sigue accesible por su nombre. data-mf-own: la foto de la carta no es una imagen de plato,
     así que «Mis fotos» (restaurant-photo-library.js) no debe interceptar el clic y abrir su biblioteca en lugar de la cámara */
  const photoL=el('div','fs-m04-photo');const photo=el('input','fs-m04-file');photo.type='file';photo.accept='image/*';photo.multiple=true;
  photo.setAttribute('capture','environment');photo.setAttribute('aria-label','Foto de la carta');photo.setAttribute('data-mf-own','');photo.tabIndex=-1;
  const pick=el('button','fs-m04-photo-btn','Elegir fotos de la carta');pick.type='button';pick.onclick=()=>photo.click();
  photoL.append(pick,photo);
  const photoNote=el('p','fs-admin-help','Una o varias fotos (una por página). Se leen en este dispositivo y no se suben. La primera vez se descarga el lector (unos MB).');
  const src=el('textarea','fs-m04-text');src.rows=8;src.setAttribute('aria-label','Texto de la carta');src.placeholder='ENTRANTES\nCroquetas de jamón 9,50 €\n…';
  const dateL=el('label','fs-m04-date','¿De cuándo es esta carta? ');const date=el('input');date.type='date';date.setAttribute('aria-label','Fecha de la carta');dateL.append(date);
  const read=el('button','','Leer la carta');read.type='button';
  const quality=el('p','fs-m04-quality');quality.hidden=true;quality.setAttribute('role','alert');
  const list=el('ol','fs-m04-list');
  const pendingT=el('p','fs-m04-pending');pendingT.dataset.m04Pending='';
  const pending=el('ul','fs-m04-blockers');
  const add=el('button','fs-admin-save','Añadir a la carta (oculto, en borrador)');add.type='button';add.disabled=true;
  const status=el('p','fs-admin-status');status.setAttribute('role','status');
  const done=el('div','fs-m04-done');done.hidden=true;done.setAttribute('aria-live','polite');
  const actions=el('div','fs-admin-actions');actions.append(read);
  box.append(h,help,photoL,photoNote,src,dateL,actions,quality,list,pendingT,pending,add,status,done);panel.append(box);
  const say=t=>{status.textContent=t};

  let draft=null;
  try{draft=JSON.parse(localStorage.getItem(draftKey())||'null')}catch{draft=null}
  const keep=()=>{try{draft?localStorage.setItem(draftKey(),JSON.stringify(draft)):localStorage.removeItem(draftKey())}catch{}};
  const change=(id,c)=>{draft=review(draft,id,c);keep();render()};

  function row(it){
    const li=el('li','fs-m04-item'+(it.removed?' is-removed':''));li.dataset.m04Item=it.id;
    const name=el('input');name.value=it.name;name.setAttribute('aria-label','Nombre del plato');name.onchange=()=>change(it.id,{name:name.value});
    const price=el('input');price.inputMode='decimal';price.value=it.priceMinor===null?'':priceText(it.priceMinor).replace(' €','');
    price.setAttribute('aria-label',`Precio de ${it.name||'el plato'} en euros`);price.placeholder='—';
    price.onchange=()=>{const v=parseEuros(price.value);if(v===null&&price.value.trim()){say('Ese precio no se entiende. Escribe por ejemplo 9,50.');price.focus();return}change(it.id,{priceMinor:v})};
    const desc=el('input');desc.value=it.description;desc.setAttribute('aria-label',`Descripción de ${it.name||'el plato'}`);desc.placeholder='Descripción (opcional)';desc.onchange=()=>change(it.id,{description:desc.value});
    const flags=el('p','fs-m04-flags');flags.textContent=[...it.flags.map(f=>FLAG[f]||f),
      it.prices.length>1?`leídos: ${it.prices.map(priceText).join(' / ')}`:'',STATUS[it.allergensStatus]].filter(Boolean).join(' · ');
    const ops=el('div','fs-m04-ops');
    const btn=(text,fn,dis=false)=>{const b=el('button','',text);b.type='button';b.disabled=dis;b.onclick=fn;ops.append(b);return b};
    if(!it.removed){
      if(!it.priceConfirmed&&!it.flags.includes('plato-del-dia'))btn('Precio correcto',()=>change(it.id,{confirmPrice:true}),it.priceMinor===null);
      if(!it.flags.includes('plato-del-dia'))btn('Es del día',()=>change(it.id,{daily:true}));
    }
    btn(it.removed?'Recuperar':'Quitar',()=>change(it.id,{removed:!it.removed}));
    li.append(name,price,desc,flags,ops);
    if(!it.removed){
      const al=el('fieldset','fs-m04-allergens');al.append(el('legend','',`Alérgenos de ${it.name||'este plato'}`));
      const boxes=EU_ALLERGENS.map(([k,label])=>{const l=el('label');const c=el('input');c.type='checkbox';c.value=k;c.checked=it.allergens.includes(k);l.append(c,D.createTextNode(' '+label));al.append(l);return c});
      const ok=el('button','','Confirmar alérgenos');ok.type='button';
      ok.onclick=()=>{const keys=boxes.filter(c=>c.checked).map(c=>c.value);change(it.id,{allergens:keys});say(keys.length?`${it.name}: alérgenos confirmados.`:`${it.name}: confirmado sin alérgenos declarados.`)};
      const later=el('button','','Dejar «sin confirmar» a la vista');later.type='button';later.onclick=()=>change(it.id,{keepAllergensUnconfirmed:true});
      al.append(ok,later);li.append(al);
    }
    return li;
  }
  function render(){
    if(!draft){list.replaceChildren();quality.hidden=true;pendingT.textContent='';pending.replaceChildren();add.disabled=true;return}
    date.value=draft.menuDate&&draft.menuDate.length===10?draft.menuDate:'';
    quality.hidden=!draft.message;quality.textContent=draft.message||'';
    list.replaceChildren(...draft.sections.flatMap(s=>[el('li','fs-m04-section',s.title),...s.items.map(row)]));
    const b=blockers(draft);
    pendingT.textContent=b.length?`Falta revisar ${b.length} ${b.length===1?'cosa':'cosas'} antes de añadir:`:'Todo revisado. Los platos entrarán ocultos y en borrador.';
    pending.replaceChildren(...b.slice(0,12).map(x=>el('li','',x.message)),...(b.length>12?[el('li','',`… y ${b.length-12} más.`)]:[]));
    add.disabled=b.length>0;
  }
  const readText=(extra='',{startedAt=Date.now(),photos=0}={})=>{
    if(draft&&!confirm('Ya hay una carta en revisión. ¿Empezar de nuevo con este texto?'))return;
    done.hidden=true;
    draft=draftFromText(src.value,{menuDate:date.value,startedAt,photos});keep();render();
    const n=draft.sections.reduce((a,s)=>a+s.items.length,0);
    say((n?`${n} ${n===1?'plato leído':'platos leídos'}. Revísalos uno a uno.`:'No se ha leído ningún plato.')+(extra?' '+extra:''));
  };
  read.onclick=()=>readText();
  photo.onchange=async()=>{
    const files=[...(photo.files||[])].slice(0,8);if(!files.length)return;
    const t0=Date.now();photo.disabled=true;pick.disabled=true;read.disabled=true;
    const tag=i=>files.length>1?`foto ${i+1} de ${files.length}`:'la foto';
    try{
      /* una tras otra (un solo lector a la vez en el móvil); el texto de cada página va seguido */
      const texts=[];let conf=100;
      for(const [i,f] of files.entries()){
        say(`Leyendo ${tag(i)} en este dispositivo…`);
        const r=await readPhoto(f,{onProgress:p=>say(`Leyendo ${tag(i)} en este dispositivo… ${p} %`)});
        if(r.text.trim()){texts.push(r.text.trim());conf=Math.min(conf,Number(r.confidence)||0)}
      }
      src.value=texts.join('\n\n');
      if(!src.value){say(files.length>1?'No se ha leído texto en ninguna foto. Prueba otras con más luz, de frente y con la carta entera.':'No se ha leído texto en la foto. Prueba otra con más luz, de frente y con la carta entera.');return}
      const lost=files.length-texts.length;
      readText([confidenceNote(conf),lost?`${lost} ${lost===1?'foto no tenía':'fotos no tenían'} texto legible.`:''].filter(Boolean).join(' '),{startedAt:t0,photos:files.length});
    }catch{say('No se ha podido leer la foto ahora (sin conexión para descargar el lector, o la imagen no es válida). Puedes pegar el texto.')}
    finally{photo.disabled=false;pick.disabled=false;read.disabled=false;photo.value=''}
  };
  date.onchange=()=>{if(!draft)return;draft={...draft,menuDate:/^\d{4}-\d{2}-\d{2}$/.test(date.value)?date.value:''};keep();render()};
  add.onclick=()=>{
    const mark=(()=>{try{return normalizeAdmin(JSON.parse(localStorage.getItem(catMark())||'null'))}catch{return normalizeAdmin(null)}})();
    const conf=normalizeAdmin(get(CAT));const catalog=mark.revision>conf.revision?mark:conf;
    const res=toStudio(draft,{dishes:get('dishes')||[],catalog});const m=metrics(draft);
    if(!res.ok){render();say('Aún falta revisar algo.');return}
    const C=W.RestaurantStudioConfig;if(!C?.patch){say('El Studio no está listo. Recarga e inténtalo de nuevo.');return}
    C.patch({dishes:res.dishes,[CAT]:res.catalog},{immediate:true});
    try{localStorage.setItem(catMark(),JSON.stringify(res.catalog))}catch{}
    let history=[];try{history=JSON.parse(localStorage.getItem(metricsKey())||'[]');if(!Array.isArray(history))history=[]}catch{history=[]}
    history=[...history,{...m,at:new Date().toISOString()}].slice(-20);try{localStorage.setItem(metricsKey(),JSON.stringify(history))}catch{}
    draft=null;keep();render();src.value='';
    say(res.added===1?'1 plato añadido a la carta, oculto y en borrador. Hazlo visible en «Platos» cuando quieras.':`${res.added} platos añadidos a la carta, ocultos y en borrador. Hazlos visibles en «Platos» cuando quieras.`);
    showDone(m,history,res.dishes.slice(-res.added));
  };
  /* resumen del alta: la métrica de la ficha y el QR de la carta pública */
  function showDone(m,history,added=[]){
    const sum=el('p','fs-m04-metric');sum.dataset.m04Metric='';
    sum.textContent=[`Alta ${m.seconds!==null?'en '+durationText(m.seconds):'terminada'}: ${m.dishes} ${m.dishes===1?'plato':'platos'}`,
      `${m.corrections} ${m.corrections===1?'corrección':'correcciones'}`,m.photos?`${m.photos} ${m.photos===1?'foto':'fotos'}`:'texto pegado'].join(' · ')+'.';
    const prev=history.slice(0,-1).slice(-3).reverse();
    const past=el('p','fs-admin-help');
    past.textContent=prev.length?'Altas anteriores en este navegador: '+prev.map(x=>`${x.dishes} platos, ${x.corrections} corr.${x.seconds!==null?', '+durationText(x.seconds):''}`).join(' · ')+'. Si las correcciones no bajan con el uso, la lectura no está ayudando.':'';
    const qrBox=el('div','fs-m04-qr');const report=el('div','fs-m04-report');report.dataset.m04Report='';
    done.replaceChildren(el('h5','','Alta terminada'),sum,...(prev.length?[past]:[]),report,qrBox);done.hidden=false;
    /* M05 · primer borrador del informe de mejoras de ESTA carta (los platos nuevos, como si ya fueran visibles) */
    loadAudit().then(A=>{
      const r=A.audit({brand:{name:get('brand.name')||''},visit:get('visit')||{},dishes:added.map(d=>({...d,enabled:true}))});
      const ol=el('ol','fs-m04-report-list');
      for(const x of r.improvements){const li=el('li');li.append(el('strong','',x.title),D.createTextNode(` — ${x.action}`));ol.append(li)}
      report.replaceChildren(el('p','fs-m04-report-title','Primer informe de mejoras de esta carta (borrador)'),
        r.improvements.length?ol:el('p','fs-admin-help','No se ven mejoras con los datos de esta carta. Revísala en persona.'),
        el('p','fs-admin-help','Borrador: lo revisa y firma una persona en la hoja de visita antes de entregarlo al local. Sin cifras inventadas.'));
    }).catch(()=>{report.remove()});
    const url=publicMenuUrl();
    if(!url){qrBox.append(el('p','fs-admin-help','El QR de la carta sale aquí cuando el local tenga su web en la nube (Studio con cuenta, en «Proyecto»). En ensayo no hay web pública a la que enlazar.'));return}
    const note=el('p','fs-admin-help','QR de la carta pública: es el mismo enlace fijo de siempre, no se reimprime al cambiar la carta. Los platos nuevos aparecen cuando publiques la web y los hagas visibles.');
    const img=el('img','fs-m04-qr-img');img.alt='QR de la carta pública';img.width=200;img.height=200;
    const open=el('a','','Abrir la carta pública');open.href=url;open.target='_blank';open.rel='noopener';
    const dl=el('a','fs-m04-qr-dl','Descargar el QR para imprimir');dl.download=`qr-carta-${brand()}.svg`;dl.hidden=true;
    qrBox.append(note,img,open,dl);
    loadQr().then(q=>{const c=q(0,'M');c.addData(url);c.make();
      const svg='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.createSvgTag(6,24));img.src=svg;dl.href=svg;dl.hidden=false;img.dataset.qrUrl=url})
      .catch(()=>{img.remove();qrBox.append(el('p','fs-admin-help','No se ha podido preparar el QR ahora. Abre la carta pública y vuelve a intentarlo.'))});
  }
  render();
}

export function attach(){
  const find=()=>D.querySelector('#studio .studio-panel[data-panel="order"]');
  if(find()){mount(find());return}
  const mo=new MutationObserver(()=>{const p=find();if(p){mount(p);mo.disconnect()}});
  mo.observe(D.getElementById('studio')||D.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),30000);
}
