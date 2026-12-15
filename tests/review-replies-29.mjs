/* Ficha 29 · Respuestas a reseñas — modelo puro.  node tests/review-replies-29.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const R=createRequire(import.meta.url)('../review-replies.js');
let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};

ok('reseña vacía → sin borrador',()=>{const d=R.draft('  ');assert.equal(d.text,'');assert.equal(d.checks[0].kind,'vacía')});
ok('5 estrellas → agradece, menciona el tema e invita a volver',()=>{
  const d=R.draft('El arroz estaba buenísimo y el camarero muy amable',{rating:5,signature:'Ana, de Lúmina'});
  assert.equal(d.sentiment,'positiva');assert.deepEqual(d.topics,['servicio','comida']);
  assert.match(d.text,/Muchas gracias/);assert.match(d.text,/verte de nuevo/);assert.match(d.text,/Ana, de Lúmina$/);
});
ok('1 estrella → disculpa, tema y vía de contacto sin datos personales',()=>{
  const d=R.draft('Esperamos 50 minutos y la comida llegó fría',{rating:1,signature:'Lúmina'});
  assert.equal(d.sentiment,'negativa');assert.match(d.text,/Sentimos/);assert.match(d.text,/espera/);
  assert.equal(R.personal(d.text).phones.length+R.personal(d.text).emails.length,0);
});
ok('tono formal',()=>assert.match(R.draft('Todo correcto',{rating:4,tone:'formal',signature:'Dirección'}).text,/^Estimado\/a cliente:/));
ok('sin firma → aviso que bloquea la aprobación',()=>{const d=R.draft('Genial',{rating:5});assert.ok(R.blocking(d.checks).some(c=>c.kind==='firma'))});
ok('un teléfono o correo en la respuesta bloquea',()=>{
  const c=R.checks('x','Llámanos al 600 123 456 o a hola@lumina.test','Lúmina');
  assert.ok(R.blocking(c).some(x=>x.kind==='datos'));
});
ok('datos de contacto en la reseña → aviso de no repetirlos',()=>assert.ok(R.checks('mi móvil 611 222 333','Gracias','L').some(c=>c.kind==='datos'&&!c.block)));
ok('importes o compensaciones → confirmar con el encargado (bloquea)',()=>assert.ok(R.blocking(R.checks('x','Te invitamos al postre','L')).some(c=>c.kind==='hechos')));
ok('la reseña nombra a alguien del equipo → aviso',()=>assert.ok(R.checks('El camarero Luis fue borde','Gracias','L').some(c=>/nombra a alguien/.test(c.msg))));
ok('siempre recuerda comprobar los hechos',()=>assert.ok(R.checks('a','b','c').some(c=>/Comprueba que lo que dice/.test(c.msg))));
ok('minutos de preparación con un decimal',()=>{assert.equal(R.minutes(0,90000),1.5);assert.equal(R.minutes(10,5),0)});
console.log(`PASS ficha 29 · modelo de respuestas · ${n}/${n}`);
