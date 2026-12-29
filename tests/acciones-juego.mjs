// AR15 · Cuestionario, pesos y premio inmediato: proporciones exactas, existencias, reintentos y permisos. Todo ficticio.
import assert from 'node:assert/strict';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararJuego,preguntas,cuestionario,ruleta} from './support/acciones-juego.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {validarAccion} from '../commerce/acciones.mjs';
import {elegirPonderado} from '../server/acciones-juego.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,post,sql,quotes,rpc,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_REFERIDOS_TEST','ACCIONES_JUEGO_TEST'])process.env[k]='1';
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
try{
  const {persona,crear,entrar,jugar,invitar,comprar,participar}=await prepararJuego(env),{vencer,filas,importar}=prepararSorteo(env);
  const vale=x=>validarAccion({...datosSorteo,zona:'Europe/Madrid',ficha,...x},Date.parse('2026-01-01'),{activar:true});
  // Configuración. En ruleta y rasca el premio y las unidades salen de las existencias.
  const v=vale({juego:ruleta(),premio:'',unidades:99,suplentes:7}).datos;
  assert.deepEqual([v.unidades,v.suplentes,v.premio],[5,0,'2 × Postre · 3 × Café']);
  assert.equal(vale({juego:{modo:'ponderado'}}).reason,'ponderado');
  assert.equal(vale({juego:ruleta(),referidos:{maximo:1}}).reason,'referidos');
  assert.equal(vale({juego:cuestionario,ficha:undefined}).reason,'ficha');
  for(const juego of [{},{modo:'magia'},[],ruleta({jugadas:4}),ruleta({jugadas:10001}),ruleta({premios:[]}),ruleta({premios:[{nombre:'A',unidades:0}]}),ruleta({premios:[{nombre:'A',unidades:1},{nombre:'A',unidades:1}]}),
    {...cuestionario,minimo:4},{...cuestionario,minimo:0},{...cuestionario,preguntas:[]},{...cuestionario,minimo:1,preguntas:[{...preguntas[0],correcta:2}]},{...cuestionario,minimo:1,preguntas:[{...preguntas[0],opciones:['Sí','Sí']}]}])
    assert.equal(vale({juego}).reason,'juego',JSON.stringify(juego));

  // Cuestionario: se corrige en el servidor con la versión activa.
  const q=await crear(cuestionario),[ana,luis,eva]=[await persona(),await persona(),await persona()];
  const publica=await quotes({action:'acciones-ficha',restaurantId:R1,slug:q.slug});
  assert.equal(publica.participar,true);
  assert.ok(!JSON.stringify(publica).includes('correcta'),'las respuestas correctas no salen');
  for(const extra of [{},{respuestas:[0,1]},{respuestas:[0,1,2]},{respuestas:[0,1,'0']},{respuestas:[0,1,0],jugar:true}])igual(await entrar(q,ana,extra),422,'datos');
  const clave='cuestionario-uno',ok=await entrar(q,ana,{respuestas:[0,1,1],aciertos:3},clave);
  assert.deepEqual([ok.status,ok.estado,ok.aciertos,ok.minimo],[201,'valida',2,2]);
  assert.deepEqual(await entrar(q,ana,{respuestas:[0,1,1]},clave),{...ok,status:200});
  igual(await entrar(q,ana,{respuestas:[0,1,0]},clave),409,'duplicada');
  const mal=await entrar(q,luis,{respuestas:[1,0,1]});
  assert.deepEqual([mal.status,mal.estado,mal.aciertos],[201,'rechazada',0]);
  igual(await entrar(q,luis,{respuestas:[0,1,0]}),409,'duplicada');
  await entrar(q,eva,{respuestas:[0,1,0]});
  const [guardada]=await sql('select j.*,e.revision,e.motivo from public.accion_jugadas j join public.accion_entradas e on e.id=j.entrada where e.identidad=$1',[luis]);
  assert.deepEqual([guardada.respuestas,guardada.revision,guardada.motivo],[[1,0,1],q.revision,'cuestionario']);
  // Ni la moderación ni una importación saltan el cuestionario.
  igual(await post('moderar',{...q,datos:{id:mal.entradaId,version:0,estado:'valida',motivo:'Amigo'}}),409,'cuestionario');
  igual(await importar(q,filas(['Zoe'])),409,'metodo');
  assert.deepEqual((await post('informe',q)).juego,{modo:'cuestionario',minimo:2,preguntas:3,hechas:3,superadas:2});
  await sql("update public.acciones set datos=datos||'{\"suplentes\":0}' where id=$1",[q.accionId]);
  await vencer(q.accionId);
  assert.equal((await post('cerrar',q)).acta.total,2);
  assert.equal((await post('resolver',q)).acta.resolucion.metodo,'sorteo');
  console.log('PASS AR15 · cuestionario corregido en servidor, versión, un intento y sin atajos');

  // Pesos: recorrer todos los enteros posibles da la proporción exacta, sin depender de la suerte.
  const cuenta={},ids=['a','b','c'],pesos=[1,2,4];
  for(let t=0;t<7;t++){const [g]=elegirPonderado(ids,pesos,1,0,(d,h)=>{assert.deepEqual([d,h],[0,7]);return t}).titulares;cuenta[g]=(cuenta[g]||0)+1}
  assert.deepEqual(cuenta,{a:1,b:2,c:4});
  const pares={};
  for(let t=0;t<7;t++){
    const fuera=t<1?0:t<3?1:2,resto=7-pesos[fuera];
    for(let s=0;s<resto;s++){let n=0;const r=elegirPonderado(ids,pesos,1,1,(d,h)=>n++?(assert.equal(h,resto),s):t);
      assert.notEqual(r.titulares[0],r.reservas[0]);pares[r.titulares[0]+r.reservas[0]]=(pares[r.titulares[0]+r.reservas[0]]||0)+1}
  }
  assert.deepEqual(pares,{ab:2,ac:4,ba:2,bc:8,ca:4,cb:8});
  for(const mal of [[ids,[1,2],1,0],[ids,[1,0,2],1,0],[ids,[1,1.5,2],1,0],[ids,pesos,3,1],[['a','a','b'],pesos,1,0]])assert.throws(()=>elegirPonderado(...mal),RangeError);

  const p=await crear({modo:'ponderado'},{referidos:{maximo:3}}),jefa=await persona(),amiga=await persona(),sola=await persona();
  for(const x of [jefa,amiga,sola])assert.equal((await participar(p,x)).status,201);
  const {codigo}=await invitar(p,jefa,'codigo');
  await invitar(p,amiga,'aceptar',codigo);
  const compra=await comprar(amiga);
  assert.equal((await invitar(p,jefa)).entradas,1);
  await vencer(p.accionId);
  const {acta}=await post('cerrar',p);
  assert.deepEqual([acta.total,acta.oportunidades],[3,5]);
  const [cierre]=await sql('select elegibles,pesos from public.accion_cierres where accion_id=$1',[p.accionId]);
  const de=Object.fromEntries((await sql('select id,identidad from public.accion_entradas where accion_id=$1',[p.accionId])).map(e=>[e.identidad,cierre.pesos[cierre.elegibles.indexOf(e.id)]]));
  assert.deepEqual([de[jefa],de[amiga],de[sola]],[2,2,1]);
  // Una devolución tardía no cambia los pesos ni la huella.
  await compra.aviso('refund.succeeded',3200);
  await post('informe',p);
  assert.equal((await post('cerrar',p)).acta.huella,acta.huella);
  igual(await post('resolver',{...p,datos:{pesos:[9,9,9]}}),422,'datos');
  const fallo=(await post('resolver',p)).acta.resolucion;
  assert.deepEqual([fallo.metodo,fallo.algoritmo,fallo.titulares.length],['ponderado','acumulado-sin-reemplazo/randomInt/v1',1]);
  assert.deepEqual((await post('resolver',p)).acta.resolucion,fallo);
  console.log('PASS AR15 · proporción exacta, sin reemplazo, pesos acreditados y fijados al cerrar');

  // Una unidad y cien solicitudes a la vez: cien jugadas, una concesión.
  const cien=await crear({modo:'rasca',jugadas:100,premios:[{nombre:'Cena',unidades:1}]}),gente=await Promise.all(Array.from({length:100},persona));
  igual(await jugar(cien,gente[0]),409,'participa');
  igual(await entrar(cien,gente[0]),422,'datos');
  const altas=await Promise.all(gente.map(x=>entrar(cien,x,{jugar:true})));
  assert.ok(altas.every(r=>r.status===201));
  igual(await entrar(cien,await persona(),{jugar:true}),409,'agotado');
  assert.deepEqual((await jugar(cien,gente[0],'mia')).jugada,null);
  const tiradas=await Promise.all(gente.map(x=>jugar(cien,x,'jugar',{premio:'Cena',azar:'0',resultado:1})));
  assert.equal(tiradas.filter(r=>r.jugada.premio==='Cena').length,1,'todas las jugadas usadas: el premio sale una vez');
  const otra=await Promise.all(gente.map(x=>jugar(cien,x)));
  assert.deepEqual(otra,tiradas,'repetir devuelve la misma jugada');
  assert.deepEqual(await sql('select unidades,quedan from public.accion_existencias where accion_id=$1',[cien.accionId]),[{unidades:1,quedan:0}]);
  assert.equal((await sql('select 1 from public.accion_entregas where accion_id=$1',[cien.accionId])).length,1);
  await assert.rejects(sql('update public.accion_existencias set quedan=-1 where accion_id=$1',[cien.accionId]));

  // El entero decide el tramo: dos postres, tres cafés y cinco sin premio sobre diez jugadas.
  for(const [azar,premio] of [['0','Postre'],['1','Postre'],['2','Café'],['4','Café'],['5',null],['9',null],['10','Postre'],['340282366920938463463374607431768211455',null]]){
    const r=await crear(ruleta()),x=await persona();
    await entrar(r,x,{jugar:true});
    const una=await rpc('acciones_jugar',{p_restaurant:R1,p_slug:r.slug,p_user:x,p_azar:azar});
    assert.equal(una.jugada.premio,premio,azar);
  }
  assert.equal(BigInt('340282366920938463463374607431768211455')%10n,5n);
  console.log('PASS AR15 · cien solicitudes, una concesión, repetición idéntica y tramos exactos');

  // El premio usa el contrato de entrega de AR10, con su propio nombre.
  const r=await crear(ruleta({jugadas:5})),cinco=await Promise.all(Array.from({length:5},persona));
  for(const x of cinco)await entrar(r,x,{jugar:true});
  igual(await rpc('acciones_jugar',{p_restaurant:R1,p_slug:r.slug,p_user:cinco[0],p_azar:'-1'}),422,'datos');
  const salidas=[];
  for(const x of cinco)salidas.push((await jugar(r,x)).jugada.premio);
  assert.deepEqual(salidas.sort(),['Café','Café','Café','Postre','Postre']);
  const premio=extra=>env.http({action:'acciones-premio',restaurantId:R1,slug:r.slug,...extra},cinco[0]);
  const mio=await premio({emitir:true});
  assert.equal(mio.estado,'adjudicada');
  assert.equal(mio.premio,(await jugar(r,cinco[0],'mia')).jugada.premio);
  const entrega=await post('entregar',{datos:{codigo:mio.codigo,locationId:'local-a',confirmar:true}});
  assert.deepEqual([entrega.ok,entrega.premio.premio],[true,mio.premio]);
  assert.equal((await premio()).estado,'entregada');
  assert.deepEqual((await post('ver',r)).premios.map(x=>x.premio).sort(),salidas);
  assert.deepEqual((await post('informe',r)).juego,{modo:'ruleta',jugadas:5,hechas:5,premios:[{nombre:'Postre',unidades:2,quedan:0},{nombre:'Café',unidades:3,quedan:0}]});
  // Con premios concedidos no se cancela. Ni cierre ni sorteo posterior. Se archiva al terminar las entregas.
  igual(await post('cancelar',{...r,datos:{motivo:'Cambio'}}),409,'estado');
  const suya=(await sql('select id from public.accion_entradas where accion_id=$1 limit 1',[r.accionId]))[0].id;
  igual(await post('moderar',{...r,datos:{id:suya,version:0,estado:'rechazada',motivo:'No'}}),409,'metodo');
  await vencer(r.accionId);
  igual(await post('cerrar',r),409,'metodo');
  igual(await post('archivar',r),409,'premios');
  await sql("update public.accion_entregas set estado='entregada',entregada=now(),actor=$2 where accion_id=$1 and estado='adjudicada'",[r.accionId,owner]);
  assert.equal((await post('archivar',r)).status,200);
  // Fuera de plazo no se juega, aunque la inscripción exista.
  const t=await crear(ruleta()),tarde=await persona();
  await entrar(t,tarde,{jugar:true});
  const suyo=()=>env.http({action:'acciones-premio',restaurantId:R1,slug:t.slug},tarde);
  assert.equal((await suyo()).estado,'pendiente');
  await vencer(t.accionId);
  assert.equal((await suyo()).estado,'sin_premio','sin jugar a tiempo no queda pendiente para siempre');
  igual(await jugar(t,tarde),409,'plazo');
  assert.equal((await jugar(t,tarde,'mia')).abierta,false);
  console.log('PASS AR15 · entrega con nombre propio, sin cancelar ni cerrar, archivo y plazo');

  const s=await crear(undefined);
  igual(await jugar(s,ana),404,'accion');
  igual(await jugar(cien,null),401,'session');
  igual(await jugar(cien,gente[0],'trampa'),422,'paso');
  igual(await jugar(cien,gente[0],'mia',{restaurantId:R2}),404,'accion');
  process.env.ACCIONES_JUEGO_TEST='';
  igual(await jugar(cien,gente[0]),404,'accion');
  igual(await entrar(t,ana,{jugar:true}),404,'accion');
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:t.slug})).participar,false);
  igual(await post('crear',{datos:{...datosSorteo,ficha,juego:ruleta()}}),409,'juegoApagado');
  for(const role of ['anon','authenticated','service_role']){
    for(const tabla of ['accion_existencias','accion_jugadas'])assert.equal((await sql(`select has_table_privilege($1,$2,'select,insert,update,delete') x`,[role,'public.'+tabla]))[0].x,false,role+tabla);
    assert.equal((await sql(`select has_function_privilege($1,'public.acciones_juego_resumen(uuid,uuid)','execute') x`,[role]))[0].x,false);
    assert.equal((await sql(`select has_function_privilege($1,'public.acciones_jugar(uuid,uuid,uuid,text)','execute') x`,[role]))[0].x,role==='service_role');
  }
  assert.equal((await sql("select 1 from pg_class where relname in ('accion_existencias','accion_jugadas') and relrowsecurity")).length,2);
  console.log('PASS AR15 · apagado, otro restaurante, RLS y funciones privadas');
}finally{await close()}
