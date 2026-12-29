/* C5 · tarjeta de sellos: modelo, código firmado y servidor contra Postgres en memoria (PGlite). Datos INVENTADOS.
   node tests/sellos.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {normalizeCard,cardFrom,localDay,cardView,left,fromOrders,GOALS} from '../commerce/sellos.mjs';
import {sellosService,sellosStatus,makeCode,readCode,CODE_MS} from '../server/sellos.mjs';
import {rewardsService} from '../server/rewards.mjs';
import {customersService} from '../server/customers.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',SECRET='secreto-de-prueba',ON={SELLOS_TEST:'1'};
const OWNER='aaaaaaaa-0000-4000-8000-000000000001',CU=i=>`bbbbbbbb-0000-4000-8000-0000000000${String(i).padStart(2,'0')}`;
let clock=Date.now();const now=()=>clock,DAY=864e5;
const card={enabled:true,goal:5,prize:'un postre de la casa',prizeEn:'a homemade dessert',since:'2020-01-01'};
const config=c=>({brand:{name:'Casa Ficticia',accent:'#8a2433'},dishes:[{id:'p1',name:'Arroz',price:'12 €'}],modules:{sellos:c,storefront:{locations:[{id:'centro',timezone:'Europe/Madrid'}]}}});

await ok('ajustes: sin premio escrito, sin fecha o apagada no hay tarjeta; el número siempre es de los previstos',()=>{
  assert.equal(cardFrom(config(card)).goal,5);for(const bad of [{prize:' '},{since:''},{since:'ayer'},{enabled:'sí'},{enabled:false}])assert.equal(cardFrom(config({...card,...bad})),null);
  for(const g of [0,4,13,-5,5.5,'x',null,1e9])assert.equal(normalizeCard({goal:g}).goal,10);for(const g of GOALS)assert.equal(normalizeCard({goal:String(g)}).goal,g);
  assert.equal(normalizeCard({prize:'a'.repeat(200)}).prize.length,60);assert.equal(cardFrom({modules:{sellos:card,storefront:{locations:[{timezone:'Marte/Base'}]}}}).timezone,'Europe/Madrid');assert.equal(cardFrom(null),null)});
await ok('el día del local acaba a las cinco: la cena que termina a la una es la misma noche, también en cambio de hora y en Canarias',()=>{
  const d=(s,z)=>localDay(Date.parse(s),z);assert.equal(d('2026-12-29T22:30:00+01:00'),'2026-12-29');assert.equal(d('2026-12-30T01:10:00+01:00'),'2026-12-29');assert.equal(d('2026-12-30T04:59:00+01:00'),'2026-12-29');assert.equal(d('2026-12-30T05:00:00+01:00'),'2026-12-30');
  assert.equal(d('2026-12-30T04:30:00Z','Atlantic/Canary'),'2026-12-29');assert.equal(d('2026-12-30T05:30:00Z','Atlantic/Canary'),'2026-12-30')});
await ok('si el local sube el número, quien ya tiene sellos conserva el suyo; si lo baja, le vale el nuevo',()=>{
  const m=(i,goal)=>({kind:'earn',event:'dia:2026-01-0'+i,points:1,rules:`sellos@${goal}:web`,at:`2026-01-0${i}T10:00:00Z`}),five=[1,2,3,4,5].map(i=>m(i,5)),C={...card,timezone:'Europe/Madrid'};
  assert.deepEqual([cardView(five,{...C,goal:10},0).rewards,cardView(five,{...C,goal:10},0).goal],[1,5]);
  const spent=[...five,{kind:'redeem',event:'canje:x',points:-5,at:'2026-01-06T10:00:00Z'}];assert.equal(cardView(spent,{...C,goal:10},0).goal,10,'gastada, la siguiente es con el número nuevo');
  assert.equal(cardView(five.map(x=>({...x,rules:'sellos@10:web'})),C,0).rewards,1);assert.equal(left(spent).filter(x=>x.left).length,0);assert.equal(cardView([],C,0).toGo,5)});

await ok('código: solo mayúsculas y cifras, caduca a los 5 minutos y es de un solo local',()=>{
  const code=makeCode({secret:SECRET,restaurantId:R1,userId:CU(1),now:clock}),ask=(o={})=>readCode({secret:SECRET,restaurantId:R1,code,now:clock,...o});
  assert.match(code,/^S[A-Z2-7]{58}$/);assert.equal(ask().userId,CU(1));assert.match(ask().nonce,/^[0-9a-f]{12}$/);assert.equal(ask({code:' '+code.toLowerCase().replace(/(.{4})/g,'$1-')+'\n'}).ok,true,'con guiones, espacios o minúsculas');
  assert.equal(ask({now:clock+CODE_MS-2000}).ok,true);assert.equal(ask({now:clock+CODE_MS+1}).reason,'expired');assert.equal(ask({restaurantId:R2}).reason,'code');assert.equal(ask({secret:'otro'}).reason,'code');
  assert.notEqual(makeCode({secret:SECRET,restaurantId:R1,userId:CU(1),now:clock}),code);assert.ok(!code.includes('BBBB'.repeat(3)))});
await ok('código: cambiar un solo carácter, en cualquier sitio, lo invalida; y la basura no rompe nada',()=>{
  const code=makeCode({secret:SECRET,restaurantId:R1,userId:CU(1),now:clock}),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  for(let i=0;i<code.length;i++)for(const c of A)if(c!==code[i])assert.equal(readCode({secret:SECRET,restaurantId:R1,code:code.slice(0,i)+c+code.slice(i+1),now:clock}).ok,false,i+c);
  for(const x of ['',null,undefined,{},[],'S','https://example.invalid','S'+'A'.repeat(58),code+code,code.slice(0,-1),'x'.repeat(1e5)])assert.equal(readCode({secret:SECRET,restaurantId:R1,code:x,now:clock}).reason,'code')});

const {db,rpc}=await pgSandbox();
await db.query(`insert into auth.users(id,email) values ($1,'owner@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const publish=async(r,c)=>{const s=JSON.stringify(projectModel.normalize({config:config(c)}));
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb) on conflict (id) do update set snapshot=excluded.snapshot`,[r,OWNER,s]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb) on conflict (project_id) do update set snapshot=excluded.snapshot`,[r,s]).catch(async()=>{await db.query(`delete from public.restaurant_preview_publications where project_id=$1`,[r]);await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[r,s])})};
await publish(R1,card);await publish(R2,card);
const client=async(i,name='Ana Ficticia',rs=[R1])=>{await db.query(`insert into auth.users(id,email) values ($1,$2) on conflict do nothing`,[CU(i),`c${i}@example.invalid`]);
  for(const r of rs)await db.query(`insert into public.customers(restaurant_id,user_id,name,email) values ($1,$2,$3,$4) on conflict do nothing`,[r,CU(i),name,`c${i}@example.invalid`]);return {id:CU(i),email:`c${i}@example.invalid`,emailVerified:true}};
const S=(r=R1,env=ON)=>sellosService({rpc,restaurantId:r,secret:SECRET,env,now}),boss=(roles={'*':'owner'},org=R1)=>({kind:'staff',userId:OWNER,orgId:org,roles,mfaAt:null});
const moves=async(i,r=R1)=>(await rpc('rewards_moves',{p_restaurant:r,p_user:CU(i),p_program:'sellos'}));
const code=async(i,r=R1)=>(await S(r).mine({id:CU(i)})).code;
/* pone k sellos en días distintos moviendo el reloj hacia delante */
const visits=async(i,k)=>{for(let j=0;j<k;j++){clock+=DAY;const r=await S().stamp(boss(),await code(i));assert.equal(r.added,true,JSON.stringify(r))}};

await ok('dormida: sin SELLOS_TEST, o en Producción sin lista, no hay tarjeta y no se toca la base',async()=>{
  const calls=[],spy=async f=>{calls.push(f);return null};
  for(const env of [{},{SELLOS_TEST:'0'},{SELLOS_TEST:'1',VERCEL_ENV:'production'}]){const s=sellosService({rpc:spy,restaurantId:R1,secret:SECRET,env,now});
    assert.deepEqual([(await s.mine({id:CU(1)})).status,(await s.read(boss(),'S')).status,(await s.stamp(boss(),'S')).status,(await s.redeem(boss(),'S')).status],[404,404,404,404]);assert.equal((await sellosStatus({rpc:spy,restaurantId:R1,env})).enabled,false)}
  assert.deepEqual(calls,[]);const st=await sellosStatus({rpc,restaurantId:R1,env:ON});assert.deepEqual([st.enabled,st.ready,st.name,st.accent],[true,true,'Casa Ficticia','#8a2433']);
  assert.equal((await sellosService({rpc:spy,restaurantId:R1,secret:'',env:ON}).mine({id:CU(1)})).status,503,'sin secreto no se firma nada')});
await ok('un sello por día: repetir no suma, y dos camareros a la vez tampoco',async()=>{
  await client(1);const c=await code(1);assert.equal((await S().read(boss(),c)).card.stamps,0);
  const both=await Promise.all([S().stamp(boss(),c),S().stamp(boss(),c)]);assert.equal(both.filter(r=>r.added).length,1);
  const again=await S().stamp(boss(),await code(1));assert.deepEqual([again.added,again.card.stamps,again.card.today],[false,1,true]);assert.equal(again.name,'Ana','solo el nombre de pila');assert.ok(!JSON.stringify(again).includes('@'));
  clock+=DAY;assert.equal((await S().stamp(boss(),await code(1))).card.stamps,2);assert.match((await moves(1))[0].rules,new RegExp('^sellos@5:local:'+OWNER))});
await ok('canje: sin sellos bastantes no hay premio; con ellos, uno por código aunque se pulse dos veces',async()=>{
  assert.equal((await S().redeem(boss(),await code(1))).reason,'balance');await visits(1,3);
  const c=await code(1);assert.equal((await S().read(boss(),c)).card.rewards,1);
  const two=await Promise.all([S().redeem(boss(),c),S().redeem(boss(),c)]);assert.equal(two.filter(r=>r.redeemed).length,1);assert.equal(two.filter(r=>r.repeat).length,1);
  const r=await S().redeem(boss(),c);assert.deepEqual([r.ok,r.redeemed,r.repeat,r.card.stamps],[true,false,true,0]);assert.equal((await S().redeem(boss(),await code(1))).status,409)});
await ok('canje: dos códigos a la vez con sellos para uno solo dan un premio y nunca saldo negativo',async()=>{
  await visits(1,6);const [a,b]=[await code(1),await code(1)],r=await Promise.all([S().redeem(boss(),a),S().redeem(boss(),b)]);
  assert.equal(r.filter(x=>x.redeemed).length,1);assert.equal(r.filter(x=>x.status===409).length,1);assert.equal((await moves(1)).reduce((s,m)=>s+m.points,0),1)});
await ok('permisos: dueño, encargado y sala; cocina, editor, sin rol, otro local y el propio cliente, no',async()=>{
  const c=await code(1);for(const role of ['owner','manager','attention'])assert.equal((await S().read(boss({centro:role}),c)).ok,true,role);
  for(const roles of [{centro:'kitchen'},{centro:'editor'},{},null])for(const op of ['read','stamp','redeem'])assert.equal((await S()[op](boss(roles),c)).reason,'role');
  assert.equal((await S().stamp(boss({'*':'owner'},R2),c)).reason,'role');assert.equal((await S().stamp({kind:'customer',userId:CU(1)},c)).reason,'role');assert.equal((await S().mine(null)).status,401)});
await ok('dos locales, dos tarjetas: el código de uno no vale en el otro y los sellos no se mezclan',async()=>{
  await client(2,'Bea',[R1,R2]);const c=await code(2,R2);assert.equal((await S(R1).stamp(boss(),c)).reason,'code');await S(R2).stamp(boss({'*':'owner'},R2),c);assert.deepEqual([(await moves(2,R1)).length,(await moves(2,R2)).length],[0,1]);
  await client(9,'Sin perfil',[]);assert.equal((await S().mine({id:CU(9)})).reason,'no-profile')});
await ok('los sellos no son puntos: el saldo del club y el de la tarjeta no se tocan entre sí',async()=>{
  const club=rewardsService({rpc,restaurantId:R1,now});assert.equal((await club.sync(CU(1))).balance,0);await rpc('rewards_put',{p_restaurant:R1,p_user:CU(1),p_move:{program:'club',kind:'earn',event:'sale:x',points:150,expiresAt:new Date(clock+DAY).toISOString()}});
  assert.equal((await club.sync(CU(1))).balance,150);assert.equal((await S().read(boss(),await code(1))).card.stamps,1);await rpc('rewards_redeem',{p_restaurant:R1,p_user:CU(1),p_program:'club',p_event:'q',p_points:100});assert.equal((await S().read(boss(),await code(1))).card.stamps,1)});
await ok('pedidos de la web: uno por día y solo desde que se abrió la tarjeta; los de antes no regalan premios',async()=>{
  const C={...cardFrom(config({...card,since:'2026-12-10'}))},o=(at,x={})=>({ref:at,paidMinor:2000,deliveryMinor:0,refundedMinor:0,at,...x});
  const r=fromOrders([o('2026-12-09T20:00:00Z'),o('2026-12-10T12:00:00Z'),o('2026-12-10T20:00:00Z'),o('2026-12-11T00:30:00Z'),o('2026-12-12T20:00:00Z',{refundedMinor:2000}),o('2026-12-13T20:00:00Z',{refundedMinor:500}),o('2026-12-14T20:00:00Z',{paidMinor:300,deliveryMinor:300}),o('basura')],[],C);
  assert.deepEqual(r.add.map(x=>x.day),['2026-12-10','2026-12-13']);assert.deepEqual(r.drop,[])});
await ok('devolución: se quita el sello del pedido devuelto entero, pero no el que puso el local ni los de antes de mover la fecha',async()=>{
  const C={...cardFrom(config(card))},e=(day,from)=>({kind:'earn',event:'dia:'+day,points:1,rules:'sellos@5:'+from,at:day+'T12:00:00Z'}),bad=d=>({paidMinor:1000,refundedMinor:1000,at:d+'T12:00:00Z'});
  const M=[e('2026-12-01','web'),e('2026-12-02','local:x'),e('2026-12-03','web')],O=['2026-12-01','2026-12-02','2026-12-03'].map(bad);
  assert.deepEqual(fromOrders(O,M,C).drop,['dia:2026-12-01','dia:2026-12-03']);assert.deepEqual(fromOrders([],M,{...C,since:'2027-01-01'}).drop,[]);
  assert.deepEqual(fromOrders([...O,{paidMinor:900,refundedMinor:0,at:'2026-12-01T20:00:00Z'}],[...M,{kind:'reverse',event:'dia:2026-12-03',points:-1}],C).drop,[])});
await ok('de verdad, con la función de pedidos: suma al recogerlo y resta una vez si se devuelve entero',async()=>{
  await client(3,'Cris');const paid=[{ref:'A',paidMinor:1500,deliveryMinor:0,refundedMinor:0,at:new Date(clock).toISOString()}],fake=async(f,a)=>f==='rewards_orders'?paid:rpc(f,a),s=sellosService({rpc:fake,restaurantId:R1,secret:SECRET,env:ON,now});
  assert.equal((await s.mine({id:CU(3)})).card.stamps,1);assert.equal((await s.mine({id:CU(3)})).card.stamps,1);assert.equal((await s.stamp(boss(),(await s.mine({id:CU(3)})).code)).added,false,'el pedido de hoy ya dio el sello de hoy');
  paid[0].refundedMinor=1500;assert.equal((await s.mine({id:CU(3)})).card.stamps,0);assert.equal((await s.mine({id:CU(3)})).card.stamps,0);assert.equal((await moves(3)).length,2)});
await ok('caducan a los 12 meses, uno a uno, y lo canjeado gasta primero lo más antiguo',async()=>{
  await client(4,'Dani');const put=(d,ms)=>rpc('rewards_put',{p_restaurant:R1,p_user:CU(4),p_move:{program:'sellos',kind:'earn',event:'dia:'+d,points:1,rules:'sellos@5:web',expiresAt:new Date(ms).toISOString()}});
  await put('2026-01-01',clock+DAY);await put('2026-01-02',clock+3*DAY);assert.equal((await S().mine({id:CU(4)})).card.stamps,2);
  const keep=clock;clock+=2*DAY;assert.equal((await S().mine({id:CU(4)})).card.stamps,1);assert.equal((await S().mine({id:CU(4)})).card.stamps,1);clock+=2*DAY;assert.equal((await S().mine({id:CU(4)})).card.stamps,0);assert.equal((await moves(4)).filter(m=>m.kind==='expire').length,2);clock=keep});
await ok('al borrar la cuenta se van también los puntos y los sellos de ese local (club_borrado.sql, candidata sin aplicar)',async()=>{
  const all=async()=>(await db.query(`select restaurant_id r,count(*)::int c from public.reward_moves where user_id=$1 group by 1 order by 1`,[CU(2)])).rows;
  await S(R1).stamp(boss(),await code(2));await db.exec(await readFile(new URL('../supabase/candidates/club_borrado.sql',import.meta.url),'utf8'));assert.equal((await all()).length,2);
  const r=await customersService({rpc,restaurantId:R1,now}).erase({id:CU(2)},{confirm:'BORRAR'});assert.equal(r.ok,true);assert.deepEqual((await all()).map(x=>x.r),[R2],'los del otro local siguen');
  for(const who of ['anon','authenticated'])assert.equal((await db.query(`select has_function_privilege('${who}','public.customers_forget_club()','execute') x`)).rows[0].x,false)});
console.log(`PASS C5 · tarjeta de sellos en el servidor · ${n}/${n}`);
