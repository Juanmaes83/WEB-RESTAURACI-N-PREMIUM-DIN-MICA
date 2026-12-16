/* FS09 · Ocupación real de las franjas en el navegador.
   En una carta publicada (?restaurantPublication=…), pide al servidor cuántas plazas hay ocupadas por franja
   (POST /api/quotes {action:'occupancy'}) y la deja en un Map para el localizador. No envía el código postal
   ni nada del visitante. Si el servidor no responde, se mantiene la última cifra conocida (o vacía, como antes). */
export function occupancyFeed({restaurantId,fetchImpl=globalThis.fetch,every=60000,now=()=>Date.now()}={}){
  let booked=new Map(),at=0,timer=0,stopped=false;
  const ok=/^[0-9a-f-]{36}$/i.test(String(restaurantId||''));
  async function refresh(){
    if(!ok||stopped)return booked;
    try{
      const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({restaurantId,action:'occupancy'})});
      const d=await r.json();
      if(d?.ok&&d.booked&&typeof d.booked==='object'){
        booked=new Map(Object.entries(d.booked).map(([loc,m])=>[loc,new Map(Object.entries(m||{}).map(([k,v])=>[k,Number(v)||0]))]));
        at=now();
      }
    }catch{/* sin conexión: se queda la última */}
    if(every&&!stopped){clearTimeout(timer);timer=setTimeout(refresh,every)}
    return booked;
  }
  return {booked:()=>booked,refresh,updatedAt:()=>at,stop(){stopped=true;clearTimeout(timer)}};
}
