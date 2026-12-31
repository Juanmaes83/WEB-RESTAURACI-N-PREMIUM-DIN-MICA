/* C9 · Pedir desde la mesa: servidor. Las rutas de verdad contra la base en memoria. node tests/mesa-pedir.mjs — datos ficticios, sin cobros */
import assert from 'node:assert/strict';
import {abreBase,R,R2,MESA,QUITADA,AJENA} from './support/mesa-base.mjs';
import {requestBody,horaDeMesa,esDeMesa} from '../commerce/quote.mjs';
import {limpia,suma,clave,linea} from '../mesa-pedir.mjs';
import {moduleOn} from '../server/encendido.mjs';
let n=0;const ok=async(x,f)=>{await f();n++;console.log('PASS',x)};
const B=await abreBase(),{q,llama,db}=B;
const pide=(lines,extra={})=>q('create',{mesa:MESA,lines,contact:{name:'Ana'},...extra});
const paga=async(lines=[{kind:'item',id:'arroz',qty:2}])=>{const c=await pide(lines);assert.equal(c.status,201,JSON.stringify(c));const k=await q('confirm',{quoteId:c.quote.id,accept:c.quote.digest});assert.equal(k.status,200,JSON.stringify(k));
  return llama('orders',{restaurantId:R,quoteId:c.quote.id,lines:[],contact:{name:'Ana'}},{headers:{'idempotency-key':'web-'+c.quote.id}})};

await ok('la hora de mesa nunca cae en una franja y se reconoce',async()=>{
  const s=horaDeMesa(Date.parse('2026-12-30T20:07:12.400Z'),20);assert.equal(s,'2026-12-30T20:28:00.001Z');assert.equal(esDeMesa(s),true);
  for(const x of ['2026-12-30T20:15:00.000Z','2026-12-30T20:15:01.001Z',null,'x'])assert.equal(esDeMesa(x),false);
});
await ok('la bolsa: solo entra lo que se puede pedir, con tope, y la cuenta sale',async()=>{
  const I=[{id:'a',estado:'si',priceMinor:950},{id:'b',estado:'agotado',priceMinor:100}];
  assert.deepEqual(limpia({a:99,b:2,c:1},I),{a:20});assert.deepEqual(limpia({a:-1},I),{});assert.deepEqual(limpia(null,I),{});assert.deepEqual(suma({a:3},I),{n:3,total:2850});
});
await ok('dormida: ni carta, ni estado, ni pedido de mesa; y sin el QR de mesa tampoco',async()=>{
  for(const k of ['PEDIR_MESA_TEST','RESTAURANT_QR_TEST']){delete process.env[k];
    assert.equal((await q('mesa-carta',{code:MESA})).status,404);assert.equal((await q('pedir-mesa-status')).enabled,false);assert.equal((await pide([{kind:'item',id:'arroz',qty:1}])).status,404);process.env[k]='1'}
  delete process.env.PEDIR_MESA_TEST;const t=await q('table',{code:MESA});assert.equal(t.ok,true);assert.equal('pedir' in t,false);process.env.PEDIR_MESA_TEST='1';assert.equal((await q('table',{code:MESA})).pedir,true);
  assert.equal(moduleOn('PEDIR_MESA_TEST',R,{VERCEL_ENV:'production',PEDIR_MESA_TEST:'1'}),false,'en Producción, X_TEST no enciende');
});
await ok('la carta de la mesa: precios en céntimos, agotado, el que se elige con el camarero y el inglés',async()=>{
  await B.publica({dishes:{tamanos:{variants:[{id:'m',name:'Media',price:'11 €'},{id:'e',name:'Entera',price:'19 €'}]}},order:{variants:{tamanos:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'19 €'}]}}});
  const d=await q('mesa-carta',{code:MESA});assert.equal(d.status,200);assert.equal(d.listo,true);assert.equal(d.label,'Mesa 4');assert.equal(d.abierto,true);
  const de=id=>d.items.find(i=>i.id===id);assert.equal(de('arroz').priceMinor,1800);assert.equal(de('croquetas').priceMinor,950);assert.equal(de('fuera').estado,'agotado');assert.equal(de('arroz').en.name,'Seafood rice');assert.equal(de('arroz').foto,'assets/process-story/marea/arroz-a-banda.webp');
  assert.deepEqual(d.secciones.map(s=>s.label),['Arroces','Para compartir','Beber','Postres']);
  const p=de('tamanos');assert.equal(p.estado,'elegir');assert.equal(p.priceMinor,1100);assert.equal((await pide([{kind:'item',id:'tamanos',qty:1}])).status,422,'sin decir el tamaño, el servidor no lo acepta: no se cobra el más barato');assert.deepEqual(p.variants,[{id:'m',label:'Media',priceMinor:1100},{id:'e',label:'Entera',priceMinor:1900}]);assert.equal('variants' in de('arroz'),false);
  const solo=await q('mesa-carta',{code:MESA,solo:true});assert.deepEqual(Object.keys(solo).sort(),['label','listo','ok','status']);
});
await ok('C46 · tamaño y extras: se cobra lo elegido, a precio publicado, y cocina y el cliente lo leen',async()=>{
  const order={variants:{tamanos:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'19 €'}]},commonExtras:[{id:'pan',label:'Con pan',price:'1,50 €'},{id:'salsa',label:'Más salsa',price:'0,50 €'}],unavailable:['fuera','salsa']};await B.publica({order});
  const it=x=>({kind:'item',id:'tamanos',qty:1,...x}),d=await q('mesa-carta',{code:MESA}),a=d.items.find(i=>i.id==='arroz');assert.equal(a.estado,'si');assert.deepEqual(a.extras.map(x=>x.id),['pan'],'el extra agotado no se ofrece');
  for(const x of [{},{variant:'x'},{variant:'e',extras:['salsa']},{variant:'e',extras:['nada']},{extras:['pan']}])assert.equal((await pide([it(x)])).reason,'not-orderable',JSON.stringify(x));
  const c=await pide([it({variant:'e',extras:['pan','pan'],qty:2,unitMinor:1}),it({variant:'m'}),{kind:'item',id:'arroz',qty:1}]);assert.equal(c.status,201,JSON.stringify(c));
  assert.deepEqual(c.quote.lines.map(l=>[l.name,l.qty,l.unitMinor]),[['Pulpo (Entera, Con pan)',2,2050],['Pulpo (Media)',1,1100],['Arroz del señoret',1,1800]]);assert.equal(c.quote.breakdown.totalMinor,7000);assert.equal(c.quote.lines[0].dish,'Pulpo');
  await paga([it({variant:'e',extras:['pan']})]);await B.cobra();const f=(await B.cocina({action:'list',locationId:'centro'})).rows.at(-1);assert.match(JSON.stringify(f.prep),/Pulpo \(Entera, Con pan\)/);
  const [r]=(await db.query(`select ref from public.orders order by created_at desc limit 1`)).rows,v=await B.rpc('tracking_view',{p_ref:r.ref});assert.equal(v.lines[0].name,'Pulpo (Entera, Con pan)');
  /* mientras paga cambia el precio del tamaño: se avisa, no se cobra el viejo */
  const z=await pide([it({variant:'e'})]);await B.publica({order:{...order,variants:{tamanos:[{id:'e',label:'Entera',price:'21 €'}]}}});const k=await q('confirm',{quoteId:z.quote.id,accept:z.quote.digest});assert.equal(k.reason,'changed');assert.deepEqual(k.diff.lines,[{id:'tamanos',fromMinor:1900,toMinor:2100}]);
  await db.query(`delete from public.kitchen_orders`);await B.publica();
});
await ok('C46 · la bolsa: cada elección es su línea, y la que ya no existe sale',async()=>{
  const I=[{id:'p|x',estado:'elegir',priceMinor:1100,variants:[{id:'m',label:'Media',priceMinor:1100},{id:'e',label:'Entera',priceMinor:1900}],extras:[{id:'pan',label:'Pan',priceMinor:150}]}],k=clave('p|x','e',['pan']);
  assert.equal(linea(k,I).elegido,'Entera · Pan');assert.deepEqual(suma({[k]:2,[clave('p|x','m')]:1},I),{n:3,total:5200});assert.deepEqual(limpia({[k]:1,'p|x':1,[clave('p|x','z')]:1,'%|':1},I),{[k]:1});assert.equal(clave('a'),'a');
});
await ok('una mesa retirada, de otro local o inventada no puede pedir',async()=>{
  for(const c of [QUITADA,AJENA,'ffffffffffffffff','x',''])assert.equal((await q('mesa-carta',{code:c})).status,404);
  for(const c of [QUITADA,AJENA,'ffffffffffffffff',{label:'Mesa 1'}])assert.deepEqual([(await pide([{kind:'item',id:'arroz',qty:1}],{mesa:c})).reason],['mesa']);
});
await ok('el nombre de la mesa y los precios que mande el navegador no cuentan',async()=>{
  assert.equal('mesa' in requestBody({mesa:{label:'Mesa 1'}}),false);
  const c=await pide([{kind:'item',id:'arroz',qty:1,unitMinor:1,priceMinor:1}],{mode:'delivery',address:{street:'x',postcode:'03001'}});
  assert.equal(c.quote.breakdown.totalMinor,1800);assert.equal(c.quote.mode,'pickup');assert.equal(c.quote.mesa,'Mesa 4');assert.equal('address' in c.quote,false);
  assert.equal((await pide([{kind:'item',id:'fuera',qty:1}])).status,422,'agotado');
  assert.equal((await q('create',{mesa:MESA,lines:[{kind:'item',id:'arroz',qty:1}],contact:{}})).reason,'contact');
});
await ok('no gasta las horas de recogida: con cupo de 1, varias mesas piden a la vez y la recogida sigue libre',async()=>{
  const r=await Promise.all([1,2,3].map(()=>paga()));for(const x of r)assert.equal(x.status,201,JSON.stringify(x));
  const c=await q('create',{mode:'pickup',lines:[{kind:'item',id:'arroz',qty:1}],contact:{name:'Luis'}});assert.equal(c.status,201);assert.equal(esDeMesa(c.quote.slot),false);assert.equal('mesa' in c.quote,false);
  assert.equal((await q('confirm',{quoteId:c.quote.id,accept:c.quote.digest})).status,200);
});
await ok('hasta que no se paga no llega a cocina; pagado, llega con su mesa y cocina no ve el nombre ni el importe',async()=>{
  assert.equal((await B.cocina({action:'list',locationId:'centro'})).rows.length,0);
  const o=await paga([{kind:'item',id:'arroz',qty:2},{kind:'item',id:'vino',qty:1}]);assert.equal(B.sesiones.at(-1).p.line_items[0].price_data.unit_amount,4000);assert.equal((await B.cobra()).status,200);
  const l=await B.cocina({action:'list',locationId:'centro'}),x=l.rows[0];assert.equal(l.rows.length,1);assert.equal(x.ref,o.order.ref);assert.equal(x.mesa,'Mesa 4');assert.equal(x.late,false);
  for(const k of ['contact','totalMinor','address'])assert.equal(k in x,false);
  const j=(await B.cocina({action:'list',locationId:'centro'},'dueno')).rows[0];assert.equal(j.mesa,'Mesa 4');assert.equal(j.contact.name,'Ana');assert.equal('address' in j,false);
});
await ok('el cliente lo sigue: dice que es de mesa, y al servirlo el aviso no le manda a recoger',async()=>{
  const o=await paga();await B.cobra();const v=()=>llama('orders',{restaurantId:R,action:'track',ref:o.order.ref,token:o.trackingToken});assert.equal((await v()).order.mesa,true);
  await B.rpc('push_subscribe',{p_ref:o.order.ref,p_sub:{endpoint:'https://push.example/1',keys:{p256dh:'a'.repeat(88),auth:'b'.repeat(24)}}});
  let x=(await B.cocina({action:'list',locationId:'centro'})).rows.find(r=>r.ref===o.order.ref);
  for(const to of ['accepted','preparing','ready','picked_up']){const r=await B.cocina({action:'transition',orderId:x.id,expectedVersion:x.version,to},to==='picked_up'?'dueno':'cocina');assert.equal(r.status,200,JSON.stringify(r));x=r.order;assert.equal(x.mesa,'Mesa 4')}
  assert.match(B.avisos.find(a=>/listo/.test(a.title)).body,/^Te lo llevamos a la mesa/);assert.ok(B.avisos.every(a=>!/recog/i.test(a.title+a.body)));assert.equal((await v()).order.status,'picked_up');
});
await ok('cerrado: la carta se ve, pero no se puede pedir ni terminar un pedido empezado',async()=>{
  const c=await pide([{kind:'item',id:'arroz',qty:1}]),h=new Date(Date.now()+5*3600e3).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}),h2=new Date(Date.now()+6*3600e3).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'});
  await B.publica({hours:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[[h,h2]]]))});
  const d=await q('mesa-carta',{code:MESA});assert.equal(d.listo,true);assert.equal(d.abierto,false);assert.equal((await pide([{kind:'item',id:'arroz',qty:1}])).reason,'cerrado');assert.equal((await q('confirm',{quoteId:c.quote.id,accept:c.quote.digest})).reason,'cerrado');await B.publica();
});
await ok('lo que falta se le dice al dueño; al cliente, solo que ahora no se puede',async()=>{
  const f=async()=>(await q('pedir-mesa-status')).falta;assert.deepEqual(await f(),[]);
  await B.publica({order:{output:{mode:'whatsapp'}}});assert.deepEqual(await f(),['pago-online']);assert.deepEqual(await q('mesa-carta',{code:MESA}),{status:200,ok:true,label:'Mesa 4',listo:false});
  await B.publica({locations:[]});assert.deepEqual(await f(),['local']);await B.publica({hours:{}});assert.deepEqual(await f(),['horario']);
  const L=id=>({id,timezone:'Europe/Madrid',hours:{mon:[['10:00','12:00']]}});await B.publica({locations:[L('a'),L('b')]});assert.deepEqual(await f(),['varios-locales']);await B.publica();
  await B.cuenta(false);assert.deepEqual(await f(),['cuenta']);await B.cuenta(null);assert.deepEqual(await f(),['cuenta']);await B.cuenta(true);
  const k=process.env.STRIPE_SECRET_KEY;process.env.STRIPE_SECRET_KEY='';assert.deepEqual(await f(),['cuenta']);process.env.STRIPE_SECRET_KEY=k;assert.deepEqual(await f(),[]);
});
console.log(`PASS pedir desde la mesa · servidor · ${n}/${n}`);process.exit(0);
