/* Ensayo del evento: contesta como el servidor, en el navegador y con gente INVENTADA. ?papel=puerta|cocina · ?cuando=antes · ?estado=sin-red|caducado|no-vale|vacio · ?estilo=noche */
import {contentFrom} from './commerce/invitacion.mjs';
import {boardFrom,marksFrom} from './commerce/evento.mjs';
import {auto,people,plan} from './commerce/evento-mesas.mjs';
export const DEMO_ID='00000000-0000-4000-8000-00000000e2e2';
const hoy=n=>new Date(Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'})+'T12:00:00Z')+n*864e5).toISOString().slice(0,10),uid=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const L=[['Marta Rivas',2,'Leo, frutos secos',2],['Andrés y Pilar',1,'',2],['Tío Julián',0,'',1],['Los de Vigo',5,'Un celíaco',4],['Carmen Soto',0,'',0],['Lucía y Edu',3,'',0],['Prima Rosa',1,'',2],['Nacho',0,'Marisco',1],['Familia Prado',4,'',0],['Inés',1,'',0],['Don Ramiro',1,'',2],['Bea y Clara',1,'',0],['Los abuelos',1,'Sin sal',2],['Hugo',0,'',0],['Sofía Lago',2,'',0]];
const G={2:[{name:'Vigo · Leo',diet:'Celíaco',age:'menor'}],0:[{name:'Leo Rivas',diet:'',age:'menor'},{name:'Noa Rivas',diet:'',age:'bebe'}],3:[{name:'',diet:''},{name:'Mateo',diet:'Huevo',age:'menor'}]},BUS=['todo','','vuelta','todo'],SON=['Chan Chan','','Volare','','Paquito el Chocolatero'];
const P=['paella-de-marisco','carrillera-al-vino-tinto','arroz-de-verduras'],T=['tarta-de-queso','fruta-de-temporada'];
export function demoApi(q=new URLSearchParams(location.search)){
  const how=q.get('estado'),dia=q.get('cuando')==='antes'?12:0,fail=(status,reason)=>({status,ok:false,reason});
  const content=contentFrom({title:'Las bodas de plata de Nuria y Tomás',hosts:'Nuria y Tomás',time:'14:00',place:'Casa Aurora, en el jardín del olivo',look:'jardin',kind:'boda',ask:['menores','cuidados','transporte','cancion'],style:q.get('estilo')||'jardin',font:'playfair',camino:[['Olivo','Pasa la fuente. Es la segunda a la derecha, bajo el árbol grande.'],['Romero','Junto a la barra, al lado de los rosales.'],['Laurel','La primera al bajar los escalones.']],house:'Casa Aurora',brand:'#5b2230',color:'#5b2230',
    choose:[{label:'Plato principal',options:[{label:'Paella de marisco',photo:'assets/carta-pop/plato-paella.webp'},{label:'Carrillera al vino tinto',photo:'assets/biblioteca/carnes/carrillera-vino.webp'},{label:'Arroz de verduras'}]},{label:'Postre',options:[{label:'Tarta de queso',photo:'assets/biblioteca/postres/tarta-queso.webp'},{label:'Fruta de temporada'}]}]});
  const replies=how==='vacio'?[]:[...L.map(([name,extra,diet,arrived],i)=>({id:uid(i+1),name,coming:true,extra,diet,guests:G[i]&&extra>=G[i].length?G[i]:[],ride:BUS[i%4],song:SON[i]||'',picks:Array.from({length:1+extra},(_,k)=>(i+k)%7===6?{}:{'plato-principal':P[(i+k)%3],postre:T[(i*2+k)%5?0:1]}),arrived:dia?0:arrived,at:dia||!arrived?0:Date.now()-6e5,door:false})),
    {id:uid(90),name:'Elena',coming:false,extra:0,diet:'',picks:[],arrived:0,at:0,door:false},{id:uid(91),name:'Óscar',coming:false,extra:0,diet:'',picks:[],arrived:0,at:0,door:false}];
  /* las mesas del ensayo: las coloca el mismo motor que el Studio */
  const N=['Olivo','Romero','Laurel','Tomillo','Azahar','Lavanda','Jazmín'],gente=people(replies),mapa=how==='vacio'?null:auto(plan({},gente),gente,n=>N[n-1]||'Mesa '+n);if(mapa)for(const r of replies)if(r.coming)r.tables=Array.from({length:1+r.extra},(_,i)=>mapa.tables.find(m=>m.id===mapa.at[r.id+':'+i]?.split('.')[0])?.name||'');
  const board=role=>({status:200,ok:true,role,...boardFrom({content,event:hoy(dia),closes:hoy(dia-5),capacity:60,open:dia>5,day:dia?'before':'open',now:Date.now(),replies:replies.map(r=>({...r,alert:!!r.diet})).filter(r=>role!=='kitchen'||r.coming),units:how==='vacio'?[]:[{label:'Familia Prado',seats:5,answer:true},{label:'Los primos de Lugo',seats:4,answer:null},{label:'Tía Amparo',seats:2,answer:null}]},role),
    ...(role==='organizer'?{quote:{id:'f_ensayo',people:45,room:'El jardín del olivo',style:'round',menuName:'Menú de celebración',totalMinor:202500,today:202500,state:'current',expiresAt:new Date(Date.now()+9e8).toISOString()},book:'00000000-0000-4000-8000-00000000d1d1'}:{})});
  return async(action,b={})=>{
    await new Promise(r=>setTimeout(r,160));if(how==='sin-red'||window.sinCobertura)throw new TypeError('sin red');if(how==='caducado')return fail(410,'expired');if(how==='no-vale')return fail(403,'key');
    if(action==='eventoVer')return board(b.role);
    if(dia)return fail(409,'early');const m=marksFrom(b.marks);if(!m)return fail(422,'form');
    for(const x of m){const r=replies.find(y=>y.id===x.id);if(r){if(x.at>=r.at)Object.assign(r,{arrived:x.n,at:x.at})}else if(x.name)replies.push({id:x.id,name:x.name,coming:false,extra:0,diet:'',picks:[],arrived:x.n,at:x.at,door:true})}
    return board('door');
  };
}
