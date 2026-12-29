/* Tu bodega desde el móvil · la cámara y los dos lectores (28/12/2026). Todo ocurre en el teléfono: ni la imagen de la cámara
   ni la foto de la etiqueta salen de aquí. Piedras: zxing-wasm 3.1.9 (MIT, servido desde vendor/zxing) para el código y el
   lector de cartas de M04 (tesseract.js, Apache-2.0) para la etiqueta. Se descargan solo al usarlos. Ver docs/TU-BODEGA-DESDE-EL-MOVIL.md */
const D=window.MovilDatos,here=p=>new URL(p,import.meta.url).href,OPTS={formats:['EAN13','UPCA','EAN8'],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:1};
let lib;
/* si la descarga falla se vuelve a intentar la próxima vez: no se queda roto para siempre */
const zxing=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=here('vendor/zxing/zxing-reader.js');s.onload=ok;s.onerror=()=>{s.remove();no(new Error('lector'))};document.head.append(s)}).then(async()=>{
  const Z=window.ZXingWASM;await Z.prepareZXingModule({overrides:{locateFile:(f,pre)=>f.endsWith('.wasm')?here('vendor/zxing/zxing_reader.wasm'):pre+f},fireImmediately:true});return Z}).catch(e=>{lib=null;throw e});
export const warmUp=()=>zxing().then(()=>true,()=>false);
/* el código del cliente en la tarjeta de sellos (C5) es un QR: se lee con la misma cámara, y solo vale si tiene su forma */
const QR={formats:['QRCode'],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:1};
const decode=async(data,qr)=>{const Z=await zxing();if(qr){for(const x of await Z.readBarcodes(data,QR))if(x.isValid!==false&&qr.test(x.text))return x.text;return null}const r=await Z.readBarcodes(data,OPTS);for(const x of r){const g=x.isValid!==false&&D.gtin(x.text);if(g)return g}return null};

/* código en una foto ya hecha (o cuando la cámara no se puede usar): primero entera y, si no, reducida */
export async function codeInFile(file,{qr=null}={}){
  const bmp=await createImageBitmap(file);
  try{for(const max of [1600,900,2600]){const k=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0,c.width,c.height);const r=await decode(g.getImageData(0,0,c.width,c.height),qr);if(r)return r;if(k===1&&max>=1600)break}return null}
  finally{bmp.close?.()}
}
export async function labelInFile(file,onProgress){const [{readLines},{fromLabel}]=await Promise.all([import('./commerce/menu-ocr.mjs'),import('./commerce/botella.mjs')]);const r=await readLines(file,{onProgress});return {...fromLabel(r.lines),confidence:r.confidence}}

const WHY={NotAllowedError:'permiso',SecurityError:'permiso',NotFoundError:'sin-camara',OverconstrainedError:'sin-camara',NotReadableError:'ocupada',AbortError:'ocupada'};
/* cámara de atrás en directo. Un código vale cuando se lee DOS veces igual: una lectura suelta con reflejos puede engañar.
   Devuelve {stop,torch,hasTorch}. Lanza {why}: permiso | sin-camara | ocupada | lector */
export async function live(video,{onCode,qr=null}){
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error('cam'),{why:'sin-camara'});
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}})}catch(e){throw Object.assign(new Error('cam'),{why:WHY[e?.name]||'sin-camara'})}
  let on=true,timer=0,last='',lit=false;const track=stream.getVideoTracks()[0],stop=()=>{if(!on)return;on=false;clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());video.srcObject=null};
  try{await zxing()}catch{stop();throw Object.assign(new Error('lector'),{why:'lector'})}
  video.muted=true;video.playsInline=true;video.setAttribute('playsinline','');video.srcObject=stream;await video.play().catch(()=>{});
  const caps=track.getCapabilities?.()||{};if(caps.focusMode?.includes?.('continuous'))track.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  const tick=async()=>{
    if(!on)return;const W=video.videoWidth,H=video.videoHeight;
    if(W&&H&&!document.hidden){
      /* la franja del centro, que es la que enseña el marco; una de cada cuatro veces, el cuadro entero */
      const full=(tick.n=(tick.n||0)+1)%4===0,sw=full?W:Math.round(W*.86),sh=full?H:Math.round(Math.min(H*.6,sw*.62)),k=Math.min(1,1280/sw);c.width=Math.round(sw*k);c.height=Math.round(sh*k);
      g.drawImage(video,(W-sw)/2,(H-sh)/2,sw,sh,0,0,c.width,c.height);
      let r=null;try{r=await decode(g.getImageData(0,0,c.width,c.height),qr)}catch{}
      if(!on)return;if(r&&r===last){stop();navigator.vibrate?.(60);onCode(r);return}if(r)last=r;
    }
    timer=setTimeout(tick,last?60:140);
  };
  tick();
  return {stop,hasTorch:caps.torch===true,async torch(){try{await track.applyConstraints({advanced:[{torch:!lit}]});lit=!lit}catch{}return lit}};
}
