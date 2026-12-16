/* Alta rápida de productores desde Google (Places API · New, Text Search). Solo servidor: la clave
   GOOGLE_PLACES_API_KEY no llega al navegador. Devuelve sugerencias que el equipo confirma; no se guardan fotos de
   Google (su licencia exige atribución y no permite copiarlas): la foto la sube el restaurante. */
const FIELDS='places.id,places.displayName,places.formattedAddress,places.addressComponents,places.websiteUri,places.googleMapsUri,places.primaryTypeDisplayName';
const pick=(comps,type)=>(comps||[]).find(c=>(c.types||[]).includes(type))?.longText||'';
export function placesClient({apiKey,fetchImpl=globalThis.fetch}){
  return {
    async search(q){
      const text=String(q||'').trim().slice(0,120);
      if(text.length<3)return {status:422,ok:false,reason:'query'};
      if(!apiKey)return {status:503,ok:false,reason:'places-off'};
      const r=await fetchImpl('https://places.googleapis.com/v1/places:searchText',{method:'POST',
        headers:{'Content-Type':'application/json','X-Goog-Api-Key':apiKey,'X-Goog-FieldMask':FIELDS},
        body:JSON.stringify({textQuery:text,languageCode:'es',regionCode:'ES',pageSize:5})});
      if(!r.ok)return {status:502,ok:false,reason:'google',code:r.status};
      const d=await r.json();
      return {status:200,ok:true,results:(d.places||[]).slice(0,5).map(p=>({placeId:p.id,name:p.displayName?.text||'',address:p.formattedAddress||'',
        zone:pick(p.addressComponents,'locality')||pick(p.addressComponents,'administrative_area_level_2'),
        kind:p.primaryTypeDisplayName?.text||'',website:p.websiteUri||'',maps:p.googleMapsUri||''}))};
    }
  };
}
