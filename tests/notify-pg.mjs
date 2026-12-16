/* Avisos por correo (Resend simulado) contra Postgres: confirmación al cobrar y petición de opinión al recoger
   (solo con consentimiento), sin duplicados. node tests/notify-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {notifier,resendClient} from '../server/notify.mjs';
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
const CONFIG={brand:{name:'Lúmina'},dishes:[{id:'p1',name:'Arroz',price:'12 €'},{id:'tarta',name:'Tarta',price:'5 €'}],
  modules:{reviews:{googlePlaceId:'ChIJ_ficticio_123'},order:{enabled:true},storefront:{locations:[SITE('centro'),SITE('puerto')],checkout:{}}}};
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
const outbox=[];const send=async m=>{outbox.push(m);return {ok:true,id:'re_'+outbox.length}};
const N=()=>notifier({rpc,send,baseUrl:'https://preview.invalid',trackingSecret:'secreto-seguimiento'});
const refOf=async id=>(await db.query(`select ref from public.orders where id=$1`,[id])).rows[0].ref;
async function paidWith(contact){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:1}],contact});
  await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'n'+(++seq),body:{lines:[{id:'p1',qty:1}]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'evn'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);
  return (await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
}

let A,refA;
await ok('confirmación: un correo con el pedido y el enlace de seguimiento; repetir no reenvía',async()=>{
  A=await paidWith({name:'Cliente ficticio',email:'ficticio@example.invalid',reviewConsent:true});refA=await refOf(A);
  const r=await N().confirmation(refA);assert.equal(r.sent,'confirmation');
  const m=outbox.at(-1);assert.equal(m.to,'ficticio@example.invalid');assert.match(m.subject,new RegExp(refA+'.*Lúmina'));
  assert.match(m.html,/seguimiento\.html\?r=.*&amp;pedido=.*#t=/);assert.equal(m.html.includes('600'),false);
  assert.equal((await N().confirmation(refA)).skipped,'already');assert.equal(outbox.length,1);
});

await ok('opinión: al recoger, solo con consentimiento; enlace a opinion.html con la ficha de Google; sin premios',async()=>{
  const r=await N().review(refA);assert.equal(r.sent,'review');
  const m=outbox.at(-1);assert.match(m.text,/opinion\.html\?r=.*g=ChIJ_ficticio_123/);assert.match(m.text,/No hay premios/);
  const B=await paidWith({name:'Sin permiso',email:'otro@example.invalid'});
  assert.equal((await N().review(await refOf(B))).skipped,'consent');
  const C=await paidWith({name:'Sin correo',phone:'600000000'});
  assert.equal((await N().confirmation(await refOf(C))).skipped,'no-email');
  const st=(await db.query(`select kind,status from public.order_notifications order by created_at`)).rows.map(x=>x.kind+':'+x.status);
  assert.deepEqual(st,['confirmation:sent','review:sent','review:skipped','confirmation:skipped']);
});

await ok('si Resend falla se anota y no se reintenta solo; sin clave → resend-off',async()=>{
  const D=await paidWith({email:'d@example.invalid'});
  const r=await notifier({rpc,send:async()=>({ok:false,reason:'resend-500'}),baseUrl:'https://p.invalid'}).confirmation(await refOf(D));
  assert.equal(r.ok,false);
  assert.equal((await db.query(`select status from public.order_notifications n join public.orders o on o.id=n.order_id where o.id=$1`,[D])).rows[0].status,'failed');
  assert.equal((await resendClient({apiKey:''})({to:'x@y.z',subject:'s',html:'',text:''})).reason,'resend-off');
});

await ok('Resend: llamada correcta (clave en cabecera, remitente de pruebas)',async()=>{
  let seen;const c=resendClient({apiKey:'re_x',fetchImpl:async(u,i)=>{seen={u,i};return {ok:true,json:async()=>({id:'abc'})}}});
  assert.deepEqual(await c({to:'a@b.c',subject:'s',html:'<p>h</p>',text:'t'}),{ok:true,id:'abc'});
  assert.equal(seen.u,'https://api.resend.com/emails');assert.equal(seen.i.headers.Authorization,'Bearer re_x');
  assert.match(JSON.parse(seen.i.body).from,/onboarding@resend\.dev/);
});

await ok('cocina: marcar «recogido» dispara la petición de opinión (ruta /api/kitchen)',async()=>{
  const E=await paidWith({name:'Ruta',email:'ruta@example.invalid',reviewConsent:true});
  const k=kitchenService({rpc,restaurantId:R1,now});await k.ingest();
  let sent=[];H.setNotify(r=>notifier({rpc:r,send:async m=>{sent.push(m);return {ok:true,id:'x'}},baseUrl:'https://p.invalid'}));
  H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>a==='Bearer man'?{id:U.man,aal:'aal2'}:null);
  const call=async body=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
    const r={headers:{},statusCode:0,body:'',setHeader:(a,b)=>{r.headers[a]=b},end:b=>{r.body=b||''}};
    await H.kitchen(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,...body}))]),{method:'POST',headers:{authorization:'Bearer man'}}),r);
    for(const x of ['COMMERCE_ENABLED','VERCEL_ENV'])if(x in keep)process.env[x]=keep[x];else delete process.env[x];return JSON.parse(r.body)};
  let v=1;for(const to of ['accepted','preparing','ready'])assert.equal((await call({action:'transition',orderId:E,expectedVersion:v++,to})).ok,true);
  assert.equal(sent.length,0);
  assert.equal((await call({action:'transition',orderId:E,expectedVersion:v,to:'picked_up'})).ok,true);
  assert.equal(sent.length,1);assert.equal(sent[0].to,'ruta@example.invalid');
});

console.log(`PASS avisos por correo (Resend simulado, Postgres) · ${n}/${n}`);
