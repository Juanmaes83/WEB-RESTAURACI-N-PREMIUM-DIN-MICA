/* F58 · datos FICTICIOS para el ensayo (costes-ensayo.html). La base es de mentira y vive en esta página; las cuentas son las de verdad.
   ?caso=vacio · error · apagado · equipo   ·   ?guardar=falla · choque */
import {libro,costesDe} from './commerce/costes.mjs';
import {DISHES} from './insights-demo.mjs';
const I=(id,nombre,unidad,precio,merma=0)=>({id,nombre,unidad,precio,merma});
const ING=[I('aceite','Aceite de oliva virgen','l',890),I('patata','Patata','kg',130,15),I('huevo','Huevo','ud',28),I('cebolla','Cebolla','kg',140,12),I('lubina','Lubina','kg',1980,42),I('limon','Limón','ud',22),I('rabo','Rabo de toro','kg',1490,8),I('vino','Vino tinto','l',420),I('zanahoria','Zanahoria','kg',110,14),I('gamba','Gamba blanca','kg',2390,38),I('ajo','Ajo','kg',640,10),I('guindilla','Guindilla','kg',2400)];
const L=(ing,cantidad)=>({ing,cantidad});
const REC={tortilla:{raciones:6,lineas:[L('patata',900),L('huevo',8),L('cebolla',200),L('aceite',150)]},lubina:{raciones:1,lineas:[L('lubina',240),L('patata',150),L('aceite',20),L('limon',.5)]},rabo:{raciones:8,lineas:[L('rabo',3200),L('vino',1500),L('cebolla',500),L('zanahoria',400),L('aceite',80)]},gambas:{raciones:1,lineas:[L('gamba',160),L('aceite',60),L('ajo',12),L('guindilla',1)]}};
export const platos=()=>DISHES.map(d=>({id:d.id,es:d.name,en:d.name,image:d.image,precio:d.minor,varios:d.id==='jamon'}));
export function demoCall(q){
  const caso=q.get('caso')||'';let book=caso==='vacio'?{ingredientes:[],recetas:{}}:{ingredientes:ING,recetas:REC},vat=10,revision=caso==='vacio'?0:3,costs=caso==='vacio'?{}:{croquetas:185,ensaladilla:212,queso:940,tarta:690,...costesDe(book)},falla=caso==='error'?1:0,choca=q.get('guardar')==='choque';
  const ya=()=>JSON.parse(JSON.stringify({ok:true,status:200,vat,costs,revision,book}));
  return async b=>{
    await new Promise(r=>setTimeout(r,200));if(caso==='apagado')return {ok:false,status:503,reason:'unavailable'};if(caso==='equipo')return {ok:false,status:403,reason:'owner-only'};if(falla){falla--;return {ok:false,status:502,reason:'retry'}}
    if(b.action==='costes')return ya();
    if(q.get('guardar')==='falla')return {ok:false,status:502};
    if(choca||b.revision!==revision){choca=false;revision++;costs={...costs,croquetas:199};return {ok:false,status:409,reason:'conflict'}}
    const {ok,ingredientes,recetas}=libro(b.book);if(!ok)return {ok:false,status:422,reason:'book'};
    book={ingredientes,recetas};vat=b.vat;revision++;costs=Object.fromEntries(Object.entries({...costs,...b.manual,...costesDe(book)}).filter(([,v])=>v!==null));return ya();
  };
}
