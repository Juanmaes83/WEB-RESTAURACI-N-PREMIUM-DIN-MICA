/* FS06 · Regresión: cerrar la ficha dos veces seguidas no lanza errores.
   Flip.getState() completa al instante un Flip en curso sobre el mismo plato; si era el
   cierre anterior, su `done` dejaba ownedDetailSource a null y class6-product.js:159 fallaba
   con «Cannot read properties of null (reading 'next')» (CI de la PR #205).
   node tests/fs06-doble-cierre-e2e.mjs · FS06_MODE=local (solo servidor local) */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const local=process.env.FS06_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantProductDetail&&document.documentElement.dataset.class6Open==='ready');
  const esc=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  for(const gap of [0,60,150]){
    await page.evaluate(()=>window.RestaurantProductDetail.open('dish-01'));
    await page.waitForFunction(()=>window.RestaurantProductDetail.isOpen());
    await page.waitForTimeout(1000);
    await page.evaluate(([g,f])=>{const k=new Function(f);k();setTimeout(k,g)},[gap,`(${esc})()`]);
    await page.waitForFunction(()=>!window.RestaurantProductDetail.isOpen());
    await page.waitForTimeout(900);
  }
  assert.deepEqual(errors,[]);
  ok('doble cierre (0, 60 y 150 ms) sin errores de consola');
  await page.evaluate(()=>window.RestaurantProductDetail.open('dish-01'));
  await page.waitForFunction(()=>window.RestaurantProductDetail.isOpen());
  ok('la ficha vuelve a abrirse después');
  console.log(`PASS FS06 · doble cierre e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}
