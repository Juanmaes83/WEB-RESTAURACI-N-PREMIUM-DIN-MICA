/* Heroes WOW · Portal QR, Levitating Banquet y Pizza Cyclone (heroes-wow.html, heroes-wow.js).
     node tests/heroes-wow-e2e.mjs
   1 · interruptor: heroesEnabled solo con HEROES_WOW_TEST=1 y nunca en Producción.
   2 · Chromium: dormido si /api/quotes no lo enciende (o falla); encendido pinta las tres escenas en cada etapa,
       avanza con el scroll real, cumple en móvil y con movimiento reducido, sin errores de consola.
   Capturas deterministas por progreso en tests/screenshots/heroes-wow/. /api/quotes simulado; datos ficticios. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {heroesEnabled} from '../server/commerce-http.mjs';

let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/heroes-wow';fs.mkdirSync(SHOTS,{recursive:true});

await ok('interruptor · solo HEROES_WOW_TEST=1 fuera de Producción',()=>{
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'preview'}),true);
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(heroesEnabled({VERCEL_ENV:'preview'}),false);
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'true',VERCEL_ENV:'preview'}),false);
});

const {server,url}=await startServer(0);
const browser=await chromium.launch();
const status=enabled=>route=>{
  const body=JSON.parse(route.request().postData()||'{}');
  assert.equal(body.action,'heroes-status');
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled})});
};
async function open(viewport,{enabled=true,fail=false,reduced=false,query=''}={}){
  const ctx=await browser.newContext({viewport,reducedMotion:reduced?'reduce':'no-preference'});
  const page=await ctx.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('**/api/quotes',fail?r=>r.fulfill({status:500,body:'x'}):status(enabled));
  await page.goto(`${url}/heroes-wow.html${query}`);
  return {ctx,page,errors};
}
/* el lienzo no está vacío: varianza de luminancia en una muestra */
const canvasStats=(page,id)=>page.evaluate(id=>{
  const c=document.querySelector(`#${id} canvas`),x=c.getContext('2d');
  const d=x.getImageData(0,0,c.width,c.height).data;let n=0,s=0,s2=0;
  for(let i=0;i<d.length;i+=4*97){const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];n++;s+=l;s2+=l*l}
  const m=s/n;return {mean:m,sd:Math.sqrt(Math.max(0,s2/n-m*m))};
},id);
const paintAt=(page,i,p,t=0)=>page.evaluate(([i,p,t])=>window.heroesWow[i].paintAt(p,t),[i,p,t]);
const ctaVisible=(page,id)=>page.evaluate(id=>{const b=[...document.querySelectorAll(`#${id} .hw-beat`)].find(n=>n.querySelector('.hw-cta'));
  return Number(getComputedStyle(b).opacity)>.9&&b.getAttribute('aria-hidden')==='false'},id);

try{
  await ok('dormido · enabled:false no enseña nada',async()=>{
    const {ctx,page}=await open({width:1280,height:800},{enabled:false});
    await page.waitForFunction(()=>document.documentElement.dataset.heroes==='asleep');
    assert.equal(await page.locator('canvas').count(),0);
    assert.match(await page.locator('#gate').textContent(),/no disponible/);
    await ctx.close();
  });
  await ok('dormido · un error del servidor también lo deja apagado',async()=>{
    const {ctx,page}=await open({width:1280,height:800},{fail:true});
    await page.waitForFunction(()=>document.documentElement.dataset.heroes==='asleep');
    assert.equal(await page.locator('.hw-hero').count(),0);
    await ctx.close();
  });

  const {ctx,page,errors}=await open({width:1440,height:900});
  await page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:20000});

  await ok('Portal QR · ensamblado, atravesado y sala, cada etapa distinta',async()=>{
    const marks=[0,.3,.55,.72,1];const means=[];
    for(const p of marks){
      await paintAt(page,0,p);const s=await canvasStats(page,'portal');
      assert.ok(s.sd>8,`portal p=${p} sin contraste (${s.sd.toFixed(1)})`);means.push(s.mean);
      await page.locator('#portal .hw-sticky').screenshot({path:`${SHOTS}/portal-${String(p*100|0).padStart(3,'0')}.png`});
    }
    assert.ok(means[4]>means[0]+15,'al final se ve la sala iluminada, no el negro del inicio');
    assert.equal(await ctaVisible(page,'portal'),true);
    await paintAt(page,0,0);assert.equal(await ctaVisible(page,'portal'),false);
  });

  await ok('Levitating Banquet · los platos suben, giran y se posan servidos',async()=>{
    const tops=async()=>page.$$eval('#banquete .hw-dish',ns=>ns.map(n=>n.getBoundingClientRect().top+n.getBoundingClientRect().height/2));
    await paintAt(page,1,0);const rest=await tops();
    assert.equal(rest.length,8);
    await page.locator('#banquete .hw-sticky').screenshot({path:`${SHOTS}/banquete-000.png`});
    await paintAt(page,1,.5,1.3);const air=await tops();
    await page.locator('#banquete .hw-sticky').screenshot({path:`${SHOTS}/banquete-050.png`});
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
    assert.ok(avg(air)<avg(rest)-120,`en el aire deben estar más altos (${avg(rest).toFixed(0)} → ${avg(air).toFixed(0)})`);
    await paintAt(page,1,.3);await page.locator('#banquete .hw-sticky').screenshot({path:`${SHOTS}/banquete-030.png`});
    await paintAt(page,1,1);const served=await tops();
    await page.locator('#banquete .hw-sticky').screenshot({path:`${SHOTS}/banquete-100.png`});
    assert.ok(avg(served)>avg(air)+120&&served.every(y=>y>900*.55),'servidos vuelven a la mesa');
    assert.notDeepEqual(served.map(Math.round),rest.map(Math.round),'cada plato acaba en otro sitio (servido)');
    assert.equal(await ctaVisible(page,'banquete'),true);
  });

  await ok('Pizza Cyclone · pizza entera, ciclón con sabor al frente y pizza cerrada',async()=>{
    for(const p of [0,.25,.5,.8,1]){
      await paintAt(page,2,p,0);const s=await canvasStats(page,'ciclon');
      assert.ok(s.sd>10,`ciclón p=${p} sin contraste`);
      await page.locator('#ciclon .hw-sticky').screenshot({path:`${SHOTS}/ciclon-${String(p*100|0).padStart(3,'0')}.png`});
    }
    await paintAt(page,2,.5);
    const front=await page.$eval('#ciclon',n=>n.dataset.front||'');
    assert.ok(['margarita','diavola','quattro-formaggi','prosciutto-funghi','barbacoa','verduras','carbonara','mortadela-pistacho'].includes(front),`sabor al frente: ${front}`);
    await paintAt(page,2,1);assert.equal(await page.$eval('#ciclon',n=>n.dataset.front??''),'');
    assert.equal(await ctaVisible(page,'ciclon'),true);
  });

  await ok('scroll real · el progreso sigue a la página y la sección queda fija',async()=>{
    await page.evaluate(()=>window.heroesWow.forEach(h=>h.release()));
    const top=await page.$eval('#banquete',n=>n.offsetTop),span=await page.$eval('#banquete',n=>n.offsetHeight-innerHeight);
    await page.evaluate(y=>scrollTo(0,y),top+span*.5);
    await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#banquete').dataset.progress)-.5)<.05,null,{timeout:5000});
    const stickyTop=await page.$eval('#banquete .hw-sticky',n=>n.getBoundingClientRect().top);
    assert.ok(Math.abs(stickyTop)<2,'sticky en su sitio');
    /* la escena de fuera de pantalla no se repinta: su progreso se queda donde estaba */
    const before=await page.$eval('#portal',n=>n.dataset.progress);
    await page.evaluate(y=>scrollTo(0,y),top+span*.6);await page.waitForTimeout(250);
    assert.equal(await page.$eval('#portal',n=>n.dataset.progress),before);
  });

  await ok('sin errores de consola en escritorio',()=>{assert.deepEqual(errors,[])});
  await ctx.close();

  await ok('móvil · sin desbordes, cinco platos y textos dentro de pantalla',async()=>{
    const m=await open({width:390,height:844});
    await m.page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:20000});
    assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await m.page.locator('#banquete .hw-dish').count(),5);
    for(const [i,id] of [[0,'portal'],[1,'banquete'],[2,'ciclon']]){
      await paintAt(m.page,i,1);
      await m.page.locator(`#${id} .hw-sticky`).screenshot({path:`${SHOTS}/movil-${id}-100.png`});
      const r=await m.page.$eval(`#${id} .hw-beat:last-child`,n=>{const b=n.getBoundingClientRect();return {l:b.left,r:b.right}});
      assert.ok(r.l>=0&&r.r<=390,`${id}: texto dentro de pantalla`);
    }
    await paintAt(m.page,2,.5);await m.page.locator('#ciclon .hw-sticky').screenshot({path:`${SHOTS}/movil-ciclon-050.png`});
    assert.deepEqual(m.errors,[]);
    await m.ctx.close();
  });

  await ok('movimiento reducido · composición final quieta, con su llamada a la acción',async()=>{
    const r=await open({width:1280,height:800},{reduced:true,query:'?hero=ciclon'});
    await r.page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:20000});
    assert.equal(await r.page.locator('.hw-hero').count(),1);
    assert.equal(await r.page.$eval('#ciclon',n=>n.dataset.progress),'1.000');
    assert.equal(await ctaVisible(r.page,'ciclon'),true);
    await r.ctx.close();
  });
}finally{
  await browser.close();server.close();
}
console.log(`OK · ${pass} comprobaciones de Heroes WOW`);
