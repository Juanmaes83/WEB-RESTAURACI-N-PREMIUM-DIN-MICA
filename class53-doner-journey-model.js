/* CLASS 53 — DEL ASADOR AL ROLLO · MODELO PURO

   Un kebab contado con el scroll en seis etapas: asador (la carne gira en vertical) → corte →
   pan → relleno (carne y ensalada) → salsas → cierre (y su «Añadir al pedido»).

   PLANOS (skill `nano-banana-parallax`, demolab): cada escena se compone de planos que se mueven
   a distinta velocidad con el scroll:
     · fondo opaco por escena (`scenes`: asador vacío y encimera);
     · el CONO DE CARNE no es una foto: es un cilindro CSS con la textura (`meat.texture`, continua
       en horizontal) que se desplaza en x y una sombra cilíndrica encima: así gira de verdad,
       sin vídeo, y su posición está registrada con el espetón del fondo (`spit`);
     · el cuchillo y las virutas que caen, el pan (abierto y cerrado), la carne cortada
       (`meat.slices`) y cada ingrediente de la ensalada, como recortes RGBA;
     · las salsas, trazos SVG que se dibujan al ritmo del scroll.

   CARNE: `meats` (pollo, ternera, mixto…) es un segundo selector. Cada combinación pan × carne
   es UNA variante del plato en el Pedido (Class 32), p. ej. «Pita · Pollo»: la del mapa
   `product.variants[carne]` o, si no está, la única variante del plato cuyo id o nombre lleva la
   carne (y el pan, si hay varias). Si la combinación no existe en la carta, no se puede añadir:
   nunca entra en el Pedido una carne distinta de la elegida. El cono cambia de tono (`tone`).

   VARIANTES: cada `product` es un pan (pita, dürüm…) con sus dos recortes (`abierto`, `cerrado`).
   Si están registrados (generado el cerrado con el abierto como referencia) se funden en sitio;
   si no, el cierre es un fundido con un leve «apretón».

   ID COMPARTIDO: `dishId` es el id del plato en la carta; `variant` el id de su variante de precio
   y cada salsa puede llevar `extra`, el id de un extra del plato (Class 32). Así lo que se ve es
   exactamente lo que entra en el Pedido.

   Datos: Project State `modules.doner`. Este archivo no toca el DOM ni la red. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantDonerModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const STAGES=['asador','corte','pan','relleno','salsas','cierre'];
  const SCENES=['asador','encimera'];
  const MAX_PRODUCTS=6,MAX_SALAD=6,MAX_SAUCES=5,MAX_MEATS=4;
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const slug=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    demoMedia:false,
    eyebrow:'Del asador al rollo',
    title:'Así se hace tu kebab',
    lead:'Baja despacio: la carne gira, se corta al momento y se cierra delante de ti.',
    labels:{
      choose:'Elige el pan',chooseMeat:'Elige la carne',sauces:'Salsas',stages:'Etapas',add:'Añadir al pedido',added:'Añadido al pedido',openOrder:'Ver el pedido',
      noOrder:'El pedido en línea no está activo en esta web.',noPrice:'Sin precio en la carta: pregunta en el local.',
      noDish:'No está en la carta.',noVariant:'Esta combinación no está en la carta.',demo:'Imágenes de demostración',scroll:'Desplázate para prepararlo',noSauce:'Sin salsa'
    },
    stages:[
      {id:'asador',kicker:'1 · El asador',title:'Gira en vertical',text:'La carne, marinada y apilada a mano, se dora despacio frente al fuego.'},
      {id:'corte',kicker:'2 · El corte',title:'Al momento',text:'Se corta en láminas finas sólo la parte dorada, justo cuando la pides.'},
      {id:'pan',kicker:'3 · El pan',title:'{nombre}',text:'Recién calentado en la plancha.'},
      {id:'relleno',kicker:'4 · El relleno',title:'{carne} y ensalada',text:'{ensalada}.'},
      {id:'salsas',kicker:'5 · Las salsas',title:'A tu gusto',text:'{salsas}.'},
      {id:'cierre',kicker:'6 · Listo',title:'{nombre}',text:'Se cierra bien apretado y sale caliente.'}
    ],
    scenes:{asador:null,encimera:null},
    /* el espetón dentro de la foto del asador (fracciones de la imagen): el cono se dibuja ahí */
    spit:{x:.5,top:.17,bottom:.76,topWidth:.15,bottomWidth:.085},
    meat:{texture:null,slices:null,knife:null,color:'#7a4a2a'},
    salad:[],
    sauces:[],
    meats:[],
    products:[],
    start:'',
    startMeat:'',
    pace:1,
    depth:.6,
    spin:1
  });

  function saladOf(x,i){
    const name=str(x?.name);const m=media(x?.media??x?.src);
    return name&&m?{id:slug(str(x?.id))||slug(name)||`ingrediente-${i+1}`,name,media:m}:null;
  }
  function sauceOf(x,i){
    const name=str(x?.name);if(!name)return null;
    return {id:slug(str(x?.id))||slug(name)||`salsa-${i+1}`,name,color:hex(x?.color,'#f3ede2'),extra:str(x?.extra),on:x?.on!==false};
  }
  /* tone ∈ [-1, 1]: más claro (pollo) o más oscuro (ternera) que la textura */
  function meatOf(x,i){
    const name=str(x?.name);if(!name)return null;
    return {id:slug(str(x?.id))||slug(name)||`carne-${i+1}`,name,tone:clamp(num(x?.tone,0),-1,1),on:x?.on!==false};
  }
  function variantMap(v){
    const out={};
    if(v&&typeof v==='object'&&!Array.isArray(v))Object.entries(v).forEach(([k,id])=>{const kk=slug(k),vv=str(id);if(kk&&vv)out[kk]=vv});
    return out;
  }
  function productOf(p,i){
    const id=slug(str(p?.id))||`pan-${i+1}`;
    const M=p?.media||{};
    return {
      id,dishId:str(p?.dishId),variant:str(p?.variant),variants:variantMap(p?.variants),name:str(p?.name)||`Pan ${i+1}`,
      shape:p?.shape==='flat'?'flat':'pocket',
      accent:hex(p?.accent,'#e2a03f'),
      enabled:p?.enabled!==false,
      registered:p?.registered===true,
      media:{abierto:media(M.abierto),cerrado:media(M.cerrado)}
    };
  }
  const uniq=list=>{const seen=new Set();return list.filter(x=>x&&!seen.has(x.id)&&seen.add(x.id))};

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const L={...DEFAULTS.labels};
    Object.keys(L).forEach(k=>{L[k]=str(r.labels?.[k],L[k])});
    const stages=STAGES.map((id,i)=>{
      const d=DEFAULTS.stages[i],x=(Array.isArray(r.stages)?r.stages:[]).find(s=>s&&s.id===id)||{};
      return {id,kicker:str(x.kicker,d.kicker),title:str(x.title,d.title),text:str(x.text,d.text)};
    });
    const D=DEFAULTS.spit,S=r.spit||{};
    const spit={x:clamp(num(S.x,D.x),0,1),top:clamp(num(S.top,D.top),0,1),bottom:clamp(num(S.bottom,D.bottom),0,1),
      topWidth:clamp(num(S.topWidth,D.topWidth),.02,.6),bottomWidth:clamp(num(S.bottomWidth,D.bottomWidth),.02,.6)};
    if(spit.bottom<=spit.top+.05){spit.top=D.top;spit.bottom=D.bottom}
    return {
      enabled:r.enabled===true,demoMedia:r.demoMedia===true,
      eyebrow:str(r.eyebrow,DEFAULTS.eyebrow),title:str(r.title,DEFAULTS.title),lead:typeof r.lead==='string'?r.lead.trim():DEFAULTS.lead,
      labels:L,stages,
      scenes:Object.fromEntries(SCENES.map(k=>[k,media(r.scenes?.[k])])),
      spit,
      meat:{texture:media(r.meat?.texture),slices:media(r.meat?.slices),knife:media(r.meat?.knife),color:hex(r.meat?.color,DEFAULTS.meat.color)},
      salad:uniq((Array.isArray(r.salad)?r.salad:[]).slice(0,MAX_SALAD).map(saladOf)),
      sauces:uniq((Array.isArray(r.sauces)?r.sauces:[]).slice(0,MAX_SAUCES).map(sauceOf)),
      meats:uniq((Array.isArray(r.meats)?r.meats:[]).slice(0,MAX_MEATS).map(meatOf)),
      products:uniq((Array.isArray(r.products)?r.products:[]).slice(0,MAX_PRODUCTS).map(productOf)),
      start:slug(str(r.start)),startMeat:slug(str(r.startMeat)),
      pace:clamp(num(r.pace,DEFAULTS.pace),.5,2),depth:clamp(num(r.depth,DEFAULTS.depth),0,1),spin:clamp(num(r.spin,DEFAULTS.spin),0,3)
    };
  }
  /* un pan se puede contar si tiene sus dos recortes; el recorrido, si además hay asador y carne */
  const usable=s=>(s?.products||[]).filter(p=>p.enabled&&p.media.abierto&&p.media.cerrado);
  const ready=s=>!!s&&s.enabled&&!!s.scenes.asador&&!!s.meat.texture&&usable(s).length>0;
  const match=(s,id)=>usable(s).find(p=>p.id===id||p.dishId&&p.dishId===id)||null;
  /* las carnes que se ofrecen (las apagadas se guardan pero no salen) */
  const meats=s=>(s?.meats||[]).filter(m=>m.on);
  const matchMeat=(s,id)=>meats(s).find(m=>m.id===id)||null;

  /* {nombre} {carne} {ensalada} {salsas}: lo que falte se borra limpiamente */
  const list=a=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} y ${a[a.length-1]}`;
  function fill(text,p,ctx={}){
    const map={nombre:p?.name||'',carne:ctx.meat?.name||ctx.noMeat||'carne',ensalada:list((ctx.salad||[]).map(x=>x.name.toLowerCase())),salsas:ctx.sauces?.length?list(ctx.sauces.map(x=>x.name.toLowerCase())):(ctx.noSauce||'')};
    return String(text||'').replace(/\{(nombre|carne|ensalada|salsas)\}/g,(_,k)=>map[k])
      .replace(/\s{2,}/g,' ').replace(/^(\w)/u,c=>c.toUpperCase()).replace(/^[\s.,]+$/,'').trim();
  }

  /* ---------------- la línea de tiempo: todo sale de un único progreso p ∈ [0, 6] ---------------- */
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const N=STAGES.length;
  const stageAt=p=>clamp(Math.floor(clamp(p,0,N-1e-6)),0,N-1);

  /* escenas: el asador manda en 0–2; la encimera entra al final del corte */
  function scenes(p){
    const enc=smooth(1.78,2.1,p);
    return {asador:1-enc,encimera:enc,
      /* la cámara se acerca al cono mientras se corta y se aleja al cambiar de escena */
      zoom:1+.22*smooth(.55,1.15,p)*(1-smooth(1.7,2,p))};
  }
  /* el cono: visible en el asador; `shave` (0→1) cuánto se ha cortado (la cara se aclara) */
  function cone(p){return {opacity:1-smooth(1.78,2.05,p),shave:smooth(1.05,1.9,p)}}
  /* el cuchillo baja por el cono durante el corte, con un vaivén de sierra */
  function knife(p){
    const on=smooth(.85,1.05,p)*(1-smooth(1.82,1.98,p));
    const t=smooth(1.02,1.88,p);
    return {opacity:on,y:mix(.08,.86,t),saw:Math.sin(p*62)*on,tilt:-8+Math.sin(p*31)*3*on};
  }
  /* virutas: n trozos que se desprenden con el cuchillo y caen a la bandeja */
  function shavings(p,n=14){
    const out=[];
    for(let i=0;i<n;i++){
      const r=((i*9301+49297)%233280)/233280;     // determinista: la misma prueba, el mismo dibujo
      const t0=1.05+.78*(i/n),fall=(p-t0)/.42;
      if(fall<=0||fall>=1.25){out.push(null);continue}
      const y0=mix(.1,.86,(i+.5)/n);
      out.push({i,side:r<.5?-1:1,y0,fall:Math.min(1,fall),drift:(.3+r*.7),spin:(r-.5)*540*fall,
        opacity:fall<1?1:1-(fall-1)/.25});
    }
    return out;
  }
  /* el pan entra deslizando sobre la encimera; el cierre lo cambia por su recorte cerrado */
  function bread(p){
    const inT=smooth(1.95,2.45,p);
    const close=smooth(5.05,5.55,p);
    return {opacity:inT,x:mix(.18,0,inT),y:mix(.06,0,inT),scale:mix(.92,1,inT)*(1-.06*Math.sin(Math.PI*close)),
      open:1-close,closed:close};
  }
  /* el relleno: la carne cortada primero y luego cada ingrediente, uno tras otro, cayendo al pan */
  function fillings(p,count){
    const items=[];const total=count+1;
    for(let i=0;i<total;i++){
      const a=3.02+i*(.78/total),t=smooth(a,a+.26,p);
      items.push({i,drop:t,y:mix(-.55,0,t),opacity:Math.min(1,t*2.2)*(1-smooth(5.12,5.42,p)),squash:1+.08*Math.sin(Math.PI*smooth(a+.18,a+.34,p))});
    }
    return items;
  }
  /* las salsas: cada una se dibuja en su tramo de la etapa 5 */
  function sauces(p,count){
    const out=[];
    for(let i=0;i<count;i++){
      const a=4.06+i*(.8/Math.max(1,count));
      out.push({i,draw:smooth(a,a+.8/Math.max(1,count)*.95,p),opacity:1-smooth(5.12,5.4,p)});
    }
    return out;
  }
  function fx(p){
    return {fire:.55+.45*(1-smooth(1.7,2.05,p)),order:smooth(5.45,5.7,p)};
  }
  function parallax(p,depth){
    const local=p-stageAt(p)-.5;
    return {bg:local*-22*depth,mid:local*-38*depth,front:local*-54*depth,bgScale:1.05+.04*depth*Math.abs(local)};
  }
  /* giro: desplazamiento de la textura (px de la textura) por tiempo y por scroll */
  const spinOffset=(t,p,speed,texW)=>{const v=(t*38*speed+p*texW*.35)%texW;return v<0?v+texW:v};

  /* la variante del plato para este pan y esta carne:
     · sin carne elegida: la del pan (`variant`) o la primera;
     · con carne: la del mapa `variants[carne]`; si no hay, la única cuyo id o nombre lleva la
       carne (y, si hay varias, también el pan). Si no se encuentra, ninguna (`ok:false`). */
  const has=(v,t)=>!!t&&`-${slug(`${v.id} ${v.label||''}`)}-`.includes(`-${t}-`);
  function variantFor(p,meat,vs){
    if(!meat)return {ok:true,v:vs.length?(vs.find(x=>x.id===p.variant)||vs[0]):null};
    if(!vs.length)return {ok:false,v:null};
    const want=p.variants?.[meat.id];
    if(want){const v=vs.find(x=>x.id===want);return {ok:!!v,v:v||null}}
    const meatT=[meat.id,slug(meat.name)];
    const byMeat=vs.filter(v=>meatT.some(t=>has(v,t)));
    if(byMeat.length===1)return {ok:true,v:byMeat[0]};
    const breadT=[p.id,slug(p.name),slug(p.variant)];
    const both=byMeat.filter(v=>breadT.some(t=>has(v,t)));
    return both.length===1?{ok:true,v:both[0]}:{ok:false,v:null};
  }
  /* qué entra en el Pedido */
  function orderInfo(p,catalog,enabled,meat=null){
    if(!enabled)return {ok:false,reason:'noOrder',price:null};
    if(!p?.dishId||!catalog?.get?.(p.dishId))return {ok:false,reason:'noDish',price:null};
    const it=catalog.get(p.dishId);
    const r=variantFor(p,meat,it.variants||[]);
    if(!r.ok)return {ok:false,reason:'noVariant',price:null};
    const v=r.v;
    const price=v?v.price:it.price;
    if(price===null||price===undefined||it.orderable===false)return {ok:false,reason:'noPrice',price:null};
    return {ok:true,reason:'',price,variant:v?v.id:'',variantLabel:v?(v.label||v.id):''};
  }
  /* los extras que se pasan al Pedido: los de las salsas elegidas que el plato admite */
  function extrasFor(chosen,catalogItem){
    const valid=new Set((catalogItem?.extras||[]).map(x=>x.id));
    return [...new Set((chosen||[]).map(x=>x.extra).filter(id=>id&&valid.has(id)))];
  }

  return Object.freeze({STAGES,SCENES,DEFAULTS,normalize,usable,ready,match,fill,stageAt,scenes,cone,knife,shavings,bread,fillings,sauces,fx,parallax,spinOffset,meats,matchMeat,variantFor,orderInfo,extrasFor,slug,smooth});
});
