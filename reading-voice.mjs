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
  const localVoice=language=>synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===language);
  function watchVoices(language){
    const update=()=>{
      if(!dialog.open)return;
      const lang=language==='en'?'inglés':'español';
      const notice=localVoice(language)
        ? 'Voz local disponible en '+lang+'. Pulsa «Leer carta» para empezar.'
        : 'No hay voz local en '+lang+'. La carta sigue disponible en texto.';
      // Cada escritura en output puede activar un anuncio del lector de pantalla.
      if(message.textContent!==notice)message.textContent=notice;
    };
    update();
    // Una voz puede aparecer después de abrir la carta. Nunca iniciar el audio por ese evento.
    synth?.addEventListener?.('voiceschanged',update);
    stopWatching=()=>synth?.removeEventListener?.('voiceschanged',update);
  }
  let stopWatching;
  function cancelSpeech(){
    stopWatching?.();
    stopWatching=null;
    if(active){
      active.onend=active.onerror=null;
      synth.cancel();
      if(paused)synth.resume();
    }
    active=null;
    paused=false;
    pause.textContent='Pausar';
    message.textContent='';
  }
  function reset(){
    cancelSpeech();
    // Al detener la voz, conservar una posición útil sin quitar el foco a la carta.
    if(dialog.open && [pause,stop,repeat,next].includes(document.activeElement))start.focus();
    pause.disabled=stop.disabled=repeat.disabled=next.disabled=true;
  }
  function speak(pos){
    const row=rows()[pos];
    if(!row){reset();return}
    const english=row.querySelector('[data-approved="en"]');
    const language=english?'en':'es';
    const voice=localVoice(language);
    if(!voice){reset();watchVoices(language);return}
    // Repetir y avanzar no deben desactivar momentáneamente el control enfocado.
    cancelSpeech();
    const title=row.closest('section').querySelector('h2').textContent;
    const text=english?english.textContent:[row.querySelector('[lang=en]')?'Texto original en español.':'',title,...Array.from(row.querySelectorAll('strong,span,small,p:not([lang=en])'),n=>n.textContent)].filter(Boolean).join('. ');
    index=pos;
    active=new SpeechSynthesisUtterance(text);
    active.voice=voice;
    active.lang=voice.lang;
    active.onend=()=>speak(pos+1);
    active.onerror=()=>{reset();message.textContent='No se pudo leer este plato.'};
    pause.disabled=stop.disabled=repeat.disabled=false;
    const last=!row.closest('section').nextElementSibling;
    if(last && document.activeElement===next)pause.focus();
    next.disabled=last;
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
  next.onclick=()=>{
    const list=rows();
    const target=list[index]?.closest('section')?.nextElementSibling?.querySelector('details');
    if(target)speak(list.indexOf(target));
    else reset();
  };
  stop.onclick=reset;
  dialog.addEventListener('close',reset);
  new MutationObserver(reset).observe(content,{childList:true});
  reset();
}
