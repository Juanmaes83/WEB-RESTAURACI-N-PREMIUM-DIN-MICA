import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url} = await startServer(0);
const browser = await chromium.launch();
try {
  for (const mode of ['table','invitation','experience','restaurant'])
  for (const [width,height] of [[1440,850],[390,844],[320,568],[768,1024]]) {
    const mobile = width < 500;
    const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,
      reducedMotion:width===320?'reduce':'no-preference'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(mode==='table'?url:url+'/?reserva='+mode);
    const button = page.locator('.table-invitation');
    await button.waitFor({timeout:10000});
    const box = await button.boundingBox();
    const header = await page.locator('.topbar').boundingBox();
    const headline = await page.locator('.hero-copy').boundingBox();
    assert.ok(box.y >= header.y+header.height && box.x >= 0 && box.x+box.width<=width, JSON.stringify({box,header}));
    assert.ok(box.y+box.height <= headline.y || box.x >= headline.x+headline.width, JSON.stringify({box,headline}));
    await button.focus();
    await page.keyboard.press('Enter');
    await page.locator('#reserve-dialog[open]').waitFor({timeout:3000});
    if (width===320) assert.equal(await page.locator('.tt-flight').count(),0);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement.matches('.table-invitation'),null,{timeout:3000});
    await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.reservations.enabled',true));
    await page.waitForFunction(()=>window.RestaurantReservations?.state().mounted);
    if (mobile) await button.tap();
    else await button.click();
    await page.locator('#reservations .rv-ptable').first().waitFor({timeout:5000});
    await page.locator('.tt-flight').waitFor({state:'detached',timeout:3000});
    await page.locator('.rv-close').click();
    assert.ok(await button.evaluate(el=>el===document.activeElement));
    const finale = page.locator('.tt-finale');
    await finale.scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.tt-finale .tt-'+mode).count(),1);
    const finalRect = await finale.boundingBox();
    assert.ok(finalRect.x>=0 && finalRect.x+finalRect.width<=width);
    assert.ok(await page.locator('#visit').evaluate(el=>getComputedStyle(el).backgroundImage.includes('gradient')));
    if (mobile) await finale.tap();
    else await finale.click();
    await page.locator('#reservations .rv-ptable').first().waitFor({timeout:5000});
    await page.waitForFunction(()=>document.activeElement.closest('#reservations') !== null,null,{timeout:3000});
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement.matches('.tt-finale'),null,{timeout:3000});
    await page.evaluate(()=>window.RestaurantStudioConfig.set('brand.name','Otro local'));
    await button.waitFor({state:'detached',timeout:5000});
    assert.deepEqual(errors,[]);
    await finale.waitFor({state:'detached',timeout:3000});
    console.log('OK',mode,width);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
