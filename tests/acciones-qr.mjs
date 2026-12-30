import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {entornoAcciones} from './support/acciones.mjs';
import {resolveQr,cartaUrl} from '../qr-landing.mjs';
import {leerEnlace} from '../commerce/acciones-ficha.mjs';
const {R1,R2,owner,other,post,quotes,sql,exec,rpc,close}=await entornoAcciones();
try{
  for(const name of ['restaurant_qr_codes','restaurant_table_calls','acciones_qr'])
    await exec(await readFile(new URL('../supabase/candidates/'+name+'.sql',import.meta.url),'utf8'));
  process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.RESTAURANT_QR_TEST='1';
  const datos={tipo:'sorteo',titulo:'Una cena',bases:'Bases',reglas:'Una entrada',premio:'Cena',unidades:1,
    suplentes:2,plazoHoras:48,inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a',
    ficha:{organizador:'Casa del Río',requisitos:'Mayores',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo público',reclamacion:'En persona'}};
  const {accionId}=await post('crear',{datos});
  const {slug}=(await post('activar',{accionId,revision:1})).resultado;
  const as=id=>exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${id}',false)`);
  await as(other);
  assert.deepEqual(await rpc('acciones_qr_opciones',{p_restaurant:R1}),[]);
  await as(owner);
  assert.deepEqual(await rpc('acciones_qr_opciones',{p_restaurant:R1}),[{titulo:datos.titulo,slug,sede:datos.locationId}]);
  const insert=id=>sql("insert into public.restaurant_qr_codes(project_id,label,destination) values ($1,'Mesa 3',$2) returning code",[id,'accion:'+slug]);
  await assert.rejects(insert(R2),/Ficha no disponible/);
  const [{code}]=await insert(R1);
  await exec('reset role');
  const get=()=>quotes({action:'qr',restaurantId:R1,code});
  const qr=await get();
  assert.equal(qr.destination,'accion',JSON.stringify(qr));
  const resolve=async json=>resolveQr({loc:{search:'?c='+code+'&r='+R1,replace(){}},msg:null,
    fetchImpl:async()=>({ok:true,json:async()=>json})});
  assert.equal((await resolve(qr)).to,qr.url);
  assert.equal((await resolve({...qr,url:qr.url.replace(R1,R2)})).to,cartaUrl(R1));
  assert.equal((await resolve({...qr,url:'https://otro.invalid'+qr.url})).to,cartaUrl(R1));
  assert.deepEqual((await post('ver',{accionId})).visitas,[]);
  const ref=leerEnlace(qr.url.split('?')[1]);
  assert.deepEqual(ref.origen,{source:'mesa',content:'qr'});
  assert.equal((await quotes({...ref,action:'acciones-ficha'})).status,200);
  process.env.ACCIONES_FICHA_TEST='0';
  assert.equal((await get()).url,cartaUrl(R1));
  process.env.ACCIONES_FICHA_TEST='1';
  await sql('update public.restaurant_qr_codes set retired_at=now() where code=$1',[code]);
  assert.equal((await get()).url,cartaUrl(R1));
  assert.deepEqual((await post('ver',{accionId})).visitas,[{origen:'mesa',contenido:'qr',total:1}]);
  await sql('update public.restaurant_qr_codes set retired_at=null where code=$1',[code]);
  await post('cancelar',{accionId,revision:2,datos:{motivo:'Fin del ensayo'}});
  assert.equal((await get()).url,cartaUrl(R1));
  console.log('PASS AR06 · QR por local, enlace propio, una visita, retirada, cancelación y apagado');
}finally{await close()}
