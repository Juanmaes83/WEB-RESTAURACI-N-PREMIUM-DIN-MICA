/* Ensayo de los mensajes de voz: contesta como el servidor, en el navegador. Los nombres son INVENTADOS y lo que suena es un murmullo hecho a máquina, no una voz.
   ?ver=mesa · ?estado=sin-red|pausa|tarde|no-vale|caducado|vacio · ?n=<mensajes, con ver=mesa> */
import {contentFrom} from './commerce/invitacion.mjs';
import {HZ,limpiarWav,wav} from './commerce/voz-fiesta.mjs';
const uid=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,F=[['Marta',14],['Tío Julián',41],['Los de Vigo',22],['Inés',9],['',6],['Abuela Carmen',58],['Hugo',17]];
/* sílabas y silencios: la tira se parece a la de alguien hablando */
const murmullo=(s,k)=>{let f=k*7919+1;const az=()=>(f=(f*16807)%2147483647)/2147483647,m=new Float32Array(HZ*s);let i=0;while(i<m.length){const l=Math.floor(HZ*(.09+az()*.17)),a=az()<.16?0:.18+az()*.5,w=2*Math.PI*(120+k*17+az()*60)/HZ;for(let j=0;j<l&&i<m.length;j++,i++){const e=Math.sin(Math.PI*j/l);m[i]=a*e*(Math.sin(w*j)*.6+Math.sin(w*2.01*j)*.28+Math.sin(w*3.3*j)*.12)}}return wav(m)};
export function demoApi(q=new URLSearchParams(location.search)){
  const how=q.get('estado'),mesa=q.get('ver')==='mesa',fail=(status,reason)=>({status,ok:false,reason}),espera=ms=>new Promise(r=>setTimeout(r,ms)),corte=()=>how==='sin-red'||window.sinCobertura,hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
  const content=contentFrom({title:'Las bodas de plata de Nuria y Tomás',hosts:'Nuria y Tomás',time:'14:00',place:'Casa Aurora',look:'jardin',style:'jardin',font:'playfair',house:'Casa Aurora',brand:'#5b2230',color:'#5b2230'});
  let l=[];const mio=(id,author,bytes,at)=>{const x=limpiarWav(bytes);return {id,author,seconds:x.segundos,peaks:x.rayas,at,url:URL.createObjectURL(new Blob([x.bytes],{type:'audio/wav'}))}};
  if(mesa&&how!=='vacio'){const n=Math.min(200,Number(q.get('n'))||F.length),hechos=F.map(([a,s],i)=>mio(uid(i+1),a,murmullo(s,i+1),0));l=Array.from({length:n},(_,i)=>({...hechos[i%F.length],id:uid(i+1),at:Date.now()-(n-i)*37*6e4}))}
  const api=async(action,b={})=>{
    await espera(140);if(corte())throw new TypeError('sin red');if(how==='no-vale')return fail(403,'key');if(how==='caducado')return fail(410,'expired');
    if(action==='vozVer')return {status:200,ok:true,content,event:hoy,max:3,used:l.length,can:!['pausa','tarde'].includes(how),why:how==='pausa'?'paused':'after',mine:l.map(({id,seconds,peaks})=>({id,seconds,peaks}))};
    if(action==='vozMete')return how==='pausa'?fail(409,'paused'):l.length>=3?fail(409,'full'):{status:200,ok:true,url:'ensayo:'+b.voice};
    if(action==='vozLista'){const x=api.subidas.get(b.voice);if(!x||!limpiarWav(x.bytes))return fail(422,'voice');l.push(mio(b.voice,x.author,x.bytes,Date.now()));return {status:200,ok:true}}
    if(action==='vozQuitar'||action==='vozBorrar'){const n=l.length;l=l.filter(x=>x.id!==b.voice);return l.length<n?{status:200,ok:true}:fail(422,'voice')}
    if(action==='vozMesa')return {status:200,ok:true,content,event:hoy,total:l.length,seconds:l.reduce((a,x)=>a+x.seconds,0),voices:l.slice(b.offset||0,(b.offset||0)+48)};
    return fail(422,'form');
  };
  api.subidas=new Map();api.put=async(url,x)=>{await espera(220);if(corte())throw new TypeError('sin red');api.subidas.set(x.id,x)};window.vozEnsayo=api;return api;
}
