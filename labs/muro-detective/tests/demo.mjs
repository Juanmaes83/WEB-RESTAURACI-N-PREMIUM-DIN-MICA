import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
options.puzzle={caso:"ajo",dishId:dishes[11].id,confirmado:true,title:{es:"El misterio de Alba",en:"Alba’s mystery"}};
window.cerrar=mount(document.querySelector('#lab'),options);
