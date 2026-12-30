// AR17 · Responder a una palabra en los comentarios. Bandeja privada con el estado real de cada respuesta.
const idiomas={
  'Responder a los comentarios':'Reply to comments','Cuando alguien comente la palabra, recibirá un mensaje privado con el enlace a la página de esta acción. Una sola vez por comentario.':'When someone comments the word, they get a private message with the link to this action page. Once per comment.',
  'Comentar no inscribe a nadie. Cada persona participa en la página y acepta las bases.':'Commenting does not enter anyone. Each person enters on the page and accepts the terms.',
  'Cuenta y publicación':'Account and post','Palabra que activa la respuesta':'Word that triggers the reply','Mensaje':'Message','El enlace se añade solo al final.':'The link is added at the end automatically.',
  'Responder automáticamente':'Reply automatically','Guardar respuesta':'Save reply','Respuestas activadas.':'Replies turned on.','Respuestas apagadas.':'Replies turned off.',
  'Gracias por comentar. Aquí tienes las bases y la participación:':'Thanks for commenting. Here are the terms and the entry page:',
  'Probar con un comentario inventado':'Test with a made-up comment','Comentario de prueba':'Test comment','Probar':'Test',
  'Esta cuenta permite leer comentarios, pero no enviar mensajes.':'This account allows reading comments but not sending messages.','No hay ninguna cuenta autorizada para responder.':'There is no account authorised to reply.',
  'Ensayo: nadie recibe estos mensajes.':'Trial: nobody receives these messages.','Bandeja de respuestas':'Reply inbox','Todavía no hay respuestas.':'No replies yet.',
  'Pendiente de enviar':'Waiting to be sent','Aceptado por la red':'Accepted by the network','Sin confirmar':'Unconfirmed','No enviado':'Not sent','Comprobar':'Check','Reintentar':'Retry',
  'La red no confirmó este envío. Al comprobar, primero se le pregunta. Solo se repite si dice que no salió.':'The network did not confirm this message. Checking asks it first. It is only sent again if it says it did not go out.',
  'La red retiró el permiso.':'The network withdrew permission.','La red lo rechazó.':'The network rejected it.',
  'El comentario no contiene la palabra completa, o la acción no está abierta. No se envía nada.':'The comment does not contain the whole word, or the action is not open. Nothing is sent.',
  'Respuesta simulada aceptada.':'Simulated reply accepted.','Ese comentario ya tenía respuesta.':'That comment already had a reply.','La red no ha confirmado el envío.':'The network has not confirmed the message.',
  'La red ha rechazado el envío.':'The network rejected the message.','Ha pasado el tiempo que la red permite para responder, o la respuesta está apagada.':'The time the network allows for replying has passed, or the reply is off.',
  'No se pudo completar. Vuelve a intentarlo.':'Could not complete. Try again.','Escribe una sola palabra y un mensaje sin arrobas.':'Enter a single word and a message without at signs.',
  'La acción necesita página para tus clientes y estar abierta.':'The action needs a public page and must be open.','Activa primero la respuesta automática.':'Turn on the automatic reply first.'
};
const estados={pendiente:'Pendiente de enviar',enviado:'Aceptado por la red',incierto:'Sin confirmar',fallido:'No enviado'};
const resultados={enviado:'Respuesta simulada aceptada.',repetido:'Ese comentario ya tenía respuesta.',incierto:'La red no ha confirmado el envío.',fallido:'La red ha rechazado el envío.',
  sin_regla:'El comentario no contiene la palabra completa, o la acción no está abierta. No se envía nada.',fuera_ventana:'Ha pasado el tiempo que la red permite para responder, o la respuesta está apagada.',sin_permiso:'Esta cuenta permite leer comentarios, pero no enviar mensajes.'};
const errores={respuesta:'Escribe una sola palabra y un mensaje sin arrobas.',ficha:'La acción necesita página para tus clientes y estar abierta.',permiso:'Esta cuenta permite leer comentarios, pero no enviar mensajes.',regla:'Activa primero la respuesta automática.'};
export function respuestasStudio(I,request,a){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const campo=(key,input)=>el('label',{},tr('span',key),input);
  const btn=(key,onclick)=>tr('button',key,{type:'button',onclick});
  const cuerpo=el('fieldset',{}),aviso=el('p',{role:'status',tabIndex:-1}),main=el('details',{className:'ar-respuestas'},tr('summary','Responder a los comentarios'),cuerpo,aviso);
  let datos=null;
  const ref={accionId:a.id,revision:a.revision};
  async function pedir(op,extra,dice){
    cuerpo.disabled=true;aviso.replaceChildren();
    const r=await request(op,op==='mensajes'?{accionId:a.id}:{...ref,datos:extra});
    if(!main.isConnected)return;
    cuerpo.disabled=false;
    if(r.ok){datos={...r,cuentas:r.cuentas||datos?.cuentas||[]};pinta()}
    const key=r.ok?resultados[r.resultado]||dice:errores[r.reason]||'No se pudo completar. Vuelve a intentarlo.';
    if(key){aviso.replaceChildren(tr('span',key));aviso.focus()}
  }
  function pinta(){
    const opciones=datos.cuentas.flatMap(c=>c.publicaciones.map(p=>({...c,publicacion:p.id,titulo:c.nombre+' · '+p.nombre}))),regla=datos.regla;
    const hijos=[tr('p','Cuando alguien comente la palabra, recibirá un mensaje privado con el enlace a la página de esta acción. Una sola vez por comentario.'),tr('p','Comentar no inscribe a nadie. Cada persona participa en la página y acepta las bases.')];
    if(!opciones.length)hijos.push(tr('p','No hay ninguna cuenta autorizada para responder.'));
    else{
      const cuenta=el('select',{name:'cuentaRespuesta'},...opciones.map((o,i)=>new Option(o.titulo,i)));
      const actual=opciones.findIndex(o=>regla&&o.cuenta===regla.cuenta&&o.publicacion===regla.publicacion);
      if(actual>=0)cuenta.value=actual;
      const palabra=el('input',{name:'palabraRespuesta',maxLength:60,value:regla?.palabra||''}),mensaje=el('textarea',{name:'mensajeRespuesta',maxLength:300,rows:3,value:regla?.mensaje||I.t('Gracias por comentar. Aquí tienes las bases y la participación:')});
      const activa=el('input',{type:'checkbox',name:'respuestaActiva',checked:!!regla?.activa}),sin=tr('p','Esta cuenta permite leer comentarios, pero no enviar mensajes.');
      const permiso=()=>{sin.hidden=opciones[cuenta.value].permiso;activa.disabled=!opciones[cuenta.value].permiso;if(activa.disabled)activa.checked=false};
      cuenta.onchange=permiso;permiso();
      hijos.push(campo('Cuenta y publicación',cuenta),sin,campo('Palabra que activa la respuesta',palabra),campo('Mensaje',mensaje),tr('small','El enlace se añade solo al final.'),
        el('label',{className:'ar-check'},activa,tr('span','Responder automáticamente')),
        btn('Guardar respuesta',()=>{const o=opciones[cuenta.value];pedir('respuesta',{proveedor:o.proveedor,cuenta:o.cuenta,publicacion:o.publicacion,palabra:palabra.value.trim(),mensaje:mensaje.value,activa:activa.checked},activa.checked?'Respuestas activadas.':'Respuestas apagadas.')}));
      if(regla?.activa&&regla.proveedor==='ficticia'){
        const prueba=el('input',{name:'comentarioPrueba',maxLength:300});
        hijos.push(tr('h4','Probar con un comentario inventado'),tr('p','Ensayo: nadie recibe estos mensajes.'),campo('Comentario de prueba',prueba),btn('Probar',()=>prueba.value.trim()?pedir('probar',{texto:prueba.value}):prueba.focus()));
      }
    }
    hijos.push(tr('h4','Bandeja de respuestas'));
    if(!datos.bandeja.length)hijos.push(tr('p','Todavía no hay respuestas.'));
    else{
      const total=el('p',{});
      Object.entries(datos.resumen).forEach(([k,n],i)=>total.append(i?'  /  ':'',tr('span',estados[k]),' · '+n));
      hijos.push(total);
      if(datos.resumen.incierto)hijos.push(tr('p','La red no confirmó este envío. Al comprobar, primero se le pregunta. Solo se repite si dice que no salió.'));
      hijos.push(el('ul',{className:'ar-bandeja'},...datos.bandeja.map(m=>el('li',{},el('div',{},tr('strong',estados[m.estado],{className:'ar-m-'+m.estado}),el('small',{textContent:new Date(m.cambiado).toLocaleString(I.lang(),{timeZone:a.zona,dateStyle:'short',timeStyle:'short'})}),
        ...(m.motivo?[tr('small',m.motivo==='permiso'?'La red retiró el permiso.':'La red lo rechazó.')]:[])),...(m.estado==='enviado'?[]:[btn(m.estado==='incierto'?'Comprobar':'Reintentar',()=>pedir('revisar',{id:m.id}))])))));
    }
    cuerpo.replaceChildren(el('style',{textContent:'#studio .fs-acciones .ar-respuestas>fieldset{display:grid;gap:12px;border:0;padding:0;margin:0;min-width:0}#studio .fs-acciones .ar-respuestas h4{margin:12px 0 0;font:650 17px/1.3 system-ui;color:#211e18}#studio .fs-acciones label.ar-check{display:flex;align-items:center;justify-content:flex-start;gap:12px;min-height:44px}#studio .fs-acciones label.ar-check input{flex:none;width:24px;height:24px;min-height:0;margin:0 0 0 2px}#studio .fs-acciones .ar-bandeja{list-style:none;margin:0;padding:0;display:grid;gap:8px}#studio .fs-acciones .ar-bandeja li{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;border:1px solid #ddd4c2;border-radius:10px;padding:10px 12px;background:#fff}#studio .fs-acciones .ar-bandeja small{display:block;font-size:14px;color:#544d42}#studio .fs-acciones .ar-m-enviado{color:#1f6b45}#studio .fs-acciones .ar-m-fallido,#studio .fs-acciones .ar-m-incierto{color:#a3421a}'}),...hijos);
  }
  main.ontoggle=()=>{if(main.open&&!datos)pedir('mensajes')};
  return main;
}
