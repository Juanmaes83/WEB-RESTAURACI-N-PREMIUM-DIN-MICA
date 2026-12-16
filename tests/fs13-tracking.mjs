/* FS13 · contrato de seguimiento del cliente (adaptador en memoria). node tests/fs13-tracking.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {memoryTracking,advance,steps,fetchWithFallback} from '../commerce/tracking.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
let clock=Date.parse('2026-12-16T21:00:00+01:00');const now=()=>clock;
const mk=()=>memoryTracking({secret:'secreto-de-prueba',now});
const ORDER=(ref,o={})=>({ref,ownerId:'c-a',mode:'pickup',createdAt:new Date(clock).toISOString(),currency:'EUR',totalMinor:3880,
  lines:[{name:'Menú del día',qty:2,unitMinor:2190}],...o});
const A={kind:'customer',userId:'c-a'},B={kind:'customer',userId:'c-b'};

await ok('recogida termina en «Recogido» y no muestra reparto; el reparto sí',()=>{
  assert.deepEqual(steps('pickup').at(-1),'picked_up');assert.equal(steps('pickup').includes('out_for_delivery'),false);
  assert.deepEqual(steps('delivery').slice(-2),['out_for_delivery','delivered']);
});

await ok('eventos fuera de orden no hacen retroceder; cancelado es final; entregado no se cancela',()=>{
  assert.equal(advance('delivered','preparing','delivery'),'delivered');
  assert.equal(advance('ready','accepted','pickup'),'ready');
  assert.equal(advance('preparing','cancelled','pickup'),'cancelled');
  assert.equal(advance('cancelled','ready','pickup'),'cancelled');
  assert.equal(advance('delivered','cancelled','delivery'),'delivered');
  assert.equal(advance('ready','out_for_delivery','pickup'),'ready');            /* paso de otra modalidad */
});

await ok('el cliente B no consulta la orden de A: misma respuesta que una inexistente',async()=>{
  const t=mk();t.record(ORDER('RA1'));
  assert.equal((await t.view(A,'RA1')).status,200);
  const b=await t.view(B,'RA1'),none=await t.view(B,'NOEXISTE');
  assert.deepEqual(b,none);assert.equal(b.status,404);
  assert.equal((await t.view({kind:'anon'},'RA1')).status,404);
});

await ok('recargar mantiene el progreso; si cambia la carta, el pedido conserva nombre y precio contratados',async()=>{
  const t=mk();const o=ORDER('RA2');t.record(o);
  t.event('RA2',{seq:1,status:'accepted'});t.event('RA2',{seq:2,status:'preparing'});
  o.lines[0].name='Menú nuevo';o.lines[0].unitMinor=2590;                    /* la carta cambia después */
  const v=(await t.view(A,'RA2')).order;
  assert.equal(v.status,'preparing');assert.equal(v.label,'Preparando');
  assert.deepEqual(v.progress.steps.filter(s=>s.done).map(s=>s.id),['received','accepted','preparing']);
  assert.deepEqual(v.lines,[{name:'Menú del día',qty:2,unitMinor:2190}]);assert.equal(v.totalMinor,3880);
});

await ok('invitado: enlace firmado, de corta duración y revocable; el token no lleva datos personales',async()=>{
  const t=mk();t.record(ORDER('RG1',{ownerId:null}));
  const tok=await t.guestToken('RG1');
  assert.equal((await t.view({token:tok},'RG1')).status,200);
  assert.equal(/Menú|3880|c-a|ficticio/.test(atob(tok.split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))),false);
  assert.equal((await t.view({token:tok},'OTRO')).status,404);                            /* no sirve para otro pedido */
  const bad=tok.slice(0,-2)+(tok.endsWith('A')?'BB':'AA');
  assert.equal((await t.view({token:bad},'RG1')).status,404);
  clock+=2*3600e3+1;assert.equal((await t.view({token:tok},'RG1')).status,404);clock-=2*3600e3+1;
  t.revokeGuest('RG1');assert.equal((await t.view({token:tok},'RG1')).status,404);
  assert.equal((await t.view({token:await t.guestToken('RG1')},'RG1')).status,200);
});

await ok('notificaciones: solo con canal disponible y consentimiento para ese canal',()=>{
  const t=mk();t.record(ORDER('RN1',{consents:{email:true,whatsapp:false}}));
  assert.equal(t.notify('RN1','email',{available:['email']}).ok,true);
  assert.equal(t.notify('RN1','whatsapp',{available:['email','whatsapp']}).reason,'consent');
  assert.equal(t.notify('RN1','sms',{available:['email']}).reason,'channel');
  assert.equal(t.sent().length,1);
});

await ok('sin conexión: se ve la última actualización con su hora y se puede reintentar',async()=>{
  const t=mk();t.record(ORDER('RC1'));const cache={};
  const r1=await fetchWithFallback(()=>t.view(A,'RC1'),cache);assert.equal(r1.offline,false);
  const r2=await fetchWithFallback(async()=>{throw new Error('sin red')},cache);
  assert.equal(r2.offline,true);assert.equal(r2.retry,true);assert.equal(r2.order.ref,'RC1');assert.equal(r2.lastUpdate,r1.order.updatedAt);
  const r3=await fetchWithFallback(async()=>{throw new Error('sin red')},{});
  assert.equal(r3.ok,false);assert.equal(r3.retry,true);
});

console.log(`PASS FS13 · seguimiento del cliente (contrato en memoria) · ${n}/${n}`);
