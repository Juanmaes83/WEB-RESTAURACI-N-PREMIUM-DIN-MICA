/* FS13 · Seguimiento del cliente — CONTRATO y ADAPTADOR EN MEMORIA (sin red).

   La vista real (GET /api/orders/{id}) va en el servidor y depende de FS12 y de la ficha 05.
   Aquí se fija qué debe cumplir (docs/FOOD-STUDIO.md, FS13 y §9):

   · Identificador legible, hora, resumen histórico, importe y progreso.
   · Recogida termina en «Recogido» y no muestra reparto.
   · Invitado: acceso firmado, revocable y de corta duración. El token no lleva datos
     personales (solo referencia, caducidad y época) y no debe escribirse en registros.
   · Autenticado: se comprueba la propiedad en cada consulta. Un pedido ajeno o inexistente
     responde lo MISMO (404), sin revelar si existe.
   · El pedido guarda copia del nombre y el precio contratados: si cambia la carta, no cambia.
   · Eventos fuera de orden no hacen retroceder el progreso (un «preparando» tardío no
     deshace un «entregado»).
   · Notificaciones externas solo con canal disponible y consentimiento para ese canal.
   · Sin conexión: se muestra la última actualización y se puede reintentar. */

const enc=new TextEncoder();
/* base64url sin Buffer: vale en Node y en el navegador */
export const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const fromB64u=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const STEPS={pickup:['received','accepted','preparing','ready','picked_up'],delivery:['received','accepted','preparing','ready','out_for_delivery','delivered']};
export const LABELS={received:'Recibido',accepted:'Aceptado',preparing:'Preparando',ready:'Listo',picked_up:'Recogido',out_for_delivery:'En reparto',delivered:'Entregado',cancelled:'Cancelado'};
export const steps=mode=>STEPS[mode==='delivery'?'delivery':'pickup'];

/* aplica un estado sin retroceder; cancelado es final; un paso de otra modalidad se ignora */
export function advance(current,next,mode){
  if(current==='cancelled'||current===next)return current;
  if(next==='cancelled')return ['picked_up','delivered'].includes(current)?current:'cancelled';
  const s=steps(mode),a=s.indexOf(current),b=s.indexOf(next);
  return b>a?next:current;
}

/* comparación en tiempo constante */
export const same=(a,b)=>{if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
export async function hmac(secret,data){
  const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return b64u(await crypto.subtle.sign('HMAC',k,enc.encode(data)));
}

export function memoryTracking({secret,now=()=>Date.now(),guestTtlMs=2*3600e3}){
  if(!secret)throw new Error('secret requerido');
  const orders=new Map(),epochs=new Map(),sent=[];
  const notFound={status:404,ok:false,reason:'not-found'};
  const view=o=>({ref:o.ref,createdAt:o.createdAt,mode:o.mode,status:o.status,label:LABELS[o.status],
    progress:o.status==='cancelled'?null:{steps:steps(o.mode).map(s=>({id:s,label:LABELS[s],done:steps(o.mode).indexOf(s)<=steps(o.mode).indexOf(o.status)}))},
    lines:o.lines.map(l=>({name:l.name,qty:l.qty,unitMinor:l.unitMinor})),totalMinor:o.totalMinor,currency:o.currency,
    updatedAt:o.updatedAt});
  return {
    /* copia histórica al alta (nombre y precio contratados) */
    record(o){
      orders.set(o.ref,{ref:o.ref,ownerId:o.ownerId||null,mode:o.mode,createdAt:o.createdAt,status:'received',lastSeq:0,
        lines:(o.lines||[]).map(l=>({name:String(l.name),qty:l.qty|0,unitMinor:l.unitMinor|0})),totalMinor:o.totalMinor|0,currency:o.currency,
        consents:{...(o.consents||{})},updatedAt:new Date(now()).toISOString()});
      epochs.set(o.ref,0);
    },
    event(ref,{seq,status}){
      const o=orders.get(ref);if(!o)return false;
      const next=advance(o.status,status,o.mode);
      if(next!==o.status){o.status=next;o.updatedAt=new Date(now()).toISOString()}
      o.lastSeq=Math.max(o.lastSeq,seq|0);return true;
    },
    async guestToken(ref){
      if(!orders.has(ref))return null;
      const p=b64u(enc.encode(JSON.stringify({r:ref,e:now()+guestTtlMs,v:epochs.get(ref)})));
      return `${p}.${await hmac(secret,p)}`;
    },
    revokeGuest(ref){if(epochs.has(ref))epochs.set(ref,epochs.get(ref)+1)},
    /* access: {kind:'customer', userId} | {token} */
    async view(access,ref){
      const o=orders.get(ref);
      if(access?.token){
        const [p,sig]=String(access.token).split('.');
        if(!p||!sig||!same(sig,await hmac(secret,p)))return notFound;
        let c;try{c=JSON.parse(fromB64u(p))}catch{return notFound}
        if(c.r!==ref||!o||now()>c.e||c.v!==epochs.get(ref))return notFound;
        return {status:200,ok:true,order:view(o)};
      }
      if(access?.kind==='customer'&&o&&o.ownerId&&o.ownerId===access.userId)return {status:200,ok:true,order:view(o)};
      return notFound;
    },
    /* aviso externo: canal disponible + consentimiento para ese canal */
    notify(ref,channel,{available=[]}={}){
      const o=orders.get(ref);if(!o)return {ok:false,reason:'not-found'};
      if(!available.includes(channel))return {ok:false,reason:'channel'};
      if(o.consents[channel]!==true)return {ok:false,reason:'consent'};
      sent.push({ref,channel,status:o.status});return {ok:true};
    },
    sent:()=>structuredClone(sent)
  };
}
/* cliente: guarda la última vista para mostrarla sin conexión, con su hora, y reintenta */
export async function fetchWithFallback(load,cache){
  try{const r=await load();if(r?.ok){cache.last=r.order;cache.at=r.order.updatedAt;cache.offline=false}return {...r,offline:false}}
  catch{cache.offline=true;return cache.last?{ok:true,offline:true,order:cache.last,lastUpdate:cache.at,retry:true}:{ok:false,offline:true,retry:true}}
}
