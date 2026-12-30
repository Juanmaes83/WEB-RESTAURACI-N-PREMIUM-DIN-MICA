// Adaptación del módulo 36 de Director de Orquesta. Ver README para procedencia.
import {dishes} from '../chef-mentalista/menu.mjs';
function roman(index) {
    return ['I','II','III','IV','V','VI','VII','VIII','IX'][index] || String(index + 1);
  }
const labels={
 es:['El oráculo','gastronómico','Elige una carta para descubrir qué plato te propone hoy el chef.','Carta','Descubrir mi plato','Tu carta','Elegir otra vez','English','Ver en la carta','Cambiar elección','Una sugerencia para inspirarte. Consulta los ingredientes y alérgenos antes de pedir.'],
 en:['The culinary','oracle','Choose a card to discover the chef’s suggestion for today.','Card','Reveal my dish','Your card','Play again','Español','View on menu','Change selection','A suggestion for inspiration. Check ingredients and allergens before ordering.']
};
const symbols=[
 '<circle r="19"/>'+Array.from({length:16},(_,i)=>'<path d="M0 -25V-38" transform="rotate('+i*22.5+')"/>').join(''),
 '<path d="M10 -33A34 34 0 1 0 32 17Q-13 12 10 -33Z"/><path d="M23 -19v20m-10-10h20"/>',
 '<path d="M0 -39L8 -9L32 -24L15 0L32 24L8 9L0 39L-8 9L-32 24L-15 0L-32 -24L-8 -9Z"/>',
 '<path d="M0 37Q-40 20 -25 -8Q-21 7 -12 7Q-19 -13 3 -39Q1 -22 18 -12Q43 13 0 37ZM0 37Q-15 17 2 3Q19 22 0 37Z"/>',
 '<path d="M-39 0Q0 -46 39 0Q0 46 -39 0ZM0 -26V-38M0 26V38M-22 -20L-29 -31M22 -20L29 -31M-22 20L-29 31M22 20L29 31"/><circle r="14"/><circle r="5"/>',
 '<circle r="14"/>'+Array.from({length:6},(_,i)=>'<ellipse rx="11" ry="25" cy="-13" transform="rotate('+60*i+')"/>').join('')
];
export function deal(menu){
  if(!Array.isArray(menu)||menu.length<4||menu.length>12)throw RangeError('4–12 dishes');
  const deck=menu.map(({id,es,en,image})=>{
    if(![id,es,en,image].every(v=>typeof v==='string'&&v.trim()))throw TypeError('Incomplete dish');
    const url=new URL(image,document.baseURI);
    if(url.origin!==location.origin||!/^https?:$/.test(url.protocol)||url.username||url.password)throw Error('Local images only');
    return {id,es,en,image:url.href};
  });
  for(const field of ['id','es','en','image']){
    if(new Set(deck.map(d=>d[field].trim().normalize().toLowerCase())).size!==deck.length)throw Error('Duplicate '+field);
  }
  // Solo barajado visual. No usar para sorteos.
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
export function mountOracle(host,{menu=dishes.slice(0,6),lang='es',onDish}={}){
  if(!['es','en'].includes(lang))throw Error('Invalid language');
  let oracleCards=deal(menu),selectedCard=null,state='select';
  const shell=document.createElement('div'),root=shell.attachShadow({mode:'open'});
  const el=tag=>document.createElement(tag),app=el('section');
  const font=new FontFace('EX02Display','url("'+new URL('../../assets/fuentes/dm-serif-display-400.woff2',import.meta.url)+'")');
  document.fonts.add(font);font.load().catch(()=>{});
  const style=el('link');style.rel='stylesheet';style.href=new URL('./oracle.css',import.meta.url);
  app.hidden=true;style.onload=style.onerror=()=>{app.hidden=false};
  root.append(style,app);host.append(shell);
  function chooseCard(cardId){
    const card=oracleCards.find(item=>item.id===cardId);
    if(!card||state==='reveal')return;
    selectedCard=card;
    state='confirm';
  }
  function draw(focus){
    const t=labels[lang],revealed=state==='reveal',index=oracleCards.indexOf(selectedCard);
    app.lang=lang;
    app.innerHTML='<header><span class="brand">✦ FOOD STUDIO</span><nav><button data-key="lang">'+t[7]+'</button></nav></header><main></main>';
    const main=app.querySelector('main');
    if(!revealed){
      main.innerHTML='<h1 tabindex="-1">'+t[0]+' <em>'+t[1]+'</em></h1><p>'+t[2]+'</p><div class="spread"></div><button class="primary start" data-key="reveal">'+t[4]+'</button>';
      const group=main.querySelector('.spread');
      oracleCards.forEach((card,i)=>{
        const b=el('button');
        b.dataset.key='pick';b.dataset.index=i;b.setAttribute('aria-label',t[3]+' '+(i+1));
        b.setAttribute('aria-pressed',String(card===selectedCard));
        b.innerHTML='<span aria-hidden="true">'+roman(i)+'</span><svg aria-hidden="true" viewBox="-50 -50 100 100">'+symbols[i%symbols.length]+'</svg><span aria-hidden="true">✦</span>';
        group.append(b);
      });
      const button=main.querySelector('.primary');
      button.disabled=!selectedCard;
      if(selectedCard)button.textContent+=' · '+roman(index);
    }else{
      main.innerHTML='<div class="progress">✦ '+t[5]+' · '+roman(index)+' ✦</div><div class="answer"><figure class="tarot"><img alt=""></figure></div><h1 tabindex="-1"></h1><p>'+t[10]+'</p>';
      main.querySelector('h1').textContent=selectedCard[lang];
      const img=main.querySelector('img');img.onerror=()=>img.hidden=true;img.src=selectedCard.image;
      if(onDish)main.insertAdjacentHTML('beforeend','<button class="primary start" data-key="menu">'+t[8]+'</button>');
      main.insertAdjacentHTML('beforeend','<button data-key="again" class="'+(onDish?'text':'primary start')+'">'+t[6]+'</button>');
    }
    if(focus){
      app.querySelector(focus).focus({preventScroll:true});
      if(focus==='h1')app.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  app.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled||e.detail>1)return;
    const key=button.dataset.key;
    if(key==='lang'){lang=lang==='es'?'en':'es';draw('[data-key=lang]');return}
    if(key==='pick'){
      const i=Number(button.dataset.index);
      chooseCard(oracleCards[i].id);draw('[data-index="'+i+'"]');return;
    }
    if(key==='menu'&&state==='reveal'){onDish(selectedCard.id);return}
    if(key==='reveal'&&state==='confirm')state='reveal';
    else if(key==='again'){oracleCards=deal(oracleCards);selectedCard=null;state='select'}
    draw('h1');
  };
  draw();
  return ()=>{app.onclick=null;document.fonts.delete(font);shell.remove()};
}
