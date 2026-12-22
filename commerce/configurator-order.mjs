/* M13 · segundo tramo (22/12) — el plato montado entra en el pedido (Class 32). DORMIDO: la tienda solo se monta con
   ?tienda=ensayo y el servidor solo pone precio a estas líneas con CONFIGURADOR_TEST (nunca en Producción).

   · Registra el tipo de línea 'config' en RestaurantOrderModel, como FS05 con los menús (commerce/combo-order.mjs):
     valida la línea contra la plantilla publicada (`modules.configurator.templates`), le pone precio con la MISMA
     `quote` que usan la página y el servidor, y enseña en la bolsa lo que leerá cocina (pasos y alérgenos).
   · No consume platos de la carta (sus opciones no son platos): no toca la hornada ni lo vendido.
   · Sin adaptador registrado, la carta CONSERVA la línea sin cobrarla (class32-order-model.js). */
import {templatesFrom,revalidate,quote,kitchenText} from './configurator.mjs';

const W=globalThis;
const get=k=>{try{return W.RestaurantStudioConfig?.get?.(k)}catch{return undefined}};
export const templates=()=>templatesFrom({modules:{configurator:get('modules.configurator')}});

/* adaptador puro: list() → plantillas vigentes */
export function adapterFor(list=templates){
  const byId=id=>list().find(t=>t.id===id)||null;
  return {
    sanitize(l){
      if(Number(l?.v)>1)return l;                                    /* versión futura: se conserva sin cobrar */
      const t=byId(l?.templateId);if(!t)return null;                 /* la plantilla ya no está publicada */
      const v=revalidate(t,l);return v.ok?{...v.line}:null;          /* agotado o incompatible hoy: fuera entero */
    },
    price(l){
      const t=byId(l?.templateId);if(!t)return null;
      const q=quote(t,l.picks,1,l.suggestion===true);if(!q.ok)return null;
      return {name:t.name,image:'',labels:kitchenText(t,{...l,qty:1}).split('\n').slice(1),unit:q.unitMinor/100};
    },
    components:()=>[]
  };
}

let registered=false;
export function register(){
  const M=W.RestaurantOrderModel;
  if(registered||!M?.registerLineType)return registered;
  registered=M.registerLineType('config',adapterFor());
  return registered;
}

/* la bolsa de la carta (misma clave que Class 32: restaurant-order:<marca>); una línea igual suma cantidad */
export function addConfigToBag(storage,key,line){
  let v={};try{v=JSON.parse(storage.getItem(key)||'{}')||{}}catch{v={}}
  const bag=Array.isArray(v.bag)?v.bag:[];
  const hit=bag.find(x=>x&&x.type==='config'&&x.key===line.key);
  if(hit)hit.qty=Math.min(50,(Number(hit.qty)||0)+line.qty);else bag.push({...line});
  storage.setItem(key,JSON.stringify({...v,bag}));
  return {key,count:bag.reduce((s,l)=>s+(Number(l?.qty)||0),0)};
}
