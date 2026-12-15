/* Ficha 37 · Apertura, cierre y averías — modelo puro.  node tests/operations-37.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const O=createRequire(import.meta.url)('../restaurant-operations.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const D='2026-12-15';
let c=O.normalize({});
ok('tareas por defecto con responsable',()=>{assert.ok(c.tasks.length>=4);assert.ok(c.tasks.every(t=>t.owner))});
ok('cierre incompleto identifica tarea y responsable',()=>{
  const s=O.shiftStatus(c,D,'cierre');assert.equal(s.complete,false);
  assert.deepEqual(s.missing.map(m=>[m.label,m.owner]),[['Fuegos y gas cerrados','Jefe de cocina'],['Caja cuadrada','Encargado de sala'],['Alarma conectada','Encargado de sala']]);
});
ok('marcar sin evidencia no basta si la pide',()=>{
  const c2=O.mark(c,D,'cierre','ci-caja','');
  const m=O.shiftStatus(c2,D,'cierre').missing.find(x=>x.id==='ci-caja');assert.equal(m.reason,'falta la evidencia');
});
ok('con todo marcado y evidencias, cierre completo',()=>{
  let c2=O.mark(c,D,'cierre','ci-fuegos','gas cerrado 23:40');c2=O.mark(c2,D,'cierre','ci-caja','cuadra');c2=O.mark(c2,D,'cierre','ci-alarma','');
  assert.equal(O.shiftStatus(c2,D,'cierre').complete,true);
  assert.equal(O.shiftStatus(O.unmark(c2,D,'cierre','ci-alarma'),D,'cierre').complete,false);
});
ok('incidencia vencida avisa; resolverla detiene el aviso',()=>{
  let c2=O.addIncident(c,{title:'Lavavajillas pierde agua',owner:'Jefe de cocina',due:'2026-12-14'},Date.parse('2026-12-13T10:00'));
  const al=O.alerts(c2,D);assert.equal(al.length,1);assert.match(al[0].text,/Lavavajillas.*Jefe de cocina.*2026-12-14/);
  c2=O.resolve(c2,c2.incidents[0].id);assert.deepEqual(O.alerts(c2,D),[]);
  assert.equal(c2.incidents[0].status,'resuelta');
});
ok('incidencia en plazo no avisa',()=>assert.deepEqual(O.alerts(O.addIncident(c,{title:'Grifo',due:'2026-12-20'}),D),[]));
ok('aviso del cierre de ayer incompleto',()=>{
  const al=O.alerts(c,D,{closeOf:'2026-12-14'});assert.equal(al.filter(a=>a.kind==='cierre').length,3);
});
ok('el historial de turnos se recorta a 60 días',()=>{
  let c2=O.mark(c,'2026-09-01','cierre','ci-caja','x');c2=O.mark(c2,D,'cierre','ci-caja','y');
  assert.deepEqual(Object.keys(O.prune(c2,D).runs),[`${D}:cierre`]);
});
console.log(`PASS ficha 37 · modelo de turnos · ${n}/${n}`);
