// AR19 · Conversaciones de las acciones para quien atiende. El texto de cada persona se pinta siempre como texto.
const idiomas={'Esta persona ha escrito demasiado seguido. Espera unos minutos.':'This person has written too often in a row. Wait a few minutes.',
  'Conversaciones de las acciones':'Action conversations','Ensayo: nadie recibe estos mensajes.':'Trial: nobody receives these messages.','Todavía no hay conversaciones.':'No conversations yet.',
  'Abiertas':'Open','Resuelta':'Resolved','Abierta':'Open','La llevas tú':'Assigned to you','La lleva otra persona':'Assigned to someone else','Sin asignar':'Unassigned','Volver a las conversaciones':'Back to conversations',
  'Asignármela':'Assign to me','Soltar':'Release','Marcar resuelta':'Mark as resolved','Reabrir':'Reopen','Acción relacionada':'Related action','Ninguna':'None','Guardar relación':'Save link',
  'Respuesta':'Reply','Responder':'Reply','Copiar borrador':'Copy draft','Borrador copiado. No se ha enviado nada.':'Draft copied. Nothing has been sent.','Selecciona el texto y cópialo.':'Select the text and copy it.',
  'La cuenta no está conectada. Copia el borrador y envíalo tú desde la red.':'The account is not connected. Copy the draft and send it yourself from the network.',
  'Persona':'Person','Restaurante':'Restaurant','Aviso de premio':'Prize notice','Mensaje comercial':'Marketing message',
  'Esperando en la cola':'Waiting in the queue','Aceptado en el ensayo':'Accepted in the trial','Entregado':'Delivered','Leído':'Read','Sin confirmar':'Unconfirmed','No enviado':'Not sent','Detenido':'Stopped',
  'Pidió la baja.':'They opted out.','No tiene permiso comercial.':'No marketing permission.','La red retiró el permiso de la cuenta.':'The network withdrew the account permission.','La red lo rechazó.':'The network rejected it.',
  'No se pudo consultar la red.':'The network could not be reached.','Pasó el tiempo que la red permite para contestar.':'The time the network allows for replying has passed.','El premio ya no está pendiente.':'The prize is no longer pending.',
  'Comprobar':'Check','Reintentar':'Retry','Mensajes comerciales':'Marketing messages','Permiso vigente en este canal.':'Current permission on this channel.','Esta persona pidió la baja. No se le envían promociones.':'This person opted out. They get no promotions.',
  'Sin permiso para promociones. Contestar a su consulta sí está permitido.':'No permission for promotions. Answering their question is allowed.','Dónde y cuándo dio su permiso':'Where and when they gave permission','Anotar permiso':'Record permission','Anotar baja':'Record opt-out',
  'Promoción':'Promotion','Dejar en la cola':'Add to queue','Se añade cómo darse de baja. Al salir se vuelve a comprobar el permiso.':'Opt-out instructions are added. Permission is checked again when it goes out.','Enviar los comerciales en espera':'Send waiting marketing messages',
  'Escribir como un cliente inventado':'Write as a made-up customer','Sede':'Location','Nombre inventado':'Made-up name','Mensaje':'Message','Recibir en el ensayo':'Receive in the trial','Permiso anotado.':'Permission recorded.','Baja anotada.':'Opt-out recorded.',
  'La cola se ha revisado.':'The queue has been processed.','En la cola. Todavía no ha salido.':'Queued. It has not gone out yet.','No se pudo completar. Vuelve a intentarlo.':'Could not complete. Try again.','No tienes permiso para esta operación.':'You lack permission for this action.',
  'Esta conversación ya no está disponible.':'This conversation is no longer available.','Usa minúsculas, números o guiones en el nombre.':'Use lowercase letters, numbers or hyphens in the name.','Actualizar conversaciones':'Refresh conversations','comercial en espera':'marketing message waiting'
};
const estados={pendiente:'Esperando en la cola',enviado:'Aceptado en el ensayo',entregado:'Entregado',leido:'Leído',incierto:'Sin confirmar',fallido:'No enviado',retenido:'Detenido'};
const motivos={baja:'Pidió la baja.',sin_permiso:'No tiene permiso comercial.',permiso:'La red retiró el permiso de la cuenta.',rechazo:'La red lo rechazó.',red:'No se pudo consultar la red.',ventana:'Pasó el tiempo que la red permite para contestar.',premio:'El premio ya no está pendiente.'};
const errores={freno:'Esta persona ha escrito demasiado seguido. Espera unos minutos.',sin_permiso:'No tiene permiso comercial.',baja:'Esta persona pidió la baja. No se le envían promociones.',datos:'Usa minúsculas, números o guiones en el nombre.',conversacion:'Esta conversación ya no está disponible.',role:'No tienes permiso para esta operación.'};
const estilo=`
#studio .fs-acciones .ar-atencion h4{margin:14px 0 0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-atencion .ar-hilos{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#studio .fs-acciones .ar-atencion .ar-hilos button{display:grid;gap:4px;width:100%;text-align:left;justify-content:stretch;justify-items:start;background:#fff;border-radius:10px;padding:12px 14px}
#studio .fs-acciones .ar-atencion .ar-hilos strong,#studio .fs-acciones .ar-atencion .ar-texto{overflow-wrap:anywhere;min-width:0}
#studio .fs-acciones .ar-atencion .ar-hilos span.ar-ultimo{font-weight:400;overflow-wrap:anywhere}
#studio .fs-acciones .ar-atencion small{font-size:14px;color:#544d42;font-weight:400}
#studio .fs-acciones .ar-atencion .ar-charla{list-style:none;margin:0;padding:0;display:grid;gap:10px}
#studio .fs-acciones .ar-atencion .ar-charla li{max-width:min(100%,560px);display:grid;gap:6px;padding:12px 14px;border:1px solid #ddd4c2;border-radius:12px;background:#fff;justify-self:start;justify-items:start}
#studio .fs-acciones .ar-atencion .ar-charla li.ar-sale{justify-self:end;background:#e9f0ea;border-color:#c4d6c9}
#studio .fs-acciones .ar-atencion .ar-texto{white-space:pre-wrap}
#studio .fs-acciones .ar-atencion .ar-mal{color:#a3421a}
#studio .fs-acciones .ar-atencion .ar-acciones{display:flex;flex-wrap:wrap;gap:8px}`;
export function atencionStudio(I,request,sedes,parada=false){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos.filter(Boolean));return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const campo=(key,input)=>el('label',{},tr('span',key),input);
  const btn=(key,onclick,className='')=>tr('button',key,{type:'button',onclick,className});
  const lugares=sedes.filter(s=>s.entregar),zona=id=>sedes.find(s=>s.id===id)?.timezone;
  const fecha=(v,sede)=>new Date(v).toLocaleString(I.lang(),{timeZone:zona(sede),dateStyle:'short',timeStyle:'short'});
  const cuerpo=el('div',{className:'ar-list'}),aviso=el('p',{role:'status',tabIndex:-1});
  const main=el('details',{className:'ar-atencion'},el('style',{textContent:estilo}),tr('summary','Conversaciones de las acciones'),el('div',{className:'ar-list'},aviso,cuerpo));
  let cargado=false;
  const decir=key=>{aviso.replaceChildren(...(key?[tr('span',key)]:[]));if(key)aviso.focus()};
  async function pedir(op,datos,dice){
    cuerpo.inert=true;aviso.replaceChildren();
    const r=await request(op,datos?{datos}:{});
    if(!main.isConnected)return;
    cuerpo.inert=false;
    if(r.ok){cargado=true;if(r.conversacion)charla(r);else lista(r)}
    const key=r.ok?dice:errores[r.reason]||'No se pudo completar. Vuelve a intentarlo.';
    if(key)decir(key);
    return r.ok;
  }
  function lista({items}){
    const hijos=[tr('p','Ensayo: nadie recibe estos mensajes.'),btn('Actualizar conversaciones',()=>pedir('atencion'))];
    if(!items.length)hijos.push(tr('p','Todavía no hay conversaciones.'));
    else hijos.push(el('ul',{className:'ar-hilos'},...items.map(c=>{
      const b=el('button',{type:'button',onclick:async()=>{if(await pedir('atencion',{id:c.id}))cuerpo.querySelector('h4').focus()}},el('strong',{textContent:c.nombre||c.id.slice(0,8)}),
        c.accion&&el('small',{textContent:c.accion}),el('span',{className:'ar-ultimo',textContent:c.ultimo||''}),
        el('small',{},tr('span',c.estado==='resuelta'?'Resuelta':'Abierta'),' · ',tr('span',c.asignada==='mia'?'La llevas tú':c.asignada?'La lleva otra persona':'Sin asignar'),' · '+fecha(c.cambiado,c.sede)));
      if(c.espera)b.append(el('small',{className:'ar-mal'},c.espera+' ',tr('span','comercial en espera')));
      return el('li',{},b);
    })));
    if(!parada&&lugares.some(s=>s.ver)&&items.some(c=>c.espera))hijos.push(btn('Enviar los comerciales en espera',()=>pedir('atender',{paso:'pendientes'},'La cola se ha revisado.'),'ar-main'));
    const sede=el('select',{name:'sedeEnsayo'},...lugares.map(s=>new Option(s.name,s.id))),nombre=el('input',{name:'clienteEnsayo',maxLength:40,value:'marta'}),texto=el('textarea',{name:'textoEnsayo',maxLength:500,rows:2});
    if(!parada)hijos.push(el('details',{},tr('summary','Escribir como un cliente inventado'),el('div',{className:'ar-list'},campo('Sede',sede),campo('Nombre inventado',nombre),campo('Mensaje',texto),
      btn('Recibir en el ensayo',()=>texto.value.trim()?pedir('atender',{paso:'simular',locationId:sede.value,contacto:nombre.value.trim(),texto:texto.value}):texto.focus()))));
    cuerpo.replaceChildren(...hijos);
  }
  function charla({conversacion:c,conectada}){
    const hacer=(paso,extra={},dice)=>pedir('atender',{paso,id:c.id,...extra},dice);
    const titulo=el('h4',{textContent:c.nombre||c.id.slice(0,8),tabIndex:-1});
    const hijos=[btn('Volver a las conversaciones',()=>pedir('atencion')),titulo,
      el('p',{},tr('span',c.estado==='resuelta'?'Resuelta':'Abierta'),' · ',tr('span',c.asignada==='mia'?'La llevas tú':c.asignada?'La lleva otra persona':'Sin asignar')),
      el('div',{className:'ar-acciones'},c.asignada==='mia'?btn('Soltar',()=>hacer('soltar')):btn('Asignármela',()=>hacer('asignar')),c.estado==='resuelta'?btn('Reabrir',()=>hacer('reabrir')):btn('Marcar resuelta',()=>hacer('resolver')))];
    const relacion=el('select',{name:'accionConversacion'},tr('option','Ninguna',{value:''}),...c.acciones.map(a=>new Option(a.titulo,a.id)));
    relacion.value=c.accionId||'';
    hijos.push(campo('Acción relacionada',relacion),btn('Guardar relación',()=>hacer('vincular',{accion:relacion.value||null})));
    hijos.push(el('ul',{className:'ar-charla'},...c.mensajes.map(m=>{
      const sale=m.sentido==='sale';
      const li=el('li',{className:sale?'ar-sale':''},el('small',{},tr('strong',sale?m.finalidad==='premio'?'Aviso de premio':m.finalidad==='comercial'?'Mensaje comercial':'Restaurante':'Persona'),' · '+fecha(m.fecha,c.sede)),el('div',{className:'ar-texto',textContent:m.texto}));
      if(sale){
        const mal=['incierto','fallido','retenido'].includes(m.estado);
        li.append(el('small',{className:mal?'ar-mal':''},tr('strong',estados[m.estado]),...(m.motivo?[' · ',tr('span',motivos[m.motivo])]:[])));
        if((mal||m.estado==='pendiente'&&m.finalidad!=='comercial')&&m.motivo!=='premio'&&(m.finalidad!=='comercial'||c.gestiona&&c.comercial&&!parada))li.append(btn(m.estado==='incierto'?'Comprobar':'Reintentar',()=>hacer('repetir',{aviso:m.id})));
      }
      return li;
    })));
    const texto=el('textarea',{name:'respuestaConversacion',maxLength:1000,rows:3});
    const copiar=async()=>{
      if(!texto.value.trim())return texto.focus();
      try{await navigator.clipboard.writeText(texto.value);decir('Borrador copiado. No se ha enviado nada.')}catch{texto.select();aviso.replaceChildren(tr('span','Selecciona el texto y cópialo.'))}
    };
    hijos.push(campo('Respuesta',texto));
    if(!conectada)hijos.push(tr('p','La cuenta no está conectada. Copia el borrador y envíalo tú desde la red.'));
    hijos.push(el('div',{className:'ar-acciones'},conectada&&btn('Responder',()=>texto.value.trim()?hacer('responder',{texto:texto.value}):texto.focus(),'ar-main'),btn('Copiar borrador',copiar)));
    if(c.gestiona&&!parada){
      hijos.push(tr('h4','Mensajes comerciales'),tr('p',c.comercial?'Permiso vigente en este canal.':c.baja?'Esta persona pidió la baja. No se le envían promociones.':'Sin permiso para promociones. Contestar a su consulta sí está permitido.'));
      if(c.comercial){
        const promo=el('textarea',{name:'promoConversacion',maxLength:900,rows:3});
        hijos.push(campo('Promoción',promo),tr('small','Se añade cómo darse de baja. Al salir se vuelve a comprobar el permiso.'),
          el('div',{className:'ar-acciones'},btn('Dejar en la cola',()=>promo.value.trim()?hacer('comercial',{texto:promo.value,idioma:I.lang()==='en'?'en':'es'},'En la cola. Todavía no ha salido.'):promo.focus()),btn('Anotar baja',()=>hacer('baja',{},'Baja anotada.'))));
      }else{
        const prueba=el('input',{name:'pruebaPermiso',maxLength:300});
        hijos.push(campo('Dónde y cuándo dio su permiso',prueba),btn('Anotar permiso',()=>prueba.value.trim()?hacer('permiso',{prueba:prueba.value},'Permiso anotado.'):prueba.focus()));
      }
    }
    cuerpo.replaceChildren(...hijos);
  }
  main.ontoggle=()=>{if(main.open&&!cargado)pedir('atencion')};
  return main;
}
