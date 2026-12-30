import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
options.puzzle={clues:[{es:'Crezco bajo tierra.',en:'I grow underground.'},{es:'Tengo dientes.',en:'I have cloves.'},{es:'Con aceite hago alioli.',en:'With oil I make aioli.'}],
 choices:[{id:'a',es:'Ajo',en:'Garlic'},{id:'b',es:'Limón',en:'Lemon'}],answer:'a',dishId:dishes[11].id};
window.cerrar=mount(document.querySelector('#lab'),options);
