/* F1 · «Pregúntale a tu restaurante» (lote F, 28/12/2026): seis respuestas con las ventas cobradas. Puro, sin red.

   Regla de la casa: cada respuesta dice con cuántos datos cuenta y, si no llegan, dice qué falta en vez de adivinar.
   · Un día CERRADO no es un día de cero ventas. El cierre sale del horario publicado. Sin horario, un día sin ventas
     queda como «no se sabe» y no entra en la media.
   · Los días de antes de la primera venta no cuentan: no hay nada registrado.
   · Una devolución entera saca el pedido de la cuenta. Una parcial lo reduce en proporción.
   · Que dos platos salgan juntos no quiere decir que uno venda al otro: se dice «salen juntos» y nada más.
   · Sin historial suficiente no se dice si la gente vuelve.
   · Sin coste escrito, un plato no tiene margen. Y el margen no es beneficio. */
import {categoryOf,normalizeAdmin} from './catalog-admin.mjs';
export const DAYS=['mon','tue','wed','thu','fri','sat','sun'];
export const WEEKS=8,NEED=Object.freeze({days:3,orders:20,dishes:4,baskets:20,pair:5,people:10,history:60,back:30});
const DAY=86400000,text=v=>String(v??'').trim(),ms=d=>Date.parse(d+'T12:00:00Z');
export const shift=(d,n)=>new Date(ms(d)+n*DAY).toISOString().slice(0,10);
export const weekday=d=>DAYS[(new Date(ms(d)).getUTCDay()+6)%7];
const span=(a,b)=>{const out=[];for(let d=a;d<=b;d=shift(d,1))out.push(d);return out};
const sum=(l,f)=>l.reduce((s,x)=>s+f(x),0),by=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)};

/* una venta es una venta: el pedido online y su reflejo en el TPV comparten ref y cuentan una vez.
   Manda el importe del TPV, como en el resumen del día; los platos salen del pedido, que sabe cuáles son */
export function salesFrom({online=[],pos=[]}={}){
  const out=[],refs=new Map(),events=new Map();
  for(const o of online){const s={d:o.d,gross:o.total,back:o.refunded||0,known:o.known===true,lines:(o.lines||[]).map(l=>({id:text(l.id),kind:l.kind||'item',name:text(l.dish||l.name),qty:l.qty|0,minor:Number.isInteger(l.totalMinor)?l.totalMinor:(l.unitMinor|0)*(l.qty|0)}))};out.push(s);refs.set(o.ref,s)}
  for(const {d,type,e} of pos){if(type!=='sale')continue;const twin=e.orderRef&&refs.get(e.orderRef),s=twin||{d,back:0,known:false,lines:(e.lines||[]).map(l=>({id:text(l.productId),kind:'item',name:text(l.name),qty:l.qty|0,minor:l.amount|0}))};s.gross=e.total;if(!twin)out.push(s);events.set(e.source+'|'+e.eventId,s)}
  for(const {type,e} of pos){if(type!=='refund')continue;const s=events.get(e.source+'|'+e.refundOf);if(s)s.back=Math.max(s.back,(s.posBack=(s.posBack||0)+e.total))}
  return out.map(s=>{const net=Math.max(0,s.gross-s.back),k=s.gross>0?net/s.gross:1;return {d:s.d,net,known:s.known,gone:s.gross>0&&net===0,lines:s.lines.map(l=>({...l,minor:l.minor*k}))}});
}

/* 'open' | 'closed' | 'unknown'. Si hubo ventas, estaba abierto, diga lo que diga el horario */
export function dayState(sites,d,sold){
  if(sold)return 'open';
  const known=sites.filter(s=>DAYS.some(k=>s.hours[k]?.length)||s.exceptions.size);
  if(!known.length)return 'unknown';
  return known.some(s=>(s.exceptions.has(d)?s.exceptions.get(d):s.hours[weekday(d)]||[]).length)?'open':'closed';
}

export function weakDays({sales,sites=[],from,to,first}){
  const start=first&&first>from?first:from,real=sales.filter(s=>!s.gone&&s.d>=start&&s.d<=to),per=new Map();
  for(const s of real){const x=by(per,s.d,()=>({net:0,n:0}));x.net+=s.net;x.n++}
  const rows=DAYS.map(day=>({day,open:0,closed:0,unknown:0,zero:0,totalMinor:0,orders:0,avgMinor:null}));
  if(first&&start<=to)for(const d of span(start,to)){const r=rows[DAYS.indexOf(weekday(d))],x=per.get(d),st=dayState(sites,d,!!x);r[st]++;if(st==='open'){if(x){r.totalMinor+=x.net;r.orders+=x.n}else r.zero++}}
  for(const r of rows)if(r.open)r.avgMinor=Math.round(r.totalMinor/r.open);
  const fit=rows.filter(r=>r.open>=NEED.days),base={rows,from:start,to,orders:real.length};
  if(real.length<NEED.orders||fit.length<2)return {...base,state:'short',missing:{orders:Math.max(0,NEED.orders-real.length),days:fit.length<2}};
  const low=fit.reduce((a,b)=>b.avgMinor<a.avgMinor?b:a),rest=fit.filter(r=>r!==low),others=Math.round(sum(rest,r=>r.avgMinor)/rest.length),gap=others?1-low.avgMinor/others:0;
  return {...base,state:gap>=.2?'weak':'even',weak:gap>=.2?low.day:null,lowMinor:low.avgMinor,othersMinor:others,gap};
}

const real=(sales,from,to)=>sales.filter(s=>!s.gone&&s.d>=from&&s.d<=to);
export function concentration({sales,from,to,names=new Map()}){
  const m=new Map();let lost=0;const orders=real(sales,from,to);
  for(const s of orders)for(const l of s.lines){if(!l.id){lost+=l.minor;continue}const x=by(m,l.kind==='item'?l.id:l.kind+':'+l.id,()=>({id:l.id,kind:l.kind,name:names.get(l.id)||l.name||l.id,minor:0,qty:0}));x.minor+=l.minor;x.qty+=l.qty}
  const rows=[...m.values()].sort((a,b)=>b.minor-a.minor||a.name.localeCompare(b.name)),total=sum(rows,r=>r.minor);
  rows.forEach(r=>{r.share=total?r.minor/total:0;r.minor=Math.round(r.minor)});
  const base={rows,totalMinor:Math.round(total),orders:orders.length,unmapped:total+lost?lost/(total+lost):0};
  if(orders.length<NEED.orders||rows.length<NEED.dishes)return {...base,state:'short',missing:{orders:Math.max(0,NEED.orders-orders.length),dishes:Math.max(0,NEED.dishes-rows.length)}};
  let acc=0,half=0;for(const r of rows){acc+=r.share;half++;if(acc>=.5)break}
  const top=sum(rows.slice(0,3),r=>r.share);return {...base,state:half<=Math.max(1,Math.floor(rows.length*.2))||rows[0].share>=.35?'few':'spread',half,top};
}

/* los menús y los combos van con su nombre de grupo: no se reparte su precio entre platos, porque no se sabe */
export function categories({sales,from,to,config={}}){
  const admin=normalizeAdmin(config.modules?.storefront?.catalog),dishes=new Map((config.dishes||[]).map(d=>[d.id,d])),c=concentration({sales,from,to}),m=new Map();
  for(const r of c.rows){let key,label=null;
    if(r.kind==='config')key='*menus';else if(r.kind==='combo')key='*combos';
    else{const d=dishes.get(r.id);if(!d)key='*fuera';else{key=categoryOf(admin,d);label=admin.categories.find(x=>x.id===key)?.labels||{es:text(d.category)||'Platos'}}}
    const x=by(m,key,()=>({key,label,minor:0,dishes:0}));x.minor+=r.minor;x.dishes++}
  const rows=[...m.values()].sort((a,b)=>b.minor-a.minor),total=sum(rows,r=>r.minor);rows.forEach(r=>{r.share=total?r.minor/total:0});
  return {rows,totalMinor:total,orders:c.orders,unmapped:c.unmapped,state:c.orders<NEED.orders?'short':rows.length<2?'one':'ok',missing:{orders:Math.max(0,NEED.orders-c.orders)}};
}

/* de los pedidos con A, cuántos llevan B; y de los que no llevan A, cuántos llevan B */
export function together({sales,from,to,names=new Map()}){
  const baskets=real(sales,from,to).map(s=>[...new Set(s.lines.filter(l=>l.id&&l.kind==='item').map(l=>l.id))]),many=baskets.filter(b=>b.length>1).length,n=new Map(),two=new Map();
  for(const b of baskets){for(const x of b)n.set(x,(n.get(x)||0)+1);for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const k=[b[i],b[j]].sort().join('\u0000');two.set(k,(two.get(k)||0)+1)}}
  const all=baskets.length,name=id=>names.get(id)||sales.flatMap(s=>s.lines).find(l=>l.id===id)?.name||id,rows=[];
  for(const [k,c] of two){if(c<NEED.pair)continue;let [a,b]=k.split('\u0000');if(n.get(a)>n.get(b))[a,b]=[b,a];const withA=c/n.get(a),rest=all-n.get(a),without=rest?(n.get(b)-c)/rest:null;if(without===null||withA<.3||withA-without<.15)continue;rows.push({a,b,aName:name(a),bName:name(b),together:c,ofA:n.get(a),withA,without})}
  rows.sort((x,y)=>y.together*(y.withA-y.without)-x.together*(x.withA-x.without));
  return {rows:rows.slice(0,3),baskets:many,orders:all,state:many<NEED.baskets?'short':rows.length?'ok':'none',missing:{baskets:Math.max(0,NEED.baskets-many)}};
}

/* de quienes pidieron por primera vez hace más de 30 días, cuántos volvieron en los 30 siguientes */
export function returns({people=[],sales=[],from,to,first}){
  const history=first?Math.round((ms(to)-ms(first))/DAY):0,cohort=people.filter(p=>p.first<=shift(to,-NEED.back)),gapOf=p=>p.next?Math.round((ms(p.next)-ms(p.first))/DAY):null,back=cohort.filter(p=>{const g=gapOf(p);return g!==null&&g<=NEED.back});
  const orders=real(sales,from,to),known=orders.filter(s=>s.known).length,base={history,cohort:cohort.length,orders:orders.length,known};
  if(history<NEED.history||cohort.length<NEED.people)return {...base,state:'short',missing:{history:Math.max(0,NEED.history-history),people:Math.max(0,NEED.people-cohort.length)}};
  const g=back.map(gapOf).sort((a,b)=>a-b);return {...base,state:'ok',back:back.length,share:back.length/cohort.length,days:g.length?g[g.length>>1]:null};
}

/* precio cobrado de media, sin IVA, menos el coste que ha escrito el dueño */
export function margins({sales,from,to,names=new Map(),costs={},vat=10}){
  const c=concentration({sales,from,to,names}),rows=[],missing=[];
  for(const r of c.rows){if(r.kind!=='item'||!r.qty)continue;const cost=costs[r.id],price=r.minor/r.qty/(1+vat/100);
    if(!Number.isInteger(cost)){missing.push({id:r.id,name:r.name,minor:r.minor,qty:r.qty});continue}
    rows.push({id:r.id,name:r.name,qty:r.qty,priceMinor:Math.round(price),costMinor:cost,unitMinor:Math.round(price-cost),totalMinor:Math.round((price-cost)*r.qty),pct:price?(price-cost)/price:null})}
  rows.sort((a,b)=>b.totalMinor-a.totalMinor);
  return {rows,missing,vat,orders:c.orders,state:!c.orders?'short':!rows.length?'nocosts':'ok',best:rows[0]||null,loss:rows.filter(r=>r.unitMinor<=0)};
}

export function answers({data,config={},sites=[],end}){
  const to=end,from=shift(end,-(WEEKS*7-1)),first=data.first||null,sales=salesFrom(data),names=new Map((config.dishes||[]).map(d=>[d.id,text(d.name)])),w={sales,from,to,names};
  const costs=data.costs||{vat:10,costs:{}};
  return {from,to,first,weeks:WEEKS,currency:data.currency||'EUR',need:NEED,
    weak:weakDays({sales,sites,from,to,first}),few:concentration(w),parts:categories({sales,from,to,config}),pairs:together(w),back:returns({people:data.people,sales,from,to,first}),
    margin:margins({...w,costs:costs.costs,vat:Number(costs.vat)}),costs:{vat:Number(costs.vat),costs:costs.costs,updatedAt:costs.updatedAt||null},
    photos:Object.fromEntries((config.dishes||[]).filter(d=>text(d.image)).map(d=>[d.id,text(d.image)]))};
}

/* lo que escribe el dueño: euros o céntimos con coma o punto → céntimos; vacío → se borra */
export function normalizeCosts(raw,ids){
  const out={},errors=[],allow=new Set(ids||[]);
  for(const [id,v] of Object.entries(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}).slice(0,400)){
    if(!allow.has(id))continue;
    if(v===null||v===''){out[id]=null;continue}
    if(Number.isInteger(v)&&v>=0&&v<=100000)out[id]=v;else errors.push(id)}
  return {ok:!errors.length,costs:out,errors};
}
export const normalizeVat=v=>{const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=30?Math.round(n*10)/10:null};
