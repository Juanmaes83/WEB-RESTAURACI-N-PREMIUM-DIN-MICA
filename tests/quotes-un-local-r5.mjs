/* M01 · R5 · la web publicada pide sin elegir local (el selector solo existe en ?tienda=ensayo):
   si el restaurante tiene UN solo local, el servidor usa ese; con varios, no adivina (422 location).
   Contra Postgres real (PGlite) con supabase/migrations. node tests/quotes-un-local-r5.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {quotesService} from '../server/quotes.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-0000-4000-8000-0000000000f5';
const UNO='55555555-0000-4000-8000-000000000001',DOS='55555555-0000-4000-8000-000000000002';
const clock=Date.parse('2026-12-21T12:00:00+01:00');
const {db,rpc}=await pgSandbox();

const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const SITE=id=>({id,timezone:'Europe/Madrid',currency:'EUR',prepMinutes:15,slotMinutes:15,capacityPerSlot:20,
  hours:WEEK([['00:00','23:59']]),postcodes:['28001'],delivery:{enabled:false}});
const CONFIG=sites=>({dishes:[{id:'arroz',name:'Arroz ficticio',price:'12,00 €'}],
  modules:{order:{enabled:true,output:{mode:'online'}},storefront:{locations:sites.map(SITE),checkout:{taxPercent:10}}}});
await db.query(`insert into auth.users(id,email) values ($1,'dueno-r5@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,sites] of [[UNO,['centro']],[DOS,['centro','puerto']]]){
  const snap=JSON.stringify(projectModel.normalize({config:CONFIG(sites)}));
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,snap]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[id,snap]);
}
/* lo que envía online-checkout.mjs desde la web publicada: sin locationId */
const WEB={mode:'pickup',lines:[{kind:'item',id:'arroz',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000'}};
const svc=id=>quotesService({rpc,restaurantId:id,now:()=>clock});

await ok('un solo local y la web no indica ninguno: presupuesto con ese local (antes: 422 location)',async()=>{
  const p=await svc(UNO).create(WEB);
  assert.equal(p.status,201,JSON.stringify(p));
  assert.equal(p.quote.locationId,'centro');assert.equal(p.quote.breakdown.totalMinor,1200);
});

await ok('se confirma y la reserva de franja queda en ese local',async()=>{
  const s=svc(UNO),p=await s.create(WEB);
  const c=await s.confirm(p.quote.id,{accept:p.quote.digest});
  assert.equal(c.status,200,JSON.stringify(c));
  const rows=(await db.query(`select location_id from public.quote_slot_bookings where restaurant_id=$1`,[UNO])).rows;
  assert.ok(rows.length>0);for(const r of rows)assert.equal(r.location_id,'centro');
});

await ok('con varios locales no adivina: 422 location',async()=>{
  const p=await svc(DOS).create(WEB);
  assert.equal(p.status,422);assert.equal(p.reason,'location');
});

await ok('un local indicado que no existe no se cambia por el único: 422 location',async()=>{
  const p=await svc(UNO).create({...WEB,locationId:'otro'});
  assert.equal(p.status,422);assert.equal(p.reason,'location');
});

await ok('si la web sí indica el local, se respeta (también con varios)',async()=>{
  assert.equal((await svc(DOS).create({...WEB,locationId:'puerto'})).quote.locationId,'puerto');
  assert.equal((await svc(UNO).create({...WEB,locationId:'centro'})).quote.locationId,'centro');
});

await ok('ruta /api/quotes en Producción (simulada, solo para este local de la lista R2) sin locationId',async()=>{
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
  const call=async(body,envs)=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}});
    try{await H.quotes(req,r)}finally{for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k]}
    return {status:r.statusCode,...JSON.parse(r.body)}};
  H.setRpcFactory(()=>rpc);
  const PROD={VERCEL_ENV:'production',COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:UNO};
  const q=await call({restaurantId:UNO,action:'create',...WEB},PROD);
  if(q.status===409&&q.reason==='no-slot'){console.log('  (sin franja ahora mismo: se omite el tramo HTTP)');return}
  assert.equal(q.status,201,JSON.stringify(q));assert.equal(q.quote.locationId,'centro');
  /* R2 sigue mandando: el otro local no está en la lista */
  assert.equal((await call({restaurantId:DOS,action:'create',...WEB},PROD)).reason,'local no habilitado en producción');
});

console.log(`PASS M01 · R5 · pedido desde la web publicada con un solo local · ${n}/${n}`);
