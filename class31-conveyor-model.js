/* CLASS 31 — CINTA · MODELO (puro, sin DOM)

   La carta como una cinta que desfila (referencia: barra de sushi vista desde arriba).
   Una sola magnitud manda: `pos`, la posición de la cinta medida en platos. El scroll
   la mueve; cada plato tiene su sitio fijo en la cinta (i · paso) y la cinta entera,
   lamas incluidas, se desplaza a la vez. El plato que pasa por el centro da su ficha.

   - Reposo: en cada plato la cinta se detiene un tramo (`dwell`) para poder leerlo.
   - Bucle: la cinta es circular; los platos se repiten para que nunca haya hueco.

   Datos: Project State `modules.conveyor` (RestaurantDefaults.modules.conveyor).
*/
(() => {
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const num=(v,d,a,b)=>{const n=Number(v);return Number.isFinite(n)?clamp(n,a,b):d};
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v).toLowerCase():d;
  const str=(v,d='')=>typeof v==='string'?v:d;
  const mod=(a,n)=>((a%n)+n)%n;

  function media(m){
    if(!m||typeof m!=='object')return null;
    const src=str(m.src),ref=str(m.ref);
    return src||ref?{...(src?{src}:{}),...(ref?{ref}:{})}:null;
  }
  /* y = altura del centro de la cinta; band = alto máximo de la cinta; visible = cuántos
     platos caben a lo ancho como mínimo (en un móvil en vertical manda éste) */
  const LAYOUT={desktop:{y:.5,band:.4,visible:2.4},mobile:{y:.42,band:.3,visible:1.7}};
  const layout=(l,d)=>({y:num(l?.y,d.y,.15,.85),band:num(l?.band,d.band,.12,.7),visible:num(l?.visible,d.visible,1.2,5)});
  const PLATES=new Set(['ceramic','none']);

  function normalize(raw){
    const r=raw&&typeof raw==='object'?raw:{};
    const items=(Array.isArray(r.items)?r.items:[]).map((s,i)=>({
      id:str(s?.id)||`plato-${i+1}`,name:str(s?.name),desc:str(s?.desc),price:str(s?.price),
      image:media(s?.image),plate:PLATES.has(s?.plate)?s.plate:'ceramic',
      plateColor:hex(s?.plateColor,'#efece6'),plateRim:hex(s?.plateRim,'#d9d4cb'),
      scale:num(s?.scale,1,.4,1.4)
    })).filter(s=>s.image);
    const b=r.belt||{};
    return {
      enabled:r.enabled===true,eyebrow:str(r.eyebrow),title:str(r.title),
      cta:{label:str(r.cta?.label),href:str(r.cta?.href)},
      items,
      belt:{slat:hex(b.slat,'#ecebe7'),seam:hex(b.seam,'#8f8e8a'),rail:hex(b.rail,'#c7cad0'),
        table:hex(b.table,'#3a2417'),ink:hex(b.ink,'#f3ece2'),slats:Math.round(num(b.slats,4,2,9))},
      layout:{desktop:layout(r.layout?.desktop,LAYOUT.desktop),mobile:layout(r.layout?.mobile,LAYOUT.mobile)},
      motion:{pitch:num(r.motion?.pitch,1.5,1.05,3),dwell:num(r.motion?.dwell,.35,0,.8),
        length:num(r.motion?.length,70,30,160),loop:r.motion?.loop!==false}
    };
  }
  const ready=s=>!!(s&&s.enabled&&s.items.length>=2);

  /* progreso 0..1 → posición de la cinta en platos, con reposo en cada plato */
  function stateAt(p,n,dwell=.35){
    if(n<2)return {pos:0,k:0,t:0,e:0,active:0};
    const x=clamp(p)*(n-1),k=Math.min(n-2,Math.floor(x)),f=x-k;
    const t=clamp((f-dwell/2)/(1-dwell)),e=inOut(t),pos=k+e;
    return {pos,k,t,e,active:Math.min(n-1,Math.round(pos))};
  }
  const restAt=(i,n)=>n<2?0:clamp(i/(n-1));

  /* Geometría en píxeles para una banda de cinta de ancho W y alto H.
     D = diámetro del plato; step = distancia entre centros de plato. */
  function geometry(W,H,settings){
    const D=H*.84,step=D*settings.motion.pitch;
    const slat=step/settings.belt.slats;
    return {W,H,D,step,slat,cx:W/2};
  }

  /* Centros en pantalla de cada copia visible de cada plato. Sin bucle, una copia por
     plato; con bucle, tantas como hagan falta para cubrir la banda sin huecos. */
  function placements(pos,n,g,loop=true){
    const out=[];
    if(!loop){for(let i=0;i<n;i++)out.push({i,copy:0,x:g.cx+(i-pos)*g.step});return out}
    const period=n*g.step,reach=g.W/2+g.D;
    for(let i=0;i<n;i++){
      const d=mod(i-pos+n/2,n)-n/2,x0=g.cx+d*g.step;
      const lo=Math.ceil((-reach-(x0-g.cx))/period),hi=Math.floor((reach-(x0-g.cx))/period);
      for(let c=lo;c<=hi;c++)out.push({i,copy:c,x:x0+c*period});
    }
    return out;
  }
  /* desplazamiento de las lamas: se mueven exactamente con los platos */
  const slatOffset=(pos,g)=>-mod(pos*g.step,g.slat);

  window.RestaurantConveyorModel=Object.freeze({clamp,mod,normalize,ready,stateAt,restAt,geometry,placements,slatOffset,LAYOUT});
})();
