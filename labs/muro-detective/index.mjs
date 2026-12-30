import {escena,node} from '../comun/escena.mjs';
import {solve,shuffle,createCase} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
 const puzzle=options.puzzle?.caso?createCase(options.puzzle):options.puzzle,dish=carta(options.menu).find(d=>d.id===puzzle.dishId);
 if(!dish)throw Error('Plato no disponible');
 let state=solve(puzzle),list=false,choices=shuffle(puzzle.choices);
 return escena(host,options,'EX07',new URL('./style.css',import.meta.url),({main,t,lang,draw,button,result})=>{
   node(main,'div',puzzle.title?.[lang]||options.brand||t('El caso de la casa','House mystery'),'progress');
   node(main,'h1',t('El ingrediente secreto','The secret ingredient'));
   const clues=node(main,'ol','',list?'list':'board');
   for(const c of puzzle.clues)node(clues,'li',c[lang]);
   button(main,list?t('Ver tablero','Show board'):t('Ver lista','Show list'),()=>{list=!list;draw()},'text');
   if(state==='solved'){
     node(main,'p',t('¡Caso resuelto!','Case solved!')).role='status';
     result([dish]);
   }else{
     if(state==='retry')node(main,'p',t('Sigue investigando','Keep looking')).role='status';
     for(const c of choices)button(main,c[lang],()=>{state=solve(puzzle,c.id);draw()},'primary');
   }
   button(main,t('Reiniciar','Reset'),()=>{state='open';list=false;choices=shuffle(puzzle.choices);draw()},'text');
 });
}
