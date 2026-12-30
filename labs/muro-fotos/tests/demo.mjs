import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
const photos=dishes.slice(0,5).map((d,i)=>({...d,status:i?'approved':'pending',restaurantId:'A',dishId:d.id,order:i}));
window.cerrar=mount(document.querySelector('#lab'),{...options,restaurantId:'A',photos});
