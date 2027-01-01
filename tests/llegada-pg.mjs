/* F23 · mesa al llegar: las reglas (puras), la base candidata (Postgres en memoria), el servidor y la puerta.  node tests/llegada-pg.mjs — datos ficticios */
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';import {clave,estados,sugiere,pedido,faltan} from '../commerce/llegada.mjs';import {llegadaService,llegadaEnabled,mesas} from '../server/llegada.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const PLANO={plan:{width:40,height:30,zones:[{id:'sala',name:'Sala',x:0,y:0,w:40,h:30}]},tables:[{id:'m1',name:'Mesa 1',seats:{min:1,max:2},x:2,y:2},{id:'m2',name:'Mesa 2',seats:{min:2,max:4},x:12,y:2},{id:'m3',name:'Mesa 3',seats:{min:2,max:4},x:22,y:2},{id:'m4',name:'Mesa 4',seats:{min:5,max:8},x:2,y:14,shape:'rect',w:12}]};
await ok('las reglas: la mesa más justa, la que ya tenía, y ninguna si no cabe',()=>{
  assert.equal(clave('  Mesa   4 '),'4');assert.equal(clave('4'),'4');assert.equal(clave('Terraza 4'),'terraza 4');assert.equal(faltan({day:'2027-01-15',time:'00:15'},{day:'2027-01-14',time:'23:45'}),30);
  const D={...mesas(PLANO),aqui:{day:'2027-01-14',time:'21:00'},llegan:[{id:'9',guest:'Luz',party:4,table:'mesa 2',day:'2027-01-14',time:'21:30'}],sentados:[{id:'1',table:'1',party:2}],espera:[],avisos:[{table:'Mesa 1',kind:'cuenta'}]};
  const E=estados(D,{kind:'nuevo',party:3});assert.deepEqual([...E].map(([k,v])=>[k,v.que,v.cabe]),[['mesa-1','ocupada',false],['mesa-2','pronto',true],['mesa-3','libre',true],['mesa-4','libre',true]].map(([k,...v])=>[k.replace('mesa-','m'),...v]));assert.equal(E.get('m1').avisa,'cuenta');
  assert.equal(sugiere(D,{kind:'nuevo',party:3}),'m3');assert.equal(sugiere(D,{kind:'nuevo',party:6}),'m4');assert.equal(sugiere(D,{kind:'nuevo',party:9}),null);assert.equal(sugiere(D,{kind:'reserva',id:'9',party:4,table:'mesa 2'}),'m2');
  for(const b of [null,{kind:'x',table:'1'},{kind:'nuevo',table:'1',party:0},{kind:'nuevo',table:'1',party:2.5},{kind:'reserva',table:'1',id:'1 or 1'},{kind:'reserva',id:'1',table:' '}])assert.equal(pedido(b),null);
});
await ok('sin plano valen las mesas con QR; con plano, las que falten van debajo, sin pisarse',()=>{
  const a=mesas(null,['Mesa 1','Mesa 2']);assert.deepEqual(a.tables.map(t=>[t.name,t.max]),[['Mesa 1',null],['Mesa 2',null]]);assert.ok(a.plan.height>=10);assert.deepEqual(mesas(null,[]).tables,[]);
  const b=mesas(PLANO,['mesa 2','Barra 1','Barra 2','barra 2']);assert.deepEqual(b.tables.map(t=>t.name),['Mesa 1','Mesa 2','Mesa 3','Mesa 4','Barra 1','Barra 2']);assert.ok(b.tables.slice(4).every(t=>t.y>=30&&t.y+t.h<=b.plan.height&&t.x+t.w<=b.plan.width));
});
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',U=i=>'aaaaaaaa-0000-4000-8000-00000000000'+i,O=U(1),E=U(2),K=U(3),A=U(4),X=U(6),{db,rpc}=await pgSandbox(),q=async(s,a)=>(await db.query(s,a)).rows,leer=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8');
for(const id of [O,E,K,A,X])await q('insert into auth.users(id,email) values ($1,$2)',[id,id.slice(-1)+'@example.invalid']);
await db.exec('alter table public.restaurant_projects disable trigger user');for(const [r,o] of [[R1,O],[R2,X]])await q(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3)`,[r,o,JSON.stringify({modules:{reservations:PLANO}})]);
for(const [u,p] of [[E,'manager'],[K,'kitchen'],[A,'attention']])await q(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'*',$3)`,[R1,u,p]);
/* jueves 14 de enero de 2027, 21:00 en Madrid */
let T='2027-01-14T20:00:00Z';const sv=(r=R1)=>llegadaService({rpc,restaurantId:r,now:()=>Date.parse(T),sites:[{id:'centro',timezone:'Europe/Madrid'}]}),S=sv(),D={id:O};
await ok('sin su base, «no está disponible»',async()=>{assert.equal((await S.lee(D)).status,503);assert.equal((await S.sienta(D,{kind:'nuevo',party:2,table:'1'})).status,503)});
for(const f of ['restaurant_qr_codes','restaurant_table_calls','restaurant_reservations','restaurant_waitlist','restaurant_table_arrival'])await db.exec(await leer(f+'.sql'));
const reserva=async(guest,time,o={})=>String((await q(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest,status,table_label) values ($1,'phone',$2,$3,$4,$5,$6,$7) returning id`,[o.r||R1,o.day||'2027-01-14',time,o.party||2,guest,o.status||'confirmed',o.table||'']))[0].id);
const ver=async id=>{const [x]=await q('select status,table_label from public.restaurant_reservations where id=$1',[id]);return [x.status,x.table_label]};
const V={ana:await reserva('Ana','21:00',{party:4,table:'Mesa 2'}),luis:await reserva('Luis','21:30',{party:3,status:'pending'}),eva:await reserva('Eva','22:00',{party:2,table:'1'}),tarde:await reserva('Tarde','00:30',{day:'2027-01-15'}),manana:await reserva('Mañana','14:00',{day:'2027-01-15'}),ajena:await reserva('Otra','21:00',{r:R2,table:'Mesa 3'})};
await q(`insert into public.restaurant_waitlist(project_id,client_key,guest,party) values ($1,'0123456789abcdef0','Iris',2)`,[R1]);const [{id:iris}]=await q('select id from public.restaurant_waitlist');
const ocupadas=async()=>{const s=await S.lee(D);return s.sentados.map(x=>x.guest+'@'+x.table)};
await ok('se ve quién falta esta noche, también pasada la medianoche. Ni lo de mañana ni lo de otro local',async()=>{const s=await S.lee(D);assert.equal(s.status,200,JSON.stringify(s));assert.deepEqual(s.llegan.map(x=>x.guest),['Ana','Luis','Eva','Tarde']);assert.deepEqual(s.sentados,[]);assert.deepEqual(s.espera.map(x=>x.guest),['Iris']);assert.deepEqual(s.aqui,{day:'2027-01-14',time:'21:00'});assert.equal(s.tables.length,4);assert.doesNotMatch(JSON.stringify(s),/Otra|"photo"/)});
await ok('llega una reserva: se sienta y la mesa se ve ocupada; una pendiente se confirma al llegar, con su historial',async()=>{
  const r=await S.sienta({id:A},{kind:'reserva',id:V.ana,table:'2'});assert.equal(r.status,200,JSON.stringify(r));assert.deepEqual(await ver(V.ana),['seated','Mesa 2']);assert.equal(r.sentados[0].guest,'Ana');
  assert.equal((await S.sienta(D,{kind:'reserva',id:V.luis,table:'Mesa 3'})).status,200);assert.deepEqual((await q('select status from public.restaurant_reservation_events where reservation_id=$1 order by id',[V.luis])).map(x=>x.status),['pending','confirmed','seated']);
});
await ok('una mesa con gente no se da dos veces, ni dos veces a la misma persona',async()=>{
  for(const t of ['Mesa 2','mesa  2','2']){const r=await S.sienta(D,{kind:'nuevo',party:2,table:t,force:true});assert.equal(r.status,409);assert.equal(r.reason,'busy')}
  const r=await S.sienta(D,{kind:'reserva',id:V.ana,table:'Mesa 4'});assert.equal(r.reason,'gone');assert.deepEqual(await ver(V.ana),['seated','Mesa 2']);assert.equal((await S.sienta(D,{kind:'nuevo',party:2,table:'Mesa 99'})).reason,'table');
});
await ok('si otra reserva espera esa mesa pronto, se avisa; si se insiste, esa se queda sin mesa puesta y sigue en el libro',async()=>{
  const r=await S.sienta(D,{kind:'nuevo',party:2,table:'Mesa 1',guest:'Paso'});assert.deepEqual([r.status,r.reason,r.guest,r.time],[409,'soon','Eva','22:00']);assert.deepEqual(await ver(V.eva),['confirmed','1']);
  assert.equal((await S.sienta(D,{kind:'nuevo',party:2,table:'Mesa 1',guest:'Paso',force:true})).status,200);assert.deepEqual(await ver(V.eva),['confirmed','']);assert.deepEqual(await ocupadas(),['Ana@Mesa 2','Paso@Mesa 1','Luis@Mesa 3']);
});
await ok('cambiar de mesa deja libre la de antes; liberar termina la visita, y solo una vez',async()=>{
  assert.equal((await S.sienta(D,{kind:'mover',id:V.ana,table:'Mesa 3'})).reason,'busy');assert.equal((await S.sienta(D,{kind:'mover',id:V.ana,table:'Mesa 4'})).status,200);assert.deepEqual(await ver(V.ana),['seated','Mesa 4']);
  assert.equal((await S.libera(D,V.luis)).status,200);assert.deepEqual(await ver(V.luis),['completed','Mesa 3']);assert.equal((await S.libera(D,V.luis)).reason,'gone');assert.equal((await S.libera(D,V.ajena)).reason,'gone');assert.equal((await S.libera(D,'1;')).status,422);
});
await ok('de la lista de espera a la mesa: sale de la lista y queda en el libro. Una mesa ofrecida a otro no se da',async()=>{
  await q(`insert into public.restaurant_waitlist(project_id,client_key,guest,party) values ($1,'0123456789abcdef1','Noa',2)`,[R1]);await q(`update public.restaurant_waitlist set status='offered',offered_table='Mesa 3' where guest='Noa'`);
  assert.equal((await S.sienta(D,{kind:'espera',id:String(iris),table:'Mesa 3',force:true})).reason,'held');const r=await S.sienta(D,{kind:'espera',id:String(iris),table:'Mesa 2'});assert.equal(r.status,200,JSON.stringify(r));
  assert.equal((await q('select status from public.restaurant_waitlist where id=$1',[iris]))[0].status,'seated');assert.ok(r.sentados.some(x=>x.guest==='Iris'&&x.channel==='walkin'&&x.party===2));assert.deepEqual(r.espera.map(x=>x.guest),['Noa']);assert.equal((await S.sienta(D,{kind:'espera',id:String(iris),table:'Mesa 3'})).reason,'gone');
});
await ok('la misma hora reservada en la misma mesa no rompe nada: avisa y, si se insiste, se sienta',async()=>{
  T='2027-01-14T10:00:00Z';for(const x of (await S.lee(D)).sentados)await S.libera(D,x.id);const a=await reserva('Pronto','20:00',{table:'Mesa 2'}),b=await reserva('Igual','20:00');
  const r=await S.sienta(D,{kind:'reserva',id:b,table:'Mesa 2'});assert.equal(r.reason,'soon',JSON.stringify(r));assert.equal((await S.sienta(D,{kind:'reserva',id:b,table:'Mesa 2',force:true})).status,200);assert.deepEqual(await ver(a),['confirmed','']);T='2027-01-14T20:00:00Z';
});
await ok('dueño, encargado y atención; cocina no, y otro local tampoco',async()=>{
  for(const u of [O,E,A])assert.equal((await S.lee({id:u})).status,200);for(const u of [K,X]){assert.equal((await S.lee({id:u})).status,403);assert.equal((await S.sienta({id:u},{kind:'nuevo',party:2,table:'1'})).status,403);assert.equal((await S.libera({id:u},V.ana)).status,403)}assert.equal((await S.lee(null)).status,401);
  assert.equal((await S.sienta(D,{kind:'reserva',id:V.ajena,table:'Mesa 1'})).reason,'gone');assert.deepEqual(await ver(V.ajena),['confirmed','Mesa 3']);
});
await ok('el navegador no llega a las funciones',async()=>{for(const r of ['anon','authenticated']){await db.exec('set role '+r);await assert.rejects(q(`select public.floor_now($1,'UTC',now())`,[R1]));await assert.rejects(q(`select public.floor_seat($1,'UTC','nuevo',null,'1',2,'',true,now())`,[R1]));await assert.rejects(q('select public.floor_free($1,1)',[R1]));await db.exec('reset role')}});
await ok('dormido: sin su llave no hay ruta, y en Producción solo el local de la lista',()=>{assert.equal(llegadaEnabled({},R1),false);assert.equal(llegadaEnabled({MESA_AL_LLEGAR_TEST:'1'},R1),true);assert.equal(llegadaEnabled({MESA_AL_LLEGAR_TEST:'1',VERCEL_ENV:'production'},R1),false);assert.equal(llegadaEnabled({VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R1+':mesa-al-llegar'},R1),true)});
console.log(`llegada: ${n} en verde`);process.exit(0);
