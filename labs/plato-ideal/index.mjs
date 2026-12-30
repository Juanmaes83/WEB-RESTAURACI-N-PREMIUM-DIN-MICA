import {escena,node} from '../comun/escena.mjs';
import {rank} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
const questions=[
  [['¿Qué te apetece?','What are you craving?'],['salty','Salado','Savoury'],['sweet','Dulce','Sweet']],
  [['¿A qué temperatura?','What temperature?'],['hot','Caliente','Hot'],['cold','Frío','Cold']],
  [['¿Cómo lo prefieres?','What would you prefer?'],['light','Ligero','Light'],['rich','Contundente','Hearty']]
];
export function mount(host,options){
  const menu=carta(options.menu),answers=[];
  return escena(host,options,'EX05',new URL('./style.css',import.meta.url),({main,button,draw,result,t,lang})=>{
    const i=answers.length;
    const pool=rank(menu,answers);
    if(i<3){
      node(main,'div',t('TU PLATO IDEAL','YOUR IDEAL DISH')+' · '+(i+1)+'/3','progress');
      const fan=node(main,'div','','deck5');
      pool.slice(0,3).forEach(({dish:d},j)=>{
        if(!d.image){node(fan,"span",d[lang]);return}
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
      node(main,'h1',t('Para tu mesa','For your table'));
      for(const {dish,flags,known} of pool){
        const reasons=flags.map((f,j)=>{
          if(f==='any'||f==='yes')return '';
          const label=t(...questions[j].find(c=>c[0]===answers[j]).slice(1));
          return (f==='no'?t('No es ','It isn’t '):t('Preguntad si es ','Ask if it’s '))+label.toLowerCase()+'.';
        }).filter(Boolean);
        if(!known&&!reasons.length)reasons.push(t('Preguntad al equipo cómo es.','Ask the team about this dish.'));
        node(main,'p',reasons.join(' ')||t('Justo lo que pedías.','Just what you asked for.'));
        result([dish]);
      }
      button(main,t('Empezar de nuevo','Start again'),()=>{answers.length=0;draw()},'primary');
    }
    if(i)button(main,t('Volver','Back'),()=>{answers.pop();draw()},'text');
  });
}
