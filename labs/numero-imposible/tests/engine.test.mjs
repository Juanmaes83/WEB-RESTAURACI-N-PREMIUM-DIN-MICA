import test from 'node:test';
import assert from 'node:assert/strict';
import {compute1089} from '../engine.mjs';
test('000–999: 900 válidas y 100 extremos iguales',()=>{
  let ok=0;
  for(let n=0;n<1000;n++){
    const seed=String(n).padStart(3,'0'),r=compute1089(seed);
    assert.equal(r.ok,seed[0]!==seed[2]);
    if(!r.ok)continue;
    ok++;
    assert.equal(r.finalResult,1089);
    assert.equal(r.difference,99*Math.abs(Number(seed[0])-Number(seed[2])));
    assert.equal(r.differencePadded.length,3);
  }
  assert.equal(ok,900);
});
test('Ceros y formatos inválidos',()=>{
  assert.equal(compute1089('001').steps[3].expression,'099 + 990');
  for(const s of ['','01','0123','1.2','1a23',null,123,' 123'])assert.equal(compute1089(s).ok,false);
});
