/* CLASS 04 — source-of-truth configuration. No visible restaurant copy should live only in HTML. */
window.RestaurantDefaults={
  id:'restaurant-class4',schemaVersion:4,status:'draft',
  brand:{name:'LÚMINA',logoText:'LÚMINA',accent:'#d8ff4f',ink:'#080807',paper:'#ece6da',fontDisplay:'Italiana',fontBody:'DM Sans'},
  header:{links:[['Signature','#signature'],['Story','#story'],['Experience','#experience'],['Visit','#visit']],studioLabel:'Studio',reserveLabel:'Reservar'},
  hero:{kicker:'Alicante · Mediterranean dining',line1:'LÚMINA',line2:'after dark.',body:'Producto mediterráneo, fuego y precisión. Una carta que no se desplaza: orbita.',cta:'Descubrir el menú',stamp:'ORBITAL MENU · CLASS 04 ·',scroll:'SCROLL TO ENTER'},
  philosophy:{index:'01 / Philosophy',title:'La cocina entra en escena como un objeto de deseo, no como una lista.',body1:'Hemos diseñado cada plato bajo el mismo contrato fotográfico: encuadre, distancia, vajilla, fondo y luz. Esa disciplina hace posible la ilusión de volumen sin recurrir a 3D real.',body2:'El movimiento añade jerarquía; la fotografía aporta credibilidad. El resultado debe sentirse físico aunque todo siga siendo HTML, CSS, imágenes y GSAP.'},
  orbital:{index:'02 / Signature plates',kicker:'Drag · wheel · swipe · arrows',title:'The Orbital Menu',explore:'Explore dish'},
  origin:{index:'03 / Origin',title:'Before the plate, there is a place.',body:'La procedencia también forma parte de la interfaz. Ingrediente, productor y técnica aparecen como información de valor, no como letra pequeña.',caption:'Santa Pola · 07:20'},
  atmosphere:{index:'04 / Atmosphere',title:'Dinner becomes memory.',caption:'Terrace · Alicante',body:'Materia, temperatura, luz y sonido se diseñan con la misma intención que el plato.',cta:'Reserve your table →'},
  chef:{index:'05 / Chef',title:'Precision without noise.',quote:'“La técnica desaparece cuando el plato parece inevitable.”',badges:['Seasonal menu','Local producers','Fire-led kitchen']},
  visit:{kicker:'Alicante · Tue — Sat',title:'Take your seat.',cta:'Reservar mesa',addressLabel:'Address',address:'Muelle 08 · Alicante',serviceLabel:'Service',service:'19:30 — 00:30',contactLabel:'Contact',contact:'hello@lumina.demo',bookingUrl:'#'},
  footer:{left:'LÚMINA',center:'Class 05 · Motion Direction Premium',right:'Educational prototype'},
  motion:{
    orbitalStyle:'elegant',
    text:{hero:'cinematic',philosophy:'line',origin:'soft',atmosphere:'editorial',chef:'mask',visit:'rise'},
    media:{hero:'cinematic',origin:'depth',atmosphere:'depth',chef:'depth'},
    /* Class 45 · Ruta dorada en Origen (variante 5.13): 'on' | 'off'. Opcional; se elige en Studio › Motion. */
    originRoute:'off',
    /* Class 49 · Titular relleno (variante 5.6): 'off' | 'photo'. Foto dentro de las letras del hero y gotas que
       caen del borde inferior. `heroFillImage` vacío = la foto del primer plato activo. Studio › Motion › Hero. */
    heroFill:'off',
    heroFillImage:''
  },
  media:{
    hero:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_2a0413f3-7a7a-45a4-9fc3-1d63d737b488.png',fit:'cover',position:'50% 50%'},
    origin:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_5e88ce28-a269-420c-ac0f-fbaf6f0c7573.png',fit:'cover',position:'50% 50%'},
    /* Class 44: la Atmósfera ya no repite la foto del hero; es la terraza «después del sol» (DEMO). Copia propia en
       assets/home-depth/ para no descargar fotos de la Visita inmersiva con la visita apagada (ver su PROVENANCE.json). */
    atmosphere:{type:'image',url:'assets/home-depth/atmosfera.webp',fit:'cover',position:'50% 50%'},
    chef:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_7aca7ce4-b18c-49b5-a54c-c64cae3aefbc.png',fit:'cover',position:'50% 50%'}
  },
  dishes:[
    {id:'dish-01',catalog:{view:{src:'assets/depth-carousel/dish-01.webp'}},anchorScene:{image:'assets/anchor-scenes/runtime/scene-01-gamba-roja.webp',hit:{x:0.1756,y:0.1427,w:0.6488,h:0.4265},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.5000,y:0.3559}}},depthCarousel:{asset:'assets/depth-carousel/dish-01-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-c.webp','assets/depth-carousel/dish-06-decor-b.webp'],backgroundDecor:'assets/depth-carousel/dish-06-decor-a.webp',word:'FIRE',accent:'#ff6a3c',backgroundColor:'#1e0a05'},name:'Wild Red Prawn',meta:'Santa Pola · Fire · Citrus',short:'Red prawn, smoked almond, citrus beurre blanc and sea fennel.',price:'€28',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_bdf81ca0-1bf9-428a-86f9-97a68aed9cfb.png',ingredients:'Red prawn · smoked almond · citrus · sea fennel',origin:'Lonja de Santa Pola · Alicante',technique:'Olive wood charcoal · 38 seconds',pairing:'Moscatel seco · Alicante DOP',note:'Heat, iodine and citrus. Nothing else should get in the way.',allergens:'Shellfish · nuts',enabled:true},
    {id:'dish-02',catalog:{view:{src:'assets/depth-carousel/dish-02.webp'}},plating:{"stages":{"suspended":{"eyebrow":"01 · El bocado","title":"Atún rojo y naranja sanguina.","body":"Lomo de atún cortado al momento, cítrico sanguino y hoja de alcaparra. Así llega el bocado antes de abrirse."},"decomposed":{"eyebrow":"02 · Pieza a pieza","title":"Tres ingredientes. Ni uno más.","body":"Cada pieza que ves aquí es la que llega al plato."},"served":{"eyebrow":"03 · Servido","title":"Tu mesa te espera.","body":"Bluefin / Blood Orange · €31","cta":"Reservar mesa"}},"palette":{"suspended":"#121110","decomposed":"#efe6d6","served":"#f5eee2"},"plate":{"media":{"src":"assets/staged-plating/lumina/plate.webp","alt":"Plato de cerámica blanca"},"width":0.7913,"y":0.61},"pieces":[{"id":"citrus-a","ingredient":"citrus","label":"Naranja sanguina","note":"Cítrico de temporada","track":true,"width":0.2019,"media":{"src":"assets/staged-plating/lumina/citrus-a.webp","alt":"Rodaja de naranja sanguina"},"poses":{"suspended":{"x":0.4,"y":0.36,"r":-18,"s":1.2,"z":1},"decomposed":{"x":0.62,"y":0.48,"r":14,"s":1.1,"z":2},"served":{"x":0.34,"y":0.61,"r":-6,"s":1,"z":1}}},{"id":"citrus-b","ingredient":"citrus","label":"","note":"","track":false,"width":0.1726,"media":{"src":"assets/staged-plating/lumina/citrus-b.webp","alt":"Rodaja de naranja sanguina"},"poses":{"suspended":{"x":0.63,"y":0.5,"r":14,"s":1.15,"z":1},"decomposed":{"x":0.4,"y":0.82,"r":-10,"s":1,"z":2},"served":{"x":0.67,"y":0.67,"r":8,"s":0.98,"z":1}}},{"id":"fish-c","ingredient":"fish","label":"","note":"","track":false,"width":0.1969,"media":{"src":"assets/staged-plating/lumina/fish-c.webp","alt":"Loncha de atún rojo"},"poses":{"suspended":{"x":0.52,"y":0.55,"r":-10,"s":1.25,"z":2},"decomposed":{"x":0.24,"y":0.63,"r":16,"s":1.05,"z":3},"served":{"x":0.65,"y":0.55,"r":14,"s":1.02,"z":2}}},{"id":"fish-b","ingredient":"fish","label":"","note":"","track":false,"width":0.2059,"media":{"src":"assets/staged-plating/lumina/fish-b.webp","alt":"Loncha de atún rojo"},"poses":{"suspended":{"x":0.49,"y":0.46,"r":6,"s":1.25,"z":3},"decomposed":{"x":0.28,"y":0.38,"r":4,"s":1.1,"z":3},"served":{"x":0.54,"y":0.61,"r":-8,"s":1.05,"z":4}}},{"id":"fish-a","ingredient":"fish","label":"Atún rojo","note":"Mediterráneo occidental","track":false,"width":0.2242,"media":{"src":"assets/staged-plating/lumina/fish-a.webp","alt":"Loncha de atún rojo"},"poses":{"suspended":{"x":0.51,"y":0.37,"r":-4,"s":1.25,"z":4},"decomposed":{"x":0.58,"y":0.2,"r":-14,"s":1.1,"z":3},"served":{"x":0.43,"y":0.56,"r":-22,"s":1.05,"z":3}}},{"id":"leaf-a","ingredient":"leaf","label":"Hoja de alcaparra","note":"Encurtida en casa","track":false,"width":0.1265,"media":{"src":"assets/staged-plating/lumina/leaf-a.webp","alt":"Hoja de alcaparra"},"poses":{"suspended":{"x":0.59,"y":0.27,"r":34,"s":1.15,"z":5},"decomposed":{"x":0.61,"y":0.77,"r":40,"s":1.1,"z":4},"served":{"x":0.51,"y":0.49,"r":30,"s":0.9,"z":5}}},{"id":"leaf-b","ingredient":"leaf","label":"","note":"","track":false,"width":0.1121,"media":{"src":"assets/staged-plating/lumina/leaf-b.webp","alt":"Hoja de alcaparra"},"poses":{"suspended":{"x":0.37,"y":0.53,"r":-36,"s":1.1,"z":5},"decomposed":{"x":0.2,"y":0.15,"r":-30,"s":1,"z":4},"served":{"x":0.41,"y":0.71,"r":-40,"s":0.88,"z":5}}}]},anchorScene:{image:'assets/anchor-scenes/runtime/scene-02-atun-rojo.webp',hit:{x:0.1783,y:0.1213,w:0.6355,h:0.4151},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4960,y:0.3288}}},depthCarousel:{asset:'assets/depth-carousel/dish-02-food.webp',foregroundDecor:['assets/depth-carousel/dish-02-decor-b.webp','assets/depth-carousel/dish-04-decor-a.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-b.webp',word:'BLUEFIN',accent:'#4f8dff',backgroundColor:'#050f22'},name:'Bluefin / Blood Orange',meta:'Mediterranean · Raw · Ponzu',short:'Bluefin tuna, blood orange, caper leaf and black olive dust.',price:'€31',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_0787565e-8cf4-4fd3-86c2-0583aa9eaece.png',ingredients:'Bluefin tuna · blood orange · ponzu · caper leaf',origin:'Western Mediterranean',technique:'Hand-cut · cold dressed',pairing:'Brut nature rosé',note:'Acid first, then fat, then the sea.',allergens:'Fish · soy',enabled:true},
    {id:'dish-03',catalog:{view:{src:'assets/depth-carousel/dish-03.webp'}},orbitalFood:{orbitScale:1.06,rotationBias:-3},anchorScene:{image:'assets/anchor-scenes/runtime/scene-03-alcachofa-brasa.webp',hit:{x:0.1809,y:0.1526,w:0.6346,h:0.3837},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4982,y:0.3445}}},depthCarousel:{asset:'assets/depth-carousel/dish-03-food.webp',foregroundDecor:['assets/depth-carousel/dish-03-decor-a.webp','assets/depth-carousel/dish-04-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-04-decor-b.webp',word:'EMBER',accent:'#b9e24d',backgroundColor:'#101c07'},name:'Charred Artichoke',meta:'Vega Baja · Smoke · Hazelnut',short:'Caramelised artichoke, smoked yolk, parsley oil and toasted hazelnut.',price:'€22',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_106d173c-2fe5-4763-bccc-59ecfe401244.png',ingredients:'Artichoke · egg yolk · hazelnut · parsley oil',origin:'Vega Baja · Alicante',technique:'Ember-roasted · glazed',pairing:'Fondillón-inspired vermouth',note:'Vegetal bitterness deserves the same ceremony as seafood.',allergens:'Egg · nuts',enabled:true},
    {id:'dish-04',catalog:{view:{src:'assets/depth-carousel/dish-04.webp'}},anchorScene:{image:'assets/anchor-scenes/runtime/scene-04-lubina-salvaje.webp',hit:{x:0.1774,y:0.1569,w:0.6337,h:0.3944},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4942,y:0.3541}}},depthCarousel:{asset:'assets/depth-carousel/dish-04-food.webp',foregroundDecor:['assets/depth-carousel/dish-04-decor-a.webp','assets/depth-carousel/dish-04-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-a.webp',word:'SEA',accent:'#34d3c6',backgroundColor:'#041d1d'},name:'Wild Sea Bass',meta:'Calpe · Saffron · Fennel',short:'Crisp-skinned sea bass, saffron sauce, leek and translucent fennel.',price:'€34',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_5aa3ae73-18a3-40e5-a05d-6c99799facb3.png',ingredients:'Sea bass · saffron · leek · fennel',origin:'Calpe coast · Alicante',technique:'Plancha · skin-side crisp',pairing:'Marina Alta white',note:'Crisp skin, soft centre, saffron held just below perfume.',allergens:'Fish · dairy',enabled:true},
    {id:'dish-05',catalog:{view:{src:'assets/depth-carousel/dish-05.webp'}},anchorScene:{image:'assets/anchor-scenes/runtime/scene-05-presa-iberica.webp',hit:{x:0.1756,y:0.1484,w:0.6390,h:0.3966},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4951,y:0.3466}}},depthCarousel:{asset:'assets/depth-carousel/dish-05-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-b.webp','assets/depth-carousel/dish-06-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-b.webp',word:'IBERIAN',accent:'#ef5b7e',backgroundColor:'#1d0611'},name:'Iberian Presa',meta:'Dehesa · Ember · PX',short:'Iberian presa, roasted aubergine, Pedro Ximénez and spring onion.',price:'€36',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_901a0cde-ba99-48f4-a012-68bae6baf49f.png',ingredients:'Iberian pork · aubergine · PX · spring onion',origin:'Extremadura · Spain',technique:'Hard sear · ember rest',pairing:'Monastrell · Alicante DOP',note:'Smoke should frame the meat, never cover it.',allergens:'Sulphites',enabled:true},
    {id:'dish-06',catalog:{view:{src:'assets/depth-carousel/dish-06.webp'}},orbitalFood:{word:'HONEY',orbitScale:.96,rotationBias:4},depthCarousel:{asset:'assets/depth-carousel/dish-06-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-a.webp','assets/depth-carousel/dish-04-decor-a.webp'],backgroundDecor:'assets/depth-carousel/dish-06-decor-b.webp',word:'HONEY',accent:'#ffc23d',backgroundColor:'#201202'},name:'Burnt Honey Citrus',meta:'Alicante · Honey · Verbena',short:'Burnt-honey ice cream, citrus, olive-oil sponge and almond praline.',price:'€16',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_1e54d625-3cab-4d8a-be7d-87b1d92c824b.png',ingredients:'Burnt honey · citrus · olive oil · almond',origin:'Alicante citrus & local honey',technique:'Churned · candied · aerated',pairing:'Late-harvest Moscatel',note:'Dessert with enough bitterness to keep the night awake.',allergens:'Dairy · egg · nuts',enabled:true}
  ]
};

/* PROJECT 07 PREMIUM — the pizza product story layer.

   The slice GEOMETRY lives in assets/pizza-motion/slices-manifest.json, generated by
   the ingest pipeline and not user-editable. This is the other half: the story and
   the commerce, joined to the manifest by `id`, editable in Studio and persisted by
   the existing project state — no parallel settings system.

   demoContent: true means exactly that. The ingredients and editorial copy are demo
   material to prove the composition; `price` stays null on every product because
   there is no authentic price yet, and a null price is never rendered. Nothing here
   is presented as official restaurant information. */
window.RestaurantDefaults.pizzaSliceOrbit={
  brand:{
    restaurantName:'LÚMINA',
    collectionName:'Pizza selection',
    /* used for every product when perProductWorlds is off */
    accent:'#d8ff4f',
    perProductWorlds:true,
    backgroundTypography:true,
    ctaPriority:'order',
    orderUrl:'',
    reservationUrl:''
  },
  products:[
    {id:'quattro-formaggi',name:'4 Quesos',
      mood:'CREMA',descriptor:'cremosa · sedosa · intensa',
      headlineOverline:'ESTA NOCHE, ELIGE',headlineLead:'la porción de',
      headlineTail:'Cuatro quesos fundidos en una sola nota, larga y serena.',
      ingredients:'Mozzarella fior di latte · gorgonzola · pecorino · parmesano',
      price:null,accent:'#f0c96a',
      background:{a:'#1a1408',b:'#07060a',glow:'rgba(240,201,106,.22)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'barbacoa',name:'Barbacoa',
      mood:'HUMO',descriptor:'ahumada · dulce · profunda',
      headlineOverline:'SLOW AND LOW',headlineLead:'la porción de',
      headlineTail:'Primero el humo, después el dulzor. Sin prisa.',
      ingredients:'Ternera braseada · salsa barbacoa · cebolla roja · mozzarella',
      price:null,accent:'#e08a4b',
      background:{a:'#1b0f06',b:'#060505',glow:'rgba(224,138,75,.22)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'carbonara',name:'Carbonara',
      mood:'ORO',descriptor:'cremosa · especiada · dorada',
      headlineOverline:'ROMAN, ON PURPOSE',headlineLead:'la porción de',
      headlineTail:'Huevo, pimienta y paciencia. El lujo más antiguo.',
      ingredients:'Guanciale · huevo · pecorino romano · pimienta negra',
      price:null,accent:'#f2b338',
      background:{a:'#1c1305',b:'#070604',glow:'rgba(242,179,56,.22)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'diavola',name:'Diavola',
      mood:'FUEGO',descriptor:'picante · ahumada · rotunda',
      headlineOverline:'ESTA NOCHE, ELIGE',headlineLead:'la porción de',
      headlineTail:'Fuego en el centro de la mesa.',
      ingredients:'Tomate San Marzano · fior di latte · salami picante · albahaca',
      price:null,accent:'#ff5a2b',
      background:{a:'#210a05',b:'#080404',glow:'rgba(255,90,43,.24)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'margarita',name:'Margarita',
      mood:'CLÁSICA',descriptor:'limpia · luminosa · esencial',
      headlineOverline:'THE ORIGINAL ARGUMENT',headlineLead:'la porción de',
      headlineTail:'Tres ingredientes sin donde esconderse.',
      ingredients:'Tomate San Marzano · fior di latte · albahaca · aceite de oliva',
      price:null,accent:'#e8443f',
      background:{a:'#1d0a09',b:'#060505',glow:'rgba(232,68,63,.20)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'mortadela-pistacho',name:'Mortadela y Pistacho',
      mood:'SEDA',descriptor:'delicada · avellanada · suave',
      headlineOverline:'A SOFTER KIND OF',headlineLead:'la porción de',
      headlineTail:'Seda, sal y un final verde y mantecoso.',
      ingredients:'Mortadela de Bolonia · pistacho · stracciatella · limón',
      price:null,accent:'#a8d06a',
      background:{a:'#101707',b:'#060705',glow:'rgba(168,208,106,.20)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'prosciutto-funghi',name:'Prosciutto Funghi',
      mood:'BOSQUE',descriptor:'terrosa · sabrosa · aromática',
      headlineOverline:'A SOFTER KIND OF',headlineLead:'la porción de',
      headlineTail:'Seda, tierra y profundidad sabrosa.',
      ingredients:'Prosciutto di Parma · champiñón · mozzarella · tomillo',
      price:null,accent:'#c98f5a',
      background:{a:'#150f08',b:'#050505',glow:'rgba(201,143,90,.20)'},
      orderUrl:'',available:true,demoContent:true},

    {id:'verduras',name:'Verduras',
      mood:'HUERTA',descriptor:'fresca · verde · vibrante',
      headlineOverline:'STRAIGHT FROM THE ROW',headlineLead:'la porción de',
      headlineTail:'La verdura tratada como protagonista.',
      ingredients:'Calabacín · pimiento · berenjena · cebolla roja · oliva negra',
      price:null,accent:'#7fd18a',
      background:{a:'#0a1610',b:'#040605',glow:'rgba(127,209,138,.20)'},
      orderUrl:'',available:true,demoContent:true}
  ]
};

/* PROJECT 06 — CIRCULAR DISH ROTATOR, dentro del Project State.

   AUDITADO antes de escribir esto, porque tener ocho pizzas no basta para declarar dos
   motores equivalentes:

     · los PRODUCTOS sí son los mismos. Las ocho pizzas de `pizzaSliceOrbit` coinciden
       una a una por nombre con los ocho sectores de Circular, y sus campos son un
       superset (`headlineLead`/`headlineTail` cubren `lead`/`tail`). Así que Circular
       NO recibe un catálogo propio: los lee de ahí mediante un adapter de sólo lectura.
     · la GEOMETRÍA no. El orden de los ocho sectores de Circular corresponde a las
       porciones de UNA fotografía horneada, así que la unión se hace por NOMBRE y el
       orden lo sigue mandando el motor. Unir por índice desincronizaría foto y etiqueta.
     · el PRECIO tampoco. `pizzaSliceOrbit` deja `price:null` a propósito en las ocho
       —no hay precio auténtico— y Circular sí muestra precio en su composición. Un
       `price` nulo del proyecto conserva el valor demo del motor en vez de vaciarlo.

   Lo único que le faltaba a Circular en el proyecto es esto: sus tres referencias de
   media. No es un almacén nuevo — es el contrato mínimo dentro del Project State que ya
   existe, resuelto por la Media Library de siempre:

     ''                  → se mantiene el asset demo del motor (fallback legítimo)
     'slot:atmosphere'   → la ranura de media del proyecto con ese nombre
     'https://…' | 'assets/…' → una URL directa

   Se dejan vacías a propósito: pre-cablear una ranura sería inventar contenido que el
   restaurante no ha elegido. */
window.RestaurantDefaults.circularDishRotator={
  /* de dónde salen los productos; no se duplica el catálogo */
  productsFrom:'pizzaSliceOrbit',
  media:{logo:'',wheel:'',background:''}
};

/* PROJECT 09 — SCROLL TRAVELER.

   A page-level capability, not another product carousel: ONE object persists across
   several sections and travels through the page as the visitor scrolls.

   The route is DATA. The renderer contains no product and no section knowledge — no
   `if dish === gamba`, no `if section === chef`. Swap the source and the route and the
   same engine carries a lemon, a bottle or a logo.

   Coordinates are viewport-relative (vw/vh) because the traveler is a fixed overlay:
   that is what makes each chapter's composition predictable at any page length.
   `layer` is a discrete state, not a tween — z-index cannot be interpolated
   meaningfully, so it hands over at the midpoint of a segment. */
window.RestaurantDefaults.scrollTraveler={
  enabled:true,
  preset:'red-prawn',
  /* how much of the designed amplitude to apply: the restaurant picks a language,
     not bezier control points */
  intensity:1,
  scale:1,
  rotationIntensity:1,
  /* dish-01 is the canonical product record — this is a reference to it, not a copy.
     The asset is the cleaned runtime cut of the approved master: see
     scripts/build-traveler-asset.mjs for why a traveller cannot use the stage cut. */
  source:{type:'dish',dishId:'dish-01',
    asset:'assets/scroll-traveler/runtime/dish-01-prawn.webp',
    alt:'Gamba roja salvaje',altEn:'Wild red prawn'},
  /* Desktop route. Each chapter is an intentional composition, not a diagonal drift. */
  route:[
    /* clear of the product stage. Centred on it, the traveller landed among the
       carousel's own plates — the same dish, so it read as a duplicate instead of as
       the one object that is about to leave and travel the page. */
    {anchor:'#signature',chapter:'signature',x:78,y:74,scale:1,rotation:-6,opacity:1,layer:'front',blur:0},
    {anchor:'#experience',chapter:'origin',x:24,y:46,scale:.74,rotation:14,opacity:1,layer:'behind',blur:0},
    {anchor:'.experience-section',chapter:'atmosphere',x:78,y:44,scale:.88,rotation:-16,opacity:1,layer:'between',blur:0},
    {anchor:'.chef-section',chapter:'chef',x:30,y:58,scale:.96,rotation:6,opacity:1,layer:'front',blur:0},
    /* the finale is the biggest the object ever gets, and it lands centred on the
       reservation banner — so it goes BEHIND the page's own copy. At `front` it
       covered "Toma asiento." and the CTA; behind them it reads as the dish arriving
       through the invitation, and every word stays legible. */
    {anchor:'#visit',chapter:'visit',x:52,y:44,scale:1.14,rotation:0,opacity:1,layer:'between',blur:0}
  ],
  /* Mobile is its own route, not shrunken desktop: lower amplitude, fewer crossings,
     and positions that keep the copy columns clear on a 390px screen. */
  /* Mobile scales are NOT the desktop ones reduced: the object's box is already much
     smaller on a narrow screen (see styles-v14.css), so reusing desktop multipliers
     would leave a 70px dish nobody can read. These are chosen against the real 390px
     layout — the object sits in each section's open space, behind the type where the
     type matters and in front of the photograph where there is nothing to obscure. */
  routeMobile:[
    {anchor:'#signature',chapter:'signature',x:64,y:36,scale:.95,rotation:-5,opacity:1,layer:'front',blur:0},
    {anchor:'#experience',chapter:'origin',x:32,y:18,scale:.86,rotation:11,opacity:1,layer:'behind',blur:0},
    {anchor:'.experience-section',chapter:'atmosphere',x:66,y:52,scale:.92,rotation:-12,opacity:1,layer:'between',blur:0},
    {anchor:'.chef-section',chapter:'chef',x:34,y:44,scale:.98,rotation:5,opacity:1,layer:'front',blur:0},
    {anchor:'#visit',chapter:'visit',x:50,y:40,scale:1.12,rotation:0,opacity:1,layer:'between',blur:0}
  ]
};

/* PRODUCT ENGINE — UNIFIED PRODUCT DETAIL.

   La ficha pertenece al Product Engine, no al Motion Engine: el motor decide cuál es
   el producto activo, la ficha decide cómo se cuenta. Este contrato es lo único que
   comparten, y es opcional.

   `trigger` describe QUÉ abre la ficha, no cómo se anima nada:
     'product'             sólo al pulsar el producto activo
     'button'              sólo desde el CTA "Ver plato"
     'product-and-button'  ambos (por defecto)
     'off' no existe: para eso está `enabled`.

   `fields` son bloques de contenido, no de diseño. Un campo en false se oculta; un
   campo en true que el producto no tiene TAMBIÉN se oculta — nunca se rellena. */
window.RestaurantDefaults.productDetail={
  enabled:true,
  trigger:'product-and-button',
  fields:{
    description:true,
    ingredients:true,
    origin:true,
    technique:true,
    pairing:true,
    allergens:true,
    story:true
  }
};


/* CLASS 29 — Cambio de superficie. Contenido del módulo (apagado por defecto): el
   objeto (render + geometría de su cámara) y los productos con su etiqueta PLANA.
   El motor no conoce ningún producto; todo sale de aquí o del Project State. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
/* vive en `modules`: el Project State conserva ahí las claves que no conoce, y fuera de
   `modules` se perderían al guardar */
window.RestaurantDefaults.modules.surfaceSwap={
  "enabled": false,
  "eyebrow": "Obrador · helados de la casa",
  "title": "La misma tarrina, otro sabor.",
  "object": {
    "image": {
      "src": "assets/surface-swap/objects/tub.webp"
    },
    "geometry": {
      "width": 880,
      "height": 960,
      "pxPerUnit": 376.47058823529414,
      "elevationDeg": 12,
      "center": [
        440.0,
        480.0
      ],
      "centerHeight": 0.69,
      "radius": 1.0,
      "band": [
        0.1,
        1.12
      ]
    }
  },
  "motion": {
    "turns": 1,
    "seam": true
  },
  "items": [
    {
      "id": "avellana",
      "name": "Avellana tostada",
      "note": "Avellana del Piamonte tostada en casa, leche fresca y una pizca de sal.",
      "bg": "#e8d6bf",
      "ink": "#2f1d12",
      "label": {
        "src": "assets/surface-swap/lumina/avellana.webp"
      }
    },
    {
      "id": "limon",
      "name": "Limón y albahaca",
      "note": "Sorbete sin lácteos: limón de Murcia y albahaca recién cortada.",
      "bg": "#eef0c9",
      "ink": "#294222",
      "label": {
        "src": "assets/surface-swap/lumina/limon.webp"
      }
    },
    {
      "id": "cacao",
      "name": "Cacao 70 %",
      "note": "Cacao de Ecuador, intenso y poco dulce.",
      "bg": "#2a1b14",
      "ink": "#f1e2cb",
      "label": {
        "src": "assets/surface-swap/lumina/cacao.webp"
      }
    }
  ]
};
/* CLASS 30 — RELATO DE PROCESO · contenido de LÚMINA (apagado por defecto).
   Vive en `modules`: el Project State conserva ahí las claves que no conoce, y fuera de
   `modules` se perderían al guardar. `anchor` = centro y anchura del protagonista en cada
   foto (fracciones de la imagen); el motor lo mantiene quieto en `frame`. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.processStory={
  "enabled": false,
  "eyebrow": "Cocina abierta · cómo se hace",
  "title": "La hamburguesa de la casa, paso a paso.",
  "cta": {
    "label": "Reservar mesa",
    "href": ""
  },
  "stages": [
    {
      "id": "elegir",
      "kicker": "Mercado · 08:00",
      "title": "Empieza en el mercado.",
      "text": "Carne de vaca madurada, pan de masa madre del obrador de al lado y la huerta de la semana.",
      "image": {
        "src": "assets/process-story/lumina/01-elegir.webp",
        "content": {"x0": 0.3475, "y0": 0.148, "x1": 0.9425, "y1": 0.916}
      },
      "anchor": {"x": 0.45, "y": 0.516, "size": 0.175},
      "bg": "#efe6d6",
      "ink": "#2a1d14",
      "light": {
        "warmth": 0,
        "exposure": 0,
        "vignette": 0.12
      }
    },
    {
      "id": "marcar",
      "kicker": "Plancha · 260 °C",
      "title": "Fuego vivo.",
      "text": "La carne se marca sin prisa sobre hierro muy caliente: costra por fuera, jugosa por dentro.",
      "image": {
        "src": "assets/process-story/lumina/02-marcar.webp",
        "content": {"x0": 0.36, "y0": 0.286, "x1": 0.7775, "y1": 0.754}
      },
      "anchor": {
        "x": 0.5687,
        "y": 0.512,
        "size": 0.3725
      },
      "bg": "#1a120d",
      "ink": "#f3e4cf",
      "light": {
        "warmth": 0.75,
        "exposure": -0.15,
        "vignette": 0.62
      }
    },
    {
      "id": "fundir",
      "kicker": "Un minuto más",
      "title": "El queso, en el último momento.",
      "text": "Cheddar curado que se funde con el calor que guarda la carne.",
      "image": {
        "src": "assets/process-story/lumina/03-fundir.webp",
        "content": {"x0": 0.2975, "y0": 0.248, "x1": 0.6525, "y1": 0.753}
      },
      "anchor": {
        "x": 0.475,
        "y": 0.554,
        "size": 0.3025
      },
      "bg": "#1d130e",
      "ink": "#f3e4cf",
      "light": {
        "warmth": 0.85,
        "exposure": -0.08,
        "vignette": 0.55
      }
    },
    {
      "id": "montar",
      "kicker": "Sobre la tabla",
      "title": "Se monta al momento.",
      "text": "Salsa de la casa, tomate en rodajas, cebolla morada y lechuga de temporada. Nada espera en la cocina.",
      "image": {
        "src": "assets/process-story/lumina/04-montar.webp",
        "content": {"x0": 0.21, "y0": 0.31, "x1": 0.74, "y1": 0.929}
      },
      "anchor": {
        "x": 0.4756,
        "y": 0.554,
        "size": 0.2562
      },
      "bg": "#e8d9c2",
      "ink": "#2a1d14",
      "light": {
        "warmth": 0.18,
        "exposure": 0,
        "vignette": 0.18
      }
    },
    {
      "id": "servir",
      "kicker": "A la mesa",
      "title": "La de la casa.",
      "text": "Así sale cada vez: del mercado a tu mesa en menos de diez minutos.",
      "image": {
        "src": "assets/process-story/lumina/05-servir.webp",
        "content": {"x0": 0.3912, "y0": 0.194, "x1": 0.8838, "y1": 0.845}
      },
      "anchor": {"x": 0.6306, "y": 0.631, "size": 0.3962},
      "bg": "#f3e9da",
      "ink": "#2a1d14",
      "light": {
        "warmth": 0.08,
        "exposure": 0.04,
        "vignette": 0.08
      }
    }
  ],
  "frame": {
    "desktop": {
      "x": 0.64,
      "y": 0.55,
      "size": 0.34
    },
    "mobile": {
      "x": 0.5,
      "y": 0.36,
      "size": 0.5
    }
  },
  "motion": {
    "register": true,
    "push": 0.05,
    "feather": 0.12
  }
};

/* CLASS 31 — CINTA · contenido de LÚMINA (apagado por defecto). Vive en `modules`:
   el Project State sólo conserva ahí las claves que no conoce. Las fotos son los
   recortes cenitales del carrusel de profundidad; el motor dibuja el plato debajo. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.conveyor={
  "enabled": false,
  "eyebrow": "Barra · la carta desfila",
  "title": "La carta, en marcha.",
  "cta": {
    "label": "Reservar mesa",
    "href": ""
  },
  "items": [
    {
      "id": "gamba-roja",
      "name": "Gamba roja salvaje",
      "desc": "Almendra ahumada, beurre blanc de cítricos e hinojo marino.",
      "price": "28 €",
      "image": {
        "src": "assets/depth-carousel/dish-01-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#ece4d6",
      "plateRim": "#d6cbb8",
      "scale": 1
    },
    {
      "id": "atun-naranja",
      "name": "Atún rojo y naranja sanguina",
      "desc": "Hoja de alcaparra y polvo de aceituna negra.",
      "price": "31 €",
      "image": {
        "src": "assets/depth-carousel/dish-02-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#3d5a7a",
      "plateRim": "#2c4560",
      "scale": 1
    },
    {
      "id": "alcachofa",
      "name": "Alcachofa a la brasa",
      "desc": "Yema ahumada, aceite de perejil y avellana tostada.",
      "price": "22 €",
      "image": {
        "src": "assets/depth-carousel/dish-03-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#2b2a29",
      "plateRim": "#1d1c1b",
      "scale": 1
    },
    {
      "id": "lubina",
      "name": "Lubina salvaje",
      "desc": "Piel crujiente, salsa de azafrán, puerro e hinojo.",
      "price": "34 €",
      "image": {
        "src": "assets/depth-carousel/dish-04-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#b9c4b1",
      "plateRim": "#9aa892",
      "scale": 1
    },
    {
      "id": "presa",
      "name": "Presa ibérica",
      "desc": "Berenjena asada, Pedro Ximénez y cebolleta.",
      "price": "36 €",
      "image": {
        "src": "assets/depth-carousel/dish-05-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#a4532f",
      "plateRim": "#87401f",
      "scale": 1
    },
    {
      "id": "citricos",
      "name": "Cítricos y miel quemada",
      "desc": "Helado de miel quemada, bizcocho de aceite y praliné de almendra.",
      "price": "16 €",
      "image": {
        "src": "assets/depth-carousel/dish-06-food.webp"
      },
      "plate": "ceramic",
      "plateColor": "#d8c8ad",
      "plateRim": "#c2b08f",
      "scale": 1
    }
  ],
  "belt": {
    "slat": "#ecebe7",
    "seam": "#8f8e8a",
    "rail": "#c7cad0",
    "table": "#3a2417",
    "ink": "#f3ece2",
    "slats": 4
  },
  "layout": {
    "desktop": {
      "y": 0.52,
      "band": 0.4,
      "visible": 2.4
    },
    "mobile": {
      "y": 0.42,
      "band": 0.3,
      "visible": 1.7
    }
  },
  "motion": {
    "pitch": 1.5,
    "dwell": 0.35,
    "length": 70,
    "loop": true
  }
};

/* CLASS 32 — PEDIDO · LÚMINA (apagado por defecto). Vive en `modules`: el Project State
   sólo conserva ahí las claves que no conoce. Los extras se cuelgan del id de cada plato
   de ESTA carta; el motor no conoce ninguno. Salida en modo de prueba: no envía ni cobra. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.order={
  "enabled": false,
  "currency": "EUR",
  "locale": "es-ES",
  "fly": true,
  "labels": {
    "bag": "Pedido",
    "title": "Tu pedido",
    "add": "Añadir al pedido"
  },
  "output": {
    "mode": "simulated",
    "whatsapp": {
      "phone": "",
      "intro": "Hola, quiero hacer este pedido:"
    },
    "link": {
      "url": "",
      "label": "Ir a la página de pedidos"
    }
  },
  "goal": {
    "enabled": true,
    "amount": 60,
    "reward": "el postre de la casa",
    "pending": "Te faltan {rest} para {reward}.",
    "reached": "Conseguido: {reward} va de nuestra parte."
  },
  "commonExtras": [
    {
      "id": "pan-masa-madre",
      "label": "Pan de masa madre y aceite",
      "price": 3.5
    }
  ],
  "dishExtras": [
    {
      "dishId": "dish-01",
      "extras": [
        {
          "id": "gamba-extra",
          "label": "Gamba roja extra",
          "price": 9
        }
      ]
    },
    {
      "dishId": "dish-02",
      "extras": [
        {
          "id": "aceituna",
          "label": "Caviar de aceituna negra",
          "price": 6
        }
      ]
    },
    {
      "dishId": "dish-03",
      "extras": [
        {
          "id": "trufa",
          "label": "Trufa negra rallada",
          "price": 7
        }
      ]
    },
    {
      "dishId": "dish-04",
      "extras": [
        {
          "id": "patata",
          "label": "Patata confitada",
          "price": 4
        }
      ]
    },
    {
      "dishId": "dish-05",
      "extras": [
        {
          "id": "foie",
          "label": "Escalope de foie",
          "price": 8
        }
      ]
    },
    {
      "dishId": "dish-06",
      "extras": [
        {
          "id": "helado",
          "label": "Bola de helado de vainilla",
          "price": 3
        }
      ]
    }
  ],
  "unavailable": []
};

/* CLASS 33 — RAYOS X · LÚMINA (apagado por defecto). Sin escenas propias toma los
   primeros platos de la carta y la lente los revela como radiografía; el restaurante
   puede subir la foto de DENTRO (corte, cocina) con el mismo encuadre en el Studio. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.xray={
  "enabled": false,
  "eyebrow": "Mira dentro",
  "title": "Lo que no se ve también se cocina",
  "lead": "Pasa la lente por el plato. Cuando tengamos la foto del corte, la verás aquí; mientras, el plato se revela como una radiografía.",
  "hint": {
    "pointer": "Pasa el ratón por la foto",
    "touch": "Toca la foto para mirar dentro"
  },
  "labels": {
    "inside": "Ver dentro",
    "outside": "Ver fuera",
    "dish": "Ver la ficha"
  },
  "look": "radiografia",
  "fromMenu": 3,
  "lens": {
    "size": 0.34,
    "edge": 0.22,
    "ring": "#f3ece2",
    "follow": 0.2
  },
  "items": []
};

/* CLASS 34 — MESA GIRATORIA · LÚMINA (apagado por defecto). Sin platos propios lleva los
   primeros platos de la carta (la foto recortada si la hay); la ficha enseña origen, técnica
   y maridaje, y «Añadir al pedido» sólo aparece si el Pedido (Class 32) está encendido. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.turntable={
  "enabled": false,
  "eyebrow": "La mesa",
  "title": "Gira la mesa y elige",
  "lead": "Arrastra la mesa: el plato que queda delante te cuenta de dónde viene. Tócalo para ver su ficha y pedirlo.",
  "labels": {
    "count": "La mesa · {n} platos",
    "hint": "Arrastra para girar la mesa",
    "back": "Volver a la mesa",
    "add": "Añadir al pedido",
    "dish": "Ver la ficha",
    "prev": "Plato anterior",
    "next": "Plato siguiente",
    "added": "Añadido al pedido"
  },
  "fromMenu": 6,
  "facts": [
    {
      "label": "Origen",
      "field": "origin"
    },
    {
      "label": "Técnica",
      "field": "technique"
    },
    {
      "label": "Maridaje",
      "field": "pairing"
    }
  ],
  "qty": {
    "label": "Raciones",
    "options": [
      1,
      2,
      3
    ],
    "default": 1
  },
  "table": {
    "tilt": 0.3,
    "depth": 0.5,
    "blur": 2.5,
    "auto": 0,
    "rim": "#c9a55c",
    "surface": "#1c1a17"
  },
  "items": []
};

/* CLASS 35 — ARMA TU PLATO · LÚMINA (apagado por defecto). «Menú a tu gusto»: un entrante,
   un principal y el postre de su propia carta, cada uno con su foto recortada. Los
   precios salen de la carta; «Añadir al pedido» sólo aparece con el Pedido (Class 32). */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.composer={
  "enabled": false,
  "mode": "menu",
  "eyebrow": "A tu gusto",
  "title": "Arma tu menú",
  "lead": "Elige un entrante, un principal y el postre. Cada plato se sienta en la bandeja; tócalo para ver su ficha.",
  "labels": {
    "add": "Añadir el menú al pedido",
    "total": "Tu menú"
  },
  "groups": [
    {"id": "entrante", "label": "Entrante", "options": [{"id": "gamba", "dishId": "dish-01"}, {"id": "atun", "dishId": "dish-02"}, {"id": "alcachofa", "dishId": "dish-03"}]},
    {"id": "principal", "label": "Principal", "options": [{"id": "lubina", "dishId": "dish-04"}, {"id": "presa", "dishId": "dish-05"}]},
    {"id": "postre", "label": "Postre", "optional": true, "options": [{"id": "citricos", "dishId": "dish-06"}]}
  ],
  "box": {"size": 6, "columns": 3, "requireFull": true, "items": []},
  "stage": {"surface": "#efe8dc", "rim": "#c9a55c", "crop": "none"}
};

/* CLASS 36 — BODEGA · LÚMINA (apagado por defecto). La bodega de la carta: los seis vinos
   que la propia carta pone en el maridaje de cada plato, cada uno enlazado a su plato.
   Precios por copa y botella DE EJEMPLO: se cambian en el Studio. Sin foto del local, la
   pared y la balda se dibujan; con una foto subida en el Studio, se marcan sobre ella. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.cellar={
  "enabled": false,
  "eyebrow": "La bodega",
  "title": "Cada plato, su copa",
  "lead": "Los vinos con los que maridamos la carta. Saca una botella para ver su etiqueta, su precio y el plato al que acompaña.",
  "labels": {
    "count": "{n} vinos en la carta",
    "hint": "Saca una botella de la estantería"
  },
  "wines": [
    {"id": "moscatel-seco", "image": {"src": "assets/biblioteca/bodega/botella-blanco.webp"}, "name": "Moscatel seco", "type": "blanco", "do": "Alicante DOP", "grape": "Moscatel",
     "notes": "Seco, floral y salino.", "glass": "€7", "bottle": "€32", "dishes": ["dish-01"], "label": {"color": "#efe6cf"}},
    {"id": "brut-nature-rose", "image": {"src": "assets/biblioteca/bodega/botella-cava.webp"}, "name": "Brut nature rosé", "type": "espumoso",
     "notes": "Burbuja fina y sin azúcar añadido.", "glass": "€8", "bottle": "€38", "dishes": ["dish-02"], "label": {"color": "#f1d5cf"}},
    {"id": "vermut-fondillon", "image": {"src": "assets/biblioteca/bodega/botella-vermut.webp"}, "name": "Vermut al estilo Fondillón", "type": "generoso", "do": "Alicante",
     "notes": "Rancio, especiado, de aperitivo.", "glass": "€6", "dishes": ["dish-03"], "label": {"color": "#1f1a16", "ink": "#e6c98a"}},
    {"id": "blanco-marina-alta", "image": {"src": "assets/biblioteca/bodega/botella-blanco.webp"}, "name": "Blanco de la Marina Alta", "type": "blanco", "do": "Marina Alta",
     "notes": "Fresco y mediterráneo.", "glass": "€7", "bottle": "€30", "dishes": ["dish-04"], "label": {"color": "#dfe7e1"}},
    {"id": "monastrell", "image": {"src": "assets/biblioteca/bodega/botella-tinto.webp"}, "name": "Monastrell", "type": "tinto", "do": "Alicante DOP",
     "notes": "Fruta negra y tanino amable.", "glass": "€8", "bottle": "€36", "dishes": ["dish-05"], "label": {"color": "#6b1224"}},
    {"id": "moscatel-tardio", "image": {"src": "assets/biblioteca/bodega/botella-jerez.webp"}, "name": "Moscatel de vendimia tardía", "type": "dulce", "grape": "Moscatel",
     "notes": "Miel, piel de cítrico y flor blanca.", "glass": "€6", "bottle": "€28", "dishes": ["dish-06"], "label": {"color": "#e7c46a"}}
  ],
  "scene": {
    "photo": {"src": "assets/biblioteca/bodega/pared-bodega.webp"},
    "wall": {"x": 0.12, "y": 0.03, "w": 0.76, "h": 0.54},
    "ledges": [{"x0": 0.11, "x1": 0.89, "y": 0.742}],
    "wallColor": "#1c1613", "ledgeColor": "#6e4a2c", "accent": "#e8b27a", "light": true
  },
  "bottle": {"height": 130, "photos": "library"},
  "sound": {"enabled": false}
};

/* CLASS 37 — LUPA · LÚMINA (apagado por defecto). Tres platos de la carta, con su foto
   recortada (850 px de ancho: la lupa no pasa del aumento que esa foto permite) y lo que lleva cada
   uno, colocado sobre la foto. Los elementos salen de los ingredientes de la carta; la
   posición de cada uno sobre la foto es una propuesta que el restaurante revisa en el
   Studio. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.loupe={
  "enabled": false,
  "eyebrow": "Míralo de cerca",
  "title": "Lo que sólo se ve de cerca",
  "lead": "Pasea la lupa por el plato: la lista te dice qué estás mirando.",
  "lens": {"zoom": 2.4, "size": 0.34, "rim": "#c9a55c"},
  "items": [
    {"id": "gamba-roja", "dishId": "dish-01", "image": "assets/depth-carousel/dish-01-food.webp", "zones": [
      {"id": "gamba", "label": "Gamba roja", "text": "De la lonja de Santa Pola, a la brasa de leña de olivo: treinta y ocho segundos.", "tags": ["Lonja de Santa Pola", "Brasa de olivo"], "x": 0.64, "y": 0.52, "r": 0.12},
      {"id": "almendra", "label": "Almendra ahumada", "text": "La almendra ahumada, junto a la gamba.", "tags": ["Ahumada"], "x": 0.76, "y": 0.30, "r": 0.08},
      {"id": "beurre-blanc", "label": "Beurre blanc de cítricos", "text": "Puntos de beurre blanc de cítricos alrededor.", "tags": ["Cítricos"], "x": 0.47, "y": 0.52, "r": 0.05},
      {"id": "hinojo", "label": "Hinojo marino", "text": "Hinojo marino, fresco, por encima.", "tags": ["Fresco"], "x": 0.83, "y": 0.45, "r": 0.07}
    ]},
    {"id": "alcachofa", "dishId": "dish-03", "image": "assets/depth-carousel/dish-03-food.webp", "zones": [
      {"id": "alcachofa", "label": "Alcachofa", "text": "De la Vega Baja, asada en las brasas y glaseada: las hojas se caramelizan.", "tags": ["Vega Baja", "Brasa", "Glaseada"], "x": 0.64, "y": 0.25, "r": 0.11},
      {"id": "yema", "label": "Yema ahumada", "text": "La yema, ahumada, entre las alcachofas.", "tags": ["Ahumada"], "x": 0.49, "y": 0.44, "r": 0.06},
      {"id": "avellana", "label": "Avellana tostada", "text": "Avellana tostada, entera y picada.", "tags": ["Tostada"], "x": 0.24, "y": 0.18, "r": 0.055},
      {"id": "perejil", "label": "Aceite de perejil", "text": "Gotas de aceite de perejil.", "tags": ["Verde"], "x": 0.34, "y": 0.37, "r": 0.045}
    ]},
    {"id": "presa", "dishId": "dish-05", "image": "assets/depth-carousel/dish-05-food.webp", "zones": [
      {"id": "presa", "label": "Presa ibérica", "text": "Sellada a fuego fuerte y reposada junto a las brasas.", "tags": ["Extremadura", "Reposo en brasa"], "x": 0.30, "y": 0.55, "r": 0.12},
      {"id": "berenjena", "label": "Berenjena asada", "text": "Berenjena asada, debajo de la presa.", "tags": ["Asada"], "x": 0.15, "y": 0.71, "r": 0.06},
      {"id": "px", "label": "Pedro Ximénez", "text": "Reducción de Pedro Ximénez sobre la carne.", "tags": ["PX"], "x": 0.53, "y": 0.25, "r": 0.05},
      {"id": "cebolleta", "label": "Cebolleta", "text": "Cebolleta a la brasa, tostada por fuera.", "tags": ["Brasa"], "x": 0.66, "y": 0.80, "r": 0.08}
    ]}
  ]
};

/* CLASS 38 — MURO DE LA CARTA · LÚMINA (apagado por defecto). Los seis platos de la carta
   en un muro de 3 filas × 8 columnas. Vista frontal: el plato desde arriba, limpio de la
   mancha del carrusel (assets/menu-wall/lumina, derivado de assets/depth-carousel/dish-0N);
   segunda vista al pasar: la comida sin el plato, misma cámara (dish-0N-food). Nombre y
   precio llegan de la carta; el clic abre la ficha compartida. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.menuWall={
  "enabled": false,
  "eyebrow": "La carta entera",
  "title": "Toda la carta, a la vista",
  "lead": "Los platos de la casa, uno junto a otro. Recorre el muro y abre la ficha del que te llame.",
  "hint": {"pointer": "Arrastra una fila o una columna · pasa por un plato", "touch": "Desliza una fila · toca un plato para abrir su ficha"},
  "labels": {"open": "Abrir la ficha"},
  "grid": {"rows": 3, "cols": 8},
  "wall": {"ground": "", "ink": "", "tag": "#fdfdfc"},
  "showPrice": true,
  "items": [
    {"id": "gamba-roja", "dishId": "dish-01", "image": "assets/menu-wall/lumina/dish-01-plato.webp", "hover": "assets/depth-carousel/dish-01-food.webp"},
    {"id": "atun-rojo", "dishId": "dish-02", "image": "assets/menu-wall/lumina/dish-02-plato.webp", "hover": "assets/depth-carousel/dish-02-food.webp"},
    {"id": "alcachofa", "dishId": "dish-03", "image": "assets/menu-wall/lumina/dish-03-plato.webp", "hover": "assets/depth-carousel/dish-03-food.webp"},
    {"id": "lubina", "dishId": "dish-04", "image": "assets/menu-wall/lumina/dish-04-plato.webp", "hover": "assets/depth-carousel/dish-04-food.webp"},
    {"id": "presa", "dishId": "dish-05", "image": "assets/menu-wall/lumina/dish-05-plato.webp", "hover": "assets/depth-carousel/dish-05-food.webp"},
    {"id": "miel", "dishId": "dish-06", "image": "assets/menu-wall/lumina/dish-06-plato.webp", "hover": "assets/depth-carousel/dish-06-food.webp"}
  ]
};

/* CLASS 39 — MEDIDOR · LÚMINA (apagado por defecto). El picante de cada plato de la carta
   en un dial de 0 a 5, con cuatro tramos que sirven de filtro. Los valores son de EJEMPLO
   (`demo: true`): el restaurante los confirma o corrige en el Studio. El postre no tiene
   valor y enseña «Sin dato». */
window.RestaurantDefaults.modules.meter={
  "enabled": false,
  "eyebrow": "Intensidad",
  "title": "¿Cuánto pica cada plato?",
  "lead": "Elige un plato y la aguja marca su picante; o filtra la carta por intensidad.",
  "attribute": {"key": "picante", "label": "Picante", "unit": ""},
  "scale": {"min": 0, "max": 5, "step": 1, "decimals": 0},
  "bands": [{"upTo": 0, "label": "Sin picante"}, {"upTo": 2, "label": "Suave"}, {"upTo": 3, "label": "Medio"}, {"upTo": 5, "label": "Picante"}],
  "dial": {"cool": "#f1c453", "hot": "#d4301f", "ground": "", "ink": ""},
  "start": "dish-01",
  "values": {
    "picante": {
      "dish-01": {"v": 4, "demo": true},
      "dish-02": {"v": 1, "demo": true},
      "dish-03": {"v": 0, "demo": true},
      "dish-04": {"v": 0, "demo": true},
      "dish-05": {"v": 1, "demo": true}
    }
  }
};

/* CLASS 40 — Luz rasante. Apagado por defecto. Cada plato: su recorte cenital (el del
 Muro) y su mapa de normales (generado con Nano Banana a partir de ese recorte: relieve de
 DEMOSTRACIÓN, procedencia en assets/relight/PROVENANCE.json). */
window.RestaurantDefaults.modules.relight={
  "enabled": false,
  "eyebrow": "Luz rasante",
  "title": "Mueve la luz sobre el plato",
  "lead": "Cada plato tiene relieve: pasa el cursor y la luz lo recorre, como en la mesa al caer la tarde.",
  "follow": "both",
  "light": {"x": -0.55, "y": 0.35, "z": 0.42, "warmth": 0.35},
  "relief": 1.15, "sheen": 0.22, "roughness": 0.42, "ambient": 0.32, "shadow": 0.5,
  "start": "dish-01",
  "items": [
    {"dishId": "dish-01", "image": "assets/menu-wall/lumina/dish-01-plato.webp", "normal": "assets/relight/lumina/dish-01-normal.webp", "demo": true},
    {"dishId": "dish-02", "image": "assets/menu-wall/lumina/dish-02-plato.webp", "normal": "assets/relight/lumina/dish-02-normal.webp", "demo": true},
    {"dishId": "dish-03", "image": "assets/menu-wall/lumina/dish-03-plato.webp", "normal": "assets/relight/lumina/dish-03-normal.webp", "demo": true},
    {"dishId": "dish-04", "image": "assets/menu-wall/lumina/dish-04-plato.webp", "normal": "assets/relight/lumina/dish-04-normal.webp", "demo": true},
    {"dishId": "dish-05", "image": "assets/menu-wall/lumina/dish-05-plato.webp", "normal": "assets/relight/lumina/dish-05-normal.webp", "demo": true},
    {"dishId": "dish-06", "image": "assets/menu-wall/lumina/dish-06-plato.webp", "normal": "assets/relight/lumina/dish-06-normal.webp", "demo": true}
  ]
};

/* CLASS 41 — RESERVAS CON ELECCIÓN DE MESA · LÚMINA (apagado por defecto). Un plano de la
   casa: sala con ventanal, barra del chef frente a la cocina abierta, reservado (lo asigna
   el personal) y terraza. Disponibilidad SIMULADA (proveedor demo): se anuncia en pantalla
   y no reserva nada real. Las tres fotos «desde la mesa» son imágenes de DEMOSTRACIÓN
   generadas (assets/reservations/PROVENANCE.json); van marcadas como tales en la ficha.
   Martes a sábado, como dice la visita («Tue — Sat»): domingo (0) y lunes (1) cerrados. */
window.RestaurantDefaults.modules.reservations={
  "enabled": false,
  "eyebrow": "Reservas",
  "title": "Elige tu mesa",
  "lead": "Día, hora y la mesa exacta. Te la guardamos unos minutos mientras confirmas.",
  "provider": {"type": "demo", "restaurantId": "lumina-demo", "exactTable": true, "holdMinutes": 5},
  "service": {"days": 21, "times": ["19:30","20:00","20:30","21:00","21:30","22:00","22:30"], "closed": [0,1], "duration": 105},
  "party": {"min": 1, "max": 10, "start": 2},
  "plan": {
    "width": 100, "height": 64,
    "zones": [
      {"id": "sala", "name": "Sala", "kind": "sala", "x": 2, "y": 2, "w": 57, "h": 41},
      {"id": "barra", "name": "Barra del chef", "kind": "barra", "x": 61, "y": 2, "w": 37, "h": 22},
      {"id": "reservado", "name": "Reservado", "kind": "reservado", "x": 61, "y": 26, "w": 37, "h": 17},
      {"id": "terraza", "name": "Terraza", "kind": "terraza", "x": 2, "y": 45, "w": 96, "h": 17}
    ],
    "features": [
      {"type": "window", "x": 4, "y": 2, "w": 53, "h": 1.2},
      {"type": "kitchen", "x": 63, "y": 3.5, "w": 33, "h": 5, "label": "Cocina abierta"},
      {"type": "bar", "x": 63, "y": 9.5, "w": 33, "h": 2},
      {"type": "door", "x": 26, "y": 42.2, "w": 8, "h": 1.6, "label": "Entrada"},
      {"type": "plant", "x": 46, "y": 51, "w": 3, "h": 3},
      {"type": "plant", "x": 94, "y": 51, "w": 3, "h": 3}
    ]
  },
  "tables": [
    {"id": "s1", "name": "Mesa 1 · ventanal", "zone": "sala", "seats": {"min": 1, "max": 2}, "shape": "round", "x": 6, "y": 6, "w": 7, "h": 7,
     "photo": {"src": "assets/reservations/lumina/ventana.webp"}, "photoDemo": true, "photoCaption": "Vista desde la mesa 1, junto al ventanal",
     "note": "Junto al ventanal, para dos."},
    {"id": "s2", "name": "Mesa 2", "zone": "sala", "seats": {"min": 1, "max": 2}, "shape": "round", "x": 18, "y": 6, "w": 7, "h": 7},
    {"id": "s3", "name": "Mesa 3", "zone": "sala", "seats": {"min": 2, "max": 4}, "shape": "rect", "x": 30, "y": 6, "w": 10, "h": 7},
    {"id": "s4", "name": "Mesa 4", "zone": "sala", "seats": {"min": 2, "max": 4}, "shape": "rect", "x": 45, "y": 6, "w": 10, "h": 7},
    {"id": "s5", "name": "Mesa 5", "zone": "sala", "seats": {"min": 3, "max": 6}, "shape": "round", "x": 7, "y": 19, "w": 10, "h": 10},
    {"id": "s6", "name": "Mesa 6", "zone": "sala", "seats": {"min": 5, "max": 8}, "shape": "rect", "x": 23, "y": 20, "w": 15, "h": 8},
    {"id": "s7", "name": "Mesa 7", "zone": "sala", "seats": {"min": 2, "max": 4}, "shape": "round", "x": 45, "y": 20, "w": 8, "h": 8},
    {"id": "s8", "name": "Mesa 8", "zone": "sala", "seats": {"min": 1, "max": 2}, "shape": "round", "x": 8, "y": 33, "w": 7, "h": 7},
    {"id": "s9", "name": "Mesa 9", "zone": "sala", "seats": {"min": 2, "max": 4}, "shape": "round", "x": 45, "y": 33, "w": 8, "h": 7},
    {"id": "b1", "name": "Barra 1", "zone": "barra", "seats": {"min": 1, "max": 2}, "shape": "rect", "x": 64, "y": 13, "w": 9, "h": 5,
     "photo": {"src": "assets/reservations/lumina/barra.webp"}, "photoDemo": true, "photoCaption": "Vista desde la barra del chef",
     "note": "Frente a la cocina: se ve el pase."},
    {"id": "b2", "name": "Barra 2", "zone": "barra", "seats": {"min": 1, "max": 2}, "shape": "rect", "x": 75, "y": 13, "w": 9, "h": 5},
    {"id": "b3", "name": "Barra 3", "zone": "barra", "seats": {"min": 1, "max": 2}, "shape": "rect", "x": 86, "y": 13, "w": 9, "h": 5},
    {"id": "r1", "name": "Reservado", "zone": "reservado", "seats": {"min": 6, "max": 10}, "shape": "rect", "x": 67, "y": 31, "w": 25, "h": 9, "mode": "request",
     "note": "Para grupos: el restaurante confirma la mesa y el menú."},
    {"id": "t1", "name": "Terraza 1", "zone": "terraza", "seats": {"min": 2, "max": 4}, "shape": "round", "x": 7, "y": 51, "w": 8, "h": 8,
     "photo": {"src": "assets/reservations/lumina/terraza.webp"}, "photoDemo": true, "photoCaption": "Vista desde la terraza, sobre el muelle"},
    {"id": "t2", "name": "Terraza 2", "zone": "terraza", "seats": {"min": 2, "max": 4}, "shape": "round", "x": 20, "y": 51, "w": 8, "h": 8},
    {"id": "t3", "name": "Terraza 3", "zone": "terraza", "seats": {"min": 2, "max": 4}, "shape": "round", "x": 33, "y": 51, "w": 8, "h": 8},
    {"id": "t4", "name": "Terraza 4", "zone": "terraza", "seats": {"min": 4, "max": 6}, "shape": "rect", "x": 54, "y": 51, "w": 13, "h": 8},
    {"id": "t5", "name": "Terraza 5", "zone": "terraza", "seats": {"min": 1, "max": 2}, "shape": "round", "x": 73, "y": 52, "w": 7, "h": 7},
    {"id": "t6", "name": "Terraza 6", "zone": "terraza", "seats": {"min": 1, "max": 2}, "shape": "round", "x": 84, "y": 52, "w": 7, "h": 7, "bookable": false,
     "note": "Se reserva por teléfono."}
  ],
  "start": "s1",
  "view3d": true,
  "cover": {"src": "assets/immersive-visit/sala.webp"}, "coverDemo": true,
  "weather": {"enabled": true, "lat": 38.3452, "lon": -0.481, "place": "Alicante"},
  "demo": {"busy": ["s4"], "free": ["s1", "s3", "b1", "t1", "t2", "r1"], "rate": 28, "holdSeconds": 0}
};

/* Class 42 · Del obrador a la caja (`modules.ovenToBox`). Apagado por defecto. Las fotos
   son de DEMOSTRACIÓN (Nano Banana 2, ver assets/oven-to-box/PROVENANCE.json) y LÚMINA no
   tiene estas pizzas en su carta, así que aquí «Añadir al pedido» explica que no están en
   la carta. El preset de prueba `presets/OBRADOR-PRUEBA.json` las pone en la carta con
   precios FICTICIOS y el Pedido en modo de prueba. */
window.RestaurantDefaults.modules.ovenToBox={
  enabled:false,
  eyebrow:'Del obrador a la caja',
  title:'Tu pizza, de la masa a la caja',
  lead:'Elige una pizza y mira cómo se hace: masa, ingredientes, horno y corte. Después entra en su caja y en tu pedido.',
  demoMedia:true,
  syncHalfOrbit:true,
  board:{anchor:{x:.496,y:.492,size:.66}},
  box:{anchor:{x:.5,y:.56,size:.56},empty:{src:'assets/oven-to-box/caja-vacia.webp'}},
  shared:{masa:{src:'assets/oven-to-box/masa.webp'}},
  stages:[
    {id:'masa',kicker:'1 · Masa',title:'La masa',text:'Masa de 48 horas estirada a mano sobre la tabla enharinada, sin rodillo, para que el borde guarde el aire.'},
    {id:'ingredientes',kicker:'2 · Ingredientes',title:'Los ingredientes',text:'{ingredientes}, repartidos hasta dos dedos del borde.'},
    {id:'horno',kicker:'3 · Horno',title:'El horno',text:'Noventa segundos a 450 °C: el borde se infla y se mancha de leña.'},
    {id:'corte',kicker:'4 · Corte',title:'El corte',text:'Ocho porciones iguales con la rueda, sin arrastrar el queso.'}
  ],
  start:'diavola',
  pizzas:[
    {id:'diavola',dishId:'pizza-diavola',orbitIds:['diavola'],name:'Diavola',
      ingredients:['tomate San Marzano','fior di latte','salami picante','albahaca'],accent:'#ff5a2b',bg:'#210a05',
      media:{ingredientes:{src:'assets/oven-to-box/diavola-ingredientes.webp'},horno:{src:'assets/oven-to-box/diavola-horno.webp'},
        corte:{src:'assets/oven-to-box/diavola-corte.webp'},caja:{src:'assets/oven-to-box/diavola-caja.webp'}}},
    {id:'margarita',dishId:'pizza-margarita',orbitIds:['margarita'],name:'Margarita',
      ingredients:['tomate San Marzano','fior di latte','albahaca','aceite de oliva'],accent:'#e8443f',bg:'#1d0a09',
      media:{ingredientes:{src:'assets/oven-to-box/margarita-ingredientes.webp'},horno:{src:'assets/oven-to-box/margarita-horno.webp'},
        corte:{src:'assets/oven-to-box/margarita-corte.webp'},caja:{src:'assets/oven-to-box/margarita-caja.webp'}}}
  ]
};

/* CLASS 53 — Del asador al rollo (`modules.doner`). Apagado por defecto. Imágenes de
   DEMOSTRACIÓN (Nano Banana 3, planos RGBA según la skill nano-banana-parallax; ver
   assets/kebab/PROVENANCE.json). El cono de carne es un cilindro CSS con la textura, colocado
   sobre el espetón de la foto (`spit`). Los panes no están en la carta de LÚMINA: su `dishId`
   va vacío y «Añadir al pedido» lo explica. Con el plato en la carta, cada pan × carne es UNA
   variante del plato (p. ej. «Pita · Pollo»): la de `variants[carne]` del pan o la que lleve la
   carne en su id o nombre; el `extra` de cada salsa, su extra (Class 32). */
window.RestaurantDefaults.modules.doner={
  enabled:false,
  demoMedia:true,
  eyebrow:'Del asador al rollo',
  title:'Así se hace tu kebab',
  lead:'Baja despacio: la carne gira, se corta al momento y se cierra delante de ti.',
  scenes:{asador:{src:'assets/kebab/asador.webp'},encimera:{src:'assets/kebab/encimera.webp'}},
  spit:{x:.5,top:.165,bottom:.765,topWidth:.15,bottomWidth:.088},
  meat:{texture:{src:'assets/kebab/textura.webp'},slices:{src:'assets/kebab/laminas.webp'},knife:{src:'assets/kebab/cuchillo.webp'},color:'#7a4a2a'},
  salad:[
    {id:'lechuga',name:'Lechuga',media:{src:'assets/kebab/lechuga.webp'}},
    {id:'tomate',name:'Tomate',media:{src:'assets/kebab/tomate.webp'}},
    {id:'cebolla',name:'Cebolla',media:{src:'assets/kebab/cebolla.webp'}},
    {id:'lombarda',name:'Lombarda',media:{src:'assets/kebab/lombarda.webp'}}
  ],
  sauces:[
    {id:'yogur',name:'Salsa de yogur',color:'#f3eee2',extra:'',on:true},
    {id:'picante',name:'Salsa picante',color:'#c63a1e',extra:'',on:true},
    {id:'tahini',name:'Tahini',color:'#c9a265',extra:'',on:false}
  ],
  meats:[
    {id:'pollo',name:'Pollo',tone:.55,on:true},
    {id:'ternera',name:'Ternera',tone:-.25,on:true},
    {id:'mixto',name:'Mixto',tone:.15,on:true}
  ],
  start:'pita',
  startMeat:'pollo',
  products:[
    {id:'pita',dishId:'',variant:'',variants:{},name:'Kebab en pan de pita',shape:'pocket',registered:true,accent:'#e2a03f',
      media:{abierto:{src:'assets/kebab/pita-abierta.webp'},cerrado:{src:'assets/kebab/pita-cerrada.webp'}}},
    {id:'durum',dishId:'',variant:'',variants:{},name:'Dürüm enrollado',shape:'flat',registered:false,accent:'#d98b3a',
      media:{abierto:{src:'assets/kebab/durum-abierto.webp'},cerrado:{src:'assets/kebab/durum-cerrado.webp'}}}
  ]
};

/* CLASS 52 — Del obrador al horno (`modules.ovenJourney`). Apagado por defecto. Imágenes de
   DEMOSTRACIÓN (Nano Banana 3, planos RGBA según la skill nano-banana-parallax; ver
   assets/oven-journey/PROVENANCE.json). Los productos no están en la carta de LÚMINA: su
   `dishId` va vacío y «Añadir al pedido» lo explica. Al ponerlos en la carta, su id entra en el
   Pedido (Class 32). */
window.RestaurantDefaults.modules.ovenJourney={
  enabled:false,
  demoMedia:true,
  eyebrow:'Del obrador al horno',
  title:'Así sale del horno',
  lead:'Baja despacio: de los ingredientes a la mesa, pasando por el fuego.',
  scenes:{mesa:{src:'assets/oven-journey/mesa.webp'},boca:{src:'assets/oven-journey/boca.webp'},interior:{src:'assets/oven-journey/interior.webp'}},
  start:'pizza',
  products:[
    {id:'pizza',dishId:'',name:'Pizza Margarita',family:'pizza',temp:'450 °C',time:'90 s',accent:'#e8553f',
      ingredients:['masa de 48 horas','tomate San Marzano','fior di latte','albahaca','aceite de oliva'],
      anchor:{x:.5,y:.502,size:.93},
      media:{ingredientes:{src:'assets/oven-journey/pizza-ingredientes.webp'},crudo:{src:'assets/oven-journey/pizza-crudo.webp'},horneado:{src:'assets/oven-journey/pizza-horneado.webp'}}},
    {id:'pan',dishId:'',name:'Hogaza de masa madre',family:'pan',temp:'240 °C',time:'45 min',accent:'#c98a3e',
      ingredients:['harina de trigo','masa madre','agua','sal'],
      anchor:{x:.5,y:.499,size:.928},
      media:{ingredientes:{src:'assets/oven-journey/pan-ingredientes.webp'},crudo:{src:'assets/oven-journey/pan-crudo.webp'},horneado:{src:'assets/oven-journey/pan-horneado.webp'}}},
    {id:'croissant',dishId:'',name:'Croissants de mantequilla',family:'reposteria',temp:'190 °C',time:'18 min',accent:'#e0a84a',
      ingredients:['masa hojaldrada','mantequilla','azúcar','huevo'],
      anchor:{x:.5,y:.499,size:.937},
      media:{ingredientes:{src:'assets/oven-journey/croissant-ingredientes.webp'},crudo:{src:'assets/oven-journey/croissant-crudo.webp'},horneado:{src:'assets/oven-journey/croissant-horneado.webp'}}},
    {id:'lasana',dishId:'',name:'Lasaña al horno',family:'plato',temp:'200 °C',time:'35 min',accent:'#d8743a',
      ingredients:['pasta fresca','ragú de ternera','bechamel','Parmigiano'],
      anchor:{x:.5,y:.5,size:.937},
      media:{ingredientes:{src:'assets/oven-journey/lasana-ingredientes.webp'},crudo:{src:'assets/oven-journey/lasana-crudo.webp'},horneado:{src:'assets/oven-journey/lasana-horneado.webp'}}}
  ]
};

/* CLASS 43 — Visita inmersiva por zonas. Apagada por defecto. Escenas DEMO (fotos con Nano
   Banana 2.1; paquetes de capas con Nano Banana 3, ver assets/immersive-visit/PROVENANCE.json):
   fachada con portal en la puerta → sala con portal en el arco → terraza, las tres en capas
   registradas a su foto. La buganvilla del primer plano de la fachada es un elemento añadido.
   La cocina está contemplada sin medios: se omite hasta que tenga foto.
   Corte M2 (aberturas vivas): por la puerta entreabierta y las ventanas de la fachada se ve la
   sala, y por los arcos de la sala, la terraza; «Entrar» cruza por la puerta en un solo plano.
   Las máscaras de huecos (`*-huecos.webp`) están registradas a cada foto. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.immersiveVisit={
  enabled:false,
  demoMedia:true,
  eyebrow:'Visita',
  title:'Conoce el restaurante antes de venir',
  lead:'Entra desde la calle, recorre la sala y asómate a la terraza.',
  mode:'guided',
  start:'fachada',
  intensity:0.6,
  scenes:[
    {id:'fachada',zone:'fachada',name:'La llegada',kicker:'Fachada',
      text:'La puerta entreabierta ya deja ver la sala, y las ventanas, sus mesas. Pasa por la puerta o asómate a una ventana.',
      photo:{src:'assets/immersive-visit/fachada.webp'},
      clip:{src:'assets/immersive-visit/fachada-clip.webm'},clipAlt:{src:'assets/immersive-visit/fachada-clip.mp4'},focus:{x:0.5,y:0.55},
      layers:[
        {role:'fondo',media:{src:'assets/immersive-visit/fachada-fondo.webp'},depth:0},
        {role:'medio',media:{src:'assets/immersive-visit/fachada-medio.webp'},depth:0.35},
        {role:'primer',media:{src:'assets/immersive-visit/fachada-primer.webp'},depth:1}
      ],
      portal:{x:0.5,y:0.538,w:0.135,h:0.51},
      openingMask:{src:'assets/immersive-visit/fachada-huecos.webp'},
      openings:[{to:'sala',cross:0,at:{x:0.5,y:0.53},view:{x:0.5,y:0.5},zoom:0.68,holes:[
        {x:0.5106,y:0.589,w:0.0183,h:0.401,view:{x:0.2,y:0.6},label:'Entrar por la puerta a la sala'},
        {x:0.222,y:0.4885,w:0.102,h:0.379,label:'Asomarse a la sala por la ventana de la izquierda'},
        {x:0.78,y:0.4885,w:0.106,h:0.379,label:'Asomarse a la sala por la ventana de la derecha'}]}],
      cta:{action:'next',label:'Entrar'},link:{label:'Cómo llegar',href:'#visit'}},
    {id:'sala',zone:'sala',name:'La sala',kicker:'Sala y barra',hour:'noche',
      text:'Arcos de piedra, la barra de mármol y, por los arcos, la terraza bajo las guirnaldas.',
      photo:{src:'assets/immersive-visit/sala.webp'},
      clip:{src:'assets/immersive-visit/sala-clip.webm'},clipAlt:{src:'assets/immersive-visit/sala-clip.mp4'},focus:{x:0.5,y:0.45},
      layers:[
        {role:'fondo',media:{src:'assets/immersive-visit/sala-fondo.webp'},depth:0},
        {role:'medio',media:{src:'assets/immersive-visit/sala-mueble.webp'},depth:0.45},
        {role:'sujeto',media:{src:'assets/immersive-visit/sala-sujeto.webp'},depth:0.56},
        {role:'primer',media:{src:'assets/immersive-visit/sala-primer.webp'},depth:1}
      ],
      portal:{x:0.51,y:0.375,w:0.2,h:0.43},
      openingMask:{src:'assets/immersive-visit/sala-huecos.webp'},
      openings:[{to:'terraza',cross:0,at:{x:0.508,y:0.45},view:{x:0.5,y:0.45},zoom:0.62,holes:[
        {x:0.508,y:0.427,w:0.206,h:0.518,label:'Salir a la terraza por el arco'},
        {x:0.3105,y:0.4055,w:0.077,h:0.301,label:'Mirar la terraza por la reja de la izquierda'},
        {x:0.718,y:0.4055,w:0.078,h:0.301,label:'Mirar la terraza por la reja de la derecha'}]}],
      cta:{action:'next'}},
    {id:'cocina',zone:'cocina',name:'La cocina',kicker:'Cocina',
      text:'El pase y el fuego: aquí se termina cada plato antes de salir a la sala, que se ve por el arco.',
      photo:{src:'assets/immersive-visit/cocina.webp'},
      clip:{src:'assets/immersive-visit/cocina-clip.webm'},clipAlt:{src:'assets/immersive-visit/cocina-clip.mp4'},focus:{x:0.5,y:0.5},
      layers:[
        {role:'fondo',media:{src:'assets/immersive-visit/cocina-fondo.webp'},depth:0},
        {role:'sujeto',media:{src:'assets/immersive-visit/cocina-sujeto.webp'},depth:0.5},
        {role:'primer',media:{src:'assets/immersive-visit/cocina-primer.webp'},depth:1}
      ],
      cta:{action:'next'}},
    /* corte O · día y noche: la terraza, de noche como la sala desde la que se ve. Su clip de
       atardecer sigue en la variante «tarde». Clip nocturno aprobado por el usuario el 12/12/2026
       (Seedance 2.5, 35 créditos; ver assets/immersive-visit/PROVENANCE.json) */
    {id:'terraza',zone:'terraza',name:'La terraza',kicker:'Terraza',hour:'noche',
      text:'Mesas sobre el mar, bajo las guirnaldas y las luces del pueblo.',
      photo:{src:'assets/immersive-visit/terraza-noche.webp'},focus:{x:0.62,y:0.55},
      clip:{src:'assets/immersive-visit/terraza-noche-clip.webm'},clipAlt:{src:'assets/immersive-visit/terraza-noche-clip.mp4'},
      layers:[
        {role:'fondo',media:{src:'assets/immersive-visit/terraza-noche-fondo.webp'},depth:0},
        {role:'medio',media:{src:'assets/immersive-visit/terraza-noche-medio.webp'},depth:0.45},
        {role:'primer',media:{src:'assets/immersive-visit/terraza-noche-primer.webp'},depth:1}
      ],
      variants:[
        {hour:'tarde',text:'Mesas sobre el mar al caer la tarde.',
          photo:{src:'assets/immersive-visit/terraza.webp'},
          clip:{src:'assets/immersive-visit/terraza-clip.webm'},clipAlt:{src:'assets/immersive-visit/terraza-clip.mp4'},
          layers:[
            {role:'fondo',media:{src:'assets/immersive-visit/terraza-nb3-fondo.webp'},depth:0},
            {role:'medio',media:{src:'assets/immersive-visit/terraza-nb3-medio.webp'},depth:0.45},
            {role:'primer',media:{src:'assets/immersive-visit/terraza-nb3-primer.webp'},depth:1}
          ]}
      ],
      cta:{action:'reserve',label:'Reservar en la terraza'}}
  ]
};

/* CLASS 47 — Carta apilada (variante 5.12): apagada por defecto. Vive en `modules`. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.menuStack={enabled:false};
/* CLASS 46 — Pantalla partida (variante 5.8): apagada por defecto. Vive en `modules` (el Project State
   conserva ahí sus claves). `a` y `b` son ids de platos de la carta. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.splitCompare={enabled:false,a:'dish-01',b:'dish-04'};
/* CLASS 48 — Destapar (`modules.uncover`): apagado por defecto. Fotos de DEMOSTRACIÓN (Nano Banana 2,
   ver assets/uncover/PROVENANCE.json): tres platos de la carta de LÚMINA llegan tapados (campana de
   plata, cocotte de hierro y campana de cobre). Cada plato: foto tapada, destapada y la tapa recortada
   en su caja `lid`; piezas sobre la foto destapada. El Pedido (Class 32) usa el id de la carta. */
window.RestaurantDefaults.modules=window.RestaurantDefaults.modules||{};
window.RestaurantDefaults.modules.uncover={
  enabled:false,
  demoMedia:true,
  trigger:'tap',
  fresh:true,
  steam:{on:true,color:'#f4efe6',amount:1},
  utensil:{media:{src:'assets/uncover/lumina/pinzas.webp'},tip:{x:.0075,y:.9874},width:.3,angle:0},
  dishes:[
    {id:'lubina',dishId:'dish-04',name:'Lubina salvaje',vessel:'Campana de plata',accent:'#d9a441',
      story:'Sale de la cocina bajo campana para que llegue a la mesa con el vapor del azafrán.',
      en:{vessel:'Silver cloche',story:'It leaves the kitchen under a cloche so it reaches the table with the saffron steam still rising.'},
      media:{closed:{src:'assets/uncover/lumina/lubina-tapado.webp'},open:{src:'assets/uncover/lumina/lubina-abierto.webp'},lid:{src:'assets/uncover/lumina/lubina-tapa.webp'}},
      lid:{x:.2517,y:.192,w:.5075,h:.5725},steam:{x:.5,y:.6,w:.36},
      pieces:[
        {id:'lomo',name:'Lomo de lubina',text:'Piel crujiente, sellada sólo por un lado.',x:.49,y:.6,en:{name:'Sea bass loin',text:'Crisp skin, seared on one side only.'}},
        {id:'cebolleta',name:'Cebolleta a la brasa',text:'Tierna por dentro, tostada en las brasas.',x:.31,y:.67,en:{name:'Charred spring onion',text:'Tender inside, toasted over the embers.'}},
        {id:'hinojo',name:'Hinojo',text:'Láminas finas, aliñadas en crudo.',x:.64,y:.58,en:{name:'Fennel',text:'Thin raw shavings, lightly dressed.'}}
      ]},
    {id:'presa',dishId:'dish-05',name:'Presa ibérica',vessel:'Cocotte de hierro',accent:'#c2705a',
      story:'Reposa tapada en la cocotte: el calor del hierro termina la presa camino de la mesa.',
      en:{vessel:'Cast-iron cocotte',story:'It rests covered in the cocotte: the heat of the iron finishes the presa on its way to the table.'},
      media:{closed:{src:'assets/uncover/lumina/presa-tapado.webp'},open:{src:'assets/uncover/lumina/presa-abierto.webp'},lid:{src:'assets/uncover/lumina/presa-tapa.webp'}},
      lid:{x:.2358,y:.3951,w:.5192,h:.3583},steam:{x:.48,y:.6,w:.34},
      pieces:[
        {id:'presa',name:'Presa ibérica',text:'Rosada por dentro: el corte enseña el punto.',x:.4,y:.66,inside:{src:'assets/uncover/lumina/presa-interior.webp'},en:{name:'Iberian presa',text:'Pink inside: the cut shows how it is cooked.'}},
        {id:'cebolleta',name:'Cebolleta y ajo tierno',text:'Asados junto a la carne.',x:.62,y:.66,en:{name:'Spring onion and green garlic',text:'Roasted next to the meat.'}},
        {id:'pure',name:'Puré de berenjena ahumada',text:'La base del plato, con humo de encina.',x:.31,y:.73,en:{name:'Smoked aubergine purée',text:'The base of the dish, smoked over holm oak.'}}
      ]},
    {id:'alcachofa',dishId:'dish-03',name:'Alcachofa a la brasa',vessel:'Campana de cobre',accent:'#b8873f',
      story:'La campana guarda el humo de las brasas hasta que se levanta en la mesa.',
      en:{vessel:'Copper cloche',story:'The cloche holds the smoke from the embers until it is lifted at the table.'},
      media:{closed:{src:'assets/uncover/lumina/alcachofa-tapado.webp'},open:{src:'assets/uncover/lumina/alcachofa-abierto.webp'},lid:{src:'assets/uncover/lumina/alcachofa-tapa.webp'}},
      lid:{x:.2283,y:.2746,w:.5442,h:.5335},steam:{x:.5,y:.62,w:.36},
      pieces:[
        {id:'alcachofa',name:'Alcachofa a la brasa',text:'Glaseada: las hojas se caramelizan.',x:.42,y:.65,en:{name:'Charred artichoke',text:'Glazed: the leaves caramelise.'}},
        {id:'avellana',name:'Avellana tostada',text:'Crujiente, en grano.',x:.3,y:.745,en:{name:'Toasted hazelnut',text:'Crunchy, left whole.'}},
        {id:'flor',name:'Flores comestibles',text:'Violeta y caléndula, para el color.',x:.5,y:.585,en:{name:'Edible flowers',text:'Violet and calendula, for colour.'}}
      ]}
  ]
};
