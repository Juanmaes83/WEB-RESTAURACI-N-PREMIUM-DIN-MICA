/* CLASS 29 — CAMBIO DE SUPERFICIE · MODELO

   Referencia: `Grabación 2026-12-09 212226.mp4`. El envase NO se mueve: gira su
   etiqueta (la insignia se comprime al llegar al borde) y el acabado nuevo entra por
   una costura vertical que barre la superficie. Fondo y texto cambian con ella.

   Diferencia con Class 25 (Chromatic Ingredient Wipe): allí un ingrediente gigante
   TAPA el héroe y el cambio ocurre detrás; se cambian dos fotos. Aquí no se tapa
   nada: el cambio sucede EN la superficie del objeto, y el objeto es el mismo render
   de principio a fin. Una máscara registrada sobre un objeto fijo basta; lo que añade
   este motor es la geometría: cada píxel sabe qué ángulo y qué altura del cilindro ve.

   PURO: progreso → {rotación, ángulo de costura, activo}. Sin DOM. Mismo progreso,
   mismo estado: desandar el scroll deshace el giro y la costura.

   Datos (RestaurantDefaults.modules.surfaceSwap / Project State `modules.surfaceSwap`):
     {enabled, eyebrow, title,
      object:{image:{src|ref}, geometry:{width,height,pxPerUnit,elevationDeg,center,
              centerHeight,radius,band:[h0,h1]}},
      items:[{id, name, note, bg, ink, label:{src|ref}}],
      motion:{turns, seam}}
*/
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RestaurantSurfaceSwapModel=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const str=v=>typeof v==='string'?v.trim():'';
  const num=(v,d)=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(+v)?+v:d;
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(str(v))?str(v).toLowerCase():d;
  const smooth=t=>t*t*(3-2*t);
  const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const TAU=Math.PI*2;

  /* DWELL: fracción de cada tramo en reposo (etiqueta de frente, quieta, legible). */
  const DWELL=0.30;
  /* La costura recorre la cara visible en la parte central del tránsito: entra por el
     borde derecho (θ=+90°) y sale por el izquierdo, con margen para nacer y morir
     fuera de la silueta. */
  const SEAM_IN=0.12,SEAM_OUT=0.88,SEAM_EDGE=Math.PI/2+0.12;

  function media(m){
    const o=m&&typeof m==='object'?m:{};
    const ref=str(o.ref);let src=str(o.src);
    if(/^blob:/.test(src))src='';
    return ref||src?{ref,src}:null;
  }
  function geometry(g){
    const o=g&&typeof g==='object'?g:{};
    const W=num(o.width,0),H=num(o.height,0),k=num(o.pxPerUnit,0),r=num(o.radius,0);
    const band=Array.isArray(o.band)&&o.band.length===2?o.band.map(Number):null;
    if(!(W>0&&H>0&&k>0&&r>0&&band&&band[1]>band[0]))return null;
    const c=Array.isArray(o.center)?o.center.map(Number):[W/2,H/2];
    return {width:W,height:H,pxPerUnit:k,radius:r,band,center:c,
      elevation:num(o.elevationDeg,0)*Math.PI/180,centerHeight:num(o.centerHeight,0)};
  }

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const mo=r.motion||{};
    const items=(Array.isArray(r.items)?r.items:[]).map((it,i)=>{
      const label=media(it&&it.label);
      if(!it||!label)return null;
      return {id:str(it.id)||`item-${i+1}`,name:str(it.name),note:str(it.note),
        bg:hex(it.bg,'#e9e4da'),ink:hex(it.ink,'#17140f'),label};
    }).filter(Boolean);
    return {
      enabled:r.enabled===true,
      eyebrow:typeof r.eyebrow==='string'?r.eyebrow:'',
      title:typeof r.title==='string'?r.title:'',
      object:{image:media(r.object&&r.object.image),geometry:geometry(r.object&&r.object.geometry)},
      items,
      motion:{turns:clamp(Math.round(num(mo.turns,1)*2)/2,0,2),seam:mo.seam!==false}
    };
  }
  const ready=s=>!!(s.enabled&&s.object.image&&s.object.geometry&&s.items.length>=2);

  /* Progreso → tramo k, avance t (0..1) dentro del tránsito. */
  function phase(p,n){
    if(n<2)return {k:0,t:0};
    const u=clamp(p)*(n-1),k=Math.min(n-2,Math.floor(u)),f=u-k,h=DWELL/2;
    return {k,t:clamp((f-h)/(1-DWELL))};
  }
  function stateAt(p,n,motion){
    const m=motion||{turns:1,seam:true};
    const {k,t}=phase(p,n),e=smooth(t);
    /* giro: `turns` vueltas por cambio. Al llegar al reposo vuelve a estar de frente,
       así que cada etiqueta se lee siempre centrada. */
    const rot=(k+e)*m.turns*TAU;
    const s=inOut(clamp((t-SEAM_IN)/(SEAM_OUT-SEAM_IN)));
    const seam=SEAM_EDGE-2*SEAM_EDGE*s;                       // +edge → −edge
    const from=k,to=Math.min(n-1,k+1);
    /* el activo cambia cuando la costura cruza el centro de la cara */
    const active=t>=1?to:seam<0?to:from;
    return {progress:clamp(p),k,t,rot,seam,from,to,active,mix:clamp(.5-seam/(2*SEAM_EDGE))};
  }
  const restAt=(i,n)=>n<2?0:clamp(i/(n-1));

  /* Proyección ortográfica de un cilindro recto de eje vertical: para el píxel (X,Y)
     de la imagen renderizada, el ángulo θ (0 = de frente, + a la derecha) y la altura
     relativa v en la banda (0 abajo, 1 arriba). null si el píxel no está en la banda
     visible. Es la misma cámara que `render-object.py`. */
  function surfaceAt(X,Y,g){
    const sx=(X-g.center[0])/g.pxPerUnit,sy=(g.center[1]-Y)/g.pxPerUnit;
    if(Math.abs(sx)>=g.radius)return null;
    const sin=sx/g.radius,cos=Math.sqrt(1-sin*sin);
    const h=g.centerHeight+(sy+g.radius*cos*Math.sin(g.elevation))/Math.cos(g.elevation);
    const v=(h-g.band[0])/(g.band[1]-g.band[0]);
    if(v<0||v>1)return null;
    return {theta:Math.asin(sin),v,cos};
  }
  /* u de la etiqueta plana (0..1, frente en 0,5) que ve el ángulo θ con el giro rot. */
  const uAt=(theta,rot)=>{const u=.5+(theta+rot)/TAU;return u-Math.floor(u)};

  return Object.freeze({DWELL,TAU,normalize,ready,phase,stateAt,restAt,surfaceAt,uAt,clamp,SEAM_EDGE});
});
