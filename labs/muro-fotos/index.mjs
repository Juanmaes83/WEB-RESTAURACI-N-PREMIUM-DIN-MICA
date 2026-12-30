import {escena,node} from '../comun/escena.mjs';
import {gallery} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
 const photos=gallery(options.photos,options.restaurantId,location.origin);
 const menu=carta(options.menu,0);
 let selected=null,limit=12,vuelve='';
 let volver;
 return escena(host,options,'EX08',new URL('./style.css',import.meta.url),({main,draw,t,lang,button,result})=>{
   node(main,'h1',options.title?.[lang]||t('Momentos de la casa','House moments'));
   if(!photos.length){node(main,'p',t('Aún no hay fotos.','No photos yet.'));return}
   const wall=node(main,'div','',selected?'single':'wall');
   function append(photo){
     const label=photo[lang];
     const card=button(wall,'',()=>{if(selected)volver();else{selected=photo;draw()}},'print');
     card.dataset.foto=photo.id;
     card.setAttribute('aria-label',(selected?t('Cerrar','Close'):t('Ampliar','Enlarge'))+' · '+label);
     const img=node(card,'img');img.alt=label;img.loading='lazy';
     img.onerror=()=>{
       if(!card.isConnected)return;
       photos.splice(photos.indexOf(photo),1);
       card.remove();
       if(selected||!photos.length){selected=null;draw(false);return}
       if(photos.length>=limit)append(photos[limit-1]);
       if(photos.length<=limit)more?.remove();
     };
     img.src=photo.image;
     node(card,'span',label);
   }
   let more;
   // Al cerrar una foto, el foco vuelve a esa foto y no al principio.
   volver=()=>{vuelve=selected.id;selected=null;draw();[...host.firstElementChild.shadowRoot.querySelectorAll('.wall .print')].find(c=>c.dataset.foto===String(vuelve))?.focus()};
   for(const photo of selected?[selected]:photos.slice(0,limit))append(photo);
   if(!selected&&photos.length>limit){
     more=button(main,t('Ver más','Show more'),()=>{
       const next=photos.slice(limit,limit+12);
       const start=wall.childElementCount;
       limit+=12;
       next.forEach(append);
       wall.children[start]?.focus();
       if(photos.length<=limit)more.remove();
     },'primary');
   }
   if(selected){
     const dish=menu.find(d=>d.id===selected.dishId);
     if(dish)result([dish]);
     button(main,t('Volver al muro','Back to wall'),()=>volver(),'text');
   }
 });
}
