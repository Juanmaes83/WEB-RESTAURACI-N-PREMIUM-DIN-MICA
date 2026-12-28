/* Lote E · la tapa escondida: tres campanas de plata en el pase y una tapa debajo de una. Se mezclan y hay que señalarla.
   Los cambios también se dicen con palabras: se puede jugar sin ver la pantalla o sin movimiento. */
import {h,photo,plate} from './sala-api.mjs';
const bell='assets/biblioteca/momentos-volver/campana-plata.webp',wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function play(box,{dishes,t,nameOf,calm,say,closed}){
  let level=1,best=0,at=1,dish=null,busy=true,dead=false,last=[],pos=[0,1,2],phase='';
  const lay=h('div',{class:'jc-pase'}),tapa=h('div',{class:'jc-tapa','aria-hidden':'true'}),bells=[0,1,2].map(i=>h('button',{type:'button',class:'jc-campana',onclick:()=>choose(i)},h('span',{class:'jc-sombra','aria-hidden':'true'}),h('img',{src:bell,alt:'',draggable:'false'}))),go=h('button',{type:'button',class:'je-b je-lleno',onclick:()=>round()}),lvl=h('p',{class:'je-nota'});
  box.classList.add('jc');lay.append(tapa,...bells);box.append(lay,h('div',{class:'je-fila'},go,lvl));await photo(bell);
  const words=()=>{go.textContent=t(phase==='fin'?'Otra ronda':'Empezar');lvl.textContent=best?t('Ronda {n} · seguidas: {b}',{n:level,b:best}):t('Ronda {n}',{n:level});name()};
  const name=()=>bells.forEach((b,i)=>b.setAttribute('aria-label',t('Campana {n}',{n:pos[i]+1})));
  /* campana i está en el sitio pos[i]; la tapa va con la campana «at» */
  const spot=p=>[(p+.5)*100/3,50],set=(n,[x,y])=>{n.style.left=x+'%';n.style.top=y+'%'};
  const arrange=()=>{bells.forEach((b,i)=>{set(b,spot(pos[i]));b.style.zIndex=2});set(tapa,spot(pos[at]));name();[...bells].sort((a,b)=>pos[bells.indexOf(a)]-pos[bells.indexOf(b)]).forEach(b=>lay.append(b))};
  const lift=(i,up)=>{bells[i].dataset.alto=up?'1':'0'};
  async function swap(a,b,ms){
    const A=bells[a],C=bells[b],pa=spot(pos[a]),pb=spot(pos[b]),w=lay.clientWidth/100,d=(pb[0]-pa[0])*w,arc=lay.clientHeight*.23,mv=(n,x,s)=>n.animate(Array.from({length:13},(_,i)=>{const k=i/12,e=k*k*(3-2*k);return {transform:`translate(calc(-50% + ${x*e}px),calc(-50% + ${s*Math.sin(Math.PI*e)*arc}px)) rotate(${x/w*e*.6}deg)`}}),{duration:ms,easing:'linear'}).finished;
    C.style.zIndex=1;A.style.zIndex=3;try{await Promise.all([mv(A,d,1),mv(C,-d,-1)])}catch{}[pos[a],pos[b]]=[pos[b],pos[a]];arrange();
  }
  async function round(){
    if(busy&&phase!=='')return;busy=true;phase='mira';if(!dish||bestDish!==level){dish=dishes[Math.floor(Math.random()*dishes.length)];bestDish=level}bells.forEach((b,i)=>{lift(i,false);b.disabled=true;delete b.dataset.dio});go.disabled=true;
    const p=await photo(dish.image).catch(()=>null);if(dead||closed())return;tapa.replaceChildren(p?plate(p,360):'');at=Math.floor(Math.random()*3);arrange();tapa.hidden=false;lift(at,true);say(t('{p} está debajo de la campana {n}.',{p:nameOf(dish),n:pos[at]+1}));await wait(calm?2600:1700);if(dead)return;
    lift(at,false);await wait(520);tapa.hidden=true;if(dead)return;phase='mezcla';last=[];const n=Math.min(10,2+level),ms=Math.max(260,720-level*70);
    for(let i=0;i<n;i++){let a=Math.floor(Math.random()*3),b=(a+1+Math.floor(Math.random()*2))%3;last.push([pos[a]+1,pos[b]+1].sort().join('–'));if(calm){[pos[a],pos[b]]=[pos[b],pos[a]];arrange();say(t('Cambian la {a} y la {b}.',{a:last.at(-1)[0],b:last.at(-1)[2]}));await wait(1500)}else await swap(a,b,ms);if(dead)return}
    phase='elige';busy=false;bells.forEach(b=>b.disabled=false);say(calm?t('¿Dónde está?'):t('¿Dónde está? Cambios: {c}.',{c:last.join(', ')}));bells[pos.indexOf(1)].focus({preventScroll:true});
  }
  let bestDish=0;
  async function choose(i){
    if(phase!=='elige')return;phase='abre';busy=true;bells.forEach(b=>b.disabled=true);tapa.hidden=false;set(tapa,spot(pos[at]));lift(i,true);const good=i===at;bells[i].dataset.dio=good?'1':'0';await wait(calm?200:620);if(dead)return;
    if(good){best++;level++;say(t('¡Ahí estaba! {p}.',{p:nameOf(dish)}))}else{lift(at,true);best=0;level=1;say(t('Estaba en la {n}. Otra vez será.',{n:pos[at]+1}))}phase='fin';busy=false;go.disabled=false;words();go.focus({preventScroll:true});
  }
  arrange();tapa.hidden=true;bells.forEach(b=>b.disabled=true);phase='';words();
  return {words,stop(){dead=true;lay.getAnimations({subtree:true}).forEach(a=>a.cancel())},state:()=>({phase,at:pos[at],pos:[...pos],level,best,last,dish:dish?.id})};
}
