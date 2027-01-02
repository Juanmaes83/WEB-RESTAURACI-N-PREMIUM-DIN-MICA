/* B77 · Un vino para cada plato del menú (2/1/2027). Puro: sin red ni DOM. Recibe la configuración publicada y los vinos que el sumiller ya ha filtrado (commerce/sumiller.mjs):
   lo agotado no llega hasta aquí, así que no se puede proponer. Los menús son los de siempre (Pedido › menús a tu gusto), y si «Tu fiesta» ofrece solo algunos, esos.
   modules.maridaje = {enabled, menus:{<menú>:{<plato>:{wine:'<vino>'|'no', sin:'<plato de la carta>'}}}}. El dueño puede no tocar nada: entonces propone el sumiller, y lo dice.
   Qué bebida no lleva alcohol lo dice el dueño: no se deduce nunca. Ver docs/VINO-POR-PLATO.md */
import {templatesFrom} from './configurator.mjs';
import {family,foodFit,price} from './sumiller.mjs';
const KEY=/^[a-z0-9][a-z0-9-]{0,79}$/,ID=/^[\w:.-]{1,120}$/,DRINK=/bebida|\bbeber\b|^barra\b|\bvinos?\b|bodega|caf[eé]|infusi|\bcopas?\b|refresco|drinks?\b|\bwines?\b|coffee/i,own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
export function normalizePairing(raw){
  const o=raw&&typeof raw==='object'?raw:{},menus={};
  for(const [m,steps] of Object.entries(o.menus&&typeof o.menus==='object'?o.menus:{}).slice(0,30))if(KEY.test(m)&&steps&&typeof steps==='object'){
    const S={};for(const [s,x] of Object.entries(steps).slice(0,30))if(KEY.test(s)&&x&&typeof x==='object'){const r={};for(const k of ['wine','sin'])if(typeof x[k]==='string'&&ID.test(x[k]))r[k]=x[k];if(Object.keys(r).length)S[s]=r}
    if(Object.keys(S).length)menus[m]=S}
  return {enabled:o.enabled===true,menus};
}
/* los menús a los que se les puede poner vino: los que se ofrecen hoy, sin los pasos de bebida */
export function menusFrom(config){
  const f=config?.modules?.fiesta,only=f?.enabled===true&&Array.isArray(f.menus)&&f.menus.length?new Set(f.menus):null;
  return templatesFrom(config).filter(m=>!only||only.has(m.id)).map(m=>({id:m.id,name:m.name,steps:m.steps.filter(s=>!DRINK.test(s.label)).map(s=>({id:s.id,label:s.label,shared:s.max>1,options:s.options.filter(o=>!o.soldOut).map(o=>o.label)})).filter(s=>s.options.length)})).filter(m=>m.steps.length).slice(0,6);
}
const same=(a,b)=>String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
const score=(w,label,step)=>{const p=w.pairs.find(x=>same(x.name,label));if(p)return {n:5,by:'casa',dish:p.name,text:p.why||''};const f=family({name:label})||family({name:step});return f?{n:foodFit(w,f).score,by:'tipo',food:f}:null};
const best=(l,used)=>l.map(x=>({...x,n:x.n-(used.has(x.w.id)?1.5:0)})).sort((a,b)=>b.n-a.n||(a.w.bottle??1e9)-(b.w.bottle??1e9)||a.w.name.localeCompare(b.w.name))[0];
/* el vino de un plato. Solo si se sabe qué es ese plato: si no está claro, no se propone nada. Entre dos que van igual de bien, el que no ha salido ya */
export function wineFor(wines,label,step='',used=new Set()){
  const b=best(wines.map(w=>({w,x:score(w,label,step)})).filter(o=>o.x&&o.x.n>=2).map(o=>({...o,n:o.x.n})),used);
  return b?{id:b.w.id,why:b.x.by==='casa'?{by:'casa',dish:b.x.dish,text:b.x.text}:{by:'tipo',food:b.x.food}}:null;
}
/* lo que va al centro se come todo: un solo vino, el que va bien con más platos, y se dice con cuáles */
export function wineShared(wines,labels,step='',used=new Set()){
  const b=best(wines.map(w=>{const go=labels.map(l=>({l,x:score(w,l,step)})).filter(o=>o.x&&o.x.n>=2);return {w,go,n:go.reduce((a,o)=>a+o.x.n,0)}}).filter(o=>o.go.length),used);
  return b?{id:b.w.id,why:{by:'varios',dishes:b.go.map(o=>o.l)}}:null;
}
/* lo que ve el cliente. names: los vinos de la bodega aunque estén agotados, para poder decir cuál falta */
export function pases(config,wines,{dishes=[],off=[],names=new Map()}={}){
  const P=normalizePairing(config?.modules?.maridaje);if(!P.enabled||!wines.length)return [];
  const has=new Map(wines.map(w=>[w.id,w])),gone=new Set(Array.isArray(off)?off:[]),menu=new Map(dishes.filter(d=>d?.id&&d.enabled!==false).map(d=>[String(d.id),d]));
  return menusFrom(config).map(m=>{const used=new Set();return {id:m.id,name:m.name,steps:m.steps.map(s=>{
    const c=own(own(P.menus,m.id),s.id)||{},d=c.sin&&!gone.has(c.sin)?menu.get(c.sin):null,sin=d?{name:String(d.name||''),price:price(d.price)}:null,base={id:s.id,label:s.label,...(s.shared?{shared:true}:{}),...(sin?.name?{sin}:{})};
    if(c.wine==='no')return {...base,no:true,options:s.options.map(label=>({label}))};
    if(c.wine&&has.has(c.wine)){used.add(c.wine);return {...base,options:s.options.map(label=>({label,wine:{id:c.wine,why:{by:'elige'}}}))}}
    const all=s.shared?wineShared(wines,s.options,s.label,used):null,options=s.options.map(label=>{const wine=s.shared?all:wineFor(wines,label,s.label,used);return wine?{label,wine}:{label}});if(options[0]?.wine)used.add(options[0].wine.id);
    return {...base,...(c.wine&&names.get(c.wine)?{gone:names.get(c.wine)}:{}),options};
  })}});
}
