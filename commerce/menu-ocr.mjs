/* M04 · Lector de la foto de la carta, en el navegador (decidido por Juan el 22/12: tesseract.js local, en ensayo).
   Piedra: tesseract.js 7.0.0 (Apache-2.0, https://github.com/naptha/tesseract.js), versión fijada, cargada SOLO al
   elegir una foto. La foto no sale del dispositivo: se lee aquí. Lo que se descarga la primera vez es
   el lector y el idioma español, y sale de nuestro propio dominio (vendor/tesseract, desde el 30/12): no se pide nada fuera. El texto leído pasa al mismo borrador revisable (menu-draft.mjs): nada se publica. */
export const TESSERACT_VERSION='7.0.0';
const CASA=new URL('../vendor/tesseract/',import.meta.url).href;
export const TESSERACT_URL=CASA+'tesseract.esm.min.js';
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

/* el lector pide sus otras piezas aquí: el trabajador, el motor (elige solo entre tres, según el aparato) y el idioma */
const PIEZAS={workerPath:CASA+'worker.min.js',workerBlobURL:false,corePath:CASA,langPath:CASA};
/* si se corta la red a mitad, tesseract.js 7 no rechaza createWorker cuando falta el idioma: se quedaba pensando para siempre */
const abrirLector=(T,logger)=>new Promise((si,no)=>{T.createWorker(LANG,1,{...PIEZAS,logger,errorHandler:e=>no(new Error(String(e?.message||e)))}).then(si,no)});

let libPromise=null;
const loadLib=(url=TESSERACT_URL)=>libPromise??=import(/* @vite-ignore */url).then(m=>m.default||m).catch(e=>{libPromise=null;throw e});

/* Una etiqueta no es una carta: mezcla letras enormes y diminutas, y de una sola pasada el lector se salta unas u otras
   (medido el 28/12: perdía justo el nombre). Se lee tres veces —normal, texto suelto y la foto reducida— y se juntan los
   renglones: donde se pisan, gana el que se leyó mejor. → {lines:[{text,size,confidence}],confidence}, de arriba abajo */
const PASSES=[[1,'3'],[1,'11'],[.4,'3']];
export function joinLines(all){
  const kept=[],over=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
  for(const l of [...all].filter(l=>l.text&&l.confidence>=35).sort((a,b)=>b.confidence-a.confidence||b.text.length-a.text.length))
    if(!kept.some(k=>over(l.y0,l.y1,k.y0,k.y1)>.4*Math.min(l.y1-l.y0,k.y1-k.y0)&&over(l.x0,l.x1,k.x0,k.x1)>0))kept.push(l);
  return kept.sort((a,b)=>a.y0-b.y0);
}
export async function readLines(file,{onProgress=()=>{},url=TESSERACT_URL}={}){
  if(!file)throw new Error('sin-foto');const T=await loadLib(url),bmp=await createImageBitmap(file),all=[];
  let step=0;const worker=await abrirLector(T,m=>{if(m&&m.status==='recognizing text'&&Number.isFinite(m.progress))onProgress(Math.min(99,Math.round((step+m.progress)/PASSES.length*100)))});
  try{
    const fit=Math.min(1,MAX_SIDE/Math.max(bmp.width,bmp.height));
    for(const [scale,mode] of PASSES){
      const k=fit*scale,c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*k));c.height=Math.max(1,Math.round(bmp.height*k));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
      await worker.setParameters({tessedit_pageseg_mode:mode});const {data}=await worker.recognize(c,{},{text:true,blocks:true});step++;
      for(const l of (data?.blocks||[]).flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[]))){const hs=(l.words||[]).map(w=>w.bbox.y1-w.bbox.y0).sort((a,b)=>a-b),q=l.bbox;all.push({text:String(l.text||'').trim(),size:(hs[hs.length>>1]||q.y1-q.y0)/k,confidence:Number(l.confidence)||0,x0:q.x0/k,x1:q.x1/k,y0:q.y0/k,y1:q.y1/k})}
    }
    const lines=joinLines(all);return {lines,confidence:lines.length?lines.reduce((s,l)=>s+l.confidence,0)/lines.length:0};
  }finally{bmp.close?.();await worker.terminate().catch(()=>{})}
}

/* lee la foto y devuelve {text, confidence}. onProgress recibe 0–100. */
export async function readPhoto(file,{onProgress=()=>{},url=TESSERACT_URL}={}){
  if(!file)throw new Error('sin-foto');
  const T=await loadLib(url);
  const worker=await abrirLector(T,m=>{if(m&&m.status==='recognizing text'&&Number.isFinite(m.progress))onProgress(Math.round(m.progress*100))});
  try{
    const img=await shrink(file);
    const {data}=await worker.recognize(img);
    return {text:String(data?.text||''),confidence:Number(data?.confidence)};
  }finally{await worker.terminate().catch(()=>{})}
}
