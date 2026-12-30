import test from 'node:test';
import assert from 'node:assert/strict';
import {game} from '../engine.mjs';
import {dishes} from '../menu.mjs';
const ids=dishes.map(x=>x.id);
test('Quick · 182 posiciones, barajas de 8 a 20, todas las respuestas inválidas',()=>{
  let checked=0;
  for(let size=8;size<=20;size++){
    const deck=ids.slice(0,size);
    for(const id of deck){
      const answers=[];
      let s=game(deck,'quick');
      while(!s.done){
        answers.push(s.group.includes(id));
        s=game(deck,'quick',answers);
      }
      assert.equal(s.result,id);checked++;
    }
    const rounds=game(deck,'quick').total;
    for(let n=0;n<2**rounds;n++){
      const answers=Array.from({length:rounds},(_,i)=>Boolean(n & (1<<i)));
      assert.equal(game(deck,'quick',answers).result,deck[n-1]??null);
    }
  }
  assert.equal(checked,182);
});
test('Clásico · 21 posiciones y las 27 secuencias posibles',()=>{
  for(const id of ids){
    const history=[];
    for(let i=0;i<3;i++){
      const s=game(ids,'classic',history);
      assert.equal(new Set(s.columns.flat()).size,21);
      history.push(s.columns.findIndex(c=>c.includes(id)));
    }
    assert.equal(game(ids,'classic',history).result,id);
  }
  const results=Array.from({length:27},(_,n)=>game(ids,'classic',[n%3,Math.floor(n/3)%3,Math.floor(n/9)]).result);
  assert.equal(results.filter(x=>x===null).length,6);
  assert.equal(new Set(results).size,22);
});
test('Sin repetidos, abuso de rondas ni mezcla de modos',()=>{
  for(const args of [[ids,'quick'],[ids.slice(1),'classic'],[ids,'unknown'],[ids,'classic',[3]],
    [[...ids.slice(0,7),ids[0]],'quick'],[ids,'classic',[0,0,0,0]],[ids.slice(0,8),'quick',[1]]])
    assert.throws(()=>game(...args));
});
