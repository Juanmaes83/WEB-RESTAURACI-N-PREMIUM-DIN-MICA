/* Atención 24/7 · fase 2: «datos reales» publicados para el asistente, contra Postgres real (PGlite).
   node tests/facts-247-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {factsService,factsFromSnapshot,FACTS_RULES} from '../server/facts.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const {db,rpc}=await pgSandbox();
const WEEK={mon:[],tue:[['13:00','16:00'],['20:00','23:30']],wed:[['13:00','16:00']],thu:[],fri:[['20:00','01:00']],sat:[],sun:[]};
const CONFIG={brand:{name:'MAREA ficticia'},
  visit:{address:'Muelle Ficticio 1 · Alicante',service:'13:00 — 16:00',contact:'hola@marea.invalid',bookingUrl:'#'},
  dishes:[
    {id:'arroz',name:'Arroz a banda',short:'Arroz de lonja con alioli.',price:'18 €',allergens:'Pescado · Huevo · Crustáceos'},
    {id:'tarta',name:'Tarta de queso',price:'7 €',allergens:['Lácteos','Gluten']},
    {id:'oculto',name:'Plato retirado',price:'9 €',enabled:false}],
  modules:{storefront:{locations:[{id:'local-a',name:'MAREA Puerto',address:'Muelle Ficticio 1',timezone:'Europe/Madrid',hours:WEEK,
    exceptions:[{date:'2026-12-25',closed:true}],delivery:{enabled:true,postcodes:['03001'],feeMinor:299}}]}}};
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const env=JSON.stringify(projectModel.normalize({config:CONFIG}));
for(const id of [R1,R2])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,env]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,3,$2::jsonb)`,[R1,env]);
/* R2: sin publicar */
const BASE='https://web.invalid';

await ok('carta publicada: solo platos activos, con precio y alérgenos en lista',async()=>{
  const r=await factsService({rpc,restaurantId:R1,baseUrl:BASE}).facts();
  assert.equal(r.status,200);const f=r.facts;
  assert.equal(f.restaurant.name,'MAREA ficticia');assert.equal(f.version,3);
  assert.deepEqual(f.menu.map(d=>d.name),['Arroz a banda','Tarta de queso']);
  assert.deepEqual(f.menu[0].allergens,['Pescado','Huevo','Crustáceos']);
  assert.deepEqual(f.menu[1].allergens,['Lácteos','Gluten']);
  assert.equal(f.menu[0].price,'18 €');assert.equal(f.menu[0].description,'Arroz de lonja con alioli.');
});

await ok('horario por días en español, cierres y reparto',async()=>{
  const {facts:f}=await factsService({rpc,restaurantId:R1,baseUrl:BASE}).facts();
  const L=f.locations[0];
  assert.equal(L.name,'MAREA Puerto');assert.equal(L.hours[0].day,'lunes');assert.deepEqual(L.hours[0].ranges,[]);
  assert.deepEqual(L.hours[1],{day:'martes',ranges:['13:00–16:00','20:00–23:30']});
  assert.deepEqual(L.hours[4].ranges,['20:00–01:00']);
  assert.deepEqual(L.closedDates,['2026-12-25']);assert.equal(L.delivery,true);assert.equal(L.pickup,true);
});

await ok('enlaces a la web publicada; una reserva «#» no se inventa',async()=>{
  const {facts:f}=await factsService({rpc,restaurantId:R1,baseUrl:BASE+'/'}).facts();
  assert.equal(f.links.order,`${BASE}/?restaurantPublication=${R1}#order`);
  assert.equal(f.links.reserve,`${BASE}/?restaurantPublication=${R1}#visit`);
  const g=factsFromSnapshot(projectModel.normalize({config:{...CONFIG,visit:{...CONFIG.visit,bookingUrl:'https://reservas.invalid/marea'}}}),{restaurantId:R1,baseUrl:BASE});
  assert.equal(g.links.reserve,'https://reservas.invalid/marea');
  const h=factsFromSnapshot(projectModel.normalize({config:{...CONFIG,visit:{...CONFIG.visit,bookingUrl:'javascript:alert(1)'}}}),{restaurantId:R1,baseUrl:BASE});
  assert.doesNotMatch(h.links.reserve,/javascript/);
});

await ok('sin carta publicada → 404 (nunca datos de ejemplo); otro restaurante no ve nada ajeno',async()=>{
  const r=await factsService({rpc,restaurantId:R2,baseUrl:BASE}).facts();
  assert.deepEqual(r,{status:404,ok:false,reason:'unpublished'});
  assert.throws(()=>factsService({rpc,restaurantId:'x',baseUrl:BASE}));
});

await ok('reglas para el asistente y nada privado en la respuesta',async()=>{
  const {facts:f}=await factsService({rpc,restaurantId:R1,baseUrl:BASE}).facts();
  assert.deepEqual(f.rules,FACTS_RULES);assert.match(f.rules[0],/no lo sabes/);
  const s=JSON.stringify(f);
  for(const k of ['owner','dueno@example','postcodes','feeMinor','capacity','promos','03001'])assert.equal(s.includes(k),false,k);
});
console.log(`facts-247-pg: ${n} OK`);
