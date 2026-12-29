// AR10 · Premios en Studio: preparar un código, pasar al suplente y entregar en el mostrador. No envía avisos.
const idiomas={
  'Premios y entrega':'Prizes and handover','Premio':'Prize','Por entregar':'To hand over','Entregado':'Handed over','Plazo vencido':'Deadline passed',
  'Sin adjudicar':'Unassigned','Referencia':'Reference','Reclamar antes del':'Claim before','Entregado el':'Handed over on',
  'Código activo hasta':'Code valid until','Formulario de la web':'Website form',
  'No quedan suplentes. Este premio queda sin adjudicar.':'No alternates left. This prize remains unassigned.',
  'Si participó con su cuenta, puede ver su resultado y su código en la página de la acción.':'If they entered with their account, they can see their result and code on the event page.',
  'Avisar por mensaje':'Notify by message','Aviso aceptado en el ensayo. Nadie lo recibe.':'Notice accepted in the trial. Nobody receives it.','La red no ha confirmado el aviso. Míralo en Conversaciones.':'The network has not confirmed the notice. Check it under Conversations.',
  'El aviso no ha salido. Míralo en Conversaciones.':'The notice did not go out. Check it under Conversations.','No hay una cuenta conectada para avisar. Prepara el código y copia el mensaje.':'There is no connected account to notify them. Prepare the code and copy the message.',
  'Preparar código':'Prepare code','Cómo has comprobado su identidad':'How you checked their identity',
  'Por ejemplo: respondió desde la misma cuenta de Instagram.':'For example: replied from the same Instagram account.',
  'Crear código nuevo':'Create new code','El código anterior deja de servir. Este solo se muestra ahora.':'Any earlier code stops working. This one is shown only now.',
  'Mensaje privado para copiar':'Private message to copy','Copiar mensaje':'Copy message','Mensaje copiado.':'Message copied.',
  'Selecciona el texto y cópialo.':'Select the text and copy it.',
  'Pasar al suplente':'Move to alternate','Causa':'Reason type','Renuncia':'Declined','No reclamó a tiempo':'Did not claim in time','No cumple las bases':'Does not meet the terms',
  'Motivo':'Reason','Se retira el premio a esta persona y pasa al siguiente suplente, sin otro sorteo. No se puede deshacer.':'This person loses the prize and it goes to the next alternate, with no new draw. This cannot be undone.',
  'Sí, pasar al suplente':'Yes, move to alternate','Volver':'Go back','Historial del premio':'Prize history','Trabajando…':'Working…',
  'Adjudicado':'Awarded','Asciende el suplente':'Alternate promoted','Código preparado':'Code prepared',
  'Entregar un premio':'Hand over a prize','Escribe el código que te enseña el ganador.':'Enter the code the winner shows you.','Código de recogida':'Pickup code','Sede':'Location',
  'Comprobar código':'Check code','Confirmar entrega':'Confirm handover','Comprueba que es esta persona antes de entregar.':'Check this is the right person before handing over.',
  'Premio entregado.':'Prize handed over.','Ese código no sirve. Pide uno nuevo.':'That code does not work. Ask for a new one.',
  'El código ha caducado. Pide uno nuevo.':'The code has expired. Ask for a new one.','Este premio se recoge en otra sede.':'This prize is collected at another location.',
  'Este premio ya se entregó.':'This prize has already been handed over.','El plazo para reclamar ha terminado. Pasa al suplente.':'The claim period is over. Move to the alternate.',
  'El plazo para reclamar sigue abierto.':'The claim period is still open.','Escribe el motivo.':'Enter the reason.',
  'El premio ha cambiado. Recarga la versión guardada.':'The prize has changed. Reload the saved version.','No tienes permiso para esta operación.':'You lack permission for this action.',
  'Sin respuesta. Repite la operación.':'No response. Try again.','Vuelve a iniciar sesión.':'Sign in again.'
};
const errores={canal:'No hay una cuenta conectada para avisar. Prepara el código y copia el mensaje.',codigo:'Ese código no sirve. Pide uno nuevo.',codigo_vencido:'El código ha caducado. Pide uno nuevo.',otra_sede:'Este premio se recoge en otra sede.',
  entregada:'Este premio ya se entregó.',premio_vencido:'El plazo para reclamar ha terminado. Pasa al suplente.',premio_vigente:'El plazo para reclamar sigue abierto.',
  motivo:'Escribe el motivo.',401:'Vuelve a iniciar sesión.',403:'No tienes permiso para esta operación.',409:'El premio ha cambiado. Recarga la versión guardada.'};
const tipos={adjudicada:'Adjudicado',ascendida:'Asciende el suplente',codigo:'Código preparado',renuncia:'Renuncia',vencida:'No reclamó a tiempo',
  descartada:'No cumple las bases',entregada:'Entregado',sin_adjudicar:'Sin adjudicar'};
const estilo=`
#studio .fs-acciones .ar-premios{border:1px solid #c6bda9;border-radius:14px;background:#fffdf6;padding:18px;gap:14px}
#studio .fs-acciones .ar-premios h3{margin:0;font:650 20px/1.25 system-ui;color:#211e18}
#studio .fs-acciones .ar-premio{border:1px solid #ddd4c2;border-radius:10px;padding:14px;background:#fff}
#studio .fs-acciones .ar-premio small{font-size:14px;color:#544d42}
#studio .fs-acciones .ar-premio>header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
#studio .fs-acciones .ar-premio>header strong{font:650 17px/1.3 system-ui;min-width:0}
#studio .fs-acciones .ar-chip{padding:4px 10px;border-radius:20px;font:600 14px/1.4 system-ui;background:#f3e3bd;color:#453307}
#studio .fs-acciones .ar-chip.ar-ok{background:#dcebe1;color:#174f33}
#studio .fs-acciones .ar-chip.ar-mal{background:#f6ddd3;color:#7a2c10}
#studio .fs-acciones .ar-paso{border-left:4px solid #1f6b45;padding-left:14px}
#studio .fs-acciones .ar-paso.ar-riesgo{border-color:#a3421a}
#studio .fs-acciones .ar-codigo{font:650 24px/1.2 ui-monospace,monospace;letter-spacing:.04em;text-align:center;background:#f3eee2;border-radius:10px;padding:14px 6px}
#studio .fs-acciones .ar-premios input.ar-lector{font:600 20px/1.3 ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase}
`;
function taller(I){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  return {el,tr,btn:(key,onclick,className='')=>tr('button',key,{onclick,type:'button',className}),
    campo:(key,input)=>el('label',{},tr('span',key),input),
    fecha:(v,timeZone)=>new Date(v).toLocaleString(I.lang(),{timeZone,dateStyle:'medium',timeStyle:'short'}),
    fallo:r=>errores[r.reason]||errores[r.status]||'Sin respuesta. Repite la operación.'};
}

export function premiosStudio(I,request,a,sede,lista,recargar,avisos=false,publica=true){
  const {el,tr,btn,campo,fecha,fallo}=taller(I);
  const main=el('section',{className:'ar-list ar-premios',tabIndex:-1},el('style',{textContent:estilo}));
  const titulo=tr('h3','Premios y entrega',{id:'ar-premios-titulo'});
  main.setAttribute('aria-labelledby',titulo.id);
  main.append(titulo);
  if(a.ficha&&publica)main.append(tr('p','Si participó con su cuenta, puede ver su resultado y su código en la página de la acción.'));
  for(const p of lista){
    const vencida=p.vencida,abierta=p.estado==='adjudicada'&&a.estado==='cerrada';
    const [chip,clase]=p.estado==='entregada'?['Entregado','ar-ok']:p.estado==='sin_adjudicar'?['Sin adjudicar','ar-mal']:vencida?['Plazo vencido','ar-mal']:['Por entregar',''];
    const nombre=el('strong',{},tr('span','Premio'),' '+p.plaza+(p.premio?' · '+p.premio:''));
    const card=el('article',{className:'ar-list ar-premio'},el('header',{},nombre,tr('span',chip,{className:'ar-chip '+clase})));
    if(p.entrada){
      const quien=p.entrada.alias?el('strong',{textContent:p.entrada.alias}):p.entrada.fuente==='formulario'?tr('strong','Formulario de la web'):el('strong',{textContent:p.entrada.fuente});
      card.append(el('div',{},quien,el('p',{textContent:p.entrada.respuesta}),el('small',{},tr('span','Referencia'),' '+p.entrada.referencia)));
      const dato=(key,v)=>card.append(el('p',{},tr('span',key),' '+fecha(v,a.zona)));
      if(p.estado==='entregada')dato('Entregado el',p.entregada);
      else{dato('Reclamar antes del',p.limite);if(p.vence&&!vencida)dato('Código activo hasta',p.vence)}
    }else card.append(tr('p','No quedan suplentes. Este premio queda sin adjudicar.'));
    const aviso=el('p',{role:'status',tabIndex:-1}),zona=el('div',{className:'ar-list'});
    card.append(aviso,zona);
    const decir=key=>{aviso.replaceChildren(tr('span',key));aviso.focus()};
    async function enviar(op,datos){
      zona.inert=true;
      aviso.replaceChildren(tr('span','Trabajando…'));
      const r=await request(op,{accionId:a.id,revision:a.revision,datos:{plaza:p.plaza,entrada:p.entrada.id,...datos}});
      if(!main.isConnected)return null;
      zona.inert=false;
      if(!r.ok){decir(fallo(r));return null}
      aviso.replaceChildren();
      return r;
    }
    const inicio=()=>{
      const abrir=[];
      if(!vencida)abrir.push(btn('Preparar código',codigo,'ar-main'));
      if(!vencida&&avisos&&p.entrada.fuente!=='formulario')abrir.push(btn('Avisar por mensaje',async()=>{
        const r=await enviar('avisarPremio',{idioma:I.lang()==='en'?'en':'es'});
        if(r)decir(['enviado','entregado','leido'].includes(r.estado)?'Aviso aceptado en el ensayo. Nadie lo recibe.':r.estado==='incierto'?'La red no ha confirmado el aviso. Míralo en Conversaciones.':'El aviso no ha salido. Míralo en Conversaciones.');
      }));
      abrir.push(btn('Pasar al suplente',suplente,vencida?'ar-main':''));
      zona.replaceChildren(...abrir);
    };
    const volver=()=>btn('Volver',()=>{aviso.replaceChildren();inicio();zona.querySelector('button').focus()});
    function codigo(){
      const nota=el('input',{maxLength:300,name:'comprobacion'});
      const crear=btn('Crear código nuevo',async()=>{
        if(!nota.value.trim())return nota.focus();
        const r=await enviar('emitir',{motivo:nota.value});
        if(r)mostrar(r.codigo,r.premios.find(x=>x.plaza===p.plaza));
      },'ar-main');
      zona.replaceChildren(el('div',{className:'ar-list ar-paso'},campo('Cómo has comprobado su identidad',nota),
        tr('small','Por ejemplo: respondió desde la misma cuenta de Instagram.'),crear,volver()));
      nota.focus();
    }
    function mostrar(valor,actual){
      const en=I.lang()==='en',limite=fecha(actual.vence,a.zona);
      const texto=(en?[`You have won “${a.titulo}”: ${a.premio}.`,`Show this code at ${sede} before ${limite}: ${valor}`,`Your reference is ${p.entrada.referencia}. Do not share the code.`]:
        [`Has ganado en «${a.titulo}»: ${a.premio}.`,`Enseña este código en ${sede} antes del ${limite}: ${valor}`,`Tu referencia es ${p.entrada.referencia}. No compartas el código.`]).join('\n');
      const caja=el('textarea',{readOnly:true,value:texto,rows:7});
      zona.replaceChildren(el('div',{className:'ar-list ar-paso'},el('output',{className:'ar-codigo',textContent:valor,tabIndex:-1}),
        tr('p','El código anterior deja de servir. Este solo se muestra ahora.'),campo('Mensaje privado para copiar',caja),
        btn('Copiar mensaje',async()=>{
          try{await navigator.clipboard.writeText(texto);decir('Mensaje copiado.')}catch{caja.select();aviso.replaceChildren(tr('span','Selecciona el texto y cópialo.'))}
        },'ar-main'),volver()));
      zona.querySelector('output').focus();
    }
    function suplente(){
      const causa=el('select',{name:'causa'}),motivo=el('input',{maxLength:300,name:'motivoPremio'});
      for(const k of vencida?['vencida','renuncia','descartada']:['renuncia','descartada'])causa.append(tr('option',tipos[k],{value:k}));
      zona.replaceChildren(el('div',{className:'ar-list ar-paso ar-riesgo'},
        tr('p','Se retira el premio a esta persona y pasa al siguiente suplente, sin otro sorteo. No se puede deshacer.'),
        campo('Causa',causa),campo('Motivo',motivo),
        btn('Sí, pasar al suplente',async()=>{
          if(!motivo.value.trim())return motivo.focus();
          if(await enviar('sustituir',{causa:causa.value,motivo:motivo.value})&&!await recargar())decir('El premio ha cambiado. Recarga la versión guardada.');
        },'ar-main'),volver()));
      causa.focus();
    }
    if(abierta)inicio();
    const historial=el('details',{},tr('summary','Historial del premio'));
    for(const h of p.historial)historial.append(el('p',{},fecha(h.fecha,a.zona)+' · ',tr('strong',tipos[h.tipo]),
      [h.referencia,h.motivo,h.actor].filter(Boolean).map(x=>' · '+x).join('')));
    card.append(historial);
    main.append(card);
  }
  return main;
}

// Se abre desde la lista. Sirve también a quien solo atiende y no gestiona acciones.
export function mostrador(I,request,sedes){
  const {el,tr,btn,campo,fecha,fallo}=taller(I);
  const lugares=sedes.filter(s=>s.entregar);
  const sede=el('select',{name:'sedeEntrega'});
  for(const s of lugares)sede.append(new Option(s.name,s.id));
  const lector=el('input',{className:'ar-lector',name:'codigoEntrega',maxLength:20,autocomplete:'off',spellcheck:false,placeholder:'XXXX-XXXX-XXXX'});
  const aviso=el('p',{role:'status',tabIndex:-1}),detalle=el('div',{className:'ar-list'});
  const f=el('form',{className:'ar-list'},campo('Sede',sede),campo('Código de recogida',lector),tr('button','Comprobar código',{type:'submit',className:'ar-main'}));
  const main=el('details',{className:'ar-premios',open:!sedes.some(s=>s.ver)},el('style',{textContent:estilo}),tr('summary','Entregar un premio'),
    el('div',{className:'ar-list'},tr('p','Escribe el código que te enseña el ganador.'),f,aviso,detalle));
  const limpiar=()=>{detalle.replaceChildren();aviso.replaceChildren()};
  lector.oninput=sede.onchange=limpiar;
  async function pedir(confirmar){
    f.inert=detalle.inert=true;
    aviso.replaceChildren(tr('span','Trabajando…'));
    const r=await request('entregar',{datos:{codigo:lector.value,locationId:sede.value,confirmar}});
    f.inert=detalle.inert=false;
    if(!main.isConnected)return;
    if(!r.ok){
      if(r.status!==503)detalle.replaceChildren();
      aviso.replaceChildren(tr('span',fallo(r)));
      if(r.entregada)aviso.append(' '+fecha(r.entregada,r.zona));
      return aviso.focus();
    }
    const p=r.premio;
    const card=el('article',{className:'ar-list ar-premio'},el('header',{},el('strong',{textContent:p.premio}),tr('span',p.entregada?'Entregado':'Por entregar',{className:'ar-chip '+(p.entregada?'ar-ok':'')})),
      el('p',{textContent:p.titulo}),el('p',{},p.alias?el('strong',{textContent:p.alias}):tr('strong','Formulario de la web')),
      el('small',{},tr('span','Referencia'),' '+p.referencia));
    aviso.replaceChildren();
    if(p.entregada){lector.value='';aviso.replaceChildren(tr('span','Premio entregado.'))}
    else card.append(tr('p','Comprueba que es esta persona antes de entregar.'),btn('Confirmar entrega',()=>pedir(true),'ar-main'));
    detalle.replaceChildren(card);
    (card.querySelector('button')||aviso).focus();
  }
  f.onsubmit=e=>{e.preventDefault();if(lector.value.trim())pedir(false);else lector.focus()};
  return main;
}
