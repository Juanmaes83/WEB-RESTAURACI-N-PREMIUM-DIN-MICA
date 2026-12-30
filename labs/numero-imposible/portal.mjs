import {carta,grupos,mostrar,marca,guard} from '../comun/conexion.mjs';
import {menuNumber} from './engine.mjs';
import {compute1089} from './engine.mjs';
const copy={
 es:{title:'El número',magic:'imposible',intro:'El chef ha sellado una predicción. Elige tres cifras para ponerla a prueba.',label:'Tus tres cifras',hint:'La primera y la última deben ser distintas.',bad:'Escribe exactamente tres cifras del 0 al 9.',start:'Comenzar',lang:'English',back:'Volver',next:'Siguiente',again:'Que lo pruebe otra persona',open:'Abrir la predicción',ticket:'Predicción del chef',steps:['Invierte las cifras','Resta el menor al mayor','Invierte la diferencia','Suma los dos números'],tips:['Lee tu número de derecha a izquierda.','Conserva tres posiciones, incluso si la diferencia empieza por cero.','Ahora lee la diferencia de derecha a izquierda.','Haz la suma mentalmente antes de abrir el sobre.'],result:'¡Estaba escrito!',explain:'El truco funciona porque la resta siempre da un múltiplo de 99 entre 099 y 891. Al sumarle su inverso, siempre se obtiene 1089. La casa eligió el plato o menú.',why:'Cómo funciona',step:'Paso'},
 en:{title:'The impossible',magic:'number',intro:'The chef has sealed a prediction. Choose three digits to put it to the test.',label:'Your three digits',hint:'The first and last digits must differ.',bad:'Enter exactly three digits from 0 to 9.',start:'Start',lang:'Español',back:'Back',next:'Next',again:'Let someone else try',open:'Open the prediction',ticket:'Chef’s prediction',steps:['Reverse the digits','Subtract the smaller number','Reverse the difference','Add the two numbers'],tips:['Read your number from right to left.','Keep three digits, even when the difference starts with zero.','Now read the difference from right to left.','Add them in your head before opening the envelope.'],result:'It was written!',explain:'The difference is always a multiple of 99 from 099 to 891. Adding its reverse always gives 1089. The restaurant chose the dish or menu.',why:'How it works',step:'Step'}
};
export function mountPortal(host,options={}){
  let {lang='es',menu,modo}=options;
  if(!['es','en'].includes(lang))throw Error('Unknown language');
  const lists=modo==='menu'?grupos(options,3):null;
  const ids=[options.prediccion].flat();
  const dishes=lists?[]:carta(menu);
  const chosen=lists?[]:ids.map(id=>dishes.find(d=>d.id===id));
  if(!lists&&(!chosen.length||chosen.includes(undefined)))throw Error('Predicción no disponible');
  if(lists&&(!lists.some(g=>g.items.length)||lists.some(g=>g.items.length>10)))throw Error('Revisa los grupos disponibles (1–10)');
  const shell=document.createElement('div'),root=shell.attachShadow({mode:'open'});
  const app=document.createElement('section'),style=document.createElement('link');
  const font=new FontFace('EX03Display','url("'+new URL('../../assets/fuentes/dm-serif-display-400.woff2',import.meta.url)+'")');
  document.fonts.add(font);font.load().catch(()=>{});
  style.rel='stylesheet';style.href=new URL('./portal.css',import.meta.url);
  app.hidden=true;style.onload=style.onerror=()=>{app.hidden=false};
  root.append(style,app);host.append(shell);
  const blocked=guard();
  let seed='',result=null,step=-1,invalid=false;
  function draw(focus){
    const t=lists?{...copy[lang],title:lang==='es'?'Tu número':'Your number',magic:lang==='es'?'es tu menú':'is your menu',
      intro:lists.map(g=>g[lang]).join(' · '),hint:lang==='es'?'Elige tres cifras, de 000 a 999.':'Choose three digits, 000 to 999.'}:copy[lang],final=step===4;
    app.lang=lang;
    app.innerHTML='<header><span class="brand"></span><nav><button data-key="lang">'+t.lang+'</button></nav></header><main></main>';
    marca(app,options.brand);
    const main=app.querySelector('main');
    const heading=title=>'<h1 tabindex="-1">'+title+'</h1>';
    const button=(key,name,cls='primary start')=>'<button class="'+cls+'" data-key="'+key+'">'+name+'</button>';
    const envelope='<div class="envelope" aria-hidden="true"><b>✦</b></div>';
    if(step<0){
      main.innerHTML=envelope+heading(t.title+' <em>'+t.magic+'</em>')+'<p></p>'+
        '<form><label for="seed">'+t.label+'</label><input id="seed" inputmode="numeric" autocomplete="off" placeholder="· · ·" aria-describedby="hint error">'+
        '<small id="hint">'+t.hint+'</small><div id="error" role="alert"></div>'+button('start',t.start)+'</form>';
      const input=main.querySelector('input');
      main.querySelector('p').textContent=t.intro;input.value=seed;
      const validate=()=>{
        input.setAttribute('aria-invalid',String(invalid));
        main.querySelector('#error').textContent=invalid?(/^[0-9]{3}$/.test(seed)?t.hint:t.bad):'';
      };
      validate();
      input.oninput=()=>{seed=input.value;invalid=false;validate()};
      main.querySelector('form').onsubmit=e=>{
        e.preventDefault();seed=input.value;result=lists?menuNumber(seed,lists):compute1089(seed);
        if(!result.ok){invalid=true;validate();input.focus();return}
        step=lists?4:0;draw('h1');
      };
    }else if(final&&lists){
      main.innerHTML=heading(t.title+' '+t.magic);
      for(const group of lists)if(!group.items.length){
        const note=document.createElement('p');
        note.textContent=group[lang]+(lang==='es'?' · Sin disponibilidad':' · Unavailable');main.append(note);
      }
      mostrar(main,'EX03',result.items,lang,options);
      main.insertAdjacentHTML('beforeend',button('again',lang==='es'?'Probar otro número':'Try another number'));
    }else if(final){
      main.innerHTML=heading(t.result)+'<div class="ticket"><small>✦ '+t.ticket+' ✦</small><strong>'+result.finalResult+'</strong><span>'+result.steps[3].expression+' = '+result.finalResult+'</span></div>'+
        '<details><summary>'+t.why+'</summary><p>'+t.explain+'</p></details>'+button('again',t.again)+button('back',t.back,'text');
      const details=main.querySelector('details');
      const panel=document.createElement('div');details.before(panel);
      mostrar(panel,'EX03',chosen,lang,options);
    }else{
      const current=result.steps[step];
      main.innerHTML='<div class="progress">'+t.step+' '+(step+1)+' / 4</div>'+heading(t.steps[step])+
        '<div class="board">'+current.expression+(step===1?' = '+current.value:step===3?' = ?':'')+'</div><p>'+t.tips[step]+'</p>'+
        button('next',step===3?t.open:t.next)+button('back',t.back,'text');
    }
    if(focus)app.querySelector(focus).focus();
  }
  app.onclick=e=>{
    const key=e.target.closest('button')?.dataset.key;
    if(!key||key==='start')return;
    if(key==='lang'){lang=lang==='es'?'en':'es';draw('[data-key=lang]');return}
    if(key==='back')step--;
    if(key==='next'&&blocked(e))return;
    if(key==='next'&&step>=0&&step<4)step++;
    if(key==='again'){seed='';result=null;step=-1}
    draw(step<0?'input':'h1');
  };
  draw();
  return ()=>{app.onclick=null;shell.remove();document.fonts.delete(font)};
}
