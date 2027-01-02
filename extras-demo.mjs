/* F42 · datos FICTICIOS para el ensayo (extras-ensayo.html). La base es de mentira y vive en esta página: lo que pide el cliente sale en el panel del local.
   ?caso=pedido · cerrado · listo · pendiente · solo · largo · vacio · error · apagado · cocina   ·   ?guarda=falla · cambia */
import {cosas,nota,ajustes,total} from './commerce/extras.mjs';
const B='assets/biblioteca/',I=(id,sec,name,short,eur,foto,en,sh)=>({id,sec,name,short,priceMinor:Math.round(eur*100),foto:foto&&B+foto,agotado:false,en:{name:en,short:sh||'',sec:{dulce:'Cakes and desserts',beber:'To drink',picar:'To share'}[sec]}});
const CARTA=[I('fresas','dulce','Tarta de fresas','Entera, para ocho',38,'pasteleria/tarta-fresas.webp','Strawberry cake','Whole, serves eight'),I('queso','dulce','Tarta de queso vasca','Entera, para seis',29,'pasteleria/tarta-queso-vasca.webp','Basque cheesecake','Whole, serves six'),I('sacher','dulce','Tarta Sacher','Chocolate y albaricoque',34,'pasteleria/tarta-sacher.webp','Sacher torte','Chocolate and apricot'),I('tejas','dulce','Petit fours de la casa','Doce piezas',14,'','House petits fours','Twelve pieces'),
  I('cava','beber','Cava brut nature','Botella, bien fría',24,'bodega/botella-cava.webp','Brut nature cava','Bottle, well chilled'),I('champan','beber','Champagne','Botella en cubitera',62,'bebidas-champagne/cubitera.webp','Champagne','Bottle on ice'),I('tinto','beber','Copa de tinto','Crianza',4.5,'bebidas-vinos/copa-tinto.webp','Glass of red','Aged in oak'),
  I('croquetas','picar','Croquetas de jamón','Ocho, recién fritas',12,'tapas/croquetas-jamon.webp','Ham croquettes','Eight, freshly fried'),I('gambas','picar','Gambas al ajillo','Para dos',18,'momentos-antojo/gambas-al-ajillo.webp','Garlic prawns','For two')];
const SEC=[{id:'dulce',label:'Tartas y postres'},{id:'beber',label:'Para beber'},{id:'picar',label:'Para picar'}],HOY='2027-01-14';
export function demo(q=new URLSearchParams()){
  const caso=q.get('caso'),guarda=q.get('guarda');let corta=caso==='error'?1:0,raro=guarda;
  const linea=(id,qty)=>{const c=CARTA.find(x=>x.id===id);return {id,qty,name:c.name,cents:c.priceMinor}},R=(id,guest,party,day,time,items,note='',o={})=>({id,ref:'R-'+id,day,time,party,guest,table:'',status:'confirmed',items,note,listo:false,version:1,...o});
  const mia={id:'9',ref:'R-9',day:'2027-01-16',time:'21:00',party:caso==='solo'?1:4,guest:caso==='largo'?'María de los Ángeles Fernández-Villaverde':'Eva Marín',table:'',status:caso==='pendiente'?'pending':'confirmed',items:['pedido','cerrado','listo'].includes(caso)?[linea('fresas',1),linea('cava',2)]:[],note:['pedido','cerrado','listo'].includes(caso)?'Feliz cumpleaños, Ana':'',listo:caso==='listo',version:1};
  const A={ofrece:caso==='vacio'?[]:CARTA.map(c=>c.id).filter(x=>x!=='gambas'&&x!=='tinto'),plazo:24},otras=caso==='vacio'?[]:[R('1','Familia Ortega',6,HOY,'21:00',[linea('fresas',1),linea('croquetas',2)],'Felices 70, abuela',{table:'Mesa 5'}),R('2','Nora Vidal',2,HOY,'21:30',[linea('cava',1)],'',{listo:true}),R('3',caso==='largo'?'Asociación de Antiguos Alumnos del Conservatorio Superior':'Hugo Serra',8,HOY,'22:00',[linea('champan',2),linea('croquetas',3)],'',{status:'pending'}),R('4','Pau y Inés',2,'2027-01-15','14:30',[linea('queso',1)],'Sí, quiero')];
  const copia=x=>JSON.parse(JSON.stringify(x)),foto=id=>CARTA.find(c=>c.id===id)?.foto||'';
  const vista=()=>copia({status:200,ok:true,currency:'EUR',reserva:{status:mia.status,day:mia.day,time:mia.time,party:mia.party,guest:mia.guest},abierto:caso!=='cerrado'&&!mia.listo,hasta:'2027-01-15T20:00:00.000Z',listo:mia.listo,version:mia.items.length?mia.version:0,nota:mia.note,oferta:CARTA.filter(c=>A.ofrece.includes(c.id)),pedido:mia.items.map(x=>({id:x.id,qty:x.qty,name:x.name,priceMinor:x.cents,foto:foto(x.id),en:{name:CARTA.find(c=>c.id===x.id).en.name}}))});
  const tabla=()=>copia({status:200,ok:true,puede:caso!=='cocina',hoy:HOY,plazo:A.plazo,currency:'EUR',ofrece:A.ofrece,reservas:[...otras,...(mia.items.length?[mia]:[])].map(r=>({...r,items:r.items.map(x=>({...x,foto:foto(x.id)}))})),...(caso!=='cocina'?{secciones:SEC,carta:CARTA}:{})});
  const red=async b=>{await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(/guarda|ajustes|listo/.test(b.action)&&raro==='falla'){raro='';throw new Error('red')}};
  return {
    async api(b){await red(b);if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
      if(b.action==='extras-guarda'){if(raro==='cambia'){raro='';CARTA.find(c=>c.id==='fresas').priceMinor=4100}const v=vista(),L=cosas(b.items),n=nota(b.nota);if(!v.abierto)return {...v,ok:false,status:409,reason:'closed'};if(!L||n===null)return {ok:false,status:422,reason:'items'};if(total(L,v.oferta)!==b.total||b.version!==v.version)return {...v,ok:false,status:409,reason:'changed'};
        mia.version=v.version+1;mia.items=L.map(x=>linea(x.id,x.qty));mia.note=L.length?n:''}
      return vista()},
    async call(b){await red(b);if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
      if(b.action==='extras-listo'){const r=[...otras,mia].find(x=>x.id===b.id);if(r.version!==b.version)return {...tabla(),ok:false,status:409,reason:'changed'};r.listo=b.listo;r.version++}
      if(b.action==='extras-ajustes'){const a=ajustes(b);if(!a)return {status:422,ok:false,reason:'config'};Object.assign(A,{ofrece:a.items,plazo:a.plazo})}
      return tabla()}
  };
}
