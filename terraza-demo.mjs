/* F38 · datos FICTICIOS para el ensayo (terraza-ensayo.html): reservas, mesas y cielo inventados. La base vive en esta página; las reglas son las de verdad.
   ?caso=seco · vacio · sinsitio · sinplano · ciego · error · cocina · lleno · largo   ·   ?mueve=falla · ocupada */
import {clave} from './commerce/llegada.mjs';import {dentro,mesaDe} from './commerce/terraza.mjs';
const M=(name,kind,min,max)=>({name,kind,min,max});
export function demo(q=new URLSearchParams()){
  const caso=q.get('caso');let falla=caso==='error'?1:0,raro=q.get('mueve');
  const R=(id,day,time,guest,party,table,o={})=>({id,day,time,guest,party,table,notes:'',pendiente:false,...o});
  const B={day:'2027-01-14',time:'12:05',sitio:caso==='sinsitio'?null:{lat:38.3452,lon:-.481,provider:'met-norway',endpoint:''},tables:[M('Terraza 1','terraza',1,2),M('Terraza 2','terraza',2,4),M('Terraza 3','terraza',2,4),M('Terraza 4','terraza',4,6),M('Mesa 1','sala',1,2),M('Mesa 2','sala',2,4),M('Mesa 3','sala',2,4),M('Mesa 4','sala',3,6),M('Reservado','reservado',6,12)],sinMesa:2,
    reservas:[R('1','2027-01-14','14:00','Nora Vidal',2,'Terraza 1'),R('2','2027-01-14','21:00','Familia Ortega',4,'Terraza 2',{notes:'Trona para el pequeño'}),R('3','2027-01-14','21:30','Cumple de Lola',6,'Terraza 4',{pendiente:true}),R('4','2027-01-14','21:00','Pau',4,'Mesa 2'),R('5','2027-01-16','21:00','Marta e Iván',2,'Terraza 1'),R('6','2027-01-22','14:30','Hugo',3,'Terraza 3')]};
  const C={'2027-01-14 14':[17,'Parcialmente nuboso','sun-cloud',2,null,0,11],'2027-01-14 21':[11,'Lluvia','rain',63,null,2.4,24],'2027-01-16 21':[13,'Despejado','sun',0,null,0,9]};
  if(caso==='seco')C['2027-01-14 21']=C['2027-01-16 21'];if(caso==='vacio')B.reservas=B.reservas.filter(r=>r.id==='4');if(caso==='sinplano')B.tables=B.tables.filter(t=>t.kind!=='terraza');
  if(caso==='lleno')B.reservas.push(R('8','2027-01-14','21:00','Otra',6,'Mesa 4'),R('9','2027-01-14','21:00','Otra',8,'Reservado'));
  if(caso==='largo'){Object.assign(B.reservas[1],{guest:'María de los Ángeles Fernández-Villaverde y acompañantes',notes:'Prefieren una mesa tranquila, lejos de la puerta y de la cocina; una persona va en silla de ruedas'});B.tables[6].name='Mesa redonda del fondo, junto al ventanal del patio'}
  const vista=o=>structuredClone({...B,...o,reservas:B.reservas.map(({guest,notes,pendiente,...r})=>mesaDe(B,r.table)?.kind==='terraza'?{...r,guest,notes,pendiente,fuera:true}:r)});
  return {tiempo:async r=>{if(caso==='ciego')return null;const c=C[`${r.day} ${r.time.slice(0,2)}`];return c?{kind:'forecast',temp:c[0],text:c[1],icon:c[2],code:c[3],rain:c[4],mm:c[5],wind:c[6]}:{kind:'far'}},
    call:async b=>{await new Promise(r=>setTimeout(r,20));if(falla-->0)throw Error('red');if(caso==='cocina')return {ok:false,reason:'role'};if(b.action==='terraza')return vista({ok:true});
      if(raro==='falla'){raro='';throw Error('red')}const r=B.reservas.find(x=>x.id===b.id);if(raro==='ocupada'){raro='';B.reservas.push({...r,id:'80',table:b.a});return vista({ok:false,reason:'busy'})}
      if(clave(r.table)!==clave(b.de))return vista({ok:false,reason:'changed'});if(mesaDe(B,b.a).kind!=='terraza'&&!dentro(B,r).some(t=>t.name===b.a))return vista({ok:false,reason:'busy'});r.table=b.a;return vista({ok:true})}};
}
