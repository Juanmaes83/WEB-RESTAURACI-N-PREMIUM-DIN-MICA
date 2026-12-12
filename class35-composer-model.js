/* CLASS 35 — ARMA TU PLATO · MODELO (puro, sin DOM)

   Referencias:
     · vídeo Fitting Room (100137): un modelo en el centro y las prendas a los lados; al
       elegir una, el modelo la lleva puesta y el pie de foto cambia («Jacket · Pant»);
       ficha lateral con detalles y «Add to cart».
     · vídeo sprig (234831), «Your fridge»: una caja de 12 huecos que se llena lata a lata
       al pulsar cada sabor, «Fill the rest at random», «Empty», recuento «7 / 12» y
       «Add mixed pack» sólo con la caja llena.

   En restauración, dos maneras de componer sobre la MISMA carta:
     · `menu` — «Arma tu menú»: grupos (entrante, principal, postre…) con sus platos a los
       lados; el elegido de cada grupo vuela a su sitio en la bandeja del centro y el pie
       dice «Entrante · … · Principal · …». Con el Pedido (Class 32) se añade el menú
       entero, plato a plato.
     · `box` — «Caja mixta»: N huecos que se llenan pulsando cada plato (raciones para
       compartir, caja de pasteles, bandeja de la lonja); al azar, vaciar, y «Añadir» con
       la caja completa.

   Precios: salen SIEMPRE de la carta (`dish.price`), la misma fuente que usa el Pedido.
   Un precio que no se entiende no es cero: el total queda «a consultar».
   Datos: Project State `modules.composer`. Nada fijado aquí: grupos, platos y textos
   llegan de la configuración y de la carta.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const int=(v,d,a,b)=>Math.round(num(v,d,a,b));
  const str=(v,d='')=>typeof v==='string'?v.trim():d;
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const MODES=['menu','box'];
  const CROPS=['none','round'];
  const MAX_GROUPS=4,MAX_OPTIONS=6,MAX_ITEMS=8,MAX_WRAPS=5;
  /* papeles de partida si el restaurante no define los suyos: sólo color, sin precio */
  const DEFAULT_WRAPS=Object.freeze([
    {id:'kraft',label:'Kraft',paper:'#b4875a',ribbon:'#f3ebdd'},
    {id:'noche',label:'Noche',paper:'#1d1c1a',ribbon:'#c9a55c'},
    {id:'granate',label:'Granate',paper:'#7d1f26',ribbon:'#f1e4cc'}
  ]);

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  /* la foto de un plato para componer: la recortada (fondo transparente) si la carta la tiene */
  const dishImage=d=>media(d?.cutout)||media(d?.depthCarousel?.asset)||media(d?.image);

  const DEFAULTS=Object.freeze({
    enabled:false,
    mode:'menu',
    eyebrow:'A tu gusto',
    title:'Arma tu menú',
    lead:'',
    labels:{
      add:'Añadir al pedido',dish:'Ver la ficha',total:'Total',ask:'Precio a consultar',
      random:'Rellenar al azar',clear:'Vaciar',remove:'Quitar',close:'Cerrar',
      count:'{n} / {max}',pending:'Faltan {n} para completar',full:'Completa',
      added:'Añadido al pedido',unavailable:'Algún plato no se puede pedir ahora',
      none:'Sin',prev:'Anterior',next:'Siguiente',box:'Tu caja',
      stepSize:'Tamaño',stepFill:'Llenar',stepWrap:'Envolver',stepNote:'Nota',
      sizeOption:'{n} piezas',noWrap:'Sin envolver',noteLabel:'Tarjeta (opcional)',
      notePlaceholder:'Escribe tu mensaje…',noteLeft:'{n} caracteres',gift:'Regalo',wrapLabel:'Envoltorio',card:'Tarjeta'
    },
    groups:[],
    box:{size:6,columns:3,requireFull:true,fromMenu:MAX_ITEMS,items:[],
      /* 12/12/2026 · forma de los huecos (ancho/alto): 1 = cuadrados; 2 = tableta; 0.75 = vertical */
      cellRatio:1,
      /* VARIANTE 5.10 (12/12/2026) · caja de regalo: tamaños a elegir y pasos «Envolver» y «Nota».
         `sizes` vacío = tamaño fijo (`size`), como siempre. Sin `gift.enabled` la caja es la de siempre. */
      sizes:[],
      gift:{enabled:false,noteMax:160,wraps:[]}},
    stage:{surface:'#efe8dc',rim:'#c9a55c',crop:'none'}
  });

  /* Textos propios del modo caja (12/12/2026). Una caja que hereda los del modo menú («Arma tu menú»,
     «Elige un entrante, un principal y el postre…») habla de platos que no tiene: si el titular o la
     entradilla son EXACTAMENTE los del menú por defecto, en modo caja se usan estos. Lo que el
     restaurante haya escrito a mano no se toca (tampoco una entradilla vaciada a propósito). */
  const MENU_TEXTS=Object.freeze({title:['Arma tu menú'],total:['Tu menú'],add:['Añadir el menú al pedido'],
    lead:['Elige un entrante, un principal y el postre. Cada plato se sienta en la bandeja; tócalo para ver su ficha.']});
  const BOX_TEXTS=Object.freeze({title:'Arma tu caja',total:'Tu caja',add:'Añadir la caja al pedido',
    lead:'Elige tus piezas hasta llenar la caja. Toca una para ver su ficha.'});
  const boxText=(k,v)=>MENU_TEXTS[k].includes(v)?BOX_TEXTS[k]:v;
  /* «2», 2, «4/3», «4:3» → número entre 0,5 y 3 (dos decimales); cualquier otra cosa, cuadrado */
  function ratio(v){
    let n=typeof v==='number'?v:NaN;
    if(typeof v==='string'){const m=v.trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:[/:]\s*(\d+(?:[.,]\d+)?))?$/);
      if(m){const a=parseFloat(m[1].replace(',','.')),b=m[2]?parseFloat(m[2].replace(',','.')):1;n=b?a/b:NaN}}
    return Number.isFinite(n)&&n>0?Math.round(Math.min(3,Math.max(.5,n))*100)/100:1;
  }

  /* ---------- precio ----------
     Lo que escribe un restaurante: «€28», «28 €», «28,50 €», «1.250,00 €» o un número.
     El separador decimal es el ÚLTIMO de los dos si aparecen ambos; si sólo aparece uno,
     es decimal cuando le siguen una o dos cifras (las mismas reglas que el Pedido). */
  function parsePrice(v){
    if(typeof v==='number')return Number.isFinite(v)&&v>=0?v:null;
    const s=String(v??'').replace(/[^\d.,-]/g,'');
    if(!/\d/.test(s)||s.includes('-'))return null;
    const lc=s.lastIndexOf(','),ld=s.lastIndexOf('.');
    let n;
    if(lc>=0&&ld>=0){const dec=lc>ld?',':'.';n=s.split(dec==='.'?',':'.').join('').replace(dec,'.')}
    else if(lc>=0||ld>=0){
      const sep=lc>=0?',':'.',parts=s.split(sep),tail=parts[parts.length-1];
      n=parts.length===2&&tail.length>0&&tail.length<=2?parts.join('.'):parts.join('');
    }else n=s;
    const out=Number(n);
    return Number.isFinite(out)?Math.round(out*100)/100:null;
  }
  function format(value,{currency='EUR',locale='es-ES'}={}){
    if(value===null||value===undefined)return '';
    try{return new Intl.NumberFormat(locale,{style:'currency',currency,minimumFractionDigits:value%1?2:0,maximumFractionDigits:2}).format(value)}
    catch{return `${value} ${currency}`}
  }

  /* un plato que se puede elegir: de la carta (`dishId`) o con datos propios */
  function card(raw,dish,fallbackId){
    const r=raw&&typeof raw==='object'?raw:{};
    const price=str(r.price)||str(dish?.price);
    return {
      id:str(r.id)||(dish?dish.id:'')||fallbackId,
      dishId:dish?dish.id:'',
      label:str(r.label)||str(dish?.name),
      meta:str(r.meta)||str(dish?.meta)||str(dish?.short),
      price,value:parsePrice(price),
      image:media(r.image)||dishImage(dish)
    };
  }
  const usable=c=>!!(c.label&&c.image);

  /* dishes: la carta ya traducida [{id,name,meta,price,image,…,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS;
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const L=r.labels||{},B=r.box||{},S=r.stage||{};
    const seen=new Set();
    const uniq=id=>{let k=id||'grupo',i=2;while(seen.has(k))k=`${id}-${i++}`;seen.add(k);return k};
    const groups=(Array.isArray(r.groups)?r.groups:[]).map((g,gi)=>{
      const ids=new Set();
      const options=(Array.isArray(g?.options)?g.options:[]).map((o,oi)=>{
        const c=card(o,byId.get(str(o?.dishId)),`opcion-${oi+1}`);
        let k=c.id,j=2;while(ids.has(k))k=`${c.id}-${j++}`;ids.add(k);c.id=k;return c;
      }).filter(usable).slice(0,MAX_OPTIONS);
      return {id:uniq(str(g?.id)||`grupo-${gi+1}`),label:str(g?.label)||`Grupo ${gi+1}`,optional:g?.optional===true,options};
    }).filter(g=>g.options.length).slice(0,MAX_GROUPS);
    const explicitItems=(Array.isArray(B.items)?B.items:[]).map((it,i)=>card(it,byId.get(str(it?.dishId)),`plato-${i+1}`)).filter(usable);
    const fromMenu=int(B.fromMenu,D.box.fromMenu,0,MAX_ITEMS);
    const items=(explicitItems.length?explicitItems:menu.slice(0,fromMenu).map(d=>card({},d))).filter(usable).slice(0,MAX_ITEMS);
    const size=int(B.size,D.box.size,2,12);
    const sizes=[...new Set((Array.isArray(B.sizes)?B.sizes:[]).map(v=>Math.round(Number(v))).filter(v=>Number.isFinite(v)&&v>=2&&v<=12))].sort((a,b)=>a-b).slice(0,4);
    const G=B.gift||{},wseen=new Set();
    const wraps=(Array.isArray(G.wraps)&&G.wraps.length?G.wraps:DEFAULT_WRAPS).map((w,i)=>{
      let id=str(w?.id)||`papel-${i+1}`,k=id,j=2;while(wseen.has(k))k=`${id}-${j++}`;wseen.add(k);
      return {id:k,label:str(w?.label)||`Papel ${i+1}`,paper:hex(w?.paper,'#b4875a'),ribbon:hex(w?.ribbon,'#f3ebdd')};
    }).slice(0,MAX_WRAPS);
    return {
      enabled:r.enabled===true,
      mode:MODES.includes(r.mode)?r.mode:D.mode,
      eyebrow:str(r.eyebrow,D.eyebrow),
      title:(MODES.includes(r.mode)&&r.mode==='box')?boxText('title',str(r.title,D.title)):str(r.title,D.title),
      lead:(MODES.includes(r.mode)&&r.mode==='box')?boxText('lead',str(r.lead)):str(r.lead),
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>{const v=str(L[k])||D.labels[k];
        return [k,(r.mode==='box'&&MENU_TEXTS[k])?boxText(k,v):v]})),
      groups,
      box:{size,columns:int(B.columns,Math.min(D.box.columns,size),2,6),requireFull:B.requireFull!==false,
        cellRatio:ratio(B.cellRatio),
        fromMenu,explicit:explicitItems.length>0,items,
        sizes:sizes.length>=2?sizes:[],
        gift:{enabled:G.enabled===true,noteMax:int(G.noteMax,D.box.gift.noteMax,20,280),wraps}},
      stage:{surface:hex(S.surface,D.stage.surface),rim:hex(S.rim,D.stage.rim),crop:CROPS.includes(S.crop)?S.crop:D.stage.crop}
    };
  }
  /* un menú necesita algo que elegir: dos grupos, o un grupo con dos platos */
  function ready(s){
    if(!s||!s.enabled)return false;
    if(s.mode==='box')return s.box.items.length>=2;
    return s.groups.length>=2||s.groups.some(g=>g.options.length>=2);
  }

  /* ---------- menú ---------- */
  /* lo elegido al empezar: el primero de cada grupo (un grupo opcional se puede vaciar después) */
  function initialPicks(s,prev={}){
    return Object.fromEntries(s.groups.map(g=>{
      const keep=prev&&Object.prototype.hasOwnProperty.call(prev,g.id)?prev[g.id]:undefined;
      if(keep===''&&g.optional)return [g.id,''];
      if(keep&&g.options.some(o=>o.id===keep))return [g.id,keep];
      return [g.id,g.options[0].id];
    }));
  }
  function choose(s,picks,groupId,optionId){
    const g=s.groups.find(x=>x.id===groupId);if(!g)return picks;
    const next={...picks};
    if(!optionId||optionId===picks[groupId]&&g.optional)next[groupId]=g.optional?'':g.options[0].id;
    else if(g.options.some(o=>o.id===optionId))next[groupId]=optionId;
    return next;
  }
  /* el plato elegido en cada grupo, en el orden de los grupos */
  const chosen=(s,picks)=>s.groups.map(g=>({group:g,option:g.options.find(o=>o.id===picks?.[g.id])||null}));
  /* dónde se sienta cada grupo en la bandeja, en fracciones de la bandeja (0–1);
     s = tamaño relativo, z = orden (lo de delante, encima) */
  function layout(n){
    switch(n){
      case 1:return [{x:.5,y:.52,s:.78,z:1}];
      case 2:return [{x:.31,y:.5,s:.56,z:1},{x:.69,y:.5,s:.56,z:2}];
      case 3:return [{x:.29,y:.36,s:.47,z:1},{x:.71,y:.36,s:.47,z:2},{x:.5,y:.66,s:.55,z:3}];
      default:return [{x:.3,y:.31,s:.42,z:1},{x:.7,y:.31,s:.42,z:2},{x:.3,y:.69,s:.44,z:3},{x:.7,y:.69,s:.44,z:4}];
    }
  }

  /* ---------- caja ----------
     `fill` es la lista de lo que hay en cada hueco, en orden de llegada: ids de plato. */
  const boxAdd=(fill,id,size)=>(fill.length<size?[...fill,id]:fill.slice());
  const boxRemove=(fill,index)=>fill.filter((_,i)=>i!==index);
  /* rellena los huecos libres; `rand` ∈ [0,1) inyectable para las pruebas */
  function boxRandom(fill,ids,size,rand=Math.random){
    const out=fill.slice();if(!ids.length)return out;
    while(out.length<size)out.push(ids[Math.min(ids.length-1,Math.floor(rand()*ids.length))]);
    return out;
  }
  /* cuántos de cada plato, en el orden de la carta de la caja */
  function boxCounts(fill,items){
    const n=new Map();fill.forEach(id=>n.set(id,(n.get(id)||0)+1));
    return items.filter(it=>n.has(it.id)).map(it=>({item:it,n:n.get(it.id)}));
  }
  const sanitizeFill=(fill,items,size)=>{const ok=new Set(items.map(i=>i.id));return (Array.isArray(fill)?fill:[]).filter(id=>ok.has(id)).slice(0,size)};

  /* total de una lista [{value, n}]: null si algún precio no se entiende */
  function total(lines){
    let t=0;
    for(const l of lines){if(l.value===null||l.value===undefined)return null;t+=l.value*(l.n||1)}
    return Math.round(t*100)/100;
  }
  /* el texto que viaja al Pedido con la caja de regalo */
  function giftNote(labels,wrap,note){
    const parts=[labels.gift];
    if(wrap)parts.push(`${labels.wrapLabel}: ${wrap.label}`);
    const n=String(note||'').replace(/\s+/g,' ').trim();
    if(n)parts.push(`${labels.card}: «${n}»`);
    return parts.join(' · ');
  }
  const fill_=(tpl,vars)=>String(tpl||'').replace(/\{(\w+)\}/g,(m,k)=>vars[k]!==undefined?String(vars[k]):m);

  const api=Object.freeze({DEFAULTS,MODES,CROPS,MAX_GROUPS,MAX_OPTIONS,MAX_ITEMS,clamp,media,dishImage,parsePrice,format,normalize,ready,
    initialPicks,choose,chosen,layout,boxAdd,boxRemove,boxRandom,boxCounts,sanitizeFill,total,fill:fill_,
    DEFAULT_WRAPS,MAX_WRAPS,giftNote});
  if(typeof window!=='undefined')window.RestaurantComposerModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
