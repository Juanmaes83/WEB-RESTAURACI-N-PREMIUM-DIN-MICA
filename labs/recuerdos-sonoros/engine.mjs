import {foto} from '../comun/conexion.mjs';
export function timeline(memories,restaurantId){
 if(!restaurantId||!Array.isArray(memories))return [];
 return memories.filter(m=>m?.restaurantId===restaurantId&&m.consent===true&&
   !m.deleted&&!m.withdrawn&&m.id&&m.es&&m.en&&m.place&&foto(m.image)&&Number.isFinite(Date.parse(m.capturedAt)))
   .sort((a,b)=>Date.parse(b.capturedAt)-Date.parse(a.capturedAt));
}
