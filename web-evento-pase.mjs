/* C49, fase 4 · El pase de la familia, en esta pestaña y para esta fiesta. No va en ninguna dirección: ni se copia, ni se reenvía, ni queda en el historial.
   Cada fiesta guarda el suyo: abrir otra boda en el mismo móvil no hereda nada. Ver docs/INVITACIONES.md */
import {h} from './celebraciones-api.mjs';
const PK='fs-pase:',VK='fs-inv-vuelve:',I=window.RestaurantIdiomas,saca=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
I?.add({'Volver a la fiesta':'Back to the party','Vuelve a entrar desde la web de la fiesta.':'Come in again from the party website.','Las verás aquí mismo, desde la web de la fiesta.':'You will see them right here, from the party website.'});
export const pon=(id,x)=>{try{sessionStorage.setItem(PK+id,JSON.stringify(x));return true}catch{return false}};
export const pase=id=>{try{const x=JSON.parse(saca(PK+id));return /^[A-Za-z0-9_-]{32}$/.test(x?.pass)?x:null}catch{return null}};
/* al volver, la invitación recupera a la familia de esta pestaña. Se gasta al usarla: abrir después el enlace general no la despierta */
export const vuelve=id=>{const x=saca(VK+id)==='1';if(x)try{sessionStorage.removeItem(VK+id)}catch{}return x};
export const vuelta=(r,id)=>h('a',{class:'cb-sec we-vuelve','data-vuelta':'',href:`./invitacion.html?r=${encodeURIComponent(r)}&i=${encodeURIComponent(id)}`,onclick:()=>{try{sessionStorage.setItem(VK+id,'1')}catch{}}},I.t('Volver a la fiesta'));
