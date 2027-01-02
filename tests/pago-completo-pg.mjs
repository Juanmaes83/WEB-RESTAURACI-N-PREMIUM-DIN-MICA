/* C10 · Pagar completo en el servidor: horas, entrega y puntos del club, contra Postgres en memoria y con un Stripe de mentira. Ver docs/PAGAR-COMPLETO.md
   node --import ./tests/support/local-resources.mjs tests/pago-completo-pg.mjs — datos inventados, sin red ni cobros */
import assert from 'node:assert/strict';
import {MESA} from './support/mesa-base.mjs';
import {abrePago,local,R,SOCIA,SIEMPRE} from './support/pago-base.mjs';
import {moduleOn} from '../server/encendido.mjs';
import {freeSlots,normalizeSite} from '../commerce/locations.mjs';
import {breakdown,maxPointBlocks,withPoints} from '../commerce/promotions.mjs';
import {buildSale,ENVIO} from '../integrations/pos-out.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const B=await abrePago({tabla:false}),{db,q,llama,sesiones,dar,saldo}=B;
const S={headers:{authorization:'Bearer socia'}},O={headers:{authorization:'Bearer otro'}};
const contacto={name:'Ana Ficticia',email:'socia@example.invalid'},L=(id='arroz',qty=1)=>[{kind:'item',id,qty}],crea=(b={},o)=>q('create',{mode:'pickup',lines:L(),contact:contacto,...b},o);
const pide=(id,o={})=>llama('orders',{restaurantId:R,quoteId:id,lines:[],contact:contacto},{headers:{'idempotency-key':'web-'+id,...o}});

await ok('dormido: sin su llave no cuenta nada y los puntos no valen; en Producción, solo por la lista del local',async()=>{
  assert.deepEqual(await q('pago-opciones'),{ok:true,enabled:false,status:200});
  assert.equal((await crea({points:1},S)).reason,'points-off');
  const F='PAGO_COMPLETO_TEST';assert.equal(moduleOn(F,R,{[F]:'1',VERCEL_ENV:'production'}),false);assert.equal(moduleOn(F,R,{[F]:'1',VERCEL_ENV:'preview'}),true)});
process.env.PAGO_COMPLETO_TEST='1';

await ok('sin la tabla nueva, la hora y la entrega funcionan y los puntos no se ofrecen',async()=>{const r=await q('pago-opciones',{},S);assert.equal(r.enabled,true);assert.equal(r.club,null);assert.equal(r.sites.length,1)});
await B.candidata();

await ok('opciones: local, tarifa y horas libres en orden; no salen los códigos postales ni datos de nadie',async()=>{
  const r=await q('pago-opciones'),s=r.sites[0];assert.equal(s.delivery.feeMinor,250);assert.equal(s.address,'Calle Mayor, 1');assert.equal(s.pickup,true);
  assert.ok(s.slots.length>10);assert.ok(new Set(s.slots.map(x=>x.day)).size<=2,'hoy y mañana, lo que acepta el local');const t=s.slots.map(x=>Date.parse(x.start));assert.ok(t.every((x,i)=>!i||x>t[i-1]));assert.ok(t[0]>=Date.now()+20*60000-1000);assert.match(s.slots[0].time,/^\d\d:\d\d$/);
  assert.equal(JSON.stringify(r).includes('03001'),false);assert.deepEqual(r.club,{session:false,balance:null,redeem:{points:100,valueMinor:500}})});
await ok('horas: la llena no sale, el tope de días se respeta y con el local cerrado no hay ninguna',()=>{
  const s=normalizeSite(local({hours:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[['13:00','15:00']]])),prepMinutes:0,preorderDays:0})).site,now=Date.parse('2026-12-16T13:05:00+01:00');
  const h=b=>freeSlots(s,now,b).map(x=>x.localTime);assert.deepEqual(h(),['13:15','13:30','13:45','14:00','14:15','14:30','14:45']);
  assert.deepEqual(h({booked:new Map([['2026-12-16T12:30:00.000Z',1]])}).slice(0,3),['13:15','13:45','14:00']);assert.equal(freeSlots({...s,preorderDays:1},now).length,15);
  assert.deepEqual(freeSlots(s,Date.parse('2026-12-16T22:00:00+01:00')),[])});
await ok('salen todas las horas de todos los días que acepta el local, también con franjas de 5 minutos',()=>{
  const s=(o={})=>normalizeSite(local({hours:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[['12:00','16:00'],['20:00','23:30']]])),prepMinutes:0,...o})).site,now=Date.parse('2026-12-16T10:00:00+01:00');
  const por=(o,t=now)=>{const d={};for(const x of freeSlots(s(o),t))(d[x.serviceDay]??=[]).push(x.localTime);return d};
  const a=por({slotMinutes:5,preorderDays:0})['2026-12-16'];assert.deepEqual([a.length,a[0],a.at(-1)],[90,'12:00','23:25'],'a mediodía se puede pedir para la cena');
  const b=por({slotMinutes:15,preorderDays:7});assert.deepEqual(Object.values(b).map(x=>x.length+' '+x.at(-1)),Array(8).fill('30 23:15'),'ocho días enteros');
  /* a cualquier hora del día, el último día sale entero */
  for(let h=0;h<24;h++)assert.equal(Object.values(por({hours:SIEMPRE,preorderDays:1},Date.parse('2026-12-16T00:45:00+01:00')+h*36e5)).at(-1).length,96,'a las '+h)});

await ok('la hora elegida se respeta hasta el pedido; una de otro día no permitido o ya llena se cambia por la primera libre',async()=>{
  const hs=(await q('pago-opciones')).sites[0].slots,r=await crea({slot:hs[5].start});assert.equal(r.quote.slot,hs[5].start);
  const c=await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest});assert.equal(c.ok,true);assert.ok(!(await q('pago-opciones')).sites[0].slots.some(x=>x.start===hs[5].start),'ya no se ofrece');
  assert.notEqual((await crea({slot:hs[5].start})).quote.slot,hs[5].start);
  const lejos=new Date(Date.parse(hs[0].start)+5*864e5).toISOString();assert.notEqual((await crea({slot:lejos})).quote.slot,lejos)});
await ok('la bolsa de la web cobra el tamaño y los extras elegidos: lo que se ve, lo que cobra el banco y lo que lee cocina',async()=>{
  const order={variants:{tamanos:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'19 €'}]},commonExtras:[{id:'pan',label:'Con pan',price:'1,50 €'}]};await B.publica({order,locations:[local({capacityPerSlot:9})]});
  const {serverLines}=await import('../online-checkout.mjs'),r=await crea({lines:serverLines([{dishId:'tamanos',qty:2,variant:'e',extras:['pan'],unit:0.01,total:0.02}])});assert.equal(r.status,201,JSON.stringify(r));
  assert.equal(r.quote.breakdown.totalMinor,4100);assert.equal(r.quote.lines[0].name,'Pulpo (Entera, Con pan)');
  await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest});const o=await pide(r.quote.id);assert.ok(o.url,JSON.stringify(o));
  assert.equal(sesiones.at(-1).p.line_items.reduce((t,l)=>t+l.price_data.unit_amount*l.quantity,0),4100);
  /* una página vieja que no dice el tamaño no cobra el más barato: se para */
  assert.equal((await crea({lines:L('tamanos')})).reason,'not-orderable');
  await db.query('delete from public.kitchen_orders');await B.publica({locations:[local()]})});
await ok('la nota del cliente llega a cocina al pagar, y sin nota todo queda como estaba',async()=>{
  await B.publica({locations:[local({capacityPerSlot:9})]});const {rows:antes}=await B.cocina({action:'list',locationId:'centro'},'dueno');assert.equal(antes.length,0);
  for(const nota of ['Pulpo: sin cebolla','']){const r=await crea(nota?{kitchenNote:nota}:{});await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest});assert.ok((await pide(r.quote.id)).url);await B.cobra()}
  assert.deepEqual((await B.cocina({action:'list',locationId:'centro'},'dueno')).rows.map(x=>x.kitchenNote).sort(),['','Pulpo: sin cebolla']);
  await db.query('delete from public.kitchen_orders');await B.publica({locations:[local()]})});
await ok('entrega: la tarifa la pone el servidor; pide dirección y dice que no fuera de su zona',async()=>{
  const dir={street:'Calle Falsa, 2',postcode:'03001',floor:'3.º B'},r=await crea({mode:'delivery',address:dir,feeMinor:0});
  assert.equal(r.quote.breakdown.deliveryMinor,250);assert.equal(r.quote.breakdown.totalMinor,2050);assert.equal(r.quote.address.street,dir.street);
  assert.equal((await crea({mode:'delivery',address:{postcode:'03001'}})).reason,'address');assert.equal((await crea({mode:'delivery',address:{...dir,postcode:'28001'}})).reason,'no-delivery-zone');
  assert.deepEqual((await q('pago-opciones',{cp:'03001'})).reparten,['centro']);assert.deepEqual((await q('pago-opciones',{cp:'28001'})).reparten,[])});

await ok('puntos · cuentas: solo sobre los platos, no la entrega, y siempre queda algo por cobrar',()=>{
  const d=(m,f=0)=>breakdown({lines:[{dishId:'a',qty:1,totalMinor:m}],fulfilment:f?'delivery':'pickup',deliveryFeeMinor:f});
  assert.deepEqual([maxPointBlocks(d(1800),500),maxPointBlocks(d(1000),500),maxPointBlocks(d(1050),500),maxPointBlocks(d(400,300),500),maxPointBlocks(d(1000,250),500),maxPointBlocks(d(300),500)],[3,1,2,0,2,0]);
  const x=withPoints(d(1800),{blocks:2,points:100,valueMinor:500});assert.deepEqual([x.totalMinor,x.pointsMinor,x.points,x.discountMinor],[800,1000,200,0])});
await dar(250);
await ok('puntos · sin sesión, sin saldo, de más o con valores raros: no; el navegador no pone cuánto valen',async()=>{
  assert.equal((await crea({points:1})).status,401);assert.equal((await crea({points:1},O)).reason,'points-balance');assert.equal((await crea({points:3,lines:L('arroz',3)},S)).balance,250);
  assert.deepEqual([(await crea({points:2,lines:L('tarta')},S)).reason,(await crea({points:2,lines:L('tarta')},S)).max],['points-limit',1]);
  for(const p of [-1,1.5,'2',{blocks:1,valueMinor:9999},1000])assert.equal((await crea({points:p},S)).reason,'points-limit',String(p))});
await ok('puntos · en la mesa no se gastan',async()=>{assert.equal((await crea({points:1,mesa:MESA},S)).reason,'points-off')});

let pedido;
await ok('puntos · se gastan al confirmar y una sola vez; se cobra lo que se vio y la página del banco caduca pronto',async()=>{
  const r=await crea({points:2},S);assert.equal(r.quote.breakdown.totalMinor,800);assert.equal(await saldo(),250,'ver el total no gasta nada');
  assert.equal((await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest})).status,401,'sin sesión no se confirma');assert.notEqual((await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest},O)).ok,true);assert.equal(await saldo(),250);
  const [a,b]=await Promise.all([0,1].map(()=>q('confirm',{quoteId:r.quote.id,accept:r.quote.digest},S)));assert.equal(a.ok&&b.ok,true);assert.equal(await saldo(),50);
  const o=await pide(r.quote.id);assert.ok(o.url);pedido={ref:o.order.ref,id:r.quote.id};const s=sesiones.at(-1).p;assert.equal(s.line_items[0].price_data.unit_amount,800);
  const m=s.expires_at*1000-Date.now();assert.ok(m>30*60000&&m<42*60000,'caduca en '+m/60000+' min');
  const otra=await llama('orders',{restaurantId:R,quoteId:r.quote.id,lines:[],contact:contacto},{headers:{'idempotency-key':'truco'}});assert.notEqual(otra.ok,true,'el mismo descuento no vale para otro pedido')});
await ok('pedidos sin puntos: la página del banco, como siempre',async()=>{const r=await crea();await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest});assert.ok((await pide(r.quote.id)).url);assert.equal('expires_at' in sesiones.at(-1).p,false)});
await ok('dos pedidos a la vez con el mismo saldo: solo entra uno',async()=>{
  await dar(50);const [a,b]=[await crea({points:1},S),await crea({points:1},S)];const r=await Promise.all([a,b].map(x=>q('confirm',{quoteId:x.quote.id,accept:x.quote.digest},S)));
  assert.equal(r.filter(x=>x.ok).length,1);assert.match(r.find(x=>!x.ok).reason,/^(changed|points-balance|slot-full)$/);assert.ok(await saldo()>=0)});
await ok('si la hora se llena justo al confirmar, los puntos siguen en su sitio',async()=>{
  await dar(100);const antes=await saldo(),r=await crea({points:1},S),e=await B.rpc('quotes_get',{p_restaurant:R,p_id:r.quote.id});
  const x=await B.rpc('quotes_confirm_points',{p_restaurant:R,p_id:r.quote.id,p_location:'centro',p_slot:e.quote.slot,p_capacity:0,p_coupon:'',p_max_uses:0,p_total:1300,p_currency:'EUR',p_mode:'pickup',p_user:SOCIA,p_program:'club',p_points:100});
  assert.equal(x.reason,'slot-full');assert.equal(await saldo(),antes)});

await ok('cobrado: los puntos quedan gastados y el pedido llega a cocina',async()=>{const i=sesiones.findIndex(s=>s.p.metadata.order_ref===pedido.ref);assert.equal((await B.cobra(i)).order.payment,'captured');
  const a=await saldo();await db.query(`update public.orders set expires_at=now()-interval '2 days' where ref=$1`,[pedido.ref]);await q('pago-opciones',{},S);
  assert.equal((await db.query(`select count(*)::int c from public.reward_moves where event=$1 and kind='reverse'`,['quote:'+pedido.id])).rows[0].c,0);assert.ok(await saldo()>=a)});
const gasta=async()=>{await dar(100);const r=await crea({points:1},S);const c=await q('confirm',{quoteId:r.quote.id,accept:r.quote.digest},S);assert.equal(c.ok,true,JSON.stringify(c));return r.quote.id};
await ok('sin pagar: vuelven solos cuando el pedido caduca, una vez, y queda apuntado',async()=>{
  const id=await gasta(),o=await pide(id),a=await saldo();await q('pago-opciones',{},S);assert.equal(await saldo(),a,'aún puede pagar');
  await db.query(`update public.orders set expires_at=now()-interval '31 minutes' where ref=$1`,[o.order.ref]);await Promise.all([q('pago-opciones',{},S),q('pago-opciones',{},S)]);assert.equal(await saldo(),a+100);
  await q('pago-opciones',{},S);assert.equal(await saldo(),a+100);assert.equal((await db.query(`select count(*)::int c from public.order_history h join public.orders o on o.id=h.order_id where o.ref=$1 and what='points-returned'`,[o.order.ref])).rows[0].c,1);
  const i=sesiones.findIndex(s=>s.p.metadata.order_ref===o.order.ref);await B.cobra(i);assert.notEqual((await db.query(`select preparation p from public.orders where ref=$1`,[o.order.ref])).rows[0].p,'pending','un cobro tardío no entra solo en cocina')});
await ok('confirmado y sin llegar a pedir: a la hora vuelven, y ese presupuesto ya no sirve',async()=>{
  const id=await gasta(),a=await saldo();await db.query(`update public.order_quotes set confirmed_at=now()-interval '61 minutes' where id=$1`,[id]);await q('pago-opciones',{},S);assert.equal(await saldo(),a+100);assert.notEqual((await pide(id)).ok,true)});
await ok('devuelto entero: los puntos vuelven; devuelto a medias, no',async()=>{
  const id=await gasta(),o=await pide(id),a=await saldo();const pon=(p,r)=>db.query(`update public.orders set payment=$2,refunded_minor=$3 where ref=$1`,[o.order.ref,p,r]);
  await pon('partially_refunded',100);await q('pago-opciones',{},S);assert.equal(await saldo(),a);await pon('refunded',o.order.amountMinor);await q('pago-opciones',{},S);assert.equal(await saldo(),a+100)});
await ok('las funciones nuevas no las puede llamar un navegador',async()=>{
  for(const [f,a] of [['rewards_release','uuid,uuid,text,timestamptz'],['quotes_confirm_points','uuid,text,text,timestamptz,integer,text,integer,integer,text,text,uuid,text,integer']])for(const r of ['anon','authenticated'])
    assert.equal((await db.query(`select has_function_privilege($1,$2,'execute') p`,[r,`public.${f}(${a})`])).rows[0].p,false)});
await ok('TPV: los puntos viajan como descuento y las cuentas cuadran',()=>{
  const base={ref:'R1',currency:'EUR',paidAt:'2026-12-30T12:00:00Z',locationId:'centro',totalMinor:1050,quote:{mode:'delivery',lines:[{kind:'item',id:'arroz',name:'Arroz',qty:1,unitMinor:1800,totalMinor:1800}],breakdown:{itemsMinor:1800,discountMinor:0,pointsMinor:1000,deliveryMinor:250,totalMinor:1050}}};
  const v=buildSale(base,{'item:arroz':'A1',arroz:'A1',[ENVIO]:'ENV'});assert.notEqual(v.reason,'total');if(v.ok)assert.equal(v.job.discountMinor,1000);else assert.equal(v.reason,'codes');
  assert.equal(buildSale({...base,totalMinor:2050}).reason,'total','si no cuadran, no se manda')});
console.log(`${n} comprobaciones`);process.exit(0);
