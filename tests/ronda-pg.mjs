/* C47 · Rondas de mesa: cuentas, base y rutas de verdad (PGlite, sin red).
   node --import ./tests/support/local-resources.mjs tests/ronda-pg.mjs */
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {abreBase,R,R2,MESA,AJENA,QUITADA} from './support/mesa-base.mjs';
import {rondasEnabled} from '../server/ronda.mjs';import {cuenta,lineas,pedido,sillas,topeBarra} from '../commerce/ronda.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS C47 ·',t)};
const B=await abreBase();await B.db.exec(await readFile(new URL('../supabase/candidates/restaurant_table_rounds.sql',import.meta.url),'utf8'));
const ANA='aaaaaaaa-1111-4111-8111-111111111111',LEO='bbbbbbbb-2222-4222-8222-222222222222',EVA='cccccccc-3333-4333-8333-333333333333',IVO='dddddddd-4444-4444-8444-444444444444';
const r=(a,llave,b={})=>B.q('ronda-'+a,{code:MESA,llave,...b}),L=(id,qty=1,x={})=>({id,qty,...x}),pon=(k,id,nombre,...l)=>r('pon',k,{id,nombre,lineas:l}),sql=(q,p)=>B.db.query(q,p).then(x=>x.rows);
const abre=async(k,nombre)=>{const x=await r('abre',k,{nombre});assert.equal(x.status,200,JSON.stringify(x));return x.mia.id},limpia=()=>B.db.exec('delete from public.restaurant_table_rounds');
const paga=async(k,id)=>{const p=await r('paga',k,{id});if(p.status!==201)return p;const c=await B.q('confirm',{quoteId:p.quote.id,accept:p.quote.digest});assert.equal(c.ok,true,JSON.stringify(c));
  const o=await B.llama('orders',{restaurantId:R,quoteId:p.quote.id,lines:p.quote.lines,contact:p.quote.contact},{headers:{'idempotency-key':p.quote.id}});assert.ok(o.ok,JSON.stringify(o));return {...p,cobra:()=>B.cobra()}};

await ok('dormida: sin su llave, o sin «pedir desde la mesa», no hay ruta ni se anuncia',async()=>{
  assert.equal((await r('ver',ANA)).status,404);assert.equal('rondas' in await B.q('mesa-carta',{code:MESA}),false);process.env.RONDAS_MESA_TEST='1';delete process.env.PEDIR_MESA_TEST;assert.equal((await r('ver',ANA)).status,404);process.env.PEDIR_MESA_TEST='1';
  assert.equal((await B.q('mesa-carta',{code:MESA})).rondas,true);assert.equal((await B.q('pedir-mesa-status')).rondas,true);assert.equal(rondasEnabled({VERCEL_ENV:'production',RONDAS_MESA_TEST:'1',PEDIR_MESA_TEST:'1',RESTAURANT_QR_TEST:'1'},R),false)});
await ok('cuentas: líneas mal escritas fuera, iguales juntas, y lo agotado no suma ni se cobra',()=>{
  for(const x of [null,[{id:'a',qty:0}],[{id:'a',qty:1.5}],[{id:'',qty:1}],[{id:'a',qty:21}],[{id:'a',qty:1,ex:[3]}],[{qty:1}],Array(41).fill({id:'a',qty:1})])assert.equal(lineas(x),null);
  assert.deepEqual(lineas([L('a',1,{ex:['y','x','x']}),L('a',2,{ex:['x','y']})]),[{id:'a',v:'',ex:['x','y'],qty:3}]);
  const I=[{id:'a',name:'Arroz',estado:'si',priceMinor:1800},{id:'b',name:'Pulpo',estado:'elegir',priceMinor:900,variants:[{id:'m',label:'Media',priceMinor:900}],extras:[{id:'p',label:'Con pan',priceMinor:150}]},{id:'z',name:'Fin',estado:'agotado',priceMinor:500}];
  const G=[{name:'Ana',lines:lineas([L('a',2),L('z',1)])},{name:'Leo',lines:lineas([L('a',1),L('b',1,{v:'m',ex:['p']}),L('b',1)])}],c=cuenta(G,I),d=pedido({n:2,host:'Ana',gente:G},I);
  assert.deepEqual(c.gente.map(g=>[g.n,g.total]),[[2,3600],[2,2850]]);assert.equal(c.total,6450);assert.equal(d.total,6450);assert.deepEqual(d.lines,[{kind:'item',id:'a',qty:3},{kind:'item',id:'b',qty:1,variant:'m',extras:['p']}]);
  assert.equal(d.nota,'Ronda 2 de Ana. Ana: 2 Arroz. Leo: 1 Arroz, 1 Pulpo (Media, Con pan)');assert.equal(topeBarra('x'),3);assert.equal(topeBarra(5),5);const s=sillas(12);assert.equal(new Set(s.map(p=>p.x+','+p.y)).size,12)});
await ok('una ronda de principio a fin: tres personas, un pago, un pedido en cocina con lo de cada una',async()=>{
  const id=await abre(ANA,'Ana');await pon(ANA,id,'Ana',L('arroz',1));await pon(LEO,id,'Leo',L('arroz',1),L('tarta',1));const v=await pon(EVA,id,'Eva',L('croquetas',2));
  assert.deepEqual(v.mia.gente.map(g=>[g.name,g.yo,g.paga]),[['Ana',false,true],['Leo',false,false],['Eva',true,false]]);assert.equal(v.mia.manda,false);
  assert.equal((await r('paga',LEO,{id})).status,403);const p=await paga(ANA,id);assert.equal(p.quote.breakdown.totalMinor,1800*2+600+950*2);assert.equal((await B.cocina({action:'list',locationId:'centro'},'dueno')).rows.length,0,'sin pagar, cocina no ve nada');
  assert.equal((await r('ver',LEO)).mia.state,'paying');await p.cobra();const x=await r('ver',LEO);assert.equal(x.mia.state,'paid');assert.deepEqual(x.rondas,[]);assert.equal(x.mia.gente[1].lines.length,2);
  const k=(await B.cocina({action:'list',locationId:'centro'},'dueno')).rows;assert.equal(k.length,1);assert.equal(k[0].mesa,'Mesa 4');assert.match(k[0].kitchenNote,/^Ronda 1 de Ana\. Ana: 1 Arroz del señoret\. Leo: 1 Arroz del señoret, 1 Tarta de queso\. Eva: 2 Croquetas de jamón$/);assert.equal(k[0].prep.find(l=>/Arroz/.test(l.name)).qty,2);
  assert.equal((await r('paga',ANA,{id})).reason,'paid')});
await ok('dos rondas a la vez en la misma mesa no se mezclan, y cada uno ve solo los platos de la suya',async()=>{await limpia();
  const a=await abre(ANA,'Ana'),b=await abre(EVA,'Eva');assert.notEqual(a,b);await Promise.all([pon(LEO,a,'Leo',L('arroz',2)),pon(IVO,b,'Ivo',L('tarta',3)),pon(ANA,a,'Ana',L('vino',1)),pon(EVA,b,'Eva',L('croquetas',1))]);
  const v=await r('ver',LEO);assert.deepEqual(v.rondas.map(x=>[x.n,x.host,x.gente]),[[1,'Ana',2],[2,'Eva',2]]);assert.ok(!JSON.stringify(v).includes('tarta'));assert.equal((await pon(LEO,b,'Leo',L('arroz',1))).reason,'otra');
  const p=await paga(EVA,b);assert.deepEqual(p.quote.lines.map(l=>[l.id,l.qty]).sort(),[['croquetas',1],['tarta',3]]);await p.cobra();assert.equal((await r('ver',ANA)).mia.state,'open');assert.deepEqual((await r('ver',ANA)).mia.gente.map(g=>g.lines[0].id).sort(),['arroz','vino'])});
await ok('mientras se paga está quieta; si se vuelve a abrir y se cobra el pago viejo, lo añadido después no se da por pedido',async()=>{await limpia();
  const id=await abre(ANA,'Ana');await pon(ANA,id,'Ana',L('arroz',1));await pon(LEO,id,'Leo',L('tarta',1));const p=await paga(ANA,id);
  assert.equal((await pon(LEO,id,'Leo',L('tarta',5))).reason,'paying');assert.equal((await r('sale',LEO,{id})).reason,'paying');assert.equal((await r('sigue',LEO,{id})).status,404);
  assert.equal((await r('sigue',ANA,{id})).mia.state,'open');assert.equal((await r('sale',ANA,{id})).reason,'pago');await pon(LEO,id,'Leo',L('tarta',1),L('vino',1));await pon(EVA,id,'Eva',L('arroz',1));await p.cobra();
  const v=await r('ver',LEO);assert.equal(v.mia.state,'paid');assert.deepEqual(v.mia.gente.map(g=>g.lines.map(l=>l.id)),[['arroz'],['tarta'],[]])});
await ok('si nadie paga en 15 minutos se abre sola; a las 3 horas desaparece y al día siguiente se borra',async()=>{await limpia();
  const id=await abre(ANA,'Ana');await pon(ANA,id,'Ana',L('arroz',1));await r('paga',ANA,{id});await B.db.exec(`update public.restaurant_table_rounds set paying_at=now()-interval '16 minutes'`);assert.equal((await r('ver',LEO)).rondas[0].state,'open');assert.equal((await pon(LEO,id,'Leo',L('tarta'))).status,200);
  await B.db.exec(`update public.restaurant_table_rounds set touched_at=now()-interval '4 hours'`);const v=await r('ver',ANA);assert.equal(v.mia,null);assert.deepEqual(v.rondas,[]);assert.equal((await pon(LEO,id,'Leo',L('tarta'))).status,404);
  await B.db.exec(`update public.restaurant_table_rounds set touched_at=now()-interval '25 hours'`);await abre(EVA,'Eva');assert.deepEqual((await sql('select name from public.restaurant_table_round_guests')).map(x=>x.name),['Eva'])});
await ok('los topes: barra por persona, platos por persona y por ronda, gente y rondas abiertas',async()=>{await limpia();await B.publica({barra:['beber']});
  const id=await abre(ANA,'Ana'),b=await pon(ANA,id,'Ana',L('vino',4));assert.deepEqual([b.status,b.reason,b.max],[409,'barra',3]);assert.equal((await pon(ANA,id,'Ana',L('vino',3))).status,200);assert.deepEqual((await pon(ANA,id,'Ana',L('arroz',20),L('tarta',1))).reason,'tope-persona');
  await pon(ANA,id,'Ana',L('arroz',20));await pon(LEO,id,'Leo',L('arroz',20));const t=await pon(EVA,id,'Eva',L('arroz',11));assert.deepEqual([t.reason,t.max],['tope',50]);assert.equal((await pon(EVA,id,'Eva',L('arroz',10))).status,200);
  const k=i=>`eeeeeeee-0000-4000-8000-${String(i).padStart(12,'0')}`,S=await Promise.all(Array.from({length:12},(_,i)=>pon(k(i),id,'P'+i)));assert.equal(S.filter(x=>x.status===200).length,9);assert.ok(S.filter(x=>x.status!==200).every(x=>x.reason==='llena'));
  await limpia();const A=await Promise.all(Array.from({length:6},(_,i)=>r('abre',k(i),{nombre:'P'+i})));assert.equal(A.filter(x=>x.ok).length,4);assert.ok(A.filter(x=>!x.ok).every(x=>x.reason==='muchas'));
  assert.deepEqual((await sql('select n from public.restaurant_table_rounds order by n')).map(x=>x.n),[1,2,3,4]);await B.publica()});
await ok('quien la abre puede sacar a alguien, que no vuelve a entrar; si se va quien la abrió, se cierra',async()=>{await limpia();
  const id=await abre(ANA,'Ana');await pon(LEO,id,'Leo',L('arroz',9));const q=(await pon(EVA,id,'Eva',L('tarta'))).mia.gente.find(g=>g.name==='Leo').id;assert.equal((await r('saca',EVA,{id,quien:q})).status,403);assert.equal((await r('saca',ANA,{id,quien:q})).mia.gente.length,2);
  assert.equal((await r('ver',LEO)).mia,null);assert.equal((await pon(LEO,id,'Leo',L('arroz'))).status,403);assert.equal((await r('sale',EVA,{id})).mia,null);assert.equal((await pon(EVA,id,'Eva')).status,200);await r('sale',ANA,{id});assert.equal((await r('ver',EVA)).mia,null)});
await ok('lo agotado a última hora no se cobra; si no queda nada, o el local cierra, la ronda sigue abierta',async()=>{await limpia();
  const id=await abre(ANA,'Ana');await pon(ANA,id,'Ana',L('arroz',1),L('tarta',1));await B.publica({order:{unavailable:['tarta']}});assert.deepEqual((await r('paga',ANA,{id})).quote.lines.map(l=>l.id),['arroz']);await r('sigue',ANA,{id});
  await B.publica({order:{unavailable:['tarta','arroz']}});const v=await r('paga',ANA,{id});assert.deepEqual([v.reason,v.mia.state],['vacia','open']);const nunca=Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[]]));
  await B.publica({hours:{...nunca,[['sun','mon','tue','wed','thu','fri','sat'][(new Date().getDay()+3)%7]]:[['12:00','13:00']]}});const c=await r('paga',ANA,{id});assert.deepEqual([c.reason,c.mia.state],['cerrado','open']);await B.publica()});
await ok('cada mesa y cada local, lo suyo; y la base no se lee desde el navegador ni guarda la llave',async()=>{await limpia();
  const id=await abre(ANA,'Ana');for(const c of [AJENA,QUITADA,'ffffffffffffffff']){assert.equal((await r('abre',LEO,{code:c,nombre:'Leo'})).status,404);assert.equal((await r('pon',LEO,{code:c,id,nombre:'Leo',lineas:[]})).status,404);assert.deepEqual((await r('ver',LEO,{code:c})).rondas,[])}
  assert.deepEqual((await B.llama('quotes',{restaurantId:R2,action:'ronda-ver',code:MESA,llave:ANA})).rondas,[]);for(const x of [{llave:'x'},{code:'x'}])assert.equal((await r('ver',ANA,x)).status,400);assert.equal((await r('abre',LEO,{nombre:'  '})).status,400);assert.equal((await r('pon',LEO,{id:'1;drop',nombre:'L',lineas:[]})).status,400);
  assert.ok(!JSON.stringify(await sql('select * from public.restaurant_table_rounds r join public.restaurant_table_round_guests g on g.round_id=r.id')).includes(ANA));
  for(const f of ['restaurant_table_rounds','restaurant_table_round_guests'])for(const u of ['anon','authenticated'])assert.equal((await sql(`select has_table_privilege($1,$2,'select') s`,[u,'public.'+f]))[0].s,false);
  for(const u of ['anon','authenticated'])assert.equal((await sql(`select count(*)::int c from pg_proc p where p.pronamespace='public'::regnamespace and p.proname like 'round\\_%' and has_function_privilege($1,p.oid,'execute')`,[u]))[0].c,0)});
console.log(`${n} en verde`);process.exit(0);
