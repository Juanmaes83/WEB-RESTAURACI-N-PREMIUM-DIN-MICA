/* B35 · Los sellos de la respuesta: uno por paso, justo encima de «Enviar». Se estampan al completarse y, al tocarlos, llevan a su sitio.
   Solo enseñan lo que hay en la hoja: ni la cambian ni impiden enviarla. Quien no viene tiene dos y nada más. Ver docs/INVITACIONES.md */
import {h} from './celebraciones-api.mjs';
const I=window.RestaurantIdiomas,t=I.t,N='http://www.w3.org/2000/svg';
I.add({'Tu respuesta, sello a sello':'Your reply, seal by seal','Toca un sello para ir a su parte.':'Tap a seal to go to its part.','Con esto basta. No hace falta que digas por qué.':'That is all. You don’t need to say why.','¿Vienes?':'Are you coming?','Falta decirlo':'Still to say','Falta escribirlo':'Still to write','Los platos':'The dishes','Elegidos':'Chosen','{n} de {m} personas':'{n} of {m} people','Alergias':'Allergies','Ninguna escrita':'None written','Escritas':'Written','Falta la casilla':'Tick box missing','Autobús':'Bus','Canción':'Song','Si quieres':'If you like','Apuntada':'Noted'});
const DIBUJO={vienes:'M7.5 3.5v17M7.5 13h9v7.5M7.5 4.5h-1M7.5 7.5h4.5a1 1 0 0 1 1 1V13',nombre:'M4 20l1.2-4.6L16.4 4.2l3.4 3.4L8.6 18.8zM14 6.6l3.4 3.4',platos:'M7 4v16M4.5 4v4.5a2.5 2.5 0 0 0 5 0V4M16.5 20v-7c-2.4-.6-3-3-3-5 0-2.6 1.6-4 3-4z',alergias:'M12 21V10M12 13c-4 0-6-2-6-5 3 0 6 1.5 6 5zM12 10c0-3.6 2-6 6-6 0 4-2 6-6 6z',bus:'M5 5h14v11H5zM5 11h14M8 16v2.500M16 16v2.500M8 13.500h.01M16 13.500h.01',cancion:'M9 17.500V5.500l10-2v12M9 17.500a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.500a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'};
const icono=k=>{const s=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',DIBUJO[k]);s.append(p);return s};
/* pasos(): [{k, nombre, dice, hecho, ve}] según lo que haya ahora mismo en la hoja */
export function sellos(pasos,va){
  const ul=h('ul',{}),nota=h('p',{class:'cb-nota'}),caja=h('div',{class:'inv-pasos',role:'group','aria-label':t('Tu respuesta, sello a sello')},ul,nota);let son='';const mios=new Map();
  const repasa=()=>{
    const l=pasos(),hay=l.map(p=>p.k).join();
    if(hay!==son){const nuevo=!son;son=hay;for(const k of [...mios.keys()])if(!l.some(p=>p.k===k))mios.delete(k);
      for(const p of l)if(!mios.has(p.k)){const dice=h('small',{}),b=h('button',{type:'button','data-sello':p.k,onclick:()=>va(pasos().find(x=>x.k===p.k).ve)},h('span',{class:'inv-hueco'},icono(p.k),h('span',{class:'inv-sello'},icono(p.k))),h('b',{},t(p.nombre)),dice);mios.set(p.k,{li:h('li',{class:nuevo&&p.hecho?'ya':null},b),b,dice})}
      ul.dataset.n=l.length;ul.replaceChildren(...l.map(p=>mios.get(p.k).li))}
    for(const p of l){const m=mios.get(p.k);if(m.b.dataset.hecho!==String(p.hecho)){if(m.b.dataset.hecho)m.li.classList.remove('ya');m.b.dataset.hecho=String(p.hecho)}if(m.dice.textContent!==p.dice)m.dice.textContent=p.dice}
    const fin=l.length===2&&l[0].no;nota.textContent=t(fin?'Con esto basta. No hace falta que digas por qué.':'Toca un sello para ir a su parte.');
  };
  repasa();return {nodo:caja,repasa};
}
