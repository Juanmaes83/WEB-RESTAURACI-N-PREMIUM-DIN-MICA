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
