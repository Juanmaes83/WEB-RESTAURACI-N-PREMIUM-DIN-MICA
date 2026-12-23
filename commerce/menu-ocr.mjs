/* M04 · Lector de la foto de la carta, en el navegador (decidido por Juan el 22/12: tesseract.js local, en ensayo).
   Piedra: tesseract.js 7.0.0 (Apache-2.0, https://github.com/naptha/tesseract.js), versión fijada, cargada SOLO al
   elegir una foto. La foto no sale del dispositivo: se lee aquí. Lo que se descarga (la primera vez, de jsDelivr) es
   el lector y el idioma español. El texto leído pasa al mismo borrador revisable (menu-draft.mjs): nada se publica. */
export const TESSERACT_VERSION='7.0.0';
export const TESSERACT_URL=`https://cdn.jsdelivr.net/npm/tesseract.js@${TESSERACT_VERSION}/dist/tesseract.esm.min.js`;
export const LANG='spa';
export const MAX_SIDE=2000;

/* confianza media de tesseract (0–100) → aviso honesto, sin bloquear: el borrador ya bloquea si los precios no se leen */
export function confidenceNote(c){
  if(!Number.isFinite(c))return '';
  if(c<55)return 'La foto se ha leído con dificultad: revisa cada plato con calma o prueba otra foto con más luz.';
  if(c<75)return 'Lectura aceptable: revisa precios y nombres antes de añadir.';
  return '';
}

/* la foto se reduce a MAX_SIDE px por el lado largo para leer más rápido en móviles; se queda en este dispositivo */
async function shrink(file){
  if(typeof createImageBitmap!=='function'||typeof document==='undefined')return file;
  const bmp=await createImageBitmap(file);const k=Math.min(1,MAX_SIDE/Math.max(bmp.width,bmp.height));
  if(k===1){bmp.close?.();return file}
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close?.();
  return await new Promise(r=>c.toBlob(b=>r(b||file),'image/png'));
}

let libPromise=null;
const loadLib=(url=TESSERACT_URL)=>libPromise??=import(/* @vite-ignore */url).then(m=>m.default||m).catch(e=>{libPromise=null;throw e});

/* lee la foto y devuelve {text, confidence}. onProgress recibe 0–100. */
export async function readPhoto(file,{onProgress=()=>{},url=TESSERACT_URL}={}){
  if(!file)throw new Error('sin-foto');
  const T=await loadLib(url);
  const worker=await T.createWorker(LANG,1,{logger:m=>{if(m&&m.status==='recognizing text'&&Number.isFinite(m.progress))onProgress(Math.round(m.progress*100))}});
  try{
    const img=await shrink(file);
    const {data}=await worker.recognize(img);
    return {text:String(data?.text||''),confidence:Number(data?.confidence)};
  }finally{await worker.terminate().catch(()=>{})}
}
