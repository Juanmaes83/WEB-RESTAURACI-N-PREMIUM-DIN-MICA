import test from 'node:test';
import assert from 'node:assert/strict';
import {timeline} from '../engine.mjs';
test('Solo contenido autorizado de la sede, por fecha',()=>{
 const m={id:1,es:'x',en:'x',image:'https://example.invalid/x',place:'A',capturedAt:'2026-01-01',consent:true,restaurantId:'A'};
 const next={...m,id:2,capturedAt:'2026-01-02'};
 const bad=[{withdrawn:true},{deleted:true},{restaurantId:'B'},{consent:false},{capturedAt:'x'}].map(x=>({...m,...x}));
 assert.deepEqual(timeline([m,...bad,next],'A'),[next,m]);
});
