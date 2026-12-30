import test from 'node:test';
import assert from 'node:assert/strict';
import {poster} from '../engine.mjs';
test('Cambio de día local, evento vencido y aforo externo',()=>{
 const e={id:'a',es:'a',en:'a',zona:'Europe/Madrid',fecha:'2030-07-13T22:15:00Z',programa:[],ids:[],estado:'proximo'};
 const now=new Date('2030-07-14T07:00:00Z');
 assert.equal(poster(e,now).state,'ahora');
 assert.equal(poster({...e,zona:'UTC'},now).state,'terminado');
 assert.equal(poster(e,new Date('2030-07-12')).state,'proximo');
 for(const estado of ['completo','terminado'])assert.equal(poster({...e,estado},now).active,false);
 assert.throws(()=>poster({...e,zona:'no-existe'}));
 assert.throws(()=>poster({...e,fecha:'2030-07-13T20:00'}));
});
import {allowed} from '../engine.mjs';
const ev={id:'a',es:'Jazz',en:'Jazz',zona:'Europe/Madrid',fecha:'2026-03-28T22:00:00+01:00',estado:'proximo',programa:[],ids:[]};
test('Fiesta, fin explícito, cierre local de primavera y otoño',()=>{
 const state=(now,event=ev)=>poster(event,new Date(now)).state;
 const fixed={...ev,fin:'2026-03-29T01:00+01:00'};
 assert.equal(state('2026-03-27T12:00Z'),'proximo');
 assert.equal(state('2026-03-28T20:59Z'),'hoy');
 assert.equal(state('2026-03-28T21:00Z',fixed),'ahora');
 assert.equal(state('2026-03-28T23:30Z',fixed),'ahora');
 assert.equal(state('2026-03-29T00:00Z',fixed),'terminado');
 assert.equal(state('2026-03-29T03:59Z'),'ahora');
 assert.equal(state('2026-03-29T04:00Z'),'terminado');
 const october={...ev,fecha:'2026-10-24T22:00+02:00'};
 assert.equal(state('2026-10-25T04:59Z',october),'ahora');
 assert.equal(state('2026-10-25T05:00Z',october),'terminado');
 assert.throws(()=>poster({...ev,fin:'2026-03-28T18:00Z'}));
 assert.throws(()=>poster({...ev,fin:'2026-03-29T01:00'}));
});
test('Las acciones respetan las restricciones de la casa',()=>{
 const list=[{id:'reservar'},{id:'avisar',siCompleto:true}];
 assert.deepEqual(allowed(list,'completo'),[list[1]]);
 assert.deepEqual(allowed(list,'terminado'),[]);
 assert.deepEqual(allowed(list,'ahora'),list);
});
test('La zona se explica solo si difiere de la del visitante',()=>{
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const other=local==='Europe/Madrid'?'America/Lima':'Europe/Madrid';
 assert.equal(poster({...ev,zona:local}).hint,'');
 assert.match(poster({...ev,zona:other}).hint,/^hora de (Lima|Madrid)$/);
});
