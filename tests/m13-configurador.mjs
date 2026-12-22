/* M13 · configurador «monta tu plato» — modelo. node tests/m13-configurador.mjs (sin navegador, datos ficticios) */
import assert from 'node:assert/strict';
import * as K from '../commerce/configurator.mjs';
import * as A from '../commerce/allergens.mjs';
import * as M04 from '../commerce/menu-draft.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';

let n=0;const t=(name,fn)=>{fn();n++;console.log('PASS',name)};
const tpl=K.normalizeTemplate(PASTA_DEMO);
const pick=(...xs)=>xs.map(x=>{const [stepId,optionId]=x.split('=');return {stepId,optionId}});
const ok=pick('base=espagueti','salsa=tomate','extras=albahaca');

t('la plantilla se normaliza: ids, mínimos y máximos dentro de lo posible, opciones repetidas fuera',()=>{
  const x=K.normalizeTemplate({id:'Pasta Casa',steps:[{id:'a',min:5,max:1,options:[{id:'x'},{id:'x'},{id:'y'}]},{id:'a',options:[{id:'z'}]},{id:'b',options:[]}]});
  assert.equal(x.id,'pasta-casa');assert.equal(x.steps.length,1);
  assert.deepEqual([x.steps[0].min,x.steps[0].max,x.steps[0].options.length],[2,2,2]);
  assert.equal(K.normalizeTemplate({id:'x',steps:[]}),null);
  assert.equal(K.normalizeTemplate({id:'x',steps:[{id:'a',options:[{id:'o',allergens:['Gluten','inventado','lácteos']}]}]}).steps[0].options[0].allergens.join(),'gluten,lacteos');
});

t('precio en vivo: base + suplementos; dos unidades el doble; la sugerencia suma solo si se acepta',()=>{
  const q=K.quote(tpl,ok,1);assert.equal(q.ok,true);assert.equal(q.unitMinor,900+0+0+100);
  assert.equal(K.quote(tpl,ok,2).totalMinor,2000);
  assert.equal(K.quote(tpl,ok,1,true).unitMinor,1000+tpl.suggestion.deltaMinor);
});

t('mínimos y máximos por paso: falta la base, demasiados extras',()=>{
  const a=K.quote(tpl,pick('salsa=tomate'));assert.equal(a.ok,false);assert.ok(a.errors.some(e=>e.code==='min'&&e.stepId==='base'));
  const b=K.quote(tpl,pick('base=espagueti','salsa=tomate','extras=albahaca','extras=parmesano','extras=guindilla','extras=bacon'));
  assert.ok(b.errors.some(e=>e.code==='max'&&e.stepId==='extras'));assert.equal(b.unitMinor,null);
});

t('alérgenos del conjunto: entran por un extra y se recalculan con cada elección',()=>{
  assert.deepEqual(K.allergens(tpl,ok).list,['gluten']);
  assert.deepEqual(K.allergens(tpl,pick('base=espagueti','salsa=carbonara','extras=parmesano')).list,['gluten','huevos','lacteos']);
  assert.deepEqual(K.allergens(tpl,pick('base=sin-gluten','salsa=tomate')).list,[]);
});

t('alérgeno sin confirmar por el local: el conjunto sale «pendiente», nunca «sin alérgenos»',()=>{
  const a=K.allergens(tpl,pick('base=espagueti','salsa=pesto'));
  assert.equal(a.status,'pending');assert.deepEqual(a.pending,['Pesto de la casa']);
  assert.equal(K.allergens(tpl,ok).status,'confirmed');
});

t('agotado en mitad del servicio: no se ofrece y, si llega igual, no se cobra',()=>{
  const x=K.normalizeTemplate({...PASTA_DEMO,steps:PASTA_DEMO.steps.map(s=>s.id!=='salsa'?s:{...s,options:s.options.map(o=>o.id==='tomate'?{...o,soldOut:true}:o)})});
  assert.ok(!K.available(x,[],'salsa').some(o=>o.id==='tomate'));
  const q=K.quote(x,ok);assert.equal(q.ok,false);assert.ok(q.errors.some(e=>e.code==='sold-out'));
});

t('combinación que cocina prohíbe (en los dos sentidos): no se ofrece y se rechaza',()=>{
  assert.ok(!K.available(tpl,pick('salsa=carbonara'),'base').some(o=>o.id==='sin-gluten'));
  assert.ok(!K.available(tpl,pick('base=sin-gluten'),'salsa').some(o=>o.id==='carbonara'));
  const q=K.quote(tpl,pick('base=sin-gluten','salsa=carbonara'));
  assert.equal(q.ok,false);assert.equal(q.errors.filter(e=>e.code==='incompatible').length,1);
});

t('la línea de pedido es estable (mismo plato, misma clave) y cocina la lee sin ambigüedad',()=>{
  const l1=K.configLine(tpl,ok,2,true),l2=K.configLine(tpl,[...ok].reverse(),2,true);
  assert.equal(l1.key,l2.key);assert.equal(l1.type,'config');assert.equal(l1.suggestion,true);
  const k=K.kitchenText(tpl,l1);
  assert.match(k,/^2 × Monta tu pasta/);assert.match(k,/Pasta: Espaguetis/);assert.match(k,/Salsa: Tomate y albahaca/);
  assert.match(k,/Extras: Albahaca fresca/);assert.match(k,/Acompañamiento: /);assert.match(k,/Alérgenos: Gluten/);
  assert.doesNotMatch(K.kitchenText(tpl,K.configLine(tpl,pick('base=espagueti','salsa=pesto'))),/Alérgenos: ninguno declarado$/m);
});

t('el servidor revalida: precio del navegador ignorado, plantilla antigua rechazada',()=>{
  const v=K.validateLine(tpl,{...K.configLine(tpl,ok,1),unitMinor:1});
  assert.equal(v.ok,true);assert.equal(v.unitMinor,1000);
  assert.equal(K.validateLine(tpl,{...K.configLine(tpl,ok,1),revision:tpl.revision-1}).reason,'stale');
  assert.equal(K.validateLine(tpl,{...K.configLine(tpl,ok,1),v:9}).reason,'version');
  assert.equal(K.validateLine(tpl,K.configLine(tpl,pick('salsa=tomate'))).reason,'selection');
});

t('una sola lista de los 14 alérgenos: M13 y M04 usan la de commerce/allergens.mjs, inmutable',()=>{
  assert.equal(A.ALLERGEN_KEYS.length,14);assert.equal(new Set(A.ALLERGEN_KEYS).size,14);
  assert.equal(K.ALLERGENS,A.ALLERGEN_KEYS);assert.equal(K.ALLERGEN_LABELS,A.ALLERGEN_LABELS);assert.equal(M04.EU_ALLERGENS,A.ALLERGEN_LIST);
  assert.ok(Object.isFrozen(A.ALLERGEN_KEYS)&&Object.isFrozen(A.ALLERGEN_LABELS)&&A.ALLERGEN_LIST.every(Object.isFrozen));
  assert.deepEqual(A.ALLERGEN_KEYS,['gluten','crustaceos','huevos','pescado','cacahuetes','soja','lacteos','frutos-secos','apio','mostaza','sesamo','sulfitos','altramuces','moluscos'],'las claves no se renombran: están en datos guardados');
  assert.equal(A.allergenLabel('frutos-secos'),'Frutos de cáscara');assert.equal(A.allergenLabel('inventado'),'');assert.equal(A.isAllergen('soja'),true);
});
console.log(`m13-configurador: ${n}/${n} PASS`);
