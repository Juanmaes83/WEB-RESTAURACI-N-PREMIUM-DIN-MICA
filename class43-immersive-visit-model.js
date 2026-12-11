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

   CONECTADA (corte M2): las zonas se ven unas desde otras. Una escena declara ABERTURAS
   (la puerta entreabierta y las ventanas de la fachada, los arcos de la sala, la puerta de la
   cocina al fondo de la barra) que dan a otra zona del recorrido. La capa de fondo se perfora
   en esos huecos (una máscara registrada a la foto o los rectángulos/polígonos de cada
   hueco) y detrás, más lejos, se ve la zona de destino de verdad, con sus capas y su propio
   paralaje. Pasar a esa zona es un único plano: la cámara entra por el hueco y lo que se veía
   a través acaba siendo la escena, sin corte. Los huecos se pueden pulsar.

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
  /* corte O · día y noche: la hora de cada zona. Una zona declara la suya (`hour`) y puede traer
     variantes a otras horas (`variants:[{hour,photo,layers,clip,clipAlt,text,...}]`); la hora de la
     visita (`hour`, vacío = cada zona a su hora) elige la variante. */
  const HOURS=['dia','tarde','noche'];
  const HOUR_LABELS={dia:'De día',tarde:'Al atardecer',noche:'De noche'};
  const HOUR_FIELDS=['photo','layers','useLayers','clip','clipAlt','useClip','text','focus','openingMask','useOpeningMask'];
  /* la escena a la hora pedida: los campos de la variante sustituyen a los propios. El clip y los
     planos son de SU foto: si la variante trae foto y no los trae, no se heredan */
  function atHour(x,hour){
    if(!x||typeof x!=='object')return x;
    const own=HOURS.includes(slug(x.hour))?slug(x.hour):'';
    const vs=(Array.isArray(x.variants)?x.variants:[]).filter(v=>v&&typeof v==='object'&&HOURS.includes(slug(v.hour))&&slug(v.hour)!==own);
    const hours=[...new Set([own,...vs.map(v=>slug(v.hour))].filter(Boolean))];
    const v=hour&&hour!==own?vs.find(y=>slug(y.hour)===hour):null;
    if(!v)return {x,hour:own,hours};
    const o={...x};
    if('photo' in v){o.layers=[];o.clip=null;o.clipAlt=null}
    HOUR_FIELDS.forEach(k=>{if(k in v)o[k]=v[k]});
    return {x:o,hour,hours};
  }
  const ACTIONS=['next','reserve','section','url','none'];
  const MAX_SCENES=12,MAX_LAYERS=4,MAX_OPENINGS=3,MAX_HOLES=6;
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
      of:'de',static:'Vista fija',layers:'Escena en capas',through:'Pasar a'
    },
    mode:'guided',              // guided: empieza en la primera; free: abre el índice
    start:'',
    intensity:.6,               // fuerza del movimiento (0–1)
    drift:true,                 // deriva lenta sin puntero (móvil): enseña la profundidad
    depthOfField:true,          // desenfoque del fondo en las escenas en capas
    liveOpenings:true,          // aberturas vivas: por puertas y ventanas se ve la zona de destino
    clips:true,                 // clip por zona (corte O): la escena «respira» cuando se mira quieta
    hour:'',                    // hora de la visita (corte O): vacío = cada zona a su hora; o dia, tarde, noche
    scenes:[],
    demoMedia:false
  });

  function sceneOf(x0,i,hour=''){
    const H0=atHour(x0,hour),x=H0?H0.x:x0;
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
      openings:(Array.isArray(x?.openings)?x.openings:[]).map(openingOf).filter(Boolean).slice(0,MAX_OPENINGS),
      openingMask:x?.useOpeningMask===false?null:media(x?.openingMask),   // una foto nueva la desactiva (Studio)
      /* clip corto de la zona (vídeo en bucle, sin sonido) cuyo primer fotograma es la foto: se ve en
         reposo y cede a las capas en cuanto el visitante mueve el puntero. Una foto nueva lo desactiva */
      clip:x?.useClip===false?null:media(x?.clip),
      clipAlt:x?.useClip===false?null:media(x?.clipAlt),   // otra codificación del mismo clip (MP4 H.264 para Safari)
      cta:{label:str(x?.cta?.label),action,href:action==='section'||action==='url'?safeHref(x?.cta?.href):''},
      link:x?.link&&safeHref(x.link.href)?{label:str(x.link.label,'Más'),href:safeHref(x.link.href)}:null,
      hour:H0?H0.hour:'',hours:H0?H0.hours:[],
      enabled:x?.enabled!==false
    };
  }

  /* Una abertura: a qué zona da (`to`), sus huecos en la FOTO (fracciones; rectángulo y, si
     se quiere, un polígono `shape`), el hueco por el que se cruza (`cross`), dónde se sitúa la
     zona de destino tras la pared (`at`, centro en la foto; por defecto, el de los huecos),
     qué punto de la zona de destino cae ahí (`view`, fracciones de su marco) y a qué tamaño
     (`zoom`, 0,15–1,2 del marco; vacío = el mínimo que cubre los huecos). */
  function holeOf(h){
    if(!h||typeof h!=='object')return null;
    const shape=Array.isArray(h.shape)?h.shape.slice(0,48).map(p=>Array.isArray(p)?[clamp(num(p[0],NaN),0,1),clamp(num(p[1],NaN),0,1)]:null).filter(p=>p&&p.every(Number.isFinite)):[];
    let r;
    if(shape.length>=3&&(h.w==null||h.h==null)){
      const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      r={x:(x0+x1)/2,y:(y0+y1)/2,w:Math.max(.005,x1-x0),h:Math.max(.005,y1-y0)};
    }else r={x:clamp(num(h.x,.5),0,1),y:clamp(num(h.y,.5),0,1),w:clamp(num(h.w,.1),.005,1),h:clamp(num(h.h,.2),.005,1)};
    const f=v=>+v.toFixed(4);
    /* encuadre propio (opcional): por ESTE hueco se ve otro punto de la zona de destino (la
       puerta de la fachada enseña la sala; las ventanas, sus mesas) */
    const own=h.view&&typeof h.view==='object'&&Number.isFinite(num(h.view.x,NaN))&&Number.isFinite(num(h.view.y,NaN));
    return {x:f(r.x),y:f(r.y),w:f(r.w),h:f(r.h),...(shape.length>=3?{shape}:{}),label:str(h.label),
      ...(own?{view:{x:clamp(num(h.view.x,.5),0,1),y:clamp(num(h.view.y,.5),0,1)},zoom:h.zoom==null||h.zoom===''?null:clamp(num(h.zoom,.6),.15,1.2)}:{})};
  }
  function openingOf(o){
    if(!o||typeof o!=='object')return null;
    const to=slug(str(o.to));if(!to)return null;
    const holes=(Array.isArray(o.holes)?o.holes:[]).map(holeOf).filter(Boolean).slice(0,MAX_HOLES);
    if(!holes.length)return null;
    const box=holesBox(holes);
    return {
      to,holes,label:str(o.label),
      cross:clamp(Math.round(num(o.cross,0)),0,holes.length-1),
      at:{x:clamp(num(o.at?.x,box.x),0,1),y:clamp(num(o.at?.y,box.y),0,1)},
      view:{x:clamp(num(o.view?.x,.5),0,1),y:clamp(num(o.view?.y,.5),0,1)},
      zoom:o.zoom==null||o.zoom===''?null:clamp(num(o.zoom,.6),.15,1.2)
    };
  }
  /* Las VISTAS de una abertura: los huecos sin encuadre propio comparten la de la abertura;
     cada hueco con `view` propio tiene la suya, situada en su centro y recortada a él (para no
     asomar por los otros huecos). `holes` son índices en o.holes. Las propias, primero. */
  function viewsOf(o){
    if(!o)return [];
    const own=o.holes.map((h,i)=>h.view?{holes:[i],at:{x:h.x,y:h.y},view:h.view,zoom:h.zoom??o.zoom,clip:true}:null).filter(Boolean);
    const rest=o.holes.map((h,i)=>h.view?-1:i).filter(i=>i>=0);
    return [...own,...(rest.length?[{holes:rest,at:o.at,view:o.view,zoom:o.zoom,clip:own.length>0}]:[])];
  }
  /* una vista como abertura (para throughPlan): sus huecos, su punto y su encuadre */
  const viewOpening=(o,v)=>!v?o:{...o,holes:v.holes.map(i=>o.holes[i]).filter(Boolean),at:v.at,view:v.view,zoom:v.zoom};
  /* rectángulo que abarca todos los huecos (centro y tamaño) */
  function holesBox(holes){
    const L=holes.map(h=>[h.x-h.w/2,h.y-h.h/2,h.x+h.w/2,h.y+h.h/2]);
    const x0=Math.min(...L.map(v=>v[0])),y0=Math.min(...L.map(v=>v[1])),x1=Math.max(...L.map(v=>v[2])),y1=Math.max(...L.map(v=>v[3]));
    return {x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0};
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{},D=DEFAULTS,LB=r.labels||{};
    const scenes=[],hour=HOURS.includes(slug(r.hour))?slug(r.hour):'';
    (Array.isArray(r.scenes)?r.scenes:[]).slice(0,MAX_SCENES).forEach((x,i)=>{
      const n=sceneOf(x,i,hour);let id=n.id,k=2;while(scenes.some(y=>y.id===id))id=`${n.id}-${k++}`;scenes.push({...n,id});
    });
    const tour=scenes.filter(usable);
    return {
      enabled:r.enabled===true,
      eyebrow:str(r.eyebrow,D.eyebrow),title:str(r.title,D.title),lead:typeof r.lead==='string'?r.lead.trim():D.lead,
      labels:Object.fromEntries(Object.keys(D.labels).map(k=>[k,str(LB[k])||D.labels[k]])),
      mode:r.mode==='free'?'free':'guided',
      start:tour.some(x=>x.id===slug(r.start))?slug(r.start):(tour[0]?.id||''),
      intensity:clamp(num(r.intensity,D.intensity),0,1),
      drift:r.drift!==false,depthOfField:r.depthOfField!==false,liveOpenings:r.liveOpenings!==false,clips:r.clips!==false,
      hour,hours:HOURS.filter(h=>scenes.some(x=>x.hours.includes(h))),
      scenes:scenes.map(x=>({...x,openings:x.openings.filter(o=>o.to!==x.id&&scenes.some(y=>y.id===o.to))})),
      demoMedia:r.demoMedia===true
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
  /* El clip de una zona, si procede: módulo con clips, zona con clip y ni movimiento reducido ni
     ahorro de datos. Nunca se precarga: se pide al quedarse quieto en la zona */
  const clipFor=(s,x,env={})=>s&&x&&s.clips!==false&&x.clip&&!env.reduced&&!env.saveData?x.clip:null;
  const CLIP_DEPTH=.45;          // el clip se mueve con el avance como un plano intermedio

  /* ------------------------------------------------ aberturas vivas (corte M2) */
  /* Las aberturas que se ven: las que dan a una zona del recorrido (activa y con imagen) */
  const openingsOf=(s,x)=>s&&x&&s.liveOpenings!==false?x.openings.filter(o=>tour(s).some(t=>t.id===o.to)):[];
  /* La abertura de una escena que da a otra (para cruzar por ella) */
  const openingTo=(s,x,id)=>openingsOf(s,x).find(o=>o.to===slug(id))||null;
  /* Un punto o un hueco de la FOTO, en el MARCO (fracciones), como toFrame */
  const holeToFrame=(h,geo)=>toFrame(h,geo);
  /* Dónde va la zona de destino tras la pared, en el MARCO (fracciones): esquina y escala de
     una copia de la escena a tamaño de marco. Siempre cubre los huecos con margen (`margin`,
     para el paralaje), así que por un hueco nunca se ve el vacío. */
  function throughPlan(o,{imageRatio=16/9,frameRatio=16/9,focus={x:.5,y:.5},margin=.035}={}){
    if(!o)return null;
    const holes=o.holes.map(h=>toFrame(h,{imageRatio,frameRatio,focus}));
    const box=holesBox(holes),at=toFrame({...o.at,w:0,h:0},{imageRatio,frameRatio,focus});
    const need=Math.max(box.w,box.h)+2*margin;
    let s=o.zoom??clamp(Math.max(box.w,box.h)*1.5,.35,1);
    s=Math.max(s,need);
    const x0=box.x-box.w/2-margin,x1=box.x+box.w/2+margin,y0=box.y-box.h/2-margin,y1=box.y+box.h/2+margin;
    let x=at.x-o.view.x*s,y=at.y-o.view.y*s;
    x=clamp(x,x1-s,x0);y=clamp(y,y1-s,y0);
    const r=v=>+v.toFixed(4);
    return {x:r(x),y:r(y),scale:r(s),holes,box};
  }
  /* La zona de destino va pegada a la pared (el hueco y lo que se ve detrás coinciden siempre,
     también al avanzar), pero del desplazamiento lateral del puntero o la deriva sólo sigue una
     parte (`follow`): está más lejos, y contra el marco del hueco se ve moverse al otro lado.
     wall = movimiento de la pared; rest = el de la pared sin puntero ni deriva. */
  const THROUGH_FOLLOW=.45;
  function throughMotion(wall,rest,{follow=THROUGH_FOLLOW}={}){
    const w=wall||{x:0,y:0,scale:1},r=rest||w;
    return {x:+(w.x-(1-follow)*(w.x-r.x)).toFixed(2),y:+(w.y-(1-follow)*(w.y-r.y)).toFixed(2),scale:w.scale};
  }
  /* Cruzar por un hueco (en el MARCO): la cámara crece hacia su centro hasta `scale` (cuando el
     hueco llenaría el marco, con tope) y la pared se desvanece al final; a la vez, la zona de
     detrás crece hasta ocupar el marco. */
  function crossPlan(h,{duration=1700}={}){
    if(!h)return null;
    const fill=1/Math.max(.02,Math.min(h.w,h.h));
    return {x:h.x,y:h.y,scale:+Math.min(3.6,Math.max(1.6,fill)).toFixed(3),fade:.55,duration};
  }
  /* Máscara SVG (sin imagen de máscara): opaca salvo los huecos, en coordenadas de la foto */
  function holesSvg(holes,imageRatio=16/9){
    const W=1000,H=Math.round(W/imageRatio),p=v=>+v.toFixed(1);
    const d=holes.map(h=>h.shape?'M'+h.shape.map(([x,y])=>`${p(x*W)} ${p(y*H)}`).join('L')+'Z'
      :`M${p((h.x-h.w/2)*W)} ${p((h.y-h.h/2)*H)}h${p(h.w*W)}v${p(h.h*H)}h${p(-h.w*W)}Z`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path fill="#fff" fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${d}"/></svg>`;
  }

  /* Lo que hace falta para pintar una zona con sus aberturas: su máscara y las capas de las
     zonas que se ven a través (un nivel anidado, como el motor). Sin repetir medios. */
  function throughMedia(s,x,depth=0){
    const ops=openingsOf(s,x);if(!ops.length)return [];
    const out=[];if(x.openingMask)out.push(x.openingMask);
    ops.forEach(o=>{const t=tour(s).find(y=>y.id===o.to);if(!t)return;out.push(...mediaFor(t));if(depth<1)out.push(...throughMedia(s,t,depth+1))});
    const seen=new Set();return out.filter(m=>{const k=JSON.stringify(m);if(seen.has(k))return false;seen.add(k);return true});
  }

  /* Botón de un hueco en el marco (px). Si el marco corta el hueco y lo que asoma mide menos
     de `min` px de ancho o de alto, se oculta (no se ofrece algo que apenas se ve). Si el hueco
     se ve entero pero es estrecho (la puerta entreabierta en móvil), su área táctil crece hasta
     `min` alrededor de su centro (WCAG 2.5.8) sin salirse del marco. */
  const HOLE_MIN=24;
  function holeTarget(r,{W=1280,H=720,min=HOLE_MIN}={}){
    const vw=Math.min(r.left+r.width,W)-Math.max(r.left,0),vh=Math.min(r.top+r.height,H)-Math.max(r.top,0);
    const cut=r.left<0||r.top<0||r.left+r.width>W||r.top+r.height>H;
    if(vw<=0||vh<=0||(cut&&(vw<min||vh<min)))return {...r,hidden:true};
    let {left,top,width,height}=r;
    if(width<min){left=clamp(left-(min-width)/2,0,Math.max(0,W-min));width=min}
    if(height<min){top=clamp(top-(min-height)/2,0,Math.max(0,H-min));height=min}
    return {left,top,width,height,hidden:false};
  }

  return Object.freeze({DEFAULTS,ZONES,ZONE_LABELS,LAYER_ROLES,HOURS,HOUR_LABELS,atHour,ACTIONS,MAX_SCENES,MAX_LAYERS,
    clamp,slug,media,safeHref,normalize,usable,tour,ready,indexOf,step,intensityOf,layerMotion,drift,blurOf,portalClip,portalPlan,toFrame,portalFocus,mediaFor,
    MAX_OPENINGS,MAX_HOLES,THROUGH_FOLLOW,holesBox,openingsOf,openingTo,holeToFrame,throughPlan,throughMotion,crossPlan,holesSvg,HOLE_MIN,holeTarget,throughMedia,viewsOf,viewOpening,clipFor,CLIP_DEPTH});
});
