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

/* REGRESIÓN (13/12/2026): editar → guardar → recargar, varias veces, como la app.
   El store guarda {config:<runtime>} y la app lee toRuntime(guardado).config. Desde 61f94e8 los
   espacios v5 (menu, content, format) se colaban en config con la copia ANTERIOR, y en el
   siguiente guardado ganaban a dishes/hero: las ediciones se perdían a partir de la 2.ª recarga. */
{
  const wrap=config=>({id:'restaurant-class4',schemaVersion:4,status:'draft',config});
  let config=Model.toRuntime(Model.normalize(wrap({...legacy,orbital:{style:'x'}}))).config;
  for(let i=1;i<=3;i++){
    config=JSON.parse(JSON.stringify(config));
    config.dishes[0].name='Plato '+i;config.hero.line1='Titular '+i;config.scrollTraveler={enabled:i%2===1};
    config=Model.toRuntime(Model.normalize(wrap(config))).config;
    assert.equal(config.dishes[0].name,'Plato '+i,`plato tras la recarga ${i}`);
    assert.equal(config.hero.line1,'Titular '+i,`titular tras la recarga ${i}`);
    assert.equal(config.scrollTraveler.enabled,i%2===1,`Scroll Traveler tras la recarga ${i}`);
    assert.deepEqual(config.orbital,{style:'x'},'las extensiones siguen volviendo (61f94e8)');
    for(const k of ['menu','content','format'])assert.equal(k in config,false,`config no lleva el espacio v5 «${k}» (recarga ${i})`);
  }
  /* cada valor que el config lleva dos veces se guarda por la ruta que edita la app */
  const J=o=>JSON.parse(JSON.stringify(o));
  const cases={
    'scrollTraveler.enabled':c=>{c.scrollTraveler={...c.scrollTraveler,enabled:false};return c=>c.scrollTraveler.enabled===false},
    'beverages.enabled':c=>{c.beverages={...c.beverages,enabled:true};return c=>c.beverages.enabled===true},
    'anatomy.dishId':c=>{c.anatomy={...c.anatomy,dishId:'dish-01'};return c=>c.anatomy.dishId==='dish-01'},
    'pizzaSliceOrbit.mode':c=>{c.pizzaSliceOrbit={enabled:true,mode:'ring'};return c=>c.pizzaSliceOrbit?.mode==='ring'},
    'circularDishRotator.enabled':c=>{c.circularDishRotator={enabled:true};return c=>c.circularDishRotator?.enabled===true},
    'seo.title':c=>{c.seo={...c.seo,title:'SEO nuevo'};return c=>c.seo.title==='SEO nuevo'},
    'modules.memories.enabled':c=>{c.modules.memories={...c.modules.memories,enabled:true};return c=>c.modules.memories.enabled===true},
    'experiences.kineticProductSelector':c=>{c.experiences={...c.experiences,kineticProductSelector:{enabled:true}};return c=>c.experiences.kineticProductSelector?.enabled===true}
  };
  for(const [path,edit] of Object.entries(cases)){
    let c=Model.toRuntime(Model.normalize(wrap(J(config)))).config;   // ya recargado una vez
    const ok=edit(c);c=Model.toRuntime(Model.normalize(wrap(J(c)))).config;
    assert.ok(ok(c),`«${path}» se conserva al recargar`);
  }
  /* una pestaña abierta con el config ya contaminado (copia vieja en menu/content) guarda lo que ve */
  const dirty=JSON.parse(JSON.stringify(config));
  dirty.menu={dishes:[{id:'dish-01',name:'COPIA VIEJA'}]};dirty.content={hero:{line1:'COPIA VIEJA'}};dirty.format='restaurant-project';
  dirty.dishes[0].name='Lo que se ve';dirty.hero.line1='Lo que se ve';
  const saved=Model.normalize(wrap(dirty));
  assert.equal(saved.menu.dishes[0].name,'Lo que se ve');
  assert.equal(saved.content.hero.line1,'Lo que se ve');
  for(const k of ['menu','content','format'])assert.equal(k in saved.extensions,false,`extensions no guarda «${k}»`);
  /* y un proyecto ya guardado con esa copia en extensions no la devuelve a config */
  const stored=Model.normalize(wrap(config));stored.extensions={...stored.extensions,menu:{dishes:[{id:'dish-01',name:'COPIA VIEJA'}]},content:{hero:{line1:'COPIA VIEJA'}},format:'restaurant-project'};
  const back=Model.toRuntime(stored).config;
  for(const k of ['menu','content','format'])assert.equal(k in back,false,`un guardado antiguo no devuelve «${k}» a config`);
  assert.equal(back.dishes[0].name,'Plato 3');
}
assert.throws(()=>Model.migrate({schemaVersion:6}),/Unsupported project schemaVersion/);
console.log('PROJECT_MODEL_PASS');
