/* F1 · datos FICTICIOS para el ensayo (tu-semana.html). Tienen la misma forma que devuelve la base, y pasan por las mismas cuentas.
   ?caso=nuevo (pocas ventas) · sin-horario · igual (ningún día flojea) · error · apagado  */
import {answers,shift,weekday,normalizeCosts} from './commerce/insights.mjs';
import {normalizeSites} from './commerce/locations.mjs';
const B='assets/biblioteca/',D=(id,name,price,category,image,weight)=>({id,name,price,category,image:B+image+'.webp',weight,minor:Math.round(parseFloat(price.replace(',','.'))*100)});
export const DISHES=[D('croquetas','Croquetas de jamón','9 €','Tapas','tapas/croquetas-jamon',10),D('gambas','Gambas al ajillo','14,50 €','Tapas','tapas/gambas-ajillo',8),D('tortilla','Tortilla de patatas','8 €','Tapas','tapas/tortilla-patatas',7),D('padron','Pimientos de Padrón','7,50 €','Tapas','tapas/pimientos-padron',4),D('ensaladilla','Ensaladilla rusa','8,50 €','Tapas','tapas/ensaladilla-rusa',4),D('albondigas','Albóndigas en salsa','10 €','Tapas','tapas/albondigas',3),
  D('rabo','Rabo de toro al vino tinto','21 €','Principales','carnes/rabo-toro',5),D('lubina','Lubina a la brasa','24 €','Principales','pescados/lubina-brasa',4),D('ceviche','Ceviche de corvina','16 €','Principales','pescados/ceviche',2),
  D('queso','Queso manchego y membrillo','12 €','Para compartir','tapas/queso-manchego',3),D('jamon','Jamón ibérico','22 €','Para compartir','tapas/jamon-iberico',2),D('tarta','Tarta de queso','7 €','Postres','postres/tarta-queso',4),D('tiramisu','Tiramisú','7 €','Postres','postres/tiramisu',2)];
const day=[['13:00','16:00'],['20:00','23:30']],HOURS={mon:[],tue:day,wed:day,thu:day,fri:day,sat:day,sun:day};
const LABELS=[['tapas','Tapas','Small plates'],['principales','Principales','Mains'],['para-compartir','Para compartir','To share'],['postres','Postres','Desserts']].map(([id,es,en],order)=>({id,labels:{es,en},order}));
export function demoCall(q){
  const caso=q.get('caso')||'',cfg={dishes:DISHES.map(({weight,minor,...d})=>d),modules:{storefront:{catalog:{categories:LABELS,items:[]},locations:[{id:'centro',timezone:'Europe/Madrid',hours:caso==='sin-horario'?{}:HOURS}]}}};
  let costs={vat:10,costs:q.get('costes')==='no'?{}:{croquetas:210,gambas:560,tortilla:165,rabo:690,lubina:2300,tarta:180}},fail=caso==='error'?1:0;
  let s=20261228;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},pick=()=>{let r=rnd()*DISHES.reduce((a,d)=>a+d.weight,0);for(const d of DISHES)if((r-=d.weight)<0)return d;return DISHES[0]};
  function raw(end){
    s=20261228;const from=shift(end,-55),online=[],level={mon:0,tue:4,wed:7,thu:7,fri:11,sat:13,sun:9},people=[];let n=0;
    if(caso==='nuevo'){for(let i=0;i<9;i++)online.push({d:shift(end,-i%5),ref:'n'+i,total:2350,refunded:0,known:i<2,lines:[{id:'croquetas',kind:'item',qty:1,totalMinor:900},{id:'gambas',kind:'item',qty:1,totalMinor:1450}]});return {first:shift(end,-4),currency:'EUR',online,pos:[],people:[{first:shift(end,-3),next:null}],costs}}
    for(let i=0;i<56;i++){const d=shift(from,i),w=weekday(d),k=caso==='igual'?(w==='mon'?0:8):level[w]&&Math.max(1,level[w]+Math.round(rnd()*4-2));
      for(let j=0;j<k;j++){const set=new Set();set.add(pick().id);while(rnd()<.62&&set.size<5)set.add(pick().id);if(set.has('croquetas')&&rnd()<.5)set.add('padron');if(set.has('rabo')&&rnd()<.55)set.add('tarta');
        const lines=[...set].map(id=>{const x=DISHES.find(y=>y.id===id),qty=rnd()<.2?2:1;return {id,kind:'item',name:x.name,qty,totalMinor:x.minor*qty}}),total=lines.reduce((a,l)=>a+l.totalMinor,0);online.push({d,ref:'p'+(++n),total,refunded:rnd()<.01?total:0,known:rnd()<.55,lines})}}
    for(let i=0;i<48;i++){const first=shift(end,-31-Math.floor(rnd()*130)),r=rnd();people.push({first,next:r<.42?shift(first,3+Math.floor(rnd()*26)):r<.6?shift(first,31+Math.floor(rnd()*20)):null})}
    return {first:shift(end,-170),currency:'EUR',online,pos:[],people,costs};
  }
  return async b=>{
    await new Promise(r=>setTimeout(r,250));if(caso==='apagado')return {ok:false,status:503,reason:'unavailable'};if(fail){fail--;return {ok:false,status:502}}
    if(b.action==='insights-costs'){if(q.get('guardar')==='falla')return {ok:false,status:502};const c=normalizeCosts(b.costs,DISHES.map(d=>d.id));if(!c.ok)return {ok:false,status:422};costs={vat:b.vat,costs:Object.fromEntries(Object.entries({...costs.costs,...c.costs}).filter(([,v])=>v!==null))};return {ok:true,status:200,...costs}}
    return {ok:true,status:200,...answers({data:raw(b.endDate),config:cfg,sites:normalizeSites(cfg.modules.storefront.locations),end:b.endDate})};
  };
}
