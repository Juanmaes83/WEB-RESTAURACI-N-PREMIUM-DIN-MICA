/* CLASS 33 — RAYOS X · MODELO (puro, sin DOM)

   Referencia: prompt OBLT. Una lente circular sigue al cursor y deja ver, alineada bajo
   la foto de fuera, otra foto de dentro. En restauración:
     · el corte del plato (hamburguesa, croissant, tarta…), o la cocina detrás de la sala:
       el restaurante sube la foto de DENTRO con el mismo encuadre que la de fuera;
     · mientras no la tiene, la lente enseña la MISMA foto revelada con otra mirada
       («radiografía» o «calor»). Alineada siempre, porque es la misma imagen.

   Por defecto toma los platos de la carta (`fromMenu`); con `items` el restaurante elige.
   Datos: Project State `modules.xray`.
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const str=(v,d='')=>typeof v==='string'?v.trim():d;
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const LOOKS=['radiografia','calor'];

  /* una foto: «ruta» o {src} o {ref} de la Media Library */
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Mira dentro',
    title:'Lo que no se ve también se cocina',
    lead:'',
    hint:{pointer:'Pasa el ratón por la foto',touch:'Toca la foto para mirar dentro'},
    labels:{inside:'Ver dentro',outside:'Ver fuera',dish:'Ver la ficha'},
    look:'radiografia',
    fromMenu:3,
    lens:{size:.34,edge:.22,ring:'#f3ece2',follow:.2},
    items:[]
  });

  /* dishes: la carta ya traducida [{id,name,meta,image,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,look=LOOKS.includes(r.look)?r.look:D.look;
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const explicit=(Array.isArray(r.items)?r.items:[]).map((it,i)=>{
      const dish=byId.get(str(it?.dishId));
      const outer=media(it?.outer)||media(dish?.image);
      const inner=media(it?.inner);
      return {id:str(it?.id)||`escena-${i+1}`,dishId:dish?dish.id:'',
        label:str(it?.label)||str(dish?.name),caption:str(it?.caption)||(dish?str(dish.meta):''),
        outer,inner,look:inner?'foto':(LOOKS.includes(it?.look)?it.look:look)};
    });
    const fromMenu=Math.round(num(r.fromMenu,D.fromMenu,0,12));
    const items=(explicit.length?explicit:menu.slice(0,fromMenu).map(d=>({id:d.id,dishId:d.id,label:str(d.name),
      caption:str(d.meta),outer:media(d.image),inner:null,look}))).filter(it=>it.outer);
    const L=r.lens||{};
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      hint:{pointer:str(r.hint?.pointer)||D.hint.pointer,touch:str(r.hint?.touch)||D.hint.touch},
      labels:{inside:str(r.labels?.inside)||D.labels.inside,outside:str(r.labels?.outside)||D.labels.outside,dish:str(r.labels?.dish)||D.labels.dish},
      look,fromMenu,explicit:explicit.length>0,items,
      lens:{size:num(L.size,D.lens.size,.15,.7),edge:num(L.edge,D.lens.edge,0,.6),ring:hex(L.ring,D.lens.ring),follow:num(L.follow,D.lens.follow,.05,1)}
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.items.length>=1);

  /* radio de la lente en px: `size` es el diámetro como fracción del lado corto */
  const radius=(w,h,size)=>Math.max(8,size*Math.min(w,h)/2);
  /* la lente persigue al dedo/cursor con un muelle simple; `k` = fracción por fotograma a 60 fps */
  function follow(cur,target,k,dt=16.7){
    const a=1-Math.pow(1-clamp(k,0,1),dt/16.7);
    const next={x:cur.x+(target.x-cur.x)*a,y:cur.y+(target.y-cur.y)*a,r:cur.r+(target.r-cur.r)*a};
    const settled=Math.abs(target.x-next.x)<.25&&Math.abs(target.y-next.y)<.25&&Math.abs(target.r-next.r)<.25;
    return settled?{...target,settled:true}:{...next,settled:false};
  }
  /* el titular, palabra a palabra */
  const words=t=>str(t).split(/\s+/).filter(Boolean);

  const api=Object.freeze({DEFAULTS,LOOKS,clamp,media,normalize,ready,radius,follow,words});
  if(typeof window!=='undefined')window.RestaurantXrayModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
