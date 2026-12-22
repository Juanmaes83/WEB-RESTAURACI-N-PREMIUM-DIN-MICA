import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'qa-paper';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
const site='00000000-0000-4000-8000-000000000057';
try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},recordVideo:{dir:out,size:{width:390,height:844}}});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.print=()=>window.printReady=true});
  await p.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  await p.goto(url+'/?carta=lectura');
  const menu=p.locator('#reading-menu');
  await menu.waitFor();
  /* Interruptor apagado por defecto: sin revisión de cocina del servidor, ni filtro, ni QR, ni A4. */
  await p.waitForTimeout(300);
  assert.equal(await menu.locator('.paper-tools').count(),0);
  const snapshot=await p.evaluate(()=>RestaurantProjectModel.normalize({config:RestaurantDefaults}));
  const dishes=snapshot.menu.dishes, id=dishes[0].id;
  dishes[0].name='Arroz de verduras y setas de temporada con caldo de la huerta, hierbas aromáticas y aceite de oliva virgen extra';
  // La vista española utiliza las traducciones del proyecto si existen.
  const translations=snapshot.extensions?.i18n?.es?.dishes;
  if(translations?.[id])translations[id].name=dishes[0].name;
  dishes[0].price='18 €';
  let withKitchen=false;
  await p.route('**/api/quotes',async r=>{
    const req=r.request().postDataJSON();
    if(req.action!=='site'||req.restaurantId!==site)return r.fulfill({status:404,json:{}});
    return r.fulfill({json:{ok:true,projectId:site,version:2,snapshot,media:{},
      ...(withKitchen?{kitchen:[{id,date:'2026-12-17T12:00:00Z',contains:['Leche'],traces:['Soja'],diets:[]}]}:{})}});
  });
  const base=url+'/?restaurantSite='+site+'&carta=lectura';
  /* Como en Producción: el servidor publica la carta sin `kitchen` y la hoja de papel no aparece. */
  await p.goto(base);
  await menu.locator('summary').first().getByText(/Arroz de verduras/).waitFor();
  await p.waitForTimeout(300);
  assert.equal(await menu.locator('.paper-tools').count(),0);
  assert.equal(await menu.getByRole('button',{name:'QR e impresión'}).count(),0);
  withKitchen=true;
  await p.goto(base+'&utm_source=prueba');
  const first=menu.locator('summary').first();

  await first.getByText(/Arroz de verduras/).waitFor();
  const button=n=>menu.getByRole('button',{name:n,exact:true});
  await button('QR e impresión').click();
  const panel=menu.locator('.paper-tools');
  await panel.locator('img').waitFor();
  assert.equal(await panel.locator('a').getAttribute('href'),base);
  await panel.getByLabel('Destino del QR').selectOption(id);
  await panel.locator('img').waitFor();
  const link=await panel.locator('a').getAttribute('href');
  assert.equal(link,base+'&plato='+encodeURIComponent(id));
  await writeFile(out+'/links.txt',base+'\n'+link+'\n');
  await panel.screenshot({path:out+'/08-qr.png'});
  const print=async(name,file)=>{
    await button(name).click();
    await p.waitForFunction(()=>window.printReady);
    await p.pdf({path:out+'/'+file+'.pdf',format:'A4',preferCSSPageSize:true,printBackground:true});
    await p.evaluate(()=>{window.printReady=false;window.dispatchEvent(new Event('afterprint'))});
  };
  await print('QR de mesa','08-mesa');
  await print('Carta A4','09-carta');
  dishes[0].price='23 €';
  await p.goto(link);
  await menu.locator('details[open] summary').getByText(/23,00/).waitFor();
  await p.evaluate(async()=>{
    const k=await import('/kitchen-review.mjs'),c=window.RestaurantStudioConfig,d=c.get('dishes')[0];
    const record=k.review(d,{owner:'PRIVADO-QA',approved:true,contains:['Mostaza'],traces:[]});
    sessionStorage.setItem(JSON.stringify(['kitchen11',new URLSearchParams(location.search).get('restaurantSite'),c.get('brand.name'),d.id]),JSON.stringify(record));
    document.dispatchEvent(new CustomEvent('restaurant:config-applied'));
  });
  await menu.getByText(/Revisión de cocina/).first().waitFor();
  assert.equal(await menu.getByText('Contiene · Mostaza',{exact:true}).count(),0);
  const filter=panel.locator('select').first();
  for(const key of ['Leche','Soja']){
    await filter.selectOption(key);
    assert.equal(await menu.locator('summary:visible').count(),1);
  }
  await menu.screenshot({path:out+'/12-filtro.png'});
  await button('QR e impresión').click();
  await print('Alérgenos A4','12-hoja');
  const paper=await p.locator('#menu-paper').textContent();
  assert.match(paper,/Contiene · Leche/);
  assert.match(paper,/Posibles trazas · Soja/);
  assert.match(paper,/Pendiente de revisión/);
  assert.doesNotMatch(paper,/PRIVADO-QA/);
  await p.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('dishes',c.get('dishes').map((d,i)=>i?d:{...d,ingredients:'Cambio de receta'}))});
  await menu.getByText(/0 coincidencias/).waitFor();
  dishes.shift();
  await p.goto(link);
  await menu.getByText(/plato ya no está disponible/).waitFor();
  assert.ok(await menu.locator('summary').count()>0);
  assert.deepEqual(errors,[]);
  await p.close();await ctx.close();
  await p.video().saveAs(out+'/08-12.webm');
  console.log('PASS QR estable, precio, retirada, A4, revisión, trazas, cambio de receta');
}finally{await browser.close();server.close()}
