/* M08 · Mesa que pide ayuda (en rama, sin fusionar).
   POST /api/quotes {restaurantId, action:'call', code, kind:'camarero'|'cuenta'} → aviso creado o el abierto.
   POST /api/quotes {restaurantId, action:'table', code} → avisos abiertos de esa mesa (para el móvil).
   Sin datos del cliente; un aviso abierto por mesa y tipo (lo garantiza la base). */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CODE=/^[0-9a-f]{16}$/;
export const KINDS=Object.freeze(['camarero','cuenta']);

export function tableService({rpc}){
  const bad=(code,restaurantId)=>!CODE.test(String(code||''))?'code':!UUID.test(String(restaurantId||''))?'restaurant':'';
  return {
    async call(code,restaurantId,kind){
      const b=bad(code,restaurantId);if(b)return {status:422,ok:false,reason:b};
      if(!KINDS.includes(kind))return {status:422,ok:false,reason:'kind'};
      const r=await rpc('restaurant_table_call',{p_code:code,p_restaurant:restaurantId,p_kind:kind});
      if(!r)return {status:404,ok:false,reason:'unknown'};
      return {status:r.fresh?201:200,ok:true,call:{kind:r.kind,status:r.status,fresh:!!r.fresh,reminded:!!r.reminded,waitingSeconds:r.waitingSeconds},label:r.label};
    },
    async table(code,restaurantId){
      const b=bad(code,restaurantId);if(b)return {status:422,ok:false,reason:b};
      const r=await rpc('restaurant_table_status',{p_code:code,p_restaurant:restaurantId});
      if(!r)return {status:404,ok:false,reason:'unknown'};
      return {status:200,ok:true,label:r.label,calls:(r.calls||[]).map(c=>({kind:c.kind,status:c.status,waitingSeconds:c.waitingSeconds}))};
    }
  };
}
