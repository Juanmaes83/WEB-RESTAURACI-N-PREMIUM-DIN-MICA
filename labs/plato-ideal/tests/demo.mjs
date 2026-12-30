import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
options.menu=dishes.slice(0,4).map((d,i)=>({...d,tags:[i===1?'sweet':'salty',i===3?'cold':'hot',i===3?'light':'rich']}));
window.cerrar=mount(document.querySelector('#lab'),options);
