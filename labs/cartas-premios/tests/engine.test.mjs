import test from 'node:test';
import assert from 'node:assert/strict';
import {reveal} from '../engine.mjs';
test('Solo presenta un resultado confirmado de la sede',()=>{
 const r={id:'a',restaurantId:'R',dishId:'d',authorized:true},m=[{id:'d'}];
 for(const receipt of [null,{}, {...r,id:''},{...r,revoked:true},{...r,authorized:false},{...r,restaurantId:'B'}])
   assert.equal(reveal(receipt,'R',m),null);
 assert.equal(reveal(r,'R',m),m[0]);
 assert.equal(reveal(r,'R',[]),null);
});
