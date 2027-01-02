/* F4 · El sumiller de tres preguntas: las cuentas. Puro: sin red ni DOM. Recibe la bodega ya saneada de Class 36 (class36-cellar-model.js) y la carta.
   Nunca propone nada que no esté en esa lista, y cada motivo dice de dónde sale: de la casa, o del tipo de vino en general. */
export const FOODS=['pescado','carne','arroz','verdura','queso','postre'],BODIES=['ligero','medio','intenso'];
/* con qué va bien cada tipo en general (0 no, 1 pasable, 2 bien, 3 muy bien). Solo cuenta si la casa no ha dicho otra cosa */
const FIT={tinto:{carne:3,queso:2,arroz:1,verdura:1},blanco:{pescado:3,verdura:3,arroz:2,queso:1},rosado:{arroz:3,verdura:2,pescado:2,queso:1,carne:1},espumoso:{pescado:2,queso:2,arroz:1,verdura:1,carne:1,postre:1},generoso:{queso:3,pescado:2,carne:1},dulce:{postre:3,queso:2}};
const BODY={espumoso:'ligero',blanco:'ligero',rosado:'ligero',tinto:'medio',generoso:'medio',dulce:'intenso'};
/* a qué familia pertenece un plato, por su nombre y su categoría. Si no está claro, a ninguna */
const WORDS={postre:/postre|tarta|helado|\bflan\b|arroz con leche|natillas|crema catalana|cuajada|mousse|coulant|sorbete|chocolate|dessert|cake|dulces?\b|torrija|brownie/i,arroz:/arroz|paella|risotto|fideu|pasta|\brice\b|noodle|espagueti|canel|lasa[nñ]a|raviol/i,pescado:/pescad|marisc|gamb|langost|pulpo|calamar|sepia|at[uú]n|salm[oó]n|bacalao|merluza|lubina|dorada|rodaballo|ostra|mejill|almeja|boquer|anchoa|vieira|ceviche|cangrej|fish|seafood|tuna|prawn|oyster|squid|octopus/i,carne:/carne|ternera|vaca|buey|chulet|solomillo|entrec|cordero|cerdo|ib[eé]ric[ao]s? a la|pollo|\bpato\b|conejo|secreto|carriller|cochinill|lech[oó]n|rabo de toro|\bpresa\b|costilla|beef|steak|lamb|pork|chicken|duck|burger|hamburg/i,queso:/queso|jam[oó]n|embutid|cecina|chorizo|charcut|cheese|\bham\b/i,verdura:/verdur|ensalad|tomate|berenjen|alcachof|calabac|esp[aá]rrag|\bsetas?\b|huerta|veget|salad|vegan/i};
export function family(d){const s=[d?.name,d?.category,d?.section].filter(x=>typeof x==='string').join(' ');return Object.keys(WORDS).find(k=>WORDS[k].test(s))||null}
/* «€28», «28 €», «28,50 €» → céntimos. Sin número claro, null: nunca se supone un precio */
export function price(s){const m=String(s??'').replace(/\s/g,'').match(/^(?:€|EUR)?(\d{1,4})(?:[.,](\d{1,2}))?(?:€|EUR)?$/i);if(!m)return null;const v=+m[1]*100+(m[2]?+m[2].padEnd(2,'0'):0);return v>0?v:null}
/* lo que el sumiller mira: vinos de la carta (la cerveza no entra), sin los agotados.
   off: la lista de agotados del Pedido (modules.order.unavailable), que ya distingue copa y botella: `bodega:<vino>:copa`. No hay otra lista de agotados.
   Un vino sale de aquí cuando está agotado todo lo que se vende de él; si solo se acabó la copa, sigue por botella */
export function list(cellar,dishes=[],off=[]){
  const gone=new Set(Array.isArray(off)?off:[]),sold=(w,k)=>gone.has(`bodega:${w.id}:${k}`)||gone.has(`bodega:${w.id}`),serve=(w,k,v)=>sold(w,k)?null:price(v);
  const left=w=>{const k=[['copa',w.glass],['botella',w.bottle]].filter(([,v])=>v);return k.length?k.some(([s])=>!sold(w,s)):!(sold(w,'copa')||sold(w,'botella'))};
  const by=new Map(dishes.filter(d=>d?.id).map(d=>[d.id,d]));
  return (cellar?.enabled?cellar.wines:[]).filter(w=>w.name&&w.type!=='cerveza'&&left(w)).map(w=>({id:w.id,name:w.name,type:w.type,do:w.do,vintage:w.vintage,grape:w.grape,notes:w.notes,bottle:serve(w,'botella',w.bottle),glass:serve(w,'copa',w.glass),body:BODIES.includes(w.body)?w.body:BODY[w.type]||'medio',own:BODIES.includes(w.body),image:w.image?.src||null,sample:!w.image?.src||/^(?:\.?\/)?assets\/biblioteca\//.test(w.image.src),label:w.label?.color||null,
    pairs:(w.dishes||[]).map(id=>by.get(id)).filter(Boolean).map(d=>({id:d.id,name:d.name,family:family(d),why:w.reasons?.[d.id]||''}))}));
}
/* topes que tienen sentido con los precios de esta carta: a un tercio y a dos tercios, redondeados a 5 € */
export function budgets(wines){
  const p=wines.map(w=>w.bottle).filter(Boolean).sort((a,b)=>a-b),up=v=>Math.ceil(v/500)*500,caps=[];
  if(p.length>1)for(const k of [1/3,2/3]){const c=up(p[Math.max(0,Math.ceil(p.length*k)-1)]);if(!caps.includes(c)&&c<p.at(-1))caps.push(c)}
  return {caps,glass:wines.some(w=>w.glass),bottle:p.length>0};
}
export const foodFit=(w,f)=>!f||f==='todo'?{score:2,by:'todo'}:(()=>{const p=w.pairs.find(x=>x.family===f);return p?{score:4,by:'casa',dish:p.name,why:p.why}:{score:FIT[w.type]?.[f]||0,by:'tipo'}})();
const okFood=(w,a)=>foodFit(w,a.food).score>=2,okBody=(w,a)=>!a.body||a.body==='igual'||w.body===a.body;
const okBudget=(w,a)=>!a.budget||a.budget==='sin'?true:a.budget==='copa'?!!w.glass:w.bottle!=null&&w.bottle<=a.budget;
export const passes=(w,a)=>({food:okFood(w,a),body:okBody(w,a),budget:okBudget(w,a)});
export const fits=(w,a)=>Object.values(passes(w,a)).every(Boolean);
/* respuestas de fuera: solo lo conocido */
export function answers(raw){const a=raw&&typeof raw==='object'?raw:{},b=a.budget;return {food:[...FOODS,'todo'].includes(a.food)?a.food:null,body:[...BODIES,'igual'].includes(a.body)?a.body:null,budget:['sin','copa'].includes(b)?b:Number.isInteger(b)&&b>0&&b<=1e6?b:null}}
/* lo más cercano cuando nada cumple todo (28/12, pedido por Juan: el resultado nunca sale vacío). En qué falla cada vino y cuánto pesa:
   primero cede el cuerpo, luego un precio algo mayor; que no pegue con la comida es lo último, y se dice */
export function misses(w,a){
  const out=[],i=k=>BODIES.indexOf(k);let cost=0;const f=foodFit(w,a.food).score;
  if(f<2){out.push({k:'food',food:a.food,some:f===1});cost+=f===1?2.2:6}
  if(!okBody(w,a)){const d=i(w.body)-i(a.body);out.push({k:'body',than:d>0?'mas':'menos'});cost+=Math.abs(d)>1?2.4:1}
  if(!okBudget(w,a)){if(a.budget==='copa'){out.push({k:'glass',bottle:w.bottle});cost+=2.8}else if(w.bottle==null){out.push({k:'price'});cost+=2.3}else{out.push({k:'budget',bottle:w.bottle,over:w.bottle-a.budget});cost+=2.4+2*(w.bottle-a.budget)/a.budget}}
  return {out,cost};
}
export function closest(wines,raw,max=3){
  const a=answers(raw),l=wines.map(w=>({w,m:misses(w,a),f:foodFit(w,a.food)})).sort((x,y)=>x.m.cost-y.m.cost||y.f.score-x.f.score||(x.w.bottle??1e9)-(y.w.bottle??1e9)||x.w.name.localeCompare(y.w.name));
  /* si alguno pega con la comida, no se enseña al lado otro que no */
  const ok=l.filter(o=>o.f.score>0);return (ok.length?ok:l).slice(0,max);
}
/* resultado: hasta tres vinos de la lista con sus motivos; si ninguno cumple todo, los más cercanos (close) con lo que no cumplen, y qué respuesta cambiar, con números de verdad */
export function find(wines,raw){
  const a=answers(raw),hit=wines.filter(w=>fits(w,a)).map(w=>({w,f:foodFit(w,a.food)}));
  hit.sort((x,y)=>y.f.score-x.f.score||(y.w.own-x.w.own)||((a.budget==='copa'?x.w.glass-y.w.glass:(x.w.bottle??1e9)-(y.w.bottle??1e9)))||x.w.name.localeCompare(y.w.name));
  const why=({w,f})=>({food:f.by==='casa'?{by:'casa',dish:f.dish,text:f.why}:{by:f.by,food:a.food},body:{by:w.own?'casa':'tipo',body:w.body},price:a.budget==='copa'?{glass:w.glass}:{bottle:w.bottle,cap:Number.isInteger(a.budget)?a.budget:null}});
  if(hit.length)return {ok:true,total:hit.length,wines:hit.slice(0,3).map(o=>({id:o.w.id,why:why(o)}))};
  const other=[];
  const more=wines.filter(w=>okFood(w,a)&&okBody(w,a)&&!okBudget(w,a));
  if(more.length){const up=more.map(w=>w.bottle).filter(v=>v!=null).sort((x,y)=>x-y)[0];other.push(Number.isInteger(a.budget)&&up?{change:'budget',to:Math.ceil(up/500)*500,count:more.filter(w=>w.bottle!=null&&w.bottle<=Math.ceil(up/500)*500).length}:{change:'budget',to:'sin',count:more.length})}
  for(const b of BODIES)if(b!==a.body){const c=wines.filter(w=>okFood(w,a)&&w.body===b&&okBudget(w,a)).length;if(c)other.push({change:'body',to:b,count:c})}
  if(!other.length&&a.food&&a.food!=='todo'){const c=wines.filter(w=>okBody(w,a)&&okBudget(w,a)).length;if(c)other.push({change:'food',to:'todo',count:c})}
  /* solo se cuentan como motivo las respuestas que sí cumple */
  const near=closest(wines,a).map(o=>{const y=why(o),no=new Set(o.m.out.map(m=>m.k));if(no.has('food'))y.food=null;if(no.has('body'))y.body=null;if(['glass','price','budget'].some(k=>no.has(k)))y.price=null;return {id:o.w.id,why:y,miss:o.m.out}});
  return {ok:true,total:0,close:near.length>0,wines:near,other};
}
