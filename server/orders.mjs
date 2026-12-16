/* FS11 en el servidor (ficha 05): mismo contrato que commerce/orders.mjs, persistido en Postgres.
   La lógica de estados vive en funciones SQL transaccionales (supabase/migrations/20261216160000_orders_fs11.sql);
   aquí solo: Idempotency-Key + resumen canónico del cuerpo, y verificación de la firma del aviso sobre el
   cuerpo ORIGINAL (HMAC-SHA256 de `t.cuerpo`, ±5 min, tiempo constante) ANTES de tocar la base.

   rpc(nombre, argumentos) → jsonb. En Vercel: PostgREST de Supabase con la clave secreta (rpcSupabase).
   En las pruebas: Postgres real en memoria (PGlite). Nunca se acepta un importe del navegador:
   sale del presupuesto confirmado en el servidor (order_quotes, FS10). */
import {sign} from '../commerce/orders.mjs';

const text=v=>String(v??'').trim();
const stable=v=>Array.isArray(v)?`[${v.map(stable).join(',')}]`:v&&typeof v==='object'?`{${Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')}}`:JSON.stringify(v??null);
const same=(a,b)=>{if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
const iso=ms=>ms==null?null:new Date(ms).toISOString();

export function ordersService({rpc,secret,account,restaurantId,now=null,toleranceMs=5*60000}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  const clock=()=>now?now():Date.now();
  const at=()=>now?iso(now()):null;               /* en producción la hora la pone Postgres */
  return {
    /* POST /api/orders · solo la referencia del presupuesto confirmado y los datos mínimos */
    async create({quoteId},{idempotencyKey,body={}}={}){
      const key=text(idempotencyKey);if(!key)return {status:400,ok:false,reason:'idempotency-key'};
      const lines=(Array.isArray(body.lines)?body.lines:[]).map(l=>({id:text(l?.id),qty:l?.qty|0}));
      return rpc('orders_create',{p_restaurant:restaurantId,p_key:key.slice(0,200),p_digest:stable({q:text(quoteId),b:body}),
        p_quote:text(quoteId),p_lines:lines,p_now:at()});
    },
    /* POST /api/payments/events · rawBody tal cual llegó · header "t=…,v1=…" */
    async event(rawBody,header){
      if(!secret||!account)return {status:503,ok:false,reason:'pago no configurado'};
      const h=Object.fromEntries(text(header).split(',').map(p=>p.split('=').map(text)));
      const t=+h.t;
      if(!Number.isFinite(t)||!h.v1)return {status:400,ok:false,reason:'signature'};
      if(Math.abs(clock()-t)>toleranceMs)return {status:400,ok:false,reason:'stale'};
      if(!same(await sign(secret,t,rawBody),h.v1))return {status:400,ok:false,reason:'signature'};
      let ev;try{ev=JSON.parse(rawBody)}catch{return {status:400,ok:false,reason:'body'}}
      if(!ev||typeof ev!=='object'||!text(ev.id))return {status:400,ok:false,reason:'body'};
      return rpc('orders_apply_event',{p_account:account,p_event:ev,p_now:at()});
    },
    returned:ref=>rpc('orders_returned',{p_ref:text(ref)}),
    cancel:ref=>rpc('orders_cancel',{p_ref:text(ref),p_now:at()}),
    history:ref=>rpc('orders_history',{p_ref:text(ref)}),
    outbox:()=>rpc('orders_outbox',{p_restaurant:restaurantId})
  };
}

/* rpc por PostgREST (Vercel → Supabase) con la clave secreta del servidor; nunca va al navegador */
export function rpcSupabase({url,secretKey,fetchImpl=globalThis.fetch}){
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(String(url||'')))throw new Error('URL de Supabase no válida');
  if(!secretKey)throw new Error('SUPABASE_SECRET_KEY no configurada');
  const auth=String(secretKey).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${secretKey}`};
  return async(name,args)=>{
    const r=await fetchImpl(`${url}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:secretKey,...auth,'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(Object.entries(args).filter(([,v])=>v!==null)))});
    const raw=await r.text();
    if(!r.ok){const e=new Error(`Supabase ${r.status}`);e.status=r.status;throw e}
    return raw?JSON.parse(raw):null;
  };
}
