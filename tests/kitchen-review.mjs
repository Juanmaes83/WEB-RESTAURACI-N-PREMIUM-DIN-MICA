import {review,summary} from '../kitchen-review.mjs';
import assert from 'node:assert/strict';
const dessert={id:'postre',name:'Postre'};
assert.match(summary(dessert)[0],/Pendiente/);
const fields={approved:true,owner:'Piloto',contains:['Leche'],traces:['Soja'],diets:['Vegetariana']};
assert.throws(()=>review(dessert,fields));
const d={...dessert,ingredients:'Leche',allergens:'texto original'};
assert.throws(()=>review(d,{...fields,owner:' '}));
assert.throws(()=>review(d,{...fields,diets:['Leche']}));
const record=review(d,fields);
assert.equal(d.allergens,'texto original');
assert.equal(summary(d,record).some(line=>line.includes('Piloto')),false);
for(const field of ['ingredients','recipe','technique','allergens','name'])assert.match(summary({...d,[field]:'cambio'},record)[0],/Pendiente/);
console.log('PASS postre, clasificación, autor privado y cambios de receta');

for(const invalid of [{owner:' '},{date:123},{date:'ayer'},{traces:'Soja'},{diets:null},{contains:['desconocido']},{approved:'false'}]){
  assert.match(summary(d,{...record,...invalid})[0],/Pendiente/);
}
console.log('PASS 7 registros incompletos o dañados quedan pendientes');
