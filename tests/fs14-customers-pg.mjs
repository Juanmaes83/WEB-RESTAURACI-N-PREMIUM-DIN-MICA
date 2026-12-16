/* FS14 en el servidor: perfil del cliente contra Postgres (PGlite). Contrato: tests/fs14-profile.mjs.
   node tests/fs14-customers-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {customersService} from '../server/customers.mjs';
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
const CU='bbbbbbbb-0000-4000-8000-000000000001',CU2='bbbbbbbb-0000-4000-8000-000000000002';
await db.query(`insert into auth.users(id,email) values ($1,'cliente@example.invalid'),($2,'otra@example.invalid')`,[CU,CU2]);
const C=()=>customersService({rpc,restaurantId:R1,now});
const me={id:CU,email:'cliente@example.invalid',emailVerified:true},other={id:CU2,email:'otra@example.invalid',emailVerified:true};
async function order(contact,note=''){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:2},{id:'tarta',qty:1}],contact,kitchenNote:note});
  await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'c'+(++seq),body:{lines:[]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'evc'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);return o.order.ref}

let refs=[];
await ok('entrar con correo verificado crea el perfil y vincula SOLO los pedidos con ese correo',async()=>{
  refs.push(await order({name:'Cliente',email:'Cliente@Example.invalid'},'sin gluten'));
  refs.push(await order({name:'Cliente',email:'cliente@example.invalid'}));
  await order({name:'Otra',email:'otra@example.invalid'});
  assert.equal((await C().enter({...me,emailVerified:false})).reason,'email-unverified');
  const r=await C().enter(me);assert.equal(r.linked,2);
  assert.deepEqual(r.me.orders.map(o=>o.ref).sort(),[...refs].sort());
  assert.equal(r.me.orders[0].lines.length,2);
  assert.equal(JSON.stringify(r.me).includes('gluten'),false);   /* las notas alimentarias no pasan al perfil */
  assert.equal((await C().enter(me)).linked,0);                  /* idempotente */
});

await ok('aislamiento: otra persona no ve mis pedidos; sin sesión 401',async()=>{
  const o=await C().enter(other);assert.equal(o.me.orders.length,1);assert.equal(o.me.orders.some(x=>refs.includes(x.ref)),false);
  assert.equal((await C().me(null)).status,401);
});

await ok('rectificar y consentimientos con registro; favoritos solo con «sync-saved»; retirar lo borra',async()=>{
  let r=await C().update(me,{name:'Cliente Ficticio',phone:'+34 600 000 000',saved:['dish-01']});
  assert.equal(r.me.profile.name,'Cliente Ficticio');assert.deepEqual(r.me.saved,[]);   /* sin permiso no se guardan */
  assert.equal((await C().update(me,{phone:'abc'})).reason,'phone');
  r=await C().update(me,{consents:{'sync-saved':true,'marketing-email':true,'inventado':true}});
  assert.deepEqual(r.me.consents,{'sync-saved':true,'marketing-email':true});
  r=await C().update(me,{saved:['dish-01','dish-01','dish-02']});assert.deepEqual(r.me.saved,['dish-01','dish-02']);
  r=await C().update(me,{consents:{'sync-saved':false}});assert.deepEqual(r.me.saved,[]);
  assert.deepEqual(r.me.consentLog.map(l=>l.purpose+':'+l.value),['sync-saved:true','marketing-email:true','sync-saved:false']);
});

await ok('repetir pedido: bolsa nueva con el catálogo actual; lo retirado no vuelve y el cambio de precio se enseña',async()=>{
  const cat=new Map([['p1',{orderable:true,priceMinor:1300,name:'Arroz'}],['tarta',{orderable:false}]]);
  const r=await C().repeat(me,refs[0],cat);
  assert.deepEqual(r.lines,[{id:'p1',qty:2,unitMinor:1300}]);assert.equal(r.removed[0].id,'tarta');assert.equal(r.changed[0].toMinor,1300);assert.equal(r.needsConfirmation,true);
  assert.equal((await C().repeat(other,refs[0],cat)).status,404);
});

await ok('exportar lo mío; borrar exige confirmar y deja los pedidos con importe y fecha, sin contacto ni notas',async()=>{
  const e=await C().exportMine(me);assert.equal(e.export.profile.email,'cliente@example.invalid');assert.equal(e.export.orders.length,2);
  assert.equal((await C().erase(me,{})).reason,'confirm');
  await kitchenService({rpc,restaurantId:R1,now}).ingest();
  const d=await C().erase(me,{confirm:'BORRAR'});assert.equal(d.ordersKept,2);
  const left=(await db.query(`select o.amount_minor,o.created_at,q.body,k.contact,k.kitchen_note from public.orders o join public.quotes q on q.id=o.quote_id left join public.kitchen_orders k on k.order_id=o.id where o.ref=any($1)`,[refs])).rows;
  assert.equal(left.length,2);assert.ok(left.every(x=>x.amount_minor>0&&x.created_at));
  assert.equal(JSON.stringify(left).includes('cliente@'),false);assert.equal(JSON.stringify(left).includes('gluten'),false);
  assert.equal((await C().me(me)).status,404);
  assert.equal((await db.query(`select count(*)::int n from public.customer_consent_log where user_id=$1`,[CU])).rows[0].n,0);
});

await ok('24 meses sin pedidos → anonimizado; con pedido reciente no',async()=>{
  await C().enter(other);
  await db.query(`update public.customers set last_seen_at=now()-interval '25 months' where user_id=$1`,[CU2]);
  assert.equal(await rpc('customers_purge_inactive',{}),0);   /* tiene un pedido de hoy */
  await db.query(`update public.orders set created_at=now()-interval '25 months' where customer_user_id=$1`,[CU2]);
  assert.equal(await rpc('customers_purge_inactive',{}),1);
  assert.equal((await C().me(other)).status,404);
});

await ok('Studio: buscar con customers.read; exportar solo el dueño con segundo factor; cocina no',async()=>{
  await C().enter({id:CU,email:'cliente@example.invalid',emailVerified:true});
  const A=(roles,aal2)=>({kind:'staff',userId:'x',orgId:R1,roles,mfaAt:aal2?now():null});
  assert.equal((await C().staffSearch(A({centro:'kitchen'}),'')).status,403);
  const s=await C().staffSearch(A({centro:'attention'}),'cliente');assert.equal(s.rows.length,1);assert.equal('phone' in s.rows[0],false);
  assert.equal((await C().staffSearch(A({'*':'owner'},false),'',{full:true})).reason,'mfa-required');
  assert.equal((await C().staffSearch(A({centro:'manager'},true),'',{full:true})).reason,'role');
  assert.ok((await C().staffSearch(A({'*':'owner'},true),'',{full:true})).rows.length>=1);
});

await ok('ruta /api/orders me-*: sesión obligatoria; tablas cerradas al navegador',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>a==='Bearer c'?{id:CU,email:'cliente@example.invalid',emailVerified:true,aal:'aal1'}:null);
  const call=async(body,auth)=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
    const r={headers:{},statusCode:0,body:'',setHeader:(a,b)=>{r.headers[a]=b},end:b=>{r.body=b||''}};
    await H.orders(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,...body}))]),{method:'POST',headers:auth?{authorization:auth}:{},url:'/api/orders'}),r);
    for(const x of ['COMMERCE_ENABLED','VERCEL_ENV'])if(x in keep)process.env[x]=keep[x];else delete process.env[x];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({action:'me'})).status,401);
  assert.equal((await call({action:'me-enter'},'Bearer c')).ok,true);
  assert.equal((await call({action:'me-update',patch:{name:'Nuevo'}},'Bearer c')).me.profile.name,'Nuevo');
  assert.deepEqual((await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name in ('customers','customer_consent_log')`)).rows,[]);
});
console.log(`PASS FS14 · perfil del cliente en el servidor (Postgres) · ${n}/${n}`);
