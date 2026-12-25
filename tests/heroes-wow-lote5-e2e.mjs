/* Heroes WOW · lote 5: Fresh Avalanche, Invisible Chef y Liquid Typography (heroes-wow-lote5.html, heroes-wow-lote5.js).
     node tests/heroes-wow-lote5-e2e.mjs
   Mismo interruptor que el lote 1 (heroes-status; HEROES_WOW_TEST=1 y nunca en Producción).
   Chromium: dormido si /api/quotes no lo enciende (o falla); encendido pinta las tres escenas en cada etapa,
   avanza con el scroll real, cumple en móvil y con movimiento reducido, sin errores de consola.
   Capturas deterministas por progreso en tests/screenshots/heroes-wow-lote5/. /api/quotes simulado; datos ficticios. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {heroesEnabled} from '../server/commerce-http.mjs';

let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/heroes-wow-lote5';fs.mkdirSync(SHOTS,{recursive:true});
const PAGE='heroes-wow-lote5.html';

await ok('interruptor · el mismo del lote 1, nunca en Producción',()=>{
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'preview'}),true);
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(heroesEnabled({}),false);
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
  await page.goto(`${url}/${PAGE}${query}`);
  return {ctx,page,errors};
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:30000});
const canvasStats=(page,id)=>page.evaluate(id=>{
  const c=document.querySelector(`#${id} canvas`),x=c.getContext('2d');
  const d=x.getImageData(0,0,c.width,c.height).data;let n=0,s=0,s2=0;
  for(let i=0;i<d.length;i+=4*97){const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];n++;s+=l;s2+=l*l}
  const m=s/n;return {mean:m,sd:Math.sqrt(Math.max(0,s2/n-m*m))};
},id);
const paintAt=(page,i,p,t=1.7)=>page.evaluate(([i,p,t])=>window.heroesWow[i].paintAt(p,t),[i,p,t]);
const data=(page,id)=>page.$eval(`#${id}`,n=>({...n.dataset}));
const shot=(page,id,p,tag='')=>page.locator(`#${id} .hw-sticky`).screenshot({path:`${SHOTS}/${tag}${id}-${String(Math.round(p*100)).padStart(3,'0')}.png`});
const ctaVisible=(page,id)=>page.evaluate(id=>{const b=[...document.querySelectorAll(`#${id} .hw-beat`)].find(n=>n.querySelector('.hw-cta'));
  return Number(getComputedStyle(b).opacity)>.9&&b.getAttribute('aria-hidden')==='false'},id);
async function stages(page,i,id,marks,minSd){
  for(const p of marks){
    await paintAt(page,i,p);const s=await canvasStats(page,id);
    assert.ok(s.sd>minSd,`${id} p=${p} sin contraste (${s.sd.toFixed(1)})`);
    await shot(page,id,p);
  }
}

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
  await ready(page);

  await ok('motor · las escenas del lote se registran con el kit común y no pisan las existentes',async()=>{
    const r=await page.evaluate(()=>{
      const HW=window.HeroesWow;HW.register('chef',()=>{throw new Error('pisada')});
      const probe=document.createElement('section');probe.dataset.hero='chef';probe.innerHTML='<div class="hw-sticky"><canvas></canvas><div class="hw-beats"></div></div>';
      let threw=false;try{HW.mount(probe,{media:{chef:{plate:'',pieces:[]}},brand:'x',cta:[]})}catch{threw=true}
      return {kit:Object.keys(HW.kit).length,threw,unknown:HW.mount(document.createElement('section'),{})}});
    assert.ok(r.kit>=10);assert.equal(r.threw,false,'chef sigue siendo la escena original');assert.equal(r.unknown,null);
  });

  await ok('Fresh Avalanche · la avalancha de ingredientes cae en el cuenco y queda la ensalada',async()=>{
    await stages(page,0,'avalancha',[0,.25,.4,.55,.75,1],4);
    await paintAt(page,0,.1);let d=await data(page,'avalancha');assert.equal(d.fallen,'0');assert.equal(d.bowl,'0');
    await paintAt(page,0,.5);d=await data(page,'avalancha');
    assert.ok(Number(d.fallen)>0&&Number(d.fallen)<150,`a media avalancha caen unos y otros siguen rodando (${d.fallen})`);assert.equal(d.bowl,'0');
    await paintAt(page,0,1);d=await data(page,'avalancha');assert.equal(d.fallen,'150');assert.equal(d.bowl,'1');
    assert.equal(await ctaVisible(page,'avalancha'),true);
    await paintAt(page,0,0);assert.equal(await ctaVisible(page,'avalancha'),false);
  });

  await ok('Invisible Chef · la harina dibuja al cocinero, coloca las siete piezas y se va',async()=>{
    await stages(page,1,'chef',[0,.25,.45,.6,.85,1],4);
    await paintAt(page,1,0);let d=await data(page,'chef');assert.equal(d.ghost,'0');assert.equal(d.placed,'0');
    const empty=await canvasStats(page,'chef');
    await paintAt(page,1,.5);d=await data(page,'chef');assert.equal(d.ghost,'1');
    const ghost=await canvasStats(page,'chef');assert.ok(ghost.mean>empty.mean,'la figura de harina se ve');
    await paintAt(page,1,.55);d=await data(page,'chef');assert.ok(Number(d.placed)>0&&Number(d.placed)<7,`emplatando (${d.placed})`);
    await paintAt(page,1,1);d=await data(page,'chef');assert.equal(d.ghost,'0');assert.equal(d.placed,'7');
    assert.equal(await ctaVisible(page,'chef'),true);
  });

  await ok('Liquid Typography · la palabra se llena de aceite, chocolate y vino, y el vino cae en la copa',async()=>{
    await stages(page,2,'liquido',[.05,.3,.55,.7,.85,1],4);
    await paintAt(page,2,0);let d=await data(page,'liquido');assert.equal(d.fill,'0.00');assert.equal(d.poured,'0');
    await paintAt(page,2,.3);d=await data(page,'liquido');assert.ok(Number(d.fill)>.8);assert.equal(d.liquid,'aceite');
    await paintAt(page,2,.55);assert.equal((await data(page,'liquido')).liquid,'chocolate');
    await paintAt(page,2,.7);d=await data(page,'liquido');assert.equal(d.liquid,'vino');assert.ok(Number(d.fill)>.95);
    await paintAt(page,2,1);d=await data(page,'liquido');assert.equal(d.fill,'0.00');assert.equal(d.poured,'1');
    assert.equal(await ctaVisible(page,'liquido'),true);
  });

  await ok('scroll real · el progreso sigue a la página y la sección queda fija',async()=>{
    await page.evaluate(()=>window.heroesWow.forEach(h=>h.release()));
    const top=await page.$eval('#chef',n=>n.offsetTop),span=await page.$eval('#chef',n=>n.offsetHeight-innerHeight);
    await page.evaluate(y=>scrollTo(0,y),top+span*.5);
    await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#chef').dataset.progress)-.5)<.05,null,{timeout:5000});
    const stickyTop=await page.$eval('#chef .hw-sticky',n=>n.getBoundingClientRect().top);
    assert.ok(Math.abs(stickyTop)<2,'sticky en su sitio');
    const before=await page.$eval('#avalancha',n=>n.dataset.progress);
    await page.evaluate(y=>scrollTo(0,y),top+span*.6);await page.waitForTimeout(250);
    assert.equal(await page.$eval('#avalancha',n=>n.dataset.progress),before,'la escena de fuera de pantalla no se repinta');
  });

  await ok('sin errores de consola en escritorio',()=>{assert.deepEqual(errors,[])});
  await ctx.close();

  await ok('móvil · sin desbordes y textos dentro de pantalla',async()=>{
    const m=await open({width:390,height:844});
    await ready(m.page);
    assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    for(const [i,id] of [[0,'avalancha'],[1,'chef'],[2,'liquido']]){
      for(const p of [.45,1]){await paintAt(m.page,i,p);await shot(m.page,id,p,'movil-')}
      const r=await m.page.$eval(`#${id} .hw-beat:last-child`,n=>{const b=n.getBoundingClientRect();return {l:b.left,r:b.right}});
      assert.ok(r.l>=0&&r.r<=390,`${id}: texto dentro de pantalla`);
    }
    assert.deepEqual(m.errors,[]);
    await m.ctx.close();
  });

  await ok('movimiento reducido · composición final quieta, con su llamada a la acción',async()=>{
    const r=await open({width:1280,height:800},{reduced:true,query:'?hero=liquido'});
    await ready(r.page);
    assert.equal(await r.page.locator('.hw-hero').count(),1);
    const d=await data(r.page,'liquido');
    assert.equal(d.progress,'1.000');assert.equal(d.poured,'1');
    assert.equal(await ctaVisible(r.page,'liquido'),true);
    await r.ctx.close();
  });
}finally{
  await browser.close();server.close();
}
console.log(`OK · ${pass} comprobaciones de Heroes WOW lote 5`);
