// AR19 · Conversaciones de una acción, aviso individual de premio y mensaje comercial con permiso. Solo hay una red ficticia conectada.
import {identificador,rutaFicha} from '../commerce/acciones-ficha.mjs';
import {palabrasDe} from '../commerce/acciones-reglas.mjs';
import {fuentes,plazo} from './acciones-fuentes.mjs';
import {espera} from './acciones-freno.mjs';
/* Contrato de conversación que se suma al de cada red:
   ventanaMensaje: horas para contestar con texto libre desde el último mensaje de la persona
   plantillas: finalidades con plantilla aprobada, válidas fuera de esa ventana
   enviarMensaje({cuenta,contacto,texto,plantilla,clave}) → {externo} · Error con `rechazo` si no salió
   estadoMensaje({cuenta,clave}) → {estado:'enviado'|'no_enviado'|'desconocido',externo} */
const error=(status,reason)=>({status,ok:false,reason});
const texto=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n&&!x.includes('\0');
const BAJAS=['baja','stop','unsubscribe'],SALIDA={es:'Responde BAJA para no recibir más mensajes.',en:'Reply STOP to receive no more messages.'};
const cuentas=(proveedor,local)=>plazo(fuentes[proveedor].cuentas(local));

/* `local` sale de la autorización guardada de la cuenta, nunca del evento. Se comprueba que la cuenta sigue siendo suya. */
export async function recibirEvento({rpc,local,evento,freno=false,ahora=Date.now()}){
  const {tipo,proveedor,cuenta,externo}=evento||{};
  if(typeof proveedor!=='string'||!Object.hasOwn(fuentes,proveedor)||!texto(cuenta,100)||!texto(externo,200))return {resultado:'invalido'};
  if(!(await cuentas(proveedor,local)).some(c=>c.id===cuenta))return {resultado:'ajeno'};
  const base={p_restaurant:local.restaurantId,p_proveedor:proveedor,p_cuenta:cuenta,p_externo:externo};
  if(tipo==='estado'){
    if(!['entregado','leido','fallido'].includes(evento.estado))return {resultado:'invalido'};
    return {resultado:await rpc('acciones_aviso_estado',{...base,p_estado:evento.estado})?'anotado':'sin_cambio'};
  }
  const cuando=Date.parse(evento.fecha);
  if(tipo!=='mensaje'||!texto(evento.contacto,100)||evento.contacto===cuenta||typeof evento.texto!=='string'||!Number.isFinite(cuando)||cuando>ahora+300000)return {resultado:'invalido'};
  const palabras=palabrasDe(evento.texto);
  const baja=palabras.length===1&&BAJAS.includes(palabras[0]);
  // Una baja entra siempre, aunque esa persona ya haya escrito demasiado.
  if(freno&&!baja){const s=await espera({rpc,restaurantId:local.restaurantId,cosa:'mensaje',de:[proveedor,cuenta,evento.contacto].join('/')});if(s)return {resultado:'frenado',espera:s}}
  return rpc('acciones_mensaje_recibir',{...base,p_location:local.locationId,p_contacto:evento.contacto,p_nombre:String(evento.nombre||'').replaceAll('\0','').slice(0,80),
    p_texto:evento.texto.replaceAll('\0','').trim().slice(0,2000)||'(sin texto)',p_fecha:new Date(cuando).toISOString(),
    // Solo cuenta como baja la palabra sola. «¿Hay mesa en la planta baja?» no lo es.
    p_baja:baja,...(identificador(evento.accion)?{p_accion:evento.accion}:{})});
}

async function despachar({rpc,id,ahora}){
  const m=await rpc('acciones_aviso_turno',{p_id:id});
  if(!m||m.retenido)return;
  const paso=(hacia,extra={})=>rpc('acciones_aviso_paso',{p_id:id,p_desde:'incierto',p_intentos:m.intentos,p_hacia:hacia,...extra});
  const f=fuentes[m.proveedor];
  try{
    if(!(await cuentas(m.proveedor,m.local)).find(c=>c.id===m.cuenta)?.permisos.includes('mensajes'))return paso('retenido',{p_motivo:'permiso'});
  }catch{return paso('fallido',{p_motivo:'red'})}
  const dentro=m.entrante&&Date.parse(m.entrante)+f.ventanaMensaje*3600000>ahora,plantilla=f.plantillas.includes(m.finalidad)?m.finalidad:null;
  if(!dentro&&!plantilla)return paso('retenido',{p_motivo:'ventana'});
  try{
    const r=await plazo(f.enviarMensaje({cuenta:m.cuenta,contacto:m.contacto,texto:m.texto,plantilla:dentro?null:plantilla,clave:id}));
    if(texto(r?.externo,200))await paso('enviado',{p_externo:r.externo});
  }catch(e){if(e?.rechazo)await paso(e.rechazo==='permiso'?'retenido':'fallido',{p_motivo:e.rechazo==='permiso'?'permiso':'rechazo'})}
}

export async function atencionStudio({rpc,op,who,sites,datos,clave,parada=false,frenoOn=false,ahora=Date.now()}){
  const call=(paso,extra={})=>rpc('acciones_atender',{...who,p_sites:sites,p_input:{paso,...extra}});
  const ver=async id=>{const r=await call('ver',{id});return r.ok?{...r,conectada:await conectada(r.conversacion)}:r};
  const conectada=async c=>{try{return (await cuentas(c.proveedor,{restaurantId:who.p_restaurant,locationId:c.sede})).some(x=>x.id===c.cuenta&&x.permisos.includes('mensajes'))}catch{return false}};
  if(op==='atencion'){
    if(datos?.id!=null)return identificador(datos.id)?ver(datos.id):error(422,'id');
    return call('lista');
  }
  const {paso,id}=datos;
  if(paso==='simular'){
    // La persona inventada escribe a la cuenta ficticia del local elegido.
    if(!sites.includes(datos.locationId)||!texto(datos.texto,500)||!/^[a-z0-9-]{1,40}$/.test(datos.contacto||''))return error(422,'datos');
    const local={restaurantId:who.p_restaurant,locationId:datos.locationId},[c]=await cuentas('ficticia',local);
    const r=await recibirEvento({rpc,local,ahora,freno:frenoOn,evento:{tipo:'mensaje',proveedor:'ficticia',cuenta:c.id,contacto:'ensayo-'+datos.contacto,nombre:datos.contacto,externo:'simulado-'+clave,texto:datos.texto,fecha:new Date(ahora).toISOString(),accion:datos.accion}});
    if(r.resultado==='frenado')return {...error(429,'freno'),espera:r.espera};
    return r.id?ver(r.id):error(422,r.resultado);
  }
  if(paso==='pendientes'){
    const r=await call('pendientes');
    if(!r.ok)return r;
    for(const x of r.ids)await despachar({rpc,id:x,ahora});
    return {...await call('lista'),hechas:r.ids.length};
  }
  if(!identificador(id))return error(422,'id');
  if(['asignar','soltar','resolver','reabrir','baja'].includes(paso)){const r=await call(paso,{id});return r.ok?ver(id):r}
  if(paso==='vincular'){
    if(datos.accion!=null&&!identificador(datos.accion))return error(422,'accion');
    const r=await call(paso,{id,accion:datos.accion??null});return r.ok?ver(id):r;
  }
  if(paso==='permiso'){
    if(!texto(datos.prueba,300))return error(422,'prueba');
    const r=await call(paso,{id,prueba:datos.prueba.trim()});return r.ok?ver(id):r;
  }
  if(paso==='responder'||paso==='comercial'){
    if(!texto(datos.texto,1000))return error(422,'texto');
    const r=await call('preparar',{id,finalidad:paso==='comercial'?'comercial':'respuesta',referencia:`${paso}/${who.p_user}/${clave}`,
      texto:datos.texto.trim()+(paso==='comercial'?'\n'+SALIDA[datos.idioma==='en'?'en':'es']:'')});
    if(!r.ok)return r;
    // El comercial espera en la cola: alguien lo suelta después y el permiso se mira otra vez al salir.
    if(paso==='responder'&&r.estado==='pendiente')await despachar({rpc,id:r.id,ahora});
    return ver(id);
  }
  if(paso==='repetir'){
    if(!identificador(datos.aviso))return error(422,'id');
    const r=await call('aviso',{id,aviso:datos.aviso});
    if(!r.ok)return r;
    const m=r.aviso;
    if(parada&&m.finalidad==='comercial')return error(409,'parada');
    // Quedó a medias antes de salir. El comercial no: ese espera a que alguien suelte la cola.
    if(m.estado==='pendiente'&&m.finalidad!=='comercial')await despachar({rpc,id:m.id,ahora});
    if(m.estado==='incierto'){
      let c;
      try{c=await plazo(fuentes[m.proveedor].estadoMensaje({cuenta:m.cuenta,clave:m.id}))}catch{return ver(id)}
      if(c?.estado==='enviado'&&texto(c.externo,200))await rpc('acciones_aviso_paso',{p_id:m.id,p_desde:'incierto',p_intentos:m.intentos,p_hacia:'enviado',p_externo:c.externo});
      if(c?.estado!=='no_enviado')return ver(id);
    }
    if(['incierto','fallido','retenido'].includes(m.estado)&&await rpc('acciones_aviso_paso',{p_id:m.id,p_desde:m.estado,p_intentos:m.intentos,p_hacia:'pendiente'}))
      await despachar({rpc,id:m.id,ahora});
    return ver(id);
  }
  return error(422,'paso');
}

// Aviso individual a quien ganó con esa misma cuenta. Nunca lleva el código de recogida.
export async function avisarPremio({rpc,who,sites,input,datos,accion,base,parada=false,ahora=Date.now()}){
  const {plaza,entrada,idioma}=datos,en=idioma==='en';
  if(!Number.isSafeInteger(plaza)||plaza<1||plaza>1000||!identificador(entrada))return error(422,'datos');
  const cola=extra=>rpc('acciones_premio_aviso',{...who,p_sites:sites,p_input:{...input,plaza,entrada,...extra}});
  const r=await cola({});
  if(!r.ok)return r;
  const p=r.premio,local={restaurantId:who.p_restaurant,locationId:accion.locationId};
  if(!Object.hasOwn(fuentes,p.fuente))return error(409,'canal');
  let c;
  try{c=(await cuentas(p.fuente,local)).find(c=>c.permisos.includes('mensajes'))}catch{return error(503,'retry')}
  if(!c)return error(409,'canal');
  const limite=new Date(p.limite).toLocaleString(en?'en-GB':'es-ES',{timeZone:accion.zona,dateStyle:'medium',timeStyle:'short'}),enlace=accion.ficha&&!parada?'\n'+base+rutaFicha(who.p_restaurant,accion.slug,{source:'web',content:'resultado'}):'';
  const aviso=(en?`You have won “${accion.titulo}”: ${p.premio}. Your reference is ${p.referencia}. Reply here before ${limite} to collect it. We will never ask for bank details.`:
    `Has ganado en «${accion.titulo}»: ${p.premio}. Tu referencia es ${p.referencia}. Contesta aquí antes del ${limite} para recogerlo. Nunca te pediremos datos bancarios.`)+enlace;
  const g=await cola({cuenta:c.id,texto:aviso});
  if(!g.ok)return g;
  if(g.estado==='pendiente')await despachar({rpc,id:g.id,ahora});
  return cola({});
}
