/* Carta Viva (26/12/2026) · un motor y dos familias de piel: pop (Carta Pop Art Viva) y premium (Editorial Gourmet y Cine Noir,
   en carta-viva-premium.js, que solo se descarga si se elige una de ellas). La carta entera, pulsable: el nombre del plato se transforma en el plato y vuelve a ser texto.

   · model(proyecto): categorías y platos con los datos reales de la carta (nombre, precio, descripción, alérgenos, foto).
     No inventa nada: sin precio dice «Consultar», sin alérgenos escritos dice que se pregunte en sala.
   · Seis transformaciones (rasga, estalla, corta, órbita, burbujea y derrite), elegidas por tipo de plato o por categoría.
   · Los ingredientes que salen volando son solo los que están escritos en la carta de ESE plato.
   · Plato sin foto propia: foto orientativa de la biblioteca por tipo de plato, y se dice en la ficha y en el Studio.
   · La carta es una lista HTML real (botones, <dialog>, foco): sin imágenes ni animación se lee entera.
   · Portada pública: solo si el proyecto tiene `modules.cartaPop.enabled` Y el servidor responde carta-pop-status encendido
     (CARTA_POP_TEST=1, nunca en Producción). La carta de siempre queda oculta, no borrada.
   DORMIDO. Ver docs/CARTA-POP-ART-VIVA.md. */
(function(root){
  'use strict';
  if(root.CartaPop)return;
  const doc=root.document,B='assets/biblioteca/',CP='assets/carta-pop/';

  /* ───────── catálogo de tipos: palabras → foto orientativa, técnica y transformación ───────── */
  const T=(id,rx,img,tech,tf)=>({id,rx,img,tech,tf});
  const TYPES=[
    T('croquetas',/croqueta/,CP+'plato-croquetas.webp','frito','rasga'),
    T('jamon',/jamon|cecina|embutido|iberic\w* de bellota/,CP+'plato-jamon.webp','frio','corta'),
    T('burger',/hamburgues|burger|smash/,CP+'plato-burger.webp','brasa','estalla'),
    T('pizza',/pizza|calzone|focaccia/,CP+'plato-pizza.webp','horno','orbita'),
    T('coulant',/coulant|chocolate|brownie|sacher|trufa/,CP+'plato-coulant.webp','dulce','derrite'),
    T('helado',/helado|sorbete|gelato|cucurucho/,CP+'plato-helado.webp','dulce','derrite'),
    T('tarta',/tarta|cheesecake|pastel(?! de)|flan|milhoja|tiramisu|crema catalana|torrija|natilla|pavlova|macaron|bizcocho/,CP+'plato-tarta.webp','dulce','derrite'),
    T('cafe',/\bcafe|cappuccino|capuchino|cortado|espresso(?! martini)|flat white|\bte\b|infusion/,CP+'plato-cafe.webp','vapor','burbuja'),
    T('cerveza',/cerveza|\bcana\b|lager|\bipa\b|stout|pilsner/,B+'bebidas-cervezas/pilsner-checa.webp','burbuja','burbuja'),
    T('coctel',/spritz|coctel|gin|mojito|negroni|martini|margarita(?!.*(mozzarella|tomate))|vermut|sangria|refresco|limonada|agua|zumo|\bron\b|whisky/,CP+'plato-spritz.webp','burbuja','burbuja'),
    T('vino',/\bvino|tinto|albarino|rioja|ribera|verdejo|cava|champan|rosado|moscatel|\bcopa\b|bodega/,CP+'plato-vino.webp','burbuja','burbuja'),
    T('ramen',/ramen|udon|soba|\bpho\b|noodle|fideo|yakisoba|pad thai/,CP+'plato-ramen.webp','vapor','orbita'),
    T('sushi',/sushi|nigiri|maki|uramaki|sashimi|tartar|tataki|ceviche|carpaccio/,B+'sushi/sashimi-sin-plato.webp','frio','corta'),
    T('taco',/taco|quesadilla|burrito|nachos|guacamole/,B+'picante/tacos-pastor-sin-plato.webp','brasa','estalla'),
    T('paella',/paella|arroz|risotto|fideua/,CP+'plato-paella.webp','vapor','orbita'),
    T('pasta',/pasta|tagliatelle|espagueti|spaghetti|macarron|lasana|ravioli|noqui|carbonara/,CP+'plato-pasta.webp','vapor','orbita'),
    T('gambas',/gamba|langostino|carabinero|marisc|mejillon|almeja|percebe|navaja|vieira|cigala|prawn/,CP+'plato-gambas.webp','brasa','estalla'),
    T('pulpo',/pulpo|calamar|chipiron|sepia|chopito/,B+'tapas/pulpo-gallega.webp','brasa','corta'),
    T('pescado',/lubina|dorada|pescado|merluza|bacalao|atun|salmon|rodaballo|lenguado|anchoa|boqueron|sardina|sea bass/,CP+'plato-lubina.webp','brasa','corta'),
    T('burrata',/burrata|mozzarella|ensalada|verdura|parrillada de verd|esparrago|alcachofa|hummus|gazpacho|salmorejo/,CP+'plato-burrata.webp','frio','rasga'),
    T('carne',/chuleton|chuleta|entrecot|solomillo|carne|ternera|cordero|presa|secreto|costilla|cochinillo|rabo|carrillera|pollo|pato|cachopo|kebab|beef/,CP+'plato-chuleton.webp','brasa','estalla'),
    T('queso',/queso|manchego/,B+'tapas/queso-manchego.webp','frio','corta'),
    T('huevos',/huevo|tortilla|revuelto|benedict/,B+'tapas/tortilla-patatas.webp','vapor','rasga'),
    T('patatas',/patata|brava|alioli/,B+'tapas/patatas-alioli.webp','frito','rasga'),
    T('pan',/\bpan\b|tostada|montadito|bocadillo|coca/,B+'tapas/pan-tomate.webp','horno','rasga'),
    T('tomate',/tomate|tomato|gazpacho/,CP+'plato-burrata.webp','frio','rasga'),
    T('postre',/postre|dulce|dessert/,CP+'plato-tarta.webp','dulce','derrite'),
    T('bebida',/bebida|drink|refresc/,CP+'plato-spritz.webp','burbuja','burbuja')
  ];
  const PLAIN=T('plato',/$^/,B+'internacional/risotto-setas.webp','vapor','rasga');
  /* ingrediente suelto → palabras con las que aparece en la carta. Solo vuela si está escrito. */
  const PIECES={
    tomate:/tomate|cherry/,albahaca:/albahaca|basil/,limon:/limon|lemon/,naranja:/naranja/,lima:/\blima\b|\blime\b/,guindilla:/guindilla|\bchile|\bchili|cayena|jalapen/,
    perejil:/perejil|parsley/,ajo:/\bajo\b|ajillo|alioli|garlic/,aceituna:/aceituna|\boliva/,gamba:/gamba|langostino|prawn/,jamon:/jamon/,queso:/parmesano|grana padano/,
    romero:/romero|rosemary/,cebolla:/cebolla|onion/,seta:/\bseta|champinon|boletus|mushroom/,almendra:/almendra|almond/,avellana:/avellana|hazelnut/,pistacho:/pistacho|pistachio/,
    fresa:/fresa|frutos rojos|strawberr/,arandano:/arandano|frutos rojos|blueberr/,menta:/menta|hierbabuena|\bmint\b/,chocolate:/chocolate|cacao/,
    cafe:/\bcafe\b|espresso|coffee/,hielo:/hielo|\bice\b/,aguacate:/aguacate|avocado/,pimiento:/pimiento|piquillo/,huevo:/huevo|\begg/,patata:/patata|potato/,pan:/\bpan\b|\bbread\b/
  };
  const TRANSFORMS=[
    {id:'rasga',name:'Rasga',text:'El nombre se parte en dos y el plato sale de dentro.'},
    {id:'estalla',name:'Estalla',text:'Las letras saltan en estrella y el plato irrumpe en el centro.'},
    {id:'corta',name:'Corta',text:'Un tajo en diagonal separa el nombre y descubre el plato.'},
    {id:'orbita',name:'Órbita',text:'Las letras giran alrededor del plato, que entra rodando.'},
    {id:'burbuja',name:'Burbujea',text:'Las letras suben como burbujas y la copa emerge.'},
    {id:'derrite',name:'Derrite',text:'El nombre se funde y gotea hasta volverse postre.'}
  ];
  const SKINS={
    clasico:{family:'pop',face:'40px "Bowlby One"',brandMax:170,nameMax:[112,58],name:'Pop Clásico',text:'Color plano, trama gruesa y sombra dura. Tapas, hamburguesas, pizza y calle.',
      ink:'#0c0b10',paper:'#ffffff',colors:['#ffd000','#ff4f3f','#29b6f0','#ff86bd','#3ccf7c','#ff9417'],border:.018,shadow:.03,dark:.92},
    editorial:{family:'pop',face:'800 40px "Bricolage Grotesque"',brandMax:230,nameMax:[150,76],name:'Pop Editorial Premium',text:'Dos tintas, titular enorme y foto limpia. Cocina de autor y degustación.',
      ink:'#171036',paper:'#e9e7f2',colors:['#ff6b4a','#c9c3ea','#ff6b4a','#c9c3ea'],border:0,shadow:.02,dark:.26},
    gourmet:{family:'premium',face:'400 40px "Bodoni Moda"',brandMax:300,nameMax:[92,50],name:'Editorial Gourmet',text:'Página de revista en piedra clara, letra con serifa y luz de ventana. Autor, degustación y bistró.',
      ink:'#14171a',paper:'#ecebe6',colors:['#1e4a3b'],swatch:['#ecebe6','#14171a','#1e4a3b']},
    noir:{family:'premium',face:'300 40px "Jost"',brandMax:210,nameMax:[66,36],name:'Cine Noir',text:'Negro cálido, un solo foco y humo a contraluz. Cena, cóctel, asador y japonés.',
      ink:'#e9dfcb',paper:'#0d0a08',colors:['#b8975a'],swatch:['#0d0a08','#e9dfcb','#b8975a']},
    atelier:{family:'premium',face:'600 40px "Schibsted Grotesk"',brandMax:230,nameMax:[64,38],name:'Atelier',text:'Una galería: cada plato, colgado en su marco, con su luz y su cartela. Autor, degustación y temporada.',
      ink:'#1b1a18',paper:'#e8e5df',colors:['#8f2d1c'],swatch:['#e8e5df','#1b1a18','#8f2d1c']}
  };
  const PATTERNS=['rayos','puntos','rayas','ondas'];
  const STR={
    es:{menu:'Carta',dish:'plato',dishes:'platos',from:'desde',ask:'Consultar',back:'Volver a la carta',all:'Toda la carta',allergens:'Alérgenos',askAll:'pregunta en sala antes de pedir',
      generic:'Imagen orientativa: no es la foto de este plato',prev:'Plato anterior',next:'Plato siguiente',calm:'Sin movimiento',sold:'Agotado',house:'De la casa',spicy:'Picante',share:'Para compartir',of:'de',firma:'Plato firma',cats:'Categorías',others:'Platos'},
    en:{menu:'Menu',dish:'dish',dishes:'dishes',from:'from',ask:'Ask us',back:'Back to the menu',all:'Full menu',allergens:'Allergens',askAll:'please ask our staff before ordering',
      generic:'Reference image: not a photo of this dish',prev:'Previous dish',next:'Next dish',calm:'No motion',sold:'Sold out',house:'House special',spicy:'Spicy',share:'To share',of:'of',firma:'Signature dish',cats:'Categories',others:'Dishes'}
  };
  const ONO={brasa:['¡Sss!','Sizzle!'],frito:['¡Crac!','Crunch!'],vapor:['¡Mmm!','Mmm!'],horno:['¡Crac!','Crunch!'],frio:['¡Zas!','Slice!'],dulce:['¡Ñam!','Yum!'],burbuja:['¡Pop!','Pop!']};

  /* ───────── modelo: la carta tal y como está escrita ───────── */
  const txt=v=>String(v??'').replace(/\s+/g,' ').trim();
  const plain=s=>txt(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const slug=s=>plain(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'x';
  function priceNumber(s){const m=txt(s).match(/\d+(?:[.,]\d{1,2})?/);return m?parseFloat(m[0].replace(',','.')):null}
  const imageOf=d=>txt(typeof d.image==='string'?d.image:d.image?.src);
  const GUESS=[[/bebida|bodega/,'Bebidas'],[/postre|pasteleria|heladeria|chocolateria/,'Postres'],[/^tapas|ensalada|compartir/,'Entrantes'],[/carnes|pescados|internacional|hamburgues|sushi|asiatico|mexicano|picante|arabe/,'Principales'],[/brunch/,'Brunch']];
  function guessCategory(d){const f=imageOf(d).startsWith(B)?imageOf(d).slice(B.length).split('/')[0]:'';return (GUESS.find(([rx])=>rx.test(f))||[])[1]||''}
  function typeOf(d,cat){
    const name=plain(d.name),rest=plain([d.short,d.ingredients,d.technique].join(' ')),c=plain(cat);
    return TYPES.find(t=>t.rx.test(name))||TYPES.find(t=>t.rx.test(c))||TYPES.find(t=>t.rx.test(rest))||PLAIN;
  }
  function piecesOf(d){const s=plain([d.name,d.short,d.ingredients].join(' · '));return Object.keys(PIECES).filter(k=>PIECES[k].test(s)).slice(0,4)}
  function settings(raw){
    const s=raw&&typeof raw==='object'?raw:{};
    const skin=Object.hasOwn(SKINS,s.skin)?s.skin:'clasico',prem=SKINS[skin].family==='premium',lvl=[0,1,2].includes(+s.intensity)&&s.intensity!=null&&s.intensity!==''?+s.intensity:1;
    /* platos sin foto: en pop, foto orientativa; en premium, solo texto antes que una imagen genérica. El local puede cambiarlo. */
    return {enabled:s.enabled===true,skin,intensity:lvl,noPhoto:['text','library'].includes(s.noPhoto)?s.noPhoto:'',textOnly:(s.noPhoto||(prem?'text':'library'))==='text',accent:/^#[0-9a-f]{6}$/i.test(s.accent||'')?s.accent:'',
      ono:s.ono!==false,calm:s.calm===true,firma:txt(s.firma),featured:Array.isArray(s.featured)?s.featured.map(txt):[],
      transforms:s.transforms&&typeof s.transforms==='object'?s.transforms:{},colors:s.colors&&typeof s.colors==='object'?s.colors:{}};
  }
  function model(project,raw,lang='es'){
    const st=settings(raw??project?.modules?.cartaPop),prem=SKINS[st.skin].family==='premium',L=lang==='en'?'en':'es',S=STR[L];
    const tr=project?.i18n?.[L]?.dishes||{},off=new Set(project?.modules?.order?.unavailable||[]);
    const src=(Array.isArray(project?.dishes)?project.dishes:[]).filter(d=>d&&d.enabled!==false&&!d.hidden&&txt(d.name));
    /* sin categorías escritas se agrupan por la familia de su foto de biblioteca; si no se sabe, «Platos» */
    const written=src.some(d=>txt(d.category));
    const items=src.map(d=>{const t=tr[d.id]||{};return {d:{...d,name:t.name||d.name,short:t.short||d.short,ingredients:t.ingredients||d.ingredients,allergens:t.allergens||d.allergens},cat:txt(t.category||d.category)||(written?'':guessCategory(d))||S.others}});
    const cellar=project?.modules?.cellar;
    if(cellar?.enabled===true)(cellar.wines||[]).forEach((w,i)=>{if(!w||!txt(w.name))return;
      const g=txt(w.glass),b=txt(w.bottle),n=cellar.labels||{};
      items.push({cat:txt(cellar.eyebrow)||'Bodega',d:{id:'bodega:'+(txt(w.id)||i+1),name:w.name,short:[w.do,w.notes].map(txt).filter(Boolean).join(' · '),drink:true,
        price:[g&&`${txt(n.glass)||'Copa'} ${g}`,b&&`${txt(n.bottle)||'Botella'} ${b}`].filter(Boolean).join(' · '),image:w.image}})});
    const cats=[];
    for(const {d,cat} of items){
      let c=cats.find(x=>x.name===cat);if(!c)cats.push(c={id:slug(cat),name:cat,dishes:[]});
      const type=d.drink?TYPES.find(t=>t.id==='vino'):typeOf(d,cat),own=imageOf(d),all=plain([d.name,d.short,d.meta,cat].join(' '));
      const pieces=piecesOf(d),tfCat=st.transforms[c.id];
      c.dishes.push({id:txt(d.id)||slug(d.name),name:txt(d.name),desc:txt(d.short||d.meta),price:txt(d.price)||S.ask,value:priceNumber(d.price),allergens:txt(d.allergens),
        image:own||type.img,fallback:type.img,kind:!own?'orientativa':own.startsWith('assets/')?'biblioteca':'local',type:type.id,tech:type.tech,
        textOnly:!own&&st.textOnly,
        tf:TRANSFORMS.some(t=>t.id===tfCat)?tfCat:type.tf,pieces,sold:off.has(d.id),
        tag:d.id===st.firma?S.house:/picante|spicy/.test(all)?S.spicy:/compartir|to share/.test(all)?S.share:''});
    }
    const rank=c=>{const i=st.featured.indexOf(c.id);return i<0?99:i};
    cats.sort((a,b)=>rank(a)-rank(b));
    const colors=SKINS[st.skin].colors;
    cats.forEach((c,i)=>{const v=c.dishes.map(d=>d.value).filter(x=>x!=null);
      c.color=prem?st.accent||colors[0]:/^#[0-9a-f]{6}$/i.test(st.colors[c.id]||'')?st.colors[c.id]:colors[i%colors.length];c.pattern=PATTERNS[i%PATTERNS.length];c.accent=st.skin==='editorial'?SKINS.editorial.paper:c.color===colors[0]?colors[5]:colors[0];c.featured=st.featured.includes(c.id);
      const min=c.dishes.filter(d=>d.value!=null).sort((a,b)=>a.value-b.value)[0];
      /* «desde»: el precio más bajo tal y como está escrito; con copa/botella u otros textos no se resume */
      c.from=min&&/^[^\d]*\d+(?:[.,]\d{1,2})?[^\d]*$/.test(min.price)?min.price:'';
      c.cover=(c.dishes.find(d=>d.id===st.firma)||c.dishes[0]);c.dishes.forEach(d=>{d.cat=c.id})});
    const flat=cats.flatMap(c=>c.dishes);
    return {brand:txt(project?.brand?.name)||'Casa Ensayo',cats,flat,firma:flat.find(d=>d.id===st.firma)||null,settings:st,lang:L,
      report:{total:flat.length,own:flat.filter(d=>d.kind==='local').length,library:flat.filter(d=>d.kind==='biblioteca').map(d=>d.name),missing:flat.filter(d=>d.kind==='orientativa'&&!d.textOnly).map(d=>d.name),onlyText:flat.filter(d=>d.textOnly).map(d=>d.name),
        noAllergens:flat.filter(d=>!d.allergens).map(d=>d.name),noPrice:flat.filter(d=>d.value==null).map(d=>d.name),guessed:!written&&cats.length>1}};
  }

  /* ───────── utilidades de dibujo ───────── */
  const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(p,a,b)=>clamp((p-a)/(b-a));
  const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);
  const back=(t,k=1.6)=>1+(k+1)*Math.pow(t-1,3)+k*Math.pow(t-1,2);
  const spring=t=>t<=0?0:t>=1?1:1-Math.pow(2,-9*t)*Math.cos(t*9.5);
  const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  function letters(host,name){
    host.replaceChildren();let i=0;
    name.split(' ').forEach((w,k)=>{if(k)host.append(' ');const s=el('span','cp-w');for(const ch of w){const c=el('span','cp-c',ch);c.dataset.i=i++;s.append(c)}host.append(s)});
  }
  function star(points,inner,jit){let d='';for(let i=0;i<points*2;i++){const a=i/(points*2)*Math.PI*2,r=(i%2?inner:1-jit*rnd(i+points))*100;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}return d+'Z'}
  const shape=skin=>skin==='editorial'?'M100 0A100 100 0 1 1 -100 0A100 100 0 1 1 100 0Z':star(17,.74,.16);
  function loadImage(src){return new Promise((res,rej)=>{const i=new Image();let u;try{u=new URL(src,root.location.href)}catch(e){return rej(e)}
    if(/^https?:$/.test(u.protocol)&&u.origin!==root.location.origin)i.crossOrigin='anonymous';
    i.decoding='async';i.onload=()=>res(i);i.onerror=()=>{if(i.crossOrigin){const j=new Image();j.onload=()=>res(j);j.onerror=rej;j.src=src}else rej(new Error('imagen '+src))};i.src=src})}
  /* qué trozo de la foto es plato: su caja si es un recorte; si trae fondo, lo dice */
  function trim(img){
    const iw=img.naturalWidth||1,ih=img.naturalHeight||1,probe=doc.createElement('canvas');probe.width=probe.height=48;const pc=probe.getContext('2d',{willReadFrequently:true});
    let box=[0,0,1,1],opaque=true;
    try{pc.drawImage(img,0,0,48,48);const data=pc.getImageData(0,0,48,48).data;
      const A=(x,y)=>data[(y*48+x)*4+3];opaque=[A(0,0),A(47,0),A(0,47),A(47,47)].filter(a=>a>200).length>=3;
      if(!opaque){let x0=48,y0=48,x1=0,y1=0;for(let y=0;y<48;y++)for(let x=0;x<48;x++)if(A(x,y)>24){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}if(x1>x0)box=[Math.max(0,x0-1)/48,Math.max(0,y0-1)/48,Math.min(48,x1+1)/48,Math.min(48,y1+1)/48]}
    }catch(e){}
    return {sx:box[0]*iw,sy:box[1]*ih,sw:(box[2]-box[0])*iw,sh:(box[3]-box[1])*ih,iw,ih,opaque};
  }
  /* Pegatina: recorte (o foto redonda si trae fondo) con su borde, su versión en trama y su sombra. Se pinta UNA vez por plato. */
  function bake(img,skin,px){
    const K=SKINS[skin];let {sx,sy,sw,sh,iw,ih,opaque}=trim(img);
    if(opaque){const m=Math.min(iw,ih);sx=(iw-m)/2;sy=(ih-m)/2;sw=sh=m}
    const k=Math.min(px/Math.max(sw,sh),1.6),pad=Math.ceil(px*(K.border*1.7+.012)),w=Math.round(sw*k),h=Math.round(sh*k),W=w+pad*2,H=h+pad*2;
    const mk=()=>{const c=doc.createElement('canvas');c.width=W;c.height=H;return c};
    const cut=mk(),cc=cut.getContext('2d');cc.imageSmoothingQuality='high';
    if(opaque){cc.beginPath();cc.arc(W/2,H/2,w/2,0,7);cc.clip()}
    cc.drawImage(img,sx,sy,sw,sh,pad,pad,w,h);
    const tint=color=>{const c=mk(),x=c.getContext('2d');x.drawImage(cut,0,0);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,W,H);return c};
    const dish=mk(),dc=dish.getContext('2d'),R=K.border*px;
    if(R){const ring=(c,r)=>{for(let i=0;i<24;i++){const a=i/24*Math.PI*2;dc.drawImage(c,Math.cos(a)*r,Math.sin(a)*r)}};ring(tint('#fff'),R)}
    dc.drawImage(cut,0,0);
    /* trama Ben-Day hecha con la propia foto: el tamaño del punto es lo oscuro del plato */
    const ink=mk(),ic=ink.getContext('2d'),n=Math.round(px/11),cell=px/n*1.0;ic.fillStyle=K.ink;
    let lum=null;try{const g=doc.createElement('canvas');g.width=Math.ceil(W/cell);g.height=Math.ceil(H/cell);const gx=g.getContext('2d',{willReadFrequently:true});gx.drawImage(cut,0,0,g.width,g.height);lum={d:gx.getImageData(0,0,g.width,g.height).data,w:g.width,h:g.height,lo:1,hi:0};for(let i=0;i<lum.d.length;i+=4)if(lum.d[i+3]>150){const y=(lum.d[i]*.3+lum.d[i+1]*.59+lum.d[i+2]*.11)/255;lum.lo=Math.min(lum.lo,y);lum.hi=Math.max(lum.hi,y)}}catch(e){}
    for(let y=0,r=0;y<H;y+=cell*.5,r++)for(let x=(r%2)*cell*.5;x<W;x+=cell){
      let v=.55,a=Math.hypot(x-W/2,y-H/2)<w/2?1:0;
      if(lum){const q=(Math.min(lum.h-1,y/cell|0)*lum.w+Math.min(lum.w-1,x/cell|0))*4;a=lum.d[q+3]/255;v=clamp((lum.hi-(lum.d[q]*.3+lum.d[q+1]*.59+lum.d[q+2]*.11)/255)/Math.max(.1,lum.hi-lum.lo))**1.25}
      if(a>.4){ic.beginPath();ic.arc(x,y,cell*(.1+.32*v),0,7);ic.fill()}
    }
    /* plano delantero: el centro del plato, con borde difuminado, para que la foto tenga fondo al moverla */
    const front=mk(),fc=front.getContext('2d');fc.drawImage(cut,0,0);fc.globalCompositeOperation='destination-in';
    fc.translate(W/2,H*.52);fc.scale(1,h/w);const gr=fc.createRadialGradient(0,0,w*.12,0,0,w*.42);gr.addColorStop(0,'#000');gr.addColorStop(.6,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');fc.fillStyle=gr;fc.fillRect(-W,-W*2,W*2,W*4);
    return {dish,ink,front,shade:tint(K.ink),w:W,h:H,opaque};
  }

  /* la tinta elegida se acerca a la del texto hasta que se lee (4,5:1 sobre su papel) */
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lumi=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  function legible(color,paper,ink){const P=lumi(rgb(paper)),I=rgb(ink);let c=rgb(color);for(let i=0;i<20;i++){const L=lumi(c);if((Math.max(L,P)+.05)/(Math.min(L,P)+.05)>=4.6)break;c=c.map((v,k)=>v+(I[k]-v)*.15)}return '#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
  const U={clamp,mix,seg,io,out,rnd,trim};
  /* ───────── motor ───────── */
  const DUR_POP={open:1500,close:760,swapOut:300,swapIn:1080};
  function mount(host,project,raw,extra={}){
    const M=model(project,raw,extra.lang),S=STR[M.lang],st=M.settings,K=SKINS[st.skin],prem=K.family==='premium',PV=prem?root.CartaVivaPremium:null;
    if(prem&&!PV)throw new Error('la piel premium no está cargada');
    const DUR=prem?PV.DUR[st.skin]:DUR_POP;
    const mq=root.matchMedia('(prefers-reduced-motion: reduce)');
    let userCalm=false;const calm=()=>st.calm||userCalm||mq.matches;
    const t0=performance.now(),log={opens:0,ctas:0,firstDishMs:null,lastOpen:0,openToCtaMs:[]};
    const emit=(type,detail={})=>doc.dispatchEvent(new CustomEvent('restaurant:carta-pop',{detail:{type,...detail}}));
    const ac=new AbortController(),on=(n,e,f,o)=>n.addEventListener(e,f,{signal:ac.signal,...o});
    const R=el('div','cp-root');R.dataset.skin=st.skin;R.dataset.family=K.family;R.dataset.intensity=st.intensity;R.lang=M.lang;
    R.style.setProperty('--ink',K.ink);R.style.setProperty('--paper',K.paper);if(prem)R.style.setProperty('--accent',legible(st.accent||K.colors[0],K.paper,K.ink));R.style.setProperty('--off',(extra.offset||0)+'px');
    const setCalm=()=>{R.dataset.calm=calm()?'1':'0'};setCalm();on(mq,'change',setCalm);

    /* portada-carta */
    const cover=el('header','cp-cover'),title=el('h2','cp-brand');
    M.brand.split(' ').forEach((w,i)=>{if(i)title.append(' ');title.append(el('span','cp-brand-w',w))});
    cover.append(el('p','cp-kicker',S.menu),title);
    const calmBtn=el('button','cp-calm',S.calm);calmBtn.type='button';calmBtn.setAttribute('aria-pressed',calm()?'true':'false');
    if(M.firma){const f=el('button','cp-firma');f.type='button';f.dataset.cpFirma=M.firma.id;f.append(el('small','',S.firma),el('strong','',M.firma.name),el('span','',M.firma.price));cover.append(f);on(f,'click',()=>openDish(M.firma,f.querySelector('strong')));
      const h=el('span','cp-hoy');h.setAttribute('aria-hidden','true');if(prem)h.innerHTML='<i class="cv-cover-light"></i>';else h.innerHTML=`<svg viewBox="-110 -110 220 220"><path class="cp-star-s" d="${shape(st.skin)}"/><path class="cp-star-a" d="${shape(st.skin)}"/><path class="cp-star-b" d="${shape(st.skin)}"/></svg><b>${M.lang==='en'?'Today!':'¡Hoy!'}</b>`;if(!M.firma.textOnly){cover.append(h);cover.dataset.hoy='1'}on(h,'click',()=>openDish(M.firma,f.querySelector('strong')))}
    cover.append(calmBtn);

    /* categorías: carteles; al abrir una, las demás pasan a la barra */
    const nav=el('nav','cp-nav');nav.setAttribute('aria-label',S.cats);nav.hidden=!prem;
    const allBtn=el('button','cp-chip cp-chip-all',S.all);allBtn.type='button';nav.append(allBtn);on(allBtn,'click',()=>openCat(null));
    const grid=el('div','cp-grid'),nodes=new Map(),rows=new Map();
    for(const c of M.cats){
      const s=el('section','cp-cat');s.dataset.cat=c.id;s.dataset.pattern=c.pattern;if(c.featured)s.dataset.featured='1';s.style.setProperty('--c',c.color);
      const h=el('h3','cp-cat-h'),b=el('button','cp-cat-btn'),id=`cp-list-${c.id}`;b.type='button';if(!prem)b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',id);
      b.append(el('span','cp-cat-name',c.name),el('span','cp-cat-meta',`${c.dishes.length} ${c.dishes.length===1?S.dish:S.dishes}${c.from?` · ${S.from} ${c.from}`:''}`));h.append(b);
      const art=el('span','cp-cat-art');art.setAttribute('aria-hidden','true');
      const list=el('ul','cp-list');list.id=id;list.hidden=!prem;
      for(const d of c.dishes){
        const li=el('li'),r=el('button','cp-row');r.type='button';r.dataset.dish=d.id;r.setAttribute('aria-haspopup','dialog');
        const n=el('span','cp-row-name');n.append(el('span','cp-row-t',d.name));
        const meta=el('span','cp-row-desc',d.desc);
        r.append(n,el('span','cp-row-price',d.price),meta,el('span','cp-row-all',`${S.allergens}: ${d.allergens||S.askAll}`));
        if(d.sold)r.append(el('span','cp-row-tag',S.sold));else if(d.tag)r.append(el('span','cp-row-tag',d.tag));
        on(r,'click',()=>openDish(d,n.firstChild));on(r,'pointerenter',e=>{if(e.pointerType==='mouse')getSticker(d)});on(r,'pointerdown',()=>getSticker(d));
        li.append(r);list.append(li);rows.set(d.id,r);
      }
      s.append(el('span','cp-cat-bg'),art,h,list);grid.append(s);
      const chip=el('button','cp-chip',c.name);chip.type='button';chip.dataset.chip=c.id;chip.style.setProperty('--c',c.color);nav.append(chip);on(chip,'click',()=>openCat(c.id));
      nodes.set(c.id,{s,b,list,chip,art,c});on(b,'click',()=>openCat(open===c.id?null:c.id));
    }
    R.append(cover,nav,grid);host.replaceChildren(R);
    on(calmBtn,'click',()=>{userCalm=!userCalm;calmBtn.setAttribute('aria-pressed',userCalm?'true':'false');setCalm()});

    /* el nombre del local llena su hueco; cada categoría, su cartel */
    function fit(node,max,min,width,height=1e4){let f=max;node.style.fontSize=f+'px';for(let i=0;i<14&&f>min;i++){const w=node.scrollWidth,h=node.offsetHeight;if(w<=width+1&&h<=height)break;f=Math.max(min,f*Math.min(.96,Math.max(.6,Math.min(width/w,Math.sqrt(height/h)))));node.style.fontSize=f+'px'}return f}
    function layout(){
      const W=title.clientWidth||cover.clientWidth;if(W)fit(title,K.brandMax,34,W,innerHeight*.46);
      if(!open&&!prem)nodes.forEach(({s})=>{const n=s.querySelector('.cp-cat-name');n.style.fontSize='';const w=s.clientWidth;if(w)fit(n,st.skin==='editorial'?118:92,24,w*.66)});
    }

    let open=null;
    function openCat(id,{instant=false,focus=true}={}){
      if(id===open)return;
      if(prem){openCatPremium(id,instant,focus);return}
      const quiet=instant||calm(),prev=new Map([...nodes].map(([k,n])=>[k,n.s.getBoundingClientRect()]));
      const ghosts=[];
      if(!quiet&&id&&!open){const base=R.getBoundingClientRect();let i=0;nodes.forEach((n,k)=>{if(k===id)return;const r=prev.get(k),g=n.s.cloneNode(true);g.classList.add('cp-ghost');g.setAttribute('aria-hidden','true');g.inert=true;g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
        Object.assign(g.style,{left:r.left-base.left+'px',top:r.top-base.top+'px',width:r.width+'px',height:r.height+'px'});R.append(g);const dir=i++%2?1:-1;ghosts.push([g,dir])})}
      open=id;R.dataset.open=id||'';nav.hidden=!id;
      nodes.forEach((n,k)=>{const a=k===id;n.s.hidden=!!id&&!a;n.s.dataset.active=a?'1':'0';n.b.setAttribute('aria-expanded',a?'true':'false');n.list.hidden=!a;n.chip.setAttribute('aria-current',a?'true':'false');if(a)n.s.querySelector('.cp-cat-name').style.fontSize=''});
      layout();
      if(id){const n=nodes.get(id);if(focus)n.b.focus({preventScroll:true});
        root.scrollTo({top:Math.max(0,grid.getBoundingClientRect().top+scrollY-nav.offsetHeight-(extra.offset||0)),behavior:'instant'});
        n.chip.scrollIntoView?.({block:'nearest',inline:'center'})}
      else if(focus)allBtn.blur();
      ghosts.forEach(([g,dir],i)=>{const a=g.animate([{transform:'none'},{transform:`translate(${dir*(innerWidth*.9)}px,${-30+i*20}px) rotate(${dir*9}deg)`}],{duration:460,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'});a.onfinish=()=>g.remove();setTimeout(()=>g.remove(),900)});
      if(!quiet){
        nodes.forEach((n,k)=>{if(n.s.hidden)return;const a=prev.get(k),b=n.s.getBoundingClientRect();
          if(a.width&&b.width){const bg=n.s.querySelector('.cp-cat-bg');bg.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.9,.25,1)'});
            n.s.querySelector('.cp-cat-h').animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.9,.25,1)'})}
          else n.s.animate([{opacity:0,transform:'translateY(40px) rotate(-1.5deg)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.25,1)'})});
        if(id)[...nodes.get(id).list.children].forEach((li,i)=>li.animate([{opacity:0,transform:`translateX(${i%2?-60:60}px) rotate(${i%2?-2:2}deg)`},{opacity:1,transform:'none'}],{duration:480,delay:140+Math.min(i,9)*55,easing:'cubic-bezier(.2,1.1,.3,1)',fill:'backwards'}));
      }
      if(id)emit('category',{category:id});
    }

    /* premium: la carta se lee entera; la sección pulsada queda a plena luz y las demás se atenúan. Al seguir leyendo, la luz acompaña. */
    let spy=0,spyRaf=0;
    if(prem)on(root,'scroll',()=>{if(!open||spyRaf||D.open)return;spyRaf=requestAnimationFrame(()=>{spyRaf=0;if(!open||performance.now()<spy)return;
      const y=innerHeight*.4;for(const [k,n] of nodes){const b=n.s.getBoundingClientRect();if(b.top<=y&&b.bottom>y){if(k!==open)openCatPremium(k,true,null);return}}})},{passive:true});
    function openCatPremium(id,instant,focus){
      open=id;R.dataset.open=id||'';allBtn.setAttribute('aria-current',id?'false':'true');
      nodes.forEach((n,k)=>{const a=k===id;n.s.dataset.active=a?'1':'0';n.b.setAttribute('aria-current',a?'true':'false');n.chip.setAttribute('aria-current',a?'true':'false')});
      if(!id)return;
      const n=nodes.get(id),quiet=instant||calm();if(focus===null)return;if(focus)n.b.focus({preventScroll:true});spy=performance.now()+(quiet?150:1100);
      root.scrollTo({top:Math.max(0,n.s.getBoundingClientRect().top+scrollY-nav.offsetHeight-(extra.offset||0)-12),behavior:quiet?'instant':'smooth'});
      nav.scrollTo?.({left:n.chip.offsetLeft-nav.clientWidth/2+n.chip.offsetWidth/2,behavior:quiet?'instant':'smooth'});emit('category',{category:id});
    }
    if(prem)allBtn.setAttribute('aria-current','true');

    /* la carta abre en texto; las fotos de los carteles llegan después, sin prisa y sin gastar datos si se pide ahorro */
    const saveData=root.navigator.connection?.saveData===true;
    /* las fotos propias suelen traer fondo: en los carteles van en redondo, como en la ficha */
    const art=(box,d)=>{const i=new Image();i.alt='';i.decoding='async';if(d.kind==='local')i.className=prem?'cv-print':'cp-round';i.onload=()=>{box.append(i);box.dataset.on='1'};i.onerror=()=>{if(i.src.endsWith(d.fallback))return;i.className='';i.src=d.fallback};i.src=d.image};
    const idle=root.requestIdleCallback||(f=>setTimeout(f,300));
    if(!saveData&&extra.covers!==false)idle(()=>{if(ac.signal.aborted)return;const io2=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io2.unobserve(e.target);const n=nodes.get(e.target.dataset.cat);
      if(!prem)art(n.art,n.c.cover)}),{rootMargin:'120px'});
      const hoy=cover.querySelector('.cp-hoy');if(hoy)art(hoy,prem&&M.firma.kind==='biblioteca'?{...M.firma,kind:'x'}:M.firma);
      nodes.forEach(n=>io2.observe(n.s));ac.signal.addEventListener('abort',()=>io2.disconnect())});

    /* ───────── escenario del plato ───────── */
    const D=el('dialog','cp-stage');D.setAttribute('aria-labelledby','cp-name');
    D.innerHTML='<div class="cp-inner"><div class="cp-scene" aria-hidden="true"><div class="cp-bg"><i class="cp-pat"></i></div>'+
      '<svg class="cp-star" viewBox="-110 -110 220 220"><path class="cp-star-s"/><path class="cp-star-a"/><path class="cp-star-b"/></svg>'+
      '<div class="cp-pieces cp-back"></div><div class="cp-fly cp-fly-a"><span class="cp-vis"></span></div>'+
      '<div class="cp-dish"><canvas class="cp-shade"></canvas><canvas class="cp-photo"></canvas><canvas class="cp-frontc"></canvas><canvas class="cp-inkc"></canvas></div>'+
      '<div class="cp-pieces cp-near"></div><canvas class="cp-fx"></canvas><i class="cp-slash"></i><div class="cp-fly cp-fly-b"><span class="cp-vis"></span></div><b class="cp-ono"></b></div>'+
      '<div class="cp-top"><button type="button" class="cp-close"></button><p class="cp-where"></p></div>'+
      '<h3 class="cp-name" id="cp-name" tabindex="-1"><span class="cp-sr"></span><span class="cp-vis" aria-hidden="true"></span></h3><div class="cp-art"></div>'+
      '<div class="cp-sheet"><p class="cp-tag"></p><div class="cp-line"><p class="cp-price"></p><p class="cp-desc"></p></div><p class="cp-all"></p><p class="cp-generic"></p><div class="cp-act"></div></div>'+
      '<button type="button" class="cp-arrow cp-prev">←</button><button type="button" class="cp-arrow cp-next">→</button></div>';
    R.append(D);
    const q=s=>D.querySelector(s),N={inner:q('.cp-inner'),scene:q('.cp-scene'),bg:q('.cp-bg'),pat:q('.cp-pat'),star:q('.cp-star'),a:q('.cp-fly-a'),b:q('.cp-fly-b'),dish:q('.cp-dish'),shade:q('.cp-shade'),photo:q('.cp-photo'),front:q('.cp-frontc'),ink:q('.cp-inkc'),
      back:q('.cp-back'),near:q('.cp-near'),fx:q('.cp-fx'),slash:q('.cp-slash'),ono:q('.cp-ono'),name:q('.cp-name'),art:q('.cp-art'),sheet:q('.cp-sheet'),top:q('.cp-top')};
    q('.cp-close').textContent=S.back;q('.cp-prev').setAttribute('aria-label',S.prev);q('.cp-next').setAttribute('aria-label',S.next);
    for(const k of ['s','a','b'])q('.cp-star-'+k).setAttribute('d',k==='b'&&st.skin!=='editorial'?star(17,.7,.2):shape(st.skin));
    if(prem)PV.scene(N);
    const cache=new Map();
    function getSticker(d){
      if(d.textOnly)return Promise.resolve(null);
      if(!cache.has(d.id)){const px=Math.round(Math.min(900,Math.max(420,Math.min(innerWidth*(prem?1.1:.92),innerHeight*(prem?.9:.62))*Math.min(2,devicePixelRatio||1))));
        cache.set(d.id,loadImage(d.image).catch(e=>{if(st.textOnly)throw e;return loadImage(d.fallback).then(i=>{d.kind='orientativa';return i})}).then(i=>prem?PV.bake(i,st.skin,px,U):bake(i,st.skin,px)).catch(()=>null));
        if(cache.size>8)cache.delete(cache.keys().next().value)}
      return cache.get(d.id);
    }
    /* estado del escenario: todo sale de p (0 texto en su fila · 1 plato vivo con su ficha) y se puede invertir a medias */
    const Z={d:null,p:0,out:0,dir:1,ready:0,readyAt:0,sticker:null,src:null,g:null,mode:'',from:0,to:0,start:0,dur:1,done:null,raf:0,mx:0,my:0,tx:0,ty:0,drag:0,hold:0,pieces:[],parts:[],last:0,chars:[]};
    const cat=id=>M.cats.find(c=>c.id===id);
    const tight=n=>{const r=doc.createRange();r.selectNodeContents(n);return r};/* la caja de las letras, no la de la columna */
    function measure(){
      const o=N.inner.getBoundingClientRect(),r=N.art.getBoundingClientRect(),vis=N.name.querySelector('.cp-vis'),v=(prem?tight(vis):vis).getBoundingClientRect(),f=parseFloat(getComputedStyle(N.name).fontSize);
      let s=null;if(Z.src?.isConnected&&Z.src.getClientRects().length){const b=Z.src.getBoundingClientRect();s={x:b.left-o.left,y:b.top-o.top,k:parseFloat(getComputedStyle(Z.src).fontSize)/f}}
      const g=Z.g={W:o.width,H:o.height,cx:r.left-o.left+r.width/2,cy:r.top-o.top+r.height/2,aw:r.width,ah:r.height,nx:v.left-o.left,ny:v.top-o.top,nw:v.width,nh:v.height,f};
      g.row=s||{x:g.cx-g.nw*.15,y:g.cy,k:.3};g.R=Math.hypot(Math.max(g.cx,g.W-g.cx),Math.max(g.cy,g.H-g.cy))+40;
      for(const n of [N.a,N.b])Object.assign(n.style,{left:g.nx+'px',top:g.ny+'px',width:Math.ceil(g.nw)+2+'px',fontSize:f+'px'});
      N.pat.style.setProperty('--cx',g.cx+'px');N.pat.style.setProperty('--cy',g.cy+'px');
      const dpr=Math.min(1.75,devicePixelRatio||1);N.fx.width=Math.round(g.W*dpr);N.fx.height=Math.round(g.H*dpr);Z.dpr=dpr;
      sizeDish();
    }
    function sizeDish(){
      const g=Z.g,k=Z.sticker;if(!g||!k)return;
      const s=prem?PV.fit(k,g,st.skin):Math.min(g.aw*.98/k.w,g.ah*(g.W>=900?.9:1.04)/k.h);g.dw=k.w*s;g.dh=k.h*s;
      Object.assign(N.dish.style,{width:g.dw+'px',height:g.dh+'px',left:g.cx-g.dw/2+'px',top:g.cy-g.dh/2+'px'});
    }
    const put=(c,src)=>{c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0)};
    function fillDish(d){
      const c=cat(d.cat),i=c.dishes.indexOf(d);Z.d=d;Z.ready=0;Z.readyAt=0;Z.sticker=null;N.dish.style.visibility='hidden';
      D.style.setProperty('--c',c.color);D.style.setProperty('--a',c.accent);D.dataset.pattern=c.pattern;D.dataset.tf=prem?'luz':d.tf;D.dataset.only=d.textOnly?'text':'';D.dataset.dish=d.id;D.dataset.kind=d.kind;
      q('.cp-where').textContent=`${c.name} · ${i+1} ${S.of} ${c.dishes.length}`;
      q('.cp-sr').textContent=d.name;D.querySelectorAll('.cp-vis').forEach(v=>letters(v,d.name));
      Z.chars=[...N.a.querySelectorAll('.cp-c')];
      const V=q('.cp-tag');V.textContent=d.sold?S.sold:d.tag;V.hidden=!V.textContent;
      q('.cp-price').textContent=d.price;q('.cp-desc').textContent=d.desc;q('.cp-desc').hidden=!d.desc;
      const al=q('.cp-all');al.replaceChildren(el('strong','',S.allergens+': '),d.allergens||S.askAll);
      const gn=q('.cp-generic');gn.textContent=S.generic;gn.hidden=d.kind==='local'||d.textOnly;
      const act=q('.cp-act');act.replaceChildren();
      (d.sold?[]:(extra.actions?.(d)||[])).forEach((a,k)=>{const b=el('button',k?'cp-cta cp-cta-2':'cp-cta',a.label);b.type='button';b.dataset.cta=a.id;b.addEventListener('click',()=>{log.ctas++;log.openToCtaMs.push(Math.round(performance.now()-log.lastOpen));emit('cta',{dish:d.id,action:a.id});const run=()=>a.run?.(d,rows.get(d.id));if(a.close!==false)closeDish().then(run);else run()});act.append(b)});
      N.ono.textContent=st.ono&&!prem?(ONO[d.tech]||ONO.vapor)[M.lang==='en'?1:0]:'';
      /* titular: el mayor cuerpo que cabe */
      fitName();
      /* ingredientes escritos en la carta, repartidos en planos */
      N.back.replaceChildren();N.near.replaceChildren();Z.pieces=[];
      if(!prem&&!calm()&&d.pieces.length){const total=[5,8,11][st.intensity];
        for(let k=0;k<total;k++){const near=k%3===0,im=new Image();im.alt='';im.decoding='async';im.src=`${CP}pieza-${d.pieces[k%d.pieces.length]}.webp`;im.className=near&&k%2===0?'cp-blur':'';(near?N.near:N.back).append(im);
          const a=(k/total)*Math.PI*2+rnd(k+i*7)*.7-.9;Z.pieces.push({n:im,a,r:near?1.06+rnd(k*3+i)*.26:.86+rnd(k*3+i)*.36,z:near?1.7+rnd(k)*.8:.5+rnd(k+9)*.4,s:near?.17+rnd(k+4)*.08:.11+rnd(k+2)*.08,rot:rnd(k+5)*360,spin:(rnd(k+6)-.5)*420,del:rnd(k+8)*.16,near})}}
      Z.parts=[];
      getSticker(d).then(k=>{if(Z.d!==d)return;if(!k){D.dataset.photo=d.textOnly?'none':'0';if(st.textOnly&&!d.textOnly){d.textOnly=true;D.dataset.only='text';gn.hidden=true}return}Z.sticker=k;if(prem)PV.fill(N,k,put);else{put(N.photo,k.dish);put(N.front,k.front);put(N.ink,k.ink);put(N.shade,k.shade)}D.dataset.kind=d.kind;gn.hidden=d.kind==='local';sizeDish();Z.readyAt=performance.now();N.dish.style.visibility='';D.dataset.photo='1';kick()});
    }

    /* de fila a escena: qué hace cada letra según la transformación */
    function charMove(tf,i,n,o,c,rel,g,s){
      const a=rnd(i+3),b=rnd(i+11),j=[.7,1,1.35][st.intensity];
      if(tf==='estalla'){const A=Math.atan2(rel.y,rel.x||.01)+(a-.5)*.9,r=Math.min(g.aw,g.ah)*(.42+.26*b)*j*o;return `translate(${Math.cos(A)*r/s}px,${Math.sin(A)*r/s}px) rotate(${(a-.5)*150*o}deg) scale(${1+.5*o*b})`}
      if(tf==='orbita'){const A=(i/n)*Math.PI*2-Math.PI/2+c*4.2,r=Math.min(g.aw,g.ah)*.5;const x=Math.cos(A)*r/s-rel.x,y=Math.sin(A)*r/s-rel.y;return `translate(${x*o}px,${y*o}px) rotate(${(A*57.3+90)*o}deg)`}
      if(tf==='burbuja'){const up=g.ah*(.32+.5*a)*o*j/s,sw=Math.sin(c*6+i)*18*o/s;const yy=Math.max((84-g.cy)/s-rel.y,-up+Math.cos(i*2)*g.ah*.3*o/s);return `translate(${(rel.x*.3*o)+sw}px,${o?yy*Math.min(1,o*1.0):0}px) rotate(${Math.sin(c*5+i*2)*26*o}deg) scale(${1-.18*o*b})`}
      if(tf==='derrite'){const d=o*(.5+a*.9)*j;return `translate(${Math.sin(i*1.7)*4*o}px,${d*g.ah*.36/s}px) scale(${1-.2*o},${1+1.5*o*(.4+b)})`}
      return `translate(0px,${(a-.5)*8*o}px) rotate(${(a-.5)*16*o*j}deg)`;
    }
    function dishIn(tf,b,g){
      const h=Math.min(g.aw,g.ah);
      if(tf==='estalla'){const s=b<=0?0:back(b,2.2);return {x:0,y:0,sx:s,sy:s,r:-34*(1-out(b)),al:seg(b,0,.12)}}
      if(tf==='corta')return {x:h*.5*(1-out(b)),y:-h*.16*(1-out(b)),sx:mix(.55,1,out(b)),sy:mix(.55,1,out(b)),r:18*(1-back(b,1.3)),al:seg(b,0,.2)};
      if(tf==='orbita'){const s=mix(.08,1,back(b,1.1));return {x:0,y:0,sx:s,sy:s,r:-420*(1-out(b)),al:seg(b,0,.1)}}
      if(tf==='burbuja')return {x:0,y:h*1.05*(1-back(b,1.3)),sx:1,sy:1,r:Math.sin(b*9)*12*(1-b),al:seg(b,0,.15)};
      if(tf==='derrite'){const e=spring(b);return {x:0,y:-h*.62*(1-out(seg(b,0,.6))),sx:mix(.5,1,e),sy:mix(1.7,1,e),r:0,al:seg(b,0,.18)}}
      const e=back(b,1.7);return {x:0,y:h*.1*(1-e),sx:mix(.72,1,e),sy:Math.max(.02,mix(.02,1,e)),r:0,al:seg(b,0,.08)};
    }
    const X={Z,N,D,st,K,calm,U};
    function paint(now){
      if(prem)return PV.paint(now,X);
      const g=Z.g,d=Z.d;if(!g||!d)return;
      const p=Z.p,tf=d.tf,quiet=calm(),t=now/1000,amp=[.75,1,1.2][st.intensity];
      if(Z.readyAt)Z.ready=clamp((now-Z.readyAt)/(quiet?200:360));
      const reveal=quiet?p:io(seg(p,0,.3));
      N.bg.style.clipPath=quiet?'none':reveal>=1||Z.hold?'none':`circle(${reveal*g.R}px at ${mix(g.row.x+40,g.cx,reveal)}px ${mix(g.row.y+16,g.cy,reveal)}px)`;N.bg.style.opacity=quiet?p:1;
      const sheet=quiet?p:out(seg(p,.7,1))*(1-Z.out);N.sheet.style.opacity=sheet;N.sheet.style.transform=quiet?'none':`translateY(${(1-sheet)*46}px)`;
      N.top.style.opacity=quiet?p:Z.hold?1:seg(p,.3,.5);
      D.style.setProperty('--ar',quiet?p:seg(p,.75,1));
      const settled=p>=1&&Z.out===0;N.name.style.opacity=quiet?p:settled?1:0;N.a.style.opacity=N.b.style.opacity=quiet||settled?0:1-Z.out;
      const par=quiet?0:1,mx=Z.mx*par,my=Z.my*par;
      /* texto */
      if(!quiet&&!settled){
        const a=Z.hold?1:io(seg(p,0,.27)),b=seg(p,.25,.62),c=io(seg(p,.58,.9)),o=(tf==='orbita'||tf==='burbuja'?out(b):back(b,1.2))*(1-c);
        const ks=Math.min(1.5,g.aw*(tf==='corta'?.74:tf==='estalla'||tf==='burbuja'?.8:.94)/g.nw,g.ah*.8/g.nh),x1=g.cx-g.nw*ks/2,y1=g.cy-g.nh*ks/2;
        let x=mix(mix(g.row.x,x1,a),g.nx,c),y=mix(mix(g.row.y,y1,a),g.ny,c),s=mix(mix(g.row.k,ks,a),1,c);y-=Math.sin(a*Math.PI)*24*(1-c);
        const tr=(dx,dy,r)=>`translate(${x-g.nx+dx}px,${y-g.ny+dy}px) rotate(${r}deg) scale(${s})`;
        const halves=tf==='rasga'||tf==='corta';N.b.style.display=halves?'':'none';
        if(tf==='rasga'){const gap=Math.min((g.dh||g.ah*.8)*.46*amp,g.cy-12-g.nh*s*.3)*o;N.a.style.transform=tr(0,-gap,-4*o);N.b.style.transform=tr(0,gap*.86,3*o)}
        else if(tf==='corta'){const k=Math.min(g.aw,g.ah)*.44*o*amp,kx=Math.min(k*.75,(g.aw-g.nw*s)/2+4*o);N.a.style.transform=tr(-kx,-k*.62+g.nw*s*.05*o,-6*o);N.b.style.transform=tr(kx,k*.72+g.nw*s*.05*o,-6*o)}
        else N.a.style.transform=tr(0,0,0);
        const n=Z.chars.length;Z.chars.forEach((h,i)=>{const cx=h._x??=h.offsetLeft+h.offsetWidth/2-g.nw/2,cy=h._y??=h.offsetTop+h.offsetHeight/2-g.nh/2;h.style.transform=o===0?'':charMove(tf,i,n,o,c+b,{x:cx,y:cy},g,s)});
        if(halves){const cb=Z.charsB??=[...N.b.querySelectorAll('.cp-c')];cb.forEach((h,i)=>{h.style.transform=Z.chars[i].style.transform})}
        const sl=tf==='corta'?Math.sin(seg(p,.22,.4)*Math.PI):0;N.slash.style.opacity=sl;N.slash.style.transform=`translate(${g.cx}px,${g.cy}px) rotate(-24deg) scaleX(${sl*g.aw/100*1.5})`;
      }else N.slash.style.opacity=0;
      /* estrella compartida */
      const sb=Z.hold?1:seg(p,.24,.5),ss=(quiet?1:back(sb,2))*Math.min(g.aw,g.ah*1.15)*.62*amp;
      N.star.style.opacity=quiet?p:sb>0?1:0;N.star.style.transform=`translate(${g.cx+mx*6}px,${g.cy+my*6}px) rotate(${quiet?0:t*2.4+Z.dir*Z.out*40+(1-out(sb))*-90}deg) scale(${Math.max(.001,ss/100)})`;
      /* plato */
      if(Z.sticker&&g.dw){
        const b=quiet?1:Math.min(seg(p,.28,.66),Z.ready>=1?1:seg(p,.28,.66)*Z.ready+.0),e=quiet?{x:0,y:0,sx:1,sy:1,r:0,al:p*Z.ready}:dishIn(tf,b,g);
        const live=quiet?0:seg(p,.7,1),br=Math.sin(t*1.5)*.012*live,ex=-Z.dir*Z.out*g.W*.95+Z.drag;
        N.dish.style.opacity=e.al;
        N.dish.style.transform=`translate(${e.x+ex+mx*11}px,${e.y+my*9+Math.sin(t*1.1)*4*live}px) rotate(${e.r+Z.drag*.03-Z.dir*Z.out*24+Math.sin(t*.8)*1.1*live}deg) scale(${Math.max(.001,e.sx*(1+br))},${Math.max(.001,e.sy*(1+br))})`;
        N.front.style.transform=`translate(${mx*7}px,${my*6}px) scale(${1+.012*live})`;
        const kd=K.shadow*g.dw;N.shade.style.transform=`translate(${kd-mx*7}px,${kd*1.25-my*6}px)`;
        const ph=quiet?1:seg(b,.34,.74);N.ink.style.opacity=quiet?0:1-seg(b,.46,.9);N.photo.style.opacity=N.front.style.opacity=ph;N.shade.style.opacity=ph*K.dark;
      }
      /* ingredientes */
      const pb=seg(p,.34,.74);
      Z.pieces.forEach((q2,i)=>{const e=out(clamp((pb-q2.del)/.8)),rx=g.aw*.5*q2.r,ry=g.ah*.5*q2.r,live=seg(p,.6,1),sz=Math.min(g.aw,g.ah)*q2.s;
        const x=g.cx+Math.cos(q2.a)*rx*e+mx*9*q2.z+Math.sin(t*.7+i)*6*live-Z.dir*Z.out*g.W*(.7+q2.z*.4)+Z.drag*q2.z*.8,y=g.cy+Math.sin(q2.a)*ry*e+my*8*q2.z+Math.cos(t*.9+i*2)*8*live;
        q2.n.style.width=sz+'px';q2.n.style.opacity=e>.02?1:0;q2.n.style.transform=`translate(${x-sz/2}px,${y-sz/2}px) rotate(${q2.rot+q2.spin*(1-e)+Math.sin(t*.6+i)*8*live}deg) scale(${.2+.8*e})`});
      /* onomatopeya: aparece y se va; nunca tapa el precio */
      const ob=seg(p,.4,.56),of=seg(p,.8,.96);N.ono.style.opacity=quiet?0:ob*(1-of);N.ono.style.transform=`translate(${g.cx+g.aw*.2}px,${g.cy-g.ah*.4}px) translate(-50%,-50%) rotate(${-10+ob*4}deg) scale(${back(ob,3)*amp})`;
      if(!quiet)fx(now,g,d,p);
    }
    /* vapor, chispas, burbujas o destellos según la técnica; dibujados, no un vídeo */
    function fx(now,g,d,p){
      const c=N.fx.getContext('2d'),dt=Math.min(.05,(now-(Z.last||now))/1000);Z.last=now;c.setTransform(Z.dpr,0,0,Z.dpr,0,0);c.clearRect(0,0,g.W,g.H);
      if(p<.5||!g.dw)return;
      const live=seg(p,.5,.9)*(1-Z.out),rate={brasa:26,vapor:5,horno:12,frito:16,burbuja:22,frio:7,dulce:7}[d.tech]*[.5,1,1.7][st.intensity];
      Z.acc=(Z.acc||0)+dt*rate;while(Z.acc>1){Z.acc--;if(Z.parts.length<90)Z.parts.push({k:d.tech==='brasa'&&Math.random()<.2?'vapor':d.tech,x:g.cx+(Math.random()-.5)*g.dw*.74,y:g.cy+(d.tech==='burbuja'?.35:d.tech==='brasa'?.3:-.05)*g.dh*(.4+Math.random()),l:0,m:1+Math.random()*1.3,s:Math.random(),v:Math.random()})}
      Z.parts=Z.parts.filter(q3=>{q3.l+=dt/q3.m;if(q3.l>=1)return false;const f=Math.sin(q3.l*Math.PI)*live,y=q3.y-q3.l*g.ah*(.22+.3*q3.v),x=q3.x+Math.sin(q3.l*5+q3.s*9)*12;c.globalAlpha=f;
        if(q3.k==='vapor'){const r=g.dw*(.05+.13*q3.l),gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.34)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
        else if(q3.k==='brasa'){c.fillStyle=q3.s>.5?'#fff3c4':'#ff7a1a';c.beginPath();c.arc(x+q3.s*20*q3.l,y,1.2+2*q3.v,0,7);c.fill()}
        else if(q3.k==='burbuja'){const r=2+7*q3.s;c.lineWidth=1.4;c.strokeStyle='rgba(255,255,255,.95)';c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x-r*.35,y-r*.35,r*.2,0,7);c.fill()}
        else if(q3.k==='frito'||q3.k==='horno'){c.fillStyle=q3.s>.5?'#e09a3a':'#b56a1c';c.save();c.translate(x,q3.y+(q3.l*q3.l-.3*q3.l)*g.ah*.5);c.rotate(q3.l*8+q3.s*6);c.fillRect(-2,-1.5,2+4*q3.v,3);c.restore()}
        else{const r=(3+9*q3.s)*Math.sin(q3.l*Math.PI);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?r*.18:r;c.lineTo(q3.x+Math.cos(a)*k,q3.y+Math.sin(a)*k)}c.fill()}
        return true});c.globalAlpha=1;
    }
    function frame(now){
      Z.raf=0;if(!D.open)return;
      if(Z.mode){const k=clamp((now-Z.start)/Z.dur),v=mix(Z.from,Z.to,k);if(Z.mode==='out')Z.out=out(v);else Z.p=v;if(k>=1){const f=Z.done;Z.mode='';Z.done=null;paint(now);f?.();if(!D.open)return}}
      Z.mx+=(Z.tx-Z.mx)*.09;Z.my+=(Z.ty-Z.my)*.09;if(!Z.dragging)Z.drag+=(0-Z.drag)*.2;
      paint(now);
      if(Z.mode||!calm()||Z.ready<1)kick();
    }
    const kick=()=>{if(!Z.raf&&D.open&&!doc.hidden)Z.raf=requestAnimationFrame(frame)};
    on(doc,'visibilitychange',kick);
    const run=(mode,from,to,dur)=>new Promise(r=>{Z.mode=mode;Z.from=from;Z.to=to;Z.dur=Math.max(1,dur);Z.start=performance.now();Z.done=r;kick()});
    let lock='';
    function openDish(d,src){
      if(D.open)return;
      log.opens++;log.lastOpen=performance.now();if(log.firstDishMs==null)log.firstDishMs=Math.round(log.lastOpen-t0);emit('dish',{dish:d.id,category:d.cat,ms:Math.round(log.lastOpen-t0)});
      Z.origin=src;Z.src=src;Z.first=d;Z.openAt=performance.now();Z.p=0;Z.out=0;Z.hold=0;Z.drag=0;Z.mx=Z.my=Z.tx=Z.ty=0;Z.charsB=null;
      lock=doc.documentElement.style.overflow;const sb=innerWidth-doc.documentElement.clientWidth;doc.documentElement.style.overflow='hidden';if(sb>0)doc.documentElement.style.paddingRight=sb+'px';
      D.showModal();D.scrollTop=0;fillDish(d);measure();if(src&&!calm())src.style.visibility='hidden';
      N.name.focus({preventScroll:true});D.dataset.state='opening';
      run('p',0,1,calm()?220:DUR.open).then(()=>{D.dataset.state='open';emit('open',{dish:d.id})});
    }
    function closeDish(){
      if(!D.open||D.dataset.state==='closing')return Promise.resolve();
      const d=Z.d,row=rows.get(d.id),t=row?.querySelector('.cp-row-t');D.dataset.state='closing';
      if(Z.origin)Z.origin.style.visibility='';
      /* vuelve a su propia fila, aunque se haya pasado de plato */
      if(!prem&&open!==d.cat&&(open||Z.origin?.closest?.('.cp-row')))openCat(d.cat,{instant:true,focus:false});
      if((open===d.cat||prem&&(d!==Z.first||Z.origin===t))&&t){row.scrollIntoView({block:'center',behavior:'instant'});Z.src=t}else Z.src=Z.origin;
      measure();if(Z.src&&!calm())Z.src.style.visibility='hidden';Z.hold=0;
      return run('p',Z.p,0,calm()?160:DUR.close*Math.max(.35,Z.p)).then(()=>{
        if(Z.src)Z.src.style.visibility='';D.close();D.dataset.state='closed';delete D.dataset.photo;doc.documentElement.style.overflow=lock;doc.documentElement.style.paddingRight='';
        (Z.src?.closest?.('button')||row)?.focus({preventScroll:true});emit('close',{dish:d.id});
      });
    }
    function swap(dir){
      if(!D.open||D.dataset.state!=='open'||M.flat.length<2)return;
      const i=M.flat.indexOf(Z.d),d=M.flat[(i+dir+M.flat.length)%M.flat.length];D.dataset.state='swapping';getSticker(d);
      const show=()=>{Z.dir=dir;Z.out=0;Z.p=calm()?0:prem?PV.HOLD:.27;Z.openAt=performance.now();Z.hold=calm()?0:1;Z.drag=0;Z.charsB=null;D.scrollTop=0;fillDish(d);measure();log.opens++;log.lastOpen=performance.now();emit('dish',{dish:d.id,category:d.cat});
        return run('p',Z.p,1,calm()?200:DUR.swapIn).then(()=>{Z.hold=0;D.dataset.state='open';q('.cp-where').setAttribute('aria-live','polite');emit('open',{dish:d.id})})};
      Z.dir=dir;if(prem&&!calm()&&PV.ghost(X))return show();
      return calm()?show():run('out',0,1,DUR.swapOut).then(show);
    }
    on(q('.cp-close'),'click',()=>closeDish());on(q('.cp-prev'),'click',()=>swap(-1));on(q('.cp-next'),'click',()=>swap(1));
    on(D,'cancel',e=>{e.preventDefault();closeDish()});
    on(D,'keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();swap(1)}else if(e.key==='ArrowLeft'){e.preventDefault();swap(-1)}});
    /* arrastrar: poco inclina la escena, mucho pasa de plato */
    let sx=0,sy=0;
    on(N.art,'pointerdown',e=>{Z.dragging=true;sx=e.clientX;sy=e.clientY;N.art.setPointerCapture?.(e.pointerId)});
    on(D,'pointermove',e=>{if(!Z.g)return;if(Z.dragging){Z.drag=(e.clientX-sx)*.55;Z.tx=clamp((e.clientX-sx)/120,-1.4,1.4);Z.ty=clamp((e.clientY-sy)/160,-1.2,1.2)}else if(e.pointerType==='mouse'){Z.tx=clamp((e.clientX-innerWidth/2)/innerWidth*2,-1,1);Z.ty=clamp((e.clientY-innerHeight/2)/innerHeight*2,-1,1)}kick()});
    const up=e=>{if(!Z.dragging)return;Z.dragging=false;const dx=e.clientX-sx;Z.tx=Z.ty=0;if(e.type==='pointerup'&&Math.abs(dx)>64)swap(dx<0?1:-1);kick()};
    on(D,'pointerup',up);on(D,'pointercancel',up);
    /* inclinar el móvil, donde el sistema lo da sin pedir permiso */
    if(typeof root.DeviceOrientationEvent==='function'&&typeof root.DeviceOrientationEvent.requestPermission!=='function'&&root.matchMedia('(pointer:coarse)').matches)
      on(root,'deviceorientation',e=>{if(!D.open||Z.dragging||e.gamma==null)return;Z.tx=clamp(e.gamma/28,-1.2,1.2);Z.ty=clamp((e.beta-48)/34,-1,1)});
    let rz=0;on(root,'resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(refit)});
    /* el nombre se vuelve a medir con el plato abierto: al girar el móvil y cuando la letra llega tarde (es más ancha que la de reserva) */
    function fitName(){const wide=innerWidth>=900,W=N.name.clientWidth;fit(N.name,K.nameMax[wide?0:1]*(Z.d?.textOnly?wide&&st.skin==='atelier'?2.3:1.4:1),24,W,innerHeight*(wide?.42:Z.d?.textOnly?.36:.2));
      for(const n of N.name.querySelectorAll('.cp-w'))if(n.offsetWidth>W)N.name.style.fontSize=parseFloat(getComputedStyle(N.name).fontSize)*W/n.offsetWidth+'px'}
    function refit(){layout();if(D.open){fitName();Z.chars.forEach(h=>{h._x=h._y=undefined});measure();kick()}}
    layout();if(doc.fonts){doc.fonts.load(K.face).then(()=>{if(!ac.signal.aborted)refit()}).catch(()=>{});on(doc.fonts,'loadingdone',refit)}
    root.requestAnimationFrame(()=>{R.dataset.ready='1'});
    return {root:R,model:M,openCat,openDish:(id,src)=>{const d=M.flat.find(x=>x.id===id);if(d)openDish(d,src||rows.get(id)?.querySelector('.cp-row-t'))},close:closeDish,next:()=>swap(1),prev:()=>swap(-1),
      state:()=>({open,dish:D.open?Z.d.id:null,p:Z.p,state:D.dataset.state||'closed',calm:calm()}),metrics:()=>({...log,openToCtaMs:[...log.openToCtaMs]}),
      /* fotograma exacto, para capturas y pruebas */
      at:p=>{Z.mode='';Z.done=null;Z.p=p;Z.ready=1;if(Z.readyAt)Z.readyAt=performance.now()-1e4;paint(performance.now())},
      destroy(){ac.abort();if(D.open){D.close();doc.documentElement.style.overflow=lock;doc.documentElement.style.paddingRight=''}cancelAnimationFrame(Z.raf);R.remove()}};
  }

  /* ───────── interruptor del servidor y hojas de estilo ───────── */
  const NIL='00000000-0000-4000-8000-000000000000';let statusPromise=null;
  const isLocal=()=>root.location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname);
  /* En localhost no se pregunta (pruebas estáticas sin /api): apagado. Cualquier error o duda → apagado. */
  const serverOn=()=>isLocal()?Promise.resolve(false):statusPromise??=fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:root.RestaurantLocal?.id()||NIL,action:'carta-pop-status'})})
    .then(async r=>{const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true}).catch(()=>false);
  const G='https://fonts.googleapis.com/css2?',FONTS={pop:G+'family=Bowlby+One&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap',
    premium:G+'family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..600&family=Jost:wght@300..600&family=Instrument+Sans:wght@400..600&family=Schibsted+Grotesk:wght@400..700&display=swap'};
  /* cada familia baja solo lo suyo: letra, hoja y, en premium, su forma de revelar el plato */
  const loaded={};
  const sheet=(href,wait)=>new Promise(r=>{const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.dataset.cartaPop='1';if(wait){l.onload=l.onerror=()=>r()}else r();doc.head.append(l)});
  function styles(skin='clasico'){
    const f=SKINS[Object.hasOwn(SKINS,skin)?skin:'clasico'].family;
    return loaded[f]??=(async()=>{sheet(FONTS[f]);await (loaded.base??=sheet('carta-pop.css',true));if(f!=='premium')return;
      await Promise.all([sheet('carta-viva-premium.css',true),root.CartaVivaPremium||new Promise((r,x)=>{const n=doc.createElement('script');n.src='carta-viva-premium.js';n.onload=r;n.onerror=()=>x(new Error('carta-viva-premium.js'));doc.head.append(n)})])})().catch(e=>{delete loaded[f];throw e});
  }

  /* ───────── carta pública: en lugar de la de siempre, que queda oculta ───────── */
  let inst=null,box=null,key='',busy=null,again=false;
  const cfg=k=>root.RestaurantStudioConfig?.get?.(k);
  function restore(){inst?.destroy();inst=null;box?.remove();box=null;key='';const s=doc.getElementById('signature');if(s)s.hidden=false;doc.documentElement.classList.remove('cp-on');delete doc.documentElement.dataset.cartaPop}
  function publicActions(){
    const en=(doc.documentElement.lang||'es').startsWith('en');
    return d=>{const O=root.RestaurantOrder,out=[];
      if(cfg('modules.order.enabled')===true&&O?.orderable?.(d.id))out.push({id:'order',label:cfg('modules.order.labels.add')||(en?'Add to order':'Añadir al pedido'),run:(x,row)=>O.add(x.id,{from:row||undefined})});
      const r=doc.querySelector('.topbar .reserve-open');if(r)out.push({id:'reserve',label:en?'Book a table':'Reservar mesa',run:()=>r.click()});
      return out};
  }
  async function syncOnce(){
    const raw=cfg('modules.cartaPop');
    if(!settings(raw).enabled){if(box||key)restore();return}
    if(!(await serverOn())){restore();doc.documentElement.dataset.cartaPop='asleep';return}
    const old=doc.getElementById('signature');if(!old)return;
    const project=root.RestaurantStudioConfig?.snapshot?.()||{},lang=(doc.documentElement.lang||'es').slice(0,2);
    const want=JSON.stringify([raw,lang,project.brand?.name,project.dishes,project.modules?.cellar,project.modules?.order?.unavailable]);
    if(want===key||inst?.state().dish)return;
    await styles(settings(raw).skin);
    inst?.destroy();if(!box){box=el('section','cp-public');box.id='carta-pop';box.setAttribute('aria-label',STR[lang==='en'?'en':'es'].menu);old.before(box)}
    const bar=doc.querySelector('.topbar');
    inst=mount(box,project,raw,{lang,actions:publicActions(),offset:bar?bar.offsetHeight+(parseFloat(getComputedStyle(bar).top)||0):0});
    old.hidden=true;key=want;doc.documentElement.classList.add('cp-on');doc.documentElement.dataset.cartaPop='awake';root.cartaPop=inst;
  }
  function sync(){if(busy){again=true;return busy}busy=(async()=>{do{again=false;await syncOnce()}while(again)})().catch(e=>{console.error('[carta-pop]',e);restore()}).finally(()=>{busy=null});return busy}
  /* los enlaces a la carta de siempre llevan a esta mientras esté puesta */
  doc.addEventListener('click',e=>{if(!box)return;const a=e.target.closest?.('a[href="#signature"]');if(!a)return;e.preventDefault();box.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},true);
  doc.addEventListener('restaurant:config-applied',()=>{sync()});
  root.CartaPop=Object.freeze({model,settings,mount,styles,serverOn,sync,restore,slug,TYPES,PIECES,TRANSFORMS,SKINS,bake});
  if(root.RestaurantStudioConfig)sync();
})(window);
