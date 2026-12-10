/* CLASS 34 — MESA GIRATORIA · MODELO (puro, sin DOM)

   Referencia: vídeo RUFi «The Round Rack» (095803). Una percha circular en perspectiva
   con las prendas alrededor; al arrastrar gira y la de delante da su nombre; con un clic
   el aro se desenfoca y la prenda pasa a una ficha con opciones.

   En restauración: una bandeja giratoria (lazy Susan) vista en tres cuartos con los
   platos alrededor. El de delante da su número, nombre y precio; con un clic la mesa se
   desenfoca y el plato pasa a una ficha con sus datos, las raciones y «Añadir al pedido»
   (Class 32, si está encendido) o «Ver la ficha» (Class 21).

   Por defecto toma los platos de la carta (`fromMenu`); con `items` el restaurante elige.
   Datos: Project State `modules.turntable`.
*/
(() => {
  'use strict';
  const TAU=Math.PI*2;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const str=(v,d='')=>typeof v==='string'?v.trim():d;
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  /* campos de un plato que pueden salir en la ficha */
  /* foto recortada (fondo transparente) o foto con fondo, que se recorta en círculo como un plato */
  const CROPS=['none','round'];
  const FIELDS=['meta','origin','technique','pairing','ingredients','allergens','note','short'];

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  /* la foto de un plato en la mesa: la recortada (fondo transparente) si la carta la tiene */
  const dishImage=d=>media(d?.cutout)||media(d?.depthCarousel?.asset)||media(d?.image);

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'La mesa',
    title:'Gira la mesa y elige',
    lead:'',
    labels:{count:'{n} platos',hint:'Arrastra para girar la mesa',back:'Volver a la mesa',add:'Añadir al pedido',dish:'Ver la ficha',prev:'Plato anterior',next:'Plato siguiente',added:'Añadido al pedido',unavailable:'Este plato no se puede pedir ahora'},
    fromMenu:8,
    facts:[{label:'Origen',field:'origin'},{label:'Técnica',field:'technique'},{label:'Maridaje',field:'pairing'}],
    qty:{label:'Raciones',options:[1,2,3],default:1},
    table:{tilt:.3,depth:.5,blur:2.5,auto:0,rim:'#c9a55c',surface:'#1c1a17',crop:'none'},
    items:[]
  });

  function normFacts(v){
    const l=Array.isArray(v)?v:DEFAULTS.facts;
    return l.map(f=>({label:str(f?.label),field:FIELDS.includes(f?.field)?f.field:''})).filter(f=>f.label&&f.field).slice(0,4);
  }
  function normQty(q){
    const r=q&&typeof q==='object'?q:{};
    const opts=[...new Set((Array.isArray(r.options)?r.options:DEFAULTS.qty.options).map(n=>Math.round(Number(n))).filter(n=>n>=1&&n<=12))].slice(0,5);
    const def=opts.includes(Math.round(Number(r.default)))?Math.round(Number(r.default)):(opts[0]||1);
    return {label:str(r.label)||DEFAULTS.qty.label,options:opts,default:def};
  }

  /* dishes: la carta ya traducida [{id,name,meta,price,image,…,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS;
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const facts=normFacts(r.facts);
    const card=(id,dish,it={})=>({
      id,dishId:dish?dish.id:'',
      label:str(it.label)||str(dish?.name),
      meta:str(it.meta)||str(dish?.meta),
      price:str(it.price)||str(dish?.price),
      image:media(it.image)||dishImage(dish),
      facts:facts.map(f=>({label:f.label,value:str(dish?.[f.field])})).filter(f=>f.value)
    });
    const explicit=(Array.isArray(r.items)?r.items:[]).map((it,i)=>card(str(it?.id)||`plato-${i+1}`,byId.get(str(it?.dishId)),it||{}));
    const fromMenu=Math.round(num(r.fromMenu,D.fromMenu,0,12));
    const items=(explicit.length?explicit:menu.slice(0,fromMenu).map(d=>card(d.id,d))).filter(it=>it.image&&it.label).slice(0,12);
    const L=r.labels||{},T=r.table||{};
    const label=k=>str(L[k])||D.labels[k];
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,label(k)])),
      fromMenu,explicit:explicit.length>0,items,facts,qty:normQty(r.qty),
      table:{tilt:num(T.tilt,D.table.tilt,.15,.6),depth:num(T.depth,D.table.depth,0,.8),blur:num(T.blur,D.table.blur,0,8),
        auto:num(T.auto,D.table.auto,0,20),rim:hex(T.rim,D.table.rim),surface:hex(T.surface,D.table.surface),
        crop:CROPS.includes(T.crop)?T.crop:D.table.crop}
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.items.length>=2);

  /* ---------- geometría de la mesa ----------
     rot: giro de la mesa en radianes. El plato i está en θ = i·paso − rot; θ = 0 es el de
     delante (abajo en pantalla). x ∈ [−1, 1] (izquierda → derecha), y = cos θ ∈ [−1, 1]
     (fondo → delante), d ∈ [0, 1] (fondo → delante). */
  const step=n=>TAU/Math.max(1,n);
  const wrap=a=>((a%TAU)+TAU)%TAU;
  function place(i,n,rot,{depth=.5,blur=2.5}={}){
    const t=i*step(n)-rot,x=Math.sin(t),y=Math.cos(t),d=(y+1)/2;
    return {x,y,d,scale:1-depth*(1-d),blur:blur*(1-d)*(1-d),opacity:.5+.5*d,z:Math.round(d*100)};
  }
  /* el plato que queda delante */
  const front=(rot,n)=>((Math.round(rot/step(n))%n)+n)%n;
  /* el giro que deja delante el plato i, por el camino más corto desde `rot` */
  function rotFor(i,n,rot){
    const want=i*step(n),k=Math.round((rot-want)/TAU);
    return want+k*TAU;
  }
  /* al soltar: el giro encaja en el plato más cercano, con la inercia del gesto */
  const snap=(rot,n,velocity=0,ms=260)=>Math.round((rot+velocity*ms)/step(n))*step(n);
  /* muelle simple hacia el objetivo; `k` = fracción por fotograma a 60 fps */
  function follow(cur,target,k=.14,dt=16.7){
    const a=1-Math.pow(1-clamp(k,0,1),dt/16.7),next=cur+(target-cur)*a;
    return Math.abs(target-next)<.0008?{value:target,settled:true}:{value:next,settled:false};
  }
  const pad=(i,n)=>String(i+1).padStart(Math.max(2,String(n).length),'0');
  const countText=(tpl,n)=>String(tpl||'').replace('{n}',String(n));

  const api=Object.freeze({DEFAULTS,FIELDS,CROPS,TAU,clamp,media,dishImage,normalize,ready,step,wrap,place,front,rotFor,snap,follow,pad,countText});
  if(typeof window!=='undefined')window.RestaurantTurntableModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
