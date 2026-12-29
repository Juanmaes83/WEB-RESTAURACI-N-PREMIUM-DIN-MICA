/* Parejas TPV ↔ carta (29/12/2026, dormida con TPV_PAREJAS_TEST). Puro: sin red y sin base de datos.
   El TPV habla con sus códigos («0143») y la carta con los suyos. Aquí se dice cuál es cuál.
   · El aviso del TPV se guarda con su código y la pareja se aplica AL LEER: vale también para lo ya vendido.
   · Solo se tocan los avisos del TPV enlazado: el «0143» de un TPV anterior era otro plato.
   · Una sugerencia es solo eso: mismo nombre y sin dudas. Nada se empareja sin que el dueño lo guarde. */
export const FUERA='tpv:fuera',MAX=500;   /* FUERA: existe en el TPV y no es un plato (bolsa, suplemento de terraza) */
const TOTALES=new Set(['square:venta','square:devolucion']);   /* avisos que traen el total sin decir qué se vendió */
const text=v=>String(v??'').trim(),own=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
export const plain=s=>text(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

/* aviso ya traducido al recibirlo → el mismo con las parejas de hoy. Cada línea conserva su código en `externalId` */
export function remap(e,connection){
  if(!connection||!e||e.source!==connection.source||!Array.isArray(e.lines))return e;
  const products=connection.mapping?.products||{};
  return {...e,lines:e.lines.map(l=>l.externalId==null?l:{...l,productId:own(products,l.externalId)?products[l.externalId]:null})};
}

/* lo que ha vendido el TPV, con su pareja o su sugerencia. catalog = [{id,name,price,group}] */
export function pairList(rows=[],connection,catalog=[]){
  const products=connection?.mapping?.products||{},known=new Map(catalog.map(c=>[c.id,c])),names=new Map(),seen=new Map(),others=new Set();let totals=false;
  for(const c of catalog){const k=plain(c.name);if(k)names.set(k,names.has(k)?null:c.id)}
  for(const {raw} of rows){
    if(!raw||(raw.type!=='sale'&&raw.type!=='refund'))continue;
    if(raw.source!==connection?.source){others.add(raw.source);continue}
    for(const l of raw.lines||[]){const code=String(l.productId);
      if(TOTALES.has(code)){totals=true;continue}
      if(!seen.has(code))seen.set(code,{code,name:'',units:0,minor:0,last:'',unitMinor:null});
      const p=seen.get(code);
      if(raw.type==='sale'){p.units+=l.qty;p.minor+=l.amount}
      if(raw.businessDate>=p.last){p.last=raw.businessDate;if(raw.type==='sale')p.unitMinor=Math.round(l.amount/l.qty);if(text(l.name))p.name=text(l.name).slice(0,80)}
    }
  }
  const items=[...seen.values()].map(p=>{const to=own(products,p.code)?products[p.code]:null,hint=to?null:names.get(plain(p.name||p.code))||null;
    return {...p,to,state:!to?'pending':to===FUERA?'out':known.has(to)?'paired':'gone',...(hint?{hint}:{})}})
    .sort((a,b)=>b.minor-a.minor||a.code.localeCompare(b.code));
  return {items:items.slice(0,MAX),more:Math.max(0,items.length-MAX),others:[...others].sort(),totals};
}

/* cambios {código: plato | FUERA | null} sobre lo guardado. Solo se tocan los códigos que llegan. */
export function mergePairs(before={},changes,catalog=[]){
  if(!changes||typeof changes!=='object'||Array.isArray(changes))return {ok:false,errors:['products']};
  const list=Object.entries(changes),known=new Set(catalog.map(c=>c.id)),errors=[],next=new Map(Object.entries(before));
  if(!list.length||list.length>MAX)return {ok:false,errors:['products']};
  for(const [code,to] of list){
    if(!code||code.length>120)errors.push(code.slice(0,120));
    else if(to===null||to==='')next.delete(code);
    else if(to===FUERA||known.has(to)||(own(before,code)&&before[code]===to))next.set(code,to);
    else errors.push(code);
  }
  return errors.length?{ok:false,errors}:{ok:true,products:Object.fromEntries(next)};
}
