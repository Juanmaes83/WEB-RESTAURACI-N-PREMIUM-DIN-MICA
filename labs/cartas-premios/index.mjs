import {escena,node} from '../comun/escena.mjs';
import {reveal} from './engine.mjs';
import {carta} from '../comun/conexion.mjs';
export function mount(host,options){
  const dish=reveal(options.receipt,options.restaurantId,carta(options.menu));
  let open=false;
  return escena(host,options,'EX06',new URL('./style.css',import.meta.url),({main,button,draw,result,t})=>{
    node(main,'h1',t('La carta del premio','Reward card'));
    if(!dish){node(main,'p',t('Sin resultado confirmado.','No confirmed result.'));return}
    if(!open){
      const card=button(main,'✧',()=>{open=true;draw()},'foil');
      card.setAttribute('aria-label',t('Descubrir premio','Reveal reward'));
      node(main,'p',t('Toca la carta para ver tu resultado.','Tap the card to see your result.'));
    }else{
      node(main,'p',t('Resultado confirmado por la casa','Confirmed by the restaurant'));
      result([dish]);
      button(main,t('Volver a ver','Replay'),()=>{open=false;draw()},'text');
    }
  });
}
