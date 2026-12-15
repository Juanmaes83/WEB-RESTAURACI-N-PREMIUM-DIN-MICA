/* FS02 · Catálogo administrable — modelo puro (sin DOM).

   Se guarda en `modules.storefront.catalog` (Project Model v5 conserva `modules` entero):
   { revision, categories:[{id, labels:{es,en}, order, archived}], items:[{dishId, categoryId, state, featured}] }
   - `state`: 'draft' | 'published' | 'archived' (visibilidad). La disponibilidad (agotado) sigue
     en `modules.order.unavailable` del Pedido: son independientes y no se duplica.
   - Un plato sin entrada se considera publicado en la categoría de su campo `category`.
   - Listas y no objetos con claves: al importar otro proyecto se sustituyen enteras.
   Todas las funciones devuelven objetos nuevos: nunca mutan la entrada. */
import {slug} from './catalog.mjs';

export const STATES=['draft','published','archived'];
export const FEATURED_LIMIT=8;
const text=v=>typeof v==='string'?v.trim():'';
const int=(v,f=0)=>Number.isInteger(v)&&v>=0?v:f;

export function normalizeAdmin(raw){
  const r=raw&&typeof raw==='object'?raw:{};
  const seen=new Set();
  const categories=(Array.isArray(r.categories)?r.categories:[]).map((c,i)=>{
    const id=slug(text(c?.id)||text(c?.labels?.es)||'');
    if(!id||seen.has(id))return null;seen.add(id);
    const labels={};Object.entries(c.labels&&typeof c.labels==='object'?c.labels:{}).forEach(([k,v])=>{if(text(v))labels[k.slice(0,5)]=text(v).slice(0,60)});
    if(!labels.es)labels.es=text(c.labels?.es)||id;
    return {id,labels,order:Number.isFinite(c.order)?c.order:i,archived:c.archived===true};
  }).filter(Boolean).sort((a,b)=>a.order-b.order).map((c,i)=>({...c,order:i}));
  const ids=new Set();
  const items=(Array.isArray(r.items)?r.items:[]).map(it=>{
    const dishId=text(it?.dishId);
    if(!dishId||ids.has(dishId))return null;ids.add(dishId);
    return {dishId,categoryId:text(it.categoryId)?slug(it.categoryId):'',
      state:STATES.includes(it.state)?it.state:'published',featured:it.featured===true};
  }).filter(Boolean);
  return {revision:int(r.revision),categories,items};
}

const itemOf=(a,dishId)=>a.items.find(i=>i.dishId===dishId);

/* categoría efectiva de un plato: la asignada en el catálogo o la de su campo `category` */
export function categoryOf(admin,dish){
  const it=itemOf(admin,dish?.id);
  return it?.categoryId||slug(text(dish?.category)||'Platos');
}
export const stateOf=(admin,dishId)=>itemOf(admin,dishId)?.state||'published';
export const isFeatured=(admin,dishId)=>itemOf(admin,dishId)?.featured===true;

export function setItem(admin,dishId,patch){
  const a=normalizeAdmin(admin);
  if(patch.state!==undefined&&!STATES.includes(patch.state))return {ok:false,error:'bad-state'};
  if(patch.categoryId){
    const c=a.categories.find(x=>x.id===patch.categoryId);
    if(c&&c.archived)return {ok:false,error:'category-archived'};
  }
  if(patch.featured===true&&!isFeatured(a,dishId)&&a.items.filter(i=>i.featured).length>=FEATURED_LIMIT)return {ok:false,error:'featured-limit'};
  const cur=itemOf(a,dishId)||{dishId,categoryId:'',state:'published',featured:false};
  const next={...cur,...patch,dishId};
  const items=a.items.some(i=>i.dishId===dishId)?a.items.map(i=>i.dishId===dishId?next:i):[...a.items,next];
  return {ok:true,value:{...a,items}};
}

export function upsertCategory(admin,{id,labels}){
  const a=normalizeAdmin(admin);
  const key=slug(text(id)||text(labels?.es)||'');
  if(!key)return {ok:false,error:'empty-label'};
  const clean={};Object.entries(labels||{}).forEach(([k,v])=>{if(text(v))clean[k]=text(v).slice(0,60)});
  const exists=a.categories.find(c=>c.id===key);
  const categories=exists?a.categories.map(c=>c.id===key?{...c,labels:{...c.labels,...clean}}:c)
    :[...a.categories,{id:key,labels:{es:clean.es||key,...clean},order:a.categories.length,archived:false}];
  return {ok:true,value:{...a,categories},id:key};
}

export function moveCategory(admin,id,delta){
  const a=normalizeAdmin(admin);
  const i=a.categories.findIndex(c=>c.id===id),j=i+delta;
  if(i<0||j<0||j>=a.categories.length)return {ok:false,error:'edge'};
  const list=[...a.categories];list.splice(j,0,...list.splice(i,1));
  return {ok:true,value:{...a,categories:list.map((c,k)=>({...c,order:k}))}};
}

/* archivar una categoría en uso exige reasignar sus platos a otra activa */
export function archiveCategory(admin,id,{reassignTo='',dishes=[]}={}){
  const a=normalizeAdmin(admin);
  const cat=a.categories.find(c=>c.id===id);
  if(!cat)return {ok:false,error:'unknown-category'};
  const used=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&categoryOf(a,d)===id).map(d=>d.id);
  if(used.length){
    const target=a.categories.find(c=>c.id===reassignTo);
    if(!target||target.id===id||target.archived)return {ok:false,error:'reassign-required',used};
  }
  let next={...a,categories:a.categories.map(c=>c.id===id?{...c,archived:true}:c)};
  for(const dishId of used){next=setItem(next,dishId,{categoryId:reassignTo}).value}
  return {ok:true,value:next,moved:used};
}
export function restoreCategory(admin,id){
  const a=normalizeAdmin(admin);
  return {ok:true,value:{...a,categories:a.categories.map(c=>c.id===id?{...c,archived:false}:c)}};
}

/* guardar con revisión esperada: si otra sesión guardó antes, conflicto recuperable */
export function commit(stored,edited,baseRevision){
  const s=normalizeAdmin(stored),e=normalizeAdmin(edited);
  if(s.revision!==baseRevision)return {ok:false,conflict:true,current:s,mine:{...e,revision:s.revision}};
  return {ok:true,value:{...e,revision:s.revision+1}};
}

/* lista del Studio: búsqueda sin tildes, filtro por estado/categoría y recuentos */
export function adminRows(admin,dishes,{query='',state='',category='',unavailable=[]}={}){
  const a=normalizeAdmin(admin);
  const norm=v=>String(v??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const q=norm(query).trim().split(/\s+/).filter(Boolean);
  const soldOut=new Set(Array.isArray(unavailable)?unavailable:[]);
  const all=(Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id).map(d=>({
    id:d.id,name:text(d.name)||d.id,price:d.price,categoryId:categoryOf(a,d),
    state:stateOf(a,d.id),featured:isFeatured(a,d.id),soldOut:soldOut.has(d.id),hidden:d.enabled===false
  }));
  const counts={total:all.length,draft:0,published:0,archived:0,featured:0,soldOut:0};
  all.forEach(r=>{counts[r.state]++;if(r.featured)counts.featured++;if(r.soldOut)counts.soldOut++});
  const rows=all.filter(r=>(!state||(state==='featured'?r.featured:state==='soldOut'?r.soldOut:r.state===state))
    &&(!category||r.categoryId===category)&&q.every(w=>norm(r.name).includes(w)));
  return {rows,counts};
}

/* proyección pública: lo que FS01 puede mostrar (sin borradores ni archivados) */
export function publicDishes(admin,dishes,lang='es'){
  const a=normalizeAdmin(admin);
  const cats=new Map(a.categories.map(c=>[c.id,c]));
  return (Array.isArray(dishes)?dishes:[]).filter(d=>d&&d.id&&stateOf(a,d.id)==='published').map(d=>{
    const cid=categoryOf(a,d),c=cats.get(cid);
    if(c?.archived)return null;
    return {...d,category:c?(c.labels[lang]||c.labels.es):(text(d.category)||'Platos'),categoryKey:cid,featured:isFeatured(a,d.id)};
  }).filter(Boolean);
}
export const categoryOrder=admin=>normalizeAdmin(admin).categories.filter(c=>!c.archived).map(c=>c.id);
