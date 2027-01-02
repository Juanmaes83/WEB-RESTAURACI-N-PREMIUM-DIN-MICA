/* C47 · Rondas de mesa (2/1/2027). Las cuentas, sin red y sin DOM: las usan el servidor, la página y las pruebas.
   Una línea es {id, v, ex, qty}: el plato, su tamaño, sus extras y cuántos. Nunca lleva precio: lo pone la carta publicada.
   Ver docs/RONDAS-DE-MESA.md */
export const TOPE_PERSONA=20,TOPE_RONDA=50,PERSONAS=12,ABIERTAS=4,BARRA=3,NOTA=1000;
const ID=v=>typeof v==='string'&&v.length>0&&v.length<=60;
export const nombreLimpio=v=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,40).trim();
/* lo que llega del móvil → líneas bien escritas y sin repetir; null si no se entiende */
export function lineas(v){
  if(!Array.isArray(v)||v.length>40)return null;const m=new Map();
  for(const l of v){const ex=[...new Set(Array.isArray(l?.ex)?l.ex:[])].sort();
    if(!ID(l?.id)||(l.v&&!ID(l.v))||ex.length>20||ex.some(x=>!ID(x))||!Number.isInteger(l.qty)||l.qty<1||l.qty>TOPE_PERSONA)return null;
    const k=JSON.stringify([l.id,l.v||'',ex]),y=m.get(k);if(y)y.qty+=l.qty;else m.set(k,{id:l.id,v:l.v||'',ex,qty:l.qty})}
  return [...m.values()];
}
/* una línea con la carta de ahora: su nombre, lo elegido y su precio; null si ya no se puede pedir tal cual */
export function mira(l,items){
  const i=items.find(x=>x.id===l.id);if(!i||!['si','elegir'].includes(i.estado))return null;
  const V=l.v?i.variants?.find(x=>x.id===l.v):null,X=l.ex.map(e=>i.extras?.find(x=>x.id===e));if((l.v?!V:i.variants?.length)||X.some(x=>!x))return null;
  return {i,elegido:[...(V?[V]:[]),...X].map(x=>x.label).join(', '),unit:(V?V.priceMinor:i.priceMinor)+X.reduce((s,x)=>s+x.priceMinor,0)};
}
export const unidades=L=>L.reduce((s,l)=>s+l.qty,0);
export const deBarra=(L,bar)=>L.reduce((s,l)=>s+(bar.has(l.id)?l.qty:0),0);
export const topeBarra=v=>Number.isInteger(v)&&v>=1&&v<=TOPE_PERSONA?v:BARRA;
/* cuánto lleva cada uno y cuánto es todo. Lo que ya no se puede pedir no suma: se enseña aparte */
export function cuenta(gente,items){
  const G=gente.map(g=>{const L=g.lines.map(l=>({l,m:mira(l,items)}));return {...g,L,n:L.reduce((s,x)=>s+(x.m?x.l.qty:0),0),total:L.reduce((s,x)=>s+(x.m?x.m.unit*x.l.qty:0),0)}});
  return {gente:G,n:G.reduce((s,g)=>s+g.n,0),total:G.reduce((s,g)=>s+g.total,0)};
}
/* lo que se cobra: lo de todos, con los platos iguales juntos, y una nota para que cocina sepa de quién es cada cosa */
export function pedido({n,host,gente},items){
  const c=cuenta(gente,items),todo=new Map();
  for(const g of c.gente)for(const {l,m} of g.L)if(m){const k=JSON.stringify([l.id,l.v,l.ex]),y=todo.get(k);if(y)y.qty+=l.qty;else todo.set(k,{kind:'item',id:l.id,qty:l.qty,...(l.v?{variant:l.v}:{}),...(l.ex.length?{extras:l.ex}:{})})}
  const con=c.gente.filter(g=>g.n),larga=`Ronda ${n} de ${host}. `+con.map(g=>`${g.name}: ${g.L.filter(x=>x.m).map(({l,m})=>`${l.qty} ${m.i.name}${m.elegido?` (${m.elegido})`:''}`).join(', ')}`).join('. ');
  return {lines:[...todo.values()],total:c.total,nota:larga.length<=NOTA?larga:`Ronda ${n} de ${host}, para ${con.length} personas`};
}
/* dónde se sienta cada uno en el dibujo, en tanto por ciento. El primero, abajo */
export const sillas=(n,r=39)=>Array.from({length:n},(_,i)=>{const a=Math.PI/2+i*2*Math.PI/Math.max(n,1);return {x:+(50+r*Math.cos(a)).toFixed(2),y:+(50+r*Math.sin(a)).toFixed(2)}});
