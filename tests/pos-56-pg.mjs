/* Ficha 56 en el servidor: avisos firmados del TPV y conciliación contra Postgres (PGlite, todas las migraciones).
   node tests/pos-56-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {posService} from '../server/pos.mjs';
import {sign} from '../integrations/pos-ledger.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const OWNER='aaaaaaaa-0000-4000-8000-000000000001',OTHER='aaaaaaaa-0000-4000-8000-000000000002';
const {db,rpc}=await pgSandbox();
for(const [id,e] of [[OWNER,'owner@example.invalid'],[OTHER,'otro@example.invalid']])await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,e]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);
for(const [r,o] of [[R1,OWNER],[R2,OTHER]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[r,o]);

const D='2026-12-15',src='tpv:demo';
const sale=(id,lines,date=D)=>({eventId:id,source:src,type:'sale',restaurantId:'tpv-local-7',businessDate:date,currency:'EUR',lines,total:lines.reduce((s,l)=>s+l.amount,0)});
const mapping={restaurants:{'tpv-local-7':'lumina'},products:{'P-GAMBA':'dish-01','P-ATUN':'dish-02'}};
const S=posService({rpc,restaurantId:R1});
let secret;
const send=async (e,{key=secret,svc=S}={})=>{const raw=JSON.stringify(e);return svc.event(raw,await sign(key,raw))};

await ok('sin enlace no se acepta nada; al enlazar el secreto se ve una sola vez',async()=>{
  assert.equal((await S.event('{}','sha256=00')).reason,'not-connected');
  assert.equal((await S.connect({source:'TPV demo'})).reason,'source');
  const c=await S.connect({source:src,mapping});secret=c.secret;assert.match(secret,/^pos_[0-9a-f]{48}$/);
  const again=await S.connect({source:src,mapping});assert.equal(again.secret,undefined);
  const st=await S.status();assert.equal(st.connected,true);assert.equal('secret' in st,false);
});

await ok('firma manipulada u otro secreto → 401, no se guarda',async()=>{
  const raw=JSON.stringify(sale('V0',[{productId:'P-GAMBA',qty:1,amount:100}]));
  assert.equal((await S.event(raw,await sign('otro',raw))).status,401);
  assert.equal((await S.event(raw.replace('100','1'),await sign(secret,raw))).status,401);
  assert.equal((await db.query(`select count(*)::int n from public.pos_events`)).rows[0].n,0);
});

await ok('aviso válido se guarda traducido; repetido idéntico = duplicado; distinto = 409 sin sobrescribir',async()=>{
  const v1=sale('V1',[{productId:'P-GAMBA',qty:2,amount:5600}]);
  assert.equal((await send(v1)).stored,true);
  assert.equal((await send(v1)).duplicate,true);
  const c=await send({...v1,lines:[{productId:'P-GAMBA',qty:3,amount:8400}],total:8400});
  assert.equal(c.status,409);
  const row=(await db.query(`select total_minor,mapped from public.pos_events where event_id='V1'`)).rows[0];
  assert.equal(row.total_minor,5600);assert.equal(row.mapped.restaurantId,'lumina');assert.equal(row.mapped.lines[0].productId,'dish-01');
});

await ok('errores de validación → 422 con detalle; producto sin traducir se avisa y no se pierde',async()=>{
  const bad=await send({...sale('V9',[{productId:'P-GAMBA',qty:1,amount:100}]),total:1});
  assert.equal(bad.status,422);assert.match(bad.errors.join(),/no coincide/);
  const u=await send(sale('V2',[{productId:'P-NUEVO',qty:1,amount:900}]));
  assert.equal(u.ok,true);assert.deepEqual(u.unmapped,['P-NUEVO']);
});

await ok('reservas externas en el formato de Class 41',async()=>{
  const r=await send({eventId:'R1',source:'reservas:demo',type:'reservation',restaurantId:'tpv-local-7',businessDate:D,ref:'BK-1',status:'confirmed',party:4,time:'21:00'});
  assert.deepEqual([r.reservation.ref,r.reservation.status,r.reservation.party,r.reservation.restaurantId],['BK-1','confirmed',4,'lumina']);
});

await ok('conciliación con el cierre Z: coincide y cada diferencia queda identificada',async()=>{
  await send({eventId:'D1',source:src,type:'refund',refundOf:'V1',restaurantId:'tpv-local-7',businessDate:D,currency:'EUR',lines:[{productId:'P-GAMBA',qty:1,amount:2800}],total:2800});
  const z=await S.reconcile({businessDate:D,sales:6500,refunds:2800,tickets:2,refundTickets:1,eventIds:['V1','V2','D1']});
  assert.deepEqual(z.differences.map(d=>d.kind),['producto_sin_mapear']);
  const z2=await S.reconcile({businessDate:D,sales:9000,refunds:2800,tickets:3,refundTickets:1,eventIds:['V1','V2','V3','D1']});
  assert.deepEqual(z2.differences.filter(d=>d.kind==='importe').map(d=>[d.field,d.diff]),[['sales',2500],['tickets',1]]);
  assert.ok(z2.differences.some(d=>d.kind==='falta_en_libro'&&d.eventId==='V3'));
  assert.equal((await S.reconcile({businessDate:'15/12'})).status,422);
});

await ok('devolución de una venta de otro día se concilia; sin venta → devolucion_sin_venta',async()=>{
  await send({eventId:'D2',source:src,type:'refund',refundOf:'V1',restaurantId:'tpv-local-7',businessDate:'2026-12-16',currency:'EUR',lines:[{productId:'P-GAMBA',qty:1,amount:2800}],total:2800});
  await send({eventId:'D3',source:src,type:'refund',refundOf:'NO',restaurantId:'tpv-local-7',businessDate:'2026-12-16',currency:'EUR',lines:[{productId:'P-GAMBA',qty:1,amount:100}],total:100});
  const z=await S.reconcile({businessDate:'2026-12-16',sales:0,refunds:2900,tickets:0,refundTickets:2});
  assert.deepEqual(z.differences.map(d=>[d.kind,d.eventId]),[['devolucion_sin_venta','D3']]);
});

await ok('aislamiento: el secreto de un restaurante no sirve para otro; tablas cerradas al navegador',async()=>{
  const S2=posService({rpc,restaurantId:R2});const s2=(await S2.connect({source:src})).secret;
  assert.equal((await send(sale('X1',[{productId:'P-GAMBA',qty:1,amount:100}]),{key:s2})).status,401);
  assert.deepEqual((await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name in ('pos_connections','pos_events')`)).rows,[]);
  assert.equal((await db.query(`select has_function_privilege('authenticated','public.pos_connection(uuid)','execute') e`)).rows[0].e,false);
});

await ok('ruta /api/pos: apagada por defecto; aviso firmado; panel solo para el dueño',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver(async h=>h==='Bearer owner'?{id:OWNER}:h==='Bearer otro'?{id:OTHER}:null);
  const call=async(body,{headers={},url='/api/pos',envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'},raw}={})=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.pos(Object.assign(Readable.from([Buffer.from(raw??JSON.stringify(body))]),{method:'POST',headers,url}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({restaurantId:R1},{envs:{}})).status,503);
  assert.equal((await call({restaurantId:R1,action:'status'})).status,401);
  assert.equal((await call({restaurantId:R1,action:'status'},{headers:{authorization:'Bearer otro'}})).reason,'owner-only');
  assert.equal((await call({restaurantId:R1,action:'status'},{headers:{authorization:'Bearer owner'}})).connected,true);
  const raw=JSON.stringify(sale('H1',[{productId:'P-ATUN',qty:1,amount:3400}]));
  const r=await call(null,{raw,url:'/api/pos?restaurant='+R1,headers:{'x-signature':await sign(secret,raw)}});
  assert.equal(r.stored,true);
  assert.equal((await call(null,{raw,url:'/api/pos?restaurant='+R1,headers:{'x-signature':'sha256=00'}})).status,401);
});

console.log(`PASS ficha 56 · TPV en el servidor (Postgres) · ${n}/${n}`);
