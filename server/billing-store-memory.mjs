/* Contrato del almacenamiento de facturación + adaptador EN MEMORIA (solo pruebas).
   En Vercel la memoria no dura entre invocaciones: las rutas exigen un almacenamiento duradero
   (Supabase, ficha 05) y responden 503 sin él. El SQL candidato está en
   supabase/candidates/billing-saas.sql (sin aplicar).

   getRestaurant(id)            → {id, billing?} | null
   getOp(key) / putOp(op)       → operación con sus parámetros y su resultado
   latestCheckoutOp(id)         → último Checkout con resultado de ese restaurante
   isProcessed(eventId)         → boolean
   applyBilling(id,snap,eventId) → guarda el estado y marca el evento en la MISMA transacción */
export function memoryBillingStore(seed=[]){
  const restaurants=new Map(seed.map(r=>[r.id,structuredClone(r)])),ops=new Map(),events=new Set();
  return {
    async getRestaurant(id){const r=restaurants.get(id);return r?structuredClone(r):null},
    async getOp(key){const o=ops.get(key);return o?structuredClone(o):null},
    async putOp(op){ops.set(op.key,structuredClone({...op,at:ops.get(op.key)?.at??ops.size}))},
    async latestCheckoutOp(id){const l=[...ops.values()].filter(o=>o.restaurantId===id&&o.key.startsWith('checkout:')&&o.result).sort((a,b)=>b.at-a.at)[0];return l?structuredClone(l):null},
    async isProcessed(id){return events.has(id)},
    async applyBilling(id,snap,eventId){
      const r=restaurants.get(id);if(!r)throw new Error('restaurant');
      r.billing={...(r.billing||{}),...snap,updatedBy:eventId};events.add(eventId);
    },
    _ops:()=>[...ops.values()]
  };
}
