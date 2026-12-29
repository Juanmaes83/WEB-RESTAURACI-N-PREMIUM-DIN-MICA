/* Envío al TPV: qué se manda (reglas puras). node tests/tpv-envio.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {build,buildSale,nextWait,jobKey,lineKey,ENVIO} from '../integrations/pos-out.mjs';
import {outEnabled,simulado,usable,alertMail,roundKey} from '../server/pos-out.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const line=(id,qty,unitMinor,o={})=>({kind:'item',id,name:id.toUpperCase(),qty,unitMinor,totalMinor:qty*unitMinor,...o});
const row=(lines,b={},o={})=>{const items=lines.reduce((s,l)=>s+l.totalMinor,0),d={deliveryMinor:0,discountMinor:0,...b};
  return {kind:'sale',seq:0,ref:'R1',currency:'EUR',paidAt:'2026-12-29T10:00:00Z',totalMinor:items+d.deliveryMinor-d.discountMinor,amountMinor:0,quote:{mode:'pickup',lines,breakdown:d,contact:{name:'Persona Ficticia',phone:'600000000'},address:{street:'Calle Falsa 1'}},...o}};
const M={products:{'01':'p1','02':'p2','90':'tpv:fuera'}};

await ok('las líneas van con el código del TPV y suman lo cobrado',()=>{
  const b=buildSale(row([line('p1',2,1200),line('p2',1,500)]),M);assert.equal(b.ok,true);
  assert.deepEqual(b.job.lines.map(l=>[l.code,l.qty,l.totalMinor]),[['01',2,2400],['02',1,500]]);
  assert.deepEqual([b.job.key,b.job.orderRef,b.job.totalMinor,b.job.payment],['R1','R1',2900,{method:'online',amountMinor:2900}]);
});
await ok('no viaja ningún dato del cliente',()=>{
  const s=JSON.stringify(buildSale(row([line('p1',1,1200)]),M).job);for(const x of ['Persona','600000000','Calle','contact','address'])assert.equal(s.includes(x),false,x);
});
await ok('sin código no se inventa: dice qué falta, una vez por producto',()=>{
  const b=buildSale(row([line('p9',1,100),line('p9',2,100),line('p1',1,1200)]),M);assert.deepEqual([b.ok,b.reason,b.missing],[false,'codes',[{key:'p9',name:'P9',options:[]}]]);
});
await ok('dos códigos para un plato (barra y terraza): pregunta; el elegido manda',()=>{
  const two={products:{B1:'p1',T1:'p1'}};assert.deepEqual(buildSale(row([line('p1',1,1200)]),two).missing[0].options,['B1','T1']);
  assert.equal(buildSale(row([line('p1',1,1200)]),{...two,sends:{p1:'T1'}}).job.lines[0].code,'T1');
});
await ok('menús, combos y reparto tienen su propio código, y las notas del menú van detrás',()=>{
  const l=[line('m',1,1500,{kind:'config',detail:['Primero: sopa']}),line('m',1,900,{kind:'combo'})];assert.deepEqual(l.map(lineKey),['config:m','combo:m']);
  const r=row(l,{deliveryMinor:250});assert.deepEqual(buildSale(r,M).missing.map(m=>m.key),['config:m','combo:m',ENVIO]);
  const j=buildSale(r,{sends:{'config:m':'50','combo:m':'51',[ENVIO]:'99'}}).job;assert.deepEqual(j.lines.map(x=>x.code),['50','51','99']);assert.deepEqual(j.lines[0].notes,['Primero: sopa']);assert.equal(j.totalMinor,2650);
});
await ok('el descuento va aparte y cuadra; si no cuadra, no se manda',()=>{
  const r=row([line('p1',1,1200)],{discountMinor:200});assert.deepEqual([buildSale(r,M).job.discountMinor,buildSale(r,M).job.totalMinor],[200,1000]);
  assert.equal(buildSale({...r,totalMinor:999},M).reason,'total');assert.equal(buildSale(row([{...line('p1',2,1200),totalMinor:2300}]),M).reason,'total');
  assert.equal(buildSale({...r,currency:'USD'},M).reason,'currency');assert.equal(buildSale({...r,quote:null},M).reason,'lines');
});
await ok('devolución: cada una con su clave y contra el tique de la venta',()=>{
  const r={kind:'refund',ref:'R1',seq:800,amountMinor:300,totalMinor:2900,saleExternalId:'T-7'};
  assert.deepEqual([jobKey(r),build(r).job.refundOf,build(r).job.full],['R1-dev-800','T-7',false]);assert.equal(build({...r,seq:2900,amountMinor:2900}).job.full,true);
  assert.equal(build({...r,saleExternalId:null}).reason,'sale-by-hand');assert.equal(build({...r,amountMinor:0}).reason,'total');
});
await ok('nombres internos de JavaScript no cuelan un código',()=>assert.equal(buildSale(row([line('constructor',1,100)]),{products:{},sends:{}}).reason,'codes'));
await ok('esperas crecientes, y al día lo mira una persona',()=>{assert.deepEqual([1,2,5,6,30].map(a=>nextWait(a,0)),[60,120,1800,3600,3600]);assert.equal(nextWait(1,86400),null)});
await ok('dormido por defecto; en Producción solo el local de la lista, y allí el ensayo no existe',async()=>{
  const A='11111111-2222-4333-8444-555555555555',B='22222222-3333-4444-8555-666666666666',e={VERCEL_ENV:'production',MODULES_BY_RESTAURANT:A+':tpv-envio'};assert.deepEqual([outEnabled(e,A),outEnabled(e,B),outEnabled(e)],[true,false,false]);
  assert.deepEqual(Object.keys(usable(e)),[]);assert.deepEqual(Object.keys(usable({VERCEL_ENV:'preview'})),['simulado']);
  assert.equal(outEnabled({}),false);assert.equal(outEnabled({TPV_ENVIO_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(outEnabled({TPV_ENVIO_TEST:'1',VERCEL_ENV:'preview'}),true);
  const a=await simulado.send({key:'R1'});assert.match(a.externalId,/^SIM-/);assert.deepEqual(await simulado.send({key:'R1'}),a);
});
await ok('correo al dueño: cuenta, no asusta, no lleva datos del cliente y escapa lo ajeno',()=>{
  const x=(ref,waiting,o={})=>({ref,kind:'sale',amountMinor:2900,waiting,...o}),m=alertMail({restaurantId:'r1',name:'Casa <b>\r\nBcc: x',items:[x('R1',false),x('R2',true,{kind:'refund',amountMinor:500})]},'https://demo.invalid');
  assert.match(m.subject,/^2 pedidos sin confirmar en tu TPV · Casa <b> Bcc: x$/);assert.match(m.text,/Devolución del pedido R2 · 5,00\s€\. Sigue esperando al TPV/);assert.match(m.text,/no los pases a mano, o habrá dos tiques/);assert.ok(m.html.includes('https://demo.invalid/?cloud=1&#38;restaurant=r1'));
  const one=alertMail({restaurantId:'r1',items:[x('<i>',false)]});assert.equal(one.subject,'Un pedido sin confirmar en tu TPV · tu restaurante');assert.ok(!one.html.includes('<i>'));assert.ok(!one.text.includes('dos tiques'));
  assert.match(alertMail({items:Array.from({length:14},(_,i)=>x('R'+i,true))}).text,/Y 4 más\./);
});
await ok('clave de la ronda: larga, exacta y obligatoria',()=>{const k='k'.repeat(32);assert.deepEqual([roundKey('Bearer '+k,k),roundKey(k,k),roundKey('Bearer '+k+'x',k),roundKey(undefined,k),roundKey('Bearer ',''),roundKey('Bearer undefined',undefined),roundKey('Bearer corta','corta')],[true,false,false,false,false,false,false])});
console.log(`PASS envío al TPV (reglas) · ${n}/${n}`);
