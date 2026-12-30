/* Envío al TPV en el servidor (Postgres, todas las migraciones + candidata). node tests/tpv-envio-pg.mjs — datos ficticios.
   El TPV falso guarda sus tiques: lo que se comprueba al final es SIEMPRE cuántos tiques hay, no lo que diga la cola. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {posService} from '../server/pos.mjs';
import {posOutService,afterPayment,round} from '../server/pos-out.mjs';
import {sign} from '../commerce/orders.mjs';
import * as H from '../server/commerce-http.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',OWNER='aaaaaaaa-0000-4000-8000-000000000001',OTHER='aaaaaaaa-0000-4000-8000-000000000002';
const {db,rpc}=await pgSandbox();await db.exec(await readFile(new URL('../supabase/candidates/pos_outbound.sql',import.meta.url),'utf8'));
/* el horario se calcula alrededor de la hora real, como en connect-pg.mjs: con 00:00–23:59 fallaba de 23:45 a 00:00 (ya no queda franja ese día) */
const hm=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms));
const D=[[hm(Date.now()-2*3600e3),hm(Date.now()+8*3600e3)]],SITE={id:'centro',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,preorderDays:1,slotMinutes:15,capacityPerSlot:500,hours:{mon:D,tue:D,wed:D,thu:D,fri:D,sat:D,sun:D},postcodes:['03001'],delivery:{enabled:true,postcodes:['03001'],feeMinor:0}};
const snap=JSON.stringify(projectModel.normalize({config:{dishes:[{id:'p1',name:'Arroz',price:'12 €'},{id:'tarta',name:'Tarta',price:'5 €'}],modules:{order:{enabled:true},storefront:{locations:[SITE],checkout:{}}}}}));
const withEnv=async(env,f)=>{const keep=process.env;process.env={...keep,...env};try{return await f()}finally{process.env=keep}};
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [r,o] of [[R1,OWNER],[R2,OTHER]]){await db.query(`insert into auth.users(id,email) values ($1,$2)`,[o,o.slice(-1)+'@example.invalid']);
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,o,snap]);await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[r,snap])}
let seq=0;const ACC='acct_ficticia',bank=async(R,ev)=>{const os=ordersService({rpc,secret:'s',account:ACC,restaurantId:R}),t=Date.now(),raw=JSON.stringify({account:ACC,currency:'EUR',id:'ev'+(++seq),...ev});return os.event(raw,`t=${t},v1=${await sign('s',t,raw)}`)};
async function paid(R=R1,lines=[{id:'p1',qty:1}]){
  const qs=quotesService({rpc,restaurantId:R}),q=await qs.create({locationId:'centro',mode:'pickup',lines,contact:{name:'Persona Ficticia',phone:'600000000'}});assert.equal(q.status,201,JSON.stringify(q));
  assert.equal((await qs.confirm(q.quote.id,{accept:q.quote.digest})).status,200);const o=await ordersService({rpc,secret:'s',account:ACC,restaurantId:R}).create({quoteId:q.quote.id},{idempotencyKey:'k'+(++seq),body:{lines}});
  assert.equal((await bank(R,{type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor})).order.preparation,'pending');
  return {ref:o.order.ref,total:o.order.amountMinor,refund:a=>bank(R,{type:'refund.succeeded',attemptId:o.attempt.id,amountMinor:a})};
}
/* TPV falso. mode: ok · mute (crea el tique y no contesta) · down (no conecta) · reject · deaf (ni crea ni contesta) */
function till({idempotent=false,find=false}={}){
  const T={mode:'ok',tickets:[],calls:0,idempotent,of:k=>T.tickets.filter(x=>x.key===k),
    async send(job){T.calls++;if(T.mode==='down')return {ok:false,kind:'retry',reason:'503'};if(T.mode==='reject')return {ok:false,kind:'reject',reason:'Artículo 01 dado de baja'};if(T.mode==='deaf')throw new Error('sin respuesta');
      let k=idempotent&&T.of(job.key)[0];if(!k){k={id:'T'+(T.tickets.length+1),key:job.key,job};T.tickets.push(k)}
      if(T.mode==='mute')return new Promise(()=>{});return {ok:true,externalId:k.id}},
    ...(find?{async find(key){if(T.mode==='down')throw new Error('x');return T.of(key)[0]?.id||null}}:{})};return T}
const later=()=>db.query(`update public.pos_out set next_at=now()-interval '1 second' where status in ('pending','retry')`);
const svc=(T,o={})=>posOutService({rpc,restaurantId:R1,adapters:{simulado:T},callMs:120,...o});
const row=async(ref,kind='sale')=>(await db.query(`select x.* from public.pos_out x join public.orders o on o.id=x.order_id where o.ref=$1 and x.kind=$2 order by x.id desc limit 1`,[ref,kind])).rows[0];
const clean=()=>db.exec(`delete from public.pos_out`);
await posService({rpc,restaurantId:R1}).connect({source:'tpv:demo',mapping:{products:{'01':'p1','05':'tarta'}}});

await ok('apagado no manda nada; al encenderlo, los pedidos de antes no van',async()=>{
  const T=till(),S=svc(T);await paid();assert.equal((await S.view()).enabled,false);await S.drain();assert.equal(T.calls,0);
  await S.configure({enabled:true});await S.drain();assert.equal(T.tickets.length,0);assert.equal((await S.configure({enabled:true,adapter:'inventado'})).status,422);
});
await ok('un pedido cobrado = un tique, aunque se repita la vuelta',async()=>{
  const T=till(),S=svc(T),o=await paid(R1,[{id:'p1',qty:2},{id:'tarta',qty:1}]);await S.drain();await S.drain();await Promise.all([S.drain(),S.drain(),S.drain()]);
  assert.equal(T.tickets.length,1);assert.deepEqual([T.tickets[0].job.totalMinor,T.tickets[0].job.lines.map(l=>l.code)],[2900,['01','05']]);
  assert.equal(JSON.stringify(T.tickets).includes('Persona'),false);const v=await S.view();assert.deepEqual([v.sent,v.queue,v.recent[0].ref,v.recent[0].externalId],[1,0,o.ref,'T1']);await clean();
  await db.exec(`update public.pos_out_settings set since=now()`);
});
await ok('el TPV crea el tique y no contesta: queda en duda y NO se repite solo',async()=>{
  const T=till(),S=svc(T),o=await paid();T.mode='mute';await S.drain();T.mode='ok';for(let i=0;i<4;i++){await later();await S.drain()}
  assert.equal(T.of(o.ref).length,1);assert.equal((await row(o.ref)).status,'doubt');const v=await S.view();assert.deepEqual([v.attentionTotal,v.attention[0].reason],[1,'no-answer']);
  const r=await S.resolve({id:v.attention[0].id,decision:'done',externalId:'T1'},OWNER);assert.deepEqual([r.attentionTotal,r.sent],[0,1]);assert.equal(T.of(o.ref).length,1);
  assert.equal((await S.resolve({id:v.attention[0].id,decision:'again'},OWNER)).status,409,'ya resuelto: no se puede reenviar');
  const log=(await db.query(`select what,actor from public.pos_out_log where out_id=$1 order by id`,[v.attention[0].id])).rows;assert.deepEqual(log,[{what:'doubt',actor:null},{what:'done',actor:OWNER}]);await clean();await db.exec(`update public.pos_out_settings set since=now()`);
});
await ok('duda y no estaba: la persona lo reenvía y sale uno',async()=>{
  const T=till(),S=svc(T),o=await paid();T.mode='deaf';await S.drain();assert.equal((await row(o.ref)).status,'doubt');T.mode='ok';
  await S.resolve({id:Number((await row(o.ref)).id),decision:'again'},OWNER);assert.equal(T.of(o.ref).length,1);assert.equal((await row(o.ref)).status,'sent');
});
await ok('si el TPV reconoce repetidos, se reintenta solo y sigue habiendo un tique',async()=>{
  const T=till({idempotent:true}),S=svc(T),o=await paid();T.mode='mute';await S.drain();assert.equal((await row(o.ref)).status,'retry');T.mode='ok';await later();await S.drain();
  assert.equal(T.of(o.ref).length,1);assert.equal((await row(o.ref)).external_id,T.of(o.ref)[0].id);
});
await ok('si se le puede preguntar, se pregunta antes de repetir',async()=>{
  const T=till({find:true}),S=svc(T),a=await paid();T.mode='mute';await S.drain();const calls=T.calls;T.mode='ok';await later();await S.drain();assert.equal(T.calls,calls,'estaba: no se reenvía');assert.equal((await row(a.ref)).status,'sent');
  const b=await paid();T.mode='deaf';await S.drain();T.mode='down';await later();await S.drain();assert.equal((await row(b.ref)).status,'retry','sin respuesta a la pregunta, espera');T.mode='ok';await later();await S.drain();assert.equal(T.of(b.ref).length,1);
});
await ok('TPV apagado: espera cada vez más, entra al volver y a las 24 h avisa',async()=>{
  const T=till(),S=svc(T),o=await paid();T.mode='down';await S.drain();const a=await row(o.ref);assert.equal(a.status,'retry');assert.ok(a.next_at-Date.now()>50e3);const c=T.calls;await S.drain();assert.equal(T.calls,c,'no insiste antes de tiempo');
  assert.equal((await S.view()).queue,1);T.mode='ok';await later();await S.drain();assert.equal(T.of(o.ref).length,1);
  const p=await paid();T.mode='down';await S.drain();await db.query(`update public.pos_out set created_at=now()-interval '25 hours' where status='retry'`);await later();await S.drain();const r=await row(p.ref);assert.deepEqual([r.status,r.reason],['stopped','unreachable']);
  T.mode='ok';await S.resolve({id:Number(r.id),decision:'again'},OWNER);assert.equal(T.of(p.ref).length,1);
});
await ok('proceso que se muere a medias: no se repite a ciegas, y su ficha vieja ya no escribe',async()=>{
  const T=till(),S=svc(T),o=await paid();await rpc('pos_out_sync',{p_restaurant:R1});const j=await rpc('pos_out_claim',{p_restaurant:R1});assert.equal(j.ref,o.ref);
  assert.equal(await rpc('pos_out_claim',{p_restaurant:R1}),null,'nadie más lo coge mientras tanto');
  await db.exec(`update public.pos_out set lease_until=now()-interval '1 second' where status='sending'`);await S.drain();assert.equal(T.calls,0);assert.equal((await row(o.ref)).status,'doubt');
  assert.equal(await rpc('pos_out_finish',{p_id:j.id,p_token:j.token,p_status:'sent',p_external:'T9'}),false,'con ficha vieja no escribe');
  await clean();await db.exec(`update public.pos_out_settings set since=now()`);
});
await ok('rechazo del TPV: se enseña lo que dice y no se insiste',async()=>{
  const T=till(),S=svc(T),o=await paid();T.mode='reject';await S.drain();await later();await S.drain();assert.equal(T.calls,1);const x=(await S.view()).attention[0];assert.deepEqual([x.ref,x.reason,x.detail.said],[o.ref,'rejected','Artículo 01 dado de baja']);
  T.mode='ok';await S.resolve({id:x.id,decision:'again'},OWNER);assert.equal(T.of(o.ref).length,1);
});
await ok('devoluciones: esperan a la venta, van una a una y no se repiten',async()=>{
  const T=till(),S=svc(T),o=await paid(R1,[{id:'p1',qty:2}]);T.mode='down';await S.drain();await o.refund(500);await S.drain();assert.equal(T.tickets.length,0);assert.equal((await row(o.ref,'refund')).status,'pending');
  T.mode='ok';await later();await S.drain();await S.drain();assert.deepEqual(T.tickets.map(x=>[x.key,x.job.amountMinor??x.job.totalMinor]),[[o.ref,2400],[o.ref+'-dev-500',500]]);assert.equal(T.tickets[1].job.refundOf,T.tickets[0].id);
  await o.refund(1900);await S.drain();assert.deepEqual([T.tickets.length,T.tickets[2].job.amountMinor],[3,1900]);
});
await ok('venta pasada a mano sin número: su devolución avisa',async()=>{
  const T=till(),S=svc(T),o=await paid();T.mode='reject';await S.drain();await S.resolve({id:Number((await row(o.ref)).id),decision:'done'},OWNER);T.mode='ok';await o.refund(1200);await S.drain();
  const x=(await S.view()).attention;assert.deepEqual([x.length,x[0].reason,x[0].kind],[1,'sale-by-hand','refund']);assert.equal(T.tickets.length,0);await S.resolve({id:x[0].id,decision:'done'},OWNER);
});
await ok('falta un código: se escribe una vez y salen todos los que esperaban',async()=>{
  const P=posService({rpc,restaurantId:R1});await P.connect({source:'tpv:demo',mapping:{products:{'01':'p1'}}});const T=till(),S=svc(T),a=await paid(R1,[{id:'tarta',qty:1}]),b=await paid(R1,[{id:'tarta',qty:2}]);await S.drain();
  const v=await S.view();assert.deepEqual([v.attentionTotal,v.attention[0].detail.missing],[2,[{key:'tarta',name:'Tarta',options:[]}]]);assert.equal(T.calls,0);
  assert.equal((await S.codes({tarta:' '})).status,422);const r=await S.codes({tarta:'05'});assert.equal(r.attentionTotal,0);assert.deepEqual([T.of(a.ref).length,T.of(b.ref).length],[1,1]);
  const m=(await P.status()).mapping;assert.deepEqual([m.products,m.sends],[{'01':'p1'},{tarta:'05'}]);
  await P.connect({source:'tpv:otro'});assert.equal((await P.status()).mapping.sends,undefined,'los códigos son de ESE TPV');await P.connect({source:'tpv:demo'});assert.equal((await P.status()).mapping.sends.tarta,'05');
});
await ok('en pausa no sale nada, y lo cobrado en pausa no se manda después',async()=>{
  const T=till(),S=svc(T);await S.configure({enabled:false});const o=await paid();await S.drain();assert.equal(await withEnv({TPV_ENVIO_TEST:'1'},()=>afterPayment(rpc,o.ref,{adapters:{simulado:T}})),null);await S.configure({enabled:true});await S.drain();assert.equal(T.tickets.length,0);
  const p=await paid();await withEnv({TPV_ENVIO_TEST:'1'},()=>afterPayment(rpc,p.ref,{adapters:{simulado:T}}));assert.equal(T.of(p.ref).length,1,'tras el cobro sale sin que nadie pulse nada');
});
await ok('cada restaurante lo suyo; nada abierto al navegador',async()=>{
  await posService({rpc,restaurantId:R2}).connect({source:'tpv:demo',mapping:{products:{'01':'p1'}}});const T2=till(),S2=svc(T2,{restaurantId:R2}),o=await paid();await S2.configure({enabled:true});await S2.drain();assert.equal(T2.tickets.length,0);
  await rpc('pos_out_sync',{p_restaurant:R1});assert.equal((await S2.resolve({id:Number((await row(o.ref)).id),decision:'done'},OTHER)).status,409);
  assert.deepEqual((await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name like 'pos_out%'`)).rows,[]);
  assert.deepEqual((await db.query(`select p.proname from pg_proc p where p.proname like 'pos_out%' and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute') or not has_function_privilege('service_role',p.oid,'execute'))`)).rows,[]);
});
await ok('tras un cobro, el local sale del pedido; apagado no consulta nada; en Producción sin TPV real no manda nada',async()=>{
  const T=till(),o=await paid(),asked=[],spy=(f,a)=>{asked.push(f);return rpc(f,a)},go=(env,ad={adapters:{simulado:T}})=>withEnv({TPV_ENVIO_TEST:'',MODULES_BY_RESTAURANT:'',...env},()=>afterPayment(spy,o.ref,ad));
  assert.equal(await go({}),null);assert.equal(await go({VERCEL_ENV:'production',TPV_ENVIO_TEST:'1'}),null);assert.deepEqual(asked,[]);
  assert.equal(await go({VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R2+':tpv-envio'}),null);assert.deepEqual(asked,['pos_out_target'],'el pedido es de otro local: no se toca su cola');assert.equal(T.calls,0);
  const live={VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R1+':tpv-envio'};
  await withEnv(live,async()=>{const S=posOutService({rpc,restaurantId:R1}),before=(await row(o.ref))?.status;await afterPayment(rpc,o.ref);await S.drain();assert.equal((await row(o.ref))?.status,before,'no se inventa un tique ni se bloquea el pedido');
    const v=await S.view();assert.deepEqual([v.ready,v.test],[false,false]);assert.equal((await S.configure({enabled:true})).status,422)});
  await go(live);assert.equal(T.of(o.ref).length,1);
});
await ok('ruta: dormida, solo el dueño, y el ensayo completo',async()=>{
  /* como PostgREST en Vercel: los argumentos vacíos no viajan */
  H.setRpcFactory(()=>(f,a)=>rpc(f,Object.fromEntries(Object.entries(a).filter(([,v])=>v!==null))));H.setUserResolver(async a=>({'Bearer owner':{id:OWNER},'Bearer otro':{id:OTHER}})[a]||null);
  const call=async(body,who='owner',envs={TPV_ENVIO_TEST:'1'})=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',...envs});const r={statusCode:0,body:'',setHeader(){},end(b){this.body=b||''}};
    try{await H.pos(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,...body}))]),{method:'POST',headers:{authorization:'Bearer '+who},url:'/api/pos'}),r)}finally{process.env=keep}return {code:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({action:'out'},'owner',{})).code,404);assert.equal((await call({action:'status'},'owner',{})).out,undefined);assert.equal((await call({action:'out'},'owner',{TPV_ENVIO_TEST:'1',VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1'})).ok,false);
  for(const action of ['out','out-set','out-run','out-resolve','out-codes'])assert.equal((await call({action},'otro')).code,403,action);
  assert.equal((await call({action:'status'})).out,true);const o=await paid(),r=await call({action:'out-run'});assert.equal(r.test,true);assert.ok(r.recent.some(x=>x.ref===o.ref&&/^SIM-/.test(x.externalId)));
  /* la bandeja de cocina abierta empuja lo pendiente */
  const q=await paid(),env0={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',TPV_ENVIO_TEST:'1'});const k={statusCode:0,body:'',setHeader(){},end(b){this.body=b||''}};
  try{await H.kitchen(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,action:'list',locationId:'centro'}))]),{method:'POST',headers:{authorization:'Bearer owner'},url:'/api/kitchen'}),k)}finally{process.env=env0}
  assert.equal(k.statusCode,200);assert.equal((await row(q.ref)).status,'sent');
  const id=Number((await row(o.ref)).id);await db.query(`update public.pos_out set status='doubt' where id=$1`,[id]);assert.equal((await call({action:'out-resolve',id,decision:'done'})).code,200);
  assert.equal((await call({action:'out-resolve',id:'x',decision:'done'})).code,422);assert.equal((await call({action:'out-set',enabled:false})).enabled,false);
});
/* ---- la ronda ---- */
const mails=[];let mailOk=true;const mail=async a=>{mails.push(a);return {ok:mailOk}},soon=()=>db.exec(`update public.pos_out_settings set checked_at=null`),
  go=(T,env={TPV_ENVIO_TEST:'1'},o={})=>round({rpc,mail,env,service:{adapters:{simulado:T},callMs:120},...o});
await ok('ronda: reintenta con todo cerrado, y recoge un cobro que nunca llegó a la cola',async()=>{
  await clean();const S=svc(till());await S.configure({enabled:true});const T=till(),o=await paid();await soon();const r=await go(T);assert.equal(T.of(o.ref).length,1);assert.deepEqual([r.locals,r.alerts,r.failed,mails.length],[2,0,0,0]);
  assert.equal((await go(T)).locals,0,'no vuelve a un local recién mirado');assert.equal(JSON.stringify(r).includes(R1),false);
});
await ok('ronda: avisa una vez por problema y a su dueño; si el correo falla, lo intenta en la siguiente',async()=>{
  const T=till(),o=await paid();T.mode='reject';mailOk=false;await soon();assert.equal((await go(T)).failed,1);assert.equal(mails.length,1);mailOk=true;await soon();assert.equal((await go(T)).alerts,1);
  assert.deepEqual([mails[1].email,mails[1].name,mails[1].items.map(x=>[x.ref,x.waiting])],['1@example.invalid','Ficticio',[[o.ref,false]]]);assert.equal(JSON.stringify(mails).includes('Persona'),false);
  await soon();await go(T);assert.equal(mails.length,2,'no repite');
  const p=await paid();await soon();await go(T);assert.equal(mails.length,2,'como mucho uno por hora');await db.exec(`update public.pos_out_settings set alerted_at=now()-interval '2 hours'`);await soon();await go(T);assert.deepEqual(mails[2].items.map(x=>x.ref),[p.ref],'solo lo nuevo');
});
await ok('ronda: avisa de lo que espera más de media hora, y otra vez si acaba necesitando a una persona',async()=>{
  await clean();await db.exec(`update public.pos_out_settings set alerted_at=null`);const T=till(),o=await paid();T.mode='down';mails.length=0;await soon();await go(T);assert.equal(mails.length,0,'un minuto no es un problema');
  await db.exec(`update public.pos_out set created_at=now()-interval '40 minutes'`);await soon();await go(T);assert.deepEqual(mails.map(m=>m.items[0].waiting),[true]);
  await db.exec(`update public.pos_out set created_at=now()-interval '25 hours'; update public.pos_out_settings set alerted_at=null`);await later();await soon();await go(T);assert.equal((await row(o.ref)).status,'stopped');assert.deepEqual(mails.map(m=>m.items[0].waiting),[true,false]);
});
await ok('ronda: un local que falla no para a los demás, dos a la vez no repiten y la que se corta sigue por donde iba',async()=>{
  await clean();const T=till(),o=await paid();await soon();const bad=(f,a)=>f==='pos_out_sync'&&a.p_restaurant===R2?Promise.reject(new Error('x')):rpc(f,a);const r=await round({rpc:bad,mail,env:{TPV_ENVIO_TEST:'1'},service:{adapters:{simulado:T}}});assert.deepEqual([r.locals,r.failed,T.of(o.ref).length],[2,1,1]);
  await soon();const [a,b]=await Promise.all([go(T),go(T)]);assert.equal(a.locals+b.locals,2);
  await soon();let t=0;const cut=await go(T,{TPV_ENVIO_TEST:'1'},{now:()=>(t+=20000)});assert.equal(cut.locals,1);assert.equal((await go(T)).locals,1,'el que faltaba');
});
await ok('ronda: apagada no consulta nada; en Producción, solo los locales de la lista',async()=>{
  const asked=[],spy=(f,a)=>{asked.push([f,a.p_only]);return rpc(f,a)};await soon();for(const env of [{},{VERCEL_ENV:'production',TPV_ENVIO_TEST:'1'}])assert.equal((await round({rpc:spy,mail,env})).locals,0);assert.deepEqual(asked,[]);
  const r=await round({rpc:spy,mail,env:{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R2+':tpv-envio'}});assert.equal(r.locals,1);assert.deepEqual(asked[0],['pos_out_round',[R2]]);
});
await ok('ruta de la ronda: sin la clave no existe',async()=>{
  const K='c'.repeat(40),get=async(headers,envs={})=>withEnv({COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',TPV_ENVIO_TEST:'1',CRON_SECRET:K,...envs},async()=>{const r={setHeader(){},end(b){this.body=b}};await H.pos({method:'GET',url:'/api/pos?ronda=1',headers},r);return {code:r.statusCode,...JSON.parse(r.body)}});
  H.setRpcFactory(()=>rpc);const sent=[];H.setOwnerMail(()=>async m=>{sent.push(m);return {ok:true}});await clean();await db.exec(`update public.pos_out_settings set checked_at=null,alerted_at=null,since=now()`);const o=await paid();await rpc('pos_out_sync',{p_restaurant:R1});await db.exec(`update public.pos_out set status='doubt'`);
  assert.equal((await get({})).code,404);assert.equal((await get({authorization:'Bearer mala'})).code,404);assert.equal((await get({authorization:'Bearer '},{CRON_SECRET:''})).code,404);assert.equal(sent.length,0);
  const r=await get({authorization:'Bearer '+K});assert.deepEqual([r.code,r.locals,r.alerts],[200,2,1]);assert.deepEqual([sent[0].to,sent[0].subject],['1@example.invalid','Un pedido sin confirmar en tu TPV · Ficticio']);assert.ok(sent[0].text.includes(o.ref));
});
console.log(`PASS envío al TPV (Postgres) · ${n}/${n}`);process.exit(0);
