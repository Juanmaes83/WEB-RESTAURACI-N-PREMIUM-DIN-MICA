import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
window.cerrar=mount(document.querySelector('#lab'),{...options,restaurantId:'A',
 receipt:{id:'ensayo',authorized:true,restaurantId:'A',dishId:dishes[4].id}});
