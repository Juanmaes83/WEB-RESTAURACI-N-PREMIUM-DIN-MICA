/* Lote E · une los juegos con la lista de espera (espera.mjs) y con la mesa (mesa-screen.mjs), sin que estas dependan de ellos.
   Solo aquí se cargan el inglés, los estilos y los juegos, y solo si el servidor los tiene despiertos y el local los quiere. */
import {awake,h,script} from './sala-api.mjs';
const FONTS='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Instrument+Sans:wght@400..600&family=Playfair+Display:wght@400..700&display=swap';
async function prepare(rid,sala,again){
  if(!await awake(rid))return null;await script('dos-idiomas.js','RestaurantIdiomas');const G=await import('./mientras-esperas.mjs'),room=await G.waitingRoom(rid,sala);if(!room)return null;
  for(const u of [FONTS,'./sala.css'])if(!document.querySelector(`link[href="${u}"]`))document.head.append(h('link',{rel:'stylesheet',href:u}));
  const I=window.RestaurantIdiomas,t=I.t,open=h('button',{type:'button',class:'je-abrir','data-juegos':''}),alarm=h('p',{class:'pl-lee',role:'alert'}),lang=I.picker(),mine=[open,lang];document.body.append(alarm);lang.classList.add('je-idioma');
  const games=G.createGames({dishes:room.dishes,onClose(){if(!leaving)setTimeout(()=>open.isConnected&&!games.playing()&&open.focus(),0)}});let leaving=false,focus=null;
  open.onclick=()=>games.open();const words=()=>{open.replaceChildren(h('b',{},t('Mientras esperas')),h('span',{},t('Cuatro juegos cortos con los platos de la carta')))};words();I.onChange(()=>{words();again()});
  /* la lista se vuelve a pintar entera cada pocos segundos: quien iba con el teclado no pierde el sitio */
  addEventListener('focusin',e=>{focus=mine.some(n=>n.contains(e.target))?e.target:null});
  window.sala={games};return {I,t,games,open,lang,say(x){alarm.textContent='';setTimeout(()=>{alarm.textContent=x},60)},keep(){if(focus?.isConnected&&document.activeElement===document.body&&!games.playing())focus.focus({preventScroll:true})},
    cut(target){leaving=true;const was=games.turn(target);leaving=false;return was}};
}
export async function linkWait({root,rid,again,sala}){
  const P=await prepare(rid,sala,again);if(!P)return null;const {t,games}=P;let was=null;const {positionText}=await import('./espera.mjs');
  return {games,
    painted(e){
      root.prepend(P.lang);const now=e?.status||'';if(now==='waiting'){root.querySelector('.choices')?.before(P.open);games.line(t('{n}º',{n:(e.ahead??0)+1})+' · '+positionText(e.ahead))}
      if(was==='waiting'&&now!=='waiting'){const ready=now==='offered'||now==='coming',go=root.querySelector('.offer')?.nextElementSibling?.querySelector('button:not(:disabled)'),head=root.querySelector('.offer .big')||root.querySelector('h1');
        if(ready){P.say(t('¡Tu mesa está lista!')+' '+t('{m}. Preséntate al equipo.',{m:e.table}));const box=root.querySelector('.offer');box.id='es-turno';go?.setAttribute('aria-describedby','es-turno')}
        head?.setAttribute('tabindex','-1');P.cut(go||head)}
      was=now;P.keep();
    },
    offline(){games.line(t('Sin conexión: tu puesto no se está actualizando.'))}};
}
export async function linkTable({root,rid,sala,notes,describe,again}){
  const P=await prepare(rid,sala,again);if(!P)return null;const {t,games}=P,was={};let first=true;
  return {games,
    painted(state){
      if(first){root.prepend(P.lang);root.querySelector('.live').before(P.open);first=false}
      const open=Object.keys(state).filter(k=>state[k]);games.line(open.map(k=>describe(k,state[k])).join(' '));
      for(const k of Object.keys(state)){const now=state[k]?.status||'';if(now==='en_camino'&&was[k]&&was[k]!=='en_camino'){P.say(describe(k,state[k]));notes[k].tabIndex=-1;P.cut(notes[k])}was[k]=now}
    },
    offline(){games.line(t('Sin conexión: los avisos no se están actualizando.'))}};
}
