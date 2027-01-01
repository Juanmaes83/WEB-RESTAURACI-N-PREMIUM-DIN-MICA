/* Lote E · datos de EJEMPLO para el ensayo (pantalla.html y mientras-esperas.html sin local). Precios y nombres ficticios.
   ?estado=sin-pizarra|sin-carta|nada|sin-red|evento · ?caduca=8 (la pizarra acaba en 8 s) · ?prisa=3 (segundos por plato) · ?idioma=both */
import {huella} from './commerce/invitacion-guia.mjs';
import {pantallaDe} from './commerce/pantalla-evento.mjs';
import {tiempos} from './commerce/web-evento.mjs';
const B='assets/biblioteca/',d=(id,name,nameEn,price,image)=>({id,name,nameEn,price,image:B+image+'.webp'});
export const DISHES=[d('gambas','Gambas al ajillo','Garlic prawns','14,50 €','tapas/gambas-ajillo'),d('croquetas','Croquetas de jamón','Ham croquettes','9 €','tapas/croquetas-jamon'),d('rabo','Rabo de toro al vino tinto','Oxtail in red wine','21 €','carnes/rabo-toro'),
  d('tortilla','Tortilla de patatas','Spanish omelette','8 €','tapas/tortilla-patatas'),d('lubina','Lubina a la brasa','Chargrilled sea bass','24 €','pescados/lubina-brasa'),d('padron','Pimientos de Padrón','Padrón peppers','7,50 €','tapas/pimientos-padron'),
  d('queso','Queso manchego y membrillo','Manchego and quince paste','12 €','tapas/queso-manchego'),d('alioli','Patatas alioli','Potatoes with alioli','6,50 €','tapas/patatas-alioli'),d('ensaladilla','Ensaladilla rusa','Russian salad','8,50 €','tapas/ensaladilla-rusa'),
  d('jamon','Jamón ibérico','Iberian ham','22 €','tapas/jamon-iberico'),d('ceviche','Ceviche de corvina','Sea bass ceviche','16 €','pescados/ceviche'),d('champis','Champiñones al ajillo','Garlic mushrooms','8 €','tapas/champinones-ajillo'),
  d('albondigas','Albóndigas en salsa','Meatballs in sauce','10 €','tapas/albondigas'),d('tarta','Tarta de queso','Cheesecake','7 €','postres/tarta-queso'),d('tiramisu','Tiramisú','Tiramisu','7 €','postres/tiramisu')];
export const BOARD={title:'Menú de hoy',primeros:[{name:'Lentejas con verduras'},{name:'Ensalada de tomate'}],segundos:[{name:'Merluza en salsa verde'},{name:'Albóndigas de la abuela',off:true}],postres:[{name:'Arroz con leche'}],price:'14,50 €',note:'Pan, bebida y café'};
export const FIESTA={title:'Las bodas de plata de Nuria y Tomás',seal:'NT',hosts:'Nuria y Tomás',time:'14:00',place:'En el jardín del olivo',kind:'boda',image:B+'momentos-oficio/terraza-olivo.webp',color:'#5b2230'};
export const DEMO_ID='00000000-0000-4000-8000-00000000e000';
export function demoCard(q,calls={n:0}){
  const e=q.get('estado')||'',seconds=Math.max(2,Number(q.get('prisa'))||9),lang=['es','en','both'].includes(q.get('idioma'))?q.get('idioma'):'es',cad=Number(q.get('caduca'));let until=0;
  return async()=>{
    if(e==='sin-red'&&calls.n++)throw new Error('sin red');const at=Date.now();until||=at+(cad>0?cad*1000:6*36e5);
    return {ok:true,at,name:'Casa Aurora',accent:'#c2452d',dishes:['sin-carta','nada'].includes(e)?[]:DISHES,pantalla:{enabled:true,dishes:['gambas','croquetas','rabo','queso','lubina','tortilla'],seconds,sign:'La cocina no cierra',signEn:'The kitchen stays open',lang},juegos:{enabled:true},board:['sin-pizarra','nada'].includes(e)||at>=until?null:{menu:BOARD,until},events:e==='evento'&&at<until?[{...FIESTA,until}]:[]};
  };
}
/* C49, fase 3 · la pantalla de una celebración: ?ver=fiesta&momento=antes|llegada|fiesta|madrugada|gracias · &familias (la web es solo para ellas) · &sin-programa · ?estado=sin-red */
const MESAS=['Olivo','Romero','Lavanda','Azahar','Jazmín','Hierbabuena','Presidencia','Los primos de Cuenca','Tomillo','Salvia','Higuera','Las amigas del colegio y sus parejas'].map((name,i)=>({name,shape:i===6?'long':'round',seats:[8,10,8,9,6,10,14,12,8,7,10,11][i]}));
/* B65 · ?brindis=25: dentro de 25 segundos; con una hora larga, a esa hora (para abrir dos ventanas a la vez) */
export const ensayo=(q,t0)=>{const n=Number(q.get('brindis'));return n>0?n<1e6?t0+n*1e3:n:0};
export function demoFiesta(q){
  const dia=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}),n={n:0},content={...FIESTA,place:'En el jardín del olivo',look:'jardin',photo:FIESTA.image,house:'Casa Aurora',zona:'Europe/Madrid',actos:q.has('sin-programa')?[]:[['a','14:00','Aperitivo en el patio','Patio de los naranjos'],['b','15:30','Comida','Salón de la chimenea'],['c','18:30','Los novios parten la tarta','Salón de la chimenea'],['d','20:00','Baile','Jardín del olivo']].map(([id,inicio,titulo,lugar])=>({id,dia:0,inicio,fin:'',titulo,lugar}))};
  content.en=Object.fromEntries([['title',content.title,'Nuria and Tomás’s silver wedding'],...content.actos.map((a,i)=>[`acto.${a.id}.t`,a.titulo,['Drinks in the courtyard','Lunch','Cutting the cake','Dancing'][i]])].map(([k,es,en])=>[k,[huella(es),en]]));
  const web={schema:1,audience:q.has('familias')?'family':'link',start:'14:00',end:'01:00',blocks:['program','myTable']},tables=q.has('mesas')?MESAS.slice(0,Number(q.get('mesas'))||12):[],de=Date.parse(tiempos(web,dia).startsAt),m={antes:-40,llegada:10,fiesta:380,madrugada:640,gracias:680}[q.get('momento')]??-40,t0=Date.now(),toca=ensayo(q,t0);
  return async()=>{if(q.get('estado')==='sin-red'&&n.n++)throw new Error('sin red');const at=de+m*6e4+(Date.now()-t0),fiesta=pantallaDe({content,event:dia,web:{...web,...(toca?{toast:de+m*6e4+(toca-t0)}:{})},tables},at);return fiesta?{ok:true,at,fiesta}:{ok:false}};
}
