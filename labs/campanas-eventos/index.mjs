import {escena,node} from '../comun/escena.mjs';
import {poster} from './engine.mjs';
import {carta,mostrar} from '../comun/conexion.mjs';
const names={proximo:['Próximamente','Coming soon'],hoy:['Hoy','Today'],completo:['Completo','Sold out'],terminado:['Terminado','Ended']};
export function mount(host,options){
 const {event}=options;
 const menu=carta(options.menu,0);
 const selection=event.ids.map(id=>menu.find(d=>d.id===id)).filter(Boolean);
 return escena(host,options,'EX12',new URL('./style.css',import.meta.url),({main,lang,t})=>{
   const info=poster(event,options.now,lang);
   const panel=node(main,'article');
   node(panel,'div',t(...names[info.state]),'progress');
   node(panel,'h1',event[lang]);
   const date=node(panel,'time',info.label);date.dateTime=event.fecha;
   node(panel,'div',event.zona,'zone');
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
     mostrar(main,'EX12',selection,lang,info.active?options:{});
   }
 });
}
