/* Rutas públicas de compra (ficha 05): POST /api/quotes y POST /api/orders.
   Apagadas por defecto: sin COMMERCE_ENABLED=1 o sin Supabase del servidor responden 503 y no tocan nada.
   En Production exigen además COMMERCE_ALLOW_PRODUCTION=1 (no se activa desde aquí).
   El cliente es un visitante sin cuenta: el restaurante va en el cuerpo y solo se vende su versión PUBLICADA.
   Los importes nunca se leen del cuerpo. Los avisos del proveedor de pago llegan con Connect (ficha 41). */
import {quotesService} from './quotes.mjs';
import {ordersService,rpcSupabase} from './orders.mjs';

const env=k=>process.env[k];
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function gate(){
  if(env('COMMERCE_ENABLED')!=='1')return 'compra desactivada';
  if(env('VERCEL_ENV')==='production'&&env('COMMERCE_ALLOW_PRODUCTION')!=='1')return 'compra no autorizada en producción';
  return null;
}
export let rpcFactory=()=>{const url=env('SUPABASE_URL')||env('RESTAURANT_SANDBOX_URL');const key=env('SUPABASE_SECRET_KEY');
  try{return url&&key?rpcSupabase({url,secretKey:key}):null}catch{return null}};
export const setRpcFactory=f=>{rpcFactory=f};

const send=(res,r)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');res.statusCode=r?.status||500;res.end(JSON.stringify(r))};
const MAX=32*1024;   /* un presupuesto no necesita más */
const readJson=req=>new Promise(ok=>{let n=0;const c=[];
  req.on('data',d=>{n+=d.length;if(n<=MAX)c.push(d)});req.on('end',()=>{if(n>MAX)return ok({__tooLarge:true});try{ok(JSON.parse(Buffer.concat(c).toString('utf8')||'{}'))}catch{ok(null)}});req.on('error',()=>ok(null))});

async function prepare(req,res){
  if(req.method!=='POST'){send(res,{status:405,ok:false,reason:'method'});return null}
  const g=gate();if(g){send(res,{status:503,ok:false,reason:g});return null}
  const rpc=rpcFactory();if(!rpc){send(res,{status:503,ok:false,reason:'almacenamiento no configurado'});return null}
  const body=await readJson(req);
  if(body?.__tooLarge){send(res,{status:413,ok:false,reason:'too-large'});return null}
  if(!body||typeof body!=='object'){send(res,{status:400,ok:false,reason:'body'});return null}
  if(!UUID.test(String(body.restaurantId||''))){send(res,{status:422,ok:false,reason:'restaurant'});return null}
  return {rpc,body};
}

/* POST /api/quotes  {restaurantId, action:'create', ...solicitud}  |  {restaurantId, action:'confirm', quoteId, accept} */
export async function quotes(req,res){
  const p=await prepare(req,res);if(!p)return;
  try{
    const s=quotesService({rpc:p.rpc,restaurantId:p.body.restaurantId});
    if(p.body.action==='confirm')return send(res,await s.confirm(String(p.body.quoteId||''),{accept:String(p.body.accept||'')}));
    return send(res,await s.create(p.body));
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}

/* POST /api/orders  {restaurantId, quoteId, lines, contact} · cabecera Idempotency-Key */
export async function orders(req,res){
  const p=await prepare(req,res);if(!p)return;
  const secret=env('ORDERS_WEBHOOK_SECRET'),account=env('ORDERS_PAYMENT_ACCOUNT');
  if(!secret||!account)return send(res,{status:503,ok:false,reason:'pago no configurado'});
  try{
    const s=ordersService({rpc:p.rpc,secret,account,restaurantId:p.body.restaurantId});
    const {quoteId,lines,contact}=p.body;
    return send(res,await s.create({quoteId},{idempotencyKey:req.headers['idempotency-key'],body:{lines,contact}}));
  }catch{return send(res,{status:502,ok:false,reason:'retry'})}
}
