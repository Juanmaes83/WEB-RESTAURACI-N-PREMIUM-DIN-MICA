/* M04 · Calidad REAL del lector local (tesseract.js 7.0.0 desde jsDelivr) — en local, con red; no va en CI.
   Una carta ficticia dibujada por el propio navegador en tres versiones (limpia, «foto» girada/borrosa/poco contraste,
   letra pequeña) → lector real en Chromium → mismo borrador (menu-draft.mjs). Mide platos, nombres y precios.
     node tests/m04-ocr-real.mjs · QA_DIR=<carpeta para imágenes y resultado, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {slug} from '../commerce/catalog.mjs';

const EXPECTED=[
  ['ENTRANTES',[['Croquetas de jamón ibérico',950],['Pulpo a la gallega',1850],['Ensalada de tomate y ventresca',1200],['Pimientos de Padrón',750]]],
  ['PRINCIPALES',[['Arroz negro con alioli',1600],['Lubina a la espalda',null],['Entrecot de vaca madurada',2400],['Canelones de la abuela',1350]]],
  ['POSTRES',[['Tarta de queso',650],['Flan casero',500],['Torrija con helado',700],['Fruta de temporada',450]]]];
const euros=m=>(m/100).toFixed(2).replace('.',',')+' €';
const html=({size=22,rot=0,blur=0,contrast=1,bg='#fff',font='Georgia,serif'})=>`<!doctype html><html lang="es"><body style="margin:0;background:${bg}">
<div id="carta" style="width:820px;padding:48px 56px;background:${bg};font-family:${font};font-size:${size}px;line-height:1.55;color:#1a1a1a;
transform:rotate(${rot}deg);filter:blur(${blur}px) contrast(${contrast})">
<h1 style="font-size:${size*1.6}px;margin:0 0 18px;letter-spacing:.08em">CASA FICTICIA</h1>
${EXPECTED.map(([sec,items])=>`<h2 style="font-size:${size*1.1}px;margin:22px 0 8px;letter-spacing:.06em">${sec}</h2>`+
  items.map(([n,p])=>`<div>${n} ${p===null?'según mercado':euros(p)}</div>`).join('')).join('')}
</div></body></html>`;
const VARIANTS=[
  {id:'limpia',opts:{}},
  {id:'foto',opts:{rot:1.5,blur:0.6,contrast:0.75,bg:'#f1ebe0'}},
  {id:'pequena',opts:{size:15}}];

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
const results=[];
try{
  const page=await browser.newPage({viewport:{width:960,height:1400}});
  page.setDefaultTimeout(180000);
  await page.route(url+'/m04-ocr.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'}));
  for(const v of VARIANTS){
    await page.setContent(html(v.opts));
    const png=await page.locator('#carta').screenshot();
    if(out)writeFileSync(`${out}/m04-ocr-${v.id}.png`,png);
    await page.goto(url+'/m04-ocr.html');
    const t0=Date.now();
    const r=await page.evaluate(async b64=>{
      const {readPhoto}=await import('/commerce/menu-ocr.mjs');const {draftFromText}=await import('/commerce/menu-draft.mjs');
      const blob=new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'image/png'});
      const x=await readPhoto(blob);return {...x,draft:draftFromText(x.text)};
    },png.toString('base64'));
    const ms=Date.now()-t0;
    const got=r.draft.sections.flatMap(s=>s.items);
    const exp=EXPECTED.flatMap(([,items])=>items);
    let names=0,prices=0,daily=0;
    for(const [n,p] of exp){
      const g=got.find(i=>slug(i.name)===slug(n));
      if(!g)continue;names++;
      if(p===null){if(g.flags.includes('plato-del-dia'))daily++}
      else if(g.priceMinor===p)prices++;
    }
    const row={variante:v.id,segundos:Math.round(ms/100)/10,confianza:Math.round(r.confidence),calidad:r.draft.quality,
      platosLeidos:got.length,nombresExactos:`${names}/${exp.length}`,preciosExactos:`${prices}/${exp.length-1}`,delDia:`${daily}/1`,
      secciones:r.draft.sections.map(s=>s.title)};
    results.push(row);console.log(JSON.stringify(row));
  }
  if(out)writeFileSync(`${out}/m04-ocr-real.json`,JSON.stringify(results,null,2));
  /* la versión limpia debe leerse casi entera: si no, el lector local no sirve tal cual */
  const clean=results[0];assert.equal(clean.calidad,'ok');assert.ok(Number(clean.preciosExactos.split('/')[0])>=10,'precios de la carta limpia');
  console.log('m04-ocr-real: medido');
}finally{await browser.close();server.close()}
