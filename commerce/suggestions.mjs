/* FS07 · Sugerencias para el cajón (puro). Solo ids que se pueden pedir ahora, que no están ya
   en la bolsa y que no están agotados. Prefiere categorías que faltan en la bolsa (bebida,
   postre…) y los recomendados. NUNCA dice nada de alérgenos: una sugerencia no es una
   recomendación de seguridad; quien tenga alergias debe ver la ficha (FS04). */
export function suggest(items,bagLines,{limit=3}={}){
  const inBag=new Set();
  (bagLines||[]).forEach(l=>{if(l.dishId)inBag.add(l.dishId);(l.choices||[]).forEach(c=>inBag.add(c.itemId))});
  const bagCats=new Set((items||[]).filter(i=>inBag.has(i.id)).map(i=>i.categoryId));
  const ok=(items||[]).filter(i=>i&&i.id&&!inBag.has(i.id)&&i.status==='available'&&i.priceMinor!==null&&i.priceMinor!==undefined);
  const score=i=>(bagCats.has(i.categoryId)?0:2)+(i.featured?1:0);
  const seen=new Set(),out=[];
  /* una por categoría primero, para variar */
  for(const i of [...ok].sort((a,b)=>score(b)-score(a)||String(a.name).localeCompare(String(b.name)))){
    if(out.length>=limit)break;
    if(seen.has(i.categoryId))continue;seen.add(i.categoryId);out.push(i);
  }
  for(const i of ok){if(out.length>=limit)break;if(!out.includes(i))out.push(i)}
  return out.map(i=>({id:i.id,name:i.name,priceMinor:i.priceMinor,image:i.image||'',hasOptions:!!i.hasOptions,categoryId:i.categoryId}));
}
