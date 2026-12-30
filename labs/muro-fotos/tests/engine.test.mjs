import test from 'node:test';
import assert from 'node:assert/strict';
import {gallery} from '../engine.mjs';
test('Filtra antes de ordenar y cargar',()=>{
 const a={restaurantId:'A',es:'uno',en:'one',status:'approved',image:'/x',order:2};
 const b={...a,order:1};
 const bad=[{withdrawn:true},{deleted:true},{status:'pending'},{restaurantId:'B'},{es:''},{image:'javascript:0'}].map(x=>({...a,...x}));
 const get=p=>gallery(p,'A','https://local.test');
 assert.deepEqual(get(bad),[]);
 assert.deepEqual(get([a,...bad,b]),[b,a]);
});
