/* F58 · Lo que deja cada plato: las cuentas (1/1/2027). Puro: sin red ni DOM. Lo usan el servidor (al guardar) y el Studio (mientras se escribe).
   · Dinero en céntimos enteros. El precio de la carta lleva IVA; los costes, no.
   · Un coste se escribe a mano o sale de la receta: cantidad limpia × precio de compra ÷ lo que se aprovecha, entre las raciones. Se redondea una vez, al final.
   · Si a una receta le falta un dato, ese plato no tiene coste. Nunca se estima ni se da por cero.
   · Lo que deja el plato no es beneficio: faltan personal, alquiler, luz y comisiones.
   Ver docs/COSTE-POR-PLATO.md */
export const TOPE=Object.freeze({ingredientes:300,lineas:40,recetas:400,raciones:200,merma:90,precio:1e6,cantidad:1e5});
/* unidad de compra → cómo se pone en el plato */
export const UNIDADES=Object.freeze({kg:1000,l:1000,ud:1});
const ID=/^[a-z0-9-]{1,40}$/,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},list=v=>Array.isArray(v)?v:[];
const txt=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
export const plano=s=>txt(s,80).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const dishOk=id=>typeof id==='string'&&id.length>0&&id.length<=160&&!['__proto__','constructor','prototype'].includes(id);

/* lo guardado o lo que llega, entero o con la lista de lo que está mal. Nada se arregla en silencio */
export function libro(raw){
  const r=obj(raw),errors=[],ingredientes=[],ids=new Set(),names=new Set(),recetas={};
  const I=list(r.ingredientes),R=Object.entries(obj(r.recetas));
  if(I.length>TOPE.ingredientes||R.length>TOPE.recetas)errors.push({code:'full'});
  for(const x of I.slice(0,TOPE.ingredientes)){
    const n=txt(x?.nombre,60),id=x?.id,merma=x?.merma??0,precio=x?.precio??null;
    if(!ID.test(id||'')||ids.has(id)||!n||names.has(plano(n))||!Object.hasOwn(UNIDADES,x.unidad||'')||!Number.isInteger(merma)||merma<0||merma>TOPE.merma||(precio!==null&&!(Number.isInteger(precio)&&precio>=0&&precio<=TOPE.precio))){errors.push({code:'ingredient',id:String(id||'').slice(0,40)});continue}
    ids.add(id);names.add(plano(n));ingredientes.push({id,nombre:n,unidad:x.unidad,precio,merma});
  }
  for(const [dish,x] of R.slice(0,TOPE.recetas)){
    const L=list(x?.lineas),seen=new Set();
    const ok=dishOk(dish)&&Number.isInteger(x?.raciones)&&x.raciones>=1&&x.raciones<=TOPE.raciones&&L.length>0&&L.length<=TOPE.lineas&&L.every(l=>ids.has(l?.ing)&&!seen.has(l.ing)&&seen.add(l.ing)&&Number.isFinite(l.cantidad)&&l.cantidad>0&&l.cantidad<=TOPE.cantidad);
    if(!ok){errors.push({code:'recipe',id:String(dish).slice(0,160)});continue}
    recetas[dish]={raciones:x.raciones,lineas:L.map(l=>({ing:l.ing,cantidad:Math.round(l.cantidad*100)/100}))};
  }
  return {ok:!errors.length,errors,ingredientes,recetas};
}
/* lo que cuesta una línea, en céntimos sin redondear; null si no se sabe */
export function linea(l,ing){
  if(!ing||ing.precio===null||!(l.cantidad>0))return null;
  return l.cantidad/UNIDADES[ing.unidad]*ing.precio/(1-ing.merma/100);
}
export function coste(receta,porId){
  if(!receta?.lineas?.length)return null;let s=0;
  for(const l of receta.lineas){const c=linea(l,porId.get(l.ing));if(c===null)return null;s+=c}
  return Math.round(s/receta.raciones);
}
export const indice=ingredientes=>new Map(ingredientes.map(i=>[i.id,i]));
/* el coste de cada plato con receta; null borra el que hubiera, para no dejar uno que ya no es verdad */
export function costesDe(b){const m=indice(b.ingredientes);return Object.fromEntries(Object.entries(b.recetas).map(([id,r])=>[id,coste(r,m)]))}

/* el reparto de un precio: IVA + coste + lo que queda = precio, al céntimo */
export function reparto(precio,costeMinor,vat){
  if(!Number.isInteger(precio)||precio<=0)return null;
  const neto=Math.round(precio/(1+vat/100)),iva=precio-neto;
  if(!Number.isInteger(costeMinor))return {precio,iva,neto,coste:null,queda:null,pct:null};
  const queda=neto-costeMinor;return {precio,iva,neto,coste:costeMinor,queda,pct:neto?queda/neto:null};
}
/* platos que llevan un ingrediente */
export const usa=(b,ing)=>Object.entries(b.recetas).filter(([,r])=>r.lineas.some(l=>l.ing===ing)).map(([id])=>id);
/* «3,50», «3.50», «3 €» → céntimos · vacío → null · otra cosa → NaN. «12» → número con decimales */
export const centimos=v=>{const s=String(v??'').replace(/[€\s]/g,'').replace(',','.');if(!s)return null;return /^\d{1,5}(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN};
export const numero=v=>{const s=String(v??'').replace(/\s/g,'').replace(',','.');if(!s)return null;return /^\d{1,6}(\.\d{1,2})?$/.test(s)?Number(s):NaN};
