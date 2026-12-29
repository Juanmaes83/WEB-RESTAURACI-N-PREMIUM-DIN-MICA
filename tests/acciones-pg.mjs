import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
const {R1,R2,owner,editor,other,manager,sql,post,close}=await entornoAcciones();
try{
  for(const role of ['anon','authenticated','service_role']){
    for(const table of ['acciones','accion_versiones','accion_operaciones','accion_eventos','accion_cupones']){
      const [r]=await sql("select relrowsecurity as rls,has_table_privilege($1,oid,'SELECT,INSERT,UPDATE,DELETE') as acceso from pg_class where relname=$2",[role,table]);
      assert.deepEqual(r,{rls:true,acceso:false});
    }
    assert.equal((await sql("select has_function_privilege($1,'public.acciones_studio(uuid,uuid,jsonb,jsonb)','execute') as acceso",[role]))[0].acceso,role==='service_role');
  }
  assert.equal((await post('listar')).status,404);
  process.env.ACCIONES_TEST='1';
  assert.equal((await post('listar',{},null)).status,401);
  assert.equal((await post('listar',{roles:{'*':'owner'}},other)).status,403);
  assert.equal((await post('borrar')).status,422);
  const datos={titulo:'Cena',tipo:'sorteo',locationId:'local-a'};
  const create={datos,clave:randomUUID()};
  const first=await post('crear',create,editor);
  assert.equal(first.status,201,JSON.stringify(first));
  assert.equal(first.revision,1);
  const {accionId}=first;
  const again=await post('crear',create,editor);
  assert.equal(again.status,200);
  assert.equal(again.accionId,accionId);
  assert.equal((await post('crear',{...create,datos:{...datos,titulo:'Otra'}},editor)).status,409);
  assert.equal((await post('activar',{accionId,revision:1},editor)).status,403);
  assert.equal((await post('activar',{accionId,revision:1})).status,422);
  assert.equal((await post('crear',{datos:{...datos,locationId:'inventada'}})).status,422);
  const b={...datos,locationId:'local-b'};
  assert.equal((await post('crear',{datos:b},editor)).status,403);
  const localB=await post('crear',{datos:b});
  assert.equal((await post('ver',{accionId:localB.accionId},editor)).status,404);
  assert.equal((await post('guardar',{accionId:localB.accionId,datos,revision:1},editor)).status,404);
  assert.equal((await post('guardar',{accionId,datos:b,revision:1})).status,422);
  assert.equal((await post('listar',{},editor)).items.length,1);
  assert.equal((await post('listar',{},owner,R2)).items.length,0);
  for(const op of ['ver','guardar'])assert.equal((await post(op,{accionId,datos,revision:1},owner,R2)).status,404);
  console.log('PASS HTTP · RLS, apagado, sesión, roles, restaurante, sede y repetición');
  const completo={...datos,bases:'Mayores',reglas:'Una entrada',premio:'Cena',unidades:1,suplentes:0,plazoHoras:24,
    inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00'};
  const edit={accionId,revision:1,datos:completo};
  assert.equal((await post('guardar',edit,editor)).revision,2);
  assert.equal((await post('guardar',edit,editor)).status,409);
  const activation={accionId,revision:2,clave:randomUUID()};
  const active=await post('activar',activation,manager);
  assert.equal(active.resultado?.estado,'programada',JSON.stringify(active));
  assert.deepEqual(await post('activar',activation,manager),active);
  assert.equal((await post('guardar',{...edit,revision:3})).status,409);
  assert.equal((await post('archivar',{accionId,revision:3})).status,409);
  assert.equal((await post('cancelar',{accionId,revision:3})).status,422);
  assert.equal((await post('cancelar',{accionId,revision:3,datos:{motivo:'Cambio de fecha'}})).revision,4);
  assert.equal((await post('archivar',{accionId,revision:4})).resultado.estado,'archivada');
  assert.equal((await post('ver',{accionId})).revision,5);
  assert.equal((await sql('select * from public.accion_eventos where accion_id=$1',[accionId])).length,5);
  assert.deepEqual(await sql('select revision,carta from public.accion_versiones'),[{revision:3,carta:7}]);
  await sql('delete from public.staff_roles where user_id=$1',[editor]);
  assert.equal((await post('crear',create,editor)).status,403);
  for(const tipo of ['promo','concurso']){
    const item=await post('crear',{datos:{...completo,tipo,criterios:'Originalidad',codigo:'mesa 10',jurado:{criterios:[{nombre:'Sabor',peso:10}],miembros:[owner]}}});
    assert.equal((await post('activar',{accionId:item.accionId,revision:1})).revision,2);
  }
  for(let i=0;i<17;i++)await post('crear',{datos});
  const page=await post('listar');
  assert.equal(page.items.length,20);
  const next=await post('listar',{cursor:page.cursor});
  assert.equal(next.cursor,null);
  assert.equal(new Set([...page.items,...next.items].map(x=>x.id)).size,21);
  console.log('PASS PostgreSQL · revisiones, versiones, tres tipos, cancelación, archivo, revocación y páginas');
}finally{await close()}
