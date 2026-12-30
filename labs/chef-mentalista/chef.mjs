import {game} from './engine.mjs';
import {dishes} from './menu.mjs';

const star='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z"/></svg>';
const emblem='<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 32h28M4 28h36M7 28a15 15 0 0 1 30 0M22 13V9m-3 0h6M12 24q1-5 6-7M3 11h6M6 8v6m28-8v6m-3-3h6"/></svg>';
const strings={
  "es": {
    "chef": "El chef que",
    "mind": "lee tu mente",
    "intro": "Piensa en un plato. Sin decirme cuál es, responde a mis preguntas y lo adivinaré.",
    "quick": "Rápido",
    "classic": "Clásico",
    "dishes": "platos",
    "start": "Empezar",
    "pick": "Elige en secreto",
    "remember": "Recuerda un plato sin tocarlo ni decir su nombre.",
    "ready": "Ya lo tengo",
    "here": "¿Está aquí tu plato?",
    "where": "¿En qué columna está?",
    "no": "No",
    "yes": "Sí",
    "column": "Columna",
    "round": "Ronda",
    "of": "de",
    "back": "Volver",
    "exit": "Salir",
    "thinking": "Estabas pensando en…",
    "correct": "¿He acertado?",
    "again": "Jugar de nuevo",
    "review": "Revisar respuesta",
    "invalid": "Algo no encaja",
    "mismatch": "Estas respuestas no coinciden con ningún plato. Puedes corregir la última o volver a empezar.",
    "choose": "Selección de juego",
    "private": "Sin cámara ni registro",
    "language": "English",
    "move": "Los platos cambian de sitio en cada ronda.",
    "find": "Busca tu plato y elige una columna al pie de la pantalla.",
    "confirm": "Elige Sí solo si lo ves en esta ronda."
  },
  "en": {
    "chef": "The chef who",
    "mind": "reads your mind",
    "intro": "Think of a dish. Without telling me which one, answer my questions and I’ll guess it.",
    "quick": "Quick",
    "classic": "Classic",
    "dishes": "dishes",
    "start": "Start",
    "pick": "Choose in secret",
    "remember": "Remember one dish without touching it or saying its name.",
    "ready": "Got it",
    "here": "Is your dish here?",
    "where": "Which column is it in?",
    "no": "No",
    "yes": "Yes",
    "column": "Column",
    "round": "Round",
    "of": "of",
    "back": "Back",
    "exit": "Exit",
    "thinking": "You were thinking of…",
    "correct": "Did I get it right?",
    "again": "Play again",
    "review": "Review answer",
    "invalid": "Something doesn’t add up",
    "mismatch": "These answers don’t match any dish. Change your last answer or start again.",
    "choose": "Game selection",
    "private": "No camera or sign-up",
    "language": "Español",
    "move": "Dishes move in every round.",
    "find": "Find your dish and choose a column at the bottom.",
    "confirm": "Choose Yes only if you see it this round."
  }
};
const font=new FontFace('EX01Display','url("'+new URL('../../assets/fuentes/dm-serif-display-400.woff2',import.meta.url)+'")');
function prepare(menu){
  if(!Array.isArray(menu)||menu.length<8||menu.length>21)throw Error('8–21 dishes required');
  const seen=new Set(),photos=new Set(),names={es:new Set(),en:new Set()};
  return menu.map(({id,es,en,image})=>{
    if(typeof id!=='string'||!id.trim()||seen.has(id))throw Error('Invalid ID');
    seen.add(id);
    for(const [key,value] of Object.entries({es,en})){
      if(typeof value!=='string'||!value.trim()||value.length>60)throw Error('Invalid name');
      const name=value.normalize('NFC').trim().toLowerCase();
      if(names[key].has(name))throw Error('Duplicate dish');
      names[key].add(name);
    }
    const url=new URL(image,document.baseURI);
    if(!image||!['http:','https:'].includes(url.protocol)||url.origin!==location.origin||
        url.username||url.password||photos.has(url.href))throw Error('Expected distinct local images');
    photos.add(url.href);
    return {id,es,en,image:url.href};
  });
}

// El anfitrión pasa una lista curada. Solo se conserva en esta instancia.
export function mountChef(host,{menu=dishes,lang='es'}={}){
  const cards=prepare(menu);
  if(!['es','en'].includes(lang))throw Error('Unknown language');
  const shell=document.createElement('div'),root=shell.attachShadow({mode:'open'});
  const css=document.createElement('link'),app=document.createElement('section');
  app.hidden=true;css.onload=css.onerror=()=>{app.hidden=false};
  css.rel='stylesheet';css.href=new URL('./chef.css',import.meta.url);
  root.append(css,app);host.append(shell);
  if(!document.fonts.has(font)){document.fonts.add(font);font.load().catch(()=>{});}
  let mode='quick',stage='intro',answers=[],lockedUntil=0;
  const quickSize=cards.length===21?15:cards.length;
  const byId=new Map(cards.map(x=>[x.id,x]));
  function tile(id,variant=''){
    const item=byId.get(id);
    const el=document.createElement('figure');
    el.className=variant;
    const img=document.createElement('img'),label=document.createElement('figcaption');
    img.alt='';img.onerror=()=>img.hidden=true;img.src=item.image;
    label.textContent=item[lang];el.append(img,label);
    return el;
  }
  function draw(focus='h1'){
    const t=strings[lang],classic=mode==='classic',intro=stage==='intro';
    const ids=cards.slice(0,classic?21:quickSize).map(d=>d.id);
    const state=game(ids,mode,answers);
    const step=stage==='play'&&!state.done;
    app.lang=lang;
    app.className=state.done?'reveal':stage;
    const action=(key,title,kind='')=>'<button type="button" class="'+kind+'" data-action="'+key+'">'+title+'</button>';
    app.innerHTML='<header><span class="brand">'+emblem+' FOOD STUDIO</span><nav>'+
      (intro?'':action('quit',t.exit))+action('lang',t.language)+'</nav></header><main></main>';
    const main=app.querySelector('main');
    const heading=s=>'<h1 tabindex="-1">'+s+'</h1>';
    const bar=s=>'<div class="bar">'+s+'</div>';
    if(intro){
      main.innerHTML='<div class="fan" aria-hidden="true"><div class="orbit">'+star+star+star+'</div></div>'+
        heading(t.chef+' <em>'+t.mind+'</em>')+'<p>'+t.intro+'</p><div class="modes" role="group" aria-label="'+t.choose+'"></div>'+
        action('start',t.start+' <span aria-hidden="true">→</span>','primary start')+'<small>'+star+t.private+star+'</small>';
      const fan=main.querySelector('.fan');
      for(const i of [1,0,3])fan.append(tile(ids[i],'tarot'));
      for(const type of cards.length===21?['quick','classic']:['quick']){
        const isQuick=type==='quick';
        const b=document.createElement('button');b.type='button';b.dataset.action=type;
        b.setAttribute('aria-pressed',String(mode===type));
        b.innerHTML=(isQuick?t.quick:t.classic)+'<small>'+(isQuick?quickSize:21)+' '+t.dishes+'</small>';
        main.querySelector('.modes').append(b);
      }
    }else if(state.done){
      main.innerHTML='<div class="spark">'+star+'</div>'+heading((state.result?t.thinking:t.invalid))+
        '<div class="answer"></div><p>'+(state.result?t.correct:t.mismatch)+'</p>'+action('again',t.again,'primary')+action('back',t.review,'text');
      if(state.result)main.querySelector('.answer').append(tile(state.result,'tarot'));
    }else{
      const progress=step?t.round+' '+(state.round+1)+' '+t.of+' '+state.total:(classic?t.classic:t.quick)+' · '+ids.length+' '+t.dishes;
      const hint=step?(classic?t.find:t.confirm):t.remember;
      const question=step?(classic?t.where:t.here):t.pick;
      const buttons=!step?action('ready',t.ready,'primary'):classic?[0,1,2].map(n=>action('c'+n,t.column+' '+(n+1),'choice')).join(''):
        action('no',t.no,'choice')+action('yes',t.yes,'primary');
      main.innerHTML='<div class="progress">'+star+progress+star+'</div>'+heading(question)+'<p>'+hint+'</p>'+
        '<div class="grid '+(classic?'cols':step?'group':'deck')+'"></div>'+bar(buttons)+action('back','← '+t.back,'text');
      const grid=main.querySelector('.grid');
      if(classic){
        state.columns.forEach((column,i)=>{
          const list=document.createElement('div');
          list.className='column';
          list.innerHTML='<strong>'+t.column+' '+(i+1)+'</strong>';
          for(const id of column)list.append(tile(id));
          grid.append(list);
        });
      }else for(const id of step?state.group:ids)grid.append(tile(id));
      main.querySelector('h1').setAttribute('aria-label',progress+'. '+question+' '+hint);
    }
    if(focus){
      const target=main.querySelector(focus)||app.querySelector(focus);
      target?.focus({preventScroll:true});
      if(focus==='h1')app.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  app.onclick=e=>{
    const key=e.target.closest('button')?.dataset.action;
    if(!key||e.detail>1)return;
    if(key==='lang'){lang=lang==='es'?'en':'es';draw('[data-action=lang]');return}
    if(key==='classic'||key==='quick'){mode=key;draw('[aria-pressed=true]');return}
    if(key==='quit'||key==='again'){stage='intro';answers=[]}
    else if(key==='start')stage='pick';
    else if(key==='ready')stage='play';
    else if(key==='back'){
      if(answers.length)answers.pop();
      else stage=stage==='pick'?'intro':'pick';
    }else{
      if(performance.now()<lockedUntil)return;
      lockedUntil=performance.now()+280;
      answers.push(mode==='classic'?Number(key[1]):key==='yes');
    }
    draw();
  };
  draw(null);
  return ()=>{app.onclick=null;shell.remove()};
}
