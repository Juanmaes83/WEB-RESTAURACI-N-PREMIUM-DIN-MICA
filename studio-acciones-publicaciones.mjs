// AR18 · Programar el anuncio en las cuentas del local. La publicación manual no cambia.
const idiomas={
  'Programar el anuncio':'Schedule the announcement','Prepara antes la foto en «Publicar en redes». Aquí eliges la hora y las cuentas.':'Prepare the photo in “Publish to social” first. Here you choose the time and the accounts.',
  'Ensayo: nada sale a una red real.':'Trial: nothing goes to a real network.','No hay ninguna cuenta autorizada para publicar.':'There is no account authorised to publish.',
  'Sigue disponible la publicación manual.':'Manual publishing is still available.','No hay ninguna foto preparada para esta versión de la acción. Usa «Preparar publicación» y añade una foto.':'There is no photo ready for this version of the action. Use “Prepare post” and add a photo.',
  'Publicación preparada':'Prepared post','Fecha y hora del local':'Local date and time','No enviar':'Do not send','Publicar':'Publish','Subir como borrador':'Upload as draft',
  'Autorizo guardar una copia de esta imagen en el servidor hasta que se publique.':'I allow a copy of this image to be kept on the server until it is published.','Programar':'Schedule','Anuncio programado.':'Announcement scheduled.',
  'Preparando la imagen…':'Preparing the image…','Anuncios programados':'Scheduled announcements','Todavía no hay anuncios programados.':'No scheduled announcements yet.',
  'Enviar lo que toca ahora':'Send what is due now','En el ensayo este botón hace de reloj. Nada sale solo a su hora.':'In this trial the button acts as the clock. Nothing goes out by itself.','No toca ningún anuncio todavía.':'No announcement is due yet.','Envíos revisados.':'Sends processed.',
  'Programado':'Scheduled','Sin confirmar':'Unconfirmed','Publicado':'Published','Borrador subido':'Draft uploaded','No enviado':'Not sent','Detenido':'Stopped','Anulado':'Withdrawn',
  'Falta publicarlo desde la propia red.':'It still has to be published from the network itself.','La acción ha cambiado o ya no está abierta. Revisa el anuncio.':'The action has changed or is no longer open. Review the announcement.','Pasó su hora hace más de seis horas. Decide si todavía interesa.':'Its time passed more than six hours ago. Decide whether it is still useful.',
  'La cuenta ya no autoriza este envío.':'The account no longer allows this.','La copia de la imagen no coincide. Prográmalo de nuevo.':'The image copy does not match. Schedule it again.','La red pide esperar.':'The network asks to wait.','La red lo rechazó.':'The network rejected it.','No hubo conexión. No llegó a salir.':'No connection. It was not sent.',
  'La red no lo ha confirmado. Al comprobar, primero se le pregunta.':'The network has not confirmed it. Checking asks it first.',
  'Comprobar':'Check','Reintentar':'Retry','Anular':'Withdraw','Elige al menos una cuenta.':'Choose at least one account.','Marca la autorización para guardar la copia.':'Tick the box to allow the copy.',
  'Revisa la hora. Debe existir en el local, ser futura y anterior al fin de la acción.':'Check the time. It must exist locally, be in the future and before the action ends.','Ya hay otro anuncio en esa cuenta a esa hora.':'There is already another announcement on that account at that time.',
  'La acción ya no está abierta.':'The action is no longer open.','La red pide esperar. Inténtalo más tarde.':'The network asks to wait. Try later.','No se pudo completar. Lo guardado se conserva.':'Could not complete. What was saved is kept.','La publicación necesita texto, con un máximo de 2200 letras.':'The post needs text, up to 2200 characters.','Has llegado al máximo de anuncios de esta acción.':'You have reached the maximum announcements for this action.'
};
const estados={programada:'Programado',incierta:'Sin confirmar',confirmada:'Publicado',subida:'Borrador subido',fallida:'No enviado',detenida:'Detenido',cancelada:'Anulado'};
const motivos={accion:'La acción ha cambiado o ya no está abierta. Revisa el anuncio.',tarde:'Pasó su hora hace más de seis horas. Decide si todavía interesa.',permiso:'La cuenta ya no autoriza este envío.',copia:'La copia de la imagen no coincide. Prográmalo de nuevo.',limite:'La red pide esperar.',rechazo:'La red lo rechazó.',red:'No hubo conexión. No llegó a salir.'};
const errores={autoriza:'Marca la autorización para guardar la copia.',destinos:'Elige al menos una cuenta.',horaAnuncio:'Revisa la hora. Debe existir en el local, ser futura y anterior al fin de la acción.',duplicada:'Ya hay otro anuncio en esa cuenta a esa hora.',accionCerrada:'La acción ya no está abierta.',
  espera:'La red pide esperar. Inténtalo más tarde.',permiso:'La cuenta ya no autoriza este envío.',cuenta:'La cuenta ya no autoriza este envío.',copia:'La copia de la imagen no coincide. Prográmalo de nuevo.',texto:'La publicación necesita texto, con un máximo de 2200 letras.',tope:'Has llegado al máximo de anuncios de esta acción.'};
const estilo=`#studio .fs-acciones .ar-anuncios>fieldset{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;border:0;padding:0;margin:0}
#studio .fs-acciones .ar-anuncios h4{margin:12px 0 0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones label.ar-check{display:flex;align-items:center;justify-content:flex-start;gap:12px;min-height:44px}
#studio .fs-acciones label.ar-check input{flex:none;width:24px;height:24px;min-height:0;margin:0 0 0 2px}
#studio .fs-acciones .ar-cola{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#studio .fs-acciones .ar-cola li{display:grid;gap:6px;border:1px solid #ddd4c2;border-radius:10px;padding:12px;background:#fff;overflow-wrap:anywhere}
#studio .fs-acciones .ar-cola small{font-size:14px;color:#544d42}
#studio .fs-acciones .ar-cola li>div{display:flex;flex-wrap:wrap;gap:8px}#studio .fs-acciones .ar-cola li>div:empty{display:none}
#studio .fs-acciones :is(.ar-p-confirmada,.ar-p-subida){color:#1f6b45}#studio .fs-acciones :is(.ar-p-fallida,.ar-p-detenida,.ar-p-incierta){color:#a3421a}`;
export function anunciosStudio(I,request,a){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const btn=(key,onclick,props={})=>tr('button',key,{type:'button',onclick,...props});
  const cuerpo=el('fieldset',{}),aviso=el('p',{role:'status',tabIndex:-1}),main=el('details',{className:'ar-anuncios'},el('style',{textContent:estilo}),tr('summary','Programar el anuncio'),cuerpo,aviso);
  const ref={accionId:a.id,revision:a.revision},R=window.PublicarRedes,copias=new Map(),elegido={modos:{}};
  const abierta=['activa','programada'].includes(a.estado);
  let datos=null,piezas=[];
  const dice=(key,foco=true)=>{aviso.replaceChildren(tr('span',key));if(foco)aviso.focus()};
  const falla=r=>errores[r.reason]||'No se pudo completar. Lo guardado se conserva.';
  async function pedir(op,extra,mensaje){
    cuerpo.disabled=true;aviso.replaceChildren();
    const r=await request(op,op==='publicaciones'?{accionId:a.id}:{...ref,datos:extra});
    if(!main.isConnected)return r;
    cuerpo.disabled=false;
    if(r.ok&&r.items){datos={...datos,...r};pinta()}
    const key=r.ok?(typeof mensaje==='function'?mensaje(r):mensaje):falla(r);
    if(key)dice(key);
    return r;
  }
  // La foto vive en este navegador. Se compone el formato de cada red y se sube una copia autorizada.
  async function copia(pieza,red){
    const formato=R.formato(red,'foto'),clave=[pieza.id,pieza.cambiada,formato].join('/');
    if(copias.has(clave))return copias.get(clave);
    const {convertir}=await import('./accion-galeria.mjs');
    const imagen=await convertir((await R.haz(pieza,formato,{marca:window.RestaurantPublicarStudio?.ui?.marca?.()||{}})).blob);
    const r=await request('material',{...ref,datos:{pieza:pieza.id,formato}});
    if(!r.ok)throw Object.assign(Error(),{r});
    const envio=await fetch(r.url,{method:'PUT',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'image/jpeg'},body:imagen,signal:AbortSignal.timeout(60000)});
    if(!envio.ok)throw Error();
    copias.set(clave,r.material);
    return r.material;
  }
  async function programar(repite=false){
    const pieza=piezas.find(p=>p.id===elegido.pieza),destinos=datos.destinos.filter(d=>elegido.modos[d.cuenta]);
    if(!destinos.length)return dice('Elige al menos una cuenta.');
    if(!elegido.autoriza)return dice('Marca la autorización para guardar la copia.');
    cuerpo.disabled=true;dice('Preparando la imagen…',false);
    try{
      const envios=[];
      for(const d of destinos)envios.push({proveedor:d.proveedor,cuenta:d.cuenta,modo:elegido.modos[d.cuenta],material:await copia({...pieza,archivo:await R.archivo(pieza.id)},d.red)});
      const r=await pedir('programar',{hora:elegido.hora,texto:pieza.texto,autoriza:true,envios},'Anuncio programado.');
      // La copia anterior se borró al terminar sus envíos: se sube otra vez, una sola.
      if(!r.ok&&r.reason==='copia'){copias.clear();if(!repite)return programar(true)}
    }catch(e){if(main.isConnected){cuerpo.disabled=false;dice(falla(e.r||{}))}}
  }
  function pinta(){
    const hijos=[tr('p','Prepara antes la foto en «Publicar en redes». Aquí eliges la hora y las cuentas.'),tr('p','Ensayo: nada sale a una red real.')];
    if(!abierta)hijos.length=0;
    else if(!datos.destinos.length)hijos.push(tr('p','No hay ninguna cuenta autorizada para publicar.'),tr('p','Sigue disponible la publicación manual.'));
    else if(!piezas.length)hijos.push(tr('p','No hay ninguna foto preparada para esta versión de la acción. Usa «Preparar publicación» y añade una foto.'));
    else{
      const pieza=el('select',{name:'piezaAnuncio',onchange:()=>{elegido.pieza=pieza.value;propone();hora.value=elegido.hora}},...piezas.map(p=>new Option(p.nombre||p.titular,p.id)));
      const propone=()=>{const p=piezas.find(p=>p.id===elegido.pieza);elegido.hora=p.dia?p.dia+'T'+(p.hora||'12:00'):''};
      if(!elegido.pieza){elegido.pieza=piezas[0].id;propone()}
      pieza.value=elegido.pieza;
      const hora=el('input',{type:'datetime-local',name:'horaAnuncio',value:elegido.hora,onchange:()=>{elegido.hora=hora.value}});
      hijos.push(el('label',{},tr('span','Publicación preparada'),pieza),el('label',{},tr('span','Fecha y hora del local'),hora));
      for(const d of datos.destinos){
        const modo=el('select',{onchange:()=>{elegido.modos[d.cuenta]=modo.value}},tr('option','No enviar',{value:''}),
          ...(d.permisos.includes('publicar')?[tr('option','Publicar',{value:'publicar'})]:[]),...(d.permisos.includes('borrador')?[tr('option','Subir como borrador',{value:'borrador'})]:[]));
        modo.value=elegido.modos[d.cuenta]||'';
        hijos.push(el('label',{},el('span',{textContent:d.nombre}),modo));
      }
      const permiso=el('input',{type:'checkbox',name:'autorizaCopia',checked:!!elegido.autoriza,onchange:()=>{elegido.autoriza=permiso.checked}});
      hijos.push(el('label',{className:'ar-check'},permiso,tr('span','Autorizo guardar una copia de esta imagen en el servidor hasta que se publique.')),btn('Programar',()=>programar()));
    }
    hijos.push(tr('h4','Anuncios programados'));
    if(!datos.items.length)hijos.push(tr('p','Todavía no hay anuncios programados.'));
    else{
      if(abierta&&datos.items.some(x=>x.estado==='programada'))hijos.push(tr('p','En el ensayo este botón hace de reloj. Nada sale solo a su hora.'),
        btn('Enviar lo que toca ahora',()=>pedir('despachar',{},r=>r.hechas?'Envíos revisados.':'No toca ningún anuncio todavía.')));
      hijos.push(el('ul',{className:'ar-cola'},...datos.items.map(x=>{
        const causa=x.estado==='incierta'?'La red no lo ha confirmado. Al comprobar, primero se le pregunta.':x.estado==='subida'?'Falta publicarlo desde la propia red.':x.estado==='cancelada'?'':motivos[x.motivo];
        const acciones=el('div',{});
        if(x.estado==='incierta')acciones.append(btn('Comprobar',()=>pedir('reintentar',{id:x.id})));
        if(['fallida','detenida'].includes(x.estado)&&x.motivo!=='accion'&&x.motivo!=='copia')acciones.append(btn('Reintentar',()=>pedir('reintentar',{id:x.id})));
        if(['programada','fallida','detenida'].includes(x.estado))acciones.append(btn('Anular',()=>pedir('anular',{id:x.id})));
        return el('li',{},el('strong',{textContent:x.nombre}),el('span',{},tr('span',x.modo==='publicar'?'Publicar':'Subir como borrador'),' · '+new Date(x.instante).toLocaleString(I.lang(),{timeZone:a.zona,dateStyle:'medium',timeStyle:'short'})),
          tr('strong',estados[x.estado],{className:'ar-p-'+x.estado}),...(causa?[tr('small',causa)]:[]),acciones);
      })));
    }
    cuerpo.replaceChildren(...hijos);
  }
  main.ontoggle=async()=>{
    if(!main.open||datos)return;
    try{piezas=(await R?.lista()||[]).filter(p=>p.accionId===a.id&&p.accionVersion===a.revision&&p.finalidad!=='resultado'&&p.tipo==='foto'&&p.tiene)}catch{piezas=[]}
    await pedir('publicaciones');
  };
  return main;
}
