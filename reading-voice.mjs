export function attachVoice(dialog,content){
  const synth=window.speechSynthesis;
  const panel=document.createElement('div');
  panel.className='reading-voice';
  panel.innerHTML='<button>Leer carta</button><button>Pausar</button><button>Repetir</button><button>Siguiente categoría</button><button>Detener</button><output></output>';
  content.before(panel);
  const [start,pause,repeat,next,stop]=panel.querySelectorAll('button');
  const message=panel.querySelector('output');
  let index=0,active,paused=false;
  const rows=()=>[...content.querySelectorAll('details')];
  function reset(){
    if(active){
      active.onend=active.onerror=null;
      synth.cancel();
      if(paused)synth.resume();
    }
    active=null;
    paused=false;
    pause.textContent='Pausar';
    pause.disabled=stop.disabled=repeat.disabled=next.disabled=true;
    message.textContent='';
  }
  function speak(pos){
    reset();
    const row=rows()[pos];
    if(!row)return;
    const english=row.querySelector('[data-approved="en"]');
    const language=english?'en':'es';
    const voice=synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===language);
    if(!voice){message.textContent='No hay voz local en '+(english?'inglés':'español')+'. La carta sigue disponible en texto.';return}
    const title=row.closest('section').querySelector('h2').textContent;
    const text=english?english.textContent:[row.querySelector('[lang=en]')?'Texto original en español.':'',title,...Array.from(row.querySelectorAll('strong,span,small,p:not([lang=en])'),n=>n.textContent)].filter(Boolean).join('. ');
    index=pos;
    active=new SpeechSynthesisUtterance(text);
    active.voice=voice;
    active.lang=voice.lang;
    active.onend=()=>speak(pos+1);
    active.onerror=()=>{reset();message.textContent='No se pudo leer este plato.'};
    pause.disabled=stop.disabled=repeat.disabled=false;
    next.disabled=!row.closest('section').nextElementSibling;
    message.textContent=title+' · '+row.querySelector('strong').textContent;
    synth.speak(active);
  }
  start.onclick=()=>speak(0);
  pause.onclick=()=>{
    if(paused)synth.resume();else synth.pause();
    paused=!paused;
    pause.textContent=paused?'Continuar':'Pausar';
  };
  repeat.onclick=()=>speak(index);
  next.onclick=()=>speak(rows().indexOf(rows()[index].closest('section').nextElementSibling.querySelector('details')));
  stop.onclick=reset;
  dialog.addEventListener('close',reset);
  new MutationObserver(reset).observe(content,{childList:true});
  reset();
}
