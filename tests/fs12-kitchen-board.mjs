/* FS12 · contrato de la bandeja de pedidos (adaptador en memoria). node tests/fs12-kitchen-board.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {memoryBoard,prepLines,businessDate,project} from '../commerce/kitchen-board.mjs';
import {normalizeSites} from '../commerce/locations.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
let clock=Date.parse('2026-12-16T21:00:00+01:00');const now=()=>clock;
const SITES=normalizeSites([{id:'centro',timezone:'Europe/Madrid'},{id:'puerto',timezone:'Europe/Madrid'},{id:'canarias',timezone:'Atlantic/Canary'}]);
const T=clock;
const manager={kind:'staff',userId:'u-man',orgId:'org-a',roles:{centro:'manager'},mfaAt:T};
const manager2={kind:'staff',userId:'u-man2',orgId:'org-a',roles:{centro:'manager'},mfaAt:T};
const kitchen={kind:'staff',userId:'u-k',orgId:'org-a',roles:{centro:'kitchen'}};
const kitchenPuerto={kind:'staff',userId:'u-kp',orgId:'org-a',roles:{puerto:'kitchen'}};
const other={kind:'staff',userId:'u-x',orgId:'org-b',roles:{'*':'owner'},mfaAt:T};
const ORDER=(id,o={})=>({id,ref:'R'+id.toUpperCase(),locationId:'centro',mode:'pickup',totalMinor:4380,currency:'EUR',
  createdAt:new Date(clock).toISOString(),promisedAt:new Date(clock+30*60000).toISOString(),
  contact:{name:'Cliente ficticio',phone:'600000000',email:'ficticio@example.invalid'},
  lines:[{kind:'combo',id:'menu-1',name:'Menú del día',qty:2,choices:[{itemId:'p1',name:'Arroz'},{itemId:'b1',name:'Agua'}]},{kind:'item',id:'tarta',name:'Tarta',qty:1,note:'sin nueces'}],...o});
const mk=(o={})=>memoryBoard({orgId:'org-a',sites:SITES,now,...o});

ok('menús desglosados para preparar sin multiplicar el importe',()=>{
  const p=prepLines(ORDER('a').lines);
  assert.deepEqual(p.map(x=>[x.name,x.qty]),[['Arroz',2],['Agua',2],['Tarta',1]]);
  const b=mk();b.ingest(ORDER('a'));
  const r=b.list(manager,{locationId:'centro'}).rows[0];
  assert.equal(r.totalMinor,4380);assert.equal(r.prep.length,3);
});

ok('dos personas aceptan la misma orden: solo una transición persiste (409 a la otra)',()=>{
  const b=mk();b.ingest(ORDER('a'));
  const r1=b.transition(manager,'a',{expectedVersion:1,to:'accepted'});
  const r2=b.transition(manager2,'a',{expectedVersion:1,to:'accepted'});
  assert.equal(r1.status,200);assert.equal(r2.status,409);assert.equal(r2.version,2);
});

ok('cocina: cambia estados de su sede, no cancela, no ve contacto ni dirección completa',()=>{
  const b=mk();b.ingest(ORDER('a'));b.ingest(ORDER('d',{mode:'delivery',address:{street:'Calle Ficticia 1',postcode:'03001'}}));
  assert.equal(b.transition(kitchen,'a',{expectedVersion:1,to:'accepted'}).status,200);
  assert.equal(b.transition(kitchen,'a',{expectedVersion:2,to:'cancelled'}).status,403);
  const rows=b.list(kitchen,{locationId:'centro'}).rows;
  const s=JSON.stringify(rows);
  assert.equal(/ficticio@|600000000|Calle Ficticia|Cliente ficticio|totalMinor/.test(s),false);
  assert.equal(rows.find(r=>r.id==='d').postcode,'03001');
  assert.equal(rows.find(r=>r.id==='a').prep.find(p=>p.name==='Tarta').note,'sin nueces');
  assert.equal(b.list(kitchenPuerto,{locationId:'centro'}).status,403);
  assert.equal(b.transition(kitchenPuerto,'a',{expectedVersion:2,to:'preparing'}).status,403);
});

ok('otra organización por URL manipulada: 403',()=>{
  const b=mk();b.ingest(ORDER('a'));
  assert.equal(b.list(other,{locationId:'centro'}).reason,'other-org');
  assert.equal(b.transition(other,'a',{expectedVersion:1,to:'accepted'}).status,403);
});

ok('transiciones permitidas por modalidad; responsable cancela',()=>{
  const b=mk();b.ingest(ORDER('a'));b.ingest(ORDER('d',{mode:'delivery'}));b.ingest(ORDER('c'));
  assert.equal(b.transition(manager,'a',{expectedVersion:1,to:'ready'}).reason,'transition');
  for(const [v,to] of [[1,'accepted'],[2,'preparing'],[3,'ready']])assert.equal(b.transition(manager,'a',{expectedVersion:v,to}).status,200);
  assert.equal(b.transition(manager,'a',{expectedVersion:4,to:'out_for_delivery'}).reason,'transition');   /* recogida no se reparte */
  assert.equal(b.transition(manager,'a',{expectedVersion:4,to:'picked_up'}).status,200);
  for(const [v,to] of [[1,'accepted'],[2,'preparing'],[3,'ready']])b.transition(manager,'d',{expectedVersion:v,to});
  assert.equal(b.transition(manager,'d',{expectedVersion:4,to:'picked_up'}).reason,'transition');
  assert.equal(b.transition(manager,'c',{expectedVersion:1,to:'cancelled'}).status,200);
});

ok('fecha comercial en la hora de la sede (corte a las 05:00) y aviso de retraso',()=>{
  assert.equal(businessDate(Date.parse('2026-12-17T00:30:00+01:00'),'Europe/Madrid'),'2026-12-16');
  assert.equal(businessDate(Date.parse('2026-12-17T06:00:00+01:00'),'Europe/Madrid'),'2026-12-17');
  assert.equal(businessDate(Date.parse('2026-12-17T00:30:00+01:00'),'Atlantic/Canary'),'2026-12-16');
  const b=mk();b.ingest(ORDER('a',{promisedAt:new Date(clock-12*60000).toISOString()}));b.ingest(ORDER('z'));
  const rows=b.list(manager,{locationId:'centro'}).rows;
  assert.equal(rows[0].id,'a');assert.equal(rows[0].late,true);assert.equal(rows[0].lateMinutes,12);assert.equal(rows[1].late,false);
});

ok('búsqueda sin tildes por referencia o plato, y filtros',()=>{
  const b=mk();b.ingest(ORDER('a'));b.ingest(ORDER('b',{mode:'delivery',lines:[{kind:'item',id:'x',name:'Crème brûlée',qty:1}]}));
  assert.deepEqual(b.list(manager,{locationId:'centro',q:'creme'}).rows.map(r=>r.id),['b']);
  assert.deepEqual(b.list(manager,{locationId:'centro',q:'RA'}).rows.map(r=>r.id),['a']);
  assert.deepEqual(b.list(manager,{locationId:'centro',mode:'delivery'}).rows.map(r=>r.id),['b']);
});

ok('corte del tiempo real: recuperar desde el último evento confirmado, con hora de sincronización',()=>{
  const b=mk();b.ingest(ORDER('a'));
  const l=b.list(manager,{locationId:'centro'});
  b.transition(manager,'a',{expectedVersion:1,to:'accepted'});b.ingest(ORDER('b'));
  clock+=60000;
  const s=b.since(manager,'centro',l.lastSeq);
  assert.deepEqual(s.events.map(e=>e.type),['status','ingested']);assert.equal(s.syncedAt,new Date(clock).toISOString());
  assert.equal(b.since(kitchenPuerto,'centro',0).status,403);
});

ok('fallo del TPV: cola de reintento; reintentar no crea una segunda venta',()=>{
  const sales=[];let down=true;
  const b=mk({pos:(key,sale)=>{if(down)throw new Error('TPV sin conexión');if(sales.some(s=>s.key===key))throw new Error('duplicada');sales.push({key,...sale})}});
  b.ingest(ORDER('a'));
  assert.equal(b.posQueue().length,1);assert.equal(sales.length,0);
  down=false;assert.deepEqual(b.retryPos(),{retried:1,left:0});
  assert.equal(sales.length,1);
  assert.deepEqual(b.retryPos(),{retried:0,left:0});assert.equal(sales.length,1);
  assert.equal(b.ingest(ORDER('a')),false);                        /* el mismo evento de FS11 no entra dos veces */
});

console.log(`PASS FS12 · bandeja de pedidos (contrato en memoria) · ${n}/${n}`);
