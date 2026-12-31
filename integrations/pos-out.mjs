/* Pedido web cobrado → lo que se le manda al TPV (29/12/2026, dormido con TPV_ENVIO_TEST). Puro: sin red y sin base.
   · Las líneas van con el código del TPV: el elegido a mano (`mapping.sends`) o, si solo hay uno, el emparejado.
     Sin código, o con dos posibles (barra y terraza), no se adivina: se bloquea y se dice cuál falta.
   · Lo que se manda suma exactamente lo cobrado, o no se manda.
   · Nunca viajan el nombre, el teléfono, el correo ni la dirección del cliente. */
const text=v=>String(v??'').trim(),int=Number.isInteger,own=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
export const ENVIO='envio:reparto';
export const lineKey=l=>(l.kind&&l.kind!=='item'?l.kind+':':'')+text(l.id);
export const jobKey=r=>r.kind==='refund'?`${r.ref}-dev-${r.seq}`:r.ref;

function codeFor(key,mapping){
  if(own(mapping.sends,key)&&text(mapping.sends[key]))return {code:text(mapping.sends[key])};
  const options=Object.entries(mapping.products||{}).filter(([,to])=>to===key).map(([c])=>c).sort();
  return options.length===1?{code:options[0]}:{options};
}

export function buildSale(r,mapping={}){
  const q=r.quote||{},b=q.breakdown||{},missing=[],lines=[],seen=new Set();
  if(r.currency!=='EUR')return {ok:false,reason:'currency'};
  if(!Array.isArray(q.lines)||!q.lines.length)return {ok:false,reason:'lines'};
  const add=(key,name,qty,unitMinor,totalMinor,extra={})=>{
    const c=codeFor(key,mapping);
    if(!c.code){if(!seen.has(key)){seen.add(key);missing.push({key,name,options:c.options})}return}
    lines.push({code:c.code,name,qty,unitMinor,totalMinor,...extra});
  };
  for(const l of q.lines){
    if(!int(l.qty)||l.qty<1||!int(l.unitMinor)||!int(l.totalMinor)||l.unitMinor*l.qty!==l.totalMinor)return {ok:false,reason:'total'};
    add(lineKey(l),text(l.name)||text(l.id),l.qty,l.unitMinor,l.totalMinor,Array.isArray(l.detail)&&l.detail.length?{notes:l.detail.slice(0,12).map(x=>text(x).slice(0,160))}:{});
  }
  const fee=b.deliveryMinor||0,puntos=b.pointsMinor||0,discountMinor=(b.discountMinor||0)+puntos;   /* C10: los puntos son un descuento más */
  if(!int(puntos)||puntos<0||!int(fee)||!int(discountMinor)||fee<0||discountMinor<0)return {ok:false,reason:'total'};
  if(q.lines.reduce((s,l)=>s+l.totalMinor,0)+fee-discountMinor!==r.totalMinor)return {ok:false,reason:'total'};
  if(fee)add(ENVIO,'Reparto',1,fee,fee);
  if(missing.length)return {ok:false,reason:'codes',missing};
  return {ok:true,job:{type:'sale',key:jobKey(r),orderRef:r.ref,currency:'EUR',paidAt:r.paidAt,mode:q.mode==='delivery'?'delivery':'pickup',lines,discountMinor,totalMinor:r.totalMinor,
    payment:{method:'online',amountMinor:r.totalMinor}}};
}
export function buildRefund(r){
  if(!r.saleExternalId)return {ok:false,reason:'sale-by-hand'};
  if(!int(r.amountMinor)||r.amountMinor<=0||r.amountMinor>r.totalMinor)return {ok:false,reason:'total'};
  return {ok:true,job:{type:'refund',key:jobKey(r),orderRef:r.ref,refundOf:r.saleExternalId,currency:'EUR',amountMinor:r.amountMinor,full:r.seq===r.totalMinor&&r.amountMinor===r.totalMinor}};
}
export const build=(r,mapping)=>r.kind==='refund'?buildRefund(r):buildSale(r,mapping);

/* espera antes del siguiente intento, en segundos. Tras un día sin conseguirlo, lo mira una persona */
const WAIT=[60,120,300,600,1800],DAY=86400;
export const nextWait=(attempts,ageSeconds)=>ageSeconds>=DAY?null:WAIT[attempts-1]??3600;
