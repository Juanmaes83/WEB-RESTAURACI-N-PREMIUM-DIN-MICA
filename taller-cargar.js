(function(){
  let pending;
  async function load(){
    const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'taller-status'})});
    const d=await r.json();
    if(!r.ok||d.ok!==true||d.enabled!==true)return false;
    document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'./taller-animaciones.css'}));
    for(const [src,symbol] of Object.entries({'dos-idiomas':'RestaurantIdiomas','video-platos-mp4':'VideoPlatosMp4','video-platos':'VideoPlatos','taller-oleo':'TallerOleo','taller-animaciones':'TallerAnimaciones','taller-animaciones-studio':'TallerPanel'})){
      if(!window[symbol])await new Promise((ok,fail)=>{
        const s=document.createElement('script');s.src='./'+src+'.js';s.onload=ok;s.onerror=fail;document.head.append(s);
      });
    }
    return true;
  }
  window.cargarTaller=()=>pending??=load().catch(()=>{pending=null;return false});
})();
