import {escena,node} from '../comun/escena.mjs';
import {timeline} from './engine.mjs';
import {player} from '../paisajes-sonoros/player.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
 let memories=timeline(options.memories,options.restaurantId),i=0;
 const menu=carta(options.menu,0);
 let redraw,next;
 const close=escena(host,options,'EX10',new URL('./style.css',import.meta.url),ctx=>{
   const {main,t,lang,draw,button,result}=ctx;
   redraw=draw;
   node(main,'h1',options.title?.[lang]||t('Recuerdos sonoros','Sound memories'));
   const m=memories[i];
   if(!m){node(main,'p',t('Sin recuerdos disponibles','No memories available'));return}
   const card=node(main,'figure');
   const img=node(card,'img');img.alt=m[lang];img.onerror=()=>img.remove();img.src=m.image;
   node(card,'figcaption',m[lang]);
   const date=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:options.zone||'UTC'}).format(new Date(m.capturedAt));
   node(main,'p',m.place+' · '+date);
   if(memories.length>1)next=button(main,t('Otro recuerdo','Next memory'),()=>{i=(i+1)%memories.length;draw()});
   const dish=menu.find(d=>d.id===m.dishId);
   if(dish)result([dish]);
   return player(ctx,m.track);
 });
 function destroy(){memories=[];redraw=null;close()}
 destroy.remove=id=>{
   const current=memories[i];
   if(!memories.some(m=>m.id===id))return;
   memories=memories.filter(m=>m.id!==id);
   if(current.id!==id){
     i=memories.indexOf(current);
     if(memories.length===1)next?.remove();
     return;
   }
   i=i% (memories.length||1);
   redraw?.();
 };
 return destroy;
}
