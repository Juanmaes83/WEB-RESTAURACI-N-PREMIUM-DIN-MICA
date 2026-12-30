/* V6 · Qué cambia entre la web de ahora y una versión anterior (30/12/2026). Reglas puras, sin red ni pantalla. Ver docs/VOLVER-ATRAS.md */
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null),text=x=>String(x??'').trim();
const key=d=>text(d?.id)||text(d?.name),dishes=s=>(Array.isArray(s?.menu?.dishes)?s.menu.dishes:[]).filter(d=>d&&key(d)&&d.enabled!==false);
/* lo agotado es del día: al volver se conserva lo de hoy, así que no cuenta como cambio */
const modules=s=>{const m=structuredClone(s?.modules||{});if(m.order){delete m.order.unavailable;if(!Object.keys(m.order).length)delete m.order}return m};
/* [{kind,…}] de lo más visible a lo menos. kind: price, name, back (vuelve un plato), gone (desaparece), dish, brand, media, contact, words, extras */
export function changes(live,old){
  const out=[],now=new Map(dishes(live).map(d=>[key(d),d])),then=new Map(dishes(old).map(d=>[key(d),d]));
  for(const [k,d] of then){const n=now.get(k);if(!n)continue;if(text(n.price)!==text(d.price))out.push({kind:'price',name:text(d.name),now:text(n.price),then:text(d.price)})}
  for(const [k,d] of then)if(!now.has(k))out.push({kind:'back',name:text(d.name)});
  for(const [k,d] of now)if(!then.has(k))out.push({kind:'gone',name:text(d.name)});
  for(const [k,d] of then){const n=now.get(k);if(!n)continue;if(text(n.name)!==text(d.name))out.push({kind:'name',name:text(n.name),then:text(d.name)});
    const rest=({price,name,...x})=>x;if(!same(rest(n),rest(d)))out.push({kind:'dish',name:text(d.name)})}
  if(![...now.keys()].filter(k=>then.has(k)).every((k,i)=>k===[...then.keys()].filter(x=>now.has(x))[i]))out.push({kind:'order'});
  if(!same(live?.brand,old?.brand))out.push({kind:'brand'});
  if(!same(live?.media,old?.media))out.push({kind:'media'});
  const {visit:v1,...c1}=live?.content||{},{visit:v2,...c2}=old?.content||{};if(!same(v1,v2))out.push({kind:'contact'});if(!same(c1,c2))out.push({kind:'words'});
  if(['motion','productDetail','experiences','seoGeo','publish','extensions'].some(k=>!same(live?.[k],old?.[k]))||!same(modules(live),modules(old)))out.push({kind:'extras'});
  return out;
}
/* la foto que mejor recuerda cómo era: la portada o, si no hay, el primer plato con foto */
export const cover=s=>[s?.media?.hero,...dishes(s)].find(x=>x&&(x.cloudPath||x.url||x.image))||null;
/* publicaciones de más nueva a más vieja + recuperaciones → la lista que se enseña. La primera es la que está puesta */
export function timeline(rows,restores=[]){
  const list=[...(rows||[])].sort((a,b)=>b.draft_version-a.draft_version),from=new Map((restores||[]).map(r=>[r.publication_id,r.source_id])),by=new Map(list.map(r=>[r.id,r]));
  const root=id=>{const seen=new Set();while(from.has(id)&&!seen.has(id)){seen.add(id);id=from.get(id)}return id};
  return list.map((r,i)=>({id:r.id,version:r.draft_version,at:r.published_at,live:i===0,snapshot:r.snapshot,restored:from.has(r.id)?by.get(root(r.id))?.published_at||null:null,again:from.has(r.id),changes:i?changes(list[0].snapshot,r.snapshot):[]}));
}
