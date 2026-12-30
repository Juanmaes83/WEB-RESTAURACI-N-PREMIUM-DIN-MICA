import assert from 'node:assert/strict';
import {validarAccion,estadoEfectivo} from '../commerce/acciones.mjs';
const a={tipo:'sorteo',titulo:'Cena',locationId:'local-a',zona:'Europe/Madrid',inicio:'2027-10-31T02:30+02:00',
  fin:'2027-10-31T02:30+01:00',bases:'Mayores de edad',reglas:'Una entrada',premio:'Cena',unidades:1,suplentes:0,plazoHoras:48};
const now=Date.parse('2027-01-05T11:00Z');
const test=(data,promos=[])=>validarAccion({...a,...data},now,{activar:true,promos});
assert.ok(test({}).ok);
for(const inicio of ['2027-02-29T12:00+01:00','2027-03-28T02:30+01:00','2027-10-31T02:30','2027-10-31T02:30+00:00']){
  assert.equal(test({inicio}).reason,'hora');
}
for(const v of [{tipo:'otro'},{titulo:''},{zona:'X'},{locationId:''},{fin:a.inicio},{unidades:0},{suplentes:-1},{plazoHoras:1.2},{premio:''},{bases:''},{tipo:'concurso'}]){
  assert.equal(test(v).ok,false);
}
const jurado={criterios:[{nombre:'Originalidad',peso:6},{nombre:'Relación',peso:4}],miembros:['11111111-2222-4333-8444-555555555555']};
const concurso=x=>test({tipo:'concurso',criterios:'Originalidad',jurado:{...jurado,...x}});
assert.deepEqual(concurso().datos.jurado,jurado);
for(const x of [{miembros:[]},{miembros:['yo']},{criterios:[]},{criterios:[{nombre:'A',peso:9}]},{criterios:[{nombre:'A',peso:6.5},{nombre:'B',peso:3.5}]},
  {criterios:[{nombre:'A',peso:5},{nombre:'a',peso:5}]},{criterios:[{nombre:'a@b',peso:10}]}])assert.equal(concurso(x).reason,'jurado');
assert.equal(test({tipo:'concurso',criterios:'Originalidad'}).reason,'jurado');
const promo={tipo:'promo',codigo:'mesa 10',inicio:'2027-01-04T00:00+01:00',fin:'2027-01-11T00:00+01:00'};
const c={code:'MESA10',locationId:'local-a',from:'2027-01-04',until:'2027-01-10'};
assert.ok(test(promo,[c]).ok);
for(const list of [[],[c,c],[{...c,locationId:'local-b'}],[{...c,until:'2027-01-09'}]])assert.equal(test(promo,list).reason,'cupon');
assert.equal(test({...promo,fin:'2027-01-11T00:01+01:00'},[c]).reason,'cupon');
const estado=t=>estadoEfectivo({...a,estado:'programada'},t);
assert.equal(estado(now),'programada');
assert.equal(estado(Date.parse(a.inicio)),'activa');
assert.equal(estado(Date.parse(a.fin)),'cerrada');
assert.equal(estadoEfectivo({...a,estado:'cancelada'},now),'cancelada');
console.log('PASS Modelo · tres tipos, hora local, cambio de hora, cupón y estados');
// Lo que el dueño elige en el calendario (hora de su local) y lo que se guarda (con el desplazamiento escrito).
const {aLocal,aGuardar}=await import('../commerce/acciones-fechas.mjs'),madrid='Europe/Madrid';
assert.equal(aLocal('2098-01-01T10:00+01:00',madrid),'2098-01-01T10:00');
assert.equal(aGuardar('2098-01-01T10:00',madrid),'2098-01-01T10:00+01:00');
assert.equal(aGuardar('2098-07-01T10:00',madrid),'2098-07-01T10:00+02:00');
assert.equal(aGuardar('2027-01-01T10:00','Atlantic/Canary'),'2027-01-01T10:00+00:00');
assert.equal(aGuardar('2027-10-31T02:30',madrid),'2027-10-31T02:30+02:00','la hora repetida: la primera');
assert.equal(aGuardar('2027-10-31T02:30',madrid,'2027-10-31T02:30+01:00'),'2027-10-31T02:30+01:00','sin tocarla, se respeta la que había');
assert.equal(aGuardar('2027-03-28T02:30',madrid),'2027-03-28T02:30','la hora que no existe: el servidor la rechaza');
for(const mala of ['','ayer',null,'2027-13-40T10:00'])assert.equal(aGuardar(mala,madrid),'');
assert.equal(aLocal('ayer',madrid),'');
console.log('PASS Calendario · hora del local, cambio de hora en los dos sentidos y fechas vacías');
