/* Studio · M03 · QR de mesa (en rama, sin fusionar). El dueño crea un QR por mesa, elige a dónde lleva
   (carta, opinión o club) para todo el local o para una mesa, y ve los escaneos de los últimos 30 días.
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
export async function enabled({projectId,fetchImpl=fetch}={}){
  try{const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:projectId,action:'qr-status'})});
    const d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}
}
export function countScans(rows){const out={};for(const r of rows||[])out[r.code]=(out[r.code]||0)+1;return out}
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
  const select=(value,withDefault)=>{
    const s=h('select',{});
    if(withDefault)s.append(h('option',{value:''},'Como todo el local'));
    for(const [k,v] of Object.entries(LABELS))s.append(h('option',{value:k},v));
    s.value=value||'';return s;
  };
  async function render(){
    let codes=[],setting=null,scans=[];
    try{
      [codes,[setting],scans]=await Promise.all([
        request(`/rest/v1/restaurant_qr_codes?select=code,label,destination,created_at,retired_at&project_id=eq.${pid}&order=created_at.asc`),
        request(`/rest/v1/restaurant_qr_settings?select=destination&project_id=eq.${pid}`),
        request(`/rest/v1/restaurant_qr_scans?select=code&project_id=eq.${pid}&scanned_at=gte.${new Date(now()-30*864e5).toISOString()}&limit=10000`)
      ]);
    }catch{box.replaceChildren(h('h3',{id:'rs-qr-title'},'QR de mesa'),h('p',{class:'rs-bill__lead'},'Los QR de mesa aún no están activados en este entorno.'));return}
    const counts=countScans(scans);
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
      own.onchange=async()=>{
        try{await request(`/rest/v1/restaurant_qr_codes?code=eq.${encodeURIComponent(c.code)}`,{method:'PATCH',body:{destination:own.value||null}});
          live.textContent=`«${c.label}» guardado.`}catch{live.textContent='No se pudo guardar.'}};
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
        h('span',{class:'rs-qr__count'},`${counts[c.code]||0} escaneos en 30 días`),own,show,nfc,retire,img));
    }
    const old=h('details',{'data-qr-retired':''},h('summary',{},`Mesas retiradas (${retired.length})`),
      h('ul',{},...retired.map(c=>{
        const back=h('button',{type:'button',class:'rs-bill__ghost'},'Recuperar');
        back.onclick=async()=>{
          if(codes.some(x=>x.label===c.label)){live.textContent=`Ya hay una mesa activa «${c.label}». Cámbiale el nombre antes.`;return}
          try{await patch(c,{retired_at:null});live.textContent=`«${c.label}» recuperada.`;render()}
          catch{live.textContent='No se pudo recuperar.'}};
        return h('li',{'data-qr-code':c.code},h('strong',{},c.label),' ',h('span',{class:'rs-qr__count'},`${counts[c.code]||0} escaneos en 30 días · abre la carta`),back);
      })));
    box.replaceChildren(
      h('h3',{id:'rs-qr-title'},'QR de mesa'),
      h('p',{class:'rs-bill__lead'},'Un QR por mesa que no se reimprime: cambia a dónde lleva desde aquí. Si algo falla, abre la carta.'),
      h('label',{},'Todos los QR llevan a ',local),
      add,codes.length?list:h('p',{},'Aún no hay QR de mesa.'),retired.length?old:null,
      rate?h('p',{class:'rs-bill__note','data-qr-opinion-rate':''},rateText(rate)):null,
      codes.length?h('p',{class:'rs-bill__note','data-qr-nfc-note':''},typeof globalThis.NDEFReader==='function'
        ?'Cada mesa puede llevar también una etiqueta NFC con la misma dirección: cambiar el destino aquí vale para las dos.'
        :'Para grabar etiquetas NFC desde aquí hace falta Chrome en Android. En otro móvil, copia la dirección y grábala con una app de NFC.'):null,
      live);
  }
  render();
  return {render};
}
