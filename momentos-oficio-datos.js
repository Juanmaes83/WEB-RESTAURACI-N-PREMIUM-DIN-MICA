/* Momentos · lote 6 «Marca y oficio» (27/12/2026) · cálculos puros de La Cuchara, Mundo en Miniatura y Una Barra, Cien Años.
   Sin DOM y sin red. Si falta un dato, se calla; nada se inventa.
   · rooms: qué espacios del local se reflejan. · dish / minText: el plato que se descubre.
   · history / era / title: solo fechas y precios que da el local, ya pasados y en orden. Sin dos fechas no hay historia.
   · camera: por dónde sube la cámara de la miniatura. · turn: el giro más corto de la cuchara.
   Ver docs/MOMENTOS-LOTE-6.md */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MomentosOficioDatos=api})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  const txt=(v,n=80)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim();
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2;

  /* ───────── La Cuchara ───────── */
  /* espacios con nombre y foto, sin repetir, tres como mucho */
  function rooms(list){const ids=new Set();return (Array.isArray(list)?list:[]).filter(r=>r?.id&&txt(r.name)&&r.src&&!ids.has(r.id)&&ids.add(r.id)).slice(0,3).map(r=>({id:r.id,name:txt(r.name,40),text:txt(r.text,160),src:r.src}))}
  const SPAN=TAU/3;/* cada espacio ocupa un tercio de vuelta; con dos, uno se repite detrás */
  /* del ángulo en el que está la cuchara al espacio i, por el camino más corto */
  function turn(from,i){const to=i*SPAN;return from+((to-from+Math.PI)%TAU+TAU)%TAU-Math.PI}
  const facing=(lon,n)=>{const k=((Math.round(lon/SPAN)%3)+3)%3;return n?k%n:0};

  /* ───────── Mundo en Miniatura ───────── */
  /* `price` es un número y se escribe aquí; `priceText` sale tal como está en la carta del local (vale «S/M») */
  function dish(d){const name=txt(d?.name,60);if(!name)return {known:false};const p=Number(d.price),m=Number(d.min),ok=Number.isFinite(p)&&p>0;
    const said=ok?new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:p%1?2:0}).format(p):txt(d.priceText,30);
    return {known:true,name,price:ok?p:null,priceText:said&&d.per?`${said} ${txt(d.per,30)}`:said,min:Number.isInteger(m)&&m>1&&m<100?m:null,text:txt(d.text,160),allergens:txt(d.allergens,200)}}
  const minText=d=>d.min?`mínimo ${d.min} personas`:'';
  /* p de 0 (entre la gente) a 1 (la paella entera). El centro se mueve al ritmo del zoom: la cámara sube recta, no resbala.
     a y b: {x,y,w,r} · w es el ancho de paella que se ve */
  function camera(p,a,b){p=smooth(p);const w=a.w*Math.pow(b.w/a.w,p),k=b.w===a.w?p:(w-a.w)/(b.w-a.w);return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,w,r:a.r+(b.r-a.r)*p}}

  /* ───────── Una Barra, Cien Años ───────── */
  /* fechas del local: un año de verdad, ya pasado, con algo que contar y una vez cada uno. «Hoy» se pone solo si hay precio de hoy */
  function history(o,now){
    const y=(now||new Date()).getFullYear(),seen=new Set(),list=(Array.isArray(o?.years)?o.years:[]).filter(e=>Number.isInteger(e?.year)&&e.year>=1500&&e.year<=y&&txt(e.text)&&!seen.has(e.year)&&seen.add(e.year)).map(e=>({year:e.year,text:txt(e.text,140),price:txt(e.price,30)})).sort((a,b)=>a.year-b.year);
    if(list.length&&list[list.length-1].year<y&&txt(o.today?.text))list.push({year:y,text:txt(o.today.text,140),price:txt(o.today.price,30)});
    if(list.length<2)return {known:false,list:[]};
    const all=list.length>6?[...list.slice(0,5),list[list.length-1]]:list,age=y-all[0].year;return {known:true,list:all,age,title:title(age)};
  }
  const title=n=>`Una barra, ${n===100?'cien':n} ${n===1?'año':'años'}`;
  /* qué recreación acompaña a cada año */
  const era=y=>y<1940?'1926':y<1970?'1958':y<2000?'1986':'hoy';
  return {rooms,turn,facing,SPAN,dish,minText,camera,history,title,era,clamp,smooth};
});
