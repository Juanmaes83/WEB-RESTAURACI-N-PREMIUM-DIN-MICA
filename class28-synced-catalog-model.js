/* CLASS 28 — CARTA SINCRONIZADA · MODELO

   Referencia: `Grabación 2026-12-09 211941.mp4` (catálogo de prendas). Una columna de
   producto avanza en vertical mientras una segunda vista —el modelo— cambia en
   horizontal. Las dos se mueven a la vez, pero NO igual: la lista se desliza de forma
   continua y la vista espera y después cruza deprisa, con desenfoque de movimiento.
   Una sola selección activa manda sobre nombre, contador y textos.

   Lo que no existía: todos los motores de carta del repo (Depth Carousel, Dish Stage,
   Kinetic Selector, Cinematic Rail, Half Orbit) mueven UNA pista con UNA trayectoria.
   Aquí hay dos pistas, en dos ejes, con dos curvas distintas, y un único índice activo
   derivado de ellas.

   Este módulo es PURO: progreso → posiciones. Sin DOM. El mismo progreso da siempre el
   mismo estado, así que desandar el scroll devuelve cada pista exactamente a su sitio.

   Datos (todo del restaurante, nada fijado aquí):
     modules.syncedCatalog = {enabled, dishIds[], eyebrow, title, palette{bg,ink,accent},
                              motion{lag, blur}}
     dishes[i].catalog     = {caption, packshot:{src|ref,alt}, view:{src|ref,kind,alt}}
   Con `catalog` ausente se usan campos que el plato ya tiene: depthCarousel.asset o
   image para el recorte; image (la foto del plato, la que el restaurante edita en
   Platos) para la vista, y anchorScene.image sólo si el plato no tiene foto. Las escenas
   de mano y bol no siempre son ese plato: la 3 es un pulpo y la 4 un poke.
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantSyncedCatalogModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const num=(v,d)=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(+v)?+v:d;
  const str=v=>typeof v==='string'?v.trim():'';
  const smooth=t=>t*t*(3-2*t);
  const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

  const DEFAULTS=Object.freeze({
    enabled:false,dishIds:[],eyebrow:'La carta',title:'Elige un plato. Mira cómo llega a la mesa.',
    palette:Object.freeze({bg:'#ece7de',ink:'#17140f',accent:'#b4532a'}),
    motion:Object.freeze({lag:0.38,blur:true})
  });
  /* DWELL: fracción de cada tramo en la que la lista se queda quieta sobre un plato.
     Sin ella la selección nunca «descansa» y no hay momento para leer el nombre. */
  const DWELL=0.30;

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const pal=r.palette||{},mo=r.motion||{};
    const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(str(v))?str(v):d;
    return {
      enabled:r.enabled===true,
      dishIds:Array.isArray(r.dishIds)?r.dishIds.filter(x=>typeof x==='string'&&x):[],
      eyebrow:typeof r.eyebrow==='string'?r.eyebrow:DEFAULTS.eyebrow,
      title:typeof r.title==='string'?r.title:DEFAULTS.title,
      palette:{bg:hex(pal.bg,DEFAULTS.palette.bg),ink:hex(pal.ink,DEFAULTS.palette.ink),accent:hex(pal.accent,DEFAULTS.palette.accent)},
      motion:{lag:clamp(num(mo.lag,DEFAULTS.motion.lag),0,0.8),blur:mo.blur!==false}
    };
  }

  function media(m,fallbackSrc){
    const o=m&&typeof m==='object'?m:{};
    const ref=str(o.ref);let src=str(o.src)||str(fallbackSrc);
    if(/^blob:/.test(src))src='';                     // un blob: no sobrevive a la recarga
    if(!ref&&!src)return null;
    const kind=o.kind==='video'||o.kind==='image'?o.kind:(/\.(webm|mp4|mov)(\?|$)/i.test(src)?'video':'image');
    return {ref,src,kind,alt:str(o.alt)};
  }

  /* Los platos que entran, en el orden que eligió el restaurante. Sin elección: todos
     los activos que tengan recorte y vista. */
  function items(dishes,settings){
    const s=settings||DEFAULTS;
    const list=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const pick=s.dishIds&&s.dishIds.length?s.dishIds.map(id=>list.find(d=>d.id===id)).filter(Boolean):list;
    return pick.map(d=>{
      const c=d.catalog||{};
      const packshot=media(c.packshot,d.depthCarousel&&d.depthCarousel.asset||d.image);
      const view=media(c.view,d.image||d.anchorScene&&d.anchorScene.image);
      if(!packshot||!view)return null;
      return {id:d.id,name:str(d.name),meta:str(d.meta),price:str(d.price),
        caption:typeof c.caption==='string'?c.caption:str(d.short),packshot,view};
    }).filter(Boolean);
  }

  /* LISTA: continua, con reposo sobre cada plato. */
  function listPos(p,n){
    if(n<2)return 0;
    const u=clamp(p)*(n-1),k=Math.min(n-2,Math.floor(u)),f=u-k,h=DWELL/2;
    return k+smooth(clamp((f-h)/(1-DWELL)));
  }
  /* VISTA: la misma selección con otra curva. Espera `lag` del tramo de la lista y lo
     recupera de golpe. Devuelve su velocidad relativa (0..1): el desenfoque es
     consecuencia de SU trayectoria, no un efecto aparte. */
  function viewOf(L,n,lag){
    if(n<2)return {pos:0,speed:0};
    const k=Math.min(n-2,Math.floor(L)),f=L-k;
    const g=t=>inOut(clamp((t-lag)/(1-lag)));
    const d=1e-3,speed=(g(Math.min(1,f+d))-g(Math.max(0,f-d)))/(2*d);
    return {pos:k+g(f),speed:clamp(speed*(1-lag)/1.5)};     // 1.5/(1-lag) = pico de la curva
  }

  function stateAt(p,n,motion){
    const m=motion||DEFAULTS.motion;
    const L=listPos(p,n),V=viewOf(L,n,m.lag);
    return {progress:clamp(p),list:L,view:V.pos,speed:V.speed,
      active:Math.min(Math.max(0,n-1),Math.max(0,Math.round(V.pos))),blur:m.blur?V.speed:0};
  }
  /* Progreso en el que el plato i está en reposo. */
  const restAt=(i,n)=>n<2?0:clamp(i/(n-1));

  return Object.freeze({DEFAULTS,DWELL,normalize,items,listPos,viewOf,stateAt,restAt,clamp});
});
