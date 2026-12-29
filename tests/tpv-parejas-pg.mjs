/* Parejas TPV ↔ carta en el servidor (Postgres, todas las migraciones). node tests/tpv-parejas-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {posService,pairsEnabled} from '../server/pos.mjs';
import {insightsService} from '../server/insights.mjs';
import {FUERA} from '../integrations/pos-parejas.mjs';
import {sign} from '../integrations/pos-ledger.mjs';
import * as H from '../server/commerce-http.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',OWNER='aaaaaaaa-0000-4000-8000-000000000001',OTHER='aaaaaaaa-0000-4000-8000-000000000002';
const {db,rpc}=await pgSandbox();
if(!(await db.query(`select to_regprocedure('public.owner_sales(uuid,date,date)') f`)).rows[0].f)await db.exec(await readFile(new URL('../supabase/candidates/owner_insights.sql',import.meta.url),'utf8'));
const CONFIG={dishes:[{id:'p1',name:'Arroz meloso',price:'18 €',category:'Arroces'},{id:'p2',name:'Tarta',price:'6 €',category:'Postres'}],modules:{cellar:{enabled:true,wines:[{id:'v1',name:'Viña Ficticia',glass:'4 €',bottle:'20 €'}]}}};
const snap=c=>JSON.stringify(projectModel.normalize({config:c}));
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [r,o] of [[R1,OWNER],[R2,OTHER]]){await db.query(`insert into auth.users(id,email) values ($1,$2)`,[o,o.slice(-1)+'@example.invalid']);
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,o,snap(CONFIG)])}
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[R1,snap(CONFIG)]);
process.env.TPV_PAREJAS_TEST='1';delete process.env.VERCEL_ENV;
const S=posService({rpc,restaurantId:R1}),src='tpv:demo',D=new Date(Date.now()-3*864e5).toISOString().slice(0,10);
const L=(productId,qty,amount,name)=>({productId,qty,amount,...(name?{name}:{})});
const sale=(id,lines,o={})=>({eventId:id,source:src,type:'sale',restaurantId:'caja-1',businessDate:D,currency:'EUR',lines,total:lines.reduce((s,l)=>s+l.amount,0),...o});
let secret;const send=async e=>{const raw=JSON.stringify(e);return S.event(raw,await sign(secret,raw))};

await ok('sin TPV enlazado o sin carta publicada, lo dice',async()=>{
  assert.equal((await S.pairs()).reason,'not-connected');assert.equal((await S.savePairs({A:'p1'})).reason,'not-connected');
  const s2=posService({rpc,restaurantId:R2});await s2.connect({source:src});assert.equal((await s2.pairs()).reason,'unpublished');
});
await ok('lista lo vendido con la carta publicada: platos y copas',async()=>{
  secret=(await S.connect({source:src})).secret;
  await send(sale('V1',[L('0143',2,3600,'ARROZ MELOSO'),L('0900',1,400,'Copa tinto'),L('BOLSA',1,10,'Bolsa')]));
  const r=await S.pairs();assert.equal(r.status,200,JSON.stringify(r));
  assert.deepEqual(r.catalog.map(c=>c.id),['p1','p2','bodega:v1:copa','bodega:v1:botella']);
  assert.deepEqual(r.items.map(p=>[p.code,p.state,p.hint]),[['0143','pending','p1'],['0900','pending',undefined],['BOLSA','pending',undefined]]);
  assert.equal('secret' in r,false);
});
await ok('al guardar, las ventas ANTERIORES también quedan resueltas en el cierre y en el informe',async()=>{
  const Z={businessDate:D,sales:4010,tickets:1};
  assert.equal((await S.reconcile(Z)).differences.filter(d=>d.kind==='producto_sin_mapear').length,3);
  const before=await insightsService({rpc,restaurantId:R1}).read({endDate:D});assert.equal(before.few.rows.length,0);
  const r=await S.savePairs({'0143':'p1','0900':'bodega:v1:copa',BOLSA:FUERA});assert.deepEqual(r.items.map(p=>p.state),['paired','paired','out']);
  assert.equal((await S.reconcile(Z)).match,true);
  const after=await insightsService({rpc,restaurantId:R1}).read({endDate:D});
  assert.deepEqual(after.few.rows.map(x=>[x.id,x.minor]),[['p1',3600],['bodega:v1:copa',400]]);assert.equal(after.few.unmapped,0,'la bolsa no es un plato sin emparejar');
});
await ok('no toca lo guardado, ni el secreto, ni el importe',async()=>{
  const row=(await db.query(`select raw,mapped,total_minor from public.pos_events where event_id='V1'`)).rows[0];
  assert.equal(row.mapped.lines[0].productId,null);assert.equal(row.total_minor,4010);
  assert.equal((await db.query(`select secret from public.pos_connections where restaurant_id=$1`,[R1])).rows[0].secret,secret);
});
await ok('un plato inventado se rechaza entero y no guarda nada',async()=>{
  const r=await S.savePairs({'0143':'p2',X:'inventado'});assert.deepEqual([r.status,r.errors],[422,['X']]);
  assert.equal((await S.status()).mapping.products['0143'],'p1');
});
await ok('guardar el nombre del TPV no borra las parejas; cambiar de TPV las aparta y al volver regresan',async()=>{
  await S.connect({source:src});assert.equal((await S.status()).mapping.products['0143'],'p1');
  await S.connect({source:'tpv:nuevo'});const st=await S.status();assert.deepEqual(st.mapping.products??{},{});
  const r=await S.pairs();assert.deepEqual([r.items.length,r.others],[0,[src]]);
  await S.savePairs({'0143':'p2'});
  await S.connect({source:src});assert.equal((await S.status()).mapping.products['0143'],'p1');
  await S.connect({source:'tpv:nuevo'});assert.equal((await S.status()).mapping.products['0143'],'p2');
  await S.connect({source:src,rotate:true});assert.equal((await S.status()).mapping.products['0900'],'bodega:v1:copa');
});
await ok('ruta: dormida, apagada en Producción y solo para el dueño',async()=>{
  assert.equal(pairsEnabled({}),false);assert.equal(pairsEnabled({TPV_PAREJAS_TEST:'1',VERCEL_ENV:'production'}),false);
  H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>({'Bearer owner':{id:OWNER},'Bearer otro':{id:OTHER}})[a]||null);
  const call=async(body,who,envs={})=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',...envs});
    const r={headers:{},statusCode:0,body:'',setHeader(){},end(b){this.body=b||''}};
    try{await H.pos(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,...body}))]),{method:'POST',headers:{authorization:'Bearer '+who},url:'/api/pos'}),r)}
    finally{for(const k of ['COMMERCE_ENABLED','VERCEL_ENV','TPV_PAREJAS_TEST'])if(k in keep)process.env[k]=keep[k];else delete process.env[k]}
    return {code:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({action:'pairs'},'otro')).code,403);assert.equal((await call({action:'pairs-save',products:{A:'p1'}},'otro')).code,403);
  assert.equal((await call({action:'pairs'},'owner')).items.length,3);assert.equal((await call({action:'status'},'owner')).pairs,true);
  assert.equal((await call({action:'pairs'},'owner',{TPV_PAREJAS_TEST:'0'})).code,404);assert.equal((await call({action:'status'},'owner',{TPV_PAREJAS_TEST:'0'})).pairs,undefined);
  assert.equal((await call({action:'pairs-save',products:{'0143':null}},'owner')).items[0].state,'pending');
});
console.log(`PASS parejas del TPV (Postgres) · ${n}/${n}`);
