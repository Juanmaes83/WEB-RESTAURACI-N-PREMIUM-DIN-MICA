/* M04 · Medición del lector local con FOTOS REALES de cartas (en local, con red; no va en CI).
   Las fotos son datos reales de un local: NUNCA van al repositorio (público). Se dejan en una carpeta privada.
     CARTAS_DIR=<carpeta con fotos .jpg/.png/.webp> QA_DIR=<carpeta de resultados, fuera del repo> node tests/m04-cartas-reales.mjs
   Por cada foto, si existe <foto>.esperado.json — [{"seccion":"ENTRANTES","platos":[["Croquetas",950],["Pescado del día",null]]}] —
   se mide igual que m04-ocr-real (nombres, precios y «según mercado»); si no existe, se guarda el borrador leído para que
   alguien lo revise. Sin CARTAS_DIR no hace nada y dice qué falta (es el pendiente «M04 con cartas reales»). */
import {chromium} from 'playwright';
import {existsSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {startServer} from './static-server.mjs';
import {slug} from '../commerce/catalog.mjs';

const dir=process.env.CARTAS_DIR||'';
if(!dir||!existsSync(dir)){
  console.log('M04 · cartas reales: SIN MATERIAL. Hace falta CARTAS_DIR con fotos de cartas del piloto (papel, luz real, dos columnas, letra manuscrita).');
  console.log('Pendiente registrado en docs/M04-ALTA-DESDE-FOTO.md. Nada que medir.');
  process.exit(0);
}
const repo=resolve(new URL('..',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const out=process.env.QA_DIR||'';
if(out&&resolve(out).toLowerCase().startsWith(repo.toLowerCase())){console.error('QA_DIR debe estar fuera del repositorio: son datos reales.');process.exit(2)}
if(resolve(dir).toLowerCase().startsWith(repo.toLowerCase())){console.error('CARTAS_DIR debe estar fuera del repositorio: son datos reales.');process.exit(2)}
if(out)mkdirSync(out,{recursive:true});
const photos=readdirSync(dir).filter(f=>/\.(jpe?g|png|webp)$/i.test(f)).sort();
const type=f=>/\.png$/i.test(f)?'image/png':/\.webp$/i.test(f)?'image/webp':'image/jpeg';

const {server,url}=await startServer(0);
const browser=await chromium.launch();
const results=[];
try{
  const page=await browser.newPage();
  page.setDefaultTimeout(240000);
  await page.route(url+'/m04-ocr.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'}));
  await page.goto(url+'/m04-ocr.html');
  for(const f of photos){
    const b64=readFileSync(join(dir,f)).toString('base64');
    const t0=Date.now();
    const r=await page.evaluate(async ([b64,t])=>{
      const {readPhoto}=await import('/commerce/menu-ocr.mjs');const {draftFromText}=await import('/commerce/menu-draft.mjs');
      const blob=new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:t});
      const x=await readPhoto(blob);return {...x,draft:draftFromText(x.text)};
    },[b64,type(f)]);
    const got=r.draft.sections.flatMap(s=>s.items);
    const row={foto:f,segundos:Math.round((Date.now()-t0)/100)/10,confianza:Math.round(r.confidence),calidad:r.draft.quality,
      platosLeidos:got.length,secciones:r.draft.sections.map(s=>s.title)};
    const expFile=join(dir,f+'.esperado.json');
    if(existsSync(expFile)){
      const exp=JSON.parse(readFileSync(expFile,'utf8')).flatMap(s=>s.platos);
      let names=0,prices=0,priced=0,daily=0,dailyN=0;
      for(const [n,p] of exp){
        if(p===null)dailyN++;else priced++;
        const g=got.find(i=>slug(i.name)===slug(n));if(!g)continue;names++;
        if(p===null){if(g.flags.includes('plato-del-dia'))daily++}else if(g.priceMinor===p)prices++;
      }
      Object.assign(row,{nombresExactos:`${names}/${exp.length}`,preciosExactos:`${prices}/${priced}`,delDia:`${daily}/${dailyN}`});
    }else row.revisar='sin .esperado.json: revisar el borrador a mano';
    results.push(row);console.log(JSON.stringify(row));
    if(out)writeFileSync(join(out,f+'.borrador.json'),JSON.stringify(r.draft,null,2));
  }
  if(out)writeFileSync(join(out,'m04-cartas-reales.json'),JSON.stringify(results,null,2));
  console.log(`M04 · cartas reales: ${results.length} foto(s) medida(s).`);
}finally{await browser.close();server.close()}
