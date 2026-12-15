// Cada acción cuenta una vez por visita. No se guardan destinos ni identificadores.
export function journey(){
  const allowed=['carta','plato','reserva','salidaPedido','salidaWhatsApp'];
  const seen=new Set();
  return {
    mark(type){if(allowed.includes(type))seen.add(type)},
    report(){return {...Object.fromEntries(allowed.map(k=>[k,Number(seen.has(k))])),ventas:null,reservasConfirmadas:null}}
  };
}
if(typeof window!=='undefined'&&new URLSearchParams(location.search).get('recorrido')==='ensayo'&&window.top===window){
  const tracker=journey();
  window.restaurantJourneyReport=tracker.report;
  const mark=tracker.mark;
  document.addEventListener('click',e=>{
    const button=e.target.closest('button,a');
    if(!button||button.disabled)return;
    if(button.matches('.reserve-open'))mark('reserva');
    if(button.matches('a[href][data-order-checkout="whatsapp"],a[href][data-order-checkout="link"]')){
      mark('salidaPedido');
      if(button.dataset.orderCheckout==='whatsapp')mark('salidaWhatsApp');
    }
    if(button.matches('[data-mobile-menu],a[href="#signature"]'))mark('carta');
  },true);
  document.addEventListener('toggle',e=>{
    const node=e.target;
    if(node.id==='reading-menu'&&node.open)mark('carta');
    if(node.open&&node.matches?.('#reading-menu details'))mark('plato');
  },true);
  for(const name of ['restaurant:product-detail-open','restaurant:dish-detail-open'])window.addEventListener(name,()=>mark('plato'));
  if(document.querySelector('#reading-menu[open]'))mark('carta');
}
