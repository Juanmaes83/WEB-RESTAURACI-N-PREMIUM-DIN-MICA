/* F57 · datos FICTICIOS para el ensayo (compras-ensayo.html). La base es de mentira y vive en esta página; las cuentas son las de verdad.
   ?caso=cocina · vacia · largo · error · apagado   ·   ?guarda=falla   ·   ?hoy=AAAA-MM-DD */
import {apunte,cambios,hoja,resta} from './commerce/compras.mjs';
const I=(id,nombre,unidad,precio)=>({id,nombre,unidad,precio,merma:0}),PLATOS=[['tortilla','Tortilla de patatas'],['lubina','Lubina a la brasa'],['croquetas','Croquetas de jamón'],['tarta','Tarta de queso']].map(([id,name])=>({id,name}));
/* día (cuántos atrás), tipo, qué, unidad, cuánto, céntimos o motivo, proveedor, quién */
const F=[[0,'in','Tomate','kg',12,2160,'Huerta El Soto','manager'],[0,'in','Lubina','kg',6,11880,'Lonja Marina','manager'],[0,'out','Lubina','kg',.8,'caducado','','kitchen'],[1,'in','Huevo','ud',180,4860,'Granja Alba','owner'],[1,'out','Tortilla de patatas','ud',2,'vuelto','','kitchen'],[1,'out','Pan de masa madre','ud',6,'sobra','','kitchen'],[2,'in','Patata','kg',40,5200,'Huerta El Soto','manager'],[2,'out','Tomate','kg',2.5,'caducado','','kitchen'],[3,'out','Croquetas de jamón','ud',3,'cocina','','kitchen'],[3,'in','Hielo','kg',20,null,'','kitchen'],
  [8,'in','Lubina','kg',8,15840,'Lonja Marina','manager'],[9,'in','Tomate','kg',15,1950,'Huerta El Soto','manager'],[9,'out','Lubina','kg',2.1,'caducado','','kitchen'],[10,'out','Tarta de queso','ud',4,'roto','','kitchen'],[16,'in','Lubina','kg',7,13860,'Lonja Marina','manager'],[16,'out','Lubina','kg',1.4,'cocina','','kitchen'],[23,'out','Tarta de queso','ud',7,'sobra','','kitchen'],[24,'out','Tortilla de patatas','ud',9,'sobra','','kitchen'],[31,'in','Lubina','kg',5,9900,'Lonja Marina','manager'],[31,'out','Lubina','kg',2.9,'caducado','','kitchen'],[38,'out','Croquetas de jamón','ud',14,'sobra','','kitchen'],[45,'out','Tarta de queso','ud',11,'caducado','','kitchen']];
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),rol=caso==='cocina'?'kitchen':'owner',hoy=/^\d{4}-\d\d-\d\d$/.test(q.get('hoy')||'')?q.get('hoy'):new Intl.DateTimeFormat('en-CA').format(new Date());let n=0,falla=q.get('guarda')==='falla'?1:0,corta=caso==='error'?1:0;
  const libro={ingredientes:[I('tomate','Tomate','kg',130),I('lubina','Lubina','kg',1980),I('huevo','Huevo','ud',27),I('patata','Patata','kg',130)],platos:PLATOS,costes:{tortilla:176,lubina:871,croquetas:185,tarta:210}};
  const pon=(atras,a,r)=>({id:`00000000-0000-4000-8000-${String(++n).padStart(12,'0')}`,tipo:a.tipo,dia:resta(hoy,atras),nombre:a.nombre,unidad:a.unidad,cantidad:a.cantidad,pagado:a.pagado??null,proveedor:a.proveedor||'',motivo:a.motivo||'',rol:r,quien:r,at:String(1e6-n)});
  let L=caso==='vacia'?[]:F.map(([d,tipo,nombre,unidad,cantidad,x,proveedor,r])=>pon(d,{tipo,nombre,unidad,cantidad,proveedor,...(tipo==='in'?{pagado:x}:{motivo:x})},r));
  if(caso==='largo'){Object.assign(L[0],{nombre:'Esternocleidomastoideamente tomate rosa de Barbastro ecológico'.slice(0,60),proveedor:'Cooperativa Hortofrutícola de la Ribera Alta y Baja del Ebro',cantidad:99999,pagado:1e7});Object.assign(L[2],{nombre:L[0].nombre})}
  const todo=()=>JSON.parse(JSON.stringify(hoja({filas:L,libro,hoy,euros:rol==='owner',quita:f=>rol==='owner'||f.quien===rol})));
  return async b=>{
    await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
    if(b.action==='compras')return todo();if(falla-->0)throw new Error('red');
    if(b.action==='compras-quita'){L=L.filter(f=>f.id!==b.id);return todo()}
    if(b.action==='compras-precio'){const x=cambios(L,libro.ingredientes).find(i=>i.id===b.id);if(x)libro.ingredientes.find(i=>i.id===x.id).precio=x.ahora;return todo()}
    const a=apunte(b);if(!a)return {status:422,ok:false,reason:'input'};L=[{...pon(a.atras,a,rol),id:b.id,at:'2'+n},...L].sort((x,y)=>y.dia.localeCompare(x.dia));return todo();
  };
}
