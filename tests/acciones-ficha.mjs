import assert from 'node:assert/strict';
import {entornoAcciones} from './support/acciones.mjs';
import {accionFicha} from '../server/acciones.mjs';
import {leerEnlace,rutaFicha} from '../commerce/acciones-ficha.mjs';

const {R1,R2,owner,quotes,post,sql,rpc,close}=await entornoAcciones();
const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad en España',privacidad:'Solo para el sorteo',
  contacto:'Recepción del local',resolucion:'Sorteo tras el cierre',reclamacion:'En persona'};
const datos={tipo:'sorteo',titulo:'Una cena',bases:'Bases completas',reglas:'Una entrada',premio:'Cena',unidades:1,
  suplentes:2,plazoHoras:48,inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a'};
const create=async d=>{
  const r=await post('crear',{datos:d});
  assert.equal(r.status,201,JSON.stringify(r));
  return {accionId:r.accionId,revision:1};
};
try{
  process.env.ACCIONES_TEST='1';
  const privado=await post('activar',await create(datos));
  assert.equal(privado.status,200);
  const base={action:'acciones-ficha',restaurantId:R1};
  const get=(slug,params={})=>quotes({...base,slug,...params});
  assert.equal((await get(privado.resultado.slug)).status,404);
  assert.equal((await post('crear',{datos:{...datos,ficha}})).reason,'fichaApagada');
  process.env.ACCIONES_FICHA_TEST='1';
  assert.equal((await get(privado.resultado.slug)).status,404);
  for(const key of ['titulo','bases','premio','reglas'])
    assert.equal((await post('crear',{datos:{...datos,ficha,[key]:'x@example.invalid'}})).reason,'ficha');
  assert.equal((await post('activar',await create({...datos,ficha:{}}))).reason,'ficha');
  const ref=await create({...datos,ficha:{...ficha,notas:'internas'}});
  const slug=(await post('ver',ref)).resultado.slug;
  assert.equal((await get(slug)).status,404);
  assert.equal((await post('activar',ref)).status,200);
  const hidden=await get(slug,{restaurantId:R2});
  assert.deepEqual(hidden,{status:404,ok:false,reason:'accion'});
  for(const flag of ['ACCIONES_FICHA_TEST','ACCIONES_TEST','PUBLICAR_REDES_TEST']){
    process.env[flag]='0';
    assert.deepEqual(await get(slug),hidden);
    process.env[flag]='1';
  }
  assert.equal((await get('bad')).status,404);
  const ruta=rutaFicha(R1,slug,{source:'Instagram',content:'anuncio'});
  const args=leerEnlace(ruta.slice(ruta.indexOf('?')));
  assert.equal(leerEnlace('?a='+slug+'&a='+slug+'&r='+R1),null);
  const direct=await get(slug);
  assert.equal(direct.ficha.estado,'programada');
  assert.deepEqual(direct.origen,{source:'desconocido',content:'desconocido'});
  assert.equal(direct.ficha.bases,datos.bases);
  for(const k of ['id','slug','owner_id','suplentes','notas','condiciones','locationId'])assert.ok(!(k in direct.ficha));
  for(let i=0;i<2;i++)assert.equal((await quotes({...base,...args})).origen.source,'instagram');
  await get(slug,{origen:{source:'x@example.invalid',content:'https://otro.invalid'}});
  const {visitas}=await post('ver',ref);
  assert.deepEqual(visitas,[{origen:'desconocido',contenido:'desconocido',total:2},{origen:'instagram',contenido:'anuncio',total:2}]);
  const start=Date.parse(datos.inicio),end=Date.parse(datos.fin);
  for(const [ahora,estado] of [[start-1,'programada'],[start,'activa'],[end-1,'activa'],[end,'cerrada']]){
    const r=await accionFicha({rpc,body:{...base,slug},ahora,registrar:false});
    assert.equal(r.ficha.estado,estado);
  }
  assert.equal((await post('cancelar',{...ref,revision:2,datos:{motivo:'Cancelada'}})).status,200);
  assert.deepEqual(await get(slug),hidden);
  assert.equal((await sql('select count(*)::int n from public.accion_visitas'))[0].n,2);
  for(const role of ['anon','authenticated']){
    const [row]=await sql("select has_table_privilege($1,'public.accion_visitas','SELECT,INSERT,UPDATE') as acceso,has_function_privilege($1,'public.acciones_ficha(uuid,uuid)','execute') as lectura,has_function_privilege($1,'public.acciones_visita(uuid,uuid,integer,text,text)','execute') as escritura",[role]);
    assert.deepEqual(row,{acceso:false,lectura:false,escritura:false});
  }
  for(const tipo of ['promo','concurso']){
    const a=await post('activar',await create({...datos,tipo,ficha,codigo:'MESA10',criterios:'Originalidad',jurado:{criterios:[{nombre:'Sabor',peso:10}],miembros:[owner]}}));
    const r=await get(a.resultado.slug);
    if(tipo==='promo')assert.equal(r.ficha.beneficio.porcentaje,10);
    else assert.equal(r.ficha.criterios,'Originalidad');
  }
  console.log('PASS AR06 · opt-in, aislamiento, versiones, fechas, cierre, RLS, orígenes agrupados y tres tipos');
}finally{await close()}
