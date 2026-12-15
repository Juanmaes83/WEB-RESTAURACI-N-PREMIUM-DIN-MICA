/* FS01 · Carta comercial — modelo puro (sin DOM).

   Construye la carta de compra rápida de UN local a partir de los mismos datos que ya usa
   el Pedido (Class 32): platos del Studio, pizzas de la órbita y bebidas de la Bodega.
   El cálculo de disponibilidad y precio lo hace `RestaurantOrderModel.catalog`; aquí solo
   se une con la información descriptiva, se agrupa por categoría y se indexa para buscar.

   Contrato de salida (importes en céntimos enteros):
   {locationId, revision, currency, ok, errors:[{code,id}], categories:[{id,label,count}],
    items:[{id,categoryId,category,name,short,ingredients,image,priceMinor,fromPrice,
            status:'available'|'sold_out'|'ask',orderable,hasOptions,drink}]}
   Nunca muta la entrada. El precio en céntimos es solo para la vista: el Pedido sigue
   recibiendo los datos del Studio tal y como están. */

const DEFAULT_CATEGORY='Platos';
const DRINKS_CATEGORY='Bodega';

export const normalizeText=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'')
  .toLowerCase().replace(/\s+/g,' ').trim();
export const slug=v=>normalizeText(v).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'platos';
const text=v=>typeof v==='string'?v.trim():'';
import {publicDishes,categoryOrder} from './catalog-admin.mjs';
const minor=euros=>euros===null||euros===undefined||!Number.isFinite(euros)?null:Math.round(euros*100);

export function buildCatalog(location,model){
  const L=location&&typeof location==='object'?location:{};
  /* FS02: con catálogo administrable, los borradores y archivados no llegan a la vista pública */
  const admin=L.admin&&typeof L.admin==='object'?L.admin:null;
  const rawDishes=Array.isArray(L.dishes)?L.dishes:[];
  const dishes=admin?publicDishes(admin,rawDishes,text(L.lang)||'es'):rawDishes;
  const pizzas=Array.isArray(L.pizzas)?L.pizzas:[];
  const drinks=Array.isArray(L.drinks)?L.drinks:[];
  const tr=L.translations&&typeof L.translations==='object'?L.translations:{};
  const currency=text(L.currency)||'EUR';

  /* id repetido dentro del local: la carta no se publica */
  const seen=new Set(),dup=new Set();
  rawDishes.forEach(d=>{if(!d||!d.id)return;if(seen.has(d.id))dup.add(d.id);seen.add(d.id)});
  const errors=[...dup].map(id=>({code:'duplicate-id',id}));

  /* las pizzas entran con su categoría; un id que ya está en la carta manda (como en el Pedido) */
  const source=[...dishes,...pizzas.filter(p=>p&&p.id&&!seen.has(p.id)).map(p=>({...p,category:p.category||'Pizzas'}))];
  const cfg=model.normalize(L.order);
  const cat=model.catalog(source,cfg,drinks);

  const items=[],cats=new Map();
  const push=(d,label,drink)=>{
    const c=cat.get(d.id);
    if(!c)return;
    const t=tr[d.id]||{};
    const variants=Array.isArray(c.variants)?c.variants:[];
    const prices=variants.map(v=>model.parsePrice(v.price)).filter(p=>p!==null);
    const base=prices.length?Math.min(...prices):c.price;
    const status=c.reason==='unavailable'?'sold_out':c.reason==='ask'||base===null?'ask':'available';
    const categoryId=d.categoryKey||slug(label);
    const shown=text(t.category)||label;
    if(!cats.has(categoryId))cats.set(categoryId,{id:categoryId,label:shown,count:0});
    cats.get(categoryId).count++;
    const name=text(t.name)||text(d.name)||c.name;
    const short=text(t.short)||text(d.short)||text(d.description);
    const ingredients=text(t.ingredients)||text(d.ingredients);
    items.push({
      id:d.id,categoryId,category:shown,name,short,ingredients,
      image:c.image||'',
      priceMinor:status==='ask'?null:minor(base),
      fromPrice:prices.length>1,
      status,orderable:c.orderable===true,
      hasOptions:variants.length>0,
      featured:d.featured===true,
      drink:drink===true,
      search:normalizeText([name,d.name,short,ingredients,shown,label].join(' '))
    });
  };
  source.forEach(d=>{if(d&&d.id&&d.enabled!==false&&!dup.has(d.id))push(d,text(d.category)||DEFAULT_CATEGORY,false)});
  drinks.forEach(d=>{if(d&&d.id)push(d,DRINKS_CATEGORY,true)});

  return {
    locationId:text(L.locationId)||'local',
    revision:Number.isInteger(L.revision)?L.revision:0,
    currency,ok:errors.length===0,errors,
    categories:admin?sortBy(cats,categoryOrder(admin)):[...cats.values()],
    items
  };
}

/* orden de categorías del Studio; las que no están en el catálogo van detrás en su orden editorial */
function sortBy(cats,order){
  const pos=new Map(order.map((id,i)=>[id,i]));
  return [...cats.values()].map((c,i)=>({c,i})).sort((a,b)=>(pos.get(a.c.id)??1e3+a.i)-(pos.get(b.c.id)??1e3+b.i)).map(x=>x.c);
}

/* texto y categoría a la vez; mantiene el orden editorial */
export function filterCatalog(catalog,{query='',category=''}={}){
  const q=normalizeText(query).split(' ').filter(Boolean);
  const list=Array.isArray(catalog?.items)?catalog.items:[];
  return list.filter(i=>(!category||category==='all'||i.categoryId===category)&&q.every(w=>i.search.includes(w)));
}

export function formatPrice(item,currency='EUR',locale='es-ES'){
  if(!item||item.priceMinor===null||item.priceMinor===undefined)return 'Consultar';
  const s=new Intl.NumberFormat(locale,{style:'currency',currency}).format(item.priceMinor/100);
  return item.fromPrice?`Desde ${s}`:s;
}
