/* Lote E · Mientras esperas (28/12/2026). Cuatro juegos cortos con los platos de la carta: puzle, la tapa escondida, truco de cartas y la tabla que gira.
   · El turno manda: turn() cierra el juego en el acto, lo anuncia y lleva el foco al aviso. Mientras se juega, el puesto en la cola sigue a la vista.
   · Ningún juego toca la cola ni da premios. Se sale con un toque o con Escape. No se guarda nada. */
import {awake,card,h} from './sala-api.mjs';
import {EN} from './sala-en.mjs';
const I=window.RestaurantIdiomas,t=I.t;I.add(EN);
export const GAMES=[['puzle','El puzle','Monta el plato pieza a pieza.',4],['campanas','La tapa escondida','No pierdas de vista la campana.',1],['cartas','Piensa un plato','Las cartas adivinan en cuál.',9],['tabla','La tabla que gira','Si no sabéis qué pedir, que decida ella.',6]];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* los platos y si el local quiere juegos; null = no se ofrece nada */
export async function waitingRoom(id,{ask}={}){try{if(!await awake(id))return null;const d=await(ask?ask():card(id));return d.ok&&d.juegos?.enabled&&d.dishes.length>=4?d:null}catch{return null}}
export function createGames({dishes,onClose}={}){
  let live=null,which='',back=null,line='';
  const title=h('h2',{id:'je-t',tabindex:'-1'}),puesto=h('p',{class:'je-puesto'}),box=h('div',{class:'je-caja'}),say=h('p',{class:'je-dice',role:'status'}),menu=h('button',{type:'button',class:'je-b',onclick:()=>open()}),out=h('button',{type:'button',class:'je-b je-fuera',onclick:()=>close()});
  const dlg=h('dialog',{class:'je','aria-labelledby':'je-t'},h('div',{class:'je-alto'},puesto,h('div',{class:'je-fila'},I.picker(),menu,out)),title,box,say);document.body.append(dlg);
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  const stop=()=>{live?.stop?.();live=null;box.replaceChildren();say.textContent='';box.className='je-caja'};
  const nameOf=d=>I.lang()==='en'?d.nameEn||d.name:d.name;
  function frame(){menu.textContent=t('Otros juegos');out.textContent=t('Salir');menu.hidden=!which;puesto.textContent=line;const g=GAMES.find(x=>x[0]===which);title.textContent=t(g?g[1]:'Mientras esperas')}
  function lobby(){
    box.classList.add('je-menu');const pics=[dishes[0],dishes[1],dishes[2],dishes[3]];
    box.append(...GAMES.filter(g=>dishes.length>=g[3]).map(([k,n,x],i)=>h('button',{type:'button',class:'je-juego','data-juego':k,onclick:()=>open(k)},h('span',{class:'je-mini','aria-hidden':'true'},h('img',{src:k==='campanas'?'assets/biblioteca/momentos-volver/campana-plata.webp':pics[i].image,alt:''})),h('span',{},h('b',{},t(n)),h('small',{},t(x))))),
      h('p',{class:'je-nota'},t('Solo es para pasar el rato: no hay premios y tu turno no cambia.')));
  }
  async function open(k=''){
    stop();which=k;frame();if(!dlg.open){back=document.activeElement;dlg.showModal();document.documentElement.dataset.juego='1'}dlg.dataset.juego=k||'menu';dlg.scrollTop=0;
    if(!k){lobby();title.focus({preventScroll:true});return}
    box.dataset.listo='0';const M=await import(`./juego-${k}.mjs`).catch(()=>null);if(which!==k||!dlg.open)return;if(!M){say.textContent=t('Este juego no se ha podido abrir. Prueba otro.');return}
    live=await M.play(box,{dishes,t,lang:I.lang,nameOf,calm:calm(),say:x=>{say.textContent=x},closed:()=>which!==k||!dlg.open});if(which!==k||!dlg.open){live?.stop?.();return}box.dataset.listo='1';title.focus({preventScroll:true});
  }
  function close(focus=true){if(!dlg.open)return false;stop();which='';dlg.close();delete document.documentElement.dataset.juego;onClose?.();if(focus&&back?.isConnected)back.focus();return true}
  const off=I.onChange(()=>{if(!dlg.open)return;frame();if(!which){box.replaceChildren();lobby()}else live?.words?.()});
  return {open,close,playing:()=>dlg.open,which:()=>which,
    /* el puesto en la cola, siempre a la vista */
    line(x){line=x;puesto.textContent=x},
    /* ha llegado el turno: se corta el juego y el foco va al aviso */
    turn(target){const was=close(false);if(was){try{navigator.vibrate?.([180,90,180])}catch{}const n=typeof target==='function'?target():target;n?.focus({preventScroll:false})}return was},
    destroy(){off();close(false);dlg.remove()},state:()=>({open:dlg.open,which,game:live?.state?.()})};
}
