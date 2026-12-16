/* FS15 · libro de puntos del club (modelo y adaptador en memoria). node tests/fs15-rewards.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {memoryRewards,normalizeRules,pointsFor} from '../commerce/rewards.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
let clock=Date.parse('2026-12-16T21:00:00+01:00');const now=()=>clock;
const RULES=[{program:'club',version:1,minorPerPoint:100,rounding:'floor',expiryDays:365},
  {program:'club',version:2,minorPerPoint:100,rounding:'floor',expiryDays:30,maxPerEvent:200,excludeIds:['vino']}];
const SALE=[{id:'menu',totalMinor:4380},{id:'vino',totalMinor:1890}];

ok('reglas versionadas: céntimos elegibles, redondeo, tope y exclusiones',()=>{
  const r=normalizeRules(RULES[1]);
  assert.deepEqual(pointsFor(r,{lines:SALE}),{points:43,eligibleMinor:4380});
  assert.equal(pointsFor(normalizeRules({...RULES[1],rounding:'round'}),{lines:[{id:'x',totalMinor:4350}]}).points,44);
  assert.equal(pointsFor(r,{lines:[{id:'x',totalMinor:99999}]}).points,200);
});

ok('una venta finalizada genera puntos una vez; el alta guarda la versión de las reglas',()=>{
  const c=memoryRewards({rules:RULES,now});
  assert.equal(c.earn('c1',{event:'sale:R1',lines:SALE}).points,43);
  const again=c.earn('c1',{event:'sale:R1',lines:SALE});assert.equal(again.repeat,true);assert.equal(again.points,0);
  assert.equal(c.balance('c1'),43);assert.equal(c.ledger()[0].rules,'club@2');
});

ok('una anulación compensa una vez (y una devolución parcial, en proporción)',()=>{
  const c=memoryRewards({rules:RULES,now});
  c.earn('c1',{event:'sale:R1',lines:SALE});
  assert.equal(c.reverse('c1',{event:'sale:R1',refundMinor:2190,saleMinor:4380}).points,-22);
  assert.equal(c.reverse('c1',{event:'sale:R1',refundMinor:2190,saleMinor:4380}).repeat,true);
  assert.equal(c.balance('c1'),21);
  assert.equal(c.reverse('c1',{event:'sale:NO',refundMinor:1,saleMinor:1}).reason,'no-earn');
});

ok('dos canjes a la vez no producen saldo negativo; repetir un canje no descuenta dos veces',()=>{
  const c=memoryRewards({rules:RULES,now});
  c.earn('c1',{event:'sale:R1',lines:SALE});                    /* 43 */
  const a=c.redeem('c1',{event:'redeem:A',points:30}),b=c.redeem('c1',{event:'redeem:B',points:30});
  assert.equal(a.ok,true);assert.equal(b.ok,false);assert.equal(b.reason,'balance');
  assert.equal(c.redeem('c1',{event:'redeem:A',points:30}).repeat,true);
  assert.equal(c.balance('c1'),13);assert.ok(c.balance('c1')>=0);
  assert.equal(c.redeem('c1',{event:'redeem:C',points:0}).reason,'points');
});

ok('caducidad: solo lo que queda de cada alta vencida, una vez',()=>{
  const c=memoryRewards({rules:RULES,now});
  c.earn('c1',{event:'sale:R1',lines:SALE});                    /* 43, caduca a 30 días */
  c.redeem('c1',{event:'redeem:A',points:10});
  clock+=31*864e5;
  assert.deepEqual(c.expire('c1'),{removed:33,balance:0});
  assert.deepEqual(c.expire('c1'),{removed:0,balance:0});
  clock-=31*864e5;
});

ok('el panel del cliente y el del local coinciden (los dos leen el libro)',()=>{
  const c=memoryRewards({rules:RULES,now});
  c.earn('c1',{event:'sale:R1',lines:SALE});c.earn('c2',{event:'sale:R2',lines:[{id:'menu',totalMinor:2190}]});
  c.redeem('c1',{event:'redeem:A',points:3});
  assert.equal(c.customerView('c1').balance,c.localView().c1);assert.equal(c.customerView('c2').balance,c.localView().c2);
  assert.equal(c.customerView('c1').moves.reduce((s,m)=>s+m.points,0),c.balance('c1'));
});

console.log(`PASS FS15 · club y recompensas (modelo en memoria) · ${n}/${n}`);
