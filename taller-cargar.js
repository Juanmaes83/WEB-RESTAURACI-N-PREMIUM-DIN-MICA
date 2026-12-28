/* Taller de Animaciones · quién lo enciende y qué se descarga (28/12/2026, lote C).
   DORMIDO: pregunta al servidor (taller-status) y, si no contesta «encendido», no baja ni una imagen. Ver docs/TALLER-DE-ANIMACIONES.md */
(function(){
  'use strict';
  const PARTS={'dos-idiomas':'RestaurantIdiomas','video-platos-mp4':'VideoPlatosMp4','video-platos':'VideoPlatos','video-platos-sonido':'VideoPlatosSonido','video-platos-studio':'RestaurantVideoStudio','taller-oleo':'TallerOleo','taller-animaciones':'TallerAnimaciones','taller-animaciones-studio':'TallerPanel'};
  let pending=null;
  async function load(){
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'taller-status'})}),d=await r.json();
    if(!r.ok||d.ok!==true||d.enabled!==true)return false;
    for(const [src,symbol] of Object.entries(PARTS)){if(window[symbol])continue;await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='./'+src+'.js';s.onload=ok;s.onerror=()=>{s.remove();fail(new Error(src))};document.head.append(s)});if(!window[symbol])throw new Error(src)}
    return true;
  }
  window.cargarTaller=()=>pending??=load().catch(()=>{pending=null;return false});
})();
