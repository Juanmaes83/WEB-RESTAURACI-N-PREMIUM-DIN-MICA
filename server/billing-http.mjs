/* Adaptador HTTP para las funciones de Vercel (api/billing/*.js).
   Apagado por defecto: sin BILLING_ENABLED=1, sin claves o sin almacenamiento duradero responde
   503 y no llama a Stripe. En Production además exige BILLING_ALLOW_PRODUCTION=1 (no se activa
   desde aquí). Los secretos solo se leen de process.env y nunca se devuelven ni se registran. */
import {stripeRest,verifyWebhook} from './stripe-rest.mjs';
import {billingService} from './billing.mjs';
import {readSession,canManageBilling} from './session.mjs';

const env=k=>process.env[k];
function gate(){
  if(env('BILLING_ENABLED')!=='1')return 'facturación desactivada';
  if(env('VERCEL_ENV')==='production'&&env('BILLING_ALLOW_PRODUCTION')!=='1')return 'facturación no autorizada en producción';
  const k=env('STRIPE_SECRET_KEY')||'';
  if(!/^(sk|rk)_(test|live)_/.test(k))return 'clave de Stripe no configurada';
  /* fuera de Production solo claves de prueba: Preview nunca mueve dinero real */
  if(env('VERCEL_ENV')!=='production'&&!/^(sk|rk)_test_/.test(k))return 'en Preview solo se admiten claves de prueba';
  return null;
}
/* almacenamiento duradero: llega con la ficha 05 (Supabase). Hasta entonces, ninguno. */
export let storeFactory=()=>null;
export const setStoreFactory=f=>{storeFactory=f};

const send=(res,r)=>{res.setHeader('Cache-Control','no-store');
  if(r.status===303&&r.location){res.statusCode=303;res.setHeader('Location',r.location);return res.end()}
  res.statusCode=r.status||200;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({ok:r.status<400,...(r.error?{error:r.error}:{})}))};
const readRaw=req=>new Promise((ok,ko)=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>ok(Buffer.concat(c)));req.on('error',ko)});
const form=raw=>Object.fromEntries(new URLSearchParams(raw.toString('utf8')));

function service(){
  const store=storeFactory();if(!store)return {error:'almacenamiento duradero no configurado'};
  return {svc:billingService({stripe:stripeRest({secretKey:env('STRIPE_SECRET_KEY'),apiVersion:env('STRIPE_API_VERSION')||null}),store,baseUrl:env('PUBLIC_BASE_URL')})};
}

export async function checkout(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const s=readSession(req.headers.cookie,env('SESSION_SECRET'));
  if(!canManageBilling(s))return send(res,{status:401,error:'session'});
  const {svc,error}=service();if(error)return send(res,{status:503,error});
  const body=form(await readRaw(req));            /* formulario HTML: la respuesta es una redirección 303 a Checkout */
  try{return send(res,await svc.startCheckout({restaurantId:s.restaurantId,plan:body.plan,requestKey:body.request_key,email:s.email}))}
  catch(e){return send(res,{status:502,error:'stripe'})}
}
export async function portal(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const s=readSession(req.headers.cookie,env('SESSION_SECRET'));
  if(!canManageBilling(s))return send(res,{status:401,error:'session'});
  const {svc,error}=service();if(error)return send(res,{status:503,error});
  try{return send(res,await svc.openPortal({restaurantId:s.restaurantId}))}catch{return send(res,{status:502,error:'stripe'})}
}
export async function webhook(req,res){
  if(req.method!=='POST')return send(res,{status:405,error:'method'});
  const g=gate();if(g)return send(res,{status:503,error:g});
  const {svc,error}=service();if(error)return send(res,{status:503,error});
  const raw=await readRaw(req);
  let event;try{event=verifyWebhook(raw,req.headers['stripe-signature'],env('STRIPE_WEBHOOK_SECRET'))}catch{return send(res,{status:400,error:'signature'})}
  try{return send(res,await svc.handleEvent(event))}catch{return send(res,{status:500,error:'retry'})}
}
