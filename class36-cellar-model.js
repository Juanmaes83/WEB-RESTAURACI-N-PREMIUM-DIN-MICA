/* CLASS 36 — BODEGA · MODELO (puro, sin DOM)

   Referencia: prompt «Record Wall» (documento de prompts de MotionSites). Una foto real
   de una sala ocupa la pantalla; la interfaz está «proyectada» en su pared y 44 lomos de
   vinilos esperan en la repisa de abajo. Al sacar uno, la funda sube desde su lomo y se
   despliega en la pared, el disco asoma, y aparecen el título y una ficha con controles.
   La técnica que importa: la foto vive en un LIENZO FIJO (1600 × 893) escalado para
   CUBRIR la pantalla; todo se coloca en píxeles del lienzo, así que la interfaz queda
   clavada a la foto a cualquier tamaño, y en pantallas estrechas sólo se usa la parte de
   la pared (y de la repisa) que se ve.

   En restauración: la carta de vinos (o de bebidas) como estantería sobre una foto del
   propio local. Al sacar una botella, su etiqueta se despliega en la pared con D.O.,
   añada, uva, notas, precio por copa o botella y los platos de la carta con los que
   marida (enlazados a su ficha).

   Sin foto del local, la pared y las baldas se dibujan con los colores del restaurante;
   con foto (subida en el Studio), la pared y las baldas se marcan sobre ella en
   fracciones del lienzo.

   Datos: Project State `modules.cellar`. Nada fijado aquí: vinos, tipos, textos y la
   escena llegan de la configuración; los platos que marida, de la carta.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const str=(v,d='')=>typeof v==='string'?v.trim():(typeof v==='number'&&Number.isFinite(v)?String(v):d);
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const SHAPES=['bordeaux','flute','cava','squat','half','beer'];
  /* F4 · el cuerpo lo dice la casa; vacío, el sumiller usa el que suele tener ese tipo de vino, y lo dice */
  const BODIES=['ligero','medio','intenso'];
  /* hasta 300 vinos (29/12); en la estantería caben 24 a la vez: con más, va por tramos */
  const MAX_WINES=300,SHELF=24,MAX_LEDGES=3,CANVAS_W=1600;

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  /* tipos de bebida: el color del vidrio, el del líquido en la copa y la forma de la botella */
  const TYPES=Object.freeze([
    {id:'tinto',label:'Tintos',glass:'#2a0c12',liquid:'#6b1224',shape:'bordeaux'},
    {id:'blanco',label:'Blancos',glass:'#9fb07a',liquid:'#e8d68c',shape:'flute'},
    {id:'rosado',label:'Rosados',glass:'#e6c2b8',liquid:'#ec9a96',shape:'flute'},
    {id:'espumoso',label:'Espumosos',glass:'#1f2e1c',liquid:'#efe1a4',shape:'cava'},
    {id:'generoso',label:'Generosos',glass:'#3b210c',liquid:'#b06a24',shape:'squat'},
    {id:'dulce',label:'Dulces',glass:'#c8963a',liquid:'#d99a2b',shape:'half'},
    {id:'cerveza',label:'Cervezas',glass:'#4a2a0c',liquid:'#d99a2e',shape:'beer'}
  ]);

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'La bodega',
    title:'Nuestros vinos',
    lead:'',
    labels:{
      hint:'Saca una botella de la estantería',all:'Todos',back:'Volver a la estantería',
      prev:'Anterior',next:'Siguiente',glass:'Copa',bottle:'Botella',vintage:'Añada',grape:'Uva',
      pairs:'Marida con',sound:'Sonido',count:'{n} referencias',ask:'Consultar',pull:'Sacar {name}',
      add:'Añadir',addAria:'Añadir {serving} de {name} al pedido'
    },
    types:[],
    wines:[],
    /* la escena: un lienzo de 1600 de ancho; la pared y las baldas, en fracciones de él */
    scene:{
      photo:null,
      aspect:0.5625,
      wall:{x:0.1,y:0.06,w:0.8,h:0.54},
      ledges:[{x0:0.2,x1:0.8,y:0.86}],
      wallColor:'#1c1613',ledgeColor:'#7a5534',accent:'#c9a55c',light:true
    },
    bottle:{height:200},
    sound:{enabled:false}
  });

  function types(raw){
    const list=TYPES.map(t=>({...t}));
    (Array.isArray(raw)?raw:[]).forEach(t=>{
      const id=str(t?.id);if(!id)return;
      const base=list.find(x=>x.id===id);
      const next={id,label:str(t.label)||base?.label||id,glass:hex(t.glass,base?.glass||'#2a0c12'),
        liquid:hex(t.liquid,base?.liquid||'#6b1224'),shape:SHAPES.includes(t.shape)?t.shape:base?.shape||'bordeaux'};
      if(base)Object.assign(base,next);else list.push(next);
    });
    return list;
  }
  /* luminancia relativa: decide si el texto de una etiqueta va claro u oscuro */
  function luminance(h){
    const c=hex(h,'#000000').slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));
    return .2126*c[0]+.7152*c[1]+.0722*c[2];
  }
  const inkFor=bg=>luminance(bg)>.36?'#17130f':'#f6f1e6';
  /* la etiqueta es papel liso: de las dos tintas, la que más se lee sobre su color */
  const inkEtiqueta=bg=>{const l=luminance(bg)+.05,c=t=>{const x=luminance(t)+.05;return Math.max(l,x)/Math.min(l,x)};return c('#17130f')>=c('#f6f1e6')?'#17130f':'#f6f1e6'};

  function wine(raw,i,T,byId){
    const type=T.find(t=>t.id===str(raw?.type))||T[0];
    const L=raw?.label||{};
    const color=hex(L.color,'#efe7d6');
    const vintage=str(raw?.vintage);
    return {
      id:str(raw?.id)||`vino-${i+1}`,
      name:str(raw?.name),
      type:type.id,
      do:str(raw?.do),
      /* Tu bodega desde el móvil (28/12): bodega y formato van aparte; 75 cl es lo normal y no se dice */
      winery:str(raw?.winery),
      format:num(raw?.format,0,0,1500),
      vintage:/^(19|20)\d\d$/.test(vintage)||/^[a-záéíóúñ .\-]{1,24}$/i.test(vintage)?vintage:'',
      grape:str(raw?.grape),
      body:BODIES.includes(raw?.body)?raw.body:'',
      notes:str(raw?.notes),
      glass:str(raw?.glass),
      bottle:str(raw?.bottle),
      dishes:(Array.isArray(raw?.dishes)?raw.dishes:[]).map(x=>str(x)).filter((id,k,a)=>byId.has(id)&&a.indexOf(id)===k).slice(0,4),
      /* Ficha 26: el motivo de sala para recomendarlo con cada plato (uno por plato que marida) */
      reasons:Object.fromEntries(Object.entries(raw?.reasons&&typeof raw.reasons==='object'?raw.reasons:{})
        .map(([id,t])=>[str(id),str(t).slice(0,140)]).filter(([id,t])=>t&&byId.has(id)&&(raw?.dishes||[]).includes(id))),
      label:{color,ink:hex(L.ink,inkEtiqueta(color))},
      shape:SHAPES.includes(raw?.shape)?raw.shape:type.shape,
      image:media(raw?.image)
    };
  }
  function frac(v,d){return num(v,d,0,1)}
  /* Una foto de pared de la biblioteca trae sus baldas medidas. En pared-bodega las
     botellas van en la balda de abajo (entre baldas no cabe una de más de 130) y la pared
     libre, sobre la de arriba, es para la que se saca: etiqueta, copa y ficha. Un proyecto guardado con
     la pared dibujada de antes (una balda) que recibe esa foto usa las baldas de la foto:
     si no, las botellas quedan flotando delante de la pared. Si el restaurante ya movió
     sus baldas, mandan las suyas. */
  const PHOTO_GEOMETRY=Object.freeze({'assets/biblioteca/bodega/pared-bodega.webp':Object.freeze({
    wall:{x:0.12,y:0.03,w:0.76,h:0.54},ledges:[{x0:0.11,x1:0.89,y:0.742}],bottle:130})});
  /* las geometrías que había antes: la pared dibujada de LÚMINA, la del modelo y la primera
     de DEMO-BODEGA (dos baldas llenas: la ficha de la botella sacada pisaba su etiqueta) */
  const LEGACY_GEOMETRY=[{wall:{x:0.1,y:0.1,w:0.8,h:0.52},ledges:[{x0:0.24,x1:0.76,y:0.86}]},
    {wall:{x:0.1,y:0.06,w:0.8,h:0.54},ledges:[{x0:0.2,x1:0.8,y:0.86}]},
    {wall:{x:0.16,y:0.06,w:0.68,h:0.36},ledges:[{x0:0.11,x1:0.89,y:0.585},{x0:0.11,x1:0.89,y:0.742}]}];
  const same=(a,b)=>!!a&&typeof a==='object'&&Object.keys(b).every(k=>Math.abs(+a[k]-b[k])<1e-6);
  function legacyGeometry(r){
    const ls=Array.isArray(r.ledges)?r.ledges:[];
    return LEGACY_GEOMETRY.some(g=>(!r.wall||same(r.wall,g.wall))&&(!ls.length||ls.length===g.ledges.length&&g.ledges.every((l,k)=>same(ls[k],l))));
  }
  function scene(raw){
    let r=raw&&typeof raw==='object'?raw:{};const D=DEFAULTS.scene;
    const shot=media(r.photo),fit=shot&&shot.src&&PHOTO_GEOMETRY[shot.src];
    const fitted=!!fit&&legacyGeometry(r);
    if(fitted)r={...r,wall:fit.wall,ledges:fit.ledges};
    const W=r.wall||{};
    const wall={x:frac(W.x,D.wall.x),y:frac(W.y,D.wall.y),w:frac(W.w,D.wall.w),h:frac(W.h,D.wall.h)};
    wall.w=Math.min(wall.w,1-wall.x);wall.h=Math.min(wall.h,1-wall.y);
    let ledges=(Array.isArray(r.ledges)?r.ledges:[]).map(l=>{
      const a=frac(l?.x0,NaN),b=frac(l?.x1,NaN),y=frac(l?.y,NaN);
      return Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(y)&&Math.abs(b-a)>=.05?{x0:Math.min(a,b),x1:Math.max(a,b),y}:null;
    }).filter(Boolean).slice(0,MAX_LEDGES);
    if(!ledges.length)ledges=D.ledges.map(l=>({...l}));
    return {
      photo:media(r.photo),
      aspect:num(r.aspect,D.aspect,.3,1.6),
      wall,ledges:ledges.sort((a,b)=>a.y-b.y),
      wallColor:hex(r.wallColor,D.wallColor),ledgeColor:hex(r.ledgeColor,D.ledgeColor),accent:hex(r.accent,D.accent),
      light:r.light!==false,
      fitted
    };
  }

  /* Botella sin foto propia: la fotografía DEMO de su tipo, de la biblioteca. Así la
     bodega nunca sale con botellas dibujadas por descuido, tampoco en un proyecto ya
     guardado. El restaurante puede pedir las dibujadas con bottle.photos='drawn'. */
  const LIBRARY_BOTTLES=Object.freeze({tinto:'botella-tinto',blanco:'botella-blanco',rosado:'botella-rosado',
    espumoso:'botella-cava',generoso:'botella-jerez',dulce:'botella-jerez',cerveza:'botella-cerveza'});
  const libraryBottle=type=>LIBRARY_BOTTLES[type]?{src:`assets/biblioteca/bodega/${LIBRARY_BOTTLES[type]}.webp`,library:true}:null;

  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,L=r.labels||{};
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const T=types(r.types);
    const seen=new Set();
    const photos=r.bottle?.photos==='drawn'?'drawn':'library';
    const sc=scene(r.scene),fit=sc.fitted&&PHOTO_GEOMETRY[sc.photo.src];
    const h=r.bottle?.height;
    const height=fit&&(h==null||+h===210||+h===200)?fit.bottle:Math.round(num(h,D.bottle.height,120,280));
    const wines=(Array.isArray(r.wines)?r.wines:[]).map((w,i)=>wine(w,i,T,byId)).filter(w=>w.name).map(w=>
      w.image||photos==='drawn'?w:{...w,image:libraryBottle(w.type)}).map(w=>{
      let k=w.id,j=2;while(seen.has(k))k=`${w.id}-${j++}`;seen.add(k);return {...w,id:k};
    }).slice(0,MAX_WINES);
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(L[k])||D.labels[k]])),
      types:T.filter(t=>wines.some(w=>w.type===t.id)),
      wines,
      scene:sc,
      bottle:{height,photos},
      sound:{enabled:r.sound?.enabled===true},
      /* Ficha 26: maridaje sugerido en la ficha del plato. Apagado hasta que el local lo publique. */
      pairing:{enabled:r.pairing?.enabled===true,title:str(r.pairing?.title)||'Maridaje sugerido'}
    };
  }
  /* una estantería necesita al menos dos botellas */
  const ready=s=>!!(s&&s.enabled&&s.wines.length>=2);

  /* ---------- geometría del lienzo ---------- */
  /* el lienzo cubre la caja de la sección (como `object-fit: cover`) y se centra */
  function cover(vw,vh,W,H){
    const s=Math.max(vw/W,vh/H);
    return {s,ox:(vw-W*s)/2,oy:(vh-H*s)/2};
  }
  /* la parte del lienzo que se ve, en píxeles del lienzo */
  function visible(vw,vh,W,H){
    const {s,ox,oy}=cover(vw,vh,W,H);
    return {x0:Math.max(0,-ox/s),x1:Math.min(W,(vw-ox)/s),y0:Math.max(0,-oy/s),y1:Math.min(H,(vh-oy)/s)};
  }
  /* la pared que de verdad se ve (con un margen), en píxeles del lienzo */
  function wallBox(wall,vis,W,H,inset=8){
    const x0=Math.max(wall.x*W,vis.x0+inset),x1=Math.min((wall.x+wall.w)*W,vis.x1-inset);
    const y0=Math.max(wall.y*H,vis.y0+inset),y1=Math.min((wall.y+wall.h)*H,vis.y1-inset);
    return {x:x0,y:y0,w:Math.max(0,x1-x0),h:Math.max(0,y1-y0)};
  }
  /* sitios de las botellas en las baldas visibles: se reparten en orden, de la de arriba
     a la de abajo; el ancho se ajusta a lo que se ve (nunca más que `max`, nunca menos
     que `min`). Devuelve {x (centro), y (pie), w, ledge} por botella que cabe. */
  function shelf(n,ledges,vis,W,H,{max=74,min=26,gap=10}={}){
    const segs=ledges.map((l,i)=>{const a=Math.max(l.x0*W,vis.x0+6),b=Math.min(l.x1*W,vis.x1-6);return {i,a,b,len:Math.max(0,b-a),y:l.y*H}}).filter(s=>s.len>min);
    if(!n||!segs.length)return [];
    const total=segs.reduce((t,s)=>t+s.len,0);
    let w=clamp((total-gap*(n-1))/n,min,max);
    const out=[];let k=0;
    segs.forEach((sg,si)=>{
      const left=n-k;if(left<=0)return;
      const fit=Math.max(0,Math.floor((sg.len+gap)/(w+gap)+1e-6));
      const share=si===segs.length-1?left:Math.min(left,fit,Math.ceil(left*sg.len/segs.slice(si).reduce((t,s)=>t+s.len,0)));
      const take=Math.min(share,fit);if(!take)return;
      const span=take*w+(take-1)*gap,start=sg.a+(sg.len-span)/2;
      for(let j=0;j<take;j++)out.push({x:start+j*(w+gap)+w/2,y:sg.y,w,ledge:sg.i});
      k+=take;
    });
    return out;
  }
  /* pasos con «anterior / siguiente» dentro de una lista, dando la vuelta */
  function step(ids,current,d){
    if(!ids.length)return '';
    const i=ids.indexOf(current);
    return ids[(i<0?0:(i+d+ids.length))%ids.length];
  }
  const matches=(w,type)=>!type||w.type===type;
  const fill=(tpl,vars)=>String(tpl||'').replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m);

  const api={DEFAULTS,TYPES,LIBRARY_BOTTLES,libraryBottle,SHAPES,BODIES,MAX_WINES,SHELF,MAX_LEDGES,CANVAS_W,media,types,luminance,inkFor,normalize,ready,cover,visible,wallBox,shelf,step,matches,fill};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.RestaurantCellarModel=Object.freeze(api);
})();
