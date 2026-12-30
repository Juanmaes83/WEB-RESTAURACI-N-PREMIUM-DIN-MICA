/* Bodas, lote 2 (B27, B28, B29, B43, B46) · quién se sienta dónde. Reglas puras: las usan el Studio, el servidor y las pruebas.
   plano = {n, shown, tables:[{id,name,shape,seats}], at:{'<respuesta>:<persona>':'<mesa>.<silla>'}}. La persona 0 es quien contestó; las demás, sus acompañantes.
   Nadie ocupa dos sillas y ninguna silla tiene a dos. Quien deja de venir suelta la suya sola. Ver docs/INVITACIONES.md */
export const SHAPES={round:14,long:24},MAX_TABLES=60;
const text=(v,n)=>typeof v==='string'?v.replace(/[\0-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
const tope=s=>SHAPES[s]||SHAPES.round;
/* la gente que hay que sentar: solo quien ha dicho que viene */
export const people=replies=>(replies||[]).filter(r=>r.coming&&!r.door).flatMap(r=>Array.from({length:1+(r.extra||0)},(_,i)=>{const g=i?r.guests?.[i-1]||{}:r;
  return {key:r.id+':'+i,of:r.id,i,name:text(g.name,60),who:text(r.name,60),unit:text(r.unit,60),age:i&&(g.age==='menor'||g.age==='bebe')?g.age:'',diet:!!g.diet}}));
/* un plano roto, viejo o con gente que ya no viene se queda en lo que vale */
export function plan(raw,gente){
  const p={n:Number.isInteger(raw?.n)?raw.n:0,shown:raw?.shown===true,tables:[],at:{}},vale=new Set((gente||[]).map(x=>x.key)),mesas=new Map(),usadas=new Set();
  for(const m of Array.isArray(raw?.tables)?raw.tables.slice(0,MAX_TABLES):[]){const id=String(m?.id||''),shape=m?.shape==='long'?'long':'round';if(!/^t[a-z0-9]{1,8}$/.test(id)||mesas.has(id))continue;
    const x={id,name:text(m.name,40)||id.slice(1),shape,seats:Math.max(1,Math.min(tope(shape),Math.floor(m.seats)||1))};mesas.set(id,x);p.tables.push(x)}
  for(const [k,v] of Object.entries(raw?.at||{})){const [id,s]=String(v).split('.'),m=mesas.get(id);if(!vale.has(k)||!m||!/^\d{1,2}$/.test(s||'')||Number(s)>=m.seats||usadas.has(v))continue;usadas.add(v);p.at[k]=v}
  return p;
}
export const seated=(p,id)=>{const l=Array(p.tables.find(m=>m.id===id)?.seats||0).fill('');for(const [k,v] of Object.entries(p.at)){const [t,s]=v.split('.');if(t===id)l[s]=k}return l};
export const waiting=(p,gente)=>gente.filter(x=>!p.at[x.key]);
/* las sillas libres seguidas, dando la vuelta a la mesa, para que una familia no quede salteada */
function hueco(l,n){const N=l.length,libre=[...l.keys()].filter(i=>!l[i]);if(libre.length<n)return libre;for(let a=0;a<N;a++){const r=Array.from({length:n},(_,k)=>(a+k)%N);if(r.every(i=>!l[i]))return r}return libre.slice(0,n)}
/* sentar a una o varias personas. Con silla: si está ocupada, se cambian el sitio. Devuelve otro plano, o null si no caben */
export function sit(p,keys,id,seat=null){
  const m=p.tables.find(x=>x.id===id);if(!m||!keys.length)return null;const at={...p.at};
  if(keys.length===1&&seat!=null){const v=id+'.'+seat,k=keys[0];if(seat<0||seat>=m.seats)return null;const otra=Object.keys(at).find(x=>at[x]===v),antes=at[k];if(otra===k)return p;if(otra){if(antes)at[otra]=antes;else delete at[otra]}at[k]=v;return {...p,at}}
  for(const k of keys)delete at[k];const s=hueco(seated({...p,at},id),keys.length);if(s.length<keys.length)return null;keys.forEach((k,i)=>at[k]=id+'.'+s[i]);return {...p,at};
}
export const lift=(p,keys)=>{const at={...p.at};for(const k of keys)delete at[k];return {...p,at}};
const nueva=p=>{let i=1;while(p.tables.some(m=>m.id==='t'+i))i++;return 't'+i};
export function addTable(p,name,shape='round',seats=8){if(p.tables.length>=MAX_TABLES)return null;return {...p,tables:[...p.tables,{id:nueva(p),name:text(name,40),shape,seats:Math.min(tope(shape),seats)}]}}
/* al cambiar una mesa nadie se queda en una silla que ya no existe: se recoloca en la misma si cabe, y si no, vuelve a «por sentar» */
export function editTable(p,id,x){
  const m=p.tables.find(t=>t.id===id);if(!m)return p;const shape=x.shape||m.shape,seats=Math.max(1,Math.min(tope(shape),x.seats??m.seats)),q={...p,tables:p.tables.map(t=>t.id===id?{...t,...x,shape,seats,name:x.name!=null?text(x.name,40):t.name}:t)};
  const l=seated(p,id),fuera=l.slice(seats).filter(Boolean),libre=l.slice(0,seats).map((k,i)=>k?-1:i).filter(i=>i>=0),at={...q.at};for(const k of fuera){const s=libre.shift();if(s==null)delete at[k];else at[k]=id+'.'+s}return {...q,at};
}
export const dropTable=(p,id)=>({...lift(p,seated(p,id).filter(Boolean)),tables:p.tables.filter(t=>t.id!==id)});
/* sentar solos a quienes faltan: cada familia entera en la mesa donde mejor encaja; si no cabe en ninguna, mesa nueva. No mueve a quien ya está sentado */
export function auto(p,gente,nombre=n=>'Mesa '+n){
  const g=new Map();for(const x of waiting(p,gente))g.set(x.of,[...(g.get(x.of)||[]),x.key]);
  /* primero quien ya tiene a alguien suyo sentado, para que no le quiten el sitio; después, las familias grandes */
  const ya=new Set(Object.keys(p.at).map(k=>k.split(':')[0]));
  for(const [of,keys] of [...g].sort((a,b)=>ya.has(b[0])-ya.has(a[0])||b[1].length-a[1].length)){
    let resto=keys;while(resto.length){
      const libres=p.tables.map(m=>{const l=seated(p,m.id);return {m,n:l.filter(k=>!k).length,suya:l.some(k=>k.startsWith(of+':'))}}).filter(x=>x.n>=resto.length).sort((a,b)=>b.suya-a.suya||a.n-b.n);
      if(libres.length){p=sit(p,resto,libres[0].m.id);break}
      const largo=resto.length>10,q=addTable(p,nombre(p.tables.length+1),largo?'long':'round',largo?Math.min(24,resto.length+resto.length%2):10);if(!q)return p;p=q;const m=q.tables.at(-1);p=sit(p,resto.slice(0,m.seats),m.id);resto=resto.slice(m.seats);
    }
  }
  return p;
}
/* lo que conviene mirar antes de darlo por bueno: familias separadas y menores en una mesa sin ningún adulto de su familia */
export function warnings(p,gente){
  const out=[],mesa=k=>p.at[k]?.split('.')[0]||'',f=new Map();for(const x of gente)f.set(x.of,[...(f.get(x.of)||[]),x]);
  for(const l of f.values()){const s=l.filter(x=>mesa(x.key)),t=[...new Set(s.map(x=>mesa(x.key)))];if(t.length>1)out.push({kind:'split',name:l[0].who,tables:t});
    for(const x of s)if(x.age&&!l.some(y=>!y.age&&mesa(y.key)===mesa(x.key)))out.push({kind:'alone',name:x.name||l[0].who,own:!!x.name,tables:[mesa(x.key)]})}
  return out;
}
/* el cartel de la entrada: por orden alfabético, solo nombres y mesa. Quien no dio nombre va con quien contestó. Ninguna alergia */
export const poster=(p,gente)=>{const n=new Map(p.tables.map(m=>[m.id,m.name])),l=[];for(const x of gente){const t=p.at[x.key]?.split('.')[0];if(!t)continue;const name=x.name||x.who,y=l.find(o=>o.name===name&&o.id===t&&o.of===x.of);if(y)y.n++;else l.push({name,id:t,of:x.of,table:n.get(t),n:1})}return l.sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'}))};
/* lo que recibe cada enlace: el nombre de la mesa de cada persona de una respuesta, en orden; '' es sin mesa */
export const tablesFrom=(raw,n)=>Array.isArray(raw)&&raw.some(Boolean)?Array.from({length:n},(_,i)=>text(raw[i],40)):[];
/* respuestas de un papel (puerta, cocina…) → mesas con su gente */
export function byTable(replies){const m=new Map();for(const r of replies||[])(r.tables||[]).forEach((t,i)=>{if(t)m.set(t,[...(m.get(t)||[]),{r,i}])});return [...m].map(([name,l])=>({name,l})).sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}))}
