/* FICHA 33 — FOTOGRAFÍAS DESDE EL MÓVIL

   En Studio › Platos, junto a «Sustituir imagen orbital», el botón «Foto desde el móvil»
   abre un editor: hacer o elegir una foto, recortar a 1:1 (encuadre y zoom), corregir luz
   (brillo, contraste, saturación) y, si se quiere, retirar un fondo uniforme con vista
   previa antes de guardar.

   - Valida tipo (JPEG, PNG, WebP), peso (≤ 15 MB) y tamaño (lado corto ≥ 600 px).
   - CONSERVA EL ORIGINAL y LA FOTO ANTERIOR del plato en la Media Library
     (`RestaurantMedia.save`), y apunta sus referencias en `modules.photos.history[dishId]`.
   - Guardar publica por el MISMO camino que el Studio (`#dish-media`): con la Preview en la
     nube la imagen se sube a la nube y se abre desde otro ordenador; en local, en este
     navegador.
   - «Recuperar la anterior» vuelve a publicar la foto anterior por ese mismo camino.
   - Cancelar no toca nada: no se guarda ni se publica.

   Retirada de fondo: sólo fondos UNIFORMES (el color de las esquinas, con tolerancia).
   No usa ningún servicio externo (ficha 04). Recortes de fondo complejos quedan fuera.
*/
(() => {
  'use strict';
  const MAX_BYTES=15*1024*1024, MIN_SIDE=600, OUT=1200;
  const TYPES=['image/jpeg','image/png','image/webp'];

  /* ---------- puro ---------- */
  function validate({type,size,width,height}){
    const errors=[];
    if(!TYPES.includes(type))errors.push('Formato no admitido: usa JPEG, PNG o WebP.');
    if(!(size>0))errors.push('El archivo está vacío.');
    else if(size>MAX_BYTES)errors.push(`La foto pesa ${(size/1048576).toFixed(1)} MB; el máximo es 15 MB.`);
    if(width&&height&&Math.min(width,height)<MIN_SIDE)errors.push(`La foto mide ${width}×${height}; el lado corto debe tener al menos ${MIN_SIDE} px.`);
    return errors;
  }
  /* recorte cuadrado: zoom ≥ 1, ox/oy en [-1,1] desplazan dentro del margen disponible */
  function cropRect(w,h,zoom=1,ox=0,oy=0){
    const z=Math.max(1,Math.min(4,Number(zoom)||1));
    const side=Math.min(w,h)/z;
    const cl=v=>Math.max(-1,Math.min(1,Number(v)||0));
    const x=(w-side)/2+cl(ox)*(w-side)/2, y=(h-side)/2+cl(oy)*(h-side)/2;
    return {x:Math.round(x),y:Math.round(y),side:Math.round(side)};
  }
  const filter=({brightness=100,contrast=100,saturate=100}={})=>
    `brightness(${clampPct(brightness)}%) contrast(${clampPct(contrast)}%) saturate(${clampPct(saturate)}%)`;
  function clampPct(v){return Math.max(50,Math.min(150,Math.round(Number(v)||100)))}
  /* fondo uniforme: media de las 4 esquinas; los píxeles a distancia < tol pasan a transparentes.
     data: Uint8ClampedArray RGBA, w×h. Devuelve cuántos píxeles retiró. */
  function keyBackground(data,w,h,tol=40){
    const at=(x,y)=>{const i=(y*w+x)*4;return [data[i],data[i+1],data[i+2]]};
    const cs=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)];
    const bg=[0,1,2].map(k=>cs.reduce((s,c)=>s+c[k],0)/4);
    const t=Math.max(0,Math.min(255,Number(tol)||0));let n=0;
    for(let i=0;i<data.length;i+=4){
      const d=Math.hypot(data[i]-bg[0],data[i+1]-bg[1],data[i+2]-bg[2]);
      if(d<t){data[i+3]=0;n++}
      else if(d<t*1.4){data[i+3]=Math.min(data[i+3],Math.round(255*(d-t)/(t*.4)))}
    }
    return n;
  }
  const api={validate,cropRect,filter,keyBackground,MAX_BYTES,MIN_SIDE};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window==='undefined'||typeof document==='undefined')return;
  if(window.RestaurantPhotoEditor)return;

  /* ---------- navegador ---------- */
  const get=p=>{try{return window.RestaurantStudioConfig?.get?.(p)}catch{return undefined}};
  const set=(p,v)=>window.RestaurantStudioConfig?.set?.(p,v);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
  const currentDish=()=>{
    const items=[...document.querySelectorAll('#studio-dish-list .studio-dish-item')];
    const i=items.findIndex(b=>b.classList.contains('active'));
    return (get('dishes')||[])[i<0?0:i]||null;
  };
  const historyOf=id=>(get('modules.photos.history')||{})[id]||[];
  function pushHistory(id,entry){
    const all={...(get('modules.photos.history')||{})};
    all[id]=[...(all[id]||[]),entry].slice(-10);
    set('modules.photos.history',all);
  }
  /* publicar por el camino oficial del Studio */
  function publish(file){
    const input=document.getElementById('dish-media');
    if(!input)throw new Error('Falta el selector de imagen del plato.');
    const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  async function currentImageBlob(){
    const src=document.querySelector('#dish-media-preview img')?.src;
    if(!src)return null;
    try{const r=await fetch(src);return r.ok?await r.blob():null}catch{return null}
  }
  const loadImage=file=>new Promise((res,rej)=>{const u=URL.createObjectURL(file),img=new Image();img.onload=()=>res({img,url:u});img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('No se pudo leer la imagen.'))};img.src=u});

  let dlg=null,state=null;
  function style(){
    if(document.getElementById('pe-styles'))return;
    const s=el('style');s.id='pe-styles';s.textContent=`
#pe-dialog{width:min(560px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;border:0;border-radius:16px;padding:18px;background:#fffaf0;color:#242b22;font:15px system-ui}
#pe-dialog::backdrop{background:rgb(0 0 0 / .55)}
#pe-dialog h3{margin:0 0 6px;font-size:20px}#pe-dialog p{margin:6px 0}
#pe-dialog canvas{width:100%;aspect-ratio:1;border-radius:10px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/20px 20px;display:block}
#pe-dialog label{display:grid;grid-template-columns:110px 1fr;align-items:center;gap:8px;margin:6px 0}
#pe-dialog .pe-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
#pe-dialog button{font:inherit;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid #242b22;background:transparent;color:#242b22;cursor:pointer}
#pe-dialog button.pe-primary{background:#242b22;color:#fffaf0}#pe-dialog button:disabled{opacity:.45;cursor:not-allowed}
#pe-dialog .pe-error{color:#9b2c1a;font-weight:600}#pe-dialog .pe-check{grid-template-columns:auto 1fr}
.pe-open{margin:8px 8px 0 0}`;
    document.head.append(s);
  }
  function draw(){
    if(!state?.img)return;
    const c=dlg.querySelector('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
    const {img}=state,r=cropRect(img.naturalWidth,img.naturalHeight,state.zoom,state.ox,state.oy);
    c.width=c.height=state.preview?480:OUT;
    ctx.clearRect(0,0,c.width,c.height);ctx.filter=filter(state);
    ctx.drawImage(img,r.x,r.y,r.side,r.side,0,0,c.width,c.height);ctx.filter='none';
    if(state.bg){const d=ctx.getImageData(0,0,c.width,c.height);state.removed=keyBackground(d.data,c.width,c.height,state.tol);ctx.putImageData(d,0,0)}
  }
  async function render(){return new Promise(res=>{state.preview=false;draw();const c=dlg.querySelector('canvas');c.toBlob(b=>{state.preview=true;draw();res(b)},state.bg?'image/png':'image/jpeg',.9)})}

  function build(){
    style();
    dlg=el('dialog');dlg.id='pe-dialog';dlg.setAttribute('aria-labelledby','pe-title');
    const title=el('h3','','Foto desde el móvil');title.id='pe-title';
    const dish=el('p');dish.dataset.peDish='';
    const file=el('input');file.type='file';file.accept=TYPES.join(',');file.setAttribute('capture','environment');file.dataset.peFile='';
    const err=el('p','pe-error');err.dataset.peError='';err.setAttribute('role','alert');
    const canvas=el('canvas');canvas.setAttribute('aria-label','Vista previa del recorte');
    const ctl=el('div');ctl.dataset.peControls='';ctl.hidden=true;
    const slider=(label,key,min,max,step,val)=>{const l=el('label');const i=el('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;i.dataset.pe=key;i.oninput=()=>{state[key]=Number(i.value);draw()};l.append(el('span','',label),i);return l};
    const bgL=el('label','pe-check');const bg=el('input');bg.type='checkbox';bg.dataset.pe='bg';bg.onchange=()=>{state.bg=bg.checked;draw()};bgL.append(bg,el('span','','Retirar fondo uniforme (vista previa)'));
    ctl.append(slider('Zoom','zoom',1,3,.05,1),slider('Horizontal','ox',-1,1,.05,0),slider('Vertical','oy',-1,1,.05,0),
      slider('Brillo','brightness',50,150,1,100),slider('Contraste','contrast',50,150,1,100),slider('Saturación','saturate',50,150,1,100),bgL,slider('Tolerancia','tol',5,120,1,40));
    const status=el('p');status.dataset.peStatus='';status.setAttribute('aria-live','polite');
    const row=el('div','pe-row');
    const save=el('button','pe-primary','Guardar y publicar');save.type='button';save.dataset.peSave='';save.disabled=true;
    const cancel=el('button','','Cancelar');cancel.type='button';cancel.dataset.peCancel='';
    const restore=el('button','','Recuperar la anterior');restore.type='button';restore.dataset.peRestore='';
    row.append(save,cancel,restore);
    dlg.append(title,dish,file,err,canvas,ctl,row,status);
    document.body.append(dlg);

    file.onchange=async()=>{
      err.textContent='';save.disabled=true;ctl.hidden=true;
      const f=file.files?.[0];if(!f)return;
      let errors=validate({type:f.type,size:f.size});
      if(errors.length){err.textContent=errors.join(' ');return}
      try{
        const {img,url}=await loadImage(f);
        errors=validate({type:f.type,size:f.size,width:img.naturalWidth,height:img.naturalHeight});
        if(errors.length){URL.revokeObjectURL(url);err.textContent=errors.join(' ');return}
        if(state.url)URL.revokeObjectURL(state.url);
        Object.assign(state,{img,url,file:f});ctl.hidden=false;save.disabled=false;draw();
        status.textContent=`Original de ${img.naturalWidth}×${img.naturalHeight}. Ajusta y guarda; el original se conserva.`;
      }catch(e){err.textContent=e.message}
    };
    cancel.onclick=()=>close('cancelada');
    dlg.addEventListener('cancel',()=>{state&&(state.closedBy='cancelada')});
    save.onclick=async()=>{
      const d=currentDish();if(!d||!state.file)return;
      save.disabled=true;status.textContent='Guardando…';
      try{
        const at=Date.now(),M=window.RestaurantMedia;
        const prev=await currentImageBlob();
        const entry={at:new Date(at).toISOString().slice(0,16),orig:null,prev:null,edited:null};
        if(M?.save){
          entry.orig=`photo33:${d.id}:orig:${at}`;await M.save(entry.orig,state.file);
          if(prev){entry.prev=`photo33:${d.id}:prev:${at}`;await M.save(entry.prev,new File([prev],`anterior-${d.id}`,{type:prev.type||'image/jpeg'}))}
        }
        const blob=await render();
        const out=new File([blob],`${d.id}-movil.${state.bg?'png':'jpg'}`,{type:blob.type});
        if(M?.save){entry.edited=`photo33:${d.id}:edit:${at}`;await M.save(entry.edited,out)}
        pushHistory(d.id,entry);
        publish(out);
        close('guardada');
      }catch(e){save.disabled=false;err.textContent=e.message||'No se pudo guardar.'}
    };
    restore.onclick=async()=>{
      const d=currentDish();if(!d)return;
      const last=[...historyOf(d.id)].reverse().find(e=>e.prev);
      if(!last){status.textContent='No hay una foto anterior guardada para este plato.';return}
      const rec=await window.RestaurantMedia?.load?.(last.prev);
      const blob=rec?.blob||rec?.file||(rec instanceof Blob?rec:null);
      if(!blob){status.textContent='La foto anterior no está en este navegador.';return}
      publish(new File([blob],`${d.id}-anterior`,{type:blob.type||'image/jpeg'}));
      close('restaurada');
    };
  }
  function open(){
    if(!dlg)build();
    const d=currentDish();
    state={zoom:1,ox:0,oy:0,brightness:100,contrast:100,saturate:100,bg:false,tol:40,preview:true,img:null,file:null,url:null};
    dlg.querySelectorAll('input[type=range]').forEach(i=>{i.value=state[i.dataset.pe]});
    dlg.querySelector('[data-pe=bg]').checked=false;
    dlg.querySelector('[data-pe-file]').value='';
    dlg.querySelector('[data-pe-controls]').hidden=true;
    dlg.querySelector('[data-pe-save]').disabled=true;
    dlg.querySelector('[data-pe-error]').textContent='';
    dlg.querySelector('[data-pe-status]').textContent=historyOf(d?.id).some(e=>e.prev)?'Hay una foto anterior guardada.':'';
    dlg.querySelector('[data-pe-dish]').textContent=d?`Plato: ${d.name}`:'Elige un plato en la lista.';
    const c=dlg.querySelector('canvas');c.getContext('2d').clearRect(0,0,c.width,c.height);
    dlg.showModal();
    document.documentElement.dataset.photoEditor='open';
  }
  function close(why){
    if(state?.url)URL.revokeObjectURL(state.url);
    dlg?.close();document.documentElement.dataset.photoEditor=why||'cerrada';
  }
  function install(){
    const label=document.getElementById('dish-media')?.closest('label');
    if(!label)return false;
    if(document.querySelector('[data-pe-open]'))return true;
    const b=el('button','upload-btn pe-open','Foto desde el móvil (recortar y ajustar)');b.type='button';b.dataset.peOpen='';b.onclick=open;
    style();label.after(b);
    document.documentElement.dataset.photoEditorStudio='ready';
    return true;
  }
  const timer=setInterval(()=>{if(install())clearInterval(timer)},200);setTimeout(()=>clearInterval(timer),30000);
  window.RestaurantPhotoEditor=Object.freeze({...api,open,close,history:historyOf});
})();
