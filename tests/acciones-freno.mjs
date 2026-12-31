// C40 · Una avalancha se frena, lo caducado se borra y el acta no cambia. Base efímera, sin red ni cuentas reales.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararReferidos,ficha} from './support/acciones-referidos.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {almacenPrueba,jpegFicticio} from './support/acciones-fotos.mjs';
import {setAlmacenFactory} from '../server/commerce-http.mjs';
import {TOPES,PLAZOS} from '../server/acciones-freno.mjs';
import {calma} from '../accion-freno.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,other,manager,sql,exec,rpc,http,post,close}=env;
const SQL=await readFile(new URL('../supabase/candidates/acciones_freno.sql',import.meta.url),'utf8');
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_FOTOS_TEST','ACCIONES_ATENCION_TEST','ACCIONES_FUENTES_TEST','ACCIONES_FRENO_TEST'])process.env[k]='1';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS C40 ·',t)};
const almacen=almacenPrueba();setAlmacenFactory(()=>almacen);
try{
  const {persona}=await prepararReferidos(env),{crear,vencer}=prepararSorteo(env);
  const slugDe=async a=>(await sql('select slug from public.acciones where id=$1',[a.accionId]))[0].slug;
  const nueva=async(x={})=>{const a=await crear([],{ficha,suplentes:0,...x},false);return {...a,slug:await slugDe(a)}};
  const entra=(a,u,x={})=>http({action:'acciones-participar',restaurantId:R1,slug:a.slug,version:2,aceptaBases:true,respuesta:'Cena con mi madre',origen:{source:'web',content:'qr'},clave:randomUUID(),...x},u);
  const cuenta=async t=>(await sql(`select count(*)::int n from public.${t}`))[0].n;
  const viejo=async(id,dias)=>{await sql("update public.acciones set fin=now()-make_interval(days=>$2) where id=$1",[id,dias])};
  await ok('encendido sin su tabla: se participa como siempre',async()=>{assert.equal((await entra(await nueva(),await persona())).status,201)});
  await exec(SQL);await exec(SQL);
  await ok('una persona que insiste espera; las demás siguen entrando',async()=>{
    const a=await nueva(),u=await persona(),v=await persona();
    const r=await Promise.all(Array.from({length:TOPES.alta[0]+5},()=>entra(a,u)));
    assert.deepEqual([r.filter(x=>x.status===201).length,r.filter(x=>x.status===409).length,r.filter(x=>x.status===429).length],[1,TOPES.alta[0]-1,5]);
    const f=r.find(x=>x.status===429);assert.equal(f.reason,'freno');assert.ok(f.espera>500&&f.espera<=600);assert.match(calma(f)[0],/Espera 10 minutos.*No has perdido nada/);assert.equal(calma({reason:'plazo'}),null);
    assert.equal((await entra(a,v)).status,201);
    await sql("update public.accion_freno set desde=desde-interval '601 seconds'");assert.equal((await entra(a,u)).reason,'duplicada')});
  await ok('una avalancha de cuentas distintas se corta para todo el local, y otro local no lo nota',async()=>{
    await sql("insert into public.accion_freno values($1,'alta','*',now(),$2) on conflict(restaurant_id,cosa,quien) do update set desde=now(),veces=excluded.veces",[R1,TOPES.alta[2]]);
    const a=await nueva(),r=await entra(a,await persona());assert.equal(r.status,429);assert.ok(r.espera<=60);
    assert.equal(await rpc('acciones_freno',{p_restaurant:R2,p_cosa:'alta',p_quien:'x',p_uno:1,p_uno_segundos:60,p_todos:1,p_todos_segundos:60}),0);
    await sql('delete from public.accion_freno');assert.equal((await entra(a,await persona())).status,201)});
  await ok('no se guarda quién es: solo una huella y un número',async()=>{const u=await persona();await entra(await nueva(),u);const f=await sql('select * from public.accion_freno');assert.ok(f.length&&!JSON.stringify(f).includes(u));assert.deepEqual(Object.keys(f[0]).sort(),['cosa','desde','quien','restaurant_id','veces'])});
  await ok('mensajes: el que escribe sin parar se frena, y una baja entra siempre',async()=>{
    const escribe=(texto,contacto='ana')=>post('atender',{datos:{paso:'simular',locationId:'local-a',contacto,texto}});let r;
    for(let i=0;i<TOPES.mensaje[0];i++)assert.equal((r=await escribe('Hola '+i)).status,200);
    assert.deepEqual([(r=await escribe('Otra')).status,r.reason],[429,'freno']);assert.equal((await escribe('Hola','leo')).status,200);
    r=await escribe('BAJA');assert.equal(r.status,200);assert.ok(r.conversacion.baja)});
  await ok('apagado: ni freno ni borrado, aunque la tabla esté',async()=>{delete process.env.ACCIONES_FRENO_TEST;const a=await nueva(),u=await persona();for(let i=0;i<TOPES.alta[0]+2;i++)assert.notEqual((await entra(a,u)).status,429);assert.equal((await post('limpieza')).status,404);process.env.ACCIONES_FRENO_TEST='1'});

  /* borrado por plazo */
  await sql('delete from public.accion_freno');
  const con=async(x={},cerrar=true)=>{const a=await crear(['Ana','Leo'],{ficha,suplentes:0,...x});if(cerrar)for(const op of ['cerrar','resolver'])assert.equal((await post(op,{accionId:a.accionId,revision:2})).status,201,op);return a};
  const vieja=await con({titulo:'Sorteo viejo'}),debe=await con({titulo:'Premio sin recoger'}),duda=await con({titulo:'Sin ganador'},false),reciente=await con({titulo:'Reciente'}),propia=await nueva({titulo:'Con cuentas'});
  const u=await persona();assert.equal((await entra(propia,u)).status,201);
  await sql("update public.accion_entregas set estado='entregada',entregada=now(),actor=$2 where accion_id=any($1::uuid[])",[`{${vieja.accionId},${reciente.accionId}}`,owner]);
  for(const a of [vieja,debe,duda])await viejo(a.accionId,PLAZOS.acciones+1);await viejo(reciente.accionId,PLAZOS.acciones-10);
  const acta=async a=>JSON.stringify([(await sql('select elegibles,recuentos from public.accion_cierres where accion_id=$1',[a.accionId]))[0],(await sql('select titulares,reservas from public.accion_resoluciones where accion_id=$1',[a.accionId]))[0]]);
  const personas=async a=>JSON.stringify(await sql('select original from public.accion_observaciones where accion_id=$1',[a.accionId]));
  await ok('con el freno solo, la pantalla avisa y no borra nada',async()=>{const r=await post('limpieza');assert.deepEqual([r.status,r.limpiezaOn,r.frenoOn],[200,false,true]);assert.ok(r.frenadas.alta>=6&&r.frenadas.mensaje>=1);
    const t=Object.fromEntries(r.proximas.map(x=>[x.titulo,x.espera]));assert.deepEqual([t['Sorteo viejo'],t['Premio sin recoger'],t['Sin ganador'],t.Reciente],[null,'premio','resultado',null]);assert.ok(!/Ana|Leo/.test(JSON.stringify(r)));
    await post('listar');assert.match(await personas(vieja),/Ana/)});
  await ok('solo el dueño o el encargado, y cada uno su sede',async()=>{assert.equal((await post('limpieza',{},editor)).status,403);assert.equal((await post('limpieza',{},other)).status,403);assert.equal((await post('limpieza',{},manager)).status,200);assert.equal((await post('limpieza',{},null)).status,401)});
  process.env.ACCIONES_LIMPIEZA_TEST='1';
  await ok('al abrir Acciones se borra lo vencido: quién era y qué dijo. El acta queda idéntica',async()=>{const antes=await acta(vieja);assert.equal((await post('listar')).status,200);
    const p=await personas(vieja);assert.doesNotMatch(p,/Ana|Leo|"text": ?"Cena"/);assert.equal(await acta(vieja),antes);assert.equal((await post('ver',{accionId:vieja.accionId})).status,200);assert.equal((await post('entradas',{accionId:vieja.accionId,revision:2,datos:{offset:0}})).status,200)});
  await ok('no se toca lo que aún se debe: premio sin recoger, sin ganador, reciente o en marcha',async()=>{for(const a of [debe,duda,reciente])assert.match(await personas(a),/Ana/);assert.equal((await sql('select identidad from public.accion_entradas where accion_id=$1',[propia.accionId]))[0].identidad.replace(/-/g,''),u.replace(/-/g,''))});
  await ok('con cuenta propia: la inscripción deja de apuntar a esa persona y repetir no hace nada',async()=>{await sql("update public.acciones set estado='cancelada' where id=$1",[propia.accionId]);await viejo(propia.accionId,PLAZOS.acciones+1);await Promise.all([post('listar'),post('listar')]);
    const e=(await sql('select identidad,respuesta from public.accion_entradas where accion_id=$1',[propia.accionId]))[0];assert.notEqual(e.identidad.replace(/-/g,''),u.replace(/-/g,''));assert.equal(e.respuesta,'—');const h=await cuenta('accion_limpiezas');await post('listar');assert.equal(await cuenta('accion_limpiezas'),h);
    const r=await post('limpieza');assert.ok(r.hechas.length>=2);assert.ok(!r.proximas.some(x=>x.titulo==='Sorteo viejo'))});
  await ok('conversaciones: se borran las paradas; quien pidió la baja sigue de baja, sin nombre ni mensajes',async()=>{
    await sql("update public.accion_conversaciones set cambiado=now()-interval '181 days'");await sql("insert into public.accion_conversaciones(restaurant_id,location_id,proveedor,cuenta,contacto,nombre) values($1,'local-a','ficticia','c','nuevo','Nuevo')",[R1]);
    await post('listar');const c=await sql('select contacto,nombre,baja is not null b from public.accion_conversaciones order by contacto');assert.deepEqual(c.map(x=>[x.contacto,x.nombre,x.b]),[['ensayo-ana','',true],['nuevo','Nuevo',false]]);assert.equal(await cuenta('accion_avisos'),0)});
  await ok('fotos: se quita el archivo; si el almacén falla se reintenta, y no consta como retirada',async()=>{
    const {accionId}=await post('crear',{datos:{...datosSorteo,tipo:'concurso',titulo:'Foto',criterios:'Luz',suplentes:0,ficha,jurado:{criterios:[{nombre:'Luz',peso:10}],miembros:[owner]},formato:'foto',popular:{horas:24}}}),v=await post('activar',{accionId,revision:1}),a={accionId,slug:v.resultado.slug},p=await persona();
    const o=await http({action:'acciones-obra',restaurantId:R1,slug:a.slug,paso:'preparar',version:2},p);almacen.recibir(o.url,jpegFicticio());assert.equal((await entra(a,p,{respuesta:'Terraza',obra:{...o.obra,derechos:true}})).status,201);
    await sql("update public.acciones set estado='cancelada' where id=$1",[accionId]);await viejo(accionId,PLAZOS.acciones+1);
    const foto=async()=>(await sql('select ruta,borrada,retirada from public.accion_obras where accion_id=$1',[accionId]))[0],ruta=(await foto()).ruta;assert.ok(ruta);
    const borra=almacen.borrar;almacen.borrar=async()=>{throw Error('almacen')};await post('listar');assert.equal((await foto()).ruta,ruta);almacen.borrar=borra;await post('listar');
    const f=await foto();assert.equal(f.ruta,null);assert.ok(f.borrada);assert.equal(f.retirada,null)});
  await ok('un plazo raro no borra nada, y desde fuera no se puede llamar',async()=>{for(const d of [0,-1,89])assert.equal((await rpc('acciones_limpieza',{p_restaurant:R1,p_user:owner,p_sites:['local-a'],p_paso:'hacer',p_dias_acciones:d,p_dias_charlas:180})).status,422);
    const r=(await sql(`select bool_or(has_function_privilege(r,f,'execute')) x from unnest(array['anon','authenticated']) r, unnest(array['public.acciones_freno(uuid,text,text,integer,integer,integer,integer)','public.acciones_limpieza(uuid,uuid,jsonb,text,integer,integer)','public.acciones_foto_caducada(uuid,jsonb)','public.acciones_caducan(uuid,text[],integer)']) f`))[0];assert.equal(r.x,false)});
  console.log(`PASS C40 freno y borrado · ${n}/${n}`);
}finally{setAlmacenFactory(null);await close()}
