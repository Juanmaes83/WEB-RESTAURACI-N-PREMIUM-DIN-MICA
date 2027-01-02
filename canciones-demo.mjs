/* Ensayo de las canciones: contesta como el servidor, en el navegador. Canciones y artistas INVENTADOS.
   ?ver=mesa|dj · ?estado=sin-red|pausa|momento|tarde|no-vale|caducado|vacio|no-vale */
import {contentFrom} from './commerce/invitacion.mjs';
import {MAXIMO,cancionDe,momentoDe,momentos} from './commerce/canciones.mjs';
const uid=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const F=[['Verano en el patio','Los Faroles','played',4],['La última ronda','Carmela Ríos','yes',6],['Bailemos en la cocina','Dúo Almendra','yes',3],['Carretera de la costa','Nacho Vela','yes',2],['Mil farolillos','Orquesta Marea','wait',5],['No me sueltes','Lía Montes','wait',1],['Otra vez tú','Los Faroles','wait',1],['Ruido a las tres','Martillo','no',1]];
export function demoApi(q=new URLSearchParams(location.search)){
  const how=q.get('estado'),rol=q.get('ver')==='dj'?'dj':'host',fail=(status,reason)=>({status,ok:false,reason}),hoy=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
  const c=contentFrom({title:'Las bodas de plata de Nuria y Tomás',hosts:'Nuria y Tomás',time:'14:00',place:'Casa Aurora',look:'jardin',style:'jardin',font:'playfair',house:'Casa Aurora',brand:'#5b2230',color:'#5b2230',actos:['Comida','La tarta','El primer baile','El ramo'].map((titulo,i)=>({id:'a'+i,dia:0,inicio:`${14+i*2}:00`,fin:'',titulo}))});
  let l=how==='vacio'?[]:F.map(([title,artist,status,wants],i)=>({id:uid(i+1),title,artist,status,wants,norm:cancionDe(title,artist).norm,mia:false})),now=l.find(s=>s.status==='yes')?.id||null,paused=how==='pausa',moment=how==='momento'?'El primer baile':'',dj=false;if(moment)now=null;
  const de=id=>l.find(s=>s.id===id),cara=s=>s?{id:s.id,title:s.title,artist:s.artist}:null,usa=()=>l.filter(s=>s.mia&&['wait','yes'].includes(s.status)).length,cola=()=>l.filter(s=>s.status==='yes'&&s.id!==now);
  const api=async(action,b={})=>{
    await new Promise(r=>setTimeout(r,120));if(how==='sin-red'||window.sinCobertura)throw new TypeError('sin red');if(how==='no-vale')return fail(403,'key');if(how==='caducado')return fail(410,'expired');
    if(action==='vozCancionVer')return {status:200,ok:true,content:c,event:hoy,max:MAXIMO,used:usa(),can:!paused&&how!=='tarde',why:how==='tarde'?'after':'paused',moment,now:cara(de(now)),next:cola().slice(0,5).map(cara),mine:l.filter(s=>s.mia).map(s=>({...cara(s),status:s.status,now:s.id===now,ahead:s.status==='yes'?cola().filter(x=>l.indexOf(x)<l.indexOf(s)).length:null}))};
    if(action==='vozCancionPide'){const x=cancionDe(b.title,b.artist);if(!x)return fail(422,'form');if(paused)return fail(409,'paused');const ya=l.find(s=>s.norm===x.norm);if(ya&&(ya.mia||['no','played'].includes(ya.status)))return {status:200,ok:true,estado:ya.status,joined:false,again:true};if(usa()>=MAXIMO)return fail(409,'full');if(ya){ya.mia=true;ya.wants++;return {status:200,ok:true,estado:ya.status,joined:true,again:false}}l.push({id:b.song,title:x.title,artist:x.artist,norm:x.norm,status:'wait',wants:1,mia:true});return {status:200,ok:true,estado:'wait',joined:false,again:false}}
    if(action==='vozCancionQuita'){const s=de(b.song);if(!s?.mia)return fail(422,'song');s.mia=false;if(!--s.wants&&s.status==='wait')l=l.filter(x=>x!==s);return {status:200,ok:true}}
    if(action==='vozCancionMesa')return {status:200,ok:true,role:rol,content:c,momentos:momentos(c),event:hoy,paused,moment,now:cara(de(now)),...(rol==='host'?{dj}:{}),songs:l.filter(s=>s.id!==now).map(s=>({...cara(s),status:s.status,wants:s.wants}))};
    if(action==='vozCancionLlave'){if(rol!=='host')return fail(403,'key');dj=true;return {status:200,ok:true,dj:'E'.repeat(32)}}
    if(action!=='vozCancionHace')return fail(422,'form');
    const s=de(b.song),w=b.what;
    if(w==='yes'||w==='no'){if(!s)return fail(422,'song');s.status=w;if(w==='no'&&now===s.id)now=null}
    else if(w==='pause'||w==='open')paused=w==='pause';else if(w==='moment'){moment=momentoDe(b.label);if(!moment)return fail(422,'form');now=null}else if(w==='end')moment='';
    else{if(moment)return fail(409,'moment');if((b.now||null)!==now)return fail(409,'changed');const x=w==='play'?s:cola()[0];if(now&&now!==x?.id)de(now).status='played';if(x)x.status='yes';now=x?.id||null}
    return {status:200,ok:true};
  };
  window.cancionesEnsayo=api;return api;
}
