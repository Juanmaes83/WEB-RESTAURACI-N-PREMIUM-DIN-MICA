/* CLASS 38 — MURO DE LA CARTA · MODELO (puro, sin DOM)

   Referencia: el prompt street-drop (OFFFORM), su «archive wall». Un muro de figuras en
   filas y columnas; cualquier fila o columna se arrastra y da la vuelta sin fin; al pasar
   por una figura, su foto cambia al instante por la otra vista y sale una etiqueta con
   nombre y precio; al pulsarla, se abre el producto.

   En restauración: la carta entera como un muro de platos. La segunda vista de cada plato
   (sin el plato, a tres cuartos, de cerca…) la elige el restaurante; el clic abre la ficha
   compartida (Class 21), desde la que se añade al Pedido (Class 32) si está activo.

   El muro guarda el ORDEN (una rejilla de índices de plato). Mover una línea es rotar esa
   fila o columna; mientras se arrastra, la línea lleva un desplazamiento en «pasos» (una
   celda) que, al soltar, se redondea y se consolida en el orden.

   Datos: Project State `modules.menuWall`. Nada fijado aquí: platos, fotos y textos
   llegan de la configuración y de la carta.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const int=(v,d,a,b)=>Math.round(num(v,d,a,b));
  const str=(v,d='')=>typeof v==='string'?v.trim():(typeof v==='number'&&Number.isFinite(v)?String(v):d);
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const MAX_ITEMS=24,MIN_ROWS=1,MAX_ROWS=6,MIN_COLS=2,MAX_COLS=12;

  /* física de las líneas (de la referencia): muelle rígido mientras se sujeta, blando al
     soltar; el lanzamiento proyecta 0,22 s de la velocidad, como mucho 14 pasos/s */
  const HOLD={k:300,d:34.6},SETTLE={k:90,d:18},THROW={t:.22,max:14},DRAG_START=6;

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'La carta entera',
    title:'Toda la carta, a la vista',
    lead:'',
    hint:{pointer:'Arrastra una fila o una columna · pasa por un plato para verlo de otra forma',touch:'Desliza una fila · toca un plato para abrir su ficha'},
    labels:{open:'Abrir la ficha'},
    grid:{rows:3,cols:8},
    wall:{ground:'',ink:'',tag:'#fdfdfc'},
    showPrice:true,
    items:[]
  });

  /* dishes: la carta ya traducida [{id,name,price,image,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,H=r.hint||{},L=r.labels||{},G=r.grid||{},W=r.wall||{};
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    /* sin lista propia, el muro es la carta entera, con la foto de la carta */
    const source=Array.isArray(r.items)&&r.items.length?r.items:menu.map(d=>({dishId:d.id}));
    const seen=new Set();
    const items=source.map((it,i)=>{
      const dish=byId.get(str(it?.dishId));
      let id=str(it?.id)||(dish?dish.id:`plato-${i+1}`),j=2;while(seen.has(id))id=`${str(it?.id)||dish?.id||'plato'}-${j++}`;seen.add(id);
      return {id,dishId:dish?dish.id:'',label:str(it?.label)||str(dish?.name),price:str(it?.price)||str(dish?.price),
        image:media(it?.image)||media(dish?.image),hover:media(it?.hover),alt:str(it?.alt)};
    }).filter(it=>it.image&&it.label).slice(0,MAX_ITEMS);
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      hint:{pointer:str(H.pointer)||D.hint.pointer,touch:str(H.touch)||D.hint.touch},
      labels:{open:str(L.open)||D.labels.open},
      grid:{rows:int(G.rows,D.grid.rows,MIN_ROWS,MAX_ROWS),cols:int(G.cols,D.grid.cols,MIN_COLS,MAX_COLS)},
      wall:{ground:hex(W.ground,''),ink:hex(W.ink,''),tag:hex(W.tag,D.wall.tag)},
      showPrice:r.showPrice!==false,
      items
    };
  }
  /* un muro necesita al menos dos platos que enseñar */
  const ready=s=>!!(s&&s.enabled&&s.items.length>=2);

  const wrap=(v,n)=>((v%n)+n)%n;

  /* el orden inicial: los platos se repiten en el orden de la carta para llenar filas ×
     columnas sin que dos vecinos sean el mismo plato, tampoco en las costuras por donde
     una fila o una columna da la vuelta (el muro es un toro). Se prueba primero el plato
     que toca en orden de lectura y, si choca, el siguiente; si se atasca, se vuelve atrás.
     Con 3 platos o más siempre hay solución; con 2, sólo si filas y columnas son pares
     (si no, se queda el orden de lectura, con algún vecino repetido); con 1, todo es el mismo plato. */
  function arrange(n,rows,cols){
    if(n<1)return Array.from({length:rows},()=>Array(cols).fill(0));
    const shift=cols%n===0?1:0,want=(r,c)=>wrap(r*cols+c+r*shift,n);
    const g=Array.from({length:rows},()=>Array(cols).fill(-1));
    const clash=(r,c,v)=>(c>0&&g[r][c-1]===v)||(r>0&&g[r-1][c]===v)||
      (c===cols-1&&cols>1&&g[r][0]===v)||(r===rows-1&&rows>1&&g[0][c]===v);
    let budget=20000;
    const fill=k=>{
      if(k===rows*cols)return true;
      if(--budget<0)return false;
      const r=Math.floor(k/cols),c=k%cols;
      for(let t=0;t<n;t++){const v=wrap(want(r,c)+t,n);if(clash(r,c,v))continue;g[r][c]=v;if(fill(k+1))return true;g[r][c]=-1}
      return false;
    };
    if(n>=2&&fill(0))return g;
    /* sin solución (1 o 2 platos con un lado impar): el orden de lectura, tal cual */
    return Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>want(r,c)));
  }
  /* rotar una fila o columna `k` pasos (positivo: hacia la derecha / hacia abajo) */
  function rotateRow(grid,r,k){
    const row=grid[r],n=row.length,s=wrap(Math.round(k),n);if(!s)return grid.map(x=>x.slice());
    return grid.map((x,i)=>i===r?x.map((_,c)=>row[wrap(c-s,n)]):x.slice());
  }
  function rotateCol(grid,c,k){
    const n=grid.length,s=wrap(Math.round(k),n);if(!s)return grid.map(x=>x.slice());
    return grid.map((x,r)=>x.map((v,j)=>j===c?grid[wrap(r-s,n)][c]:v));
  }
  /* dónde se pinta la celda `i` de una línea de `n` celdas con la línea desplazada
     `offset` pasos: en [−0,5, n−0,5) y, si asoma por un borde, su copia al otro lado */
  function place(i,offset,n){
    const p=wrap(i+offset+.5,n)-.5;
    const clone=p<.5?p+n:p>n-1.5?p-n:null;
    return {p,clone};
  }
  /* un paso del muelle (semi-implícito, estable con dt de hasta 64 ms) */
  function spring(x,v,target,{k,d},dt){
    const h=Math.min(.064,Math.max(0,dt));
    const a=-k*(x-target)-d*v;const nv=v+a*h,nx=x+nv*h;
    const done=Math.abs(nx-target)<.002&&Math.abs(nv)<.02;
    return done?{x:target,v:0,done:true}:{x:nx,v:nv,done:false};
  }
  /* el punto de aterrizaje de un lanzamiento: siempre un paso entero */
  function landing(offset,velocity){
    const v=clamp(velocity,-THROW.max,THROW.max);
    return Math.round(offset+v*THROW.t);
  }
  /* velocidad (pasos/s) de las muestras [{t,x}] de los últimos 100 ms */
  function velocity(samples,now){
    const recent=(samples||[]).filter(s=>now-s.t<=100);
    if(recent.length<2)return 0;
    const a=recent[0],b=recent[recent.length-1],dt=(b.t-a.t)/1000;
    return dt>0?(b.x-a.x)/dt:0;
  }
  /* ¿qué línea se mueve? la dirección dominante, cuando el gesto pasa de 6 px */
  function axisOf(dx,dy){
    if(Math.hypot(dx,dy)<=DRAG_START)return '';
    return Math.abs(dx)>=Math.abs(dy)?'x':'y';
  }
  /* la etiqueta va a la derecha de la figura salvo en la última columna visible */
  const tagSide=(col,visibleCols)=>col>=Math.ceil(visibleCols)-1?'left':'right';

  const api=Object.freeze({DEFAULTS,MAX_ITEMS,MIN_ROWS,MAX_ROWS,MIN_COLS,MAX_COLS,HOLD,SETTLE,THROW,DRAG_START,
    clamp,media,normalize,ready,wrap,arrange,rotateRow,rotateCol,place,spring,landing,velocity,axisOf,tagSide});
  if(typeof window!=='undefined')window.RestaurantMenuWallModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
