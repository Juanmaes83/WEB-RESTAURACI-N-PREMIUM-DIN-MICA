import {escena,node} from '../comun/escena.mjs';
import {gallery} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
 const photos=gallery(options.photos,options.restaurantId,location.origin);
 const menu=carta(options.menu,0);
 let selected=null;
 return escena(host,options,'EX08',new URL('./style.css',import.meta.url),({main,draw,t,lang,button,result})=>{
   node(main,'h1',t('Momentos de la casa','House moments'));
   if(!photos.length){node(main,'p',t('Aún no hay fotos.','No photos yet.'));return}
   const wall=node(main,'div','',selected?'single':'wall');
   for(const photo of selected?[selected]:photos){
     const label=photo[lang];
     const card=button(wall,'',()=>{selected=selected?null:photo;draw()},'print');
     card.setAttribute('aria-label',(selected?t('Cerrar','Close'):t('Ampliar','Enlarge'))+' · '+label);
     const img=node(card,'img');img.alt=label;img.onerror=()=>img.remove();img.src=photo.image;
     node(card,'span',label);
   }
   if(selected){
     const dish=menu.find(d=>d.id===selected.dishId);
     if(dish)result([dish]);
     button(main,t('Volver al muro','Back to wall'),()=>{selected=null;draw()},'text');
   }
 });
}
