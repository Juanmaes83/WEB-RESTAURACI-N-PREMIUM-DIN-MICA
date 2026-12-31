// AR02 · Solo el servidor construye el ámbito de sedes y la versión de carta.
import {createHash} from 'node:crypto';
import {normalizePromo} from '../commerce/promotions.mjs';
import {isDeepStrictEqual} from 'node:util';
import {authorize} from '../commerce/access.mjs';
import {validarAccion,estadoEfectivo} from '../commerce/acciones.mjs';
import {origenSeguro,identificador,validarFicha} from '../commerce/acciones-ficha.mjs';
import {pricingFromSnapshot} from './quotes.mjs';

const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const error=(status,reason)=>({status,ok:false,reason});
import {evaluarEntradas,condiciones} from '../commerce/acciones-reglas.mjs';
import {resolverSorteo} from './acciones-sorteo.mjs';
import {candidaturas,evaluar,fallar,juradoVigente,equipoElegible} from './acciones-jurado.mjs';
import {adjuntarObra,firmarObras,obrasStudio} from './acciones-medios.mjs';
import {bloqueaParada,obligaciones} from './acciones-parada.mjs';
import {atencionStudio,avisarPremio} from './acciones-mensajes.mjs';
import {publicacionesStudio} from './acciones-publicacion.mjs';
import {mensajesStudio} from './acciones-instagram.mjs';
import {fuentesStudio} from './acciones-fuentes.mjs';
import {limpieza} from './acciones-freno.mjs';
import {informe} from './acciones-informe.mjs';
import {juegoPublico,esInstantaneo,respuestasValidas} from '../commerce/acciones-juego.mjs';
import {gestionarPremio,entregarPremio} from './acciones-entrega.mjs';
const permisos={limpieza:'manage',obligaciones:'manage',atencion:'deliver',atender:'deliver',avisarPremio:'manage',publicaciones:'manage',material:'manage',programar:'manage',despachar:'manage',reintentar:'manage',anular:'manage',mensajes:'manage',respuesta:'manage',probar:'manage',revisar:'manage',fuentes:'manage',leer:'manage',entradas:'manage',importar:'manage',moderar:'manage',cerrar:'manage',resolver:'manage',fallar:'manage',candidaturas:'read',evaluar:'judge',obras:'manage',obra:'manage',popular:'manage',informe:'manage',emitir:'manage',sustituir:'manage',entregar:'deliver',comprobarCupon:'read',ver:'read',listar:'read',crear:'edit',guardar:'edit',activar:'manage',cancelar:'manage',archivar:'manage'};

export async function accionesStudio({rpc,body,user,frenoOn=false,limpiezaOn=false,fichaOn=false,referidosOn=false,juegoOn=false,fuentesOn=false,mensajesOn=false,copias=null,atencionOn=false,parada=false,base='',almacen=null,ahora=Date.now()}){
  if(!user?.id)return error(401,'session');
  const {restaurantId,op,accionId,revision,clave,cursor,datos={}}=body;
  if(typeof op!=='string'||!Object.hasOwn(permisos,op))return error(422,'op');
  if(op==='listar'&&cursor!=null&&!UUID.test(cursor))return error(422,'cursor');
  const atiende=['atencion','atender'].includes(op);
  if(!['listar','crear','entregar','obligaciones','limpieza'].includes(op)&&!atiende&&(typeof accionId!=='string'||!UUID.test(accionId)))return error(422,'id');
  const revisionOn=process.env.VERCEL_ENV!=='production';   // La llave del local ya se ha comprobado al entrar.
  if(parada&&bloqueaParada(op,datos))return error(409,'parada');
  const gestionar=['entradas','importar','moderar'].includes(op),cierre=['cerrar','resolver'].includes(op),premio=['emitir','sustituir'].includes(op);
  const jurado=['candidaturas','evaluar'].includes(op),fotos=['obras','obra','popular'].includes(op),fotosOn=!!almacen;
  if(fotos&&!fotosOn)return error(404,'apagado');
  const lectura=['fuentes','leer'].includes(op);
  if(lectura&&!(fuentesOn&&revisionOn))return error(404,'apagado');
  if((gestionar||cierre||premio||jurado||['entregar','fallar'].includes(op))&&!revisionOn)return error(404,'apagado');
  const mensajeria=['mensajes','respuesta','probar','revisar'].includes(op);
  if(mensajeria&&!(mensajesOn&&revisionOn))return error(404,'apagado');
  const anuncios=['publicaciones','material','programar','despachar','reintentar','anular'].includes(op),publicarOn=!!copias;
  if(anuncios&&!(publicarOn&&revisionOn))return error(404,'apagado');
  if((atiende||op==='avisarPremio')&&!(atencionOn&&revisionOn))return error(404,'apagado');
  const write=permisos[op]!=='read'&&!['informe','fuentes','mensajes','publicaciones','atencion','obligaciones','limpieza'].includes(op);
  if(write){
    if(typeof clave!=='string'||!/^[\w-]{8,100}$/.test(clave))return error(422,'clave');
    if(['crear','entregar','atender'].includes(op)?(accionId!=null||revision!=null):(!Number.isSafeInteger(revision)||revision<1))return error(422,'revision');
    if(!datos||typeof datos!=='object'||Array.isArray(datos))return error(422,'datos');
  }
  const who={p_restaurant:restaurantId,p_user:user.id};
  // Ser jurado depende del nombramiento y de seguir en la sede, no del resto de permisos.
  if(op==='candidaturas'){
    const r=await candidaturas({rpc,who,accionId,offset:datos.offset});
    return r.ok?{...r,candidaturas:await firmarObras(almacen||{firmar:async()=>({})},r.candidaturas)}:r;
  }
  if(op==='evaluar')return evaluar({rpc,who,accionId,revision,datos});
  const roles=await rpc('staff_actor',who);
  const actor={kind:'staff',userId:user.id,orgId:restaurantId,roles};
  const can=(locationId,perm)=>authorize(actor,'acciones.'+perm,{orgId:restaurantId,locationId}).ok;
  // Atención solo entrega premios. No ve acciones ni participantes.
  const accede=id=>can(id,'read')||(revisionOn&&can(id,'deliver'));
  const {mesas=[]}=revisionOn&&op==='listar'?await candidaturas({rpc,who}):{};
  if(!Object.keys(roles||{}).some(accede))
    return mesas.length?{status:200,ok:true,items:[],cursor:null,sedes:[],promos:[],equipo:[],revisionOn,fichaOn,fotosOn,mesas}:error(403,'role');
  const {publication,redemptions={}}=await rpc('quotes_context',{p_restaurant:restaurantId});
  if(!publication)return error(422,'carta');
  const {sites,promos}=pricingFromSnapshot(publication.snapshot,{version:publication.version,now:ahora});
  const sedes=sites.filter(s=>accede(s.id)).map(({id,name,timezone})=>({id,name,timezone,
    ver:can(id,'read'),gestionar:can(id,'manage'),entregar:revisionOn&&can(id,'deliver')}));
  if(!sedes.length)return error(sites.length?403:422,sites.length?'role':'sede');
  const call=p_input=>rpc('acciones_studio',{...who,p_input,p_sites:sedes.map(s=>s.id)});
  const show=a=>({...a,estado:estadoEfectivo(a,ahora)});
  if(op==='entregar')return entregarPremio({rpc,who,clave,datos,sites:sedes.filter(s=>s.entregar).map(s=>s.id)});
  if(op==='limpieza')return frenoOn||limpiezaOn?{...await limpieza({rpc,who,almacen,sites:sedes.filter(s=>s.gestionar).map(s=>s.id)}),frenoOn,limpiezaOn}:error(404,'apagado');
  if(atiende)return atencionStudio({frenoOn,rpc,op,who,datos,clave,parada,ahora,sites:sedes.filter(s=>s.entregar).map(s=>s.id)});
  if(op==='obligaciones')return revisionOn?obligaciones({rpc,who,sites:sedes.filter(s=>s.gestionar).map(s=>s.id)}):error(404,'apagado');
  if(op==='listar'){
    // Sin reloj todavía: lo que ha cumplido su plazo se borra cuando el responsable abre la lista.
    if(limpiezaOn&&!parada&&!cursor&&sedes.some(s=>s.gestionar))await limpieza({rpc,who,almacen,paso:'hacer',sites:sedes.filter(s=>s.gestionar).map(s=>s.id)}).catch(()=>{});
    const result=await call({op,cursor});
    if(!result.ok)return result;
    const equipo=revisionOn?await equipoElegible({rpc,restaurantId,user,sedes}):[];
    return {...result,mesas,equipo,fotosOn,referidosOn,juegoOn,fuentesOn,mensajesOn,publicarOn,atencionOn,frenoOn,limpiezaOn,parada,revisionOn,items:result.items.map(show),sedes,fichaOn,promos:promos.filter(p=>!p.locationId||sedes.some(s=>s.id===p.locationId))};
  }
  const before=op==='crear'?null:await call({op:'ver',accionId});
  if(before&&!before.ok)return before;
  const locationId=before?before.resultado.locationId:datos.locationId;
  const site=sedes.find(s=>s.id===locationId);
  if(!site)return error(sites.some(s=>s.id===locationId)?403:422,'sede');
  if(!can(locationId,permisos[op]))return error(403,'role');
  if(parada&&bloqueaParada(op,datos,estadoEfectivo(before.resultado,ahora)))return error(409,'parada');
  if(op==='ver')return {...before,fichaOn,resultado:show(before.resultado)};
  if(op==='informe')return informe({rpc,who,accionId,sites:sedes.map(s=>s.id)});
  const published=code=>{
    const candidates=promos.filter(p=>p.code===code&&(!p.locationId||p.locationId===locationId));
    return candidates.length===1?candidates[0]:null;
  };
  function comprobarCupon(a){
    const p=published(a.codigo);
    if(!p||!isDeepStrictEqual(a.condiciones,p)||site.timezone!==a.zona)return 'cupon';
    if(p.maxUses&&Number(redemptions[p.code]||0)>=p.maxUses)return 'agotado';
    const v=validarAccion(a,ahora,{activar:true,promos});
    return v.ok?null:v.reason;
  }
  if(op==='comprobarCupon'){
    const a=before.resultado;
    if(revision!==a.revision||!['borrador','programada','activa'].includes(a.estado))return error(409,'revision');
    const reason=comprobarCupon(a);
    return reason?error(422,reason):{...before,resultado:show(a),carta:publication.version};
  }
  const input={op,accionId,revision,clave,locationId,carta:publication.version};
  if(cierre){
    // Ni la lista ni los ganadores se aceptan desde el navegador.
    if(Object.keys(datos).length)return error(422,'datos');
    input.huella=createHash('sha256').update(JSON.stringify([op,accionId,revision])).digest('hex');
    const paso=(name,extra)=>rpc(name,{...who,p_sites:sedes.map(s=>s.id),p_input:{...input,...extra}});
    return op==='cerrar'?paso('acciones_cerrar'):resolverSorteo(extra=>paso('acciones_resolver',extra));
  }
  if(lectura||mensajeria||anuncios)return (lectura?fuentesStudio:mensajeria?mensajesStudio:publicacionesStudio)({rpc,op,almacen:copias,who,sites:sedes.map(s=>s.id),datos,accion:before.resultado,ahora,base,
    input:{...input,revision:revision??before.resultado.revision,...(write?{huella:createHash('sha256').update(JSON.stringify([accionId,revision,datos])).digest('hex')}:{})}});
  if(fotos)return obrasStudio({rpc,almacen,who,sites:sedes.map(s=>s.id),input,datos});
  if(op==='fallar')return fallar({rpc,who,sites:sedes.map(s=>s.id),input,datos});
  if(op==='avisarPremio')return avisarPremio({rpc,who,datos,base,parada,ahora,accion:before.resultado,sites:sedes.map(s=>s.id),
    input:{...input,huella:createHash('sha256').update(JSON.stringify([accionId,revision,datos])).digest('hex')}});
  if(premio)return gestionarPremio({rpc,who,input,datos,sites:sedes.map(s=>s.id)});
  if(gestionar){
    if(Buffer.byteLength(JSON.stringify(body))>=32768)return error(413,'pagina');
    const {offset=0,total,lote,filas,id,version,estado,motivo}=datos;
    if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)return error(422,'offset');
    if(op==='entradas')input.datos={offset};
    if(op==='importar'){
      if(typeof lote!=='string'||!UUID.test(lote)||!Number.isInteger(total)||total<1||total>5000||
        !Array.isArray(filas)||offset+filas.length>total)return error(422,'lote');
      try{
        const reglas=condiciones(datos.reglas);
        const observaciones=evaluarEntradas(filas,before.resultado,reglas,ahora);
        const fuente=filas[0].source;
        if(fuente==='formulario'||filas.some(r=>r.source!==fuente))return error(422,'fuente');
        input.datos={lote,total,offset,fuente,reglas,filas:observaciones};
      }catch{return error(422,'datos')}
    }
    if(op==='moderar'){
      if(typeof id!=='string'||!UUID.test(id)||!Number.isSafeInteger(version)||version<0||
        !['valida','rechazada','revision'].includes(estado)||typeof motivo!=='string'||!motivo.trim()||
        motivo.length>300||motivo.includes('\0'))return error(422,'decision');
      input.datos={id,version,estado,motivo:motivo.trim()};
    }
    input.huella=createHash('sha256').update(JSON.stringify([accionId,revision,input.datos])).digest('hex');
    return call(input);
  }
  if(op==='crear'||op==='guardar'||op==='activar'){
    if(op==='guardar'&&datos.locationId!==locationId)return error(422,'sede');
    const source=op==='activar'?before.resultado:datos;
    if(!fichaOn&&(source.ficha!=null||before?.resultado?.ficha))return error(409,'fichaApagada');
    if(!fotosOn&&(source.formato==='foto'||before?.resultado?.formato==='foto'))return error(409,'fotosApagadas');
    if(!referidosOn&&(source.referidos!=null||before?.resultado?.referidos))return error(409,'referidosApagados');
    if(!juegoOn&&(source.juego!=null||before?.resultado?.juego))return error(409,'juegoApagado');
    const valid=validarAccion({...source,locationId,zona:site.timezone},ahora,{activar:op==='activar',promos});
    // Una activación ya confirmada puede repetirse incluso tras vencer la oferta.
    if(!valid.ok&&op!=='activar')return error(422,valid.reason);
    if(!valid.ok)input.error=valid.reason;
    else input.datos=valid.datos;
    if(valid.ok&&source.tipo==='promo'){
      if(op==='activar'){
        const reason=comprobarCupon(source);
        if(reason)input.error=reason;
        else input.datos.condiciones=published(source.codigo);
      }else if(valid.datos.codigo){
        const c=datos.condiciones;
        if(c!=null&&(!Array.isArray(c.excludeIds??[])||typeof c!=='object'))return error(422,'cupon');
        const expected=c?normalizePromo(c):published(valid.datos.codigo);
        if(c&&expected?.code!==valid.datos.codigo)return error(422,'cupon');
        if(expected)input.datos.condiciones=expected;
      }
    }
    if(op==='activar'&&source.zona!==site.timezone)input.error='zona';
    if(op==='activar'&&valid.ok&&source.tipo==='concurso'&&
      !await juradoVigente({rpc,restaurantId,locationId,miembros:source.jurado.miembros}))input.error='jurado';
  }
  if(op==='cancelar'){
    input.motivo=typeof datos.motivo==='string'?datos.motivo.trim():'';
    if(!input.motivo||input.motivo.length>500)return error(422,'motivo');
  }
  // La carta puede cambiar entre el envío y el reintento de un mismo borrador.
  const payload=op==='activar'?null:input.datos;
  const fingerprint=payload?.tipo==='promo'&&!datos.condiciones?{...payload,condiciones:undefined}:payload;
  input.huella=createHash('sha256').update(JSON.stringify([accionId,revision,fingerprint,input.motivo])).digest('hex');
  const result=await call(input);
  return result.ok?{...result,resultado:show(result.resultado)}:result;
}

// AR07. No entrar en Clientes ni en el Club. La identidad procede solo de la sesión.
export async function participar({rpc,body,user,almacen=null,juegoOn=false}){
  if(!identificador(user?.id))return error(401,'session');
  if(user.emailVerified!==true||!user.email)return error(403,'email-unverified');
  const {restaurantId,slug,version,aceptaBases,clave}=body;
  if(!identificador(restaurantId)||!identificador(slug))return error(404,'accion');
  let respuesta=typeof body.respuesta==='string'?body.respuesta.normalize('NFC').trim():'';
  const conJuego=body.respuestas!=null||body.jugar===true;
  if(!Number.isSafeInteger(version)||version<1||aceptaBases!==true||
    typeof clave!=='string'||!/^[\w-]{8,100}$/.test(clave)||(!respuesta&&!conJuego)||[...respuesta].length>500||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/u.test(respuesta))return error(422,'datos');
  const ref={p_restaurant:restaurantId,p_slug:slug};
  const v=await rpc('acciones_ficha',ref);
  const a=v?.datos;
  if(!a?.ficha||a.tipo==='promo'||!validarFicha(a,true))return error(404,'accion');
  const modo=a.juego?.modo;
  if(modo&&!juegoOn)return error(404,'accion');
  if((modo==='cuestionario')!==(body.respuestas!=null)||esInstantaneo(a)!==(body.jugar===true))return error(422,'datos');
  // Con cuestionario se guardan las opciones elegidas. Con ruleta o rasca no hay nada que escribir.
  if(modo==='cuestionario'){
    if(!respuestasValidas(a.juego,body.respuestas))return error(422,'datos');
    respuesta=body.respuestas.map(x=>x+1).join(' · ');
  }else if(body.jugar)respuesta=modo;
  const {publication}=await rpc('quotes_context',{p_restaurant:restaurantId});
  if(!publication||!pricingFromSnapshot(publication.snapshot).sites.some(s=>s.id===a.locationId&&s.timezone===a.zona))
    return error(404,'accion');
  const input={version,aceptaBases,clave,respuesta,...origenSeguro(body.origen),sede:a.locationId,zona:a.zona,carta:publication.version};
  if(modo==='cuestionario')input.respuestas=body.respuestas;
  let foto;
  if(a.formato==='foto'){
    if(!almacen)return error(404,'accion');
    foto=await adjuntarObra({almacen,restaurantId,obra:body.obra});
    if(!foto.ok)return foto;
    input.obra=foto.datos;
  }
  const r=await rpc('acciones_participar',{...ref,p_user:user.id,p_input:input});
  if(!r.ok)return error(r.status,r.reason);
  await foto?.terminar();
  return {status:r.status,ok:true,entradaId:r.entradaId,estado:r.estado,fecha:r.fecha,...(r.minimo?{aciertos:r.aciertos,minimo:r.minimo}:{})};
}

// Proyección pública explícita. Ni la fila privada ni el proyecto viajan en la respuesta.
export async function accionFicha({rpc,body,ahora=Date.now(),registrar=true}){
  const {restaurantId,slug}=body;
  const missing=error(404,'accion');
  if(!identificador(restaurantId)||!identificador(slug))return missing;
  const ref={p_restaurant:restaurantId,p_slug:slug};
  const v=await rpc('acciones_ficha',ref);
  if(!v?.datos?.ficha)return missing;
  const a=v.datos,publica=validarFicha(a,true);
  if(!publica)return missing;
  const ctx=await rpc('quotes_context',{p_restaurant:restaurantId});
  if(!ctx?.publication)return missing;
  const {sites,promos}=pricingFromSnapshot(ctx.publication.snapshot,{now:ahora});
  const sede=sites.find(s=>s.id===a.locationId&&s.timezone===a.zona);
  if(!sede||sede.name.includes('@'))return missing;
  const estado=estadoEfectivo({inicio:a.inicio,fin:a.fin,estado:'activa'},ahora);
  const ficha={...publica,version:v.version,estado,tipo:a.tipo,titulo:a.titulo,sede:sede.name,
    zona:a.zona,inicio:a.inicio,fin:a.fin,bases:a.bases,reglas:a.reglas};
  if(a.tipo==='promo'){
    const matches=promos.filter(p=>p.code===a.codigo);
    const c=matches[0];
    if(matches.length!==1||!isDeepStrictEqual(a.condiciones,c))return missing;
    ficha.beneficio={codigo:c.code,porcentaje:c.percent,centimos:c.valueMinor,minimo:c.minSubtotalMinor,
      exclusiones:c.excludeIds.length>0,limite:c.maxUses,agotado:!!c.maxUses&&Number(ctx.redemptions?.[c.code]||0)>=c.maxUses};
  }else{
    ficha.premio=a.premio;
    ficha.unidades=a.unidades;
    ficha.plazoHoras=a.plazoHoras;
    if(a.referidos)ficha.referidos=a.referidos;
    if(a.juego)ficha.juego=juegoPublico(a.juego);
    if(a.tipo==='concurso'){
      ficha.criterios=a.criterios;
      // Quién juzga es privado. Cuántas personas y con qué pesos forma parte de las bases.
      ficha.jurado={criterios:a.jurado?.criterios||[],personas:a.jurado?.miembros.length||0};
      if(a.formato){ficha.formato=a.formato;ficha.popular=a.popular}
    }
  }
  const origen=origenSeguro(body.origen);
  if(registrar){
    // Una incidencia en la medición no impide leer las bases.
    try{
      const ok=await rpc('acciones_visita',{...ref,p_version:v.version,p_origen:origen.source,p_contenido:origen.content});
      if(!ok)return missing;
    }catch{/* La ficha sigue disponible sin contabilizar esta lectura. */}
  }
  return {status:200,ok:true,ficha,origen,ahora};
}
