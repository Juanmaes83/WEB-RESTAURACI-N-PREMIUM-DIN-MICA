import {escena,node} from '../comun/escena.mjs';
import {spaces} from './engine.mjs';
import {player} from './player.mjs';
import {carta,foto} from '../comun/conexion.mjs';
export function mount(host,options){
 const places=spaces(options.places),menu=carta(options.menu,0);
 let index=0;
 const session={keep:true};
 const close=escena(host,options,'EX09',new URL('./style.css',import.meta.url),ctx=>{
   const {main,t,lang,draw,button,result}=ctx;
   node(main,'h1',t('Así suena la casa','Sounds of the house'));
   if(!places.length){node(main,'p',t('Sin pistas disponibles','No tracks available'));return}
   const place=places[index];
   const list=node(main,'div','','spaces');
   places.forEach((s,i)=>button(list,s[lang],()=>{session.keep=i===index;index=i;draw();session.keep=true}).setAttribute('aria-pressed',String(i===index)));
   const disc=node(main,'div','','disc');
   disc.ariaHidden='true';
   const image=foto(place.image);
   if(image){
     const img=node(disc,'img');img.alt='';img.onerror=()=>img.remove();img.src=image;
   }
   node(disc,'span',place[lang]);
   const stop=player(ctx,place.track,session);
   const dish=menu.find(d=>d.id===place.dishId);
   if(dish)result([dish]);
   return stop;
 });
 return ()=>{session.keep=false;close()};
}
