import {tracks} from './engine.mjs';
import {node} from '../comun/escena.mjs';
export function player({main,t,button},track){
 if(!tracks.includes(track))return;
 const audio=node(main,'audio');
 audio.preload='none';
 audio.src=new URL('../../assets/biblioteca/musica-casa/'+track+'.mp3',import.meta.url);
 const play=t('Escuchar','Listen'),stop=t('Pausar','Pause');
 const toggle=button(main,play,async()=>{
   status.textContent='';
   if(!audio.paused){audio.pause();return}
   try{await audio.play()}catch{status.textContent=t('No se pudo reproducir.','Playback failed.')}
 },'primary');
 const status=node(main,'div');
 status.role='status';
 function sync(){
   toggle.textContent=audio.paused?play:stop;
   main.classList.toggle('playing',!audio.paused);
 }
 audio.onplay=audio.onpause=audio.onended=sync;
 const silence=()=>{if(document.hidden)audio.pause()};
 document.addEventListener('visibilitychange',silence);
 return ()=>{
   document.removeEventListener('visibilitychange',silence);
   audio.pause();audio.removeAttribute('src');audio.load();
 };
}
