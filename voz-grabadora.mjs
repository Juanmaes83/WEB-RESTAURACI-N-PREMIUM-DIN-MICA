/* B54 · Graba un mensaje y lo deja en un WAV de 24 kHz, igual en Safari y en Chrome. Nada sale del móvil desde aquí */
import {HZ,SEGUNDOS,wav} from './commerce/voz-fiesta.mjs';
const AC=window.AudioContext||window.webkitAudioContext;
/* a 24 kHz y una voz. El navegador quita lo que ya no cabe */
async function aNuestro(muestras,hz){const n=Math.min(muestras.length,hz*SEGUNDOS),c=new OfflineAudioContext(1,Math.max(1,Math.floor(n/hz*HZ)),HZ),b=c.createBuffer(1,n,hz);b.getChannelData(0).set(muestras.subarray(0,n));const s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start();return wav((await c.startRendering()).getChannelData(0))}
export const puede=()=>!!(navigator.mediaDevices?.getUserMedia&&AC&&window.AudioWorkletNode);
/* onTrozo(altura de 0 a 1, segundos). alFinal cuando se corta sola: al minuto, o si el móvil quita el micrófono (una llamada) */
export async function graba({onTrozo,alFinal}){
  const ctx=new AC();let flujo;
  try{flujo=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});/* sin salida de sonido, Firefox no arranca nunca: a los cinco segundos, también si no llega la pieza de audio, se ofrece elegir una grabación */await Promise.race([ctx.audioWorklet.addModule('./voz-muestras.js').then(()=>ctx.resume()),new Promise((_,no)=>setTimeout(()=>no(Error('sin-audio')),5000))])}catch(e){flujo?.getTracks().forEach(x=>x.stop());ctx.close();throw e}
  const nodo=new AudioWorkletNode(ctx,'voz-muestras',{numberOfOutputs:0}),origen=ctx.createMediaStreamSource(flujo),l=[],tope=ctx.sampleRate*SEGUNDOS;let n=0,pico=0,van=0,vivo=true;
  const cierra=()=>{vivo=false;nodo.port.onmessage=null;origen.disconnect();flujo.getTracks().forEach(x=>{x.onended=null;x.stop()});ctx.close()};
  nodo.port.onmessage=({data})=>{if(!vivo)return;l.push(data);n+=data.length;van+=data.length;for(const x of data)pico=Math.max(pico,Math.abs(x));if(van>=ctx.sampleRate/12){onTrozo(Math.min(1,pico),n/ctx.sampleRate);van=pico=0}if(n>=tope)alFinal()};
  flujo.getTracks().forEach(x=>{x.onended=()=>alFinal()});origen.connect(nodo);
  return {hz:ctx.sampleRate,tira:cierra,async para(){const hz=ctx.sampleRate;if(vivo)cierra();const m=new Float32Array(n);let i=0;for(const x of l){m.set(x,i);i+=x.length}return aNuestro(m,hz)}};
}
/* una grabación que ya tenía en el móvil: el primer minuto */
export async function deArchivo(f){if(f.size>40e6)throw Error('grande');const ctx=new AC();try{const b=await ctx.decodeAudioData(await f.arrayBuffer()),m=new Float32Array(b.length);for(let k=0;k<b.numberOfChannels;k++){const c=b.getChannelData(k);for(let i=0;i<m.length;i++)m[i]+=c[i]/b.numberOfChannels}return {bytes:await aNuestro(m,b.sampleRate),corta:b.duration>SEGUNDOS+.5}}finally{ctx.close()}}
