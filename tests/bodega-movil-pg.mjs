/* Tu bodega desde el móvil · lo que Open Food Facts ya contestó no se pregunta dos veces (Postgres). Datos FICTICIOS, sin red.  node tests/bodega-movil-pg.mjs
   Lo que se cuenta siempre son las salidas a la red, no lo que diga la tabla. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {check} from './support/ean13.mjs';
import {offProduct,savedLookup,movilService} from '../server/movil.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const {db,rpc}=await pgSandbox(),code=i=>check('8419999'+String(i).padStart(5,'0')),WINE={product_name:'Viña Clara Crianza 2018',brands:'Bodegas Ficticias',categories_tags:['en:red-wines','en:rioja'],secret:'no pedido'};
/* catálogo falso: apunta cada salida */
const net={calls:[],mode:'ok',has:{}},fetchImpl=async(u,o)=>{const c=u.match(/product\/(\d+)/)[1];net.calls.push({c,ua:o.headers['User-Agent']});if(net.mode==='down')throw new Error('sin red');if(net.mode==='busy')return {ok:false,status:429};
  const p=net.has[c];return {ok:true,status:200,json:async()=>p?{status:1,product:p}:{status:0}}};
const look=(o={})=>savedLookup({rpc,ask:offProduct({fetchImpl}),...o}),out=c=>net.calls.filter(x=>x.c===c).length;
const age=(c,d)=>db.query(`update public.product_lookups set checked_at=now()-$2::interval where code=$1`,[c,d]),quiet=()=>db.exec('truncate public.product_lookup_calls');

await ok('sin la tabla · se pregunta fuera como siempre',async()=>{const c=code(1);net.has[c]=WINE;assert.equal((await look()(c)).name,'Viña Clara Crianza 2018');assert.equal((await look()(c)).winery,'Bodegas Ficticias');assert.equal(out(c),2)});
await db.exec(await readFile(new URL('../supabase/candidates/product_lookups.sql',import.meta.url),'utf8'));
await ok('segunda lectura · no sale a la red, y la ficha es idéntica',async()=>{const c=code(2);net.has[c]=WINE;const a=await look()(c),b=await look()(c);assert.deepEqual(a,b);assert.equal(a.type,'tinto');assert.equal(out(c),1)});
await ok('dos locales · el segundo aprovecha lo que preguntó el primero',async()=>{
  const c=code(3);net.has[c]=WINE;const t=Math.floor(Date.now()/1000),auth='Bearer x.'+Buffer.from(JSON.stringify({amr:[{timestamp:t}]})).toString('base64url')+'.x';
  for(const R of ['11111111-2222-4333-8444-555555555555','22222222-3333-4444-8555-666666666666']){
    const s=movilService({rpc:(f,a)=>f==='staff_actor'?Promise.resolve({role:'owner'}):rpc(f,a),restaurantId:R,cellar:true,lookup:look()}),r=await s.handle({id:'u'},auth,{action:'movil-botella',code:c});
    assert.equal(r.status,200,JSON.stringify(r));assert.equal(r.found.name,'Viña Clara Crianza 2018')}
  assert.equal(out(c),1)});
await ok('se guarda el producto, solo con los campos pedidos, y nada de quién preguntó',async()=>{const r=(await db.query('select * from public.product_lookups where code=$1',[code(3)])).rows[0];assert.deepEqual(Object.keys(r).sort(),['checked_at','code','product']);assert.equal(r.product.secret,undefined);assert.equal(r.product.brands,'Bodegas Ficticias');
  assert.deepEqual((await db.query(`select column_name from information_schema.columns where table_name='product_lookup_calls' order by 1`)).rows.map(x=>x.column_name),['at','id'])});
await ok('«no está» · se recuerda tres días; después se vuelve a mirar',async()=>{const c=code(4);assert.equal(await look()(c),null);assert.equal(await look()(c),null);assert.equal(out(c),1);await age(c,'3 days 1 minute');net.has[c]=WINE;assert.equal((await look()(c)).name,'Viña Clara Crianza 2018');assert.equal(out(c),2)});
await ok('lo encontrado · vale 180 días; si después no contestan, sirve lo antiguo',async()=>{const c=code(2);await age(c,'179 days');await look()(c);assert.equal(out(c),1);await age(c,'181 days');net.mode='down';assert.equal((await look()(c)).name,'Viña Clara Crianza 2018');assert.equal(out(c),2);net.mode='ok';await look()(c);await look()(c);assert.equal(out(c),3)});
await ok('«no contesta» · no se guarda como «no está»',async()=>{const c=code(5);net.has[c]=WINE;for(const m of ['down','busy']){net.mode=m;await assert.rejects(look()(c))}net.mode='ok';assert.equal((await look()(c)).name,'Viña Clara Crianza 2018')});
await ok('límite · doce salidas por minuto entre todos; la trece no sale, y lo guardado sigue contestando',async()=>{
  await quiet();const from=net.calls.length,r=await Promise.allSettled(Array.from({length:20},(_,i)=>look()(code(100+i))));
  assert.equal(net.calls.length-from,12);assert.equal(r.filter(x=>x.status==='rejected').length,8);const before=net.calls.length;assert.equal((await look()(code(2))).type,'tinto');assert.equal(net.calls.length,before);
  await db.exec(`update public.product_lookup_calls set at=at-interval '61 seconds'`);const c=code(300);await look()(c);assert.equal(out(c),1);assert.equal(Number((await db.query('select count(*) n from public.product_lookup_calls')).rows[0].n),1,'lo viejo se borra')});
await ok('contacto · va en la consulta si es un correo; si no, solo el nombre',async()=>{await quiet();for(const [contact,ua] of [['hola@example.invalid','FoodStudio/1.0 (hola@example.invalid)'],['',null],['a@b.es\r\nX: 1',null]]){await offProduct({fetchImpl,contact})(code(400));assert.equal(net.calls.at(-1).ua,ua||'FoodStudio/1.0')}});
await ok('una respuesta enorme no se guarda, pero la persona recibe su ficha',async()=>{await quiet();const c=code(6);net.has[c]={...WINE,generic_name:'x'.repeat(30000)};assert.equal((await look()(c)).name,'Viña Clara Crianza 2018');assert.equal((await db.query('select 1 from public.product_lookups where code=$1',[c])).rows.length,0)});
await ok('permisos · desde el navegador no se lee ni se escribe',async()=>{
  for(const role of ['anon','authenticated'])for(const q of ['select * from public.product_lookups','select * from public.product_lookup_calls',`select public.product_lookup_open('${code(2)}')`,`select public.product_lookup_save('${code(2)}','{}')`]){
    await db.exec(`set role ${role}`);await assert.rejects(db.query(q),/permission denied/,role+' · '+q);await db.exec('reset role')}
  for(const bad of ['','abc','1; drop','123'])await assert.rejects(rpc('product_lookup_open',{p_code:bad}))});
console.log(`PASS catálogo guardado (Postgres) · ${n}/${n}`);process.exit(0);
