/* FS10 · Resumen y presupuesto — CONTRATO y ADAPTADOR EN MEMORIA (puro, sin red).

   El presupuesto real lo crea el servidor (POST /api/quotes, docs/FOOD-STUDIO.md §9) y depende
   de la ficha 05 (servidor), de 21/22 (franjas) y de 41 (pagos). Este módulo fija qué debe
   hacer ese servidor, para que la API se pruebe contra lo mismo:

   · Precios, tarifas y descuentos salen SIEMPRE del catálogo y de la sede, nunca del cliente.
   · Solo los datos necesarios: contacto mínimo; la dirección solo con reparto. Pasar de
     reparto a recogida quita tarifa y dirección de la solicitud.
   · Un reparto sin tarifa conocida no se puede confirmar (422).
   · El presupuesto tiene id opaco, caducidad, moneda, revisión del catálogo y un resumen
     (`digest`) de lo que el cliente ha visto. Si al confirmar cambió el precio, la revisión o la
     franja, responde 409 con las diferencias y un digest nuevo: el cliente acepta y repite.
   · El cupón se canjea al confirmar, dentro de la misma operación que reserva la franja; si
     algo falla no queda nada a medias. Confirmar dos veces el mismo presupuesto devuelve lo
     mismo y no canjea ni reserva otra vez.
   · Códigos: 201 creado · 200 confirmado · 409 cambio o conflicto · 410 caducado ·
     422 elección imposible. (429 y 503 son del servidor real.) */
import {breakdown,codeOf,maxPointBlocks,withPoints} from './promotions.mjs';
import {evaluate,nextSlot,localParts,isOpenAt,withinDays,enPausa,prepDeMesa} from './locations.mjs';
import {revalidate,kitchenText} from './configurator.mjs';

const text=v=>String(v??'').trim();
const MAX_QTY=50;
const CONTACT=['name','phone','email'];
const ADDRESS=['street','postcode','floor','notes'];
/* M13: elecciones de un plato montado; solo ids, acotadas (nunca precios) */
const picksOf=v=>(Array.isArray(v)?v:[]).slice(0,40).map(p=>({stepId:text(p?.stepId).slice(0,60),optionId:text(p?.optionId).slice(0,60)})).filter(p=>p.stepId&&p.optionId);
/* C46: tamaño y extras de un plato; solo ids, acotados y sin repetir. Sin elección la línea es la de siempre */
function eleccion(l){
  if(l?.kind==='combo')return {};const v=text(l?.variant).slice(0,60),x=[...new Set((Array.isArray(l?.extras)?l.extras:[]).slice(0,20).map(e=>text(e).slice(0,60)).filter(Boolean))].sort();
  return {...(v?{variant:v}:{}),...(x.length?{extras:x}:{})};
}
const lineOf=l=>l?.kind==='config'?{kind:'config',id:text(l?.id),qty:l?.qty,picks:picksOf(l?.picks),suggestion:l?.suggestion===true}
  :{kind:l?.kind==='combo'?'combo':'item',id:text(l?.id),qty:l?.qty,...eleccion(l)};

/* lo que el cliente escribe para cocina, en una sola línea. No cambia el precio */
export const NOTA_MAX=1000;
export const notaLimpia=v=>text(String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ')).slice(0,NOTA_MAX).trim();

/* solicitud mínima: recorta todo lo que el servidor no necesita */
export function requestBody(raw={}){
  const mode=raw.mode==='delivery'?'delivery':'pickup';
  const contact={};for(const k of CONTACT){const v=text(raw.contact?.[k]);if(v)contact[k]=v.slice(0,120)}
  if(raw.contact?.reviewConsent===true)contact.reviewConsent=true;   /* casilla aparte: acepta que le pidamos opinión tras el pedido */
  const body={locationId:text(raw.locationId),revision:Number.isInteger(raw.revision)?raw.revision:null,mode,slot:text(raw.slot)||null,
    lines:(Array.isArray(raw.lines)?raw.lines:[]).map(lineOf),
    coupon:codeOf(raw.coupon)||null,contact};
  if(mode==='delivery'){const a={};for(const k of ADDRESS){const v=text(raw.address?.[k]);if(v)a[k]=v.slice(0,k==='notes'?120:160)}body.address=a}
  const nota=notaLimpia(raw.kitchenNote);if(nota)body.kitchenNote=nota;
  return body;   /* sin precios ni tarifas: si el cliente los manda, aquí desaparecen */
}

/* un plato montado se distingue por su clave (plantilla, revisión y elecciones); el resto, por su id, como siempre */
const lineId=l=>l.key||l.id;
const digestOf=q=>JSON.stringify([q.locationId,q.revision,q.mode,q.slot,q.lines.map(l=>[l.kind,lineId(l),l.qty,l.unitMinor]),q.breakdown.totalMinor,q.breakdown.applied.map(a=>a.code),...(q.breakdown.pointsMinor?[q.breakdown.pointsMinor]:[])]);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};

/* catalogs: Map locationId → {revision, currency, items: Map id→{priceMinor, orderable, name}, offers?: Map id→{priceMinor, orderable, name},
     configs?: Map id→plantilla normalizada (M13; solo con CONFIGURADOR_TEST: sin ella, un plato montado es 'unknown-item')}
   sites: sedes normalizadas (locations.mjs) · promos: normalizadas (promotions.mjs) · redemptions: memoryRedemptions() */
const fail=(status,reason,extra={})=>({status,ok:false,reason,...extra});
export const quoteDigest=q=>hash(digestOf(q));
/* diferencias que ve el cliente cuando el presupuesto cambió al confirmar */
export function quoteDiff(before,after){
  const prev=new Map(before.lines.map(l=>[l.kind+':'+lineId(l),l.unitMinor]));
  return {lines:after.lines.filter(l=>prev.get(l.kind+':'+lineId(l))!==l.unitMinor).map(l=>({id:l.id,fromMinor:prev.get(l.kind+':'+lineId(l)),toMinor:l.unitMinor})),
    slot:after.slot!==before.slot?{from:before.slot,to:after.slot}:null,revision:after.revision!==before.revision?{from:before.revision,to:after.revision}:null,
    totalMinor:{from:before.breakdown.totalMinor,to:after.breakdown.totalMinor}};
}

/* C9 · un pedido de mesa no ocupa una franja de recogida: es para ahora. Su hora es ahora más lo que se tarda, con una milésima de más.
   Las franjas caen siempre en minuto exacto, así que nunca chocan, y esa milésima dice que el pedido es de mesa donde solo llega la hora (el seguimiento). */
export const horaDeMesa=(instante,minutos=0)=>new Date(Math.ceil((instante+minutos*60000)/60000)*60000+1).toISOString();
export const esDeMesa=slot=>{const t=Date.parse(slot);return Number.isFinite(t)&&t%60000===1};

/* Cálculo puro de un presupuesto: lo usan el adaptador en memoria y el servidor (server/quotes.mjs).
   usedCount(code): canjes ya hechos del cupón (para los cupones de usos limitados). */
export function priceQuote(body,{catalogs,sites,promos=[],taxPercent=0,booked=new Map(),now=()=>Date.now(),usedCount=()=>0}){
    const site=sites.find(s=>s.id===body.locationId);
    const cat=catalogs.get(body.locationId);
    if(!site||!cat)return fail(422,'location');
    if(!body.lines.length)return fail(422,'empty');
    const lines=[];
    for(const l of body.lines){
      if(!Number.isInteger(l.qty)||l.qty<1||l.qty>MAX_QTY)return fail(422,'qty',{id:l.id});
      if(l.kind==='config'){
        const t=cat.configs?.get(l.id);
        if(!t)return fail(422,'unknown-item',{id:l.id});
        const v=revalidate(t,{type:'config',v:1,templateId:t.id,qty:l.qty,picks:l.picks,suggestion:l.suggestion===true});
        if(!v.ok)return fail(422,'not-orderable',{id:l.id,detail:v.reason});
        lines.push({kind:'config',id:t.id,key:v.line.key,name:t.name,qty:l.qty,unitMinor:v.unitMinor,totalMinor:v.unitMinor*l.qty,
          picks:v.line.picks,suggestion:v.line.suggestion,detail:kitchenText(t,v.line).split('\n').slice(1),
          allergens:{list:v.allergens.list,status:v.allergens.status}});
        continue;
      }
      const src=(l.kind==='combo'?cat.offers:cat.items)?.get(l.id);
      if(!src)return fail(422,'unknown-item',{id:l.id});
      if(!src.orderable||!Number.isInteger(src.priceMinor))return fail(422,'not-orderable',{id:l.id});
      /* C46: el tamaño y los extras se cobran a su precio publicado. Uno que ya no existe o está agotado, o un plato con tamaños sin elegir ninguno, no se cobra a otro precio: se dice */
      const v=l.variant?src.variants?.find(x=>x.id===l.variant):null,ex=(l.extras||[]).map(id=>src.extras?.find(x=>x.id===id));
      if((l.variant&&!v)||ex.some(x=>!x)||(src.variants&&!v))return fail(422,'not-orderable',{id:l.id,detail:'eleccion'});
      if(v||ex.length){
        const unit=(v?v.priceMinor:src.priceMinor)+ex.reduce((s,x)=>s+x.priceMinor,0),dish=src.name||l.id;
        /* el nombre lleva la elección: es lo único que leen cocina, el seguimiento y el historial. `dish` es el plato a secas, para contar ventas */
        lines.push({kind:'item',id:l.id,key:[l.id,l.variant||'',...(l.extras||[])].join('|'),name:`${dish} (${[...(v?[v.label]:[]),...ex.map(x=>x.label)].join(', ')})`,dish,qty:l.qty,unitMinor:unit,totalMinor:unit*l.qty,
          ...(v?{variant:v.id}:{}),...(ex.length?{extras:ex.map(x=>x.id)}:{})});
        continue;
      }
      lines.push({kind:l.kind,id:l.id,name:src.name||l.id,qty:l.qty,unitMinor:src.priceMinor,totalMinor:src.priceMinor*l.qty});
    }
    const mesa=body.mode==='pickup'&&body.mesa?.label?body.mesa:null;   /* la pone el servidor tras comprobar el código; requestBody no la deja pasar */
    if(mesa&&!isOpenAt(site,now()))return fail(409,'cerrado');
    const vuelve=enPausa(site,now(),!!mesa);if(vuelve)return fail(409,'paused',{vuelve});   /* F39 */
    const ev=mesa?null:evaluate(site,{postcode:body.address?.postcode||[...site.postcodes][0]||'',mode:body.mode,now:now(),booked});
    if(body.mode==='delivery'){
      if(!body.address?.street||!body.address?.postcode)return fail(422,'address');
      if(!ev.available&&['mode-off','no-delivery-zone','no-fee'].includes(ev.reason))return fail(422,ev.reason);
    }
    if(!CONTACT.some(k=>body.contact[k]))return fail(422,'contact');
    /* franja: la pedida si sigue libre, o la primera libre */
    const slotOk=s=>{if(!s)return false;const t=Date.parse(s);if(!Number.isFinite(t)||t<now()+site.prepMinutes*60000)return false;
      const lp=localParts(t,site.timezone);if(lp.minutes%site.slotMinutes||!withinDays(site,t,now()))return false;   /* C10: ni una hora de otro día que el local no admite */
      return evaluate({...site,prepMinutes:0},{postcode:'',mode:'pickup',now:t,booked}).nextSlot?.start===new Date(t).toISOString()};
    const slot=mesa?(esDeMesa(body.slot)?body.slot:horaDeMesa(now(),prepDeMesa(site))):slotOk(body.slot)?new Date(Date.parse(body.slot)).toISOString():ev.nextSlot?.start||null;
    if(!slot)return fail(409,'no-slot',{reason2:ev.reason});
    let d=breakdown({lines:lines.map(l=>({...l,dishId:l.id})),promos,codes:body.coupon?[body.coupon]:[],fulfilment:body.mode,
      deliveryFeeMinor:site.delivery.feeMinor??0,taxPercent,
      context:{today:localParts(now(),site.timezone).date,locationId:site.id,usedCount}});
    if(body.coupon&&!d.applied.length)return fail(422,'coupon',{detail:d.rejected[0]});
    /* C10: body.points lo pone el servidor tras comprobar la cuenta; requestBody no lo deja pasar */
    if(body.points){const max=maxPointBlocks(d,body.points.valueMinor);if(body.points.blocks>max)return fail(422,'points-limit',{max});d=withPoints(d,body.points)}
    return {ok:true,site,cat,q:{locationId:site.id,revision:cat.revision,currency:site.currency,mode:body.mode,slot,lines,breakdown:d,
      contact:body.contact,...(body.mode==='delivery'?{address:body.address}:{}),...(mesa?{mesa:mesa.label}:{}),coupon:body.coupon}};
}

export function memoryQuotes({catalogs,sites,promos=[],taxPercent=0,redemptions,booked=new Map(),now=()=>Date.now(),ttlMs=10*60000,ids=null}){
  const quotes=new Map(),confirmed=new Map();
  let seq=0;const newId=ids||(()=>'q_'+hash(String(now())+':'+(++seq)+':'+Math.random()));
  const price=body=>priceQuote(body,{catalogs,sites,promos,taxPercent,booked,now,usedCount:c=>redemptions.count(c)});

  return {
    /* POST /api/quotes */
    create(raw){
      const body=requestBody(raw);
      const cat=catalogs.get(body.locationId);
      if(cat&&body.revision!==null&&body.revision!==cat.revision)return fail(409,'revision',{revision:cat.revision});
      const r=price(body);if(!r.ok)return r;
      const id=newId(),q={...r.q,id,expiresAt:new Date(now()+ttlMs).toISOString()};
      q.digest=hash(digestOf(q));quotes.set(id,{body,q});
      return {status:201,ok:true,quote:structuredClone(q)};
    },
    /* POST /api/quotes/{id}/confirm — accept: el digest que el cliente ha visto */
    confirm(id,{accept}={}){
      if(confirmed.has(id))return structuredClone(confirmed.get(id));          /* repetir no duplica */
      const e=quotes.get(id);if(!e)return fail(404,'not-found');
      if(now()>Date.parse(e.q.expiresAt))return fail(410,'expired');
      const fresh=price({...e.body,revision:null,slot:e.q.slot});
      if(!fresh.ok)return fresh;
      const nq={...e.q,...fresh.q,id,expiresAt:e.q.expiresAt};nq.digest=hash(digestOf(nq));
      if(nq.digest!==accept){
        const diff=quoteDiff(e.q,nq);
        quotes.set(id,{body:e.body,q:nq});
        return fail(409,'changed',{diff,quote:structuredClone(nq)});
      }
      /* operación única: comprobar todo y después escribir (cupón + franja) */
      const site=sites.find(s=>s.id===nq.locationId),slots=booked.get(site.id)||new Map();
      if((slots.get(nq.slot)||0)>=site.capacityPerSlot)return fail(409,'slot-full');
      const promo=nq.coupon&&promos.find(p=>p.code===nq.breakdown.applied[0]?.code);
      if(promo&&promo.maxUses&&redemptions.count(promo.code)>=promo.maxUses)return fail(409,'coupon-used');
      if(promo){const r=redemptions.redeem(promo.code,id,promo.maxUses||0);if(!r.ok)return fail(409,'coupon-used')}
      slots.set(nq.slot,(slots.get(nq.slot)||0)+1);booked.set(site.id,slots);
      const res={status:200,ok:true,confirmation:{quoteId:id,totalMinor:nq.breakdown.totalMinor,currency:nq.currency,slot:nq.slot,mode:nq.mode}};
      confirmed.set(id,res);quotes.delete(id);
      return structuredClone(res);
    },
    peek:id=>quotes.get(id)&&structuredClone(quotes.get(id).q)
  };
}
