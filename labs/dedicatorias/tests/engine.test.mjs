import test from 'node:test';
import assert from 'node:assert/strict';
import {point,draft} from '../engine.mjs';
test('Coordenadas relativas, límite y deshacer',()=>{
 const b=draft();
 b.strokes.push([point(50,90,{left:0,top:10,width:100,height:40})],[]);
 b.undo();assert.deepEqual(b.strokes,[[[.5,1]]]);
 b.clear();assert.deepEqual(b.strokes,[]);
});
