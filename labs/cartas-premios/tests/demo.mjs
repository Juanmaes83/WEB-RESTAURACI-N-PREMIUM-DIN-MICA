import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
window.cerrar=mount(document.querySelector('#lab'),{...options,restaurantId:'A',
 actions:[{id:'codigo'}],receipt:{id:'ensayo',authorized:true,restaurantId:'A',prize:{es:'Tarta de queso',en:'Cheesecake',dishId:dishes[4].id,expires:'31-12-2030'}}});
