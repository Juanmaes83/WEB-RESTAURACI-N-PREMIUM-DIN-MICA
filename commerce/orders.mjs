/* FS11 · Pago y alta de la orden — CONTRATO y ADAPTADOR EN MEMORIA (sin red, sin dinero).

   El alta real (POST /api/orders) y los avisos del proveedor (POST /api/payments/events) van en
   el servidor y dependen de las fichas 05 (servidor), 41 (pagos), 45, 56 y 60. Este módulo fija
   qué deben cumplir, para probar la API contra lo mismo (docs/FOOD-STUDIO.md, FS11 y §9):

   · Pantalla de pago alojada por el proveedor: aquí nunca hay números de tarjeta.
   · Idempotency-Key: misma clave y mismo cuerpo → misma orden; misma clave y otro cuerpo → 409.
   · Avisos firmados: se verifica el cuerpo ORIGINAL, la firma (HMAC-SHA256 de `t.cuerpo`), la
     fecha (±5 min) y la cuenta ANTES de tocar nada. Un aviso repetido no repite el efecto.
   · Volver del navegador a la página de «éxito» no acredita el pago: solo el aviso firmado.
   · Pago y preparación son estados separados. Solo un pago confirmado, con la orden vigente y
     las unidades disponibles, emite UN evento de preparación (outbox). Si hay cobro sin plaza
     (caducada, cancelada o última unidad ya vendida), la orden va a conciliación y NO a cocina.
   · Cada transición queda registrada como evidencia. Un reembolso no se da por hecho al cancelar.

   Pago:        pending → authorized → captured → partially_refunded | refunded ; pending → failed
   Preparación: none → pending (solo con captured) ; conciliation (cobro sin plaza) */

const text=v=>String(v??'').trim();
const enc=new TextEncoder();
const hex=buf=>[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
/* JSON canónico (claves ordenadas en todos los niveles) para comparar cuerpos */
const stable=v=>Array.isArray(v)?`[${v.map(stable).join(',')}]`:v&&typeof v==='object'?`{${Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')}}`:JSON.stringify(v??null);

export async function sign(secret,t,rawBody){
  const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,enc.encode(`${t}.${rawBody}`)));
}
/* comparación en tiempo constante */
const same=(a,b)=>{if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};

/* stock: Map itemId → unidades (solo para artículos limitados; los demás no aparecen) */
export function memoryOrders({secret,account,now=()=>Date.now(),stock=new Map(),toleranceMs=5*60000,ids=null}){
  if(!secret||!account)throw new Error('secret y account requeridos');
  const orders=new Map(),byKey=new Map(),attempts=new Map(),events=new Set(),outbox=[],log=[];
  let seq=0;const id=p=>(ids?ids(p):`${p}_${(++seq).toString(36)}${Math.random().toString(36).slice(2,8)}`);
  const note=(order,what,extra={})=>{const e={at:new Date(now()).toISOString(),order:order.id,what,...extra};order.history.push(e);log.push(e)};
  const view=o=>structuredClone({ref:o.ref,payment:o.payment,preparation:o.preparation,amountMinor:o.amountMinor,refundedMinor:o.refundedMinor,currency:o.currency,lines:o.lines});

  return {
    /* POST /api/orders · confirmation: resultado 200 de FS10 · body: datos mínimos */
    create(confirmation,{idempotencyKey,body={}}={}){
      const key=text(idempotencyKey);if(!key)return {status:400,ok:false,reason:'idempotency-key'};
      const digest=stable({q:confirmation?.confirmation?.quoteId,b:body});
      if(byKey.has(key)){const k=byKey.get(key);return k.digest===digest?{status:200,ok:true,repeat:true,order:view(orders.get(k.id)),attempt:structuredClone(attempts.get(orders.get(k.id).attemptId))}:{status:409,ok:false,reason:'idempotency-conflict'}}
      const c=confirmation?.confirmation;
      if(!confirmation?.ok||!c?.quoteId||!Number.isInteger(c.totalMinor))return {status:422,ok:false,reason:'quote'};
      const o={id:id('ord'),ref:id('R').toUpperCase(),quoteId:c.quoteId,amountMinor:c.totalMinor,currency:c.currency,refundedMinor:0,
        lines:(body.lines||[]).map(l=>({id:text(l.id),qty:l.qty|0})),expiresAt:now()+15*60000,cancelled:false,
        payment:'pending',preparation:'none',history:[]};
      const a={id:id('pay'),orderId:o.id,amountMinor:o.amountMinor,currency:o.currency,status:'pending',hosted:true};
      o.attemptId=a.id;orders.set(o.id,o);attempts.set(a.id,a);byKey.set(key,{id:o.id,digest});
      note(o,'created',{amountMinor:o.amountMinor});
      return {status:201,ok:true,order:view(o),attempt:structuredClone(a)};
    },
    /* POST /api/payments/events · rawBody tal cual llegó · header: "t=…,v1=…" */
    async event(rawBody,header){
      const h=Object.fromEntries(text(header).split(',').map(p=>p.split('=').map(text)));
      const t=+h.t;
      if(!Number.isFinite(t)||!h.v1)return {status:400,ok:false,reason:'signature'};
      if(Math.abs(now()-t)>toleranceMs)return {status:400,ok:false,reason:'stale'};
      if(!same(await sign(secret,t,rawBody),h.v1))return {status:400,ok:false,reason:'signature'};
      let ev;try{ev=JSON.parse(rawBody)}catch{return {status:400,ok:false,reason:'body'}}
      if(ev.account!==account)return {status:400,ok:false,reason:'account'};
      const evKey=`${ev.account}|${ev.id}`;
      if(events.has(evKey))return {status:200,ok:true,duplicate:true};
      const a=attempts.get(ev.attemptId);if(!a)return {status:404,ok:false,reason:'attempt'};
      const o=orders.get(a.orderId);
      if(ev.currency!==a.currency)return {status:422,ok:false,reason:'currency'};
      events.add(evKey);
      switch(ev.type){
        case 'payment.authorized':if(o.payment==='pending'){o.payment=a.status='authorized';note(o,'authorized')}break;
        case 'payment.failed':if(['pending','authorized'].includes(o.payment)){o.payment=a.status='failed';note(o,'failed',{reason:text(ev.reason)})}break;
        case 'payment.captured':{
          if(ev.amountMinor!==a.amountMinor){note(o,'amount-mismatch',{got:ev.amountMinor});o.preparation='conciliation';break}
          if(['captured','partially_refunded','refunded'].includes(o.payment))break;
          o.payment=a.status='captured';note(o,'captured');
          /* ¿plaza? orden vigente, no cancelada y unidades disponibles */
          const short=o.lines.filter(l=>stock.has(l.id)&&stock.get(l.id)<l.qty);
          if(now()>o.expiresAt||o.cancelled||short.length){
            o.preparation='conciliation';note(o,'conciliation',{why:o.cancelled?'cancelled':now()>o.expiresAt?'expired':'stock',items:short.map(l=>l.id)});break}
          o.lines.forEach(l=>{if(stock.has(l.id))stock.set(l.id,stock.get(l.id)-l.qty)});
          o.preparation='pending';outbox.push({type:'prepare',orderId:o.id,ref:o.ref});note(o,'to-kitchen');break}
        case 'refund.succeeded':{
          const amt=ev.amountMinor|0;
          if(amt<=0||o.refundedMinor+amt>o.amountMinor){note(o,'refund-rejected',{amt});return {status:422,ok:false,reason:'refund-amount'}}
          o.refundedMinor+=amt;o.payment=a.status=o.refundedMinor===o.amountMinor?'refunded':'partially_refunded';note(o,'refunded',{amt});break}
        default:note(o,'ignored',{type:text(ev.type)});
      }
      return {status:200,ok:true,order:view(o)};
    },
    /* la página de «éxito» del navegador: solo consulta, no cambia nada */
    returned:ref=>{const o=[...orders.values()].find(x=>x.ref===ref);return o?view(o):null},
    cancel(ref){const o=[...orders.values()].find(x=>x.ref===ref);if(!o)return null;o.cancelled=true;note(o,'cancelled');return view(o)},
    outbox:()=>structuredClone(outbox),
    history:ref=>{const o=[...orders.values()].find(x=>x.ref===ref);return o?structuredClone(o.history):null},
    log:()=>structuredClone(log)
  };
}
