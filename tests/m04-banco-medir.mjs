/* M04 · Medición del lector REAL (tesseract.js 7.0.0 desde jsDelivr) sobre el banco SINTÉTICO de assets/m04-cartas/.
   En local, con red; no va en CI. Las cartas son imágenes generadas (Higgsfield, gpt_image_2) con platos y precios
   ficticios: NO sustituyen a las cartas reales del piloto (pendiente en docs/M04-ALTA-DESDE-FOTO.md).
     node tests/m04-banco-medir.mjs                → mide y escribe la tabla en consola
     GRABAR=1 node tests/m04-banco-medir.mjs       → además guarda el texto leído en tests/fixtures/m04-cartas/<carta>.lectura.json,
                                                     que es lo que usa la prueba de CI (sin red)
     QA_DIR=<carpeta>                              → guarda allí los borradores leídos */
import {chromium} from 'playwright';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {draftFromText} from '../commerce/menu-draft.mjs';
import {TESSERACT_VERSION,LANG} from '../commerce/menu-ocr.mjs';
import {score,row} from './m04-banco-puntuar.mjs';

const BANK=new URL('../assets/m04-cartas/',import.meta.url);
const FIX=new URL('./fixtures/m04-cartas/',import.meta.url);
const cartas=readdirSync(BANK).filter(f=>/\.(webp|png|jpe?g)$/i.test(f)).sort();
const type=f=>/\.png$/i.test(f)?'image/png':/\.webp$/i.test(f)?'image/webp':'image/jpeg';
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
if(process.env.GRABAR==='1')mkdirSync(FIX,{recursive:true});

const {server,url}=await startServer(0);
const browser=await chromium.launch();
const rows=[];
try{
  const page=await browser.newPage();
  page.setDefaultTimeout(240000);
  await page.route(url+'/m04-ocr.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'}));
  await page.goto(url+'/m04-ocr.html');
  for(const f of cartas){
    const id=f.replace(/\.[a-z]+$/i,'');
    const buf=readFileSync(new URL(f,BANK));
    const t0=Date.now();
    const r=await page.evaluate(async ([b64,t])=>{
      const {readPhoto}=await import('/commerce/menu-ocr.mjs');
      return await readPhoto(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:t}));
    },[buf.toString('base64'),type(f)]);
    const segundos=Math.round((Date.now()-t0)/100)/10;
    const esperado=JSON.parse(readFileSync(new URL(id+'.esperado.json',BANK),'utf8')).secciones;
    const draft=draftFromText(r.text);
    const x={...row(id,score(draft,esperado)),confianza:Math.round(r.confidence),segundos};
    rows.push(x);console.log(JSON.stringify(x));
    if(process.env.GRABAR==='1')writeFileSync(new URL(id+'.lectura.json',FIX),JSON.stringify({
      carta:`assets/m04-cartas/${f}`,sha256:createHash('sha256').update(buf).digest('hex'),
      lector:`tesseract.js ${TESSERACT_VERSION}`,idioma:LANG,confianza:Math.round(r.confidence*10)/10,
      nota:'Texto tal cual lo devolvió el lector real en local (tests/m04-banco-medir.mjs). La prueba de CI lo usa sin red.',
      texto:r.text},null,1)+'\n');
    if(out)writeFileSync(`${out}/${id}.borrador.json`,JSON.stringify(draft,null,2));
  }
  console.log(`M04 · banco sintético: ${rows.length} carta(s) medida(s) con el lector real.`);
}finally{await browser.close();server.close()}
