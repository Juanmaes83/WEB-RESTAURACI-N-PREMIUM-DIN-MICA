/* Lote D · la llamada al servidor y la puerta de las dos páginas. Cualquier duda = apagado */
const ZERO='00000000-0000-4000-8000-000000000000',UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const post=b=>fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
/* id: el local de la página; sin él (la demostración) solo puede estar encendido en ensayo */
export async function awake(id){try{const r=await post({restaurantId:UUID.test(id||'')?id:ZERO,action:'celebraciones-status'}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}
export async function pickApi(q){
  const r=q.get('r')||'';if(!r){const m=await import('./celebraciones-demo.mjs');return {demo:m,call:m.demoApi(q)}}
  if(!UUID.test(r))return null;return {demo:null,restaurant:r,call:async(action,b={})=>{const x=await post({...b,restaurantId:r,action}),d=await x.json().catch(()=>null);if(!d||x.status>=500)throw new Error('servidor');return {...d,status:x.status}}};
}
export const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k in n&&typeof v!=='string')n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(Infinity))if(k!=null&&k!==false)n.append(k);return n};
