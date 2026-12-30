import {mount} from '../index.mjs';
import {dishes} from '../../chef-mentalista/menu.mjs';
const options={brand:'Casa Alba',menu:dishes,actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],onAction:e=>window.aviso=e};
Object.assign(options,{allowBook:true,allowDownload:true,ref:{tipo:'celebracion',id:'ensayo'},onAction:e=>{window.aviso=e;if(window.fallo)throw Error('offline')}});
window.cerrar=mount(document.querySelector('#lab'),options);
