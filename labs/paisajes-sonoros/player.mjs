import {tracks} from './engine.mjs';
import {node} from '../comun/escena.mjs';
export function player({main,t,button},track,session){
 if(!tracks.includes(track))return;
 const audio=session?.audio??node(session?main.getRootNode():main,'audio');
 if(!session?.audio){
   audio.loop=!!session;
   if(session)session.audio=audio;
 audio.preload='none';
 audio.src=new URL('../../assets/biblioteca/musica-casa/'+track+'.mp3',import.meta.url);
 }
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
 audio.onplay=audio.onpause=audio.onended=sync;sync();
 const silence=()=>{if(document.hidden)audio.pause()};
 document.addEventListener('visibilitychange',silence);
 return ()=>{
   document.removeEventListener('visibilitychange',silence);
   if(session?.keep)return;
   audio.pause();audio.removeAttribute('src');audio.load();audio.remove();
   if(session)session.audio=null;
 };
}
