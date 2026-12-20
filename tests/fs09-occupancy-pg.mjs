/* FS09 en el servidor: ocupación real de las franjas. Dos clientes confirman la misma franja (aforo 2) y el
   localizador, con las cifras del servidor, deja de ofrecerla. node tests/fs09-occupancy-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {occupancyFeed} from '../commerce/occupancy.mjs';
import {normalizeSites,search} from '../commerce/locations.mjs';
import * as H from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R3='33333333-4444-4555-8666-777777777777';
const clock=Date.parse('2026-12-16T20:30:00+01:00');
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const LOC={id:'local-a',name:'Local A',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:2,
  hours:WEEK([['20:00','23:30']]),postcodes:['03001']};
const CONFIG={dishes:[{id:'p1',name:'Arroz',price:'12 €'}],modules:{order:{enabled:true},storefront:{locations:[LOC],checkout:{}}}};
const {db,rpc}=await pgSandbox();
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const snap=JSON.stringify(projectModel.normalize({config:CONFIG}));
for(const id of [R1,R3])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,snap]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[R1,snap]);
const S=quotesService({rpc,restaurantId:R1,now:()=>clock});
const sites=normalizeSites([LOC]);
const first=b=>search(sites,{postcode:'03001',mode:'pickup',now:clock,booked:b}).results[0].nextSlot.start;

let slot;
await ok('sin reservas: ocupación vacía y la primera franja libre es la de 21:00',async()=>{
  const o=await S.occupancy();assert.deepEqual(o.booked,{});
  slot=first(new Map());assert.equal(slot,new Date('2026-12-16T21:00:00+01:00').toISOString());
});

await ok('dos clientes confirman esa franja: la ocupación lo refleja y el localizador ofrece la siguiente',async()=>{
  for(const k of [1,2]){
    const q=await S.create({locationId:'local-a',revision:1,mode:'pickup',slot,lines:[{id:'p1',qty:1}],contact:{name:'Cliente '+k,phone:'60000000'+k}});
    assert.equal(q.status,201,JSON.stringify(q));
    assert.equal((await S.confirm(q.quote.id,{accept:q.quote.digest})).status,200);
  }
  const o=await S.occupancy();assert.equal(o.booked['local-a'][slot],2);
  const b=new Map(Object.entries(o.booked).map(([l,m])=>[l,new Map(Object.entries(m))]));
  assert.equal(first(b),new Date('2026-12-16T21:15:00+01:00').toISOString());
  const q3=await S.create({locationId:'local-a',revision:1,mode:'pickup',slot,lines:[{id:'p1',qty:1}],contact:{name:'Cliente 3',phone:'600000003'}});
  /* el servidor tampoco vende la franja llena: al tercer cliente le da la siguiente */
  assert.notEqual(q3.quote?.slot,slot);assert.equal(q3.quote.slot,new Date('2026-12-16T21:15:00+01:00').toISOString());
});

await ok('la ocupación no lleva datos de clientes; sin carta publicada → 422',async()=>{
  const o=JSON.stringify(await S.occupancy());assert.equal(/Cliente|6000000/.test(o),false);
  assert.equal((await quotesService({rpc,restaurantId:R3,now:()=>clock}).occupancy()).reason,'not-published');
});

await ok('navegador: occupancyFeed pide solo {restaurantId, action} y guarda la última cifra si falla la red',async()=>{
  const sent=[];let down=false;
  const fetchImpl=async(url,init)=>{sent.push(JSON.parse(init.body));if(down)throw new Error('offline');return {json:async()=>S.occupancy()}};
  const f=occupancyFeed({restaurantId:R1,fetchImpl,every:0});
  await f.refresh();assert.equal(f.booked().get('local-a').get(slot),2);
  assert.deepEqual(Object.keys(sent[0]).sort(),['action','restaurantId']);
  down=true;await f.refresh();assert.equal(f.booked().get('local-a').get(slot),2);
  const bad=occupancyFeed({restaurantId:'lumina',fetchImpl,every:0});await bad.refresh();assert.equal(bad.booked().size,0);assert.equal(sent.length,2);
});

await ok('ruta: POST /api/quotes {action:"occupancy"}',async()=>{
  H.setRpcFactory(()=>rpc);
  /* la ruta usa el reloj real: se reserva una franja de ahora (la de la prueba con reloj fijo deja de contar al día siguiente) */
  const live=new Date(Math.ceil(Date.now()/9e5)*9e5).toISOString();
  await db.query(`insert into public.quote_slot_bookings(restaurant_id,location_id,slot,booked) values ($1,'local-a',$2,1) on conflict do nothing`,[R1,live]);
  const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
  const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
  await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,action:'occupancy'}))]),{method:'POST',headers:{}}),r);
  for(const k of ['COMMERCE_ENABLED','VERCEL_ENV'])if(k in keep)process.env[k]=keep[k];else delete process.env[k];
  const d=JSON.parse(r.body);assert.equal(r.statusCode,200);assert.ok(d.booked['local-a']);
});

console.log(`PASS FS09 · ocupación real de las franjas (Postgres) · ${n}/${n}`);
