import {escena,node} from '../comun/escena.mjs';
import {match} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
const questions=[
  [['¿Qué te apetece?','What are you craving?'],['salty','Salado','Savoury'],['sweet','Dulce','Sweet']],
  [['¿A qué temperatura?','What temperature?'],['hot','Caliente','Hot'],['cold','Frío','Cold']],
  [['¿Cómo lo prefieres?','What would you prefer?'],['light','Ligero','Light'],['rich','Contundente','Hearty']]
];
export function mount(host,options){
  const menu=carta(options.menu),answers=[];
  return escena(host,options,'EX05',new URL('./style.css',import.meta.url),({main,button,draw,result,t})=>{
    const i=answers.length;
    const pool=menu.filter(d=>match([d],answers));
    if(i<3){
      node(main,'div',t('TU PLATO IDEAL','YOUR IDEAL DISH')+' · '+(i+1)+'/3','progress');
      const fan=node(main,'div','','deck5');
      pool.slice(0,3).forEach((d,j)=>{
        const img=node(fan,'img');
        img.alt='';img.onerror=()=>img.remove();img.src=d.image;
        img.style.transform='rotate('+((j-1)*7)+'deg)';
      });
      const [title,...choices]=questions[i];
      node(main,'h1',t(...title));
      for(const [key,es,en] of [...choices,['any','Me da igual','No preference']]){
        button(main,t(es,en),()=>{answers.push(key);draw()},'option');
      }
    }else{
      node(main,'h1',pool.length?t('Tu plato ideal','Your ideal dish'):t('Sin coincidencias','No matches'));
      if(pool.length){
        node(main,'p',answers.map((a,j)=>questions[j].find(c=>c[0]===a)).filter(Boolean).map(c=>t(c[1],c[2])).join(' · ')||t('Por orden de carta','By menu order'));
        result([pool[0]]);
      }else node(main,'p',t('Prueba con otras preferencias.','Try different preferences.'));
      button(main,t('Empezar de nuevo','Start again'),()=>{answers.length=0;draw()},'primary');
    }
    if(i)button(main,t('Volver','Back'),()=>{answers.pop();draw()},'text');
  });
}
