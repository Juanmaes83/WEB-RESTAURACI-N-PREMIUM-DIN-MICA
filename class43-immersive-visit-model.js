/* CLASS 43 — VISITA INMERSIVA · MODELO PURO

   Un recorrido por el local en escenas breves (fachada → interior → terraza…). Cada escena
   es una zona con su foto ORIGINAL y, opcionalmente, un paquete de CAPAS registradas a esa
   foto (fondo extendido, intermedio, sujeto, primer plano). Si el paquete está completo
   manda sobre la foto (escena 2.5D); si no, la escena es la foto con un leve avance hacia
   su punto de interés. Una escena puede declarar un PORTAL (la puerta de la fachada): el
   paso a la siguiente entra por ese hueco.

   PERCEPTIBLE (corte M): el avance de la escena es un DOLLY real (los planos cercanos crecen
   y se apartan más que los lejanos, así se ve la profundidad), el puntero mueve más los planos
   cercanos, sin puntero (móvil, tableta) una DERIVA lenta hace lo mismo, y el fondo se
   desenfoca un poco (profundidad de campo) y más al avanzar. Con movimiento reducido, nada.

   Datos: Project State `modules.immersiveVisit` (v5). IDs de escena estables; medios con
   `ref` (Media Library) o `src`. Las zonas sin contenido se omiten del recorrido.
   Este archivo no toca el DOM ni la red. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantImmersiveVisitModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const ZONES=['fachada','entrada','barra','cocina','sala','privado','terraza','jardin','otra'];
  const ZONE_LABELS={fachada:'Fachada y llegada',entrada:'Entrada',barra:'Barra',cocina:'Cocina',sala:'Sala',privado:'Reservado',terraza:'Terraza',jardin:'Jardín',otra:'Otra zona'};
  const LAYER_ROLES=['fondo','medio','sujeto','primer'];
  const ACTIONS=['next','reserve','section','url','none'];
  const MAX_SCENES=12,MAX_LAYERS=4;
  const str=(v,d='')=>typeof v==='string'&&v.trim()?v.trim():d;
  const num=(v,d)=>{const n=typeof v==='string'&&v.trim()!==''?Number(v.replace(',','.')):v;return typeof n==='number'&&Number.isFinite(n)?n:d};
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const slug=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function media(m){
    if(typeof m==='string')return m.trim()?{src:m.trim()}:null;
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  const safeHref=h=>{const v=str(h);return /^(https?:\/\/|#|\/|mailto:|tel:)/i.test(v)?v:''};

  const DEFAULTS=Object.freeze({
    enabled:false,
    eyebrow:'Visita',
    title:'Conoce el restaurante antes de venir',
    lead:'Entra desde la calle, recorre la sala y asómate a la terraza.',
    labels:{
      explore:'Explorar el restaurante',index:'Zonas',next:'Siguiente',prev:'Anterior',exit:'Salir de la visita',
      reserve:'Reservar',demo:'Imágenes de demostración',hint:'Usa las flechas o toca «Siguiente».',
      of:'de',static:'Vista fija',layers:'Escena en capas'
    },
    mode:'guided',              // guided: empieza en la primera; free: abre el índice
    start:'',
    intensity:.6,               // fuerza del movimiento (0–1)
    drift:true,                 // deriva lenta sin puntero (móvil): enseña la profundidad
    depthOfField:true,          // desenfoque del fondo en las escenas en capas
    scenes:[],
    demoMedia:false
  });

  function sceneOf(x,i){
    const id=slug(str(x?.id))||`escena-${i+1}`;
    const zone=ZONES.includes(slug(x?.zone))?slug(x.zone):'otra';
    const layers=(Array.isArray(x?.layers)?x.layers:[]).slice(0,MAX_LAYERS).map((l,k)=>({
      role:LAYER_ROLES.includes(slug(l?.role))?slug(l.role):LAYER_ROLES[Math.min(k,3)],
      media:media(l?.media??l),
      depth:clamp(num(l?.depth,k/(MAX_LAYERS-1)),0,1)        // 0 = lejos, 1 = cerca
    })).filter(l=>l.media);
    const portal=x?.portal&&typeof x.portal==='object'?{
      x:clamp(num(x.portal.x,.5),0,1),y:clamp(num(x.portal.y,.5),0,1),
      w:clamp(num(x.portal.w,.1),.02,1),h:clamp(num(x.portal.h,.2),.02,1)
    }:null;
    const action=ACTIONS.includes(x?.cta?.action)?x.cta.action:'next';
    return {
      id,zone,name:str(x?.name,ZONE_LABELS[zone]),kicker:str(x?.kicker),text:str(x?.text),
      photo:media(x?.photo),layers,
      layered:x?.useLayers!==false&&layers.length>=2,        // un paquete de al menos dos planos
      focus:{x:clamp(num(x?.focus?.x,.5),0,1),y:clamp(num(x?.focus?.y,.5),0,1)},
      intensity:x?.intensity==null?null:clamp(num(x.intensity,.6),0,1),
      portal,
      cta:{label:str(x?.cta?.label),action,href:action==='section'||action==='url'?safeHref(x?.cta?.href):''},
      link:x?.link&&safeHref(x.link.href)?{label:str(x.link.label,'Más'),href:safeHref(x.link.href)}:null,
      enabled:x?.enabled!==false
    };
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{},D=DEFAULTS,LB=r.labels||{};
    const scenes=[];
    (Array.isArray(r.scenes)?r.scenes:[]).slice(0,MAX_SCENES).forEach((x,i)=>{
      const n=sceneOf(x,i);let id=n.id,k=2;while(scenes.some(y=>y.id===id))id=`${n.id}-${k++}`;scenes.push({...n,id});
    });
    const tour=scenes.filter(usable);
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:typeof r.lead==='string'?r.lead.trim():D.lead,
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(LB[k])||D.labels[k]])),
      mode:r.mode==='free'?'free':'guided',
      start:tour.some(x=>x.id===slug(r.start))?slug(r.start):(tour[0]?.id||''),
      intensity:clamp(num(r.intensity,D.intensity),0,1),
      drift:r.drift!==false,depthOfField:r.depthOfField!==false,
      scenes,demoMedia:r.demoMedia===true
    };
  }
  /* una escena entra en el recorrido si está activa y tiene foto o capas */
  const usable=x=>!!x&&x.enabled&&!!(x.photo||x.layered);
  const tour=s=>s?s.scenes.filter(usable):[];
  const ready=s=>!!(s&&s.enabled&&tour(s).length);
  const indexOf=(s,id)=>tour(s).findIndex(x=>x.id===slug(id));
  const step=(i,d,n)=>clamp(i+d,0,Math.max(0,n-1));
  const intensityOf=(s,x)=>x?.intensity??s?.intensity??DEFAULTS.intensity;

  /* Movimiento de un plano. p = puntero o deriva (-1…1, -1…1); dolly = avance de la escena
     (0…1); depth 0 lejos … 1 cerca. Como en un dolly de cámara, al avanzar los planos
     cercanos crecen y se desplazan hacia fuera más que los lejanos (paralaje de avance); el
     puntero desplaza más los cercanos (paralaje lateral). La sobreescala cubre el mayor
     desplazamiento, así que nunca se ven bordes. Devuelve px (traslación) y escala. */
  const SHIFT_FAR=10,SHIFT_NEAR=46;              // px por puntero a intensidad 1
  function layerMotion({depth=0,px=0,py=0,dolly=0,intensity=.6,focus={x:.5,y:.5},width=1280}){
    const k=clamp(intensity,0,1),d=clamp(depth,0,1),t=clamp(dolly,0,1);
    const shift=(SHIFT_FAR+d*(SHIFT_NEAR-SHIFT_FAR))*k;
    const grow=t*(.05+d*.17)*k;                  // dolly: cerca crece hasta ×1,17 más que lejos
    const cover=2*shift/Math.max(320,width);     // sobreescala para que el paralaje no destape
    const scale=1.04+cover+d*.03*k+grow;
    /* el avance va hacia el punto de interés; los planos cercanos se apartan más */
    const pull=t*k*(18+d*60);
    return {
      x:+(-px*shift+(.5-focus.x)*pull).toFixed(2),
      y:+(-py*shift*.6+(.5-focus.y)*pull*.6).toFixed(2),
      scale:+scale.toFixed(4)
    };
  }
  /* Deriva lenta sin puntero: una curva de Lissajous suave (−1…1) a partir del tiempo en ms */
  function drift(ms){
    const a=ms/1000;
    return {x:+(Math.sin(a*.42)*.8).toFixed(4),y:+(Math.sin(a*.31+1.3)*.55).toFixed(4)};
  }
  /* Profundidad de campo: los planos lejanos se desenfocan (px), más al avanzar */
  function blurOf({depth=0,dolly=0,intensity=.6}){
    const far=1-clamp(depth,0,1);
    if(far<.35)return 0;
    return +((far-.35)/.65*(1.1+clamp(dolly,0,1)*1.6)*(.5+clamp(intensity,0,1)*.5)).toFixed(2);
  }
  /* El portal en el marco, en %: centro y tamaño, para la máscara de paso (clip-path) */
  function portalClip(p){
    if(!p)return '';
    const t=(p.y-p.h/2)*100,l=(p.x-p.w/2)*100,b=100-(p.y+p.h/2)*100,r=100-(p.x+p.w/2)*100;
    const f=v=>+clamp(v,0,100).toFixed(3);
    return `inset(${f(t)}% ${f(r)}% ${f(b)}% ${f(l)}%)`;
  }
  /* Del hueco en la FOTO (fracciones de la imagen) al hueco en el MARCO: la foto se pinta con
     object-fit: cover y object-position en el punto de interés, así que en un marco más
     estrecho (móvil, 4:5) se recorta por los lados. Sin esto el portal caería fuera de la puerta. */
  function toFrame(p,{imageRatio=16/9,frameRatio=16/9,focus={x:.5,y:.5}}={}){
    if(!p)return null;
    let sx=1,sy=1;                                  // tamaño de la foto pintada / marco
    if(frameRatio<imageRatio)sx=imageRatio/frameRatio;else sy=frameRatio/imageRatio;
    const ox=(1-sx)*clamp(focus.x,0,1),oy=(1-sy)*clamp(focus.y,0,1);
    const r=v=>+v.toFixed(4);
    return {x:r(ox+p.x*sx),y:r(oy+p.y*sy),w:r(p.w*sx),h:r(p.h*sy)};
  }
  /* Si el hueco cae fuera del marco (la puerta del fondo de MAREA en un móvil 4:5), el
     encuadre que lo trae al centro: el punto de interés a usar antes de cruzar. */
  function portalFocus(p,{imageRatio=16/9,frameRatio=16/9,focus={x:.5,y:.5}}={}){
    const f=toFrame(p,{imageRatio,frameRatio,focus});
    if(!f||(f.x>=.12&&f.x<=.88&&f.y>=.12&&f.y<=.88))return null;
    let sx=1,sy=1;if(frameRatio<imageRatio)sx=imageRatio/frameRatio;else sy=frameRatio/imageRatio;
    const fx=sx>1?clamp((.5-p.x*sx)/(1-sx),0,1):focus.x,fy=sy>1?clamp((.5-p.y*sy)/(1-sy),0,1):focus.y;
    return {x:+fx.toFixed(4),y:+fy.toFixed(4)};
  }
  /* Paso por el portal, en dos tiempos: ACERCARSE (la escena crece hacia el hueco, el
     resto se oscurece) y CRUZAR (la escena siguiente se abre desde el hueco y enfoca).
     Devuelve la escala de llegada al hueco y el reparto de la duración. */
  function portalPlan(p,{duration=1500}={}){
    if(!p)return null;
    const fill=1/Math.max(p.h,p.w*16/9,.2);         // escala a la que el hueco llena el marco
    return {approach:+Math.min(1.9,1+(fill-1)*.35).toFixed(3),through:+Math.min(8,fill).toFixed(3),
      split:.4,duration};
  }
  /* Qué medios hacen falta para pintar una escena: capas si el paquete manda, foto si no */
  const mediaFor=x=>x?.layered?x.layers.map(l=>l.media):x?.photo?[x.photo]:[];

  return Object.freeze({DEFAULTS,ZONES,ZONE_LABELS,LAYER_ROLES,ACTIONS,MAX_SCENES,MAX_LAYERS,
    clamp,slug,media,safeHref,normalize,usable,tour,ready,indexOf,step,intensityOf,layerMotion,drift,blurOf,portalClip,portalPlan,toFrame,portalFocus,mediaFor});
});
