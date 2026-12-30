import {escena,node} from '../comun/escena.mjs';
import {poster,allowed} from './engine.mjs';
import {carta,mostrar,foto} from '../comun/conexion.mjs';
const names={ahora:['Ahora','Now'],proximo:['Próximamente','Coming soon'],hoy:['Hoy','Today'],completo:['Completo','Sold out'],terminado:['Terminado','Ended']};
export function mount(host,options){
 const {event}=options;
 const menu=carta(options.menu,0);
 const ref={tipo:'evento',id:event.id};
 const selection=event.ids.map(id=>menu.find(d=>d.id===id)).filter(Boolean);
 return escena(host,options,'EX12',new URL('./style.css',import.meta.url),({main,lang,t,draw})=>{
   const info=poster(event,options.now,lang);
   const panel=node(main,'article');
   node(panel,'div',t(...names[info.state]),'progress');
   node(panel,'h1',event[lang]);
   const date=node(panel,'time',info.label);date.dateTime=event.fecha;
   if(info.hint)node(panel,'div',info.hint,'zone');
   const eventActions=allowed(options.eventActions??event.actions,info.state);
   if(eventActions.length)mostrar(panel,'EX12',[],lang,{...options,ref,actions:eventActions});
   const src=foto(event.image);
   if(src){
     const img=node(panel,'img','','cover');
     img.alt='';img.onerror=()=>img.remove();img.src=src;
   }
   if(event.programa.length){
     node(main,'h2',t('Programa','Programme'));
     const list=node(main,'ol');
     for(const item of event.programa){
       const line=node(list,'li');
       node(line,'strong',item.hora);
       node(line,'span',item[lang]);
     }
   }
   if(selection.length){
     node(main,'h2',t('La carta de la noche','Tonight’s menu'));
     mostrar(main,'EX12',selection,lang,{...options,ref,actions:allowed(options.actions,info.state)});
   }
   if(!options.now&&info.state!=='terminado'){
     const timer=setInterval(()=>{
       if(poster(event).state!==info.state)draw(false);
     },1000);
     return ()=>clearInterval(timer);
   }
 });
}
