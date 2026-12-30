/* Todo conectado (29/12/2026) · los servicios del local: texto para el cliente, dirección y qué le falta. Lo usan la web (accesos-web.js) y el Studio (accesos-studio.js). */
(function(root){
  'use strict';
  if(root.RestaurantAccesos)return;
  const L=[
    ['reservar','Reservar mesa','Elige día y hora. El local te la confirma.','reservar.html?r={r}&n={n}&web=1'],
    ['pedir','Pedir ahora','Para llevar o a domicilio, desde la carta.','?restaurantSite={r}&tienda=1'],
    ['plato','Montar tu plato','Elige paso a paso lo que lleva.','configurador.html?configurador=1&restaurantSite={r}'],
    ['espera','Apuntarte a la lista de espera','Mira tu puesto desde el móvil, sin hacer cola.','espera.html?r={r}&n={n}&web=1'],
    ['jugar','Jugar con la carta','Juegos cortos que acaban en un plato de la casa.','experiencias.html?r={r}&web=1'],
    ['sumiller','Encontrar tu vino','Tres preguntas y sale tu botella.','sumiller.html?r={r}&web=1'],
    ['fiesta','Celebrar algo aquí','Calcula lo que cuesta antes de llamar.','tu-fiesta.html?r={r}&web=1'],
    ['noches','Próximas noches','Música, catas y cenas especiales de la casa.','noches.html?r={r}&web=1'],
    ['club','Entrar en tu cuenta del club','Tus puntos, tus sellos y tus pedidos.','cuenta.html?r={r}&n={n}&web=1'],
    ['opinion','Contarnos qué tal','Lo lee el equipo del local.','opinion.html?r={r}&n={n}&web=1']
  ];
  const EN={'Próximas noches':'Coming up','Música, catas y cenas especiales de la casa.':'Live music, tastings and special dinners.','Jugar con la carta':'Play with the menu','Juegos cortos que acaban en un plato de la casa.':'Short games that end in one of our dishes.','Reservar mesa':'Book a table','Elige día y hora. El local te la confirma.':'Pick a day and time. The restaurant confirms it.','Pedir ahora':'Order now','Para llevar o a domicilio, desde la carta.':'Takeaway or delivery, straight from the menu.','Montar tu plato':'Build your dish','Elige paso a paso lo que lleva.':'Choose what goes in it, step by step.',
    'Apuntarte a la lista de espera':'Join the waiting list','Mira tu puesto desde el móvil, sin hacer cola.':'See your place on your phone, no queueing.','Encontrar tu vino':'Find your wine','Tres preguntas y sale tu botella.':'Three questions and there is your bottle.','Celebrar algo aquí':'Celebrate here','Calcula lo que cuesta antes de llamar.':'Work out the cost before you call.',
    'Entrar en tu cuenta del club':'Open your club account','Tus puntos, tus sellos y tus pedidos.':'Your points, your stamps and your orders.','Contarnos qué tal':'Tell us how it was','Lo lee el equipo del local.':'The restaurant team reads it.','Qué quieres hacer':'What would you like to do','Servicios':'Services'};
  const SERVICES=Object.freeze(L.map(([id,name,text,path])=>Object.freeze({id,name,text,path})));
  const texto=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  /* encendido mientras el dueño no lo quite: el módulo ya se enciende local a local */
  function ajustes(raw){const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};return {enabled:s.enabled!==false,off:(Array.isArray(s.off)?s.off:[]).filter(k=>SERVICES.some(x=>x.id===k)),titulo:texto(s.titulo,60),tituloEn:texto(s.tituloEn,60)}}
  const url=(s,r,n='')=>'/'+s.path.replace('{r}',encodeURIComponent(r)).replace('{n}',encodeURIComponent(n));
  root.RestaurantAccesos=Object.freeze({SERVICES,EN,ajustes,url});
})(typeof window==='undefined'?globalThis:window);
