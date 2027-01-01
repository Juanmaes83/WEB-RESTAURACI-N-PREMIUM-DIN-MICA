/* F36 · datos FICTICIOS para el ensayo (guia-ensayo.html). La base es de mentira y vive en esta página.
   ?caso=cocina · vacia · sincarta · largo · error · apagado   ·   ?guarda=falla · choca */
import {ficha} from './commerce/guia.mjs';
const B='assets/biblioteca/',P=(id,sec,name,short,alergenos,foto,en,sirve='',cuenta='',ojo='',o={})=>({id,sec,name,short,lleva:'',va:'',alergenos,precio:'',foto:foto&&B+foto,agotado:false,sirve,cuenta,ojo,version:sirve||cuenta||ojo?1:0,en:{name:en[0],sec:{'Para picar':'To share','Platos':'Mains','Postres':'Desserts'}[sec],short:en[1],lleva:'',va:''},...o});
const PLATOS=()=>[
  P('croquetas','Para picar','Croquetas de jamón','Seis, recién fritas','Gluten, lácteos, huevo','tapas/croquetas-jamon.webp',['Ham croquettes','Six, freshly fried'],'En el centro, con servilletas de papel. Salen en grupos de seis.','La bechamel se hace a mano por la mañana y reposa cuatro horas. El jamón es el mismo que cortamos en la barra.','Por dentro queman: avisa a los niños.'),
  P('gambas','Para picar','Gambas al ajillo','En cazuela de barro','Crustáceos','momentos-antojo/gambas-al-ajillo.webp',['Garlic prawns','In a clay dish'],'En su cazuela, hirviendo, sobre un plato. Con pan y cucharilla para el aceite.','Gamba de la lonja del día. El secreto es el aceite: se infusiona con el ajo antes de freír.','La cazuela quema. No la pases por encima de la mesa.',{va:'Manzanilla muy fría'}),
  P('pulpo','Para picar','Pulpo a la gallega','Con cachelos y pimentón','','tapas/pulpo-gallega.webp',['Galician octopus','With potatoes and paprika'],'En tabla de madera, templado.','Se cuece entero y se corta al momento, con tijera.'),
  P('tortilla','Para picar','Tortilla de patatas','Jugosa, con cebolla','Huevo','tapas/tortilla-patatas.webp',['Spanish omelette','Soft, with onion']),
  P('chuleta','Platos','Chuleta a la brasa','Para dos, con pimientos','Ninguno','momentos-antojo/chuleta-a-la-brasa.webp',['Grilled rib steak','For two, with peppers'],'Ya trinchada, con el hueso al lado. Cuchillo de carne para cada uno.','Vaca de ocho años, madurada cuarenta días. Se hace solo con sal, sobre encina.','Pregunta el punto antes de apuntarla. La cocina la saca poco hecha.',{va:'Un tinto con cuerpo'}),
  P('carrillera','Platos','Carrillera al vino','Cocida seis horas','Sulfitos, apio','momentos-antojo/carrillera-al-vino.webp',['Beef cheek in wine','Cooked for six hours'],'En plato hondo y caliente. Basta el tenedor.','Seis horas a fuego lento en vino tinto. No lleva harina: la salsa espesa sola.'),
  P('ceviche','Platos','Ceviche de lubina','Con leche de tigre','Pescado','momentos-antojo/ceviche-de-lubina.webp',['Sea bass ceviche','With tiger’s milk'],'','','',{agotado:true}),
  P('queso','Postres','Tarta de queso vasca','Hecha cada mañana','Lácteos, huevo','pasteleria/tarta-queso-vasca.webp',['Basque cheesecake','Baked every morning'],'A temperatura ambiente, sin nada encima.','Se hornea muy fuerte y poco tiempo: por eso está tostada fuera y cremosa dentro.','No la ofrezcas fría: pierde la crema.')];
export function demoCall(q=new URLSearchParams()){
  const caso=q.get('caso'),L=caso==='sincarta'?[]:PLATOS();let corta=caso==='error'?1:0,raro=q.get('guarda');
  if(caso==='vacia')for(const d of L)Object.assign(d,{sirve:'',cuenta:'',ojo:'',version:0});
  if(caso==='largo'){const x='Esternocleidomastoideamente ';Object.assign(L[0],{name:'Croquetas melosas de jamón ibérico de bellota con aceite de arbequina',sirve:(x+'en el centro de la mesa, con servilletas. ').repeat(4).slice(0,240),cuenta:('La bechamel reposa cuatro horas y se hace a mano. '+x).repeat(6).slice(0,400),ojo:'Queman por dentro. '.repeat(9).slice(0,160)})}
  const todo=()=>JSON.parse(JSON.stringify({status:200,ok:true,puede:caso!=='cocina',publicada:caso!=='sincarta',platos:L}));
  return async b=>{
    await new Promise(r=>setTimeout(r,20));if(corta-->0)throw new Error('red');if(caso==='apagado')return {status:503,ok:false,reason:'unavailable'};
    if(b.action==='guia-guarda'){if(raro==='falla'){raro='';throw new Error('red')}const d=L.find(x=>x.id===b.id),f=ficha(b);if(!f)return {status:422,ok:false,reason:'input'};
      if(raro==='choca'){raro='';Object.assign(d,{cuenta:'Lo ha escrito Marta desde la cocina.',version:d.version+1})}
      if(d.version!==b.version)return {...todo(),ok:false,status:409,reason:'changed'};Object.assign(d,f,{version:d.version+1})}
    return todo();
  };
}
