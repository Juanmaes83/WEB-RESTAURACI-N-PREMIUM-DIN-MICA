/* Momentos · Pizarra en vivo: candidata restaurant_board.sql sobre las migraciones reales (PGlite), servicio y rutas
   POST /api/quotes (action 'pizarra') y /api/kitchen ('pizarra-leer' | 'pizarra-guardar'). Datos ficticios.
     node tests/momentos-pizarra-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {pizarraService,today} from '../server/pizarra.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const U=k=>`${k.repeat(8)}-${k.repeat(4)}-4${k.repeat(3)}-8${k.repeat(3)}-${k.repeat(12)}`;
const OWNER=U('a'),OTHER=U('b'),EDITOR=U('c'),KITCHEN=U('d'),R1=U('1'),R2=U('2'),R3=U('3');
const {db,rpc}=await pgSandbox();
await db.exec(await readFile(new URL('../supabase/candidates/restaurant_board.sql',import.meta.url),'utf8'));
for(const u of [OWNER,OTHER,EDITOR,KITCHEN])await db.query(`insert into auth.users(id,email) values ($1,$2)`,[u,u.slice(0,4)+'@example.invalid']);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
for(const [u,role] of [[EDITOR,'editor'],[KITCHEN,'kitchen']])await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'centro',$3)`,[R1,u,role]);
const admin=()=>db.exec(`reset role`),service=()=>db.exec(`reset role; set role service_role`);
const row=async id=>{await admin();const r=(await db.query(`select * from public.restaurant_board where project_id=$1`,[id])).rows[0];await service();return r};
const MENU={title:'Menú del día',primeros:[{name:'Lentejas'},{name:'Ensalada'}],segundos:[{name:'Merluza'}],postres:[{name:'Flan'}],price:'14 €',note:'Pan incluido'};
let clock=new Date('2026-12-27T11:00:00Z');const S=id=>pizarraService({rpc,restaurantId:id,now:()=>clock}),user=id=>({id});

await ok('permisos · con la llave del navegador no se lee, no se escribe y no se llama a las funciones',async()=>{
  for(const role of ['anon','authenticated']){
    await db.exec(`reset role; set role ${role}`);
    await assert.rejects(db.query(`select * from public.restaurant_board`),/permission denied/);
    await assert.rejects(db.query(`insert into public.restaurant_board(project_id,day,menu) values ('${R1}',current_date,'{}')`),/permission denied/);
    await assert.rejects(rpc('restaurant_board_read',{p_project:R1}),/permission denied/);
    await assert.rejects(rpc('restaurant_board_save',{p_project:R1,p_actor:OWNER,p_day:'2026-12-27',p_tz:'Europe/Madrid',p_menu:MENU,p_expected:0}),/permission denied/);
  }
  await service();
});
await ok('guardar · primera vez revisión 1; el mismo guardado repetido no crea otra',async()=>{
  const a=await S(R1).save(user(OWNER),{menu:MENU,expected:0,tz:'Europe/Madrid'});
  assert.deepEqual([a.status,a.repeated,a.board.revision,a.board.day],[200,false,1,'2026-12-27']);
  const b=await S(R1).save(user(OWNER),{menu:MENU,expected:0});assert.deepEqual([b.status,b.repeated,b.board.revision],[200,true,1]);
  assert.equal((await row(R1)).revision,1);
});
await ok('dos personas a la vez · la segunda recibe 409 con lo que hay escrito y no pisa nada',async()=>{
  const off={...MENU,segundos:[{name:'Merluza',off:true}]};
  assert.equal((await S(R1).save(user(EDITOR),{menu:off,expected:1})).board.revision,2);
  const late=await S(R1).save(user(OWNER),{menu:{...MENU,price:'15 €'},expected:1});
  assert.deepEqual([late.status,late.reason,late.board.revision,late.board.menu.segundos[0].off],[409,'conflict',2,true]);
  assert.equal((await row(R1)).menu.price,'14 €');
  assert.equal((await S(R1).save(user(OWNER),{menu:{...MENU,price:'15 €'},expected:2})).board.revision,3);
});
await ok('roles · dueño y editor sí; cocina, otro dueño y un desconocido no',async()=>{
  for(const u of [KITCHEN,OTHER,U('e')]){assert.equal((await S(R1).save(user(u),{menu:MENU,expected:3})).status,403);assert.equal((await S(R1).read(user(u))).status,403)}
  assert.equal((await row(R1)).revision,3);assert.equal((await S(R1).read(user(EDITOR))).status,200);
});
await ok('público · enseña el menú de hoy; al día siguiente ya no; sin web publicada, nada',async()=>{
  const t=await S(R1).today();assert.deepEqual([t.status,t.menu.price,t.revision],[200,'15 €',3]);assert.ok(!JSON.stringify(t).includes(OWNER));
  clock=new Date('2026-12-27T22:59:00Z');assert.ok((await S(R1).today()).menu);
  clock=new Date('2026-12-27T23:01:00Z');const next=await S(R1).today();assert.deepEqual([next.status,next.menu,next.revision],[200,null,0]);   /* medianoche en Madrid */
  const r=await S(R1).read(user(OWNER));assert.deepEqual([r.live,r.board.revision],[false,3]);
  clock=new Date('2026-12-27T11:00:00Z');
  assert.equal((await S(R3).save(user(OWNER),{menu:MENU,expected:0})).status,200);assert.equal((await S(R3).today()).status,404);
  assert.equal((await S(R3).read(user(OWNER))).published,false);
});
await ok('el día es el de la hora del local, no el del servidor',()=>{const t=new Date('2026-12-27T23:30:00Z');assert.deepEqual([today('Europe/Madrid',t),today('Atlantic/Canary',t)],['2026-12-28','2026-12-27'])});
await ok('entradas raras · se sanean o se rechazan',async()=>{
  const s=S(R2),u=user(OTHER);
  assert.equal((await s.save(u,{menu:{primeros:['  ']},expected:0})).reason,'empty');
  assert.equal((await s.save(u,{menu:'x',expected:0})).status,422);assert.equal((await s.save(u,{menu:MENU,expected:-1})).status,422);assert.equal((await s.save(u,{menu:MENU,expected:'a'})).status,422);
  const r=await s.save(u,{menu:{primeros:['A'.repeat(500),'B','C','D','E','F'],x:'<script>'},expected:0,tz:'No/Existe'});
  assert.equal(r.status,200);const w=await row(R2);assert.ok(w.menu.primeros.length<=4&&w.menu.primeros[0].name.length<=42&&!('x' in w.menu));assert.equal(w.tz,'Europe/Madrid');
  assert.equal((await pizarraService({rpc,restaurantId:'x'}).today()).status,422);
});
await ok('rutas · dormida sin el interruptor y siempre en Producción; sin sesión 401; encendida guarda y se lee',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver?.(async a=>a==='Bearer dueno'?{id:OWNER}:null);
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(route,body,{auth='',env={}}={})=>{const envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',HEROES_WOW_TEST:'1',...env},keep={...process.env};
    for(const [k,v] of Object.entries(envs))if(v==null)delete process.env[k];else process.env[k]=v;const r=res();
    try{await H[route](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:auth?{authorization:auth}:{}}),r)}
    finally{for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k]}
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  const auth='Bearer dueno',PROD={VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:R1};
  const before=(await row(R1)).revision;
  for(const env of [{HEROES_WOW_TEST:null},PROD]){
    assert.equal((await call('quotes',{restaurantId:R1,action:'pizarra'},{env})).status,404);
    for(const action of ['pizarra-leer','pizarra-guardar'])assert.equal((await call('kitchen',{restaurantId:R1,action,menu:MENU,expected:before},{auth,env})).status,404);
  }
  assert.equal((await row(R1)).revision,before);
  assert.equal((await call('kitchen',{restaurantId:R1,action:'pizarra-guardar',menu:MENU,expected:before})).status,401);
  const g=await call('kitchen',{restaurantId:R1,action:'pizarra-guardar',menu:{...MENU,note:'Con café'},expected:before},{auth});assert.deepEqual([g.status,g.board.revision],[200,before+1]);
  const p=await call('quotes',{restaurantId:R1,action:'pizarra'});assert.deepEqual([p.status,p.menu.note,p.cache],[200,'Con café','no-store']);
});
await ok('borrar el local borra su pizarra y la de nadie más',async()=>{await admin();await db.query(`delete from public.restaurant_projects where id=$1`,[R3]);assert.equal((await db.query(`select count(*)::int c from public.restaurant_board`)).rows[0].c,2)});
console.log(`\n${n} comprobaciones, todas bien`);
