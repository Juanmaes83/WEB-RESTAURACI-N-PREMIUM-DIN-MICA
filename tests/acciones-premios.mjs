// AR10 · Código de un uso, permisos, plazo, suplentes, historial y publicación sin datos personales.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {pieza,verificarPieza} from '../commerce/acciones-redes.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,manager,other,sql,post,http,quotes,rpc,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST='1';
const {crear,vencer,importar,filas}=prepararSorteo(env);
const atencion=randomUUID(),cocina=randomUUID(),mostradorB=randomUUID();
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
try{
  for(const [id,sede,rol] of [[atencion,'local-a','attention'],[cocina,'local-a','kitchen'],[mostradorB,'local-b','attention']]){
    await sql('insert into auth.users(id) values ($1)',[id]);
    await sql('insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,$3,$4)',[R1,id,sede,rol]);
  }
  const sortear=async(nombres,cambios)=>{
    const ref=await crear(nombres,cambios);
    for(const op of ['cerrar','resolver'])assert.equal((await post(op,ref)).status,201,op);
    return ref;
  };
  const premios=async(ref,user)=>(await post('ver',{accionId:ref.accionId},user)).premios;
  const emitir=(ref,p,user=owner,x={})=>post('emitir',{...ref,datos:{plaza:p.plaza,entrada:p.entrada.id,motivo:'Respondió desde su cuenta'},...x},user);
  const sustituir=(ref,p,causa='renuncia',x={},user=owner)=>post('sustituir',{...ref,datos:{plaza:p.plaza,entrada:p.entrada.id,causa,motivo:'Lo comunica por mensaje'},...x},user);
  const entregar=(codigo,user=atencion,x={},locationId='local-a',confirmar=true)=>post('entregar',{datos:{codigo,locationId,confirmar},...x},user);

  const ref=await sortear(['Ana','Luis','Eva','Paz'],{titulo:'Cena',unidades:2,suplentes:1});
  const acta=(await post('ver',{accionId:ref.accionId})).acta;
  let lista=await premios(ref);
  assert.deepEqual(lista.map(p=>p.entrada.id),acta.resolucion.titulares.map(t=>t.id));
  assert.ok(lista.every(p=>p.estado==='adjudicada'&&p.historial.length===1&&Date.parse(p.limite)-Date.parse(acta.resolucion.fecha)===48*36e5));
  assert.equal((await premios(ref,editor)),undefined,'editar no enseña premios');
  console.log('PASS AR10 · una fila por premio y plazo contado desde el sorteo');

  // Permisos: gestionar no es entregar, y atención no ve nada más.
  igual(await emitir(ref,lista[0],atencion),404,'accion');   // Ni siquiera confirma que existe.
  igual(await emitir(ref,lista[0],editor),403,'role');
  igual(await emitir(ref,lista[0],owner,{datos:{plaza:1,entrada:lista[0].entrada.id,motivo:' '}}),422,'motivo');
  const uno=await emitir(ref,lista[0],manager);
  assert.match(uno.codigo,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  const [fila]=await sql('select codigo from public.accion_entregas where accion_id=$1 and plaza=1',[ref.accionId]);
  assert.match(fila.codigo,/^[0-9a-f]{64}$/);
  for(const t of ['accion_entregas','accion_entrega_eventos','accion_operaciones'])
    assert.ok(!JSON.stringify(await sql('select * from public.'+t)).includes(uno.codigo),'código en claro en '+t);
  igual(await entregar(uno.codigo,editor),403,'role');
  igual(await entregar(uno.codigo,cocina),403,'role');
  igual(await entregar(uno.codigo,other),403,'role');
  igual(await entregar(uno.codigo,mostradorB,{},'local-b'),409,'otra_sede');
  igual(await entregar(uno.codigo,mostradorB,{},'local-a'),403,'role');
  igual(await entregar(uno.codigo,owner,{restaurantId:R2}),422,'codigo');
  igual(await entregar('AAAA-BBBB-CCCC'),422,'codigo');
  igual(await entregar('no'),422,'codigo');
  const vista=await post('listar',{},atencion);
  assert.deepEqual([vista.status,vista.sedes.map(s=>[s.id,s.ver,s.gestionar,s.entregar])],[200,[['local-a',false,false,true]]]);
  assert.equal(JSON.stringify(vista).includes(ref.accionId),false,'atención no recibe acciones');
  igual(await post('ver',{accionId:ref.accionId},atencion),404,'accion');
  igual(await post('entradas',ref,atencion),404,'accion');
  igual(await post('listar',{},cocina),403,'role');
  console.log('PASS AR10 · permisos, sede, restaurante y código sin guardar en claro');

  // Código nuevo invalida el anterior. Mirar no entrega. Entregar sirve una sola vez.
  const dos=await emitir(ref,lista[0]);
  igual(await entregar(uno.codigo),422,'codigo');
  const mirar=await entregar(dos.codigo.toLowerCase().replaceAll('-',' '),atencion,{},'local-a',false);
  assert.deepEqual([mirar.status,mirar.premio.entregada,mirar.premio.referencia],[200,null,lista[0].entrada.referencia]);
  assert.deepEqual(Object.keys(mirar.premio).sort(),['alias','entregada','plaza','premio','referencia','titulo','zona']);
  const clave=randomUUID();
  const dado=await entregar(dos.codigo,atencion,{clave});
  assert.ok(dado.premio.entregada);
  assert.deepEqual(await entregar(dos.codigo,atencion,{clave}),dado,'la respuesta perdida se recupera');
  igual(await entregar(dos.codigo),409,'entregada');
  igual(await entregar(dos.codigo,manager,{clave}),409,'entregada');
  igual(await sustituir(ref,lista[0]),409,'premio');
  igual(await emitir(ref,lista[0]),409,'premio');
  igual(await post('archivar',ref),409,'premios');
  console.log('PASS AR10 · un solo uso, código antiguo rechazado y respuesta perdida recuperada');

  // Renuncia: asciende la primera reserva, sin sortear y con el código anterior inutilizado.
  const previo=await emitir(ref,lista[1]);
  igual(await sustituir(ref,lista[1],'vencida'),409,'premio_vigente');
  const renuncia=randomUUID();
  const tras=await sustituir(ref,lista[1],'renuncia',{clave:renuncia});
  assert.equal(tras.premios[1].entrada.id,acta.resolucion.reservas[0].id);
  igual(await entregar(previo.codigo),422,'codigo');
  const otra=await sustituir(ref,lista[1],'renuncia',{clave:renuncia});
  assert.deepEqual(otra.premios,tras.premios,'repetir no gasta otro suplente');
  igual(await sustituir(ref,lista[1]),409,'premio');
  assert.deepEqual((await post('ver',{accionId:ref.accionId})).acta,acta,'el acta no cambia');
  assert.equal((await sql('select 1 from public.accion_resoluciones where accion_id=$1',[ref.accionId])).length,1);
  // Vence el plazo del suplente y ya no queda nadie.
  lista=await premios(ref);
  const tarde=await emitir(ref,lista[1]);
  await sql("update public.accion_entregas set limite=now()-interval '1 minute',vence=now()-interval '1 minute' where accion_id=$1 and plaza=2",[ref.accionId]);
  igual(await entregar(tarde.codigo),409,'codigo_vencido');
  igual(await emitir(ref,lista[1]),409,'premio_vencido');
  const fin=(await sustituir(ref,lista[1],'vencida')).premios[1];
  assert.deepEqual([fin.estado,fin.entrada],['sin_adjudicar',null]);
  assert.deepEqual(fin.historial.map(h=>h.tipo),['adjudicada','codigo','renuncia','ascendida','codigo','vencida','sin_adjudicar']);
  assert.ok(fin.historial.every(h=>h.actor&&h.fecha));
  assert.equal(fin.historial[2].motivo,'Lo comunica por mensaje');
  await assert.rejects(sql("update public.accion_entrega_eventos set motivo='x'"),/acta inmutable/);
  console.log('PASS AR10 · renuncia, vencimiento, suplente en orden, sin adjudicar e historial fijo');

  // Publicación: solo referencias. El texto con una referencia retirada deja de ser válido.
  const con=await crear([],{titulo:'Aniversario',unidades:1,suplentes:1},false);
  const contactos=filas(['p1','p2','p3']).map((x,i)=>({...x,alias:['@maria','600123123','CalleMayor1'][i],
    text:'Cena, maria@example.invalid, 600 123 123, Calle Mayor 1'}));
  assert.equal((await importar(con,contactos)).status,200);
  await vencer(con.accionId);
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,con)).status,201,op);
  const leer=(op,f)=>post(op,f);
  const q={accionId:con.accionId,accionVersion:2,finalidad:'resultado'};
  const publica=pieza(await verificarPieza(leer,q),'resultado','Centro');
  const [ganador]=await premios(con);
  assert.ok(publica.texto.includes(ganador.entrada.referencia));
  assert.ok(!/@|600|Mayor|Calle|maria/i.test(JSON.stringify(publica)),'sin dirección, correo ni teléfono');
  assert.deepEqual(Object.keys(publica).sort(),['accionId','accionVersion','dia','finalidad','nombre','texto','titular']);
  assert.ok(await verificarPieza(leer,publica));
  assert.equal(await verificarPieza((op,f)=>post(op,f,editor),q),null,'editar no publica resultados');
  assert.equal(await verificarPieza(leer,{...q,finalidad:'anuncio'}),null);
  await sustituir(con,ganador);
  assert.equal(await verificarPieza(leer,publica),null,'texto antiguo bloqueado');
  const segunda=pieza(await verificarPieza(leer,q),'resultado','Centro',true);
  assert.ok(!segunda.texto.includes(ganador.entrada.referencia)&&/Winning references/.test(segunda.texto));
  const [ultima]=await premios(con);
  const ok=await emitir(con,ultima);
  assert.equal((await entregar(ok.codigo,owner)).status,200);
  assert.equal((await post('archivar',con)).status,200,'sin premios pendientes se archiva');
  console.log('PASS AR10 · resultado público con referencias, texto obsoleto bloqueado y archivo');

  // Participación con cuenta: cada persona ve lo suyo y pide su código.
  const ficha={organizador:'Casa',requisitos:'Mayores',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo',reclamacion:'En persona'};
  const web=await crear([],{titulo:'Web',unidades:1,suplentes:1,ficha},false);
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[web.accionId]);
  const gente=[editor,manager,other];
  setUserResolver(async id=>id==='dudosa'?{id:other,email:'q@example.invalid',emailVerified:false}:id?{id,email:'q@example.invalid',emailVerified:true}:null);
  const mio=(user,emite,x={})=>http({action:'acciones-premio',restaurantId:R1,slug,...(emite===undefined?{}:{emitir:emite}),...x},user);
  for(const u of gente)
    assert.equal((await http({action:'acciones-participar',restaurantId:R1,slug,version:2,aceptaBases:true,respuesta:'Cena',origen:{source:'web',content:'qr'},clave:randomUUID()},u)).status,201);
  igual(await mio(null),401,'session');
  igual(await mio('dudosa'),403,'email-unverified');
  igual(await mio(owner,false,{slug:randomUUID()}),404,'accion');
  igual(await mio(owner,'si'),422,'datos');
  assert.equal((await mio(owner)).estado,'sin_entrada');
  assert.equal((await mio(editor)).estado,'pendiente');
  assert.equal((await mio(editor,true)).codigo,undefined);
  await vencer(web.accionId);
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,web)).status,201);
  const quien=async estado=>{for(const u of gente)if((await mio(u)).estado===estado)return u};
  const gana=await quien('adjudicada'),espera=await quien('suplente'),nada=await quien('sin_premio');
  assert.equal(new Set([gana,espera,nada]).size,3);
  for(const [u,estado] of [[espera,'suplente'],[nada,'sin_premio']]){
    const r=await mio(u,true);
    assert.deepEqual([r.estado,r.codigo],[estado,undefined],'sin premio no hay código');
  }
  const sin=await mio(gana);
  assert.equal(sin.codigo,undefined);
  const pase=await mio(gana,true);
  const dura=Date.parse(pase.vence)-Date.now();
  assert.ok(dura>13*6e4&&dura<=15*6e4,'dura 15 minutos');
  const pase2=await mio(gana,true);
  igual(await entregar(pase.codigo),422,'codigo');
  assert.equal((await premios(web))[0].historial.filter(h=>h.tipo==='codigo').length,1,'renovar no llena el historial');
  assert.equal((await entregar(pase2.codigo)).status,200);
  assert.equal((await mio(gana)).estado,'entregada');
  assert.equal((await mio(espera)).estado,'sin_premio','sin premios pendientes ya no hay espera');
  assert.equal((await sql('select 1 from public.customers')).length,0,'no crea clientes');
  assert.equal((await sql('select 1 from public.reward_moves')).length,0,'no toca los puntos del Club');
  console.log('PASS AR10 · resultado propio, código de 15 minutos y ningún alta en el Club');

  // Apagado: ninguna de las tres operaciones responde.
  delete process.env.ACCIONES_PARTICIPAR_TEST;
  igual(await mio(gana),404,'accion');
  delete process.env.ACCIONES_TEST;
  for(const op of ['emitir','sustituir','entregar'])igual(await post(op,op==='entregar'?{datos:{}}:{...web,datos:{}}),404,'apagado');
  igual(await post('listar',{},atencion),404,'apagado');
  // Las funciones y tablas nuevas no son accesibles para el navegador.
  const [{n}]=await sql(`select count(*)::int n from pg_proc where pronamespace='public'::regnamespace
    and proname in ('acciones_premiar','acciones_entregar','acciones_premio','acciones_adjudicar','acciones_premios_lista','acciones_referencia')
    and (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute') or not 'search_path=""'=any(proconfig))`);
  assert.equal(n,0);
  const tablas=await sql("select relrowsecurity rls,has_table_privilege('service_role',oid,'select') lee from pg_class where relname in ('accion_entregas','accion_entrega_eventos')");
  assert.deepEqual(tablas,[{rls:true,lee:false},{rls:true,lee:false}]);
  console.log('PASS AR10 · apagado, RLS y funciones privadas');
}finally{await close()}
