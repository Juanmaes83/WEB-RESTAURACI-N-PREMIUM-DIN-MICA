/* C8 · El lector de cartas, DE VERDAD y servido desde casa (vendor/tesseract). Sin red: todo lo que no sea nuestro dominio
   se corta y se apunta. Una carta y una etiqueta ficticias dibujadas por el navegador → lector real → borrador.
     node tests/m04-lector-en-casa-e2e.mjs · MOTOR=webkit para el motor de Safari */
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {draftFromText} from '../commerce/menu-draft.mjs';

const {server,url}=await startServer(0);
const browser=await (process.env.MOTOR==='webkit'?webkit:chromium).launch();
let n=0;const ok=t=>{n++;console.log('PASS',t)};
async function abrir(corta=()=>false){
  const ctx=await browser.newContext({viewport:{width:960,height:1200}}),fuera=[],casa=[];
  await ctx.route('**/*',r=>{const u=r.request().url();
    if(u===url+'/lector.html')return r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'});
    if(!u.startsWith(url)){if(/^https?:/.test(u))fuera.push(u);return r.abort()}
    casa.push(u.slice(url.length));return corta(u)?r.abort():r.continue()});
  const page=await ctx.newPage();page.setDefaultTimeout(60000);return {ctx,page,fuera,casa};
}
const dibujar=async(page,html)=>{await page.setContent(`<!doctype html><html lang="es"><body style="margin:0;background:#fff"><div id="c" style="width:820px;padding:44px;background:#fff;color:#1a1a1a;font:24px/1.55 Georgia,serif">${html}</div></body></html>`);
  const png=await page.locator('#c').screenshot();await page.goto(url+'/lector.html');return png.toString('base64')};
const leer=(page,b64,fn)=>page.evaluate(async([b,f])=>{const m=await import('/commerce/menu-ocr.mjs');const pasos=[];
  try{const r=await m[f](new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'image/png'}),{onProgress:p=>pasos.push(p)});return {...r,pasos}}catch(e){return {error:String(e?.message||e)}}},[b64,fn]);
const CARTA='<b>ENTRANTES</b><br>Croquetas de jamón ibérico 9,50 €<br>Pulpo a la gallega 18,50 €<br>Pimientos de Padrón 7,50 €<br><b>POSTRES</b><br>Tarta de queso 6,50 €<br>Flan casero 5,00 €';

try{
  {
    const src=readFileSync(new URL('../commerce/menu-ocr.mjs',import.meta.url),'utf8');assert.doesNotMatch(src,/https:\/\/(?!github\.com)/);
    const hay=readdirSync(new URL('../vendor/tesseract/',import.meta.url));
    for(const f of ['tesseract.esm.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','tesseract-core-relaxedsimd-lstm.wasm.js','spa.traineddata.gz','LICENSE','README.md'])assert.ok(hay.includes(f),f);
    ok('las piezas del lector, sus licencias y su nota de origen están en casa');
  }
  {
    const {ctx,page,fuera,casa}=await abrir();const r=await leer(page,await dibujar(page,CARTA),'readPhoto');
    assert.equal(r.error,undefined,r.error);
    const platos=draftFromText(r.text).sections.flatMap(s=>s.items);
    assert.equal(platos.length,5,r.text);assert.deepEqual(platos.map(p=>p.priceMinor),[950,1850,750,650,500]);
    assert.ok(platos.some(p=>/Croquetas de jamón ibérico/.test(p.name)),'tildes y eñes, con el idioma español');
    assert.ok(r.confidence>75,String(r.confidence));assert.ok(r.pasos.length>1);
    assert.deepEqual(fuera,[]);
    assert.equal(casa.filter(u=>/tesseract-core/.test(u)).length,1,'solo baja un motor de los tres');
    assert.ok(casa.some(u=>u.endsWith('/spa.traineddata.gz')));
    ok(`una carta se lee de verdad: cinco platos con su precio y sus tildes; no se pide nada fuera (${casa.filter(u=>/vendor/.test(u)).map(u=>u.split('/').pop()).join(', ')})`);
    casa.length=0;const e=await leer(page,await dibujar(page,'<div style="font-size:64px">MONTE ALEGRE</div>Ribera del Duero<br>Crianza 2019'),'readLines');
    assert.equal(e.error,undefined,e.error);const t=e.lines.map(l=>l.text).join('\n');assert.match(t,/MONTE ALEGRE/i);assert.match(t,/Crianza 2019/);assert.deepEqual(fuera,[]);
    assert.ok(!casa.some(u=>u.endsWith('.gz')),'el idioma ya estaba guardado en el aparato');
    ok('la etiqueta de una botella también, en sus tres pasadas; el idioma no se vuelve a bajar');
    await ctx.close();
  }
  for(const [que,rx] of [['el trabajador',/worker\.min\.js/],['el motor',/tesseract-core/],['el idioma',/traineddata/]]){
    const {ctx,page}=await abrir(u=>rx.test(u));const b=await dibujar(page,CARTA);
    const r=await Promise.race([leer(page,b,'readPhoto'),new Promise(ok=>setTimeout(()=>ok({colgado:true}),15000))]);
    assert.ok(r.error!==undefined,`si no llega ${que}, se dice: ${JSON.stringify(r).slice(0,200)}`);await ctx.close();
    ok(`si se corta la red y no llega ${que}, avisa; no se queda pensando`);
  }
  console.log(`m04-lector-en-casa: ${n}/${n} PASS`);
}finally{await browser.close();server.close()}
