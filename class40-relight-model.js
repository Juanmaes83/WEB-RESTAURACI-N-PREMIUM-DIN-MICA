/* CLASS 40 — LUZ RASANTE · MODELO PURO
   Reilumina la foto cenital de un plato con su mapa de normales: la luz sigue al cursor,
   al dedo, al teclado o al scroll. Este archivo no toca el DOM: normaliza la
   configuración (`modules.relight`) y calcula la luz y el sombreado. El motor y la prueba
   usan las MISMAS funciones, así que lo que se ve y lo que se comprueba no pueden divergir.

   Convenciones:
     · luz {x,y,z}: x a la derecha, y hacia ARRIBA de la pantalla, z hacia el espectador;
     · mapa de normales en OpenGL (+Y arriba), como lo deja scripts/build-relight-normals.py;
     · «rasante» = luz baja (z pequeña): resalta el relieve; «cenital» = z alta.
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantRelightModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const MAX_ITEMS=12;
  const FOLLOW=['both','pointer','scroll'];
  /* alturas de la luz: en el centro del plato, casi cenital; en el borde, rasante */
  const Z={top:.92,low:.18};
  /* el barrido del scroll va de rasante por la izquierda a rasante por la derecha */
  const SWEEP={from:-62,to:62,elev:14};

  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Luz rasante',
    title:'Mueve la luz sobre el plato',
    lead:'',
    hint:{pointer:'Pasa el cursor por el plato para mover la luz · con el teclado, flechas',touch:'Arrastra el dedo sobre el plato para mover la luz'},
    labels:{relit:'Luz rasante',flat:'Foto original',open:'Ver la ficha',demo:'Relieve de demostración',noMap:'Luz aproximada, sin relieve'},
    follow:'both',
    light:{x:-.55,y:.35,z:.42,warmth:.35},
    relief:1.15,sheen:.22,roughness:.42,ambient:.32,shadow:.5,
    stage:{ground:'',ink:''},
    start:'',
    items:[]
  });

  /* dishes: la carta [{id,name,meta,short,price,image,enabled}] */
  function normalize(raw,dishes=[]){
    const r=raw&&typeof raw==='object'?raw:{};
    const D=DEFAULTS,H=r.hint||{},LB=r.labels||{},LI=r.light||{},S=r.stage||{};
    const menu=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&d.enabled!==false);
    const byId=new Map(menu.map(d=>[d.id,d]));
    const source=Array.isArray(r.items)&&r.items.length?r.items:menu.map(d=>({dishId:d.id}));
    const seen=new Set();
    const items=source.map((it,i)=>{
      const dish=byId.get(str(it?.dishId));
      let id=str(it?.id)||(dish?dish.id:`plato-${i+1}`),j=2;
      const base=id;while(seen.has(id))id=`${base}-${j++}`;seen.add(id);
      const normal=media(it?.normal);
      return {id,dishId:dish?dish.id:'',
        name:str(it?.name)||str(dish?.name),meta:str(dish?.meta),short:str(dish?.short),price:str(dish?.price),
        image:media(it?.image)||media(dish?.image),normal,
        demo:!!normal&&it?.demo!==false,alt:str(it?.alt)};
    }).filter(it=>it.image&&it.name).slice(0,MAX_ITEMS);
    const start=items.some(it=>it.id===str(r.start))?str(r.start):(items[0]?.id||'');
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:str(r.lead),
      hint:{pointer:str(H.pointer)||D.hint.pointer,touch:str(H.touch)||D.hint.touch},
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(LB[k])||D.labels[k]])),
      follow:FOLLOW.includes(r.follow)?r.follow:D.follow,
      light:{...unit({x:num(LI.x,D.light.x),y:num(LI.y,D.light.y),z:num(LI.z,D.light.z)}),warmth:clamp(num(LI.warmth,D.light.warmth),0,1)},
      relief:clamp(num(r.relief,D.relief),0,2.5),
      sheen:clamp(num(r.sheen,D.sheen),0,1),
      roughness:clamp(num(r.roughness,D.roughness),.05,1),
      ambient:clamp(num(r.ambient,D.ambient),0,.9),
      shadow:clamp(num(r.shadow,D.shadow),0,1),
      stage:{ground:hex(S.ground,''),ink:hex(S.ink,'')},
      start,items
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.items.length);

  /* vector unitario con z ≥ 0,05 (la luz nunca pasa por debajo del plato) */
  function unit(v){
    let x=num(v?.x,0),y=num(v?.y,0),z=Math.max(.05,num(v?.z,1));
    const n=Math.hypot(x,y,z)||1;return {x:x/n,y:y/n,z:z/n};
  }
  /* puntero → luz. u,v en [-1,1] desde el centro del plato (v hacia ABAJO, como la
     pantalla). En el centro la luz es casi cenital; en el borde, rasante. */
  function fromPointer(u,v){
    let x=clamp(num(u,0),-1.5,1.5),y=-clamp(num(v,0),-1.5,1.5);
    const r=Math.min(1,Math.hypot(x,y));
    const z=Z.top+(Z.low-Z.top)*r;
    if(r>0){const k=Math.sqrt(Math.max(0,1-z*z))/Math.hypot(x,y);return unit({x:x*k,y:y*k,z})}
    return unit({x:0,y:0,z:1});
  }
  /* scroll: p en [0,1] del recorrido de la sección por la pantalla */
  function fromScroll(p){
    const t=clamp(num(p,0),0,1),az=(SWEEP.from+(SWEEP.to-SWEEP.from)*t)*Math.PI/180,el=SWEEP.elev*Math.PI/180;
    /* recorre un arco: rasante por la izquierda → alta en el centro → rasante por la derecha */
    const lift=Math.sin(t*Math.PI)*.55;
    return unit({x:Math.sin(az),y:.18+lift*.3,z:Math.sin(el)+lift});
  }
  /* teclado: las flechas mueven el MISMO punto que el cursor (u,v); Inicio lo devuelve al
     punto de partida. Devuelve el punto nuevo o null si la tecla no es suya. */
  const KEY_STEP=.2;
  function step(p,key){
    let u=num(p?.u,0),v=num(p?.v,0);
    switch(key){
      case 'ArrowLeft':u-=KEY_STEP;break; case 'ArrowRight':u+=KEY_STEP;break;
      case 'ArrowUp':v-=KEY_STEP;break; case 'ArrowDown':v+=KEY_STEP;break;
      default:return null;
    }
    const r=Math.hypot(u,v);if(r>1){u/=r;v/=r}
    return {u:Math.round(u*1000)/1000,v:Math.round(v*1000)/1000};
  }
  /* luz → punto (u,v) del cursor que la produce (inverso de fromPointer) */
  function toPointer(L){
    const l=unit(L),z=clamp(l.z,Z.low,Z.top),r=(z-Z.top)/(Z.low-Z.top),h=Math.hypot(l.x,l.y);
    return h<1e-6?{u:0,v:0}:{u:l.x/h*r,v:-l.y/h*r};
  }
  /* «Luz desde la izquierda, rasante» — para lectores de pantalla y la etiqueta */
  function describe(L){
    const l=unit(L),side=[];
    if(l.y>.3)side.push('arriba');else if(l.y<-.3)side.push('abajo');
    if(l.x>.3)side.push('la derecha');else if(l.x<-.3)side.push('la izquierda');
    const height=l.z<.35?'rasante':l.z<.75?'media':'cenital';
    return side.length?`Luz desde ${side.join(' y ')}, ${height}`:`Luz ${height}, desde encima`;
  }
  /* sombreado: el MISMO cálculo que el shader (prueba y fallback CSS lo usan).
     n: normal del mapa en OpenGL ya en [-1,1]; devuelve el factor por el que se multiplica
     la foto y el brillo especular. Se normaliza contra una superficie plana con la misma
     luz, así la exposición general de la foto no cambia: sólo el relieve gana o pierde luz. */
  function shade(n,L,s){
    const relief=num(s?.relief,DEFAULTS.relief),amb=num(s?.ambient,DEFAULTS.ambient);
    let nx=n.x*relief,ny=n.y*relief,nz=Math.max(n.z,.05);const k=Math.hypot(nx,ny,nz);nx/=k;ny/=k;nz/=k;
    const l=unit(L),d=Math.max(0,nx*l.x+ny*l.y+nz*l.z),flat=Math.max(.05,l.z);
    const factor=Math.min(1.9,(amb+(1-amb)*d)/(amb+(1-amb)*flat));
    let hx=l.x,hy=l.y,hz=l.z+1;const hk=Math.hypot(hx,hy,hz);hx/=hk;hy/=hk;hz/=hk;
    const rough=num(s?.roughness,DEFAULTS.roughness),pow=8+(1-rough)*120;
    const spec=num(s?.sheen,DEFAULTS.sheen)*Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),pow);
    return {factor,spec,d};
  }
  /* color de la luz: blanco → cálido */
  const tint=w=>{const t=clamp(num(w,0),0,1);return [1,1-.14*t,1-.3*t]};
  /* sombra de contacto del plato: opuesta a la luz, más larga cuanto más rasante */
  function shadowOf(L,s){
    const l=unit(L),len=(1-l.z)*.07;
    return {dx:-l.x*len,dy:l.y*len,blur:.03+(1-l.z)*.04,opacity:clamp(num(s?.shadow,DEFAULTS.shadow),0,1)*(.3+.4*(1-l.z))};
  }
  /* aproximación exponencial hacia el objetivo (dt en s) */
  function approach(cur,target,dt,rate=10){
    const a=1-Math.exp(-rate*Math.max(0,dt));
    return unit({x:cur.x+(target.x-cur.x)*a,y:cur.y+(target.y-cur.y)*a,z:cur.z+(target.z-cur.z)*a});
  }
  const angle=(a,b)=>{const p=unit(a),q=unit(b);return Math.acos(clamp(p.x*q.x+p.y*q.y+p.z*q.z,-1,1))*180/Math.PI};
  const keepActive=(s,id)=>s.items.some(it=>it.id===id)?id:s.start;

  return Object.freeze({DEFAULTS,MAX_ITEMS,FOLLOW,Z,SWEEP,KEY_STEP,clamp,media,normalize,ready,unit,fromPointer,toPointer,fromScroll,step,
    describe,shade,tint,shadowOf,approach,angle,keepActive});
});
