import test from 'node:test';
import assert from 'node:assert/strict';
import {poster} from '../engine.mjs';
test('Cambio de día local, evento vencido y aforo externo',()=>{
 const e={id:'a',es:'a',en:'a',zona:'Europe/Madrid',fecha:'2030-07-13T22:15:00Z',programa:[],ids:[],estado:'proximo'};
 const now=new Date('2030-07-14T01:00:00Z');
 assert.equal(poster(e,now).state,'hoy');
 assert.equal(poster({...e,zona:'UTC'},now).state,'terminado');
 assert.equal(poster(e,new Date('2030-07-12')).state,'proximo');
 for(const estado of ['completo','terminado'])assert.equal(poster({...e,estado},now).active,false);
 assert.throws(()=>poster({...e,zona:'no-existe'}));
 assert.throws(()=>poster({...e,fecha:'2030-07-13T20:00'}));
});
