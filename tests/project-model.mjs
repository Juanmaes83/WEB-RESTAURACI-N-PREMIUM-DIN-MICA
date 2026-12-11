import assert from 'node:assert/strict';
import Model from '../project-model.js';

const legacy={
  id:'restaurant-class4',
  schemaVersion:4,
  status:'draft',
  brand:{name:'LÚMINA',accent:'#d8ff4f'},
  hero:{line1:'LÚMINA'},
  visit:{bookingUrl:'https://example.test/book'},
  media:{hero:{type:'image',url:'https://cdn.test/hero.webp'}},
  dishes:[{id:'dish-01',name:'Gamba roja',enabled:true}],
  motion:{orbitalStyle:'elegant'},
  memories:{enabled:false},
  beverages:{enabled:false},
  anatomy:{enabled:false},
  scrollTraveler:{enabled:true},
  customExtension:{keep:true}
};

const migrated=Model.migrate(legacy);
assert.equal(migrated.schemaVersion,5);
assert.equal(migrated.format,'restaurant-project');
assert.equal(migrated.projectId,'restaurant-class4');
assert.equal(migrated.content.hero.line1,'LÚMINA');
assert.equal(migrated.menu.dishes[0].id,'dish-01');
assert.equal(migrated.modules.memories.enabled,false);
assert.equal(migrated.motion.scrollTraveler.enabled,true);
assert.deepEqual(migrated.extensions.customExtension,{keep:true});

const runtime=Model.toRuntime(migrated);
assert.equal(runtime.id,'restaurant-class4');
assert.equal(runtime.dishes.length,1);
assert.equal(runtime.hero.line1,'LÚMINA');
/* REGRESIÓN (#92): la app sólo lee config.* al cargar; lo que v5 guarda en motion, experiences y
   extensions tiene que volver a config, o se pierde al recargar (Scroll Traveler, motores, orbital…) */
assert.equal(runtime.config.scrollTraveler?.enabled,true);
assert.deepEqual(runtime.config.customExtension,{keep:true});
const withEngine=Model.toRuntime(Model.migrate({...legacy,pizzaSliceOrbit:{enabled:true,mode:'arc'},orbital:{style:'x'},locale:'es'}));
assert.deepEqual(withEngine.config.pizzaSliceOrbit,{enabled:true,mode:'arc'});
assert.deepEqual(withEngine.config.orbital,{style:'x'});
assert.equal(withEngine.config.locale,'es');
/* y un motor nunca configurado no aparece como objeto vacío que pise los valores por defecto */
assert.equal('dishStage' in withEngine.config,false);

const exported=Model.exportJSON(runtime,{exportedAt:'2026-09-21T00:00:00.000Z',now:'2026-09-21T00:00:00.000Z'});
const imported=Model.importJSON(exported,{now:'2026-09-21T00:00:00.000Z'});
assert.deepEqual(Model.semantic(imported),Model.semantic(runtime));

const oldV1=Model.migrate({schemaVersion:1,id:'old',brand:{name:'Old'},dishes:[]});
assert.equal(oldV1.schemaVersion,5);
assert.equal(oldV1.projectId,'old');

assert.throws(()=>Model.migrate({schemaVersion:6}),/Unsupported project schemaVersion/);
console.log('PROJECT_MODEL_PASS');
