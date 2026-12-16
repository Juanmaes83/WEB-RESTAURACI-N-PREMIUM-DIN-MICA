import assert from 'node:assert/strict';
import {describe} from '../restaurant-special.mjs';
const plan={id:'arroz',zone:'Europe/Madrid',start:'2026-07-14T13:00',end:'2026-07-14T16:00',restock:'2026-07-14T15:00'};
const check=(time,expected,off=[])=>assert.equal(describe(plan,off,new Date('2026-07-14T'+time+'Z')),expected);
check('10:59','Antes');
check('11:00','En franja');
check('12:59','En franja · Agotado',['arroz']);
check('13:00','En franja · Agotado · Revisar reposición',['arroz']);
check('14:00','Finalizado');
assert.equal(describe({...plan,zone:'Atlantic/Canary'},[],new Date('2026-07-14T11:00Z')),'Antes');
for(const invalid of [{zone:'zona falsa'},{end:plan.start},{start:'2026-02-30T12:00'}])
  assert.throws(()=>describe({...plan,...invalid},[]),RangeError);
console.log('PASS 9 casos de horarios, agotado, zonas y errores');
