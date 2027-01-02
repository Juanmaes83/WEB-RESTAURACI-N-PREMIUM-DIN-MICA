/* F63 · Vista desde la mesa (1/1/2027) · la une a la web del local: usa las fotos que ya tienen sus mesas en Reservas (Class 41).
   Se abre desde la ficha de una mesa y desde una sala de «Tu local desde arriba». Solo la descarga class4-runtime-guard.js con VISTA_MESA_TEST encendido y alguna mesa con foto. DORMIDA. */
(function(root){
  'use strict';
  if(root.RestaurantVistaMesaWeb)return;
  const doc=root.document,I=root.RestaurantIdiomas,t=I.t,R=()=>root.RestaurantReservations;
  I.add({'Siéntate y mira':'Sit down and look','Imagen de demostración':'Demonstration image'});
  const mesas=zona=>(R()?.vistas?.()||[]).filter(m=>!zona||m.zonaId===zona).map(m=>({...m,aviso:m.demo?t('Imagen de demostración'):'',foto:()=>m.url}));
  const abre=({id='',zona='',desde=null}={})=>{const M=mesas(zona);return M.length?root.RestaurantVistaMesa.abre({mesas:M,id,desde,reserva:m=>R().state().open?R().select(m.id):R().open({table:m.id,from:desde})}):null};
  /* la ficha de la mesa, en Reservas: un botón bajo su foto */
  function ficha(){const f=doc.querySelector('.rv-photo');if(!f)return;let b=f.querySelector('.vm-abrir');if(!b){b=doc.createElement('button');b.type='button';b.className='vm-abrir';b.addEventListener('click',()=>abre({id:R().state().selected,desde:b}));f.append(b)}b.textContent=t('Siéntate y mira')}
  doc.addEventListener('reservas:ficha',ficha);I.onChange(ficha);ficha();
  root.RestaurantVistaMesaWeb=Object.freeze({mesas,abre});doc.dispatchEvent(new Event('vista-mesa:lista'));
})(window);
