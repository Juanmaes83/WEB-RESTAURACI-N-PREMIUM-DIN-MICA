/* F42 · Extras antes de venir (1/1/2027): las reglas, sin red ni pantalla. Ver docs/EXTRAS-ANTES-DE-VENIR.md */
export const MAX_COSAS=6,MAX_CADA=12,MAX_OFERTA=24,MAX_NOTA=80,PLAZOS=[0,3,24,48];
const ID=/^[A-Za-z0-9_.:-]{1,120}$/;
/* [{id,qty}] sin repetidos ni ceros; null si algo no cuadra. Una lista vacía vale: es «no quiero nada» */
export function cosas(v){
  if(!Array.isArray(v)||v.length>MAX_COSAS)return null;const out=[],ya=new Set();
  for(const x of v){if(!x||typeof x.id!=='string'||!ID.test(x.id)||ya.has(x.id)||!Number.isInteger(x.qty)||x.qty<1||x.qty>MAX_CADA)return null;ya.add(x.id);out.push({id:x.id,qty:x.qty})}
  return out;
}
export const nota=v=>{const s=String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();return [...s].length>MAX_NOTA?null:s};
/* lo que el local ofrece: ids de su carta y con cuánta antelación */
export function ajustes(b){
  if(!b||!Array.isArray(b.items)||b.items.length>MAX_OFERTA||!PLAZOS.includes(b.plazo)||b.items.some(x=>typeof x!=='string'||!ID.test(x))||new Set(b.items).size!==b.items.length)return null;
  return {items:[...b.items],plazo:b.plazo};
}
export const total=(items,oferta)=>items.reduce((s,x)=>s+x.qty*(oferta.find(o=>o.id===x.id)?.priceMinor||0),0);
/* para cocina: cuánto hay que preparar cada día, sin contar lo que aún no está confirmado ni lo que ya está listo */
export function porDia(reservas){
  const D=new Map();
  for(const r of reservas){if(!D.has(r.day))D.set(r.day,{day:r.day,reservas:[],hacer:[]});const d=D.get(r.day);d.reservas.push(r);
    if(r.status!=='pending'&&!r.listo)for(const x of r.items){const y=d.hacer.find(z=>z.id===x.id&&z.name===x.name);y?y.qty+=x.qty:d.hacer.push({id:x.id,name:x.name,qty:x.qty})}}
  return [...D.values()].sort((a,b)=>a.day<b.day?-1:1);
}
export const enLinea=items=>items.map(x=>x.qty>1?`${x.qty} × ${x.name}`:x.name).join(', ');
