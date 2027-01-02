/* F59 · datos FICTICIOS para el ensayo (prevision-ensayo.html). El libro es de mentira y siempre el mismo; las cuentas son las de verdad.
   ?caso=nueva · vacia · grande · dudas · error · apagado   ·   ?hoy=AAAA-MM-DD   ·   ?hora=HH:MM */
import {prevision} from './commerce/prevision.mjs';
import {shift,weekday} from './commerce/insights.mjs';
import {normalizeSites} from './commerce/locations.mjs';
const DIA=86400000,DIAS7=['mon','tue','wed','thu','fri','sat','sun'],LLENO={wed:[14,18],thu:[16,26],fri:[24,44],sat:[38,52],sun:[46,14]};
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),hoy=/^\d{4}-\d\d-\d\d$/.test(q.get('hoy')||'')?q.get('hoy'):new Intl.DateTimeFormat('en-CA').format(new Date()),hora=/^\d\d:\d\d$/.test(q.get('hora')||'')?q.get('hora'):'11:20',minuto=+hora.slice(0,2)*60+ +hora.slice(3),ahora=Date.parse(`${hoy}T${hora}:00Z`);let corta=caso==='error'?1:0,s=7;
  const az=()=>(s=s*16807%2147483647)/2147483647,x=caso==='grande'?9:1,L=[],P=[],desde=caso==='nueva'?-10:caso==='vacia'?0:-63;
  for(let i=desde;i<=6&&caso!=='vacia';i++){const d=shift(hoy,i),ll=LLENO[weekday(d)];if(!ll)continue;
    ll.forEach((g,k)=>{for(let n=Math.round(g*x*(.82+az()*.36));n>0;){const p=Math.min(n,[2,2,4,2,3,6][Math.floor(az()*6)]*x),h=k?['20:30','21:00','21:30','22:00'][Math.floor(az()*4)]:['13:30','14:00','14:30'][Math.floor(az()*3)],a=Date.parse(`${d}T${h}:00Z`)-(az()<.3?0:az()*az()*9*DIA),cae=az()<.09;n-=p;
      if(a>ahora)continue;const viva=Date.parse(`${d}T${h}:00Z`)>ahora;L.push({d,h,n:p,a,fin:cae&&!viva?'no':viva?'?':'si',c:cae?Date.parse(`${d}T${h}:00Z`)-az()*DIA:a})}
      for(let n=Math.round((k?7:3)*(.7+az()*.6));n>0;n--){const a=Date.parse(`${d}T${k?'20':'13'}:45:00Z`)-az()*5400000;if(a<=ahora)P.push({d,h:k?'21:00':'14:00',n:1,a,fin:'si',c:a})}})}
  if(caso==='dudas')for(const f of L)if(f.d<hoy&&f.d>=shift(hoy,-49)&&f.h==='21:00')f.fin='?';
  const H=[['13:00','16:00'],['20:00','23:30']],sites=normalizeSites([{id:'centro',hours:Object.fromEntries(DIAS7.map(d=>[d,LLENO[d]?H:[]]))}]);
  return async()=>{
    await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
    return JSON.parse(JSON.stringify({status:200,ok:true,hoy,hora,sedes:caso==='grande'?2:1,...prevision({reservas:L,pedidos:P,sites,hoy,ahora,minuto})}));
  };
}
