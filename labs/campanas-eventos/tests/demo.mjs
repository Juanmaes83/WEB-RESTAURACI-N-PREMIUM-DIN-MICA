import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
options.event={id:'noche',es:'Jazz a la luz de la luna',en:'Jazz by moonlight',zona:'Europe/Madrid',fecha:'2030-07-14T19:00:00Z',estado:'proximo',
 programa:[{hora:'21:00',es:'Cena en la terraza',en:'Terrace dinner'},{hora:'22:30',es:'Trío de jazz',en:'Jazz trio'}],ids:[dishes[3].id,dishes[4].id]};
window.cerrar=mount(document.querySelector('#lab'),{...options,now:new Date('2030-07-13T10:00:00Z')});
