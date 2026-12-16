/* Almacenamiento de facturación en Supabase (PostgREST), SIN dependencias.
   Tablas de supabase/migrations/20261216130000_billing_saas.sql. Usa la clave secreta del
   servidor (SUPABASE_SECRET_KEY: `sb_secret_…` o la `service_role` antigua); nunca va al navegador.
   Mismo contrato que server/billing-store-memory.mjs. */
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function supabaseBillingStore({url,secretKey,fetchImpl=globalThis.fetch}){
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(String(url||'')))throw new Error('URL de Supabase no válida');
  if(!secretKey)throw new Error('SUPABASE_SECRET_KEY no configurada');
  /* las claves nuevas sb_secret_ van solo en apikey; la service_role antigua (JWT) también en Authorization */
  const headers=extra=>({apikey:secretKey,...(String(secretKey).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${secretKey}`}),...extra});
  const call=async(method,path,body,extra={})=>{
    const r=await fetchImpl(url+path,{method,headers:headers({...(body?{'Content-Type':'application/json'}:{}),...extra}),body:body?JSON.stringify(body):undefined});
    const text=await r.text();const data=text?JSON.parse(text):null;
    if(!r.ok){const e=new Error(`Supabase ${r.status}`);e.status=r.status;e.code=data?.code;throw e}
    return data;
  };
  const q=v=>encodeURIComponent(String(v));
  const camel=b=>b&&{customerId:b.customer_id,subscriptionId:b.subscription_id,status:b.status,access:b.access,plan:b.plan,
    priceId:b.price_id,trialEnd:b.trial_end,cancelAtPeriodEnd:b.cancel_at_period_end};
  return {
    async getRestaurant(id){
      if(!UUID.test(String(id)))return null;
      const [p]=await call('GET',`/rest/v1/restaurant_projects?select=id,owner_id&id=eq.${q(id)}`);
      if(!p)return null;
      const [b]=await call('GET',`/rest/v1/billing_restaurants?select=*&restaurant_id=eq.${q(id)}`);
      return {id:p.id,ownerId:p.owner_id,...(b?{billing:camel(b)}:{})};
    },
    async getOp(key){const [o]=await call('GET',`/rest/v1/billing_operations?select=*&op_key=eq.${q(key)}`);
      return o?{key:o.op_key,restaurantId:o.restaurant_id,params:o.params,...(o.result?{result:o.result}:{})}:null},
    async putOp(op){await call('POST','/rest/v1/billing_operations?on_conflict=op_key',
      {op_key:op.key,restaurant_id:op.restaurantId,params:op.params,result:op.result??null},{Prefer:'resolution=merge-duplicates,return=minimal'})},
    async latestCheckoutOp(id){
      if(!UUID.test(String(id)))return null;
      const [o]=await call('GET',`/rest/v1/billing_operations?select=*&restaurant_id=eq.${q(id)}&op_key=like.checkout%3A*&result=not.is.null&order=created_at.desc&limit=1`);
      return o?{key:o.op_key,restaurantId:o.restaurant_id,params:o.params,result:o.result}:null},
    async isProcessed(id){const r=await call('GET',`/rest/v1/billing_stripe_events?select=event_id&event_id=eq.${q(id)}`);return r.length>0},
    async applyBilling(id,snap,eventId){
      try{await call('POST','/rest/v1/rpc/billing_apply',{p_restaurant:id,p_snapshot:snap,p_event:eventId})}
      catch(e){if(e.code==='23505')return;throw e}                       /* evento ya aplicado: no hay nada que hacer */
    }
  };
}

/* usuario de Supabase a partir del token del navegador (lo valida Supabase Auth) */
export async function supabaseUser(authorization,{url,apikey,fetchImpl=globalThis.fetch}){
  const m=/^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(String(authorization||''));if(!m||!url||!apikey)return null;
  const r=await fetchImpl(url+'/auth/v1/user',{headers:{apikey,Authorization:`Bearer ${m[1]}`}});
  if(!r.ok)return null;
  const u=await r.json().catch(()=>null);if(!u?.id||u.is_anonymous)return null;
  let aal='aal1';try{aal=JSON.parse(Buffer.from(m[1].split('.')[1],'base64url').toString()).aal||'aal1'}catch{}   /* el token ya lo validó Supabase */
  return {id:u.id,email:u.email||null,emailVerified:!!u.email_confirmed_at,aal};
}
