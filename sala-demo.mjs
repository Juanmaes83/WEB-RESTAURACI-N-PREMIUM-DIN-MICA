/* Lote E · datos de EJEMPLO para el ensayo (pantalla.html y mientras-esperas.html sin local). Precios y nombres ficticios.
   ?estado=sin-pizarra|sin-carta|nada|sin-red|evento · ?caduca=8 (la pizarra acaba en 8 s) · ?prisa=3 (segundos por plato) · ?idioma=both */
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
