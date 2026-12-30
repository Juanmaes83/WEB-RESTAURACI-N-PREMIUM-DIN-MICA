import {escena,node} from '../comun/escena.mjs';
import {reveal} from './engine.mjs';
export function mount(host,options){
  const {state,prize,unavailable,allergens}=reveal(options.receipt,options.restaurantId,options.menu);
  let open=false,busy=false;
  return escena(host,options,'EX06',new URL('./style.css',import.meta.url),({main,button,draw,lang,t})=>{
    node(main,'h1',t('La carta del premio','Reward card'));
    if(state==='invalid'){node(main,'p',t('Resultado no válido o retirado.','Invalid or withdrawn result.'));return}
    if(!open){
      const card=button(main,'✧',()=>{open=true;draw()},'foil');
      card.setAttribute('aria-label',t('Descubrir resultado','Reveal result'));
      node(main,'p',t('Toca la carta para ver tu resultado.','Tap the card to see your result.'));
      return;
    }
    if(state==='empty')node(main,'p',t('Esta vez no hay premio.','No prize this time.'));
    else{
      const panel=node(main,'div','','resultado');
      if(prize.image){
        const img=node(panel,'img');img.alt='';img.onerror=()=>img.remove();img.src=prize.image;
      }
      node(panel,'strong',prize[lang]);
      if(prize.expires)node(panel,'p',t('Válido hasta ','Valid until ')+prize.expires);
      if(unavailable)node(panel,'p',t('Es tu premio. Ahora no queda: enséñalo al equipo.','It’s your prize. Out of stock right now: show the team.'));
      if(prize.dishId){
        const names=allergens?.map(x=>typeof x==='string'?x:x?.[lang]);
        node(panel,'p',names?.every(Boolean)?t('Alérgenos: ','Allergens: ')+(names.join(', ')||t('ninguno declarado','none declared')):
          t('Pregunta al equipo por los alérgenos','Ask the team about allergens'));
      }
      const status=node(panel,'div');status.role='status';
      if(options.actions?.some(a=>a.id==='codigo')&&typeof options.onAction==='function'){
        button(main,t('Enseñar mi código','Show my code'),async()=>{
          if(busy)return;
          busy=true;status.textContent='';
          try{await options.onAction({experience:'EX06',action:'codigo',ids:[options.receipt.id],...(options.ref?{ref:options.ref}:{})})}
          catch{status.textContent=t('Inténtalo de nuevo','Please try again')}
          finally{busy=false}
        },'primary');
      }
    }
    button(main,t('Volver a ver','Replay'),()=>{open=false;draw()},'text');
  });
}
