/* M01 · registro de fallos en las rutas de cobro (Connect, pago del pedido, webhook de cuentas conectadas).
   Antes se tragaban: la respuesta decía 502 «stripe» y los registros de Vercel no tenían nada (21/12/2026 hubo
   que leer el error en el panel de Stripe). Ahora cada fallo deja UNA línea JSON en console.error.

   Qué se registra:
   · fallo de Stripe: método y ruta de la API (sin query), estado HTTP, type, code, param, el request-id de Stripe
     (para buscarlo en Workbench) y el mensaje de Stripe, recortado y con correos, teléfonos, claves y tokens tapados;
   · cualquier otro fallo (base de datos, red…): solo nombre, estado y código; nunca el mensaje, que puede traer datos.
   Nunca: claves, cabeceras, cuerpos de petición, correos ni teléfonos. La respuesta al cliente no cambia. */
const MAX=300;
export function redact(s){
  return String(s??'')
    .replace(/\b(?:sk|rk|pk)_(?:test|live)_[A-Za-z0-9]+/g,'[clave]')
    .replace(/\bwhsec_[A-Za-z0-9_]+/g,'[secreto]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi,'Bearer [token]')
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,'[token]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,'[correo]')
    .replace(/\+?\d[\d\s().-]{6,}\d/g,'[número]')
    .slice(0,MAX);
}
const short=v=>v==null?undefined:String(v).slice(0,120);
export function failureRecord(route,err,context={}){
  const e=err||{};
  const base={at:'restaurant-studio',route,restaurantId:short(context.restaurantId),action:short(context.action)};
  if(e.stripe)return {...base,kind:'stripe',op:short(e.op),status:e.status,type:short(e.type),code:short(e.code),
    param:short(e.param),requestId:short(e.requestId),message:redact(e.message)};
  return {...base,kind:'other',name:short(e.name),status:typeof e.status==='number'?e.status:undefined,code:short(e.code)};
}
export let sink=line=>console.error(line);
export const setSink=f=>{sink=f};
export function logFailure(route,err,context){
  try{sink(JSON.stringify(failureRecord(route,err,context)))}catch{}
}
