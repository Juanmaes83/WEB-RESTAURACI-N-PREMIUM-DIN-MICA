import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
options.places=[{es:'Terraza',en:'Terrace',track:'terraza',image:dishes[3].image},{es:'Salón',en:'Dining room',track:'sobremesa'}];
window.cerrar=mount(document.querySelector('#lab'),options);
