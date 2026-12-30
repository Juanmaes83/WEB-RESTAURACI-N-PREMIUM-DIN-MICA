import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {leerCSV,evaluarEntradas} from '../commerce/acciones-reglas.mjs';
const {R1,R2,owner,editor,manager,sql,post,close}=await entornoAcciones();
try{
  process.env.ACCIONES_TEST='1';
  const datos={tipo:'sorteo',titulo:'Cena',bases:'Una por persona',reglas:'Cena',premio:'Cena',unidades:1,
    suplentes:1,plazoHoras:48,inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a'};
  const {accionId}=await post('crear',{datos});
  assert.equal((await post('activar',{accionId,revision:1})).status,200);
  const ref={accionId,revision:2};
  const get=()=>post('entradas',ref);
  const csv='source,postId,commentId,authorId,occurredAt,text,alias\n'+
    ['precena','"Cena, @Sol @Luz"','Cena @luz @sol','Cena @luz @sol'].map((t,i)=>
    'instagram,p,'+i+','+(i===3?'2':'1')+',2025-02-01T00:00:00Z,'+t+','+(i===3?'Luis':'Ana')).join('\n');
  const filas=leerCSV(csv),reglas={palabra:'cena',menciones:2};
  const batch={lote:randomUUID(),filas,total:4,reglas};
  const send=(d,user=owner,r=R1)=>post('importar',{...ref,datos:{...batch,...d}},user,r);
  assert.equal((await send({},editor)).status,403);
  assert.equal((await send({},owner,R2)).status,404);
  assert.equal((await send({offset:2,filas:filas.slice(2)})).status,409);
  assert.equal((await send({filas:filas.slice(2)},manager)).status,200);
  assert.equal((await get()).revisadas,false);
  assert.equal((await send({offset:2,filas:filas.slice(0,2)})).status,200);
  const x=await get();
  assert.deepEqual(x.resumen,{valida:2,requisito:1,duplicada:1});
  assert.equal(x.revisadas,true);
  assert.equal(x.items.find(i=>i.original.commentId==='1').estado,'valida');
  assert.equal((await send({lote:randomUUID()})).status,200);
  assert.equal((await get()).items.length,4);
  const one=r=>send({lote:randomUUID(),total:1,filas:[{...filas[1],...r}]});
  assert.equal((await one({text:'otra'})).status,409);
  assert.equal((await one({authorId:'',commentId:'5'})).status,200);
  assert.equal((await get()).revisadas,false);
  const decision=(i,estado,motivo='Revisión presencial')=>post('moderar',{...ref,datos:{id:i.id,version:i.version,estado,motivo}});
  const pending=(await get()).items.find(i=>i.estado==='revision');
  assert.equal((await decision(pending,'valida')).status,409);
  assert.equal((await decision(pending,'rechazada',' ')).status,422);
  assert.equal((await decision(pending,'rechazada')).status,200);
  assert.equal((await decision(pending,'revision')).status,409);
  assert.equal((await get()).revisadas,true);
  const ana=x.items.find(i=>i.original.commentId==='1');
  assert.equal((await decision(ana,'rechazada')).status,200);
  const y=await get();
  assert.equal(y.items.find(i=>i.original.commentId==='2').estado,'valida');
  assert.deepEqual(y.items.find(i=>i.id===ana.id).original,ana.original);
  assert.equal(y.items.find(i=>i.id===ana.id).historial.at(-1).actor,owner);
  assert.equal((await one({source:'facebook'})).status,200);
  assert.equal((await get()).resumen.valida,3);
  assert.equal((await sql('select count(*)::int n from public.accion_entradas'))[0].n,0);
  for(const [changes,state] of [[{reply:'true'},'requisito'],[{text:'Cena @Ana @sol @sol'},'requisito'],
    [{occurredAt:'2024-12-01T01:00Z'},'fuera_plazo']])
    assert.equal(evaluarEntradas([{...filas[1],...changes}],datos,reglas)[0].estado,state);
  const otherAction=await post('crear',{datos:{...datos,locationId:'local-b'}});
  await post('activar',{accionId:otherAction.accionId,revision:1});
  assert.equal((await post('entradas',{...ref,accionId:otherAction.accionId},manager)).status,404);
  assert.equal((await post('entradas',ref,editor)).status,403);
  const form=(await sql(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido)
    values ($1,$2,2,$3,now(),'formulario','Cena','web','qr') returning id`,[R1,accionId,owner]))[0];
  const receipt=(await get()).items.find(i=>i.id===form.id);
  assert.equal(receipt.fuente,'formulario');
  assert.equal((await decision(receipt,'revision')).status,200);
  assert.equal((await get()).revisadas,false);
  assert.equal((await post('cancelar',{...ref,datos:{motivo:'Fin del ensayo'}})).status,200);
  assert.equal((await get()).status,409);
  process.env.VERCEL_ENV='production';
  const {accionesStudio}=await import('../server/acciones.mjs');
  assert.equal((await accionesStudio({body:{op:'entradas',...ref},user:{id:owner}})).status,404);
  console.log('PASS AR08 · permisos, orden, plazos, aislamiento, lotes, duplicados, historial y revisión');
}finally{await close()}
