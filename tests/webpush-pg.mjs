/* Web Push del seguimiento (FS13) contra Postgres: suscribirse con el enlace de invitado, aviso al cambiar en
   cocina (cifrado comprobado como lo descifra el navegador), limpieza al terminar o si el servicio dice 410.
   node tests/webpush-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {createECDH,createDecipheriv,createHmac,randomBytes} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {trackingService} from '../server/tracking.mjs';
import {encrypt,generateVapid,pushClient} from '../server/webpush.mjs';
import {sign} from '../commerce/orders.mjs';
import * as H from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const U={owner:'aaaaaaaa-0000-4000-8000-000000000001',man:'aaaaaaaa-0000-4000-8000-000000000002',man2:'aaaaaaaa-0000-4000-8000-000000000003',
  k:'aaaaaaaa-0000-4000-8000-000000000004',kp:'aaaaaaaa-0000-4000-8000-000000000005',x:'aaaaaaaa-0000-4000-8000-000000000006'};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
let clock=Date.parse('2026-12-16T21:00:00+01:00');const now=()=>clock;
const {db,rpc}=await pgSandbox();
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const SITE=id=>({id,timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,slotMinutes:15,capacityPerSlot:50,hours:WEEK([['00:00','23:59']]),
  postcodes:['03001'],delivery:{enabled:true,postcodes:['03001'],feeMinor:0}});
const CONFIG={dishes:[{id:'p1',name:'Arroz',price:'12 €'},{id:'tarta',name:'Tarta',price:'5 €'}],
  modules:{order:{enabled:true},storefront:{locations:[SITE('centro'),SITE('puerto')],checkout:{}}}};
const snap=JSON.stringify(projectModel.normalize({config:CONFIG}));
for(const [k,id] of Object.entries(U))await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,k+'@example.invalid']);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [r,owner] of [[R1,U.owner],[R2,U.x]]){
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,owner,snap]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[r,snap]);
}
await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'centro','manager'),($1,$3,'centro','manager'),($1,$4,'centro','kitchen'),($1,$5,'puerto','kitchen')`,[R1,U.man,U.man2,U.k,U.kp]);

const user=(id,aal='aal2')=>({id,aal});
const SECRET='s',ACCOUNT='acct_ficticia';
let seq=0;
/* pedido real cobrado: devuelve el id de la orden */
async function paid(body={}){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:2},{id:'tarta',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000',email:'ficticio@example.invalid'},...body});
  assert.equal(q.status,201,JSON.stringify(q));
  const c=await qs.confirm(q.quote.id,{accept:q.quote.digest});assert.equal(c.status,200,JSON.stringify(c));
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'k'+(++seq),body:{lines:[{id:'p1',qty:2}]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  const r=await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);assert.equal(r.order.preparation,'pending');
  return (await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
}
const hk=(s,i,inf,l)=>{const p=createHmac('sha256',s).update(i).digest();return createHmac('sha256',p).update(Buffer.concat([inf,Buffer.from([1])])).digest().subarray(0,l)};
function device(){const ua=createECDH('prime256v1');ua.generateKeys();const auth=randomBytes(16);
  return {ua,auth,sub:{endpoint:'https://push.example.invalid/'+randomBytes(4).toString('hex'),keys:{p256dh:ua.getPublicKey().toString('base64url'),auth:auth.toString('base64url')}}}}
function decrypt(dev,enc){const salt=enc.subarray(0,16),l=enc[20],as=enc.subarray(21,21+l),ct=enc.subarray(21+l);
  const ikm=hk(dev.auth,dev.ua.computeSecret(as),Buffer.concat([Buffer.from('WebPush: info\0'),dev.ua.getPublicKey(),as]),32);
  const d=createDecipheriv('aes-128-gcm',hk(salt,ikm,Buffer.from('Content-Encoding: aes128gcm\0'),16),hk(salt,ikm,Buffer.from('Content-Encoding: nonce\0'),12));
  d.setAuthTag(ct.subarray(ct.length-16));const pt=Buffer.concat([d.update(ct.subarray(0,ct.length-16)),d.final()]);return JSON.parse(pt.subarray(0,-1).toString())}
const TS='secreto-seguimiento',V=generateVapid();
const E={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',TRACKING_SECRET:TS,VAPID_PUBLIC_KEY:V.publicKey};
async function route(fn,body,headers={}){const keep={...process.env};Object.assign(process.env,E);
  const r={headers:{},statusCode:0,body:'',setHeader:(a,b)=>{r.headers[a]=b},end:b=>{r.body=b||''}};
  await H[fn](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers,url:'/api/'+fn}),r);
  for(const x of Object.keys(E))if(x in keep)process.env[x]=keep[x];else delete process.env[x];return {status:r.statusCode,...JSON.parse(r.body)}}
H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>a==='Bearer man'?{id:U.man,aal:'aal2'}:null);H.setNotify(()=>({review:async()=>({ok:true})}));
const received=[];let gone=new Set();
H.setPush(()=>pushClient({...V,fetchImpl:async(url,init)=>{received.push({url,init});return {status:gone.has(url)?410:201}}}));

let A,ref,tok;const dev1=device(),dev2=device();
await ok('el seguimiento da la clave pública y, con el enlace válido, guarda la suscripción (otro enlace no)',async()=>{
  A=await paid();ref=(await db.query(`select ref from public.orders where id=$1`,[A])).rows[0].ref;
  tok=await trackingService({rpc,secret:TS}).token(ref);
  const t=await route('orders',{restaurantId:R1,action:'track',ref,token:tok});assert.equal(t.pushKey,V.publicKey);
  assert.equal((await route('orders',{restaurantId:R1,action:'track',ref,token:tok,subscribe:dev1.sub})).ok,true);
  assert.equal((await route('orders',{restaurantId:R1,action:'track',ref,token:tok,subscribe:dev2.sub})).ok,true);
  assert.equal((await route('orders',{restaurantId:R1,action:'track',ref,token:'x.y',subscribe:dev1.sub})).status,404);
  assert.equal((await route('orders',{restaurantId:R1,action:'track',ref,token:tok,subscribe:{endpoint:'http://inseguro'}})).status,422);
});

await ok('cocina marca «listo»: llega a los dos móviles, cifrado y firmado; el texto es el esperado',async()=>{
  await kitchenService({rpc,restaurantId:R1,now}).ingest();
  let v=1;for(const to of ['accepted','preparing'])await route('kitchen',{restaurantId:R1,action:'transition',orderId:A,expectedVersion:v++,to},{authorization:'Bearer man'});
  assert.equal(received.length,0);
  gone.add(dev2.sub.endpoint);   /* el segundo móvil ya no existe */
  assert.equal((await route('kitchen',{restaurantId:R1,action:'transition',orderId:A,expectedVersion:v++,to:'ready'},{authorization:'Bearer man'})).ok,true);
  assert.equal(received.length,2);
  const m=decrypt(dev1,received.find(x=>x.url===dev1.sub.endpoint).init.body);
  assert.equal(m.title,'¡Tu pedido está listo!');assert.match(m.url,new RegExp('pedido='+ref));
  assert.match(received[0].init.headers.Authorization,/^vapid t=.*, k=/);
  const left=(await db.query(`select count(*)::int n from public.order_push_subscriptions`)).rows[0].n;assert.equal(left,1);   /* 410 → borrada */
});

await ok('al recoger el pedido se avisa y se borran sus suscripciones; máximo 3 dispositivos por pedido',async()=>{
  await route('kitchen',{restaurantId:R1,action:'transition',orderId:A,expectedVersion:4,to:'picked_up'},{authorization:'Bearer man'});
  assert.equal(decrypt(dev1,received.at(-1).init.body).title,'Pedido recogido');
  assert.equal((await db.query(`select count(*)::int n from public.order_push_subscriptions`)).rows[0].n,0);
  const B=await paid(),rb=(await db.query(`select ref from public.orders where id=$1`,[B])).rows[0].ref,tb=await trackingService({rpc,secret:TS}).token(rb);
  for(let i=0;i<3;i++)assert.equal((await route('orders',{restaurantId:R1,action:'track',ref:rb,token:tb,subscribe:device().sub})).ok,true);
  assert.equal((await route('orders',{restaurantId:R1,action:'track',ref:rb,token:tb,subscribe:device().sub})).status,429);
  assert.equal((await db.query(`select has_function_privilege('anon','public.push_subscribe(text,jsonb)','execute') e`)).rows[0].e,false);
});

await ok('sin claves VAPID no se envía nada (push-off)',async()=>{
  assert.equal((await pushClient({})(dev1.sub,{})).reason,'push-off');
});
console.log(`PASS Web Push del seguimiento (Postgres) · ${n}/${n}`);
