// AR12 · Foto limpia y privada, revisión de derechos, retirada, voto único y mención popular separada del jurado.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {almacenPrueba,jpegFicticio} from './support/acciones-fotos.mjs';
import {limpiarJpeg} from '../commerce/acciones-imagen.mjs';
import {almacenSupabase} from '../server/acciones-medios.mjs';
import {setAlmacenFactory,setUserResolver} from '../server/commerce-http.mjs';
// Limpieza: ni ubicación, ni comentarios, ni datos pegados al final.
const limpio=limpiarJpeg(jpegFicticio({cola:'<script>dato</script>'}));
assert.deepEqual([limpio.ancho,limpio.alto],[800,600]);
assert.ok(!/Exif|GPS|autor|script|JFIF/.test(Buffer.from(limpio.bytes).toString('latin1')));
assert.deepEqual(limpiarJpeg(limpio.bytes).bytes,limpio.bytes,'limpiar dos veces da lo mismo');
const png=Uint8Array.from([0x89,0x50,0x4e,0x47,...Array(200).fill(0)]);
const cortado=jpegFicticio().slice(0,-3);
for(const malo of [png,cortado,new Uint8Array(10),jpegFicticio({ancho:300}),jpegFicticio({ancho:9000}),
  jpegFicticio({extra:[0xff,0x01,0,2]}),Buffer.from('<svg onload=alert(1)>'.padEnd(300))])assert.equal(limpiarJpeg(new Uint8Array(malo)),null);
console.log('PASS AR12 · JPEG rehecho sin metadatos; otros formatos, tamaños y archivos cortados rechazados');

const env=await entornoAcciones();
const {R1,R2,owner,editor,other,sql,post,http,quotes,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST=process.env.ACCIONES_FOTOS_TEST='1';
const almacen=almacenPrueba();
setAlmacenFactory(()=>almacen);
setUserResolver(async id=>id?{id,email:'q@example.invalid',emailVerified:!String(id).startsWith('ffff')}:null);
const {vencer}=prepararSorteo(env);
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
const ficha={organizador:'Casa',requisitos:'Mayores',privacidad:'Solo concurso',contacto:'Recepción',resolucion:'Jurado',reclamacion:'En persona'};
const jurado={criterios:[{nombre:'Luz',peso:10}],miembros:[owner]};
const base={...datosSorteo,tipo:'concurso',titulo:'La mejor foto de la terraza',criterios:'Luz y encuadre',suplentes:0,ficha,jurado,formato:'foto',popular:{horas:24}};
const crear=async(x={})=>{
  const {accionId}=await post('crear',{datos:{...base,...x}});
  const r=await post('activar',{accionId,revision:1});
  if(r.status!==200)return r;
  return {accionId,revision:2,slug:r.resultado.slug};
};
const obra=(a,paso,user,x={})=>http({action:'acciones-obra',restaurantId:R1,slug:a.slug,paso,...x},user);
const enviar=(a,user,o,x={})=>http({action:'acciones-participar',restaurantId:R1,slug:a.slug,version:2,aceptaBases:true,respuesta:'Tarde en la terraza',
  origen:{source:'web',content:'qr'},clave:randomUUID(),obra:{...o,derechos:true},...x},user);
const subir=async(a,user,marca=1)=>{
  const p=await obra(a,'preparar',user,{version:2});
  almacen.recibir(p.url,jpegFicticio({marca}));
  return p.obra;
};
const participar=async(a,user,marca)=>{
  const o=await subir(a,user,marca),r=await enviar(a,user,o);
  assert.equal(r.status,201);
  return o.id;
};
const galeria=(a,x={})=>quotes({action:'acciones-galeria',restaurantId:R1,slug:a.slug,...x});
const revisar=(a,id,decision,x={},user=owner)=>post('obra',{accionId:a.accionId,revision:2,datos:{id,decision,derechos:true,motivo:'Autorización comprobada',...x}},user);
const obras=async a=>post('obras',{accionId:a.accionId,revision:2});
try{
  // Configuración.
  for(const x of [{formato:'video'},{popular:{horas:0}},{popular:{horas:1.5}},{formato:'texto',popular:{horas:3}}])
    igual(await post('crear',{datos:{...base,...x}}),422,'formato');
  igual(await crear({ficha:undefined}),422,'ficha');
  const a=await crear();
  assert.deepEqual((await quotes({action:'acciones-ficha',restaurantId:R1,slug:a.slug})).ficha.popular,{horas:24});
  const [ana,luis,eva,vecino,vecina]=Array.from({length:5},()=>randomUUID());

  // Subida: sesión verificada, un intento vigente y archivo comprobado.
  igual(await obra(a,'preparar',undefined,{version:2}),401,'session');
  igual(await obra(a,'preparar','ffffffff-0000-4000-8000-000000000000',{version:2}),403,'email-unverified');
  igual(await obra(a,'preparar',ana,{version:9}),409,'version');
  igual(await obra(a,'preparar',ana,{version:2,restaurantId:R2}),404,'accion');
  igual(await enviar(a,ana,{}),422,'obra');
  const viejo=await subir(a,ana),nuevo=await obra(a,'preparar',ana,{version:2});
  igual(await enviar(a,ana,viejo),422,'foto');   // Preparar otra borró la primera.
  almacen.archivos.set(`${R1}/entrada/${viejo.id}-${viejo.intento}.jpg`,jpegFicticio());
  igual(await enviar(a,ana,viejo),409,'obra');
  igual(await enviar(a,ana,nuevo.obra),422,'foto');
  almacen.recibir(nuevo.url,png);
  igual(await enviar(a,ana,nuevo.obra),422,'foto');
  almacen.recibir(nuevo.url,jpegFicticio());
  igual(await enviar(a,ana,nuevo.obra,{obra:{...nuevo.obra,derechos:false}}),422,'obra');
  igual(await enviar(a,luis,nuevo.obra),409,'obra');   // La foto de otra persona no sirve.
  almacen.recibir(nuevo.url,jpegFicticio());
  const clave=randomUUID(),primera=await enviar(a,ana,nuevo.obra,{clave});
  assert.deepEqual([primera.status,primera.estado],[201,'revision']);
  assert.deepEqual([(await enviar(a,ana,nuevo.obra,{clave})).entradaId,[...almacen.archivos.keys()].filter(k=>k.includes('/entrada/')&&k.includes(nuevo.obra.intento)).length],[primera.entradaId,0]);
  igual(await obra(a,'preparar',ana,{version:2}),409,'duplicada');
  assert.ok(![...almacen.archivos].some(([k,v])=>k.includes('/obra/')&&/GPS|Exif/.test(Buffer.from(v).toString('latin1'))));
  for(let i=0;i<10;i++)assert.equal((await obra(a,'preparar',other,{version:2})).status,200);
  igual(await obra(a,'preparar',other,{version:2}),429,'intentos');
  console.log('PASS AR12 · subida temporal, autor, reintentos, límite de intentos y una obra por cuenta');

  // Pendiente: invisible y sin enlace público. Solo se publica tras revisar los derechos.
  assert.deepEqual((await galeria(a)).obras,[]);
  igual(await post('moderar',{accionId:a.accionId,revision:2,datos:{id:primera.entradaId,version:0,estado:'valida',motivo:'x'}}),409,'formato');
  igual(await revisar(a,nuevo.obra.id,'publicar',{derechos:false}),422,'derechos');
  igual(await revisar(a,nuevo.obra.id,'publicar',{},editor),403,'role');
  igual(await revisar(a,randomUUID(),'publicar'),404,'obra');
  const deLuis=await participar(a,luis,2),deEva=await participar(a,eva,1);
  const panel=await obras(a);
  assert.deepEqual([panel.pendientes,panel.items.map(i=>i.estado),panel.items.filter(i=>i.repetida).length],[3,Array(3).fill('revision'),2]);
  assert.ok(panel.items.every(i=>i.url&&!i.ruta)&&!JSON.stringify(panel).includes(luis));
  await vencer(a.accionId);
  igual(await post('cerrar',a),409,'pendientes');
  for(const id of [nuevo.obra.id,deLuis,deEva])assert.equal((await revisar(a,id,'publicar')).status,200);
  const abierta=await galeria(a);
  assert.deepEqual([abierta.fase,abierta.total,abierta.popular],['abierta',3,null]);
  assert.deepEqual(Object.keys(abierta.obras[0]).sort(),['alto','ancho','id','titulo','url']);
  assert.ok(![ana,luis,eva].some(u=>JSON.stringify(abierta).includes(u)));
  igual(await obra(a,'votar',vecino,{obra:deLuis}),409,'votacion');
  assert.equal((await post('cerrar',a)).status,201);
  console.log('PASS AR12 · pendiente invisible, derechos revisados y galería sin nombres, rutas ni votos');

  // Voto: por cuenta. La red no interviene, así que dos vecinos de la misma wifi votan.
  assert.equal((await galeria(a)).fase,'votacion');
  igual(await obra(a,'votar',undefined,{obra:deLuis}),401,'session');
  igual(await obra(a,'votar',luis,{obra:deLuis}),409,'propia');
  assert.deepEqual((await Promise.all([1,2].map(()=>obra(a,'votar',vecino,{obra:deLuis})))).map(r=>r.status).sort(),[200,201]);
  igual(await obra(a,'votar',vecino,{obra:deEva}),409,'votada');
  assert.equal((await obra(a,'votar',vecina,{obra:deLuis})).status,201);
  assert.equal((await obra(a,'votar',ana,{obra:deEva})).status,201);
  assert.deepEqual((await sql('select count(*)::int n from public.accion_apoyos'))[0],{n:3});
  assert.equal((await obra(a,'mia',vecino)).voto,deLuis);
  igual(await post('popular',{accionId:a.accionId,revision:2}),409,'votacion');
  const parcial=await obras(a);
  assert.deepEqual([parcial.votos,parcial.terminada,parcial.resultado],[3,false,null]);
  assert.ok(!parcial.items.some(i=>'votos' in i));

  // Retirada por la autora: desaparece, se borra el archivo y quien la votó puede elegir otra.
  const enlace=(await galeria(a)).obras.find(o=>o.id===deEva).url;
  assert.ok(almacen.ver(enlace));
  igual(await obra(a,'retirar',luis,{obra:deEva}),404,'obra');
  almacen.fallar=true;
  assert.equal((await obra(a,'retirar',eva,{obra:deEva})).archivo,'pendiente');
  assert.equal((await galeria(a)).total,2,'oculta aunque falle el borrado');
  assert.equal((await obras(a)).items.filter(i=>i.sinBorrar).length,1);
  almacen.fallar=false;
  assert.equal((await revisar(a,deEva,'retirar',{motivo:'Repetir borrado'})).archivo,'borrado');
  assert.equal(almacen.ver(enlace),undefined,'el enlace antiguo ya no abre nada');
  assert.equal((await obra(a,'mia',eva)).obra.estado,'retirada');
  assert.equal((await obra(a,'votar',ana,{obra:deLuis})).status,201);
  igual(await obra(a,'votar',other,{obra:deEva}),404,'obra');

  // El jurado sigue por su lado: ve fotos, no la retirada, y su fallo no mira los votos populares.
  const mesa=await post('candidaturas',{accionId:a.accionId});
  assert.deepEqual([mesa.total,mesa.candidaturas.every(c=>c.url&&!c.ruta)],[2,true]);
  for(const c of mesa.candidaturas)assert.equal((await post('evaluar',{accionId:a.accionId,revision:2,datos:{entrada:c.id,notas:[c.id===primera.entradaId?10:1],motivo:'Luz'}})).status,201);
  const fallo=await post('fallar',{accionId:a.accionId,revision:2});
  assert.equal(fallo.acta.resolucion.titulares[0].id,primera.entradaId);
  await sql("update public.accion_cierres set fecha=fecha-interval '25 hours'").catch(async()=>{
    await sql('alter table public.accion_cierres disable trigger user');
    await sql("update public.accion_cierres set fecha=fecha-interval '25 hours'");
    await sql('alter table public.accion_cierres enable trigger user');
  });
  igual(await obra(a,'votar',randomUUID(),{obra:deLuis}),409,'votacion');
  igual(await post('popular',{accionId:a.accionId,revision:2},editor),403,'role');
  igual(await post('popular',{accionId:a.accionId,revision:2,datos:{id:deLuis,motivo:'x'}}),422,'desempate');
  assert.equal((await post('popular',{accionId:a.accionId,revision:2})).status,200);
  const final=await galeria(a);
  assert.deepEqual([final.fase,final.popular],['terminada',{obra:deLuis,votos:3,total:3}]);
  assert.deepEqual((await post('ver',{accionId:a.accionId})).acta.resolucion.titulares[0].id,primera.entradaId);
  await assert.rejects(sql('update public.accion_popular set votos=99'),/acta inmutable/);
  console.log('PASS AR12 · un voto por cuenta, retirada con borrado repetible, jurado aparte y mención fija');

  // Empate y ausencia de votos.
  const e=await crear();
  const [x,y]=[await participar(e,ana,3),await participar(e,luis,4)];
  for(const id of [x,y])await revisar(e,id,'publicar');
  await vencer(e.accionId);await post('cerrar',e);
  await obra(e,'votar',vecino,{obra:x});await obra(e,'votar',vecina,{obra:y});
  await sql('alter table public.accion_cierres disable trigger user');
  await sql("update public.accion_cierres set fecha=fecha-interval '25 hours' where accion_id=$1",[e.accionId]);
  const empate=await post('popular',{accionId:e.accionId,revision:2});
  assert.deepEqual([empate.reason,empate.empatadas.map(o=>o.id).sort()],['empate',[x,y].sort()]);
  igual(await post('popular',{accionId:e.accionId,revision:2,datos:{id:x}}),422,'desempate');
  assert.equal((await post('popular',{accionId:e.accionId,revision:2,datos:{id:y,motivo:'Mejor encuadre'}})).status,200);
  assert.equal((await galeria(e)).popular.obra,y);
  // Retirada antes del cierre: la entrada sale del concurso.
  const t=await crear({popular:undefined});
  const z=await participar(t,ana,5);
  await revisar(t,z,'publicar');
  assert.equal((await obra(t,'retirar',ana,{obra:z})).archivo,'borrado');
  await vencer(t.accionId);
  assert.equal((await post('cerrar',t)).acta.total,0);
  igual(await obra(t,'votar',vecino,{obra:z}),404,'accion');
  console.log('PASS AR12 · empate motivado, retirada previa al cierre y concurso sin voto popular');

  // Adaptador real con red simulada: cubo privado, caducidad y borrado.
  const llamadas=[];
  const s=almacenSupabase({url:'https://x.invalid',secretKey:'sb_secret_prueba',fetchImpl:async(url,o={})=>{
    llamadas.push([o.method||'GET',url,o.body]);
    if(url.includes('/upload/sign/'))return Response.json({url:'/object/upload/sign/accion-obras/a.jpg?token=t'});
    if(url.includes('/object/sign/'))return Response.json([{path:'a.jpg',signedURL:'/object/sign/accion-obras/a.jpg?token=t'}]);
    return url.endsWith('falta.jpg')?new Response('',{status:404}):new Response('ab');
  }});
  assert.ok((await s.subir('a.jpg')).startsWith('https://x.invalid/storage/v1/object/upload/sign/accion-obras/'));
  assert.ok((await s.firmar(['a.jpg']))['a.jpg']);
  assert.equal(JSON.parse(llamadas.at(-1)[2]).expiresIn,300);
  assert.equal(await s.leer('falta.jpg'),null);
  await s.borrar(['a.jpg']);
  assert.deepEqual([llamadas.at(-1)[0],llamadas.at(-1)[2]],['DELETE','{"prefixes":["a.jpg"]}']);
  assert.deepEqual((await sql("select public,file_size_limit::int n from storage.buckets where id='accion-obras'"))[0],{public:false,n:3145728});

  delete process.env.ACCIONES_FOTOS_TEST;
  igual(await galeria(a),404,'accion');igual(await obra(a,'mia',ana),404,'accion');igual(await obras(a),404,'apagado');
  igual(await post('crear',{datos:base}),409,'fotosApagadas');
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:a.slug})).participar,false);
  const [{malas}]=await sql(`select count(*)::int malas from pg_proc where pronamespace='public'::regnamespace
    and (proname like 'acciones_obra%' or proname in ('acciones_vivas','acciones_visibles','acciones_retirar_obra','acciones_apoyar','acciones_galeria','acciones_popular'))
    and (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute') or not 'search_path=""'=any(proconfig))`);
  assert.equal(malas,0);
  for(const n of ['accion_obras','accion_apoyos','accion_popular'])
    assert.deepEqual((await sql('select relrowsecurity rls,has_table_privilege(\'service_role\',oid,\'select\') lee from pg_class where relname=$1',[n]))[0],{rls:true,lee:false});
  console.log('PASS AR12 · cubo privado, enlaces de cinco minutos, apagado, RLS y funciones privadas');
}finally{await close()}
