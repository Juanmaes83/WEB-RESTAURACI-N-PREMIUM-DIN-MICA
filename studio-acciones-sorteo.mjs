// AR09 · Cierre, sorteo y acta. El navegador solo pide las operaciones y muestra lo que guardó el servidor.
import {falloJurado,puntosTexto} from './studio-acciones-jurado.mjs';
const idiomas={
  'Cierre y sorteo':'Closing and draw','Cierre de la lista':'Closing the list','Plazo terminado':'Entry period over',
  'Lista cerrada':'List closed','Sorteo realizado':'Draw completed','Hecho':'Done','Pendiente':'Pending',
  'Antes de cerrar, termina las importaciones y resuelve las entradas en revisión.':'Before closing, finish all imports and settle every entry under review.',
  'Cerrar lista definitivamente':'Close the list for good',
  'Después no podrás importar, moderar ni admitir más participantes. No se puede deshacer.':'You will not be able to import, moderate or accept entries afterwards. This cannot be undone.',
  'Sí, cerrar la lista':'Yes, close the list','Volver':'Go back','Realizar el sorteo':'Run the draw',
  'El sorteo se hace una sola vez en el servidor y su resultado es definitivo.':'The draw runs once on the server and its result is final.',
  'Sí, sortear ahora':'Yes, draw now','Participantes válidos':'Valid entries','Oportunidades en total':'Total chances','Premios':'Prizes','Suplentes previstos':'Alternates planned',
  'No hay participantes suficientes para los premios y suplentes previstos.':'There are not enough entries for the planned prizes and alternates.',
  'No se asignan premios. Cancela la acción más abajo e indica el motivo.':'No prizes are assigned. Cancel the action below and give the reason.',
  'Acta del jurado':'Jury record','Fallo emitido':'Decision issued','Emitió el fallo':'Issued by','Personas del jurado':'Jury members',
  'Desempate':'Tie-break','Hay una entrada de una persona del jurado. Recházala antes de cerrar.':'A jury member has an entry. Reject it before closing.',
  'Acción cancelada después del cierre. No hay resultado.':'Action cancelled after closing. There is no result.',
  'Acta del sorteo':'Draw record','Resultado definitivo':'Final result','Ganadores':'Winners','Suplentes por orden':'Alternates in order',
  'Resultado privado del ensayo. Food Studio no envía avisos.':'Private test result. Food Studio does not send notifications.',
  'Descargar acta':'Download record','Datos de comprobación':'Verification details','Cierre':'Closed','Sorteo efectuado':'Drawn',
  'Cerró la lista':'Closed by','Realizó el sorteo':'Drawn by','Método':'Method','Huella de la lista':'List fingerprint',
  'Versión de la acción':'Action version','Formulario de la web':'Website form','Identificador':'ID',
  'Trabajando…':'Working…',
  'El plazo todavía no ha terminado.':'The entry period is not over yet.',
  'Hay importaciones sin terminar. Complétalas antes de cerrar.':'Some imports are unfinished. Complete them before closing.',
  'Hay entradas en revisión. Decide sobre ellas antes de cerrar.':'Some entries are under review. Settle them before closing.',
  'Cierra la lista antes de sortear.':'Close the list before the draw.',
  'La acción ha cambiado. Recarga la versión guardada.':'The action has changed. Reload the saved version.',
  'No se pudo completar. Repite la operación: no se hará un segundo sorteo.':'Could not complete. Try again: a second draw will not be made.',
  'No tienes permiso para esta operación.':'You lack permission for this action.','Vuelve a iniciar sesión.':'Sign in again.'
};
const errores={jurado_participa:'Hay una entrada de una persona del jurado. Recházala antes de cerrar.',plazo:'El plazo todavía no ha terminado.',importacion:'Hay importaciones sin terminar. Complétalas antes de cerrar.',
  pendientes:'Hay entradas en revisión. Decide sobre ellas antes de cerrar.',abierta:'Cierra la lista antes de sortear.',
  cupo_insuficiente:'No se asignan premios. Cancela la acción más abajo e indica el motivo.',
  401:'Vuelve a iniciar sesión.',403:'No tienes permiso para esta operación.',409:'La acción ha cambiado. Recarga la versión guardada.'};
const estilo=`
#studio .fs-acciones .ar-acta{border:1px solid #c6bda9;border-radius:14px;background:#fffdf6;padding:18px;gap:14px}
#studio .fs-acciones .ar-acta h3{margin:0;font:650 20px/1.25 system-ui;color:#211e18}
#studio .fs-acciones .ar-acta h4{margin:6px 0 0;font:650 16px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-pasos{list-style:none;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin:0;padding:0}
#studio .fs-acciones .ar-pasos li{border-top:4px solid #cfc6b4;padding-top:8px;font-size:15px;line-height:1.3;color:#544d42}
#studio .fs-acciones .ar-pasos li.ar-hecho{border-color:#1f6b45;color:#1c1a16}
#studio .fs-acciones .ar-pasos small{display:block;font-size:14px}
#studio .fs-acciones .ar-cifras{display:grid;gap:8px;margin:0}
#studio .fs-acciones .ar-cifras div{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f3eee2;border-radius:10px;padding:10px 12px}
#studio .fs-acciones .ar-cifras dt{font-size:14px;color:#544d42}
#studio .fs-acciones .ar-cifras dd{margin:0;font:650 24px/1.2 system-ui}
@media(min-width:700px){#studio .fs-acciones .ar-cifras{grid-template-columns:repeat(3,minmax(0,1fr))}#studio .fs-acciones .ar-cifras div{display:block}}
#studio .fs-acciones .ar-puestos{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#studio .fs-acciones .ar-puestos li{display:grid;grid-template-columns:36px minmax(0,1fr);gap:12px;align-items:start;border:1px solid #ddd4c2;border-radius:10px;padding:12px;background:#fff}
#studio .fs-acciones .ar-puestos .ar-n{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:650;background:#ece5d6;color:#211e18}
#studio .fs-acciones .ar-ganadores .ar-n{background:#1f6b45;color:#fff}
#studio .fs-acciones .ar-puestos strong,#studio .fs-acciones .ar-puestos small{display:block}
#studio .fs-acciones .ar-puestos small{font-size:14px;color:#544d42}
#studio .fs-acciones .ar-confirma{border-left:4px solid #a3421a;padding-left:14px}
#studio .fs-acciones .ar-aviso{border-left:4px solid #a3421a;padding-left:14px;font-weight:600}
`;

export function cierreYSorteo(I,request,a,acta,recargar,equipo=[]){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos);return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const btn=(key,onclick,className='')=>tr('button',key,{onclick,type:'button',className});
  const fecha=v=>new Date(v).toLocaleString(I.lang(),{timeZone:a.zona,dateStyle:'medium',timeStyle:'short'});
  const concurso=a.tipo==='concurso',nombreActa=concurso?'Acta del jurado':'Acta del sorteo';
  const fallo=acta?.resolucion,abierta=a.estado==='cerrada';
  const main=el('section',{className:'ar-list ar-acta',tabIndex:-1});
  const titulo=tr('h3',fallo?nombreActa:concurso?'Cierre de la lista':'Cierre y sorteo',{id:'ar-acta-titulo'});
  main.setAttribute('aria-labelledby',titulo.id);
  const notice=el('p',{role:'status',tabIndex:-1}),actions=el('div',{className:'ar-list'});
  const pasos=el('ol',{className:'ar-pasos'});
  for(const [key,hecho] of [['Plazo terminado',true],['Lista cerrada',!!acta],[concurso?'Fallo emitido':'Sorteo realizado',!!fallo]])
    pasos.append(el('li',{className:hecho?'ar-hecho':''},tr('span',key),tr('small',hecho?'Hecho':'Pendiente')));
  main.append(el('style',{textContent:estilo}),titulo,pasos);

  async function enviar(op){
    for(const b of actions.querySelectorAll('button'))b.disabled=true;
    notice.replaceChildren(tr('span','Trabajando…'));
    const r=await request(op,{accionId:a.id,revision:a.revision});
    if(!main.isConnected)return;
    if(r.ok&&await recargar())return;
    ofrecer();
    const key=errores[r.reason]||errores[r.status]||'No se pudo completar. Repite la operación: no se hará un segundo sorteo.';
    notice.replaceChildren(tr('span',key));
    notice.focus();
  }
  function ofrecer(){
    const op=acta?'resolver':'cerrar';
    const abrir=btn(acta?'Realizar el sorteo':'Cerrar lista definitivamente',()=>{
      const volver=btn('Volver',()=>{ofrecer();actions.querySelector('button').focus()});
      notice.replaceChildren();
      actions.replaceChildren(el('div',{className:'ar-list ar-confirma'},
        tr('p',acta?'El sorteo se hace una sola vez en el servidor y su resultado es definitivo.':
          'Después no podrás importar, moderar ni admitir más participantes. No se puede deshacer.'),
        btn(acta?'Sí, sortear ahora':'Sí, cerrar la lista',()=>enviar(op),'ar-main'),volver));
      volver.focus();
    },'ar-main');
    actions.replaceChildren(abrir);
  }
  const cifras=pares=>{
    const dl=el('dl',{className:'ar-cifras'});
    for(const [key,valor] of pares)dl.append(el('div',{},tr('dt',key),el('dd',{textContent:valor})));
    return dl;
  };
  if(acta)main.append(cifras([['Participantes válidos',acta.total],...(acta.oportunidades?[['Oportunidades en total',acta.oportunidades]]:[]),['Premios',acta.unidades],['Suplentes previstos',acta.suplentes]]));
  if(!acta){
    main.append(tr('p','Antes de cerrar, termina las importaciones y resuelve las entradas en revisión.'),notice,actions);
    ofrecer();
  }else if(!fallo){
    if(!abierta)main.append(tr('p','Acción cancelada después del cierre. No hay resultado.'));
    else if(concurso)main.append(falloJurado(I,request,a,acta,equipo,recargar));
    else{
      if(acta.total<acta.unidades+acta.suplentes)
        main.append(tr('p','No hay participantes suficientes para los premios y suplentes previstos.',{className:'ar-aviso'}));
      main.append(notice,actions);
      ofrecer();
    }
  }else{
    const puntos=new Map(fallo.detalle?.puntos.map(p=>[p.id,p.puntos]));
    const puestos=(filas,clase)=>{
      const ol=el('ol',{className:'ar-puestos '+clase});
      filas.forEach((x,i)=>{
        const nombre=x.alias?el('strong',{textContent:x.alias}):x.fuente==='formulario'?tr('strong','Formulario de la web'):el('strong',{textContent:x.fuente});
        ol.append(el('li',{},el('span',{className:'ar-n',textContent:i+1}),
          el('div',{},nombre,el('span',{textContent:x.respuesta}),...(concurso?[el('strong',{textContent:puntosTexto(I,puntos.get(x.id),fallo.detalle.jurados)})]:[]),
            el('small',{textContent:(x.alias?x.fuente+' · ':'')+x.id}))));
      });
      return ol;
    };
    main.append(tr('strong','Resultado definitivo'),tr('h4','Ganadores'),puestos(fallo.titulares,'ar-ganadores'));
    if(fallo.reservas.length)main.append(tr('h4','Suplentes por orden'),puestos(fallo.reservas,''));
    main.append(tr('p','Resultado privado del ensayo. Food Studio no envía avisos.'));
  }
  if(acta){
    const datos=[['Cierre',fecha(acta.cerrada)],['Cerró la lista',acta.cerradaPor],['Versión de la acción',acta.revision],['Huella de la lista',acta.huella]];
    if(fallo)datos.push([concurso?'Fallo emitido':'Sorteo efectuado',fecha(fallo.fecha)],[concurso?'Emitió el fallo':'Realizó el sorteo',fallo.actor],['Método',fallo.algoritmo]);
    if(fallo?.detalle)datos.push(['Personas del jurado',fallo.detalle.jurados],
      ['Criterios del jurado',fallo.detalle.criterios.map(c=>`${c.nombre} ${c.peso*10} %`).join(' · ')],
      ...(fallo.detalle.desempate?[['Desempate',fallo.detalle.desempate.motivo]]:[]));
    const detalles=el('details',{},tr('summary','Datos de comprobación'));
    for(const [key,valor] of datos)detalles.append(el('p',{},tr('strong',key),': '+valor));
    main.append(detalles);
    // El archivo lleva identificadores, no nombres ni respuestas. Descargarlo no llama al servidor.
    if(fallo)main.append(btn('Descargar acta',()=>{
      const t=I.t,linea=(x,i)=>`  ${i+1}. ${x.id}`;
      const texto=[t(nombreActa),a.titulo,`${t('Identificador')}: ${a.id}`,'',
        `${t('Participantes válidos')}: ${acta.total}`,...(acta.oportunidades?[`${t('Oportunidades en total')}: ${acta.oportunidades}`]:[]),...datos.map(([k,v])=>`${t(k)}: ${v}`),'',
        t('Ganadores'),...fallo.titulares.map(linea),...(fallo.reservas.length?['',t('Suplentes por orden'),...fallo.reservas.map(linea)]:[]),'',
        t('Resultado privado del ensayo. Food Studio no envía avisos.'),''].join('\n');
      const url=URL.createObjectURL(new Blob([texto],{type:'text/plain;charset=utf-8'}));
      el('a',{href:url,download:`acta-${a.id}.txt`}).click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }));
  }
  return main;
}
