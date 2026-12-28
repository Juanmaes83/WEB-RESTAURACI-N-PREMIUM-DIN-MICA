/* Lote E · piensa un plato: el truco de las tres columnas, con las fotos de la carta. No hay trampa: colocar siempre el montón señalado en medio
   deja la carta pensada en el centro. La página no sabe el plato hasta el final, ni lo guarda. */
import {h,photo,plate} from './sala-api.mjs';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* cuántas cartas y cuántas veces hay que señalar */
export const plan=n=>n>=15?{cards:15,rounds:3}:{cards:9,rounds:2};
export const gather=(deck,col)=>{const p=[0,1,2].map(c=>deck.filter((_,i)=>i%3===c)),[a,b]=[0,1,2].filter(c=>c!==col);return [...p[a],...p[col],...p[b]]};
export async function play(box,{dishes,t,nameOf,calm,say,closed}){
  const P=plan(dishes.length);let deck=[],round=0,found=null,dead=false,busy=false;
  const lead=h('p',{class:'jk-dice'}),lay=h('div',{class:'jk-mesa'}),cols=[0,1,2].map(c=>h('div',{class:'jk-col'})),picks=[0,1,2].map(c=>h('button',{type:'button',class:'je-b je-lleno',onclick:()=>pick(c)})),again=h('button',{type:'button',class:'je-b je-lleno',hidden:true,onclick:()=>start()});
  const grid=h('div',{class:'jk-tres'},cols.map((c,i)=>h('div',{},c,picks[i])));lay.append(grid);box.classList.add('jk');box.append(lead,lay,h('div',{class:'je-fila'},again));
  const face=async d=>{const n=h('div',{class:'jk-carta','data-plato':d.id},h('div',{class:'jk-cara'},h('b',{}),h('span',{class:'jk-foto'})),h('div',{class:'jk-dorso','aria-hidden':'true'}));try{const p=await photo(d.image);n.querySelector('.jk-foto').append(plate(p,260,{shade:.6}))}catch{}n.d=d;return n};
  const cards=await Promise.all(shuffle([...dishes]).slice(0,P.cards).map(face));if(closed())return {stop(){}};
  const words=()=>{cards.forEach(n=>{n.querySelector('b').textContent=nameOf(n.d)});picks.forEach((b,i)=>b.textContent=t('En esta')),picks.forEach((b,i)=>b.setAttribute('aria-label',t('Está en la columna {n}',{n:i+1})));again.textContent=t('Otra vez');cols.forEach((c,i)=>{c.setAttribute('role','list');c.setAttribute('aria-label',t('Columna {n}',{n:i+1}))});cards.forEach(n=>n.setAttribute('role','listitem'));
    lead.textContent=found?t('Pensabas en… {p}',{p:nameOf(found.d)}):round===0?t('Piensa en uno de estos platos y no lo digas. ¿En qué columna está?'):P.rounds-round===1?t('¿Y ahora? Es la última pregunta.'):t('¿Y ahora? Te lo pregunto {n} veces más.',{n:P.rounds-round})};
  async function deal(){
    const from=calm?null:lay.getBoundingClientRect();cols.forEach(c=>c.replaceChildren());deck.forEach((n,i)=>{n.dataset.boca='0';cols[i%3].append(n)});words();if(calm)return;
    await Promise.all(deck.map((n,i)=>{const r=n.getBoundingClientRect();return n.animate([{transform:`translate(${from.left+from.width/2-r.left-r.width/2}px,${from.bottom-r.top-40}px) rotate(${(i%5-2)*6}deg)`,opacity:0},{opacity:1,offset:.25},{transform:'none',opacity:1}],{duration:430,delay:i*48,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}).finished.catch(()=>{})}));
  }
  async function pick(c){
    if(busy||found)return;busy=true;picks.forEach(b=>b.disabled=true);deck=gather(deck,c);round++;
    if(!calm){const L=lay.getBoundingClientRect();await Promise.all(deck.map((n,i)=>{const r=n.getBoundingClientRect();return n.animate([{transform:'none'},{transform:`translate(${L.left+L.width/2-r.left-r.width/2}px,${L.top+L.height*.4-r.top-r.height/2-i*.6}px)`}],{duration:380,delay:i*14,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished.catch(()=>{})}));deck.forEach(n=>n.getAnimations().forEach(a=>a.cancel()))}
    if(dead)return;if(round<P.rounds){await deal();if(dead)return;picks.forEach(b=>b.disabled=false);busy=false;say(lead.textContent);picks[0].focus({preventScroll:true});return}
    found=deck[Math.floor(deck.length/2)];grid.hidden=true;const n=found;n.dataset.boca='1';n.classList.add('jk-gran');lay.append(n);await wait(calm?0:500);if(dead)return;n.dataset.boca='0';words();say(lead.textContent);await wait(calm?0:600);if(dead)return;again.hidden=false;again.focus({preventScroll:true});
  }
  async function start(){found?.classList.remove('jk-gran');found=null;round=0;grid.hidden=false;again.hidden=true;deck=shuffle([...cards]);busy=true;picks.forEach(b=>b.disabled=true);const p=deal();await p;if(dead)return;picks.forEach(b=>b.disabled=false);busy=false}
  start();
  return {words,stop(){dead=true;lay.getAnimations({subtree:true}).forEach(a=>a.cancel())},state:()=>({round,rounds:P.rounds,busy,deck:deck.map(n=>n.d.id),found:found?.d.id||null})};
}
