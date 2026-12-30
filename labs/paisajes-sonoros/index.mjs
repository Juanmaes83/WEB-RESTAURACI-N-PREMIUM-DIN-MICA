import {escena,node} from '../comun/escena.mjs';
import {spaces} from './engine.mjs';
import {player} from './player.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
 const places=spaces(options.places),menu=carta(options.menu,0);
 let index=0;
 return escena(host,options,'EX09',new URL('./style.css',import.meta.url),ctx=>{
   const {main,t,lang,draw,button,result}=ctx;
   node(main,'h1',t('Así suena la casa','Sounds of the house'));
   if(!places.length){node(main,'p',t('Sin pistas disponibles','No tracks available'));return}
   const place=places[index];
   const list=node(main,'div','','spaces');
   places.forEach((s,i)=>button(list,s[lang],()=>{index=i;draw()}).setAttribute('aria-pressed',String(i===index)));
   node(main,'div',String(index+1).padStart(2,'0'),'disc').ariaHidden='true';
   const stop=player(ctx,place.track);
   const dish=menu.find(d=>d.id===place.dishId);
   if(dish)result([dish]);
   return stop;
 });
}
