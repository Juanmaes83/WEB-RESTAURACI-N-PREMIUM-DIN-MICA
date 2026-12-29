import assert from 'node:assert/strict';
import {entornoAcciones} from './support/acciones.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
const {R1,R2,http,post,sql,owner,other,quotes,close}=await entornoAcciones();
try{
  process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST='1';
  process.env.MODULES_BY_RESTAURANT=R1+':acciones-participar';
  const datos={tipo:'sorteo',titulo:'Cena',bases:'Una por persona',reglas:'Escribe tu respuesta',premio:'Cena',unidades:1,
    suplentes:1,plazoHoras:48,inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a',
    ficha:{organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo público',reclamacion:'En persona'}};
  const {accionId}=await post('crear',{datos});
  const a=await post('activar',{accionId,revision:1});
  assert.equal(a.status,200,JSON.stringify(a));
  const body={action:'acciones-participar',restaurantId:R1,slug:a.resultado.slug,version:a.revision,
    aceptaBases:true,respuesta:'CENA',clave:'intento-001',origen:{source:'Instagram',content:'qr',url:'privado'}};
  const send=(changes={},session='uno')=>http({...body,...changes},session);
  setUserResolver(async s=>s?{id:s==='dos'?other:owner,email:'ficticio@example.invalid',emailVerified:s!=='sin-verificar'}:null);
  assert.equal((await send({},null)).status,401);
  assert.equal((await send({},'sin-verificar')).status,403);
  const scope={restaurantId:R1,slug:body.slug,action:'acciones-ficha'};
  assert.equal((await quotes(scope)).participar,true);
  assert.equal((await send({restaurantId:R2})).status,404);
  assert.equal((await send({version:1})).status,409);
  for(const invalid of [{aceptaBases:false},{aceptaBases:'true'},{respuesta:'  '},{respuesta:'x'.repeat(501)},{clave:''}])
    assert.equal((await send(invalid)).status,422);
  assert.equal((await sql('select * from public.accion_entradas')).length,0);
  const pair=await Promise.all([send({userId:other,locationId:'local-b'}),send()]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,201]);
  const first=pair.find(x=>x.status===201);
  assert.deepEqual(Object.keys(first).sort(),['entradaId','estado','fecha','ok','status']);
  assert.deepEqual(pair.find(x=>x.status===200),{...first,status:200});
  assert.equal((await send({respuesta:'otra'})).status,409);
  assert.equal((await send({clave:'intento-002'})).status,409);
  const [row]=await sql('select * from public.accion_entradas');
  assert.equal(row.identidad,owner);
  assert.deepEqual([row.origen,row.contenido,row.revision],['instagram','qr',2]);
  assert.ok(!JSON.stringify(row).includes('privado'));
  const time=async expr=>sql('update public.acciones set '+expr+' where id=$1',[accionId]);
  await time("inicio=clock_timestamp()+interval '1 hour'");
  assert.equal((await send({},'dos')).status,409);
  await time("inicio=clock_timestamp()-interval '1 day',fin=clock_timestamp()");
  assert.equal((await send({},'dos')).status,409);
  assert.equal((await send()).entradaId,first.entradaId);
  assert.equal((await post('archivar',{accionId,revision:2})).reason,'entradas');
  await time("fin=clock_timestamp()+interval '1 hour'");
  const race=await Promise.all([send({},'dos'),send({clave:'intento-002'},'dos')]);
  assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);
  assert.equal((await post('cancelar',{accionId,revision:2,datos:{motivo:'Cambio'}})).status,200);
  assert.equal((await send()).status,404);
  assert.equal((await sql("select count(*)::int n from public.accion_entradas where estado='cancelada'"))[0].n,2);
  assert.equal((await post('archivar',{accionId,revision:3})).status,200);
  for(const role of ['anon','authenticated']){
    const [access]=await sql("select has_table_privilege($1,'public.accion_entradas','select,insert') t,has_function_privilege($1,'public.acciones_participar(uuid,uuid,uuid,jsonb)','execute') f",[role]);
    assert.deepEqual(access,{t:false,f:false});
  }
  for(const name of ['customers','customer_consent_log'])
    assert.equal((await sql('select count(*)::int n from public.'+name))[0].n,0);
  console.log('PASS AR07 · 401/403/404/409/422, 201/200, identidad, tiempo, carrera, retirada, RLS');
}finally{await close()}
