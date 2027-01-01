/* F23 · datos FICTICIOS para el ensayo (llegada-ensayo.html). La base es de mentira y vive en esta página; las reglas son las de verdad.
   ?caso=vacio · error · apagado · cocina · qr · lleno   ·   ?sentar=falla · ocupada */
import {clave,estados} from './commerce/llegada.mjs';
const M=(id,name,zone,min,max,shape,x,y,w,h)=>({id,name,zone,min,max,shape,x,y,w,h,rot:0});
const PLAN={width:100,height:74,zones:[{id:'terraza',name:'Terraza',kind:'terraza',x:0,y:0,w:100,h:25,shape:'rect'},{id:'sala',name:'Sala',kind:'sala',x:0,y:25,w:64,h:49,shape:'rect'},{id:'reservado',name:'Reservado',kind:'reservado',x:64,y:25,w:36,h:49,shape:'rect'}],
  features:[{type:'window',x:6,y:24.4,w:52,h:1.2,label:''},{type:'door',x:26,y:71,w:12,h:3,label:'Entrada'},{type:'kitchen',x:2,y:67,w:18,h:7,label:'Cocina'},{type:'plant',x:93,y:2,w:5,h:5,label:''}]};
const TABLES=[M('t1','Terraza 1','terraza',1,2,'round',6,11,8,8),M('t2','Terraza 2','terraza',2,4,'round',25,10,9,9),M('t3','Terraza 3','terraza',2,4,'round',45,10,9,9),M('t4','Terraza 4','terraza',4,6,'rect',69,10,15,9),
  M('m1','Mesa 1','sala',1,2,'round',6,35,8,8),M('m2','Mesa 2','sala',2,4,'rect',22,35,12,8),M('m3','Mesa 3','sala',2,4,'rect',43,35,12,8),M('m4','Mesa 4','sala',3,6,'round',26,53,11,11),M('m5','Mesa 5','sala',1,2,'round',48,54,8,8),M('r1','Reservado','reservado',6,12,'rect',71,43,22,13)];
const AHORA='2027-01-14T20:05:00.000Z',hace=m=>new Date(Date.parse(AHORA)-m*6e4).toISOString(),DIA='2027-01-14';
const R=(id,guest,party,time,table='',o={})=>({id,status:'confirmed',guest,party,table,day:DIA,time,channel:'phone',notes:'',since:hace(600),...o});
const espera=ms=>new Promise(r=>setTimeout(r,ms));
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),largo=caso==='lleno';let falla=caso==='error'?1:0,raro=q.get('sentar'),serie=90;
  const B={day:DIA,tz:'Europe/Madrid',now:AHORA,aqui:{day:DIA,time:'21:05'},plan:PLAN,tables:TABLES,avisos:[{kind:'cuenta',table:'Mesa 1'}],
    llegan:[R('1','Nora Vidal',2,'20:45'),R('2','Familia Ortega',4,'21:00','Mesa 3',{notes:'Trona para el pequeño'}),R('3','Hugo',5,'21:15','',{status:'pending'}),R('4','Marta e Iván',2,'21:45','Terraza 1'),R('5','Cumple de Lola',10,'22:00','Reservado')],
    sentados:[R('6','Sin reserva',2,'20:10','Mesa 1',{status:'seated',since:hace(55),channel:'walkin'}),R('7','Pau',4,'20:30','Terraza 2',{status:'seated',since:hace(28)})],
    espera:[{id:'1',status:'waiting',guest:'Iris',party:2,table:null,at:hace(12)}]};
  if(largo){B.llegan[0].guest='María de los Ángeles Fernández-Villaverde y acompañantes';B.llegan[0].notes='Prefieren una mesa tranquila, lejos de la puerta y de la cocina; una persona va en silla de ruedas';for(const t of TABLES.slice(0,9))if(!B.sentados.some(s=>clave(s.table)===clave(t.name)))B.sentados.push(R('5'+t.id.replace(/\D/g,'')+(t.id[0]==='t'?'1':'2'),'Mesa llena',t.max,'20:00',t.name,{status:'seated',since:hace(125)}))}
  if(caso==='vacio')Object.assign(B,{llegan:[],sentados:[],espera:[],avisos:[]});
  if(caso==='qr'){B.tables=['Mesa 1','Mesa 2','Barra','Terraza 1','Terraza 2','Mesa 7'].map((n,i)=>M('qr-'+i,n,'',1,null,'round',(i%3)*12+3,Math.floor(i/3)*12+4,6,6));B.plan={width:36,height:26,zones:[],features:[]};B.sentados=B.sentados.slice(0,1);B.llegan=B.llegan.slice(0,2);B.llegan[1].table=''}
  if(caso==='nada'){B.tables=[];B.plan={width:36,height:0,zones:[],features:[]}}
  const vista=x=>structuredClone({...B,...x});
  return async b=>{
    await espera(20);if(falla-->0)throw new Error('red');if(caso==='apagado')return {ok:false,reason:'unavailable'};if(caso==='cocina')return {ok:false,reason:'role'};
    if(b.action==='llegada')return vista({ok:true});
    if(b.action==='llegada-libre'){const i=B.sentados.findIndex(s=>s.id===b.id);if(i<0)return vista({ok:false,reason:'gone'});B.sentados.splice(i,1);return vista({ok:true})}
    if(raro==='falla'){raro='';throw new Error('red')}
    if(raro==='ocupada'){raro='';B.sentados.push(R('80','Otra persona',2,'21:05',b.table,{status:'seated',since:AHORA}));return vista({ok:false,reason:'busy'})}
    const l={reserva:B.llegan,espera:B.espera,mover:B.sentados}[b.kind],x=l?.find(y=>y.id===b.id);if(l&&!x)return vista({ok:false,reason:'gone'});
    const t=B.tables.find(y=>clave(y.name)===clave(b.table)),e=estados(B,x?{...x,kind:b.kind}:{kind:'nuevo',party:b.party}).get(t.id);
    if(e.que==='ocupada'&&e.de.id!==b.id)return vista({ok:false,reason:'busy'});if(e.que==='apartada')return vista({ok:false,reason:'held'});
    if(e.que==='pronto'){if(!b.force)return vista({ok:false,reason:'soon',guest:e.de.guest,time:e.de.time});B.llegan.find(y=>y.id===e.de.id).table=''}
    if(b.kind==='mover'){x.table=t.name;return vista({ok:true,id:x.id})}
    if(l)l.splice(l.indexOf(x),1);const s=R(b.kind==='reserva'?x.id:String(++serie),x?.guest||b.guest||'Sin reserva',x?.party||b.party,x?.time||'21:05',t.name,{status:'seated',since:AHORA,channel:b.kind==='reserva'?x.channel:'walkin'});B.sentados.push(s);return vista({ok:true,id:s.id});
  };
}
