/* Adaptador HTTP para las funciones de Vercel (api/billing/*.js).
   Apagado por defecto: sin BILLING_ENABLED=1, sin clave de Stripe o sin almacenamiento duradero
   responde 503 y no llama a Stripe. En Preview solo admite claves de prueba; en Production exige
   además BILLING_ALLOW_PRODUCTION=1 (no se activa desde aquí).

   Quién puede contratar: un usuario de Supabase Auth (el mismo inicio de sesión del Studio con
   ?cloud=1) que sea DUEÑO del restaurante (restaurant_projects.owner_id). El navegador manda su
   token en Authorization; el servidor lo valida con Supabase. Con BILLING_REQUIRE_MFA=1 exige
   además segundo factor (aal2). Los secretos solo se leen de process.env. */
import {stripeRest,verifyWebhook} from './stripe-rest.mjs';
import {billingService} from './billing.mjs';
import {supabaseBillingStore,supabaseUser} from './billing-store-supabase.mjs';

const env=k=>process.env[k];
const supaUrl=()=>env('SUPABASE_URL')||env('RESTAURANT_SANDBOX_URL');
function gate(){
  if(env('BILLING_ENABLED')!=='1')return 'facturación desactivada';
  if(env('VERCEL_ENV')==='production'&&env('BILLING_ALLOW_PRODUCTION')!=='1')return 'facturación no autorizada en producción';
  const k=env('STRIPE_SECRET_KEY')||'';
  if(!/^(sk|rk)_(test|live)_/.test(k))return 'clave de Stripe no configurada';
  if(env('VERCEL_ENV')!=='production'&&!/^(sk|rk)_test_/.test(k))return 'en Preview solo se admiten claves de prueba';
  if(!/^https:\/\//.test(env('PUBLIC_BASE_URL')||''))return 'PUBLIC_BASE_URL no configurada';
  return null;
}
/* almacenamiento duradero: Supabase si hay URL y clave secreta; si no, ninguno (503). Sustituible en pruebas. */
export let storeFactory=()=>{try{return supaUrl()&&env('SUPABASE_SECRET_KEY')?supabaseBillingStore({url:supaUrl(),secretKey:env('SUPABASE_SECRET_KEY')}):null}catch{return null}};
export const setStoreFactory=f=>{storeFactory=f};
export let userResolver=h=>supabaseUser(h,{url:supaUrl(),apikey:env('RESTAURANT_SANDBOX_PUBLISHABLE_KEY')||env('SUPABASE_PUBLISHABLE_KEY')});
export const setUserResolver=f=>{userResolver=f};

const send=(res,r)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
  res.statusCode=r.status===303?200:(r.status||200);
  res.end(JSON.stringify({ok:r.status<400,...(r.location?{url:r.location}:{}),...(r.error?{error:r.error}:{}),...(r.detail?{detail:r.detail}:{})}))};
const readRaw=req=>new Promise((ok,ko)=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>ok(Buffer.concat(c)));req.on('error',ko)});
const json=raw=>{try{return JSON.parse(raw.toString('utf8')||'{}')}catch{return {}}};

function service(store){
  return billingService({stripe:stripeRest({secretKey:env('STRIPE_SECRET_KEY'),apiVersion:env('STRIPE_API_VERSION')||null}),store,baseUrl:env('PUBLIC_BASE_URL')});
}
/* dueño del restaurante, con su token; devuelve {store,user,restaurantId} o una respuesta de error */
async function owner(req,body){
  const user=await userResolver(req.headers.authorization);
  if(!user)return {err:{status:401,error:'session'}};
  if(env('BILLING_REQUIRE_MFA')==='1'&&user.aal!=='aal2')return {err:{status:403,error:'mfa-required'}};
  const store=storeFactory();if(!store)return {err:{status:503,error:'almacenamiento duradero no configurado'}};
  const rec=await store.getRestaurant(String(body.restaurantId||''));
  if(!rec||rec.ownerId!==user.id)return {err:{status:404,error:'restaurant'}};   /* ajeno o inexistente: misma respuesta */
  return {store,user,restaurantId:rec.id};
}

export async function checkout(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const body=json(await readRaw(req));
  try{
    const o=await owner(req,body);if(o.err)return send(res,o.err);
    return send(res,await service(o.store).startCheckout({restaurantId:o.restaurantId,plan:body.plan,requestKey:body.requestKey,email:o.user.email}));
  }catch{return send(res,{status:502,error:'stripe'})}
}
export async function portal(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const body=json(await readRaw(req));
  try{
    const o=await owner(req,body);if(o.err)return send(res,o.err);
    return send(res,await service(o.store).openPortal({restaurantId:o.restaurantId}));
  }catch{return send(res,{status:502,error:'stripe'})}
}
export async function sync(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const body=json(await readRaw(req));
  try{
    const o=await owner(req,body);if(o.err)return send(res,o.err);
    const r=await service(o.store).syncCheckout({restaurantId:o.restaurantId});
    res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');res.statusCode=r.status;
    return res.end(JSON.stringify({ok:r.status<300,...(r.access?{access:r.access}:{}),...(r.pending?{pending:true}:{}),...(r.error?{error:r.error}:{})}));
  }catch{return send(res,{status:502,error:'stripe'})}
}
export async function webhook(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const store=storeFactory();if(!store)return send(res,{status:503,error:'almacenamiento duradero no configurado'});
  const raw=await readRaw(req);
  let event;
  try{event=verifyWebhook(raw,req.headers['stripe-signature'],env('STRIPE_WEBHOOK_SECRET'))}
  catch(e){
    /* causa sin secretos: qué falló y tamaños, para diagnosticar desde Stripe y los registros de Vercel */
    const code=e.code||'signature';
    console.warn('[billing] webhook rechazado',JSON.stringify({code,bodyBytes:raw.length,hasHeader:!!req.headers['stripe-signature'],secretLen:String(env('STRIPE_WEBHOOK_SECRET')||'').trim().length}));
    return send(res,{status:400,error:'signature',detail:code});
  }
  try{
    const obj=event.data?.object;
    if(obj?.metadata?.domain_order||obj?.parent?.subscription_details?.metadata?.domain_order||
       obj?.subscription_details?.metadata?.domain_order){
      const {domainWebhook}=await import('./domains/webhook.mjs');
      const handled=await domainWebhook(event,process.env);
      if(handled)return send(res,handled);
    }
    return send(res,await service(store).handleEvent(event))
  }catch{return send(res,{status:500,error:'retry'})}
}
