/* Heroes WOW · lote 6: Living Aquarium, Living Orchard y Secret Recipe Book con sus presets Milenario, Abuela y
   Grimorio (heroes-wow-lote6.html, heroes-wow-lote6.js).
     node tests/heroes-wow-lote6-e2e.mjs
   Mismo interruptor que el lote 1 (heroes-status; HEROES_WOW_TEST=1 y nunca en Producción).
   Chromium: dormido si /api/quotes no lo enciende (o falla); encendido pinta las dos escenas en cada etapa,
   avanza con el scroll real, cumple en móvil y con movimiento reducido, sin errores de consola.
   Capturas deterministas por progreso en tests/screenshots/heroes-wow-lote6/. /api/quotes simulado; datos ficticios. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {heroesEnabled} from '../server/commerce-http.mjs';

let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/heroes-wow-lote6';fs.mkdirSync(SHOTS,{recursive:true});
const PAGE='heroes-wow-lote6.html';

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
      const HW=window.HeroesWow;HW.register('acuario',()=>{throw new Error('pisada')});
      const probe=document.createElement('section');probe.dataset.hero='acuario';probe.innerHTML='<div class="hw-sticky"><canvas></canvas><div class="hw-beats"></div></div>';
      let threw=false;try{HW.mount(probe,{media:{acuario:{dish:''}},brand:'x',cta:[]})}catch{threw=true}
      return {kit:Object.keys(HW.kit).length,threw,unknown:HW.mount(document.createElement('section'),{})}});
    assert.ok(r.kit>=10);assert.equal(r.threw,false,'acuario sigue siendo la escena original');assert.equal(r.unknown,null);
  });

  await ok('Living Aquarium · mar vivo, pesca, brasa y plato servido con su origen',async()=>{
    await stages(page,0,'acuario',[0,.2,.38,.48,.66,.8,1],4);
    await paintAt(page,0,.1);let d=await data(page,'acuario');
    assert.equal(d.phase,'mar');assert.ok(Number(d.swimming)>=20,`banco de peces (${d.swimming})`);assert.equal(d.caught,'0');
    const sea=await canvasStats(page,'acuario');
    await paintAt(page,0,.45);d=await data(page,'acuario');assert.equal(d.phase,'pesca');assert.equal(d.caught,'0');
    await paintAt(page,0,.53);d=await data(page,'acuario');assert.equal(d.caught,'1','el pescado ya está fuera del agua');
    await paintAt(page,0,.7);d=await data(page,'acuario');assert.equal(d.phase,'brasa');assert.equal(d.served,'0');
    const grill=await canvasStats(page,'acuario');assert.notEqual(Math.round(grill.mean),Math.round(sea.mean),'de bajo el agua a la brasa cambia la escena');
    await paintAt(page,0,1);d=await data(page,'acuario');assert.equal(d.phase,'plato');assert.equal(d.served,'1');
    assert.equal(await ctaVisible(page,'acuario'),true);
    await paintAt(page,0,0);assert.equal(await ctaVisible(page,'acuario'),false);
  });

  await ok('Living Orchard · la huerta crece, madura, se cosecha y se sirve con su origen',async()=>{
    await stages(page,1,'huerta',[0,.2,.4,.6,.7,.85,1],4);
    await paintAt(page,1,0);let d=await data(page,'huerta');assert.equal(d.phase,'siembra');assert.equal(d.grown,'0.00');assert.equal(d.ripe,'0');
    await paintAt(page,1,.25);d=await data(page,'huerta');assert.equal(d.phase,'crece');assert.ok(Number(d.grown)>.3&&Number(d.grown)<1,`creciendo (${d.grown})`);
    await paintAt(page,1,.5);d=await data(page,'huerta');assert.ok(Number(d.ripe)>=20,`tomates maduros (${d.ripe})`);assert.equal(d.harvested,'0');
    await paintAt(page,1,.62);d=await data(page,'huerta');assert.equal(d.phase,'cosecha');assert.ok(Number(d.harvested)>0,`cosechando (${d.harvested})`);
    await paintAt(page,1,.75);d=await data(page,'huerta');assert.ok(Number(d.ripe)>=20);assert.equal(d.harvested,d.ripe,'todo lo maduro está en la caja');
    await paintAt(page,1,1);d=await data(page,'huerta');assert.equal(d.phase,'plato');assert.equal(d.served,'1');
    assert.equal(await ctaVisible(page,'huerta'),true);
  });

  await ok('Secret Recipe Book · tres pieles: recortables en capas, receta que se escribe, sello y plato firma',async()=>{
    const ids=['libro-milenario','libro-abuela','libro-grimorio'],looks=[];
    for(const [k,id] of ids.entries()){
      const i=2+k;
      await stages(page,i,id,[0,.2,.4,.55,.68,.82,1],4);
      await paintAt(page,i,0);let d=await data(page,id);
      assert.equal(d.preset,id.slice(6));assert.equal(d.lines,'0');assert.equal(d.layers,'0');assert.equal(d.revealed,'0');
      await paintAt(page,i,.3);d=await data(page,id);
      assert.ok(Number(d.lines)>=1&&Number(d.lines)<5,`${id}: la receta se está escribiendo (${d.lines})`);assert.ok(Number(d.layers)>=1,`${id}: capas entrando (${d.layers})`);
      await paintAt(page,i,.55);d=await data(page,id);assert.equal(d.lines,'5');assert.equal(d.layers,'3');assert.equal(d.sealed,'0');
      await paintAt(page,i,.72);d=await data(page,id);assert.equal(d.sealed,'1',`${id}: sellado`);assert.equal(d.revealed,'0');
      await paintAt(page,i,.5);looks.push((await canvasStats(page,id)).mean);
      await paintAt(page,i,1);d=await data(page,id);assert.equal(d.revealed,'1');
      assert.equal(await ctaVisible(page,id),true);
      assert.equal(await page.$$eval(`#${id} .hw-cta a`,a=>a.length),3,'carta, reserva y pedido');
    }
    assert.ok(Math.abs(looks[0]-looks[2])>8,`Milenario y Grimorio no se parecen (${looks.map(x=>x.toFixed(0))})`);
  });

  await ok('Secret Recipe Book · en móvil el sello y los recortables no tapan la receta ni se salen; la mesa llena la pantalla',async()=>{
    for(const vp of [{width:360,height:640},{width:430,height:932}]){
      await page.setViewportSize(vp);
      for(const [k,id] of ['libro-milenario','libro-abuela','libro-grimorio'].entries()){
        await paintAt(page,2+k,.72);const d=await data(page,id),b=d.boxes.split(' ').map(x=>x.split(',').map(Number));
        assert.equal(b.length,5,`${id}: receta, tres recortables y sello`);
        for(const [l,,r] of b)assert.ok(l>=0&&r<=vp.width,`${id} ${vp.width}: fuera de la pantalla (${l}–${r})`);
        for(const c of b.slice(1))assert.ok(c[1]>=b[0][3]-1,`${id} ${vp.width}: tapa la receta (${c} / ${b[0]})`);
        for(const c of b.slice(1,4))assert.ok(c[1]>=b[4][3]-6,`${id} ${vp.width}: el sello pisa un recortable (${c} / ${b[4]})`);
        const edge=await page.evaluate(id=>{const c=document.querySelector(`#${id} canvas`),x=c.getContext('2d'),m=(a,b,w,h)=>{const d=x.getImageData(a,b,w,h).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/4*3)};
          return m(c.width*.2|0,c.height*.01|0,c.width*.6|0,c.height*.04|0)},id);
        assert.ok(edge>12,`${id}: arriba se ve la mesa, no una banda negra (${edge.toFixed(0)})`);
      }
    }
    await page.setViewportSize({width:1440,height:900});
  });

  await ok('scroll real · el progreso sigue a la página y la sección queda fija',async()=>{
    await page.evaluate(()=>window.heroesWow.forEach(h=>h.release()));
    const top=await page.$eval('#huerta',n=>n.offsetTop),span=await page.$eval('#huerta',n=>n.offsetHeight-innerHeight);
    await page.evaluate(y=>scrollTo(0,y),top+span*.5);
    await page.waitForFunction(()=>Math.abs(Number(document.querySelector('#huerta').dataset.progress)-.5)<.05,null,{timeout:5000});
    const stickyTop=await page.$eval('#huerta .hw-sticky',n=>n.getBoundingClientRect().top);
    assert.ok(Math.abs(stickyTop)<2,'sticky en su sitio');
    const before=await page.$eval('#acuario',n=>n.dataset.progress);
    await page.evaluate(y=>scrollTo(0,y),top+span*.6);await page.waitForTimeout(250);
    assert.equal(await page.$eval('#acuario',n=>n.dataset.progress),before,'la escena de fuera de pantalla no se repinta');
  });

  await ok('sin errores de consola en escritorio',()=>{assert.deepEqual(errors,[])});
  await ctx.close();

  await ok('móvil · sin desbordes y textos dentro de pantalla',async()=>{
    const m=await open({width:390,height:844});
    await ready(m.page);
    assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const nav=await m.page.$eval('.hw-nav',n=>n.getBoundingClientRect().height);
    assert.ok(nav<60,`el menú de cinco escenas va en una fila (${nav.toFixed(0)} px)`);
    for(const [i,id] of [[0,'acuario'],[1,'huerta'],[2,'libro-milenario'],[3,'libro-abuela'],[4,'libro-grimorio']]){
      for(const p of [.45,1]){await paintAt(m.page,i,p);await shot(m.page,id,p,'movil-')}
      const r=await m.page.$eval(`#${id} .hw-beat:last-child`,n=>{const b=n.getBoundingClientRect();return {l:b.left,r:b.right}});
      assert.ok(r.l>=0&&r.r<=390,`${id}: texto dentro de pantalla`);
    }
    assert.deepEqual(m.errors,[]);
    await m.ctx.close();
  });

  await ok('movimiento reducido · composición final quieta, con su llamada a la acción',async()=>{
    const r=await open({width:1280,height:800},{reduced:true,query:'?hero=huerta'});
    await ready(r.page);
    assert.equal(await r.page.locator('.hw-hero').count(),1);
    const d=await data(r.page,'huerta');
    assert.equal(d.progress,'1.000');assert.equal(d.served,'1');
    assert.equal(await ctaVisible(r.page,'huerta'),true);
    await r.ctx.close();
    const b=await open({width:1280,height:800},{reduced:true,query:'?hero=libro'});
    await ready(b.page);
    assert.equal(await b.page.locator('.hw-hero').count(),3,'las tres pieles del libro');
    for(const id of ['libro-milenario','libro-abuela','libro-grimorio']){assert.equal((await data(b.page,id)).revealed,'1');assert.equal(await ctaVisible(b.page,id),true)}
    await b.ctx.close();
  });
}finally{
  await browser.close();server.close();
}
console.log(`OK · ${pass} comprobaciones de Heroes WOW lote 6`);
