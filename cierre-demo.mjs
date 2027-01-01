/* F24 · datos FICTICIOS para el ensayo (cierre-ensayo.html). La base es de mentira y vive en esta página; las reglas son las de verdad.
   ?caso=vacio · error · apagado · cocina · lleno   ·   ?cerrar=falla · entra */
import {falta,clave,decisiones,GRUPOS} from './commerce/cierre.mjs';
const P=(id,ref,at,o={})=>({id,ref,at,status:'ready',mode:'pickup',mesa:null,mas:0,...o}),R=(id,guest,party,time,o={})=>({id,guest,party,time,day:'2027-01-14',status:'confirmed',table:'',...o});
const TODO=()=>({pedido:[P('p1','FS-2041','2027-01-14T21:10:00Z',{mesa:'Mesa 4',lines:[{n:2,name:'Arroz del señoret'},{n:1,name:'Croquetas de jamón'}]}),P('p2','FS-2044','2027-01-14T21:45:00Z',{mode:'delivery',status:'out_for_delivery',lines:[{n:1,name:'Pulpo a la brasa'},{n:2,name:'Ensaladilla'},{n:1,name:'Tarta de queso'}],mas:2})],
  reserva:[R('r1','Familia Ortega',5,'21:00',{table:'8'}),R('r2','Marta L.',2,'21:30',{table:'3'}),R('r3','Grupo Delta',9,'21:30',{table:'Reservado'}),R('r4','Iván',2,'22:00',{status:'pending'})],
  aviso:[{id:'a1',kind:'cuenta',status:'enviado',table:'Mesa 6',at:'2027-01-14T22:50:00Z'}],espera:[{id:'e1',guest:'Lucía',party:3,status:'waiting',at:'2027-01-14T20:40:00Z',table:null}],
  tarea:[{id:'ci-fuegos',label:'Fuegos y gas cerrados',owner:'Jefe de cocina',evidence:true},{id:'ci-caja',label:'Caja cuadrada',owner:'Encargado de sala',evidence:true},{id:'ci-alarma',label:'Alarma conectada',owner:'Encargado de sala',evidence:false}]});
export function demoCall(q){
  const caso=q.get('caso')||'';let A=TODO(),ultimo={at:'2027-01-14T00:20:00Z',day:'2027-01-13',carried:[{kind:'reserva',id:'r1',why:'Preguntar si pagaron la señal'},{kind:'tarea',id:'puerta',label:'Puerta de atrás',why:'Llamar al cerrajero'}]},hechas={},falla=caso==='error'?1:0,entra=q.get('cerrar')==='entra',cae=q.get('cerrar')==='falla';
  if(caso==='vacio'){for(const k of GRUPOS)A[k]=[];ultimo=null}
  if(caso==='lleno')A.reserva=Array.from({length:40},(_,i)=>R('x'+i,'María Fernanda Etxeberria-Gorostiza '+(i+1),12,'21:15',{table:'Terraza del fondo, junto al olivo'}));
  const ve=()=>JSON.parse(JSON.stringify({ok:true,status:200,day:'2027-01-14',tz:'Europe/Madrid',now:'2027-01-14T23:40:00Z',luego:caso==='vacio'?{pedido:0,reserva:0}:{pedido:1,reserva:3},hechas,abierto:A,ultimo}));
  return async b=>{
    await new Promise(r=>setTimeout(r,150));if(caso==='apagado')return {ok:false,status:503,reason:'unavailable'};if(caso==='cocina')return {ok:false,status:403,reason:'role'};if(falla){falla--;return {ok:false,status:502,reason:'retry'}}
    if(b.action==='cierre')return ve();
    if(cae){cae=false;return {ok:false,status:502,reason:'retry'}}
    if(entra){entra=false;A.pedido.push(P('p9','FS-2050','2027-01-14T23:38:00Z',{status:'pending',lines:[{n:1,name:'Café solo'}]}))}
    const m=decisiones(b.decisions),sin=GRUPOS.flatMap(k=>A[k].filter(x=>falta(k,x,m.get(clave(k,x.id)))).map(x=>({kind:k,id:x.id})));if(sin.length)return {...ve(),ok:false,status:409,reason:'open',falta:sin};
    const carried=[];for(const k of GRUPOS)A[k]=A[k].filter(x=>{const d=m.get(clave(k,x.id));if(d.to==='luego'){carried.push({kind:k,id:x.id,why:d.why,...(k==='tarea'?{label:x.label}:{})});return true}if(k==='tarea')(hechas['2027-01-14']??={})[x.id]=d.why;return false});
    ultimo={at:'2027-01-14T23:42:00Z',day:'2027-01-14',carried};return ve();
  };
}
