/* C39 · quién prepara qué: la barra o la cocina. Sin red y sin DOM: lo usan el servidor y las pruebas.
   Las bebidas de la Bodega van solas a la barra. El dueño añade categorías enteras de su carta (cócteles, cafés…) en modules.barra.categories.
   El puesto se apunta en cada línea al entrar el pedido (st:'bar'): si el dueño cambia el reparto a mitad del servicio, lo que ya estaba no se mueve.
   Dormido salvo BARRA_COCINA_TEST. Ver docs/BARRA-Y-COCINA.md */
import {createRequire} from 'node:module';
import {buildCatalog} from './catalog.mjs';
import {prepLines} from './kitchen-board.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js'),orderModel=require('../class32-order-model.js');

export const STATIONS=['bar','kitchen'];
const OVER=['ready','picked_up','out_for_delivery','delivered'];

/* la carta publicada → {ids de barra, categorías para que el dueño elija} */
export function reparto(snapshot){
  const config=projectModel.toRuntime(snapshot||{}).config||{},m=config.modules||{};
  const picked=new Set((Array.isArray(m.barra?.categories)?m.barra.categories:[]).map(String));
  const cat=buildCatalog({locationId:'local',dishes:config.dishes||[],pizzas:[],drinks:orderModel.drinks(m.cellar),order:m.order,admin:m.storefront?.catalog||null,lang:'es'},orderModel);
  const seen=new Map();
  for(const i of cat.items){const c=seen.get(i.categoryId)||{id:i.categoryId,label:i.category,count:0,fixed:true};c.count++;if(!i.drink)c.fixed=false;seen.set(i.categoryId,c)}
  return {bar:new Set(cat.items.filter(i=>i.drink||picked.has(i.categoryId)).map(i=>i.id)),
    categories:[...seen.values()].map(c=>({...c,bar:c.fixed||picked.has(c.id)}))};
}
/* al entrar el pedido: cada línea (y cada plato de un menú) con su puesto */
export const conPuesto=(lines,bar)=>(lines||[]).map(l=>l.kind==='combo'?{...l,choices:(l.choices||[]).map(c=>bar.has(c.itemId)?{...c,st:'bar'}:c)}:bar.has(l.id)?{...l,st:'bar'}:l);
export const puestoDe=p=>p.st==='bar'?'bar':'kitchen';
/* las partes de un pedido. Con un solo puesto no hay partes: el pedido se mueve entero, como siempre */
export function partes({lines,parts,status}){
  const prep=prepLines(lines),ids=STATIONS.filter(s=>prep.some(p=>puestoDe(p)===s));
  if(ids.length<2)return [];
  return ids.map(id=>({id,status:OVER.includes(status)?'ready':status==='pending'||status==='cancelled'?'pending':['preparing','ready'].includes(parts?.[id])?parts[id]:'pending',
    lines:prep.filter(p=>puestoDe(p)===id).map(p=>({name:p.name,qty:p.qty}))}));
}
