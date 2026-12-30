import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
const memories=dishes.slice(0,2).map((d,i)=>({...d,restaurantId:'A',consent:true,place:'Sevilla',capturedAt:'2026-03-0'+(2-i)+'T18:00:00Z',track:i?null:'terraza'}));
window.cerrar=mount(document.querySelector('#lab'),{...options,memories,restaurantId:'A'});
