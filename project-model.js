/* PROJECT MODEL FINAL — canonical schema and compatibility adapters.
 *
 * Persisted state is schemaVersion 5. The public runtime still receives the legacy
 * flat projection through toRuntime(), so this freeze does not require a visual
 * rewrite of the existing engines.
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.RestaurantProjectModel=factory();
})(typeof self!=='undefined'?self:this,function(){
  'use strict';

  const SCHEMA_VERSION=5;
  const FORMAT='restaurant-project';
  const NAMESPACES=[
    'brand','content','media','menu','motion','productDetail',
    'modules','experiences','seoGeo','publish'
  ];
  /* Espacios que sólo existen en el proyecto v5 (no en el config de runtime que lee la app). */
  const CANONICAL_ONLY=['content','menu','format'];
  const RUNTIME_WINS={scrollTraveler:['motion','scrollTraveler'],beverages:['modules','beverages'],
    anatomy:['modules','anatomy'],pizzaSliceOrbit:['experiences','pizzaSliceOrbit'],
    circularDishRotator:['experiences','circularDishRotator']};
  const LEGACY_KEYS=new Set([
    'id','projectId','ownerId','name','slug','status','version','schemaVersion',
    'createdAt','updatedAt','lastOpenedAt','persistenceMode','brand','header',
    'hero','philosophy','origin','atmosphere','chef','visit','footer','media',
    'dishes','motion','productDetail','modules','memories','beverages','anatomy',
    'experiences','seo','seoGeo','publish','scrollTraveler','pizzaSliceOrbit',
    'circularDishRotator','dishStage','cinematicProductRail','kineticProductSelector',
    'extensions'
  ]);

  const clone=value=>{
    if(value===undefined)return undefined;
    return JSON.parse(JSON.stringify(value));
  };
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  const array=value=>Array.isArray(value)?value:[];

  function stable(value){
    if(Array.isArray(value))return value.map(stable);
    if(value&&typeof value==='object'){
      return Object.keys(value).sort().reduce((out,key)=>{
        out[key]=stable(value[key]); return out;
      },{});
    }
    return value;
  }

  function legacyToCanonical(input){
    const envelope=object(input);
    /* Class 04 persisted {config: <runtime config>}. Treat that wrapper as
       legacy transport, not as a second durable namespace. Also understand
       the intermediate v5 shape where the wrapper was temporarily preserved
       under extensions.config. */
    const wrapped=object(envelope.config||envelope.extensions?.config);
    const source=Object.keys(wrapped).length?{...wrapped}:envelope;
    if(Object.keys(wrapped).length){
      for(const key of ['id','projectId','ownerId','name','slug','status','version','schemaVersion','createdAt','updatedAt']){
        if(envelope[key]!==undefined)source[key]=envelope[key];
      }
      /* Un config de runtime nunca es dueño de los espacios v5: si trae content/menu/format son
         la copia de la carga anterior, y ganarían a hero/dishes… (las ediciones de verdad). */
      for(const key of CANONICAL_ONLY)delete source[key];
      /* Valores que el config de runtime lleva dos veces (clave propia y copia v5): gana la copia
         que edita la app. Studio y motores escriben scrollTraveler.*, beverages.*, anatomy.*,
         pizzaSliceOrbit.*, circularDishRotator.* y seo.*; Memories escribe modules.memories y
         Kinetic experiences.kineticProductSelector (esas dos siguen ganando desde v5). */
      for(const [key,[ns,sub]] of Object.entries(RUNTIME_WINS)){
        if(source[key]!==undefined)source[ns]={...object(source[ns]),[sub]:source[key]};
      }
      if(source.seo!==undefined)delete source.seoGeo;
    }
    const contentSource=object(source.content);
    const content={
      header:clone(contentSource.header||source.header||{}),
      hero:clone(contentSource.hero||source.hero||{}),
      philosophy:clone(contentSource.philosophy||source.philosophy||{}),
      origin:clone(contentSource.origin||source.origin||{}),
      atmosphere:clone(contentSource.atmosphere||source.atmosphere||{}),
      chef:clone(contentSource.chef||source.chef||{}),
      visit:clone(contentSource.visit||source.visit||{}),
      footer:clone(contentSource.footer||source.footer||{})
    };
    const moduleSource=object(source.modules);
    const modules={
      /* Keep all module-owned data (including location) in the canonical
         namespace; the named fields below are compatibility conveniences. */
      ...clone(moduleSource),
      optional:clone(moduleSource.optional||{}),
      memories:clone(moduleSource.memories||source.memories||{}),
      beverages:clone(moduleSource.beverages||source.beverages||{}),
      anatomy:clone(moduleSource.anatomy||source.anatomy||{})
    };
    const experienceSource=object(source.experiences);
    const experiences={
      circularDishRotator:clone(experienceSource.circularDishRotator||source.circularDishRotator||{}),
      dishStage:clone(experienceSource.dishStage||source.dishStage||{}),
      cinematicProductRail:clone(experienceSource.cinematicProductRail||source.cinematicProductRail||{}),
      kineticProductSelector:clone(experienceSource.kineticProductSelector||source.kineticProductSelector||{}),
      pizzaSliceOrbit:clone(experienceSource.pizzaSliceOrbit||source.pizzaSliceOrbit||{})
    };
    const extensions={...object(source.extensions)};
    Object.keys(source).forEach(key=>{
      if(!LEGACY_KEYS.has(key)&&!CANONICAL_ONLY.includes(key))extensions[key]=clone(source[key]);
    });
    for(const key of CANONICAL_ONLY)delete extensions[key];
    const now=source.updatedAt||source.createdAt||'';
    return {
      schemaVersion:SCHEMA_VERSION,
      format:FORMAT,
      projectId:source.projectId||source.id||'restaurant-class4',
      ownerId:source.ownerId||null,
      name:source.name||content.brand?.name||source.brand?.name||'Restaurant project',
      slug:source.slug||null,
      status:source.status||'draft',
      version:Number.isInteger(source.version)?source.version:1,
      createdAt:source.createdAt||now||null,
      updatedAt:source.updatedAt||now||null,
      brand:clone(source.brand||{}),
      content,
      media:clone(source.media||{}),
      menu:{dishes:clone(source.menu?.dishes||source.dishes||[])},
      motion:{
        ...clone(source.motion||{}),
        scrollTraveler:clone(source.motion?.scrollTraveler||source.scrollTraveler||{})
      },
      productDetail:clone(source.productDetail||{}),
      modules,
      experiences,
      seoGeo:clone(source.seoGeo||source.seo||{}),
      publish:clone(source.publish||{}),
      extensions
    };
  }

  const migrations={
    1:legacyToCanonical,
    2:legacyToCanonical,
    3:legacyToCanonical,
    4:legacyToCanonical
  };

  function migrate(input){
    const source=object(input);
    const version=Number(source.schemaVersion||1);
    if(version>SCHEMA_VERSION)throw new Error('Unsupported project schemaVersion '+version);
    if(version===SCHEMA_VERSION && source.content && source.menu)return normalize(source);
    const migrateFn=migrations[version]||legacyToCanonical;
    return normalize(migrateFn(source));
  }

  function normalize(input,options={}){
    const source=object(input);
    const canonical=legacyToCanonical(source);
    const now=options.now||canonical.updatedAt||canonical.createdAt||null;
    canonical.schemaVersion=SCHEMA_VERSION;
    canonical.format=FORMAT;
    canonical.projectId=canonical.projectId||canonical.id||'restaurant-class4';
    canonical.ownerId=canonical.ownerId||null;
    canonical.name=canonical.name||canonical.brand?.name||'Restaurant project';
    canonical.status=canonical.status||'draft';
    canonical.version=Number.isInteger(canonical.version)?canonical.version:1;
    canonical.createdAt=canonical.createdAt||now;
    canonical.updatedAt=canonical.updatedAt||now;
    canonical.brand=object(canonical.brand);
    canonical.content=object(canonical.content);
    canonical.media=object(canonical.media);
    canonical.menu={dishes:array(canonical.menu?.dishes)};
    canonical.motion=object(canonical.motion);
    canonical.productDetail=object(canonical.productDetail);
    canonical.modules=object(canonical.modules);
    canonical.experiences=object(canonical.experiences);
    canonical.seoGeo=object(canonical.seoGeo);
    canonical.publish=object(canonical.publish);
    canonical.extensions=object(canonical.extensions);
    return canonical;
  }

  function toRuntime(input){
    const project=normalize(input);
    const runtime=clone(project);
    const legacyConfig=object(project.extensions?.config);
    runtime.id=project.projectId;
    runtime.header=clone(project.content.header);
    runtime.hero=clone(project.content.hero);
    runtime.philosophy=clone(project.content.philosophy);
    runtime.origin=clone(project.content.origin);
    runtime.atmosphere=clone(project.content.atmosphere);
    runtime.chef=clone(project.content.chef);
    runtime.visit=clone(project.content.visit);
    runtime.footer=clone(project.content.footer);
    runtime.dishes=clone(project.menu.dishes);
    runtime.memories=clone(project.modules.memories);
    runtime.beverages=clone(project.modules.beverages);
    runtime.anatomy=clone(project.modules.anatomy);
    runtime.scrollTraveler=clone(project.motion.scrollTraveler);
    /* Compatibility projection only: existing Class 04/SEO code reads
       config.*, while the persisted source remains canonical v5. */
    /* Lo que v5 guarda fuera de content/menu/modules y la app lee como config.*: el Scroll Traveler
       (motion), los motores de experiencia (experiences) y las extensiones (orbital, capabilities,
       locale…). Sin esto se guardaban bien pero se perdían al recargar (la app sólo lee config). */
    const filled=v=>!!v&&typeof v==='object'&&Object.keys(v).length>0;
    const restored={};
    Object.entries(object(project.extensions)).forEach(([key,value])=>{if(key!=='config'&&!CANONICAL_ONLY.includes(key))restored[key]=clone(value)});
    ['circularDishRotator','dishStage','cinematicProductRail','kineticProductSelector','pizzaSliceOrbit'].forEach(key=>{
      if(filled(project.experiences?.[key]))restored[key]=clone(project.experiences[key]);
    });
    if(filled(project.motion?.scrollTraveler))restored.scrollTraveler=clone(project.motion.scrollTraveler);
    runtime.config={
      /* Preserve legacy runtime-only fields until their canonical namespace has
         a dedicated adapter; this object is never persisted as a second store. */
      ...clone(legacyConfig),
      ...restored,
      brand:clone(project.brand),
      header:clone(project.content.header),
      hero:clone(project.content.hero),
      philosophy:clone(project.content.philosophy),
      origin:clone(project.content.origin),
      atmosphere:clone(project.content.atmosphere),
      chef:clone(project.chef||project.content.chef),
      visit:clone(project.content.visit),
      footer:clone(project.content.footer),
      media:clone(project.media),
      dishes:project.menu.dishes.length?clone(project.menu.dishes):clone(legacyConfig.dishes||[]),
      motion:Object.keys(project.motion).length?clone(project.motion):clone(legacyConfig.motion||{}),
      productDetail:clone(project.productDetail),
      modules:clone(project.modules),
      i18n:clone(project.extensions?.i18n||{}),
      memories:clone(project.modules.memories),
      beverages:clone(project.modules.beverages),
      anatomy:clone(project.modules.anatomy),
      experiences:clone(project.experiences),
      seo:Object.keys(project.seoGeo).length?clone(project.seoGeo):clone(legacyConfig.seo||{}),
      seoGeo:Object.keys(project.seoGeo).length?clone(project.seoGeo):clone(legacyConfig.seoGeo||{}),
      publish:clone(project.publish)
    };
    const extensions=clone(project.extensions)||{};
    delete extensions.config;
    Object.assign(runtime,extensions);
    return runtime;
  }

  function exportJSON(input,options={}){
    const project=normalize(input,options);
    return JSON.stringify({
      format:FORMAT,
      schemaVersion:SCHEMA_VERSION,
      exportedAt:options.exportedAt||new Date().toISOString(),
      project
    },null,2);
  }

  function importJSON(value,options={}){
    const parsed=typeof value==='string'?JSON.parse(value):value;
    const project=parsed&&parsed.project?parsed.project:parsed;
    return toRuntime(normalize(project,options));
  }

  function semantic(input){
    const project=normalize(input,{now:null});
    delete project.createdAt;
    delete project.updatedAt;
    return stable(project);
  }

  /* Un texto vive en el proyecto y, además, en sus copias por idioma (i18n), que son las que pinta la web. Al cambiarlo
     hay que poner al día las copias: si no, la web sigue enseñando lo de antes, alérgenos incluidos (29/12/2026).
     · La copia en español recibe el texto nuevo.
     · En los demás idiomas, precio, alérgenos e ingredientes se vacían, y vacíos se ve el español: un dato viejo ahí es
       peligroso. El resto de la traducción es trabajo del dueño y se conserva: corregir una errata no puede borrársela.
     · Lo que siga siendo, letra por letra, el texto de la plantilla (`template`) se vacía: hablaba de otro restaurante.
       También la historia y la elaboración de un plato al que se le cambia el nombre.
     · Una copia que se haya cambiado a la vez, a propósito, no se toca.
     `before` es lo de antes del cambio (copiesOf). Modifica config y dice cuántas copias ha tocado. */
  const COPY_SECTIONS=['hero','philosophy','orbital','origin','atmosphere','chef','visit','footer'];
  const COPY_DISH=['name','meta','short','price','ingredients','origin','technique','pairing','note','allergens','category'];
  const COPY_FACTS=['price','allergens','ingredients'];
  const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const has=(o,k)=>!!o&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,k);
  function copiesOf(config){
    return clone({texts:Object.fromEntries(COPY_SECTIONS.map(s=>[s,config?.[s]||{}])),
      dishes:(config?.dishes||[]).filter(d=>d?.id).map(d=>Object.fromEntries(['id',...COPY_DISH].filter(k=>has(d,k)).map(k=>[k,d[k]]))),i18n:config?.i18n||{}});
  }
  function syncCopies(config,before,template){
    let touched=0;const langs=Object.entries(config?.i18n||{}).filter(([,copy])=>copy&&typeof copy==='object');
    const put=(lang,node,old,key,value,demo,fact)=>{
      if(!has(node,key)||!same(node[key],old?.[key]))return;
      if(lang!=='es'&&!fact&&!(has(demo,key)&&same(node[key],demo[key])))return;
      const next=lang==='es'?clone(value??''):Array.isArray(node[key])?[]:'';
      if(!same(node[key],next)){node[key]=next;touched++}
    };
    for(const section of COPY_SECTIONS){
      const now=config?.[section]||{},was=before?.texts?.[section]||{};
      for(const key of Object.keys(now)){
        if(same(now[key],was[key])||!(typeof now[key]==='string'||Array.isArray(now[key])))continue;
        for(const [lang,copy] of langs)put(lang,copy[section],before?.i18n?.[lang]?.[section],key,now[key],template?.i18n?.[lang]?.[section]);
      }
    }
    const old=new Map((before?.dishes||[]).map(d=>[d.id,d]));
    for(const dish of config?.dishes||[]){
      const was=old.get(dish?.id);if(!was)continue;
      const changed=COPY_DISH.filter(k=>!same(dish[k],was[k]));
      for(const [lang,copy] of langs){
        const node=copy.dishes?.[dish.id],prev=before?.i18n?.[lang]?.dishes?.[dish.id],demo=template?.i18n?.[lang]?.dishes?.[dish.id];if(!node)continue;
        for(const key of changed)put(lang,node,prev,key,dish[key],demo,COPY_FACTS.includes(key));
        if(changed.includes('name'))for(const key of ['story','elaboration'])put('',node,prev,key,'',demo);
      }
    }
    return touched;
  }

  return Object.freeze({
    FORMAT,SCHEMA_VERSION,NAMESPACES,
    normalize,migrate,toRuntime,exportJSON,importJSON,semantic,copiesOf,syncCopies
  });
});
