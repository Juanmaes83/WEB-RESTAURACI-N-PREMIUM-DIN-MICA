import assert from 'node:assert/strict';
import {nuevoCupon} from '../commerce/cupones-studio.mjs';
import {entornoAcciones} from './support/acciones.mjs';
const raw={code:'mesa 10',kind:'percent',value:10,minSubtotalMinor:3000,maxUses:1,excludeIds:['bebida'],
  locationId:'local-a',from:'2027-01-04',until:'2027-01-10'};
const {promo}=nuevoCupon(raw);
assert.equal(promo.code,'MESA10');
assert.equal(promo.stackable,false);
assert.equal(nuevoCupon({...raw,code:'MESA10'},[raw]).error,'duplicado');
for(const bad of [{from:'2027-02-29'},{until:'2027-01-01'},{value:0},{value:101},{maxUses:1.5},{minSubtotalMinor:-1},{kind:'fixed',value:1.5}])
  assert.ok(nuevoCupon({...raw,...bad}).error);
assert.equal(nuevoCupon({...raw,kind:'fixed',value:500}).promo.valueMinor,500);
const {post,sql,close,owner,R2}=await entornoAcciones();
process.env.ACCIONES_TEST='1';
try{
  const datos={tipo:'promo',locationId:'local-a',titulo:'Descuento',codigo:'mesa 10',bases:'Bases',reglas:'Reglas',
    inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00'};
  const create=async d=>({accionId:(await post('crear',{datos:{...datos,...d}})).accionId,revision:1});
  for(const d of [{codigo:'NUEVO'},{condiciones:promo}]){
    const ref=await create(d);
    assert.equal((await post('comprobarCupon',ref)).reason,'cupon');
    assert.equal((await post('activar',ref)).reason,'cupon');
  }
  const ref=await create({});
  assert.equal((await post('comprobarCupon',ref)).carta,7);
  assert.equal((await post('comprobarCupon',ref,owner,R2)).status,404);
  assert.equal((await post('activar',ref)).revision,2);
  assert.equal((await post('activar',await create({}))).reason,'reservado');
  assert.equal((await sql('select codigo from public.accion_cupones'))[0].codigo,'MESA10');
  const [{restaurant_id:id}]=await sql('select restaurant_id from public.accion_cupones');
  await sql("insert into public.quotes(id,restaurant_id,body,quote,expires_at) values ('test',$1,'{}','{}',now())",[id]);
  await sql("insert into public.coupon_redemptions(restaurant_id,code,quote_id) values ($1,'MESA10','test')",[id]);
  assert.equal((await post('comprobarCupon',{...ref,revision:2})).reason,'agotado');
  await sql("update public.restaurant_preview_publications set snapshot=replace(snapshot::text,'MESA10','OTRO')::jsonb");
  assert.equal((await post('comprobarCupon',{...ref,revision:2})).ok,false);
  console.log('PASS C25 · duplicados, fechas, importes, carta, aislamiento, reserva y retirada');
}finally{await close()}
