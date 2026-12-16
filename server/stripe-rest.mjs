/* Cliente REST mínimo de Stripe, SIN dependencias (el repositorio no tiene package.json y
   desplegar en Vercel no debe cambiar por esto). Cubre solo lo que usa server/billing.mjs. Acepta claves secretas (sk_) y restringidas (rk_).
   Se puede sustituir por el SDK oficial (`stripe` en npm) sin tocar billing.mjs: misma forma.

   · La clave secreta se lee de la configuración del servidor (STRIPE_SECRET_KEY); nunca va al
     navegador ni a los registros.
   · Cada escritura lleva Idempotency-Key cuando la operación la tiene.
   · verifyWebhook() sigue el esquema documentado de Stripe-Signature: HMAC-SHA256 de
     `${t}.${cuerpo}` con el secreto del endpoint, comparación en tiempo constante y tolerancia
     de 300 s, sobre el CUERPO ORIGINAL (sin parsear). */
import {createHmac,timingSafeEqual} from 'node:crypto';

const API='https://api.stripe.com';

/* application/x-www-form-urlencoded con objetos y listas anidados, como espera Stripe */
export function formEncode(obj,prefix=''){
  const out=[];
  const put=(k,v)=>{
    if(v===undefined||v===null)return;
    if(Array.isArray(v))v.forEach((x,i)=>put(`${k}[${i}]`,x));
    else if(typeof v==='object')Object.entries(v).forEach(([kk,vv])=>put(`${k}[${kk}]`,vv));
    else out.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  };
  Object.entries(obj||{}).forEach(([k,v])=>put(prefix?`${prefix}[${k}]`:k,v));
  return out.join('&');
}

/* apiVersion: STRIPE_API_VERSION si se configura; si no, la versión por defecto de la cuenta */
export function stripeRest({secretKey,fetchImpl=globalThis.fetch,apiVersion=null}){
  if(!/^(sk|rk)_(test|live)_/.test(String(secretKey||'')))throw new Error('STRIPE_SECRET_KEY no configurada');
  const call=async(method,path,params,{idempotencyKey}={})=>{
    const headers={Authorization:`Bearer ${secretKey}`};if(apiVersion)headers['Stripe-Version']=apiVersion;
    let url=API+path,body;
    if(method==='GET'){const q=formEncode(params);if(q)url+='?'+q}
    else{headers['Content-Type']='application/x-www-form-urlencoded';body=formEncode(params);if(idempotencyKey)headers['Idempotency-Key']=idempotencyKey}
    const r=await fetchImpl(url,{method,headers,body});
    const data=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error(data?.error?.message||`Stripe ${r.status}`);e.status=r.status;e.type=data?.error?.type;e.code=data?.error?.code;throw e}
    return data;
  };
  const id=v=>encodeURIComponent(String(v));
  return {
    products:{retrieve:p=>call('GET',`/v1/products/${id(p)}`)},
    checkout:{sessions:{create:(p,o)=>call('POST','/v1/checkout/sessions',p,o),retrieve:(s,p)=>call('GET',`/v1/checkout/sessions/${id(s)}`,p)}},
    subscriptions:{retrieve:(s,p)=>call('GET',`/v1/subscriptions/${id(s)}`,p)},
    billingPortal:{sessions:{create:(p,o)=>call('POST','/v1/billing_portal/sessions',p,o)}}
  };
}

/* devuelve el evento parseado o lanza; now en segundos */
export function verifyWebhook(rawBody,header,secret,{toleranceSec=300,now=()=>Math.floor(Date.now()/1000)}={}){
  secret=String(secret||'').trim();                                   /* un espacio pegado sin querer no rompe la firma */
  if(!secret)throw Object.assign(new Error('STRIPE_WEBHOOK_SECRET no configurada'),{code:'secret-missing'});
  if(!secret.startsWith('whsec_'))throw Object.assign(new Error('STRIPE_WEBHOOK_SECRET no empieza por whsec_'),{code:'secret-format'});
  const parts=String(header||'').split(',').map(p=>p.split('=')).filter(p=>p.length===2);
  const t=Number(parts.find(([k])=>k==='t')?.[1]);
  const sigs=parts.filter(([k])=>k==='v1').map(([,v])=>v);
  if(!Number.isFinite(t)||!sigs.length)throw Object.assign(new Error('firma ausente'),{status:400,code:'signature-missing'});
  if(Math.abs(now()-t)>toleranceSec)throw Object.assign(new Error('firma caducada'),{status:400,code:'signature-expired'});
  const raw=Buffer.isBuffer(rawBody)?rawBody.toString('utf8'):String(rawBody);
  if(!raw)throw Object.assign(new Error('cuerpo vacío'),{status:400,code:'body-empty'});
  const expected=Buffer.from(createHmac('sha256',secret).update(`${t}.${raw}`).digest('hex'));
  if(!sigs.some(s=>{const b=Buffer.from(s);return b.length===expected.length&&timingSafeEqual(b,expected)}))throw Object.assign(new Error('firma no válida'),{status:400,code:'signature-mismatch'});
  return JSON.parse(raw);
}
/* solo para pruebas: genera la cabecera como lo haría Stripe */
export function signForTest(rawBody,secret,t=Math.floor(Date.now()/1000)){
  return `t=${t},v1=${createHmac('sha256',secret).update(`${t}.${rawBody}`).digest('hex')}`;
}
