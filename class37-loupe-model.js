/* CLASS 37 — LUPA · MODELO (puro, sin DOM)

   Referencia: vídeo 090142 Strayfoot, sección «Look closer». Una lupa de verdad (aro de
   latón, cristal) descansa sobre la foto del producto y amplía su material; encima de la
   lente, una etiqueta dice qué hay debajo, y la lista de materiales de al lado marca ese
   mismo elemento con su descripción y sus rasgos.

   En restauración: la foto del plato y la lista de lo que lleva (la costra, la yema, la
   avellana tostada…). El visitante pasea la lupa por el plato y la lista sigue a la lente;
   o pulsa un elemento de la lista y la lupa va a buscarlo.

   La lente amplía la FOTO REAL: nunca más aumento del que la foto tiene en píxeles
   (`zoomFor`). Para llegar más lejos, el restaurante sube la misma foto en alta (`hires`),
   que sólo se descarga cuando la sección se acerca a la pantalla.

   Las zonas se guardan en FRACCIONES de la foto (x, y del centro; r sobre su lado corto),
   así que caen en su sitio a cualquier tamaño de pantalla.

   Datos: Project State `modules.loupe`. Nada fijado aquí: platos, fotos, zonas y textos
   llegan de la configuración y de la carta.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const str=(v,d='')=>typeof v==='string'?v.trim():(typeof v==='number'&&Number.isFinite(v)?String(v):d);
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const MAX_ITEMS=6,MAX_ZONES=8,MAX_TAGS=4,MIN_ZOOM=1.5,EDGE=.45;

  /* una foto: «ruta» o {src} o {ref} de la Media Library */
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Míralo de cerca',
    title:'Lo que sólo se ve de cerca',
    lead:'',
    hint:{pointer:'Pasea la lupa por el plato',touch:'Toca el plato o arrastra la lupa'},
    labels:{list:'En el plato',dish:'Ver la ficha',empty:'Acerca la lupa a cada elemento del plato'},
    lens:{size:.34,zoom:2.4,rim:'#c9a55c',follow:.24,engraving:''},
    items:[]
  });

  /* rasgos: lista o texto separado por comas; como mucho cuatro, sin repetir */
  function tags(v){
    const list=Array.isArray(v)?v:typeof v==='string'?v.split(','):[];
    return list.map(t=>str(t)).filter((t,i,a)=>t&&a.indexOf(t)===i).slice(0,MAX_TAGS);
  }
  function zone(raw,i){
    const label=str(raw?.label);
    const x=num(raw?.x,NaN,0,1),y=num(raw?.y,NaN,0,1);
    if(!label||!Number.isFinite(x)||!Number.isFinite(y))return null;
    return {id:str(raw?.id)||`zona-${i+1}`,label,text:str(raw?.text),tags:tags(raw?.tags),x,y,r:num(raw?.r,.07,.02,.3)};
  }
  const unique=list=>{const seen=new Set();return list.map(o=>{let k=o.id,j=2;while(seen.has(k))k=`${o.id}-${j++}`;seen.add(k);return {...o,id:k}})};

  /* dishes: la carta ya traducida [{id,name,meta,image,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,L=r.labels||{},H=r.hint||{},N=r.lens||{};
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const items=unique((Array.isArray(r.items)?r.items:[]).map((it,i)=>{
      const dish=byId.get(str(it?.dishId));
      const image=media(it?.image)||media(dish?.image);
      const zones=unique((Array.isArray(it?.zones)?it.zones:[]).map(zone).filter(Boolean)).slice(0,MAX_ZONES);
      return {id:str(it?.id)||`plato-${i+1}`,dishId:dish?dish.id:'',label:str(it?.label)||str(dish?.name),
        caption:str(it?.caption)||(dish?str(dish.meta):''),image,hires:media(it?.hires),zones};
    }).filter(it=>it.image&&it.zones.length)).slice(0,MAX_ITEMS);
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      hint:{pointer:str(H.pointer)||D.hint.pointer,touch:str(H.touch)||D.hint.touch},
      labels:{list:str(L.list)||D.labels.list,dish:str(L.dish)||D.labels.dish,empty:str(L.empty)||D.labels.empty},
      lens:{size:num(N.size,D.lens.size,.18,.6),zoom:num(N.zoom,D.lens.zoom,MIN_ZOOM,4),rim:hex(N.rim,D.lens.rim),
        follow:num(N.follow,D.lens.follow,.05,1),engraving:str(N.engraving)},
      items
    };
  }
  /* un plato se publica con su foto y al menos un elemento que señalar (sin zonas, la
     lista quedaría vacía): el Studio lo sigue mostrando para completarlo */
  const ready=s=>!!(s&&s.enabled&&s.items.length>=1);

  /* ---------- geometría (px de la foto tal y como se ve) ---------- */
  /* radio de la lente: `size` es el diámetro como fracción del lado corto de la foto */
  const radius=(w,h,size)=>Math.max(36,size*Math.min(w,h)/2);
  /* el centro de la lente no se acerca al borde de la foto más de `m` px (el motor usa
     EDGE × radio): la lente asoma por fuera como mucho media lente y nunca tapa la
     columna de al lado cuando el ratón sale de la foto camino de la lista */
  const inside=(p,w,h,m=0)=>({x:clamp(p.x,Math.min(m,w/2),Math.max(w-m,w/2)),y:clamp(p.y,Math.min(m,h/2),Math.max(h-m,h/2))});
  /* la zona que hay bajo el centro de la lente: la más cercana (en proporción a su radio)
     de las que lo contienen; ninguna si el centro cae en un hueco */
  function pick(zones,px,py,w,h){
    const s=Math.min(w,h);let best=null,score=Infinity;
    (zones||[]).forEach(z=>{const d=Math.hypot(px-z.x*w,py-z.y*h)/(z.r*s);if(d<=1&&d<score){score=d;best=z}});
    return best;
  }
  /* el aumento de verdad: el pedido, pero nunca más del que dan los píxeles de la foto
     (salvo un mínimo de ×1,5, para que la lupa siempre aumente algo) */
  function zoomFor(want,natural,shown){
    const ratio=natural>0&&shown>0?natural/shown:want;
    const effective=Math.min(want,Math.max(MIN_ZOOM,ratio));
    return {want,effective,ratio,limited:effective<want-1e-9};
  }
  /* el fondo de la lente: la foto aumentada `z` veces, colocada para que el punto (x, y)
     de la foto quede en el centro de una lente de radio R */
  const glass=(x,y,w,h,R,z)=>({w:w*z,h:h*z,x:R-x*z,y:R-y*z});
  /* la lente persigue al cursor con un muelle simple; `k` = fracción por fotograma a 60 fps */
  function follow(cur,target,k,dt=16.7){
    const a=1-Math.pow(1-clamp(k,0,1),dt/16.7);
    const next={x:cur.x+(target.x-cur.x)*a,y:cur.y+(target.y-cur.y)*a};
    const settled=Math.abs(target.x-next.x)<.25&&Math.abs(target.y-next.y)<.25;
    return settled?{x:target.x,y:target.y,settled:true}:{...next,settled:false};
  }
  /* el grabado del aro: el texto repetido hasta dar la vuelta (el aro admite unos 90
     caracteres; el motor los reparte con `textLength`). En lentes pequeñas, nada. */
  function engraving(text,R){
    const t=str(text).toUpperCase();if(!t||R<60)return '';
    const per=Math.max(1,Math.floor(90/(t.length+3)));
    return Array.from({length:per},()=>t).join(' · ')+' · ';
  }

  const api=Object.freeze({DEFAULTS,MAX_ITEMS,MAX_ZONES,MAX_TAGS,MIN_ZOOM,EDGE,clamp,media,tags,normalize,ready,radius,inside,pick,zoomFor,glass,follow,engraving});
  if(typeof window!=='undefined')window.RestaurantLoupeModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
