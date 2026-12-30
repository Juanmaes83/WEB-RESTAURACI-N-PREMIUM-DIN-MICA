/* FS07 · Promociones, desglose y canje (puro, céntimos). Sin DOM ni red.
   Promoción: {code, kind:'fixed'|'percent', valueMinor|percent, locationId?, from?, until?
   (AAAA-MM-DD, inclusive), minSubtotalMinor, excludeIds[], maxUses, stackable:false}.
   Un cupón no es acumulable salvo que se diga. El descuento se calcula sobre los artículos que
   no están excluidos y nunca supera ese importe. FS10 validará y consumirá el cupón de forma
   transaccional en el servidor; aquí el canje es un ADAPTADOR (en memoria o en este navegador)
   con el mismo contrato: `redeem(code, orderRef)` idempotente por pedido. */
const text=v=>String(v??'').trim();
const int=(v,f=0)=>{const n=Math.round(Number(v));return Number.isFinite(n)?n:f};
const DAY=/^\d{4}-\d{2}-\d{2}$/;
export const codeOf=v=>text(v).toUpperCase().replace(/\s+/g,'');

export function normalizePromo(raw){
  if(!raw||typeof raw!=='object')return null;
  const code=codeOf(raw.code);if(!/^[A-Z0-9-]{3,24}$/.test(code))return null;
  const kind=raw.kind==='percent'?'percent':'fixed';
  const p={code,kind,
    valueMinor:kind==='fixed'?Math.max(0,int(raw.valueMinor)):0,
    percent:kind==='percent'?Math.min(100,Math.max(0,Number(raw.percent)||0)):0,
    locationId:text(raw.locationId),
    from:DAY.test(raw.from||'')?raw.from:'',until:DAY.test(raw.until||'')?raw.until:'',
    minSubtotalMinor:Math.max(0,int(raw.minSubtotalMinor)),
    excludeIds:[...new Set((Array.isArray(raw.excludeIds)?raw.excludeIds:[]).map(text).filter(Boolean))],
    maxUses:Math.max(0,int(raw.maxUses)),       /* 0 = sin límite */
    stackable:raw.stackable===true,
    label:text(raw.label).slice(0,60)};
  if(kind==='fixed'&&!p.valueMinor)return null;
  if(kind==='percent'&&!p.percent)return null;
  return p;
}
export const normalizePromos=list=>(Array.isArray(list)?list:[]).map(normalizePromo).filter(Boolean);

/* importe de artículos al que se puede aplicar la promoción (los menús cuentan por su id de oferta) */
const lineIds=l=>[l.dishId,l.offerId,...(Array.isArray(l.choices)?l.choices.map(c=>c.itemId):[])].filter(Boolean);
export const eligibleMinor=(p,lines)=>lines.filter(l=>!lineIds(l).some(id=>p.excludeIds.includes(id))).reduce((s,l)=>s+int(l.totalMinor),0);

export const REASONS={
  unknown:'Ese código no existe.',expired:'Ese código ha caducado.',early:'Ese código todavía no está activo.',
  location:'Ese código no vale en este local.',min:'Falta importe para usar ese código.',used:'Ese código ya se ha usado.',
  stack:'Ya hay un código aplicado y este no se puede acumular.',empty:'Los artículos del pedido no entran en esa promoción.'
};

export function checkPromo(promos,code,{lines=[],locationId='',today='',applied=[],usedCount=()=>0}={}){
  const c=codeOf(code);
  const p=normalizePromos(promos).find(x=>x.code===c);
  if(!p)return {ok:false,reason:'unknown'};
  if(p.from&&today&&today<p.from)return {ok:false,reason:'early',promo:p};
  if(p.until&&today&&today>p.until)return {ok:false,reason:'expired',promo:p};
  if(p.locationId&&locationId&&p.locationId!==locationId)return {ok:false,reason:'location',promo:p};
  if(p.maxUses&&usedCount(p.code)>=p.maxUses)return {ok:false,reason:'used',promo:p};
  const others=applied.map(codeOf).filter(x=>x&&x!==c);
  if(others.length&&!p.stackable)return {ok:false,reason:'stack',promo:p};
  const items=lines.reduce((s,l)=>s+int(l.totalMinor),0);
  if(items<p.minSubtotalMinor)return {ok:false,reason:'min',promo:p,missingMinor:p.minSubtotalMinor-items};
  const base=eligibleMinor(p,lines);
  if(!base)return {ok:false,reason:'empty',promo:p};
  const discountMinor=Math.min(base,p.kind==='fixed'?p.valueMinor:Math.round(base*p.percent/100));
  return {ok:true,promo:p,discountMinor};
}

/* desglose: artículos − descuentos + entrega = total; el IVA va incluido (se informa, no se suma) */
export function breakdown({lines=[],promos=[],codes=[],fulfilment='pickup',deliveryFeeMinor=0,taxPercent=0,context={}}={}){
  const itemsMinor=lines.reduce((s,l)=>s+int(l.totalMinor),0);
  const applied=[],rejected=[];
  for(const code of codes){
    const r=checkPromo(promos,code,{...context,lines,applied:applied.map(a=>a.code)});
    if(r.ok)applied.push({code:r.promo.code,label:r.promo.label,discountMinor:r.discountMinor});else rejected.push({code:codeOf(code),reason:r.reason,missingMinor:r.missingMinor||0});
  }
  const discountMinor=Math.min(itemsMinor,applied.reduce((s,a)=>s+a.discountMinor,0));
  const deliveryMinor=fulfilment==='delivery'&&itemsMinor>0?Math.max(0,int(deliveryFeeMinor)):0;
  const totalMinor=itemsMinor-discountMinor+deliveryMinor;
  const tp=Math.max(0,Number(taxPercent)||0);
  const taxIncludedMinor=tp?totalMinor-Math.round(totalMinor/(1+tp/100)):0;
  return {itemsMinor,discountMinor,deliveryMinor,totalMinor,taxPercent:tp,taxIncludedMinor,applied,rejected,fulfilment};
}

/* C10 · puntos del club sobre un desglose ya hecho. No pagan la entrega y dejan siempre algo por cobrar: Stripe no admite menos de 50 céntimos */
export const POINTS_MIN_PAY=50;
export const maxPointBlocks=(d,valueMinor)=>Math.max(0,Math.floor(Math.min(d.itemsMinor-d.discountMinor,d.totalMinor-POINTS_MIN_PAY)/valueMinor));
export function withPoints(d,{blocks,points,valueMinor}){
  const pointsMinor=blocks*valueMinor,totalMinor=d.totalMinor-pointsMinor,tp=d.taxPercent;
  return {...d,totalMinor,taxIncludedMinor:tp?totalMinor-Math.round(totalMinor/(1+tp/100)):0,points:blocks*points,pointsMinor};
}

/* ---------- canje: contrato + adaptadores ---------- */
/* redeem(code, ref) → {ok, reason?}. Idempotente: el mismo pedido no canjea dos veces. */
export function memoryRedemptions(seed={}){
  const uses=new Map(Object.entries(seed.uses||{})),refs=new Map(Object.entries(seed.refs||{}));
  return {
    count:code=>uses.get(codeOf(code))||0,
    redeem(code,ref,max=0){
      const c=codeOf(code),k=`${c}|${text(ref)}`;
      if(!c||!text(ref))return {ok:false,reason:'invalid'};
      if(refs.has(k))return {ok:true,repeat:true};
      if(max&&(uses.get(c)||0)>=max)return {ok:false,reason:'used'};
      uses.set(c,(uses.get(c)||0)+1);refs.set(k,1);return {ok:true};
    },
    dump:()=>({uses:Object.fromEntries(uses),refs:Object.fromEntries(refs)})
  };
}
export function browserRedemptions(storage,key){
  const load=()=>{try{return JSON.parse(storage.getItem(key)||'{}')}catch{return {}}};
  const api=()=>memoryRedemptions(load());
  return {
    count:code=>api().count(code),
    redeem(code,ref,max){const m=api(),r=m.redeem(code,ref,max);if(r.ok&&!r.repeat)try{storage.setItem(key,JSON.stringify(m.dump()))}catch{};return r}
  };
}
