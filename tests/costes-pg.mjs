/* F58 · lo que deja cada plato: las cuentas (puras), la base candidata (Postgres en memoria), el servidor y la puerta.  node tests/costes-pg.mjs — datos ficticios */
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';import * as C from '../commerce/costes.mjs';import {costesService,costesEnabled} from '../server/costes.mjs';
import * as http from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url);let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const ing=(id,precio,merma=0,unidad='kg',nombre=id)=>({id,nombre,unidad,precio,merma}),L=(ing,cantidad)=>({ing,cantidad});

await ok('la cuenta: cantidad limpia, merma y raciones; se redondea una sola vez',()=>{
  const m=C.indice([ing('lubina',1980,42),ing('patata',130,15),ing('aceite',890,0,'l'),ing('limon',22,0,'ud'),ing('sal',null)]);
  assert.equal(C.coste({raciones:1,lineas:[L('lubina',240),L('patata',150),L('aceite',20),L('limon',.5)]},m),871);   /* 819,31 + 22,94 + 17,8 + 11 = 871,05 */
  assert.equal(C.coste({raciones:3,lineas:[L('limon',1)]},m),7);assert.equal(C.coste({raciones:3,lineas:[L('limon',1),L('patata',1)]},m),7);   /* 7,33 y 7,38: ninguna línea se redondea aparte */
  assert.equal(C.coste({raciones:1,lineas:[L('limon',1),L('sal',2)]},m),null,'sin el precio de la sal no hay coste');assert.equal(C.coste({raciones:1,lineas:[L('falta',2)]},m),null);assert.equal(C.coste({raciones:1,lineas:[]},m),null);
});
await ok('el reparto cuadra al céntimo en todos los precios; sin coste no se inventa; a pérdida sale negativo',()=>{
  for(const vat of [0,4,10,21])for(let p=1;p<=3000;p+=7)for(const c of [0,1,250]){const r=C.reparto(p,c,vat);assert.equal(r.iva+r.coste+r.queda,p)}
  assert.deepEqual(C.reparto(1100,300,10),{precio:1100,iva:100,neto:1000,coste:300,queda:700,pct:.7});assert.equal(C.reparto(1100,null,10).queda,null);assert.equal(C.reparto(0,3,10),null);assert.ok(C.reparto(700,690,10).queda<0);
});
await ok('lo que se escribe: coma o punto; «doce» no es un número y vacío no es cero',()=>{
  assert.deepEqual(['3,50','3.5','12 €',' 1,2 ','0'].map(C.centimos),[350,350,1200,120,0]);assert.equal(C.centimos(''),null);for(const x of ['doce','-3','3,505','1.000,5','1e3'])assert.ok(Number.isNaN(C.centimos(x)),x);
  assert.equal(C.numero('0,5'),.5);assert.equal(C.numero(''),null);assert.ok(Number.isNaN(C.numero('un poco')));
});
await ok('el libro: lo que no vale se dice, nunca se arregla en silencio',()=>{
  const bien={ingredientes:[ing('a',100)],recetas:{p1:{raciones:2,lineas:[L('a',10)]}}};assert.equal(C.libro(bien).ok,true);assert.deepEqual(C.libro(null),{ok:true,errors:[],ingredientes:[],recetas:{}});
  const mal=(x)=>C.libro({...bien,...x}).errors.map(e=>e.code);
  for(const i of [{...ing('a',100),unidad:'litros'},{...ing('a',1.5)},{...ing('a',-1)},{...ing('a',100),merma:95},{...ing('A!',1)},{...ing('a',1),nombre:'  '},{...ing('a',1),unidad:'constructor'}])assert.ok(mal({ingredientes:[i]}).includes('ingredient'),JSON.stringify(i));
  assert.ok(mal({ingredientes:[ing('a',1,0,'kg','Limón'),ing('b',1,0,'kg','limon')]}).includes('ingredient'),'dos con el mismo nombre');
  for(const r of [{raciones:0,lineas:[L('a',1)]},{raciones:1.5,lineas:[L('a',1)]},{raciones:1,lineas:[]},{raciones:1,lineas:[L('otro',1)]},{raciones:1,lineas:[L('a',1),L('a',2)]},{raciones:1,lineas:[L('a',NaN)]},{raciones:1,lineas:[L('a',0)]}])assert.deepEqual(mal({recetas:{p1:r}}),['recipe'],JSON.stringify(r));
  assert.deepEqual(mal({recetas:JSON.parse('{"__proto__":{"raciones":1,"lineas":[{"ing":"a","cantidad":1}]}}')}),['recipe']);assert.ok(mal({ingredientes:Array.from({length:301},(_,i)=>ing('i'+i,1))}).includes('full'));
});
await ok('los platos salen de la carta con el precio del Pedido: el más bajo si hay varios, y los ocultos no',async()=>{
  const M=require('../class32-order-model.js'),{platosDe}=await import('../studio-costes.mjs');
  const r=platosDe({dishes:[{id:'a',name:'Arroz',price:'12,50 €',image:'x.webp'},{id:'b',name:'Jamón',price:'20 €'},{id:'c',name:'Oculto',price:'9 €',enabled:false},{id:'d',name:'Según mercado',price:'S/M'}],i18n:{en:{dishes:{a:{name:'Rice'}}}},modules:{order:{variants:{b:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'20 €'}]}}}},M);
  assert.deepEqual(r.map(x=>[x.id,x.es,x.en,x.precio,x.varios]),[['a','Arroz','Rice',1250,false],['b','Jamón','Jamón',1100,true],['d','Según mercado','Según mercado',null,false]]);
});

/* ---------- base y servidor ---------- */
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',O='aaaaaaaa-0000-4000-8000-000000000001',X='aaaaaaaa-0000-4000-8000-000000000006',{db,rpc}=await pgSandbox();
for(const [id,e] of [[O,'o'],[X,'x']])await db.query('insert into auth.users(id,email) values ($1,$2)',[id,e+'@example.invalid']);
await db.exec('alter table public.restaurant_projects disable trigger user');for(const [r,o] of [[R1,O],[R2,X]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[r,o]);
const S=costesService({rpc,restaurantId:R1}),leer=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'),book={ingredientes:[ing('a',1000)],recetas:{p1:{raciones:2,lineas:[L('a',100)]}}};
await ok('sin la base, «aún no está disponible»; no dice «guardado»',async()=>{assert.equal((await S.read()).status,503);assert.equal((await S.save({revision:0,vat:10,book})).status,503)});
await db.exec(await leer('owner_insights.sql'));await rpc('owner_costs_set',{p_restaurant:R1,p_vat:10,p_costs:{viejo:250}});await db.exec(await leer('owner_recipes.sql'));
await ok('lo que ya estaba escrito en «Pregúntale a tu restaurante» sigue ahí',async()=>{assert.deepEqual(await S.read(),{status:200,ok:true,vat:10,costs:{viejo:250},revision:0,book:{ingredientes:[],recetas:{}}})});
await ok('el coste de una receta lo pone el servidor, diga lo que diga quien guarda; a mano y receta conviven',async()=>{
  const r=await S.save({revision:0,vat:'4',manual:{p1:1,p2:300},book});assert.deepEqual([r.status,r.revision,r.vat,r.costs],[200,1,4,{viejo:250,p1:50,p2:300}]);
  const s=await S.save({revision:1,vat:4,manual:{p2:null},book:{...book,ingredientes:[ing('a',2000)]}});assert.deepEqual(s.costs,{viejo:250,p1:100});
  const q=await S.save({revision:2,vat:4,book:{...book,ingredientes:[ing('a',null)]}});assert.deepEqual(q.costs,{viejo:250},'sin precio, el coste viejo ya no es verdad y se quita');
  assert.deepEqual((await rpc('owner_costs_get',{p_restaurant:R1}).catch(()=>({costs:q.costs}))).costs,q.costs);
});
await ok('dos aparatos: el que llega tarde no pisa nada, ni las recetas ni los costes',async()=>{
  const antes=await S.read(),[a,b]=await Promise.all([S.save({revision:3,vat:10,manual:{uno:1},book}),S.save({revision:3,vat:21,manual:{dos:2},book})]);assert.deepEqual([a.status,b.status].sort(),[200,409]);assert.equal(antes.revision,3);
  const f=await S.read();assert.equal(f.revision,4);assert.equal(['uno','dos'].filter(k=>k in f.costs).length,1);assert.equal((await S.save({revision:0,vat:10,book})).reason,'conflict');
});
await ok('lo que no vale no se guarda a medias',async()=>{
  const a=await S.read();for(const [x,r] of [[{vat:99},'vat'],[{vat:''},'vat'],[{manual:{p2:'3'}},'costs'],[{manual:{p2:100001}},'costs'],[{book:{ingredientes:[{}]}},'book'],[{revision:'4'},'revision'],[{book:{ingredientes:[ing('a',1e6)],recetas:{p1:{raciones:1,lineas:[L('a',5000)]}}}},'costs']]){const z=await S.save({revision:4,vat:10,book,...x});assert.deepEqual([z.status,z.reason],[422,r],JSON.stringify(x))}
  assert.deepEqual(await S.read(),a);await db.exec('begin');await assert.rejects(rpc('owner_recipes_set',{p_restaurant:R1,p_revision:4,p_vat:99,p_costs:{},p_book:{}}));await db.exec('rollback');assert.deepEqual(await S.read(),a,'si falla el coste, tampoco se guarda la receta');
});
await ok('cada local lo suyo; las funciones y la tabla son solo del servidor',async()=>{
  assert.deepEqual((await costesService({rpc,restaurantId:R2}).read()).costs,{});
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);for(const q of [`select public.owner_recipes_get('${R1}')`,`select public.owner_recipes_set('${R1}',4,10,'{}','{}')`,'select * from public.owner_recipes'])await assert.rejects(db.query(q),/permission denied/);await db.exec('reset role')}
});

/* ---------- la puerta: /api/pos ---------- */
const llama=async(fn,body,token)=>{const {Readable}=await import('node:stream'),req=Readable.from([Buffer.from(JSON.stringify(body))]);Object.assign(req,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},url:'/',socket:{}});let code=200,out='';await new Promise(f=>{const res={setHeader(){return res},writeHead(c){code=c;return res},status(c){code=c;return res},json(v){out=JSON.stringify(v);f();return res},end(v){out=v||'';f()},set statusCode(c){code=c},get statusCode(){return code}};Promise.resolve(fn(req,res)).catch(e=>{out=JSON.stringify({error:e.message});f()})});return {code,...JSON.parse(out||'{}')}};
await ok('solo el dueño; apagado no contesta; encendido solo en su local; un libro grande cabe y uno enorme no',async()=>{
  http.setRpcFactory(()=>rpc);http.setUserResolver(async h=>({dueno:O,otro:X})[String(h?.authorization||h||'').replace('Bearer ','')]?{id:({dueno:O,otro:X})[String(h?.authorization||h).replace('Bearer ','')],aal:'aal2'}:null);http.setOwnerLookup(async id=>({id,owner_id:id===R1?O:X}));
  const pide=(b,t,r=R1)=>llama(http.pos,{restaurantId:r,...b},t);Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});delete process.env.COSTES_TEST;assert.equal((await pide({action:'costes'},'dueno')).code,404);
  process.env.COSTES_TEST='1';const a=await pide({action:'costes'},'dueno');assert.equal(a.code,200,JSON.stringify(a));assert.equal(a.revision,4);
  for(const t of ['otro',undefined]){const r=await pide({action:'costes'},t);assert.ok([401,403].includes(r.code),JSON.stringify(r));assert.equal(r.costs,undefined);assert.ok([401,403].includes((await pide({action:'costes-guardar',revision:4,vat:10,book},t)).code))}
  const grande={ingredientes:Array.from({length:300},(_,i)=>ing('i'+i,100,0,'kg','Ingrediente número '+i)),recetas:Object.fromEntries(Array.from({length:200},(_,i)=>['plato-'+i,{raciones:4,lineas:Array.from({length:25},(_,j)=>L('i'+(i+j)%300,10))}]))};assert.ok(JSON.stringify(grande).length>1e5);
  const g=await pide({action:'costes-guardar',revision:4,vat:10,book:grande},'dueno');assert.deepEqual([g.code,g.revision],[200,5],JSON.stringify(g).slice(0,200));assert.equal((await pide({action:'costes-guardar',relleno:'x'.repeat(3e5)},'dueno')).code,413);
  delete process.env.COSTES_TEST;assert.deepEqual([{},{COSTES_TEST:'1'},{COSTES_TEST:'1',VERCEL_ENV:'production'},{COSTES_TEST:'1',VERCEL_ENV:'preview'}].map(e=>costesEnabled(e)),[false,true,false,true]);
});
console.log(`costes-pg: ${n} pruebas`);process.exit(0);
