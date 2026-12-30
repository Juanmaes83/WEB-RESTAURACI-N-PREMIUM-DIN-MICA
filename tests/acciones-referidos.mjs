// AR14 · Atribución, compra cobrada, topes, devoluciones, cierre y permisos. Todo ficticio.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararReferidos,ficha} from './support/acciones-referidos.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {validarAccion} from '../commerce/acciones.mjs';
import {leerEnlace,rutaFicha,rutaPropia} from '../commerce/acciones-ficha.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,post,sql,quotes,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_REFERIDOS_TEST'])process.env[k]='1';
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
const meritos=async a=>(await sql('select tipo,count(*)::int n from public.accion_meritos where accion_id=$1 group by 1 order by 1',[a.accionId])).map(x=>[x.tipo,x.n]);
try{
  const {persona,crear,participar,invitar,comprar}=await prepararReferidos(env),{vencer}=prepararSorteo(env);
  // Configuración: solo en sorteos, con ficha y entre uno y tres.
  const base={...datosSorteo,zona:'Europe/Madrid',fin:'2098-01-02T10:00+01:00'},vale=x=>validarAccion({...base,...x},Date.parse('2026-01-01'),{activar:true});
  assert.deepEqual(vale({ficha,referidos:{maximo:2}}).datos.referidos,{maximo:2});
  assert.equal(vale({referidos:{maximo:2}}).reason,'ficha');
  for(const referidos of [{},{maximo:0},{maximo:4},{maximo:1.5},'3'])assert.equal(vale({ficha,referidos}).reason,'referidos');
  // El código viaja en el enlace y se conserva al entrar con la cuenta. Cualquier otro texto se ignora.
  const codigoFalso='A'.repeat(16),ruta=rutaFicha(R1,randomUUID(),{source:'whatsapp',content:'invitacion'},codigoFalso);
  const leido=leerEnlace(new URL(ruta,'https://x.invalid').search);
  assert.equal(leido.invitacion,codigoFalso);
  assert.equal(rutaPropia(leido),ruta);
  assert.ok(!('invitacion' in leerEnlace(new URL(ruta.replace(codigoFalso,'<b>'),'https://x.invalid').search)));

  const a=await crear(),ana=await persona(),luis=await persona();
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:a.slug})).referidos,true);
  igual(await invitar(a,null),401,'session');
  igual(await invitar(a,ana,'codigo'),409,'participa');
  assert.equal((await participar(a,ana)).status,201);
  const dos=await Promise.all([invitar(a,ana,'codigo'),invitar(a,ana,'codigo')]);
  assert.match(dos[0].codigo,/^[0-9A-F]{16}$/);
  assert.equal(dos[0].codigo,dos[1].codigo,'un código por cuenta');
  const {codigo}=dos[0];
  assert.ok(!codigo.includes(ana.slice(0,6).toUpperCase()));
  igual(await invitar(a,ana,'aceptar',codigo),409,'propio');
  igual(await invitar(a,luis,'aceptar',codigoFalso),404,'codigo');
  for(const [paso,c] of [['aceptar',undefined],['aceptar','corto'],['mia',codigo],['sumar',undefined]])igual(await invitar(a,luis,paso,c),422,'datos');
  // Abrir la página no atribuye ni suma, y los méritos enviados desde el navegador no se leen.
  await quotes({action:'acciones-ficha',restaurantId:R1,slug:a.slug,origen:{source:'whatsapp',content:'invitacion'},invitacion:codigo});
  assert.equal((await sql('select 1 from public.accion_referidos')).length,0);
  let r=await invitar(a,luis,'aceptar',codigo,{entradas:99,peso:99,invitado:ana});
  assert.deepEqual([r.aceptada,r.entradas,r.participa],[true,0,false]);
  assert.equal((await invitar(a,luis,'aceptar',codigo)).aceptada,true,'repetir no duplica');
  // Llegar desde una invitación cuenta como visita e inscripción con su propia etiqueta.
  const origen={source:'whatsapp',content:'invitacion'};
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:a.slug,origen})).ok,true);
  assert.equal((await participar(a,luis,origen)).status,201);
  for(const t of ['visitas','entradas'])assert.equal((await sql(`select 1 from public.accion_${t} where accion_id=$1 and contenido='invitacion'`,[a.accionId])).length,1,t);
  // Primer código válido: el segundo no lo cambia. Tampoco vale invitarse mutuamente.
  const eva=await persona();
  await participar(a,eva);
  const otro=(await invitar(a,eva,'codigo')).codigo;
  igual(await invitar(a,luis,'aceptar',otro),409,'atribuida');
  igual(await invitar(a,ana,'aceptar',(await invitar(a,luis,'codigo')).codigo),409,'reciproca');
  console.log('PASS AR14 · código opaco, primera atribución, propio, mutuo y sin méritos del navegador');

  // Pedido sin pagar: nada. Tres avisos del mismo cobro y varias consultas: una entrada por parte.
  const compra=await comprar(luis,{cobrado:0});
  assert.equal((await invitar(a,luis)).entradas,0);
  for(let i=0;i<3;i++)await compra.aviso('payment.captured',3200,'cobro-uno');
  await Promise.all([invitar(a,luis),invitar(a,ana),invitar(a,luis),post('informe',a)]);
  assert.deepEqual([(await invitar(a,luis)).entradas,(await invitar(a,ana)).entradas],[1,1]);
  assert.deepEqual(await meritos(a),[['concedida',2]]);
  // Una segunda compra no suma. Una devolución parcial tampoco resta.
  await comprar(luis);
  await compra.aviso('refund.succeeded',500);
  assert.deepEqual([(await invitar(a,luis)).entradas,await meritos(a)],[1,[['concedida',2]]]);
  // Quien ya compraba no entra. Si el pedido anterior se vincula después de aceptar, tampoco genera mérito.
  const vieja=await persona();
  await comprar(vieja);
  igual(await invitar(a,vieja,'aceptar',codigo),409,'compra_previa');
  const tardia=await persona(),previa=await comprar(tardia);
  await sql('update public.orders set customer_user_id=null where ref=$1',[previa.ref]);
  await invitar(a,tardia,'aceptar',codigo);
  await comprar(tardia);
  assert.equal((await invitar(a,tardia)).entradas,0);
  // Compra en otra sede: no pertenece a esta acción.
  const lejos=await persona();
  await invitar(a,lejos,'aceptar',codigo);
  await comprar(lejos,{sede:'local-b'});
  assert.equal((await invitar(a,lejos)).entradas,0);
  assert.equal((await invitar(a,ana)).entradas,1);
  console.log('PASS AR14 · tres avisos una recompensa, primera compra cobrada, compra previa y otra sede');

  // Tope de tres para quien invita. La persona invitada conserva la suya.
  const b=await crear({titulo:'Tope'}),jefa=await persona(),amigos=[];
  await participar(b,jefa);
  const suyo=(await invitar(b,jefa,'codigo')).codigo;
  for(let i=0;i<4;i++){
    const x=await persona();
    await invitar(b,x,'aceptar',suyo);
    amigos.push({x,o:await comprar(x)});
    assert.equal((await invitar(b,x)).entradas,1);
  }
  assert.deepEqual([(await invitar(b,jefa)).entradas,await meritos(b)],[3,[['concedida',7],['tope',1]]]);
  // Devolución total antes del cierre: se retira a ambas partes, una vez.
  await amigos[0].o.aviso('refund.succeeded',3200);
  for(let i=0;i<3;i++)await invitar(b,jefa);
  assert.deepEqual([(await invitar(b,jefa)).entradas,(await invitar(b,amigos[0].x)).entradas],[2,0]);
  assert.deepEqual(await meritos(b),[['concedida',7],['revertida',2],['tope',1]]);
  // Una compra nueva y cobrada de esa persona vuelve a contar.
  await comprar(amigos[0].x);
  assert.deepEqual([(await invitar(b,amigos[0].x)).entradas,(await invitar(b,jefa)).entradas],[1,3]);
  // Al cerrar se pone al día sola, aunque nadie haya consultado. Después, solo incidencias.
  await amigos[1].o.aviso('refund.succeeded',3200);
  await participar(b,amigos[2].x);
  await vencer(b.accionId);
  assert.equal((await post('cerrar',b)).status,201);
  assert.equal((await sql("select 1 from public.accion_meritos where accion_id=$1 and tipo='revertida'",[b.accionId])).length,4);
  const cierre=async()=>JSON.stringify(await sql('select elegibles,recuentos from public.accion_cierres where accion_id=$1',[b.accionId])),antes=await cierre();
  await amigos[2].o.aviso('refund.succeeded',3200);
  let informe;
  for(let i=0;i<2;i++)informe=await post('informe',b);
  assert.deepEqual(informe.referidos,{enlaces:1,aceptadas:4,compras:3,entradas:5,topes:1,revertidas:4,incidencias:2});
  assert.equal(await cierre(),antes);
  assert.equal(JSON.parse(antes)[0].elegibles.length,2,'las entradas adicionales no añaden personas al sorteo simple');
  igual(await invitar(b,await persona(),'aceptar',suyo),409,'plazo');
  console.log('PASS AR14 · tope de tres, reversión única, recompra y cierre sin recalcular');

  // No toca el club ni devuelve identidades. Otra acción y otro restaurante no comparten códigos.
  assert.equal((await sql('select 1 from public.reward_moves')).length,0);
  const todo=JSON.stringify([informe,await invitar(b,jefa)]);
  for(const {x,o} of amigos)assert.ok(!todo.includes(x)&&!todo.includes(o.ref));
  igual(await invitar(a,await persona(),'aceptar',suyo),404,'codigo');
  igual(await invitar(a,ana,'mia',undefined,{restaurantId:R2}),404,'accion');
  await assert.rejects(sql("update public.accion_meritos set tipo='concedida' where accion_id=$1",[b.accionId]));
  const sin=await crear({titulo:'Sin invitaciones',referidos:undefined});
  igual(await invitar(sin,ana),404,'accion');
  assert.equal((await post('informe',sin)).referidos,null);
  await post('cancelar',{...a,datos:{motivo:'Cambio'}});
  igual(await invitar(a,ana),404,'accion');
  process.env.ACCIONES_REFERIDOS_TEST='';
  igual(await invitar(b,jefa),404,'accion');
  assert.ok(!('referidos' in await quotes({action:'acciones-ficha',restaurantId:R1,slug:b.slug})));
  igual(await post('crear',{datos:{...datosSorteo,ficha,referidos:{maximo:3}}}),409,'referidosApagados');
  for(const role of ['anon','authenticated','service_role']){
    for(const t of ['accion_invitaciones','accion_referidos','accion_meritos','accion_meritos_vivos'])
      assert.equal((await sql(`select has_table_privilege($1,$2,'select,insert,update,delete') x`,[role,'public.'+t]))[0].x,false,role+t);
    for(const f of ['acciones_referidos_sync(uuid,uuid)','acciones_referidos_resumen(uuid,uuid)'])
      assert.equal((await sql(`select has_function_privilege($1,$2,'execute') x`,[role,'public.'+f]))[0].x,false,role+f);
    assert.equal((await sql(`select has_function_privilege($1,'public.acciones_referido(uuid,uuid,uuid,text,text)','execute') x`,[role]))[0].x,role==='service_role');
  }
  assert.equal((await sql("select 1 from pg_class where relname in ('accion_invitaciones','accion_referidos','accion_meritos') and relrowsecurity")).length,3);
  console.log('PASS AR14 · aparte del club, sin identidades, apagado, cancelación, RLS y funciones privadas');
}finally{await close()}
