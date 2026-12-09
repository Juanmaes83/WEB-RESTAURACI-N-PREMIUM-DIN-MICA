/* CLASS 30 — RELATO DE PROCESO · MODELO (puro, sin DOM)

   Un proceso contado en etapas numeradas, cada una con SU foto. Dos ideas:

   1. REGISTRO. Cada foto declara dónde está el protagonista (centro y anchura, en
      fracciones de la imagen). El motor coloca cada foto para que ese punto caiga en
      el mismo sitio de la pantalla y con el mismo tamaño: el protagonista no se mueve
      aunque cambie de estado (masa → horneado) y la foto cambie entera.
   2. LUZ POR ETAPA. Calidez, exposición y viñeta se interpolan con el scroll: el paso
      por el fuego se cuenta con la luz, de forma continua y reversible.

   Datos: Project State `modules.processStory` (RestaurantDefaults.modules.processStory).
*/
(() => {
  'use strict';
  const DWELL=.30;                                   // fracción de cada tramo que se queda quieta
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const str=(v,d='')=>typeof v==='string'?v:d;

  function media(m){
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  const anchor=a=>({x:num(a?.x,.5,0,1),y:num(a?.y,.5,0,1),size:num(a?.size,.3,.02,1.5)});
  const light=l=>({warmth:num(l?.warmth,0,-1,1),exposure:num(l?.exposure,0,-1,1),vignette:num(l?.vignette,0,0,1)});
  const FRAME={desktop:{x:.66,y:.54,size:.42},mobile:{x:.5,y:.34,size:.66}};
  const frame=(f,d)=>({x:num(f?.x,d.x,0,1),y:num(f?.y,d.y,0,1),size:num(f?.size,d.size,.05,1.2)});

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const stages=(Array.isArray(r.stages)?r.stages:[]).map((s,i)=>({
      id:str(s?.id)||`etapa-${i+1}`,kicker:str(s?.kicker),title:str(s?.title),text:str(s?.text),
      image:media(s?.image),anchor:anchor(s?.anchor),bg:hex(s?.bg,'#f1e8d8'),ink:hex(s?.ink,'#2a1d14'),light:light(s?.light)
    })).filter(s=>s.image);
    return {
      enabled:r.enabled===true,eyebrow:str(r.eyebrow),title:str(r.title),
      cta:{label:str(r.cta?.label),href:str(r.cta?.href)},
      stages,
      frame:{desktop:frame(r.frame?.desktop,FRAME.desktop),mobile:frame(r.frame?.mobile,FRAME.mobile)},
      motion:{register:r.motion?.register!==false,push:num(r.motion?.push,.05,0,.25),feather:num(r.motion?.feather,.12,0,.45)}
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.stages.length>=2);

  /* progreso 0..1 → tramo k (etapa k → k+1) y avance t dentro de él, con reposo en cada etapa */
  function phase(p,n){
    if(n<2)return {k:0,t:0};
    const x=clamp(p)*(n-1),k=Math.min(n-2,Math.floor(x)),f=x-k;
    return {k,t:clamp((f-DWELL/2)/(1-DWELL))};
  }
  const restAt=(i,n)=>n<2?0:clamp(i/(n-1));
  function stateAt(p,n){
    const {k,t}=phase(p,n),e=inOut(t);
    return {k,t,e,from:k,to:Math.min(n-1,k+1),active:e>=.5?Math.min(n-1,k+1):k};
  }

  /* colocación de una foto en el escenario (px). Con registro, el punto del protagonista
     cae en el punto de encuadre y su anchura mide frame.size × lado corto del escenario;
     sin registro, la foto cubre el escenario centrada. */
  function place(a,img,stage,fr,register){
    if(!register){
      const s=Math.max(stage.w/img.w,stage.h/img.h);
      return {s,left:(stage.w-img.w*s)/2,top:(stage.h-img.h*s)/2,w:img.w*s,h:img.h*s};
    }
    const target=fr.size*Math.min(stage.w,stage.h),s=target/(a.size*img.w);
    return {s,left:fr.x*stage.w-a.x*img.w*s,top:fr.y*stage.h-a.y*img.h*s,w:img.w*s,h:img.h*s};
  }
  /* la «respiración» del cambio: escala alrededor del punto de encuadre (no mueve el registro) */
  const breath=(e,push)=>1+push*Math.sin(Math.PI*clamp(e));

  const lightAt=(A,B,e)=>({warmth:lerp(A.warmth,B.warmth,e),exposure:lerp(A.exposure,B.exposure,e),vignette:lerp(A.vignette,B.vignette,e)});
  /* luz → capas: exposición como brillo, calidez como velo cálido/frío en soft-light, viñeta */
  const lightLayers=l=>({
    brightness:+Math.pow(2,l.exposure*.85).toFixed(4),
    saturate:+(1+.22*l.warmth).toFixed(4),
    warm:+(Math.max(0,l.warmth)*.55).toFixed(4),
    cool:+(Math.max(0,-l.warmth)*.45).toFixed(4),
    vignette:+(l.vignette*.85).toFixed(4)
  });

  window.RestaurantProcessStoryModel=Object.freeze({DWELL,clamp,inOut,normalize,ready,phase,restAt,stateAt,place,breath,lightAt,lightLayers,FRAME});
})();
