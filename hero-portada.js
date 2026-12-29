/* Hero en Studio (26/12/2026) · catálogo de los 19 heroes WOW y montaje del elegido en la portada pública.

   · Catálogo: nombre, para quién, lote, script, presets y miniatura de cada hero, más sus medios de demo (los mismos
     que usan sus páginas de ensayo heroes-wow*.html, que no se tocan).
   · options(key, preset, proyecto): opciones del motor con los datos del propio local (su nombre, sus llamadas a la
     carta y a la reserva, y las fotos de su carta que salen de la biblioteca de la plataforma). Lo que no se puede
     adaptar se queda con las imágenes de demo, y el informe lo dice.
   · Portada pública: si el proyecto tiene `modules.heroPortada.hero` Y el servidor responde heroes-status encendido
     (HEROES_WOW_TEST=1, nunca en Producción), el hero se monta en lugar de la portada de siempre, que queda oculta,
     no borrada. Si no, nada cambia. Carga solo el motor (heroes-wow.js) y el script del lote del hero elegido.
   DORMIDO. Ver docs/HERO-EN-STUDIO.md. */
(function(root){
  'use strict';
  if(root.HeroPortada)return;
  const doc=root.document;
  const B='assets/biblioteca/',L6='assets/heroes-wow/lote6/',A='assets/anatomy/runtime/burger-clasica/',
    O='assets/oven-journey/',PM='assets/staged-plating/marea/',PZ='assets/pizza-motion/runtime/slices/',
    THUMB='assets/heroes-wow/miniaturas/';
  const SCRIPTS={1:'heroes-wow.js',2:'heroes-wow-lote2.js',3:'heroes-wow-lote3.js',4:'heroes-wow-lote4.js',5:'heroes-wow-lote5.js',6:'heroes-wow-lote6.js'};

  /* ───────── los 19 heroes ─────────
     adapt: hueco del plato servido que puede llevar una foto de la carta del local (ruta dentro de media) y las familias
     de la biblioteca que mejor le van. Los demás huecos son piezas medidas para su escena (porciones, capas, taza…). */
  const HEROES=[
    {key:'portal',name:'Portal QR',lote:1,para:'Cualquier local con carta por QR',vendor:['vendor/qrcode-generator.js'],
      adapt:[]},
    {key:'banquete',name:'Levitating Banquet',lote:1,para:'Restaurante de mesa, celebraciones',dom:'banquet',
      adapt:[{path:'dishes',list:true,min:5,max:8}]},
    {key:'ciclon',name:'Pizza Cyclone',lote:1,para:'Pizzería',adapt:[],fixed:'Porciones medidas del motor de pizza'},
    {key:'catedral',name:'Fire Cathedral',lote:2,para:'Asador, brasa',adapt:[{path:'catedral.dish',prefer:['carnes','hamburgueseria','arabe-turca']}]},
    {key:'oceano',name:'Ocean in the Room',lote:2,para:'Marisquería, pescado, barra',adapt:[{path:'oceano.dish',prefer:['pescados','sushi','tapas']}]},
    {key:'bigbang',name:'Burger Big Bang',lote:2,para:'Hamburguesería',adapt:[],fixed:'Capas medidas de la hamburguesa'},
    {key:'eclipse',name:'Coffee Eclipse',lote:3,para:'Cafetería, brunch',adapt:[],fixed:'Taza medida para el eclipse'},
    {key:'vermut',name:'Vermut Solar',lote:3,para:'Bar de vermut, tapas, terraza',adapt:[],fixed:'Tapas y botella de demo'},
    {key:'supernova',name:'Champagne Supernova',lote:3,para:'Coctelería, celebraciones, cava',adapt:[],fixed:'Copa y botella de demo'},
    {key:'caleidoscopio',name:'Dessert Kaleidoscope',lote:3,para:'Pastelería, obrador, postres',adapt:[],fixed:'Piezas de pastelería de demo'},
    {key:'mercado',name:'Neon Night Market',lote:4,para:'Comida callejera, asiático, mexicano',adapt:[],fixed:'Un plato por rótulo (ramen, tacos…)'},
    {key:'estaciones',name:'Four Seasons in a Glass',lote:4,para:'Coctelería de temporada',adapt:[],fixed:'Cuatro cócteles de demo'},
    {key:'amanecer',name:'Bakery Sunrise',lote:4,para:'Panadería, obrador, desayunos',adapt:[],fixed:'Pan crudo y horneado registrados'},
    {key:'avalancha',name:'Fresh Avalanche',lote:5,para:'Ensaladas, bowls, cocina saludable',adapt:[],fixed:'Ensalada de demo'},
    {key:'chef',name:'Invisible Chef',lote:5,para:'Alta cocina, menú degustación',adapt:[],fixed:'Piezas del emplatado medidas'},
    {key:'liquido',name:'Liquid Typography',lote:5,para:'Marca de la casa, vinoteca, aceite',adapt:[{path:'liquido.word',word:true}],fixed:'Copa de demo'},
    {key:'acuario',name:'Living Aquarium',lote:6,para:'Marisquería, pescado del día',adapt:[{path:'acuario.dish',prefer:['pescados','sushi','tapas']}],fixed:'Mar, peces y brasa de demo'},
    {key:'huerta',name:'Living Orchard',lote:6,para:'Cocina de producto, km 0',adapt:[{path:'huerta.dish',prefer:['ensaladas','picante','internacional']}],fixed:'Huerta de demo'},
    {key:'libro',name:'Secret Recipe Book',lote:6,para:'Cocina tradicional, recetas de familia',
      presets:[{id:'milenario',name:'Milenario'},{id:'abuela',name:'Abuela'},{id:'grimorio',name:'Grimorio'}],
      adapt:[{path:'libro.presets.$preset.dish',prefer:{milenario:['carnes','internacional'],abuela:['tapas','brunch'],grimorio:['postres','chocolateria','pasteleria']}}],
      fixed:'Libro y recortables de demo',demoOnly:'Receta de demo: es la del plato de demo'}
  ];
  const byKey=Object.fromEntries(HEROES.map(h=>[h.key,h]));
  HEROES.forEach(h=>{h.script=SCRIPTS[h.lote];h.thumb=k=>THUMB+h.key+(h.presets?'-'+(k||h.presets[0].id):'')+'.webp'});

  /* medios de demo: copia de los de las páginas de ensayo (heroes-wow.html … heroes-wow-lote6.html) */
  const demoMedia=()=>({
    fachada:'assets/immersive-visit/fachada.webp',sala:'assets/immersive-visit/sala.webp',
    dishes:[{src:B+'carnes/chuleton-brasa.webp'},{src:B+'bebidas-vinos/copa-tinto.webp',tall:true},{src:B+'tapas/pulpo-gallega.webp'},
      {src:B+'ensaladas/burrata-tomate.webp'},{src:B+'pescados/lubina-brasa.webp'},{src:B+'bodega/botella-tinto.webp',tall:true},
      {src:B+'internacional/risotto-setas.webp'},{src:B+'postres/pavlova.webp'}],
    slices:[
      {id:'margarita',name:'Margarita',src:PZ+'margarita.webp',ax:.5045,ay:.921,len:.851},
      {id:'diavola',name:'Diavola',src:PZ+'diavola.webp',ax:.5055,ay:.918,len:.85},
      {id:'quattro-formaggi',name:'4 Quesos',src:PZ+'quattro-formaggi.webp',ax:.492,ay:.977,len:.964},
      {id:'prosciutto-funghi',name:'Prosciutto e funghi',src:PZ+'prosciutto-funghi.webp',ax:.5095,ay:.982,len:.969},
      {id:'barbacoa',name:'Barbacoa',src:PZ+'barbacoa.webp',ax:.491,ay:.982,len:.971},
      {id:'verduras',name:'Verduras',src:PZ+'verduras.webp',ax:.51,ay:.924,len:.857},
      {id:'carbonara',name:'Carbonara',src:PZ+'carbonara.webp',ax:.49,ay:.978,len:.964},
      {id:'mortadela-pistacho',name:'Mortadela y pistacho',src:PZ+'mortadela-pistacho.webp',ax:.4895,ay:.976,len:.961}],
    catedral:{dish:B+'carnes/chuleton-brasa.webp'},
    oceano:{room:'assets/immersive-visit/marea-barra.webp',dish:B+'pescados/lubina-brasa.webp'},
    bigbang:{layers:[
      {id:'top-bun',label:'Pan brioche con sésamo',src:A+'top-bun.png',order:0,w:.4914,h:.1520,top:0},
      {id:'bacon',label:'Bacon crujiente',src:A+'bacon.png',order:1,w:.4382,h:.1266,top:.1459},
      {id:'tomato',label:'Tomate en rodaja',src:A+'tomato.png',order:2,w:.3868,h:.1402,top:.2665},
      {id:'cheese',label:'Cheddar fundido',src:A+'cheese.png',order:3,w:.3813,h:.1395,top:.4008},
      {id:'patty',label:'Carne a la brasa',src:A+'patty.png',order:4,w:.4239,h:.1388,top:.5343},
      {id:'sauce',label:'Salsa de la casa',src:A+'sauce.png',order:5,w:.52,h:.0885,top:.6671},
      {id:'onion-tomato',label:'Cebolla roja',src:A+'onion-tomato.png',order:6,w:.4561,h:.1329,top:.7496},
      {id:'lettuce',label:'Lechuga fresca',src:A+'lettuce.png',order:7,w:.4862,h:.1397,top:.8765},
      {id:'bottom-bun-board',label:'Pan base sobre tabla',src:A+'bottom-bun-board.png',order:8,w:.44,h:.1098,top:1.0102}]},
    eclipse:{cup:B+'brunch/flat-white.webp',cx:.49,cy:.49,r:.288},
    vermut:{bottle:B+'bodega/botella-vermut.webp',tapas:['boquerones-vinagre','patatas-alioli','queso-manchego','gambas-ajillo','montaditos','jamon-iberico'].map(n=>({src:B+'tapas/'+n+'.webp'}))},
    supernova:{flute:B+'bebidas-champagne/flauta.webp',bottle:B+'bodega/botella-champagne.webp'},
    caleido:{cake:B+'pasteleria/tarta-fresas.webp',pieces:['macaron-frambuesa','tartaleta-frutos-rojos','macaron-pistacho','bombon-maracuya','tartaleta-limon','trufa-cacao','praline-avellana','bombon-cafe'].map(n=>B+'pasteleria-piezas/'+n+'.webp')},
    mercado:{dishes:[B+'asiatico/ramen-tonkotsu.webp',B+'picante/tacos-pastor-sin-plato.webp',B+'asiatico-compartir/gyozas.webp',
      B+'sushi/nigiri-salmon-sin-plato.webp',B+'asiatico-compartir/siu-mai.webp',B+'internacional/pad-thai.webp']},
    estaciones:{glasses:['mojito','spritz','old-fashioned','espresso-martini'].map(n=>B+'bebidas-cocteles/'+n+'.webp')},
    amanecer:{raw:O+'pan-crudo.webp',baked:O+'pan-horneado.webp',tray:O+'croissant-horneado.webp'},
    avalancha:{salad:B+'picante/ensalada-verde-sin-plato.webp'},
    chef:{plate:PM+'plate.webp',pieces:[
      {src:PM+'fish-a.webp',units:[6.278,2.681],u:[0,-.6]},{src:PM+'fish-b.webp',units:[5.764,2.333],u:[-3.2,.9],rot:-.12},
      {src:PM+'fish-c.webp',units:[5.514,2.611],u:[3.1,1.1],rot:.1},{src:PM+'citrus-a.webp',units:[5.653,3.764],u:[-6,-1.6]},
      {src:PM+'citrus-b.webp',units:[4.833,3.278],u:[5.8,-1.9]},{src:PM+'leaf-a.webp',units:[3.542,3.292],u:[-1.6,-2.8]},
      {src:PM+'leaf-b.webp',units:[3.139,2.792],u:[1.9,-2.6]}]},
    liquido:{word:'SABOR',glass:B+'bebidas-vinos/copa-tinto.webp'},
    acuario:{sea:L6+'fondo-mar.webp',grill:L6+'brasa.webp',sprites:sp6(['dorada','lubina','salmonete','sardina','gamba','pulpo']),
      dish:B+'pescados/dorada-sal.webp',origin:['Dorada de estero','Pescada hoy · 06:40','Lonja del puerto · 18 km','En la mesa a las 13:30']},
    huerta:{field:L6+'fondo-huerta.webp',sprites:sp6(['tomatera-1','tomatera-2','tomatera-3','tomatera-4','albahaca','caja','tomate']),
      dish:B+'ensaladas/burrata-tomate.webp',producer:'Huerta de Ensayo',origin:['Tomate y albahaca','Cosechado ayer al atardecer','Huerta de Ensayo · 12 km','Productor: Familia Ensayo']},
    libro:{presets:{
      milenario:{book:L6+'libro-milenario.webp',table:L6+'mesa-milenario.webp',cuts:[L6+'mil-1.webp',L6+'mil-2.webp',L6+'mil-3.webp'],dish:B+'carnes/cordero-horno.webp'},
      abuela:{book:L6+'libro-abuela.webp',table:L6+'mesa-abuela.webp',cuts:[L6+'abu-1.webp',L6+'abu-3.webp',L6+'abu-2.webp'],dish:B+'tapas/croquetas-jamon.webp'},
      grimorio:{book:L6+'libro-grimorio.webp',table:L6+'mesa-grimorio.webp',cuts:[L6+'gri-1.webp',L6+'gri-2.webp',L6+'gri-3.webp'],dish:B+'postres/coulant.webp'}}}
  });
  function sp6(names){return Object.fromEntries(names.map(n=>[n,L6+n+'.webp']))}

  /* ───────── datos del local ───────── */
  const clip=(s,n)=>String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n);
  /* fotos de la carta que salen de la biblioteca de la plataforma: recortes sin fondo, como los de las escenas.
     Las fotos subidas por el local no se usan aquí: pueden traer fondo y la escena las pintaría como un cuadro. */
  function localDishes(project){
    return (Array.isArray(project?.dishes)?project.dishes:[])
      .filter(d=>d&&!d.hidden&&d.enabled!==false&&typeof d.image==='string'&&d.image.startsWith(B)&&!/[?#]/.test(d.image))
      .map(d=>({id:String(d.id??''),name:clip(d.name||d.id,60),src:d.image,family:d.image.slice(B.length).split('/')[0],
        short:clip(d.short,160),ingredients:clip(d.ingredients,160),technique:clip(d.technique,120)}));
  }
  /* la receta del libro sale del mismo plato que se sirve al final, con lo que el local tiene escrito en su carta:
     nada de cantidades, tiempos ni años inventados. Sin descripción, el libro lleva solo el nombre del plato. */
  function recipeFrom(d){
    const same=t=>t.replace(/[.\s]+$/,'').toLowerCase()===d.name.toLowerCase();
    return {title:d.name,body:[...new Set([d.short,d.ingredients,d.technique])].filter(t=>t&&!same(t))};
  }
  const pick=(list,prefer=[],used=new Set())=>{
    const free=list.filter(d=>!used.has(d.src));
    return free.find(d=>prefer.includes(d.family))||null;
  };
  function setPath(obj,path,value){const ks=path.split('.');let o=obj;ks.slice(0,-1).forEach(k=>{o=o[k]=o[k]||{}});o[ks[ks.length-1]]=value}
  function brandWord(brand){
    const w=(brand.split(/\s+/).find(x=>/^[\p{L}]{3,8}$/u.test(x))||'').toUpperCase();
    return w&&w!=='DEMO'?w:'';
  }

  /* platos que se pueden servir en una escena: los de la carta con foto recortada de la biblioteca */
  const saved=(key,project)=>root.HeroPersonaliza.clean(key,project?.modules?.heroPortada?.custom);
  /* el código del Portal QR abre la carta de ESTE local */
  function cartaUrl(){const q=new URLSearchParams(root.location.search),u=new URL('/',root.location.origin);for(const k of ['restaurantSite'])if(q.get(k))u.searchParams.set(k,q.get(k));u.searchParams.set('carta','lectura');return u.href}

  const brandOf=p=>clip(p?.brand?.name,40)||'Casa Ensayo';
  /* opciones del motor + informe de lo adaptado y de lo que queda de demo */
  function options(key,preset,project,{cta}={}){
    const h=byKey[key];if(!h)return null;
    const HZ=root.HeroPersonaliza,own=saved(key,project);
    const pr=h.presets?(h.presets.some(p=>p.id===preset)?preset:h.presets[0].id):'';
    const brand=brandOf(project);
    const media=demoMedia(),list=localDishes(project),used=new Set(),adapted=[],demo=[];
    adapted.push(`Nombre: «${brand}»`);
    for(const slot of h.adapt){
      const path=slot.path.replace('$preset',pr);
      if(slot.word){const w=own.word||brandWord(brand);if(w){setPath(media,path,w);adapted.push(`Palabra: «${w}» (${own.word?'la que has elegido':'de tu nombre'})`)}else demo.push('Palabra «SABOR» (tu nombre no cabe en una palabra corta)');continue}
      if(slot.list){
        const mine=(own.dishes?own.dishes.map(id=>list.find(d=>d.id===id)).filter(Boolean):list).slice(0,slot.max);
        if(mine.length>=slot.min){media.dishes=mine.map(d=>({src:d.src}));mine.forEach(d=>used.add(d.src));adapted.push(`Platos: ${mine.length} de tu carta`)}
        else demo.push(`Platos de demo (hacen falta ${slot.min} fotos de la biblioteca en tu carta; hay ${list.length})`);
        continue;
      }
      const prefer=Array.isArray(slot.prefer)?slot.prefer:(slot.prefer?.[pr]||[]);
      const asked=own.dish&&list.find(d=>d.id===own.dish),d=asked||pick(list,prefer,used);
      if(d){setPath(media,path,d.src);used.add(d.src);adapted.push(`Plato servido: «${d.name}» (de tu carta)`);
        if(key==='libro'){media.libro.recipe={...recipeFrom(d),...(own.recipe||{})};adapted.push(`Receta del libro: «${d.name}», con lo que dice tu carta`)}}
      else demo.push(list.length?`Plato servido de demo (ninguna foto de tu carta es de ${prefer.join(', ')})`:'Plato servido de demo (tu carta no tiene fotos de la biblioteca)');
    }
    /* fotos del local en los huecos de sala; origen y cartel, solo con lo que el dueño ha escrito */
    for(const p of HZ.PHOTOS[key]||[]){const f=own.photos?.[p.id]&&HZ.photosOf(project,p.id).find(x=>x.id===own.photos[p.id]);
      if(f){setPath(media,p.path,f.src);adapted.push(`${p.name}: la foto que has elegido`)}else demo.push(own.photos?.[p.id]?`${p.name}: la foto elegida ya no está; se ve la de demo`:`${p.name} de demo`)}
    if(HZ.DATA[key]?.origin){media[key].origin=own.origin||[];if(own.origin)adapted.push('Etiqueta de origen: la que has escrito');else demo.push('Sin etiqueta de origen: sale cuando la rellenes')}
    if(key==='huerta'){media.huerta.producer=own.producer||'De temporada'}
    if(own.texts)adapted.push('Textos: los tuyos');
    if(h.fixed)demo.push(h.fixed);
    if(h.demoOnly&&!media[key]?.recipe)demo.push(h.demoOnly);
    if(!h.adapt.length&&!HZ.PHOTOS[key])demo.push('Esta escena no se adapta a la carta: sus piezas están medidas para ella');
    const order=project?.modules?.order?.enabled===true,ids=(own.cta||HZ.DEFAULT_CTA(key)).filter(k=>k!=='pedido'||order);
    const links=cta||(ids.length?ids:HZ.DEFAULT_CTA(key)).map(k=>[own.labels?.[k]||HZ.CTA[k][0],HZ.CTA[k][1],k]);
    const opts={brand,cta:links,media,texts:HZ.overlay(key,brand,own)};
    if(key==='portal')opts.qrText=cartaUrl();
    return {hero:h,preset:pr,opts,report:{adapted,demo,usesDemo:demo.length>0}};
  }

  /* ───────── carga: solo el motor y el script del lote elegido ───────── */
  const loaded=new Map();
  function script(src){
    if(loaded.has(src))return loaded.get(src);
    const have=[...doc.scripts].find(s=>s.src&&new URL(s.src,root.location.href).pathname.endsWith('/'+src));
    const p=have&&(have.dataset.loaded==='1'||!have.dataset.heroPortada)?Promise.resolve():new Promise((res,rej)=>{
      const s=doc.createElement('script');s.src=src;s.dataset.heroPortada='1';
      s.onload=()=>{s.dataset.loaded='1';res()};s.onerror=()=>rej(new Error('No se pudo cargar '+src));doc.body.append(s)});
    loaded.set(src,p);return p;
  }
  async function loadFor(h){
    await custom();
    for(const v of h.vendor||[])await script(v);
    await script(SCRIPTS[1]);
    if(h.lote!==1)await script(h.script);
  }

  const custom=()=>root.HeroPersonaliza?Promise.resolve():script('hero-personaliza.js');

  /* la sección de un hero, igual que en sus páginas de ensayo */
  function section(h,preset){
    const s=doc.createElement('section');s.className='hw-hero';s.dataset.hero=h.key;s.id='hero-portada';
    if(preset)s.dataset.preset=preset;
    s.setAttribute('aria-label',h.name);
    const st=doc.createElement('div');st.className='hw-sticky';
    if(h.dom==='banquet'){const b=doc.createElement('div');b.className='hw-banquet';b.setAttribute('aria-hidden','true');
      b.innerHTML='<div class="hw-banquet-bg"></div><div class="hw-table"></div><div class="hw-candles"></div>';st.append(b)}
    else{const c=doc.createElement('canvas');c.setAttribute('aria-hidden','true');st.append(c)}
    st.insertAdjacentHTML('beforeend','<div class="hw-beats"></div><p class="hw-scrollhint" aria-hidden="true">Desliza</p><div class="hw-progress" aria-hidden="true"><span></span></div>');
    s.append(st);return s;
  }
  /* monta un hero en host; devuelve {instance, report, section} */
  async function mountInto(host,key,preset,project,extra){
    if(!byKey[key])return null;
    await loadFor(byKey[key]);
    const built=options(key,preset,project,extra);
    const s=section(built.hero,built.preset);host.replaceChildren(s);
    if(built.hero.dom==='banquet')s.querySelector('.hw-banquet-bg').style.setProperty('--hw-room',`url("${built.opts.media.sala}")`);
    const instance=root.HeroesWow.mount(s,built.opts);
    if(instance)await instance.ready;
    return {instance,report:built.report,section:s,preset:built.preset,opts:built.opts};
  }

  /* ───────── interruptor del servidor ───────── */
  const NIL='00000000-0000-4000-8000-000000000000';
  let statusPromise=null;
  const isLocal=()=>root.location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
  /* En localhost no se pregunta (pruebas estáticas sin /api): queda apagado, como M04. Cualquier error → apagado. */
  function serverOn(){
    if(isLocal())return Promise.resolve(false);
    return statusPromise??=fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({restaurantId:root.RestaurantLocal?.id()||NIL,action:'heroes-status'})})
      .then(async r=>{const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}).catch(()=>false);
  }

  /* ───────── portada pública ───────── */
  const STYLE='hero-portada.css';
  function style(){if(doc.querySelector('link[data-hero-portada-css]'))return;const l=doc.createElement('link');l.rel='stylesheet';l.href=STYLE;l.dataset.heroPortadaCss='1';doc.head.append(l)}
  let current='',said='',busy=null,host=null;
  const cfg=p=>root.RestaurantStudioConfig?.get?.(p);
  function restore(){
    root.heroPortada?.instance?.destroy?.();root.heroPortada=null;host?.remove();host=null;current='';
    const hero=doc.querySelector('main .hero');if(hero)hero.hidden=false;
    delete doc.documentElement.dataset.heroPortada;
  }
  /* una sola puesta al día a la vez; si la elección cambia mientras se monta, se vuelve a mirar al terminar */
  let queued=false;
  function sync(){
    if(busy){queued=true;return busy}
    busy=(async()=>{do{queued=false;await syncOnce()}while(queued)})()
      .catch(e=>{console.error('[hero-portada]',e);restore()}).finally(()=>{busy=null});
    return busy;
  }
  async function syncOnce(){
    const key=cfg('modules.heroPortada.hero'),preset=cfg('modules.heroPortada.preset')||'';
    if(!(key&&byKey[key])){if(current||host)restore();return}
    if(!(await serverOn())){restore();doc.documentElement.dataset.heroPortada='asleep';return}
    /* se vuelve a montar solo si cambia algo de lo que enseña; si solo cambian los textos, se escriben sin parar la escena */
    await custom();
    const project=root.RestaurantStudioConfig?.previewSnapshot?.()||root.RestaurantStudioConfig?.snapshot?.()||{};
    const {opts,preset:pr}=options(key,preset,project),{texts,...rest}=opts,want=JSON.stringify([key,pr,rest]),words=JSON.stringify(texts);
    if(want===current){if(words!==said){said=words;root.heroPortada?.instance?.setTexts(texts)}return}
    const hero=doc.querySelector('main .hero');if(!hero)return;
    style();
    if(!host){host=doc.createElement('div');host.className='hp-root';hero.before(host)}
    root.heroPortada?.instance?.destroy?.();
    const m=await mountInto(host,key,preset,project);
    if(!m){restore();return}
    current=want;said=words;hero.hidden=true;
    /* la portada de siempre se lleva su h1: queda uno, con el nombre del local, para buscadores y lectores de pantalla */
    const h1=doc.createElement('h1');h1.className='hp-h1';h1.textContent=clip(project?.brand?.name,80)||doc.title;host.prepend(h1);
    root.ScrollTrigger?.refresh?.();
    /* «Reservar mesa» abre la reserva del propio local */
    m.section.querySelector('.hw-cta a[data-cta="pedido"]')?.addEventListener('click',e=>{if(root.RestaurantOrder?.open){e.preventDefault();root.RestaurantOrder.open()}});
    m.section.querySelectorAll('.hw-cta a[data-cta="reservar"]').forEach(a=>{a.classList.add('reserve-open');
      a.addEventListener('click',e=>{const b=doc.querySelector('.topbar .reserve-open');if(b){e.preventDefault();b.click()}})});
    host.dataset.hero=key;host.dataset.preset=m.preset||'';
    doc.documentElement.dataset.heroPortada='awake';
    root.heroPortada=m;
  }

  root.HeroPortada=Object.freeze({heroes:HEROES,byKey,options,brandOf,custom,localDishes,mountInto,serverOn,sync,restore,scripts:SCRIPTS});
  doc.addEventListener('restaurant:config-applied',()=>{sync()});
  sync();
})(window);
