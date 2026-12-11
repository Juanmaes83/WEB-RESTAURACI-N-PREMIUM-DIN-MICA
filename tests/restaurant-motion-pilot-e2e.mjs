import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const {server,url} = await startServer(0);
let browser;

try {
  browser = await chromium.launch();
  const context = await browser.newContext({viewport:{width:1512,height:960}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(String(error)));
  await page.goto(new URL('/labs/restaurant-motion-pilot/index.html',url).href,{waitUntil:'domcontentloaded'});

  const frame = page.frameLocator('#pilot-frame-size iframe');
  async function ready(brand, mode, width, count){
    await page.waitForFunction(name=>document.getElementById('pilot-status').textContent.startsWith(name + ' · '), brand);
    await frame.locator('html').waitFor();
    await frame.locator('html').evaluate(async (html,{mode,width,count})=>{
      const w=html.ownerDocument.defaultView;
      const limit=w.performance.now()+12000;
      do {
        if(w.innerWidth===width&&html.dataset.previewPersistence==='readonly'
          &&html.dataset.orbitalMotion===mode
          &&html.querySelectorAll('#orbit-stage .orbit-dish').length===count
          &&(mode!=='depth-carousel'||html.dataset.depthCarousel==='ready'
          &&html.querySelectorAll('.dc-plate').length===count))return;
        await new Promise(resolve=>w.requestAnimationFrame(resolve));
      } while(w.performance.now()<limit);
      throw new Error('Restaurant preview did not reach the requested scene');
    }, {mode,width,count});
    assert.equal(await frame.locator('html').getAttribute('data-preview-state'),'parent');
  }

  await ready('LÚMINA','depth-carousel',1440,6);
  assert.match(await frame.locator('.dc-plate img').first().getAttribute('src'),/depth-carousel\/dish-01-food/);
  assert.ok(await frame.locator('.dc-decor-front .dc-decor-item').count()>0);
  await page.getByLabel('Dispositivo').selectOption('mobile');
  await ready('LÚMINA','depth-carousel',390,6);
  assert.equal(await frame.locator('html').evaluate(html=>html.scrollWidth),390);

  await page.getByRole('button',{name:'MAREA',exact:true}).click();
  await ready('MAREA','depth-carousel',390,3);
  assert.equal(await frame.locator('.dc-word').first().textContent(),'COSTA');
  assert.match(await frame.locator('.dc-plate img').first().getAttribute('src'),/restaurant-motion-pilot\/media\/dish-01\.webp/);
  await frame.locator('.dc-plate img').first().evaluate(async img=>{
    await img.decode();
    if(!img.naturalWidth)throw new Error('MAREA asset is missing');
  });
  assert.equal(await frame.locator('.dc-decor-front .dc-decor-item').count(),0);
  await frame.locator('#next-dish').click();
  await frame.locator('#dish-counter').filter({hasText:/02\s*\/\s*03/}).waitFor();
  await frame.locator('#explore-dish').click();
  await frame.locator('#dish-detail.is-open').waitFor();
  assert.match(await frame.locator('#detail-title').textContent(),/arroz seco de sepia/i);
  await frame.locator('#detail-close').click();
  await frame.locator('#dish-detail.is-open').waitFor({state:'hidden'});

  await page.getByRole('button',{name:'A · Órbita'}).click();
  await ready('MAREA','elegant',390,3);
  assert.equal(await frame.locator('.dc-scene').isVisible(),false);
  await page.getByRole('button',{name:'LÚMINA',exact:true}).click();
  await ready('LÚMINA','elegant',390,6);
  assert.deepEqual(errors,[]);
  console.log('RESTAURANT_MOTION_PILOT_PASS');
} finally {
  if(browser)await browser.close();
  server.close();
}

