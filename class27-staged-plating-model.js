/* CLASS 27 — EMPLATADO POR ETAPAS · MODELO Y COREOGRAFÍA

   QUÉ ES
     Una Section Experience, como Anatomy (Class 26): no navega la carta, cuenta UN plato.
     Tres estados —suspendido, descompuesto, servido— y las MISMAS piezas viajan de uno al
     siguiente. No hay foto final que sustituya a la composición: el plato servido es la
     suma de las piezas que acaban de llegar.

   DÓNDE VIVEN LOS DATOS
     modules.stagedPlating = {enabled, dishId, showLabels, trackPiece}
         La sección. Sólo sabe a qué plato mira y cómo se presenta.
     dishes[i].plating = {stages, palette, plate, pieces[]}
         El plato es dueño de su composición, igual que `dish.anatomy`. Textos de etapa,
         etiquetas, medios y poses pertenecen al restaurante y viajan con su carta. Al
         importar otro restaurante, `dishes[]` se reemplaza entero: no hay forma de que un
         texto de LÚMINA quede colgado en MAREA.

   UNA SOLA VERDAD
     progress ∈ [0,1] → stateAt(progress) → estado completo.
     `stateAt` es pura: mismas entradas, mismo estado. Es lo que garantiza que desandar el
     scroll devuelve exactamente la composición que había a la ida, y es lo que el gate
     compara.

   POSES
     Cada pieza tiene una pose por estado en una caja de composición CUADRADA
     (x, y en fracción del lado; `width` en fracción del lado). La caja se coloca distinta
     en escritorio y en móvil, pero la composición es la misma: lo que cambia es el
     espacio que el texto deja libre, no la coreografía.
*/
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RestaurantStagedPlatingModel=factory();
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const STAGES=Object.freeze(['suspended','decomposed','served']);
  const DEFAULTS=Object.freeze({enabled:false,dishId:'',showLabels:true,trackPiece:true});

  /* La coreografía en progreso de scroll. Son las proporciones del relato, no datos del
     restaurante: cualquier plato las recorre igual. */
  const T=Object.freeze({
    sweep:[0.10,0.30],      // la frontera de capítulo barre por detrás del plato
    open:[0.22,0.48],       // suspendido → descompuesto (escalonado por pieza)
    labelsIn:[0.36,0.46],
    labelsOut:[0.58,0.63],
    converge:[0.60,0.86],   // descompuesto → servido (escalonado por pieza)
    plate:[0.62,0.80],      // el plato entra por debajo
    copyOut:[0.60,0.68],    // el texto del despiece se va antes de que llegue el siguiente
    served:[0.70,0.80],     // titular de la reserva
    cta:[0.84,0.92],
    stagger:0.38
  });
  /* Centros de cada etapa: los usa movimiento reducido y la navegación por etapas. */
  const STAGE_AT=Object.freeze({suspended:0.04,decomposed:0.54,served:0.96});

  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ramp=(p,[a,b])=>clamp((p-a)/(b-a));
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const num=(v,d)=>{const n=+v;return Number.isFinite(n)?n:d};
  const str=v=>typeof v==='string'?v:'';
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));

  function pose(p,fallback){
    const v=p&&typeof p==='object'?p:{},f=fallback||{x:.5,y:.5,r:0,s:1,z:1};
    return {x:num(v.x,f.x),y:num(v.y,f.y),r:num(v.r,f.r),s:num(v.s,f.s),z:Math.round(num(v.z,f.z))};
  }
  function media(m){
    if(!m||typeof m!=='object')return null;
    const ref=str(m.ref),src=str(m.src);
    if(!ref&&!src)return null;
    /* `ref` = Media Library (lo que sube el restaurante). `src` = fichero versionado que
       trae el preset. Nunca blob:. */
    if(src.startsWith('blob:'))return null;
    return {ref,src,alt:str(m.alt)};
  }
  function piece(v,i){
    const p=v&&typeof v==='object'?v:{};
    const s=pose(p.poses?.suspended),d=pose(p.poses?.decomposed,s),sv=pose(p.poses?.served,d);
    return {id:str(p.id)||`piece-${i+1}`,label:str(p.label),note:str(p.note),
      ingredient:str(p.ingredient),media:media(p.media),width:clamp(num(p.width,.18),.02,1.2),
      track:p.track===true,poses:{suspended:s,decomposed:d,served:sv}};
  }
  function stage(v,fallback){
    const s=v&&typeof v==='object'?v:{};
    return {eyebrow:str(s.eyebrow),title:str(s.title),body:str(s.body),cta:str(s.cta)||(fallback||'')};
  }
  function normalizePlating(v){
    if(!v||typeof v!=='object')return null;
    const pieces=Array.isArray(v.pieces)?v.pieces.map(piece):[];
    const st=v.stages||{};
    const pal=v.palette||{};
    return {
      stages:{suspended:stage(st.suspended),decomposed:stage(st.decomposed),served:stage(st.served,'Reservar mesa')},
      palette:{suspended:str(pal.suspended)||'#1c0b0a',decomposed:str(pal.decomposed)||'#efe7d8',served:str(pal.served)||'#f4ede1'},
      plate:{media:media(v.plate?.media),width:clamp(num(v.plate?.width,.92),.2,1.4),
        y:num(v.plate?.y,.62)},
      pieces
    };
  }
  function normalize(v){
    const s=v&&typeof v==='object'?v:{};
    return {enabled:s.enabled===true,dishId:str(s.dishId),
      showLabels:s.showLabels!==false,trackPiece:s.trackPiece!==false};
  }
  /* El plato al que mira la sección: el elegido si existe y tiene composición; si no, el
     primero de la carta que la tenga. Nunca un id escrito en el motor. */
  function resolveDish(dishes,dishId){
    const list=Array.isArray(dishes)?dishes:[];
    const has=d=>d&&d.plating&&Array.isArray(d.plating.pieces)&&d.plating.pieces.length;
    return list.find(d=>d.id===dishId&&has(d))||list.find(has)||null;
  }

  /* --------------------------------------------------------------- coreografía pura */

  function travel(a,b,t,i,arc,spin){
    const e=ease(t),lift=Math.sin(Math.PI*e);
    return {x:lerp(a.x,b.x,e),y:lerp(a.y,b.y,e)-lift*arc,r:lerp(a.r,b.r,e)+lift*spin*(i%2?1:-1),
      s:lerp(a.s,b.s,e)*(1+lift*.05),z:e<.5?a.z:b.z};
  }
  function local(u,i,n){
    const d=n>1?i/(n-1)*T.stagger:0;
    return clamp((u-d)/(1-T.stagger));
  }
  // la etapa cambia a mitad de cada transición: barrido del fondo (.10–.30) y titular final (.70–.80)
  function stageOf(p){return p<0.20?'suspended':p<0.75?'decomposed':'served'}

  function stateAt(progress,plating){
    const p=clamp(num(progress,0));
    const pl=plating||normalizePlating({pieces:[]});
    const n=pl.pieces.length;
    const uOpen=ramp(p,T.open),uConv=ramp(p,T.converge);
    const labelIn=ramp(p,T.labelsIn),labelOut=1-ramp(p,T.labelsOut);
    const pieces=pl.pieces.map((pc,i)=>{
      const P=pc.poses;let q,phase,t;
      if(uConv>0){t=local(uConv,i,n);q=travel(P.decomposed,P.served,t,i,.10,18);phase=t>=1?'served':'converging'}
      else{t=local(uOpen,i,n);q=travel(P.suspended,P.decomposed,t,i,.05,26);phase=t<=0?'suspended':t>=1?'decomposed':'opening'}
      /* landed = 0 en el aire, 1 apoyada en el plato: gobierna la sombra */
      const landed=uConv>0?ease(local(uConv,i,n)):0;
      return {id:pc.id,x:q.x,y:q.y,r:q.r,s:q.s,z:q.z,phase,landed,
        label:pc.label?clamp(Math.min(labelIn*1.6-i*.08,labelOut)):0};
    });
    const plateT=ease(ramp(p,T.plate));
    return {
      progress:p,stage:stageOf(p),
      /* frontera: 1 = el capítulo claro está debajo de la ventana; 0 = la cubre */
      boundary:1-ease(ramp(p,T.sweep)),
      copyOut:ease(ramp(p,T.copyOut)),
      served:ease(ramp(p,T.served)),
      cta:ease(ramp(p,T.cta)),
      plate:{y:lerp(1.55,pl.plate.y,plateT),o:clamp(plateT*2.2)},
      pieces
    };
  }

  /* Plantilla para un plato que todavía no tiene composición. Poses neutras para N piezas
     tomadas de los ingredientes del propio plato: no se inventa contenido. */
  function template(dish){
    const names=String(dish?.ingredients||'').split(/\s*[·|,]\s*/).map(x=>x.trim()).filter(Boolean).slice(0,3);
    while(names.length<3)names.push(`Ingrediente ${names.length+1}`);
    const sus=[[.46,.40,-8],[.54,.48,6],[.48,.56,-4]],dec=[[.24,.30,-18],[.78,.36,14],[.46,.76,-6]],srv=[[.40,.60,-10],[.58,.58,8],[.50,.68,0]];
    return {
      stages:{
        suspended:{eyebrow:'01 · El bocado',title:dish?.name||'',body:dish?.short||''},
        decomposed:{eyebrow:'02 · Lo que lleva',title:'Pieza a pieza.',body:''},
        served:{eyebrow:'03 · En la mesa',title:'Tu mesa te espera.',body:'',cta:'Reservar mesa'}
      },
      palette:{},plate:{media:null,width:.92,y:.62},
      pieces:names.map((label,i)=>({id:`piece-${i+1}`,label,note:'',media:null,width:.22,
        poses:{suspended:{x:sus[i][0],y:sus[i][1],r:sus[i][2],s:1.1,z:i+1},
               decomposed:{x:dec[i][0],y:dec[i][1],r:dec[i][2],s:1,z:i+1},
               served:{x:srv[i][0],y:srv[i][1],r:srv[i][2],s:.9,z:i+1}}}))
    };
  }

  return Object.freeze({STAGES,DEFAULTS,T,STAGE_AT,normalize,normalizePlating,resolveDish,
    stateAt,stageOf,template,clone,clamp});
});
