/* CLASS 04 — source-of-truth configuration. No visible restaurant copy should live only in HTML. */
window.RestaurantDefaults={
  id:'restaurant-class4',schemaVersion:4,status:'draft',
  brand:{name:'LÚMINA',logoText:'LÚMINA',accent:'#d8ff4f',ink:'#080807',paper:'#ece6da',fontDisplay:'Italiana',fontBody:'DM Sans'},
  header:{links:[['Signature','#signature'],['Story','#story'],['Experience','#experience'],['Visit','#visit']],studioLabel:'Studio',reserveLabel:'Reservar'},
  hero:{kicker:'Alicante · Mediterranean dining',line1:'LÚMINA',line2:'after dark.',body:'Producto mediterráneo, fuego y precisión. Una carta que no se desplaza: orbita.',cta:'Descubrir el menú',stamp:'ORBITAL MENU · CLASS 04 ·',scroll:'SCROLL TO ENTER'},
  philosophy:{index:'01 / Philosophy',title:'La cocina entra en escena como un objeto de deseo, no como una lista.',body1:'Hemos diseñado cada plato bajo el mismo contrato fotográfico: encuadre, distancia, vajilla, fondo y luz. Esa disciplina hace posible la ilusión de volumen sin recurrir a 3D real.',body2:'El movimiento añade jerarquía; la fotografía aporta credibilidad. El resultado debe sentirse físico aunque todo siga siendo HTML, CSS, imágenes y GSAP.'},
  orbital:{index:'02 / Signature plates',kicker:'Drag · wheel · swipe · arrows',title:'The Orbital Menu',explore:'Explore dish'},
  origin:{index:'03 / Origin',title:'Before the plate, there is a place.',body:'La procedencia también forma parte de la interfaz. Ingrediente, productor y técnica aparecen como información de valor, no como letra pequeña.',caption:'Santa Pola · 07:20'},
  atmosphere:{index:'04 / Atmosphere',title:'Dinner becomes memory.',caption:'Dining room · Alicante',body:'Materia, temperatura, luz y sonido se diseñan con la misma intención que el plato.',cta:'Reserve your table →'},
  chef:{index:'05 / Chef',title:'Precision without noise.',quote:'“La técnica desaparece cuando el plato parece inevitable.”',badges:['Seasonal menu','Local producers','Fire-led kitchen']},
  visit:{kicker:'Alicante · Tue — Sat',title:'Take your seat.',cta:'Reservar mesa',addressLabel:'Address',address:'Muelle 08 · Alicante',serviceLabel:'Service',service:'19:30 — 00:30',contactLabel:'Contact',contact:'hello@lumina.demo',bookingUrl:'#'},
  footer:{left:'LÚMINA',center:'Class 05 · Motion Direction Premium',right:'Educational prototype'},
  motion:{
    orbitalStyle:'elegant',
    text:{hero:'cinematic',philosophy:'line',origin:'soft',atmosphere:'editorial',chef:'mask',visit:'rise'},
    media:{hero:'cinematic',origin:'parallax',atmosphere:'slowZoom',chef:'parallax'}
  },
  media:{
    hero:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_2a0413f3-7a7a-45a4-9fc3-1d63d737b488.png',fit:'cover',position:'50% 50%'},
    origin:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_5e88ce28-a269-420c-ac0f-fbaf6f0c7573.png',fit:'cover',position:'50% 50%'},
    atmosphere:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_2a0413f3-7a7a-45a4-9fc3-1d63d737b488.png',fit:'cover',position:'50% 50%'},
    chef:{type:'image',url:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_7aca7ce4-b18c-49b5-a54c-c64cae3aefbc.png',fit:'cover',position:'50% 50%'}
  },
  dishes:[
    {id:'dish-01',anchorScene:{image:'assets/anchor-scenes/runtime/scene-01-gamba-roja.webp',hit:{x:0.1756,y:0.1427,w:0.6488,h:0.4265},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.5000,y:0.3559}}},depthCarousel:{asset:'assets/depth-carousel/dish-01-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-c.webp','assets/depth-carousel/dish-06-decor-b.webp'],backgroundDecor:'assets/depth-carousel/dish-06-decor-a.webp',word:'FIRE',accent:'#ff6a3c',backgroundColor:'#1e0a05'},name:'Wild Red Prawn',meta:'Santa Pola · Fire · Citrus',short:'Red prawn, smoked almond, citrus beurre blanc and sea fennel.',price:'€28',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_bdf81ca0-1bf9-428a-86f9-97a68aed9cfb.png',ingredients:'Red prawn · smoked almond · citrus · sea fennel',origin:'Lonja de Santa Pola · Alicante',technique:'Olive wood charcoal · 38 seconds',pairing:'Moscatel seco · Alicante DOP',note:'Heat, iodine and citrus. Nothing else should get in the way.',allergens:'Shellfish · nuts',enabled:true},
    {id:'dish-02',anchorScene:{image:'assets/anchor-scenes/runtime/scene-02-atun-rojo.webp',hit:{x:0.1783,y:0.1213,w:0.6355,h:0.4151},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4960,y:0.3288}}},depthCarousel:{asset:'assets/depth-carousel/dish-02-food.webp',foregroundDecor:['assets/depth-carousel/dish-02-decor-b.webp','assets/depth-carousel/dish-04-decor-a.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-b.webp',word:'BLUEFIN',accent:'#4f8dff',backgroundColor:'#050f22'},name:'Bluefin / Blood Orange',meta:'Mediterranean · Raw · Ponzu',short:'Bluefin tuna, blood orange, caper leaf and black olive dust.',price:'€31',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_0787565e-8cf4-4fd3-86c2-0583aa9eaece.png',ingredients:'Bluefin tuna · blood orange · ponzu · caper leaf',origin:'Western Mediterranean',technique:'Hand-cut · cold dressed',pairing:'Brut nature rosé',note:'Acid first, then fat, then the sea.',allergens:'Fish · soy',enabled:true},
    {id:'dish-03',orbitalFood:{orbitScale:1.06,rotationBias:-3},anchorScene:{image:'assets/anchor-scenes/runtime/scene-03-brasa-pulpo.webp',hit:{x:0.1809,y:0.1526,w:0.6346,h:0.3837},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4982,y:0.3445}}},depthCarousel:{asset:'assets/depth-carousel/dish-03-food.webp',foregroundDecor:['assets/depth-carousel/dish-03-decor-a.webp','assets/depth-carousel/dish-04-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-04-decor-b.webp',word:'EMBER',accent:'#b9e24d',backgroundColor:'#101c07'},name:'Charred Artichoke',meta:'Vega Baja · Smoke · Hazelnut',short:'Caramelised artichoke, smoked yolk, parsley oil and toasted hazelnut.',price:'€22',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_106d173c-2fe5-4763-bccc-59ecfe401244.png',ingredients:'Artichoke · egg yolk · hazelnut · parsley oil',origin:'Vega Baja · Alicante',technique:'Ember-roasted · glazed',pairing:'Fondillón-inspired vermouth',note:'Vegetal bitterness deserves the same ceremony as seafood.',allergens:'Egg · nuts',enabled:true},
    {id:'dish-04',anchorScene:{image:'assets/anchor-scenes/runtime/scene-04-lubina-salvaje.webp',hit:{x:0.1774,y:0.1569,w:0.6337,h:0.3944},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4942,y:0.3541}}},depthCarousel:{asset:'assets/depth-carousel/dish-04-food.webp',foregroundDecor:['assets/depth-carousel/dish-04-decor-a.webp','assets/depth-carousel/dish-04-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-a.webp',word:'SEA',accent:'#34d3c6',backgroundColor:'#041d1d'},name:'Wild Sea Bass',meta:'Calpe · Saffron · Fennel',short:'Crisp-skinned sea bass, saffron sauce, leek and translucent fennel.',price:'€34',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_5aa3ae73-18a3-40e5-a05d-6c99799facb3.png',ingredients:'Sea bass · saffron · leek · fennel',origin:'Calpe coast · Alicante',technique:'Plancha · skin-side crisp',pairing:'Marina Alta white',note:'Crisp skin, soft centre, saffron held just below perfume.',allergens:'Fish · dairy',enabled:true},
    {id:'dish-05',anchorScene:{image:'assets/anchor-scenes/runtime/scene-05-presa-iberica.webp',hit:{x:0.1756,y:0.1484,w:0.6390,h:0.3966},registration:{scale:1,offsetX:0,offsetY:0,objectPosition:{x:0.4951,y:0.3466}}},depthCarousel:{asset:'assets/depth-carousel/dish-05-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-b.webp','assets/depth-carousel/dish-06-decor-c.webp'],backgroundDecor:'assets/depth-carousel/dish-03-decor-b.webp',word:'IBERIAN',accent:'#ef5b7e',backgroundColor:'#1d0611'},name:'Iberian Presa',meta:'Dehesa · Ember · PX',short:'Iberian presa, roasted aubergine, Pedro Ximénez and spring onion.',price:'€36',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_901a0cde-ba99-48f4-a012-68bae6baf49f.png',ingredients:'Iberian pork · aubergine · PX · spring onion',origin:'Extremadura · Spain',technique:'Hard sear · ember rest',pairing:'Monastrell · Alicante DOP',note:'Smoke should frame the meat, never cover it.',allergens:'Sulphites',enabled:true},
    {id:'dish-06',orbitalFood:{word:'HONEY',orbitScale:.96,rotationBias:4},depthCarousel:{asset:'assets/depth-carousel/dish-06-food.webp',foregroundDecor:['assets/depth-carousel/dish-06-decor-a.webp','assets/depth-carousel/dish-04-decor-a.webp'],backgroundDecor:'assets/depth-carousel/dish-06-decor-b.webp',word:'HONEY',accent:'#ffc23d',backgroundColor:'#201202'},name:'Burnt Honey Citrus',meta:'Alicante · Honey · Verbena',short:'Burnt-honey ice cream, citrus, olive-oil sponge and almond praline.',price:'€16',image:'https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104106_1e54d625-3cab-4d8a-be7d-87b1d92c824b.png',ingredients:'Burnt honey · citrus · olive oil · almond',origin:'Alicante citrus & local honey',technique:'Churned · candied · aerated',pairing:'Late-harvest Moscatel',note:'Dessert with enough bitterness to keep the night awake.',allergens:'Dairy · egg · nuts',enabled:true}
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
  "demo": {"busy": ["s4"], "free": ["s1", "s3", "b1", "t1", "t2", "r1"], "rate": 28, "holdSeconds": 0}
};
