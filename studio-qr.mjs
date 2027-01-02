/* Studio · M03 · QR de mesa (en rama, sin fusionar). El dueño crea un QR por mesa, elige a dónde lleva
   (carta, opinión o club) para todo el local o para una mesa, y ve los escaneos de cada mesa en 7 y 30 días.
   Hoja A4 imprimible con todos los QR activos (generados aquí, sin servicios externos).
   El QR impreso no cambia nunca: cambiar el destino no obliga a reimprimir. No hay botón de borrar:
   los QR ya impresos deben seguir funcionando. «Retirar mesa» la aparta sin borrarla: su papel abre la carta. Datos en restaurant_qr_* con la sesión del dueño (RLS). */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const LABELS=Object.freeze({carta:'La carta',opinion:'Dejar opinión',cuenta:'El club (mi cuenta)',mesa:'Pantalla de mesa (carta, llamar y cuenta)'});
export function printedUrl(origin,code,projectId){
  const u=new URL('/q.html',origin);u.searchParams.set('c',code);u.searchParams.set('r',projectId);return u.toString();
}
/* M15 · la etiqueta NFC lleva la MISMA dirección fija que el QR: cambiar el destino desde Studio vale para las dos.
   Web NFC solo existe en Chrome para Android; en otro sitio se copia la dirección para grabarla con una app. */
export async function nfcWrite(url,{NDEF=globalThis.NDEFReader,timeoutMs=30000}={}){
  if(typeof NDEF!=='function')return {ok:false,reason:'unsupported'};
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),timeoutMs);
  try{await new NDEF().write({records:[{recordType:'url',data:url}]},{signal:ctl.signal});return {ok:true}}
  catch(e){return {ok:false,reason:e?.name==='NotAllowedError'?'permission':e?.name==='AbortError'?'timeout':'failed'}}
  finally{clearTimeout(t)}
}
const NFC_MSG={permission:'Sin permiso para usar NFC en este móvil.',timeout:'No se acercó ninguna etiqueta a tiempo.',failed:'No se pudo grabar la etiqueta. ¿Está bloqueada o es de otro tipo?'};
/* dormido por defecto: el panel solo se monta si el servidor dice que el QR de mesa está encendido */
const fichasDisponibles=new Set();
export async function enabled({projectId,fetchImpl=fetch}={}){
  fichasDisponibles.delete(projectId);
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:projectId,action:'qr-status'})});
    const d=await r.json();
    if(r.ok&&d.ok===true&&d.enabled===true&&d.fichas===true)fichasDisponibles.add(projectId);
    return r.ok&&d.ok===true&&d.enabled===true}catch{return false}
}
export function countScans(rows){const out={};for(const r of rows||[])out[r.code]=(out[r.code]||0)+1;return out}
/* Escaneos por mesa en 7 y 30 días, del registro que ya existe (restaurant_qr_scans, sin datos de quien escanea).
   La consulta ya trae solo 30 días; una fila sin fecha legible cuenta en 30 y no en 7. Sin escaneos no se pinta un 0
   engañoso: «aún sin escaneos». Si se llega al tope de filas leídas, las cifras son mínimos («al menos»). */
export const SCAN_LIMIT=10000;
export function scanWindows(rows,now=Date.now()){
  const since7=now-7*864e5,out={};
  for(const r of rows||[]){
    const w=out[r.code]||(out[r.code]={d7:0,d30:0});w.d30++;
    const at=r.scanned_at instanceof Date?r.scanned_at.getTime():Date.parse(r.scanned_at);
    if(at>=since7&&at<=now+6e4)w.d7++;
  }
  return out;
}
export function scanText(w,{partial=false}={}){
  if(!w||!w.d30)return partial?`ninguno entre los ${SCAN_LIMIT.toLocaleString('es-ES')} escaneos leídos`:'aún sin escaneos';
  const pre=partial?'al menos ':'';
  return `${pre}${w.d30} ${w.d30===1?'escaneo':'escaneos'} en 30 días · ${pre}${w.d7} en 7 días`;
}
/* Hoja A4 imprimible con todos los QR de mesa activos: 12 por hoja (3×4), el nombre de la mesa bajo cada código,
   márgenes de impresión y @media print. Cada QR es un SVG (nítido al imprimir) hecho con vendor/qrcode-generator.js,
   el mismo que el PNG del panel: nada sale del navegador. Lleva la misma dirección fija que el PNG y la etiqueta NFC. */
export const SHEET_PER_PAGE=12;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function qrSvg(qrcode,text){const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:16,scalable:true})}
export function sheetItems(qrcode,codes,{origin,projectId}){
  return (codes||[]).filter(c=>!c.retired_at).map(c=>{const url=printedUrl(origin,c.code,projectId);return {code:c.code,label:c.label,url,svg:qrSvg(qrcode,url)}});
}
const SHEET_CSS=`@page{size:A4 portrait;margin:12mm}
*{box-sizing:border-box}
html,body{margin:0;color:#000;font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
body{background:#e9e9e9}
.bar{position:sticky;top:0;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;padding:12px 16px;background:#fff;border-bottom:1px solid #ccc}
.bar p{margin:0;max-width:70ch}
.bar button{font:inherit;font-weight:600;padding:8px 16px;border:1px solid #000;border-radius:6px;background:#000;color:#fff;cursor:pointer}
.page{width:210mm;min-height:297mm;margin:8mm auto;padding:12mm;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:62mm;gap:5mm}
.qr{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:3mm;border:1px dashed #aaa;break-inside:avoid;page-break-inside:avoid;overflow:hidden}
.code{width:42mm;height:42mm}
.code svg{display:block;width:100%;height:100%}
figcaption{margin-top:2mm;font-weight:700;font-size:12pt;line-height:1.25;text-align:center;overflow-wrap:anywhere;max-height:2.5em;overflow:hidden}
@media print{
  body{background:#fff}
  .bar{display:none}
  .page{width:auto;min-height:0;margin:0;padding:0;box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto}
}`;
/* C17 · con la marca despierta (marca-studio.mjs), cada QR lleva el nombre del local en su letra y una raya de su color. El código sigue en negro sobre blanco: así lo leen todos los teléfonos */
const brandCss=b=>b?`${b.face||''}.marca{margin:0 0 1.5mm;width:100%;padding-bottom:1mm;border-bottom:.9mm solid ${b.accent};font-family:${b.stack};font-weight:${b.weight};font-size:12pt;line-height:1.15;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-print-color-adjust:exact;print-color-adjust:exact}.code{width:38mm;height:38mm}figcaption{margin-top:1mm}`:'';
export function sheetHtml(items,{title='QR de mesa · hoja A4',date='',brand=null}={}){
  const pages=[];for(let i=0;i<items.length;i+=SHEET_PER_PAGE)pages.push(items.slice(i,i+SHEET_PER_PAGE));
  const n=items.length;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${SHEET_CSS}${brandCss(brand)}</style></head><body>`
    +`<header class="bar"><p><strong>${n} ${n===1?'mesa':'mesas'}</strong>${date?` · ${esc(date)}`:''}. Imprime en A4 al 100 % (tamaño real), sin «ajustar a la página». `
    +`Cada QR lleva la dirección fija de su mesa: cambiar el destino desde Studio no obliga a reimprimir.</p><button type="button" onclick="print()">Imprimir</button></header>`
    +pages.map(p=>`<section class="page"><div class="grid">${p.map(i=>`<figure class="qr" data-qr-code="${esc(i.code)}">${brand?`<p class="marca">${esc(brand.name)}</p>`:''}<div class="code">${i.svg}</div><figcaption>${esc(i.label)}</figcaption></figure>`).join('')}</div></section>`).join('')
    +`</body></html>`;
}
/* M07 · «opiniones por cada 100 escaneos» (dormida salvo M07_TEST, nunca en Producción). Cruza los escaneos de 30 días de los QR
   que hoy llevan a «Dejar opinión» con los mensajes privados de opinion.html del buzón. Las reseñas en Google no se pueden contar. */
export const OPINION_PREFIX='[Opinión tras la visita]';
export const INBOX_LIMIT=200;
export function opinionRate({codes=[],setting=null,scans=[],messages=[],now=Date.now()}={}){
  const local=setting?.destination||'carta';
  const toOpinion=new Set(codes.filter(c=>!c.retired_at&&(c.destination||local)==='opinion').map(c=>c.code));
  const n=scans.filter(s=>toOpinion.has(s.code)).length;
  const since=now-30*864e5;
  const o=messages.filter(m=>String(m.message||'').startsWith(OPINION_PREFIX)&&Date.parse(m.createdAt)>=since).length;
  return {scans:n,opinions:o,per100:n?Math.round(o*1000/n)/10:null,partial:messages.length>=INBOX_LIMIT};
}
export function rateText(r){
  if(!r.scans)return 'Opiniones desde el QR: aún no hay escaneos de QR que lleven a «Dejar opinión» en 30 días.';
  const per=String(r.per100).replace('.',',');
  return `Opiniones desde el QR (30 días): ${r.partial?'al menos ':''}${r.opinions} ${r.opinions===1?'mensaje privado':'mensajes privados'} por ${r.scans} ${r.scans===1?'escaneo':'escaneos'} que llevan a «Dejar opinión», ${r.partial?'al menos ':''}${per} por cada 100. Las reseñas en Google no se pueden contar aquí.`;
}
export async function m07Enabled({projectId,fetchImpl=fetch}={}){
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:projectId,action:'m07-status'})});
    const d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}
}
export async function inboxMessages({token,projectId,fetchImpl=fetch}={}){
  const r=await fetchImpl('/api/contact',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},
    body:JSON.stringify({restaurantId:projectId,action:'inbox'})});
  const d=await r.json().catch(()=>({}));return r.ok&&d.ok&&Array.isArray(d.messages)?d.messages:null;
}

/* C9 · «Pedir desde la mesa» (dormida: PEDIR_MESA_TEST). Dice si está listo y, si no, qué falta y dónde se arregla */
export const FALTA=Object.freeze({publicar:'Publica tu web.','pago-online':'En «Salida del pedido», elige «Pago online con tarjeta».',local:'Pon la dirección y el horario de tu local.','varios-locales':'Tienes varios locales. De momento solo funciona con uno.',horario:'Pon el horario de tu local.',cuenta:'Conecta tu cuenta de cobro, en «Cobros».'});
export async function pedirMesa({projectId,fetchImpl=fetch}={}){
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'pedir-mesa-status'})});
    const d=await r.json();return r.ok&&d.ok===true&&d.enabled===true&&Array.isArray(d.falta)?Object.assign(d.falta.filter(k=>k in FALTA),{rondas:d.rondas===true}):null}catch{return null}
}
/* C47 · rondas de mesa: el tope de la barra. Se guarda en la web, como el resto, y cuenta al publicar */
function rondas(){
  const C=window.RestaurantStudioConfig,v=C?.get?.('modules.barra.rondaMax'),now=Number.isInteger(v)&&v>=1&&v<=20?v:3,live=h('p',{class:'rs-bill__note',role:'status'},'Cuenta cuando publiques la web. Qué es de la barra se elige en «Bandeja de pedidos».');
  const s=h('select',{'data-ronda-max':''},...[...new Set([1,2,3,4,5,6,8,10,now])].sort((a,b)=>a-b).map(n=>h('option',{value:String(n),...(n===now?{selected:''}:{})},String(n))));if(!C?.set||document.documentElement.dataset.studioMovil)s.disabled=true;
  s.onchange=()=>{C.set('modules.barra.rondaMax',+s.value);live.textContent=`Máximo ${s.value} por persona en cada ronda. Cuenta al publicar.`};
  return h('div',{'data-qr-rondas':''},h('h4',{},'Rondas de mesa'),h('p',{},'Uno abre la ronda, los demás añaden lo suyo desde su móvil y se paga de una vez. A cocina llega un solo pedido, con lo de cada persona.'),h('label',{},'Bebidas de barra por persona en cada ronda ',s),live);
}
function loadQr(){return window.qrcode?Promise.resolve(window.qrcode):new Promise((ok,ko)=>{const s=document.createElement('script');s.src='./vendor/qrcode-generator.js';s.onload=()=>ok(window.qrcode);s.onerror=ko;document.head.append(s)})}
function qrCanvas(qrcode,text,label,size=480){
  const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=4,cell=Math.floor(size/(n+m*2));
  const side=cell*(n+m*2),c=document.createElement('canvas');c.width=side;c.height=side+56;
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*cell,(r+m)*cell,cell,cell);
  x.font='600 28px system-ui,sans-serif';x.textAlign='center';x.fillText(label,side/2,side+36);
  return c;
}

export function mount(panel,{request,projectId,origin=location.origin,now=()=>Date.now(),opinions=null}){
  if(!panel||panel.querySelector('[data-qr-tables]'))return;
  const box=h('section',{class:'rs-bill rs-qr','data-qr-tables':'1','aria-labelledby':'rs-qr-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const pid=encodeURIComponent(projectId);
  let sheetUrl=null;
  const select=(value,withDefault)=>{
    const s=h('select',{});
    if(withDefault)s.append(h('option',{value:''},'Como todo el local'));
    for(const [k,v] of Object.entries(LABELS))s.append(h('option',{value:k},v));
    s.value=value||'';return s;
  };
  let mesaFalta;
  async function render(){
    mesaFalta??=await pedirMesa({projectId});
    let codes=[],setting=null,scans=[];
    try{
      [codes,[setting],scans]=await Promise.all([
        request(`/rest/v1/restaurant_qr_codes?select=code,label,destination,created_at,retired_at&project_id=eq.${pid}&order=created_at.asc`),
        request(`/rest/v1/restaurant_qr_settings?select=destination&project_id=eq.${pid}`),
        request(`/rest/v1/restaurant_qr_scans?select=code,scanned_at&project_id=eq.${pid}&scanned_at=gte.${new Date(now()-30*864e5).toISOString()}&order=scanned_at.desc&limit=${SCAN_LIMIT}`)
      ]);
    }catch{box.replaceChildren(h('h3',{id:'rs-qr-title'},'QR de mesa'),h('p',{class:'rs-bill__lead'},'Los QR de mesa aún no están activados en este entorno.'));return}
    let fichas=[];
    if(fichasDisponibles.has(projectId)){
      try{
        const data=await request('/rest/v1/rpc/acciones_qr_opciones',{method:'POST',body:{p_restaurant:projectId}});
        if(Array.isArray(data))fichas=data;
      }catch{/* El candidato de fichas es independiente del panel de mesa. */}
    }
    const windows=scanWindows(scans,now()),partial=(scans||[]).length>=SCAN_LIMIT;
    let rate=null;
    if(opinions){try{const messages=await opinions();if(messages)rate=opinionRate({codes,setting,scans,messages,now:now()})}catch{}}
    const retired=codes.filter(c=>c.retired_at);codes=codes.filter(c=>!c.retired_at);
    const patch=(c,body)=>request(`/rest/v1/restaurant_qr_codes?code=eq.${encodeURIComponent(c.code)}`,{method:'PATCH',body});
    const local=select(setting?.destination||'carta',false);local.setAttribute('aria-label','A dónde llevan los QR del local');
    local.onchange=async()=>{
      try{await request(`/rest/v1/restaurant_qr_settings?on_conflict=project_id`,{method:'POST',prefer:'resolution=merge-duplicates',
        body:{project_id:projectId,destination:local.value}});live.textContent='Destino del local guardado. Los QR impresos ya llevan ahí.';render()}
      catch{live.textContent='No se pudo guardar el destino.'}
    };
    const name=h('input',{type:'text',maxlength:'40','aria-label':'Nombre de la mesa',placeholder:'Mesa 1, Barra, Terraza 3…'});
    const add=h('form',{class:'rs-team__form'},name,h('button',{type:'submit',class:'rs-bill__ghost'},'Crear QR'));
    add.onsubmit=async e=>{e.preventDefault();const label=name.value.trim();
      if(!label){live.textContent='Pon un nombre a la mesa.';return}
      if(codes.some(c=>c.label===label)){live.textContent='Ya hay un QR con ese nombre.';return}
      try{await request('/rest/v1/restaurant_qr_codes',{method:'POST',body:{project_id:projectId,label}});live.textContent=`QR de «${label}» creado.`;render()}
      catch{live.textContent='No se pudo crear el QR.'}};
    const list=h('ul',{class:'rs-qr__list'});
    for(const c of codes){
      const own=select(c.destination,true);own.setAttribute('aria-label',`A dónde lleva el QR de ${c.label}`);
      const en=window.RestaurantIdiomas?.lang()==='en';
      for(const a of fichas)own.append(h('option',{value:'accion:'+a.slug},(en?'Event':'Acción')+' · '+a.titulo+' · '+a.sede));
      if(c.destination?.startsWith('accion:')){
        if(!fichas.some(a=>'accion:'+a.slug===c.destination))
          own.append(h('option',{value:c.destination,disabled:''},en?'Unavailable event':'Acción no disponible'));
        own.value=c.destination;
      }
      own.onchange=async()=>{
        try{await request(`/rest/v1/restaurant_qr_codes?code=eq.${encodeURIComponent(c.code)}`,{method:'PATCH',body:{destination:own.value||null}});
          c.destination=own.value||null;live.textContent=`«${c.label}» guardado.`}catch{own.value=c.destination||'';live.textContent='No se pudo guardar.'}};
      const img=h('div',{class:'rs-qr__img'});
      const show=h('button',{type:'button',class:'rs-bill__ghost'},'Ver QR');
      show.onclick=async()=>{
        try{const qr=await loadQr();const cv=qrCanvas(qr,printedUrl(origin,c.code,projectId),c.label);
          const a=h('a',{download:`qr-${c.label.replace(/[^\p{L}\p{N}]+/gu,'-')}.png`,href:cv.toDataURL('image/png'),class:'rs-bill__ghost'},'Descargar para imprimir');
          img.replaceChildren(cv,a)}catch{live.textContent='No se pudo generar el QR.'}};
      const url=printedUrl(origin,c.code,projectId),canNfc=typeof globalThis.NDEFReader==='function';
      const nfc=h('button',{type:'button',class:'rs-bill__ghost','data-qr-nfc':''},canNfc?'Grabar etiqueta NFC':'Copiar dirección para NFC');
      nfc.onclick=async()=>{
        if(!canNfc){try{await navigator.clipboard.writeText(url);live.textContent=`Dirección de «${c.label}» copiada: grábala con tu app de NFC.`}catch{live.textContent=url}return}
        live.textContent=`Acerca la etiqueta de «${c.label}» a la parte de atrás del móvil…`;
        const r=await nfcWrite(url);
        live.textContent=r.ok?`Etiqueta de «${c.label}» grabada: lleva al mismo sitio que su QR.`:NFC_MSG[r.reason]||NFC_MSG.failed};
      /* retirar no borra: el papel impreso sigue abriendo la carta y el nombre queda libre */
      const retire=h('button',{type:'button',class:'rs-bill__ghost','data-qr-retire':''},'Retirar mesa');
      retire.onclick=async()=>{
        try{await patch(c,{retired_at:new Date(now()).toISOString()});
          live.textContent=`«${c.label}» retirada. Su QR impreso sigue abriendo la carta.`;render()}
        catch{live.textContent='No se pudo retirar.'}};
      list.append(h('li',{'data-qr-code':c.code},h('strong',{},c.label),' ',
        h('span',{class:'rs-qr__count','data-qr-scans':''},scanText(windows[c.code],{partial})),own,show,nfc,retire,img));
    }
    const old=h('details',{'data-qr-retired':''},h('summary',{},`Mesas retiradas (${retired.length})`),
      h('ul',{},...retired.map(c=>{
        const back=h('button',{type:'button',class:'rs-bill__ghost'},'Recuperar');
        back.onclick=async()=>{
          if(codes.some(x=>x.label===c.label)){live.textContent=`Ya hay una mesa activa «${c.label}». Cámbiale el nombre antes.`;return}
          try{await patch(c,{retired_at:null});live.textContent=`«${c.label}» recuperada.`;render()}
          catch{live.textContent='No se pudo recuperar.'}};
        return h('li',{'data-qr-code':c.code},h('strong',{},c.label),' ',h('span',{class:'rs-qr__count','data-qr-scans':''},`${scanText(windows[c.code],{partial})} · abre la carta`),back);
      })));
    /* hoja A4 con todos los QR activos, en una pestaña aparte (si el navegador la bloquea, queda el enlace) */
    const sheetSlot=h('span',{});
    const sheet=codes.length?h('button',{type:'button',class:'rs-bill__ghost','data-qr-sheet':''},`Hoja A4 para imprimir (${codes.length} ${codes.length===1?'mesa':'mesas'})`):null;
    if(sheet)sheet.onclick=async()=>{
      try{const qr=await loadQr();
        let brand=null;const m=window.RestaurantMarca?.brand?.();if(m?.name)try{const M=await import('./marca-datos.mjs'),f=M.font(m.font);brand={name:m.name,accent:m.accent,stack:f.stack,weight:f.weight,face:M.face(f,origin+'/')}}catch{}
        const html=sheetHtml(sheetItems(qr,codes,{origin,projectId}),{brand,date:new Date(now()).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})});
        if(sheetUrl)URL.revokeObjectURL(sheetUrl);
        sheetUrl=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
        sheetSlot.replaceChildren(h('a',{href:sheetUrl,target:'_blank',class:'rs-bill__ghost','data-qr-sheet-link':''},'Abrir la hoja A4'));
        const w=window.open(sheetUrl,'_blank');
        live.textContent=w?'Hoja A4 abierta en otra pestaña. Imprímela al 100 %.':'El navegador no dejó abrir otra pestaña: pulsa «Abrir la hoja A4».'}
      catch{live.textContent='No se pudo preparar la hoja A4.'}};
    /* replaceChildren escribe «null» si le llega un hueco */
    box.replaceChildren(...[
      h('h3',{id:'rs-qr-title'},'QR de mesa'),
      h('p',{class:'rs-bill__lead'},'Un QR por mesa que no se reimprime: cambia a dónde lleva desde aquí. Si algo falla, abre la carta.'),
      h('label',{},'Todos los QR llevan a ',local),
      mesaFalta?h('div',{class:'rs-qr__pedir','data-qr-pedir':mesaFalta.length?'falta':'listo'},h('h4',{},'Pedir desde la mesa'),
        h('p',{},'Tu cliente elige, paga en su móvil y el pedido llega a cocina con el nombre de la mesa.'),
        mesaFalta.length?[h('p',{},'Para encenderlo te falta:'),h('ul',{},mesaFalta.map(k=>h('li',{},FALTA[k])))]:h('p',{},h('strong',{},'Todo listo.'),' ','Elige «Pantalla de mesa» como destino de tus QR.'),mesaFalta.rondas?rondas():null):null,
      add,codes.length?list:h('p',{},'Aún no hay QR de mesa.'),
      sheet?h('p',{class:'rs-qr__sheet'},sheet,' ',sheetSlot):null,
      partial?h('p',{class:'rs-bill__note','data-qr-scans-partial':''},`Hay más de ${SCAN_LIMIT.toLocaleString('es-ES')} escaneos en 30 días: las cifras por mesa son mínimos.`):null,
      retired.length?old:null,
      rate?h('p',{class:'rs-bill__note','data-qr-opinion-rate':''},rateText(rate)):null,
      codes.length?h('p',{class:'rs-bill__note','data-qr-nfc-note':''},typeof globalThis.NDEFReader==='function'
        ?'Cada mesa puede llevar también una etiqueta NFC con la misma dirección: cambiar el destino aquí vale para las dos.'
        :'Para grabar etiquetas NFC desde aquí hace falta Chrome en Android. En otro móvil, copia la dirección y grábala con una app de NFC.'):null,
      live].filter(Boolean));
  }
  render();
  return {render};
}
