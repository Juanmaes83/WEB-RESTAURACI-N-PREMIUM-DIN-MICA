/* Ensayo de la cámara de la fiesta: contesta como el servidor, en el navegador, con fotos de la casa y nombres INVENTADOS.
   ?ver=espera|album|mesa · ?estado=sin-red|antes|pausa|no-vale|caducado|vacio · ?en=<segundos hasta el revelado> · ?n=<fotos, con ver=mesa> · ?vista=sala (con ver=album, ya reveladas; ?paso=, ?cada= y ?corte= en segundos) · ?look=natural · ?estilo=noche */
import {contentFrom} from './commerce/invitacion.mjs';
export const DEMO_ID='00000000-0000-4000-8000-00000000ca5a';
const uid=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,M='./assets/momentos/',H='./assets/biblioteca/momentos-horas-grupos/',C='./assets/biblioteca/celebraciones/';
const F=[[M+'vaho-calor.webp','Marta',2048,1360,14.1],[M+'vaho-templado.webp','Leo',2048,1360,14.6],[H+'horas-alta-comida.webp','Tío Julián',1086,1920,14.9],[H+'horas-ancha-vermut.webp','Inés',1920,1086,15.2],[M+'vaho-lluvia.webp','Los de Vigo',2048,1360,15.4],[C+'tarta-en-barra.webp','Marta',1400,1086,17.3],[C+'tres-copas.webp','Hugo',1400,1086,17.5],[M+'sala-ancha.webp','',2048,1158,17.8],[M+'noche-alta-1.webp','Inés',1086,1921,21.1],[M+'noche-ancha-3.webp','Leo',1920,1086,21.3],[H+'horas-alta-cena.webp','Carmen',1086,1920,21.4],[M+'noche-ancha-5.webp','Hugo',1920,1086,21.7],[M+'noche-alta-4.webp','Tío Julián',1086,1921,21.9]];
export function demoApi(q=new URLSearchParams(location.search)){
  const how=q.get('estado'),ver=q.get('ver'),hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}),dia=Date.parse(hoy+'T00:00:00Z')-36e5-(ver==='album'?864e5:0),fail=(status,reason)=>({status,ok:false,reason});
  const content=contentFrom({title:'Las bodas de plata de Nuria y Tomás',hosts:'Nuria y Tomás',time:'14:00',place:'Casa Aurora',look:'jardin',style:q.get('estilo')||'jardin',font:'playfair',house:'Casa Aurora',brand:'#5b2230',color:'#5b2230'});
  const L=Number(q.get('n'))>13?Array.from({length:Math.min(400,Number(q.get('n')))},(_,i)=>{const x=[...F[i%13]];x[4]=14+i*8/400;return x}):F;
  const fotos=how==='vacio'?[]:L.map(([url,author,w,h,t],i)=>({id:uid(i+1),url,author,w,h,at:dia+t*36e5,status:ver==='mesa'&&L!==F?'yes':ver==='mesa'?(i<8?'wait':i<12?'yes':'no'):[4,9].includes(i)&&ver!=='album'?'wait':'yes',mine:q.get('vista')!=='sala'&&(i===0||i===5)}));if(ver==='album'&&fotos[5])fotos[5].status='wait';
  let reveal=ver==='album'?Date.now()-36e5:Date.now()+(Number(q.get('en'))||(ver==='espera'?11*3600+1500:19*3600+1500))*1e3,mine=ver==='espera'||ver==='album'?fotos.filter(f=>f.mine):[];
  const usadas=()=>mine.length,revealed=()=>Date.now()>=reveal,pub=({url,...f})=>f,corte=()=>how==='sin-red'||window.sinCobertura,espera=ms=>new Promise(r=>setTimeout(r,ms));
  const api=async(action,b={})=>{
    await espera(140);if(corte())throw new TypeError('sin red');if(how==='no-vale')return fail(403,'key');if(how==='caducado')return fail(410,'expired');
    if(action==='camaraVer')return {status:200,ok:true,content,event:hoy,now:Date.now(),reveal,revealed:revealed(),shots:24,look:q.get('look')||'pelicula',used:usadas(),can:!how&&ver!=='espera'&&!revealed(),why:{antes:'before',pausa:'paused'}[how]||'after',mine:mine.map(f=>({id:f.id,at:f.at,status:revealed()?f.status:'hidden'}))};
    if(action==='camaraFoto')return mine.some(f=>f.id===b.shot)?{status:200,ok:true,done:true}:usadas()>=24?fail(409,'full'):{status:200,ok:true,url:'ensayo:'+b.shot};
    if(action==='camaraLista'){const x=api.subidas.get(b.shot);if(!x)return fail(422,'photo');const f={id:b.shot,url:URL.createObjectURL(new Blob([x.bytes],{type:'image/jpeg'})),author:x.author||'',w:4,h:3,at:x.at,status:'wait',mine:true};const i=await createImageBitmap(await(await fetch(f.url)).blob());Object.assign(f,{w:i.width,h:i.height});mine.push(f);fotos.push(f);return {status:200,ok:true}}
    if(action==='camaraQuitar'){mine=mine.filter(f=>f.id!==b.shot);const i=fotos.findIndex(f=>f.id===b.shot);if(i>=0)fotos.splice(i,1);return {status:200,ok:true}}
    if(action==='camaraAlbum'){if(!revealed())return fail(409,'hidden');const l=fotos.filter(f=>f.status==='yes'||f.mine);const o=b?.offset||0;return {status:200,ok:true,total:l.length,photos:l.slice(o,o+48)}}
    if(action==='camaraMesa'){const n=s=>fotos.filter(f=>f.status===s).length;return {status:200,ok:true,content,event:hoy,now:Date.now(),reveal,revealed:revealed(),counts:{wait:n('wait'),yes:n('yes'),no:n('no'),people:how==='vacio'?0:7},photos:fotos.filter(f=>f.status===(b.status||'wait')).sort((x,y)=>x.at-y.at).slice(b.offset||0,(b.offset||0)+48)}}
    if(action==='camaraMarcar'){let n=0;for(const f of fotos)if(b.shots.includes(f.id)){f.status=b.status;n++}return {status:200,ok:true,marked:n}}
    return fail(422,'form');
  };
  window.camaraEnsayo=api;api.subidas=new Map();api.put=async(url,x)=>{await espera(220);if(corte())throw new TypeError('sin red');api.subidas.set(x.id,x);return true};
  return api;
}
