import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'qa-paper';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},recordVideo:{dir:out,size:{width:390,height:844}}});
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(e.message));
  // Mismo nombre, código de plato y receta en dos locales. Solo el primero tiene revisión.
  await page.route(url+'/**',route=>{
    if(!route.request().isNavigationRequest())return route.continue();
    return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
      <script src="/class32-order-model.js"></script><body style="background:#354638">
      <script>
      const dish={id:'sopa',name:'Sopa de temporada',price:'12 €',ingredients:'Verduras y leche'};
      const cfg={'brand.name':'Bistró de prueba','dishes':[dish],'modules.order':{enabled:true}};
      window.RestaurantStudioConfig={get:k=>cfg[k]};
      window.RestaurantKitchenPaper=true; /* interruptor del ensayo de cocina encendido */
      window.RestaurantProgressiveRuntime={loadOrder:async()=>{}};
      window.RestaurantOrder={dishes:()=>[dish],batch:()=>({soldOut:false})};
      </script><script src="/restaurant-reading.js"></script></body></html>`});
  });
  const a='00000000-0000-4000-8000-000000000057',b='00000000-0000-4000-8000-000000000058';
  const open=async site=>{
    await page.goto(url+'/?carta=lectura&restaurant='+site);
    await page.locator('#reading-menu[open]').waitFor();
  };
  await open(a);
  await page.evaluate(async id=>{
    const {review}=await import('/kitchen-review.mjs');
    const d=RestaurantStudioConfig.get('dishes')[0];
    sessionStorage.setItem(JSON.stringify(['kitchen11',id,'Bistró de prueba',d.id]),
      JSON.stringify(review(d,{approved:true,owner:'INTERNO',contains:['Leche'],traces:['Soja']})));
  },a);
  for(const [site,width,count] of [[a,320,1],[a,390,1],[b,390,0],[a,1280,1]]){
    await page.setViewportSize({width,height:844});
    await open(site);
    const menu=page.locator('#reading-menu'),field=menu.locator('.paper-tools select').first();
    if(width===320)await menu.getByRole('button',{name:'Letra grande'}).click();
    for(const filter of ['Frutos de cáscara','Leche','Soja']){
      await field.selectOption(filter);
      assert.equal(await menu.locator('summary:visible').count(),filter==='Frutos de cáscara'?0:count);
      const status=menu.locator('.paper-tools [role=status]');
      assert.ok((await status.innerText()).includes('Contiene o puede contener · '+filter));
      assert.ok(await status.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      assert.ok(await menu.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    }
    await menu.screenshot({path:out+'/12-'+site.slice(-2)+'-'+width+'.png'});
  }
  await page.evaluate(()=>{
    const key=Object.keys(sessionStorage).find(k=>k.includes('kitchen11'));
    const record=JSON.parse(sessionStorage.getItem(key));
    sessionStorage.setItem(key,JSON.stringify({...record,traces:'Soja'}));
  });
  await open(a);
  await page.locator('.paper-tools select').first().selectOption('Leche');
  assert.equal(await page.locator('summary:visible').count(),0);
  assert.match(await page.locator('.paper-tools [role=status]').innerText(),/1 pendiente/);
  assert.deepEqual(errors,[]);
  await page.close();await ctx.close();
  await page.video().saveAs(out+'/12-aislamiento.webm');
  console.log('PASS 2 locales, 3 anchos, presencia, trazas y registro dañado');
}finally{await browser.close();server.close()}
