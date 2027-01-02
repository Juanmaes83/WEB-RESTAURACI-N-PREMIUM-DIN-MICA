/* F54 · datos FICTICIOS para el ensayo (locales-ensayo.html). Las cuentas son las de verdad.
   ?caso=calma · dos · muchos · largo · error · corte · apagado   ·   ?ahora=AAAA-MM-DDTHH:MMZ */
import {normalizeSites} from './commerce/locations.mjs';
import {diaDe,estado} from './commerce/locales.mjs';
import {shift} from './commerce/insights.mjs';
const S=(h,tz='Europe/Madrid')=>normalizeSites([{id:'a',timezone:tz,hours:h}]),T=x=>Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,x]));
export const IDS=['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000005'];
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),fijo=Date.parse(q.get('ahora')||'');let v=0;
  const L=[
    {nombre:'Casa Ficticia · Puerto',tono:'#1f5a46',sites:S(T([['13:00','16:30'],['20:00','23:30']])),version:9,publicada:9,d:{gente:46,faltan:28,llega:{h:'14:30',n:6},llaman:2,llamanMin:4,pedidos:5,tarde:1},n:[46,12,0,18,24,52,61]},
    {nombre:'Casa Ficticia · Centro',tono:'#8f1d16',sites:S(T([['09:00','23:59'],['23:59','00:30']])),version:14,publicada:12,d:{gente:31,faltan:9,llega:{h:'15:00',n:2},pedidos:3},n:[31,22,19,20,26,38,40]},
    {nombre:'Taberna Inventada',tono:'',sites:S({...T([['20:00','01:30']]),mon:[]}),version:4,publicada:4,d:{gente:18,faltan:18,llega:{h:'20:30',n:4}},n:[18,7,0,5,9,22,27]}];
  if(caso==='calma')Object.assign(L[0].d,{llaman:0,tarde:0});if(caso==='dos')L.pop();
  if(caso==='muchos')L.push({nombre:'Horno de Mentira',tono:'#8a5a12',sites:S(T([['07:00','14:00']])),version:1,publicada:null,d:{},n:[0,0,0,0,0,0,0]},{nombre:'Casa Ficticia · Canarias',tono:'#27496b',sites:S(T([['13:00','16:00']]),'Atlantic/Canary'),version:2,publicada:2,d:{gente:1,faltan:1,confirmar:3},n:[1,0,0,0,3,8,2]});
  if(caso==='largo')Object.assign(L[0],{nombre:'Esternocleidomastoideamente la casa de comidas de siempre, junto al puerto viejo'});
  return async()=>{v++;await new Promise(r=>setTimeout(r,20));if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};if((caso==='error'&&v===1)||(caso==='corte'&&v===2))throw new Error('red');
    const now=fijo||Date.now();return JSON.parse(JSON.stringify({status:200,ok:true,ahora:new Date(now).toISOString(),faltan:caso==='muchos'?1:0,locales:L.map((l,i)=>{const hoy=diaDe(l.sites,now);return estado({...l,id:IDS[i],d:{...l.d,dias:l.n.map((n,k)=>({d:shift(hoy,k),n}))},now})})}))};
}
