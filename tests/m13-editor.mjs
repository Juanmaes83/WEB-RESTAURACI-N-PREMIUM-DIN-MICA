/* M13 · editor de plantillas (23/12) — modelo puro. node tests/m13-editor.mjs — datos ficticios, sin red. */
import assert from 'node:assert/strict';
import * as E from '../commerce/configurator-edit.mjs';
import * as K from '../commerce/configurator.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};

ok('euros como los escribe un local: «1,50», «2», «+0,5 €», vacío = 0; lo raro, null',()=>{
  assert.deepEqual(['1,50','2','+0,5 €','','9.95','abc','-1','1,555'].map(E.eurosToMinor),[150,200,50,0,995,null,null,null]);
  assert.equal(E.minorToEuros(1550),'15,50');
});

ok('plantilla nueva: errores en español que dicen dónde y qué falta; no se guarda',()=>{
  const t=E.blankTemplate([]);
  const r=E.commit([],t);assert.equal(r.ok,false);
  assert.deepEqual(r.errors.map(e=>e.text),['En «Base», la opción 1 no tiene nombre.']);
  t.name='';t.steps[0].min=2;
  const e=E.editErrors(t).map(x=>x.text);
  assert.ok(e.includes('Ponle nombre al plato.'));
  assert.ok(e.includes('En «Base», el mínimo (2) es mayor que el máximo (1).'));
  assert.ok(e.some(x=>/hay que elegir 2 y solo queda 1 sin agotar/.test(x)));
});

ok('ids desde el texto la primera vez, únicos, y estables aunque se renombre la opción',()=>{
  const t=E.blankTemplate([]);t.name='Monta tu bowl';t.baseMinor=800;
  t.steps[0].label='Base';t.steps[0].options[0].label='Arroz';
  t.steps[0].options.push({...E.blankOption(),label:'Quinoa',deltaMinor:100});
  t.steps.push({...E.blankStep(),label:'Salsa',options:[{...E.blankOption(),label:'Arroz'}]});
  assert.equal(E.commit([],t).ok,false,'«Arroz» repetida en dos pasos');
  t.steps[1].options[0].label='Yogur';
  const r=E.commit([],t);assert.equal(r.ok,true);
  assert.deepEqual(r.template.steps.map(s=>[s.id,s.options.map(o=>o.id)]),[['base',['arroz','quinoa']],['salsa',['yogur']]]);
  const d=E.clone(r.template);d.steps[0].options[0].label='Arroz integral';
  const r2=E.commit(r.templates,d);
  assert.equal(r2.template.steps[0].options[0].id,'arroz');assert.equal(r2.template.steps[0].options[0].label,'Arroz integral');
  assert.equal(r2.template.revision,2,'cambia → sube la revisión');
  const r3=E.commit(r2.templates,E.clone(r2.template));assert.equal(r3.changed,false);assert.equal(r3.template.revision,2,'sin cambios, misma revisión');
});

ok('la plantilla guardada vale para el configurador, la bolsa y el servidor (misma función de precio)',()=>{
  const r=E.commit([],E.clone(PASTA_DEMO));assert.equal(r.ok,true);
  const t=r.template;
  const q=K.quote(t,[{stepId:'base',optionId:'rigatoni'},{stepId:'salsa',optionId:'carbonara'}],1,false);
  assert.equal(q.unitMinor,1150);
  assert.deepEqual(K.templatesFrom({modules:{configurator:{enabled:true,templates:r.templates}}}).map(x=>x.id),['monta-tu-pasta']);
  assert.equal(E.fromMinor(t),900);
  assert.deepEqual(E.possibleAllergens(t),['Gluten','Huevos','Lácteos','Frutos de cáscara']);
  assert.match(E.editWarnings(t)[0],/Pesto de la casa/);
});

ok('un cambio de precio sube la revisión: la línea vieja de la bolsa se rehace con el precio nuevo',()=>{
  const a=E.commit([],E.clone(PASTA_DEMO));
  const line=K.configLine(a.template,[{stepId:'base',optionId:'espagueti'},{stepId:'salsa',optionId:'carbonara'}]);
  const d=E.clone(a.template);d.steps[1].options[1].deltaMinor=300;
  const b=E.commit(a.templates,d);assert.equal(b.template.revision,2);
  const v=K.revalidate(b.template,line);assert.equal(v.ok,true);assert.equal(v.unitMinor,1200);assert.equal(v.line.revision,2);
});

ok('quitar una plantilla deja las demás; una agotada no se puede pedir si el paso obligatorio se queda sin opciones',()=>{
  const a=E.commit([],E.clone(PASTA_DEMO));
  const t2=E.blankTemplate(['monta-tu-pasta']);t2.steps[0].options[0].label='Ternera';
  const b=E.commit(a.templates,t2);assert.equal(b.templates.length,2);
  assert.deepEqual(E.removeTemplate(b.templates,'monta-tu-pasta').map(t=>t.id),[b.template.id]);
  const d=E.clone(t2);d.steps[0].options[0].soldOut=true;
  assert.ok(E.editErrors(d).some(e=>/nadie podría pedirlo/.test(e.text)));
});

console.log(`m13-editor: ${n}/${n} PASS`);
