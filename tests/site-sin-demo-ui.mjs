/* M01 · la web publicada de un restaurante NO muestra datos de la demo LÚMINA en los campos que no ha rellenado
   (marca, dirección, horario, correo, lugares, citas), en ningún idioma. Hallado en Producción el 21/12/2026 con
   «Casa Prueba M01»: salían «LÚMINA», «19:30 — 00:30» y «hello@lumina.demo». Chrome, página real. Datos ficticios.
   node tests/site-sin-demo-ui.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const {server,url}=await startServer(0);let browser;
const R='11111111-2222-4333-8444-555555555555';
/* lo que la demo inventa: no puede aparecer en la web de otro restaurante */
const DEMO=[/LÚMINA/i,/lumina\.demo/i,/19:30/,/00:30/,/Alicante/i,/Santa Pola/i,/Muelle 08/i,/Educational prototype/i,/Class 0\d/i,
  /Productores locales|Local producers/i,/Cocina de fuego|Fire-led kitchen/i,/después del sol|after dark/i];
const leaks=text=>DEMO.filter(r=>r.test(text)).map(String);
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
try{
  browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
  const open=async snapshot=>{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/api/quotes',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,projectId:R,version:1,snapshot,media:{}})}));
    await page.route('**/api/restaurant-preview-config',r=>r.fulfill({status:500,body:'{}'}));
    await page.goto(`${url}/?restaurantSite=${R}`,{waitUntil:'load'});
    await page.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site');
    await page.waitForFunction(()=>window.RestaurantStudioConfig?.snapshot?.()?.brand?.name!==undefined,null,{timeout:20000});
    await page.waitForTimeout(1200);                                     /* deja que Class 06 aplique el idioma */
    return {page,errors,text:()=>page.evaluate(()=>document.body.innerText)};
  };

  await ok('local recién creado (solo nombre): ningún dato de la demo, en español ni en inglés',async()=>{
    const {page,errors,text}=await open(projectModel.normalize({config:{brand:{name:'Casa Ficticia'}}}));
    let t=await text();
    assert.match(t,/Casa Ficticia/);
    assert.deepEqual(leaks(t),[],'español');
    assert.equal(await page.title().then(s=>/LÚMINA/i.test(s)),false,'título');
    /* «Dirección», «Servicio», «Contacto» sin su dato no se muestran solos */
    for(const id of ['address-label','service-label','contact-label'])
      assert.equal(await page.locator('#'+id).innerText().catch(()=>''),'',id);
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));
    await page.waitForFunction(()=>document.documentElement.lang==='en');await page.waitForTimeout(400);
    t=await text();
    assert.deepEqual(leaks(t),[],'inglés');
    assert.deepEqual(errors,[]);
    await page.close();
  });

  await ok('lo que el restaurante sí escribió se muestra, con su rótulo',async()=>{
    const {page,text}=await open(projectModel.normalize({config:{brand:{name:'Casa Ficticia'},
      visit:{address:'Calle Ficticia 1',service:'13:00 — 16:00',contact:'hola@ejemplo.invalid'}}}));
    const t=await text();
    for(const s of ['Calle Ficticia 1','13:00 — 16:00','hola@ejemplo.invalid'])assert.ok(t.includes(s),s);
    assert.notEqual((await page.locator('#address-label').innerText()).trim(),'','rótulo de dirección visible');
    assert.deepEqual(leaks(t),[]);
    await page.close();
  });

  await ok('el HTML de partida (lo que leen buscadores y vistas previas de enlaces, sin JavaScript) no nombra la demo',async()=>{
    const html=await fetch(url+'/index.html').then(r=>r.text());
    const head=html.slice(0,html.indexOf('</head>'));
    assert.deepEqual(leaks(head),[],'cabecera');
    assert.match(head,/<title[^>]*>Restaurante<\/title>/);
  });

  console.log(`site-sin-demo-ui: OK · ${n}/3`);
}finally{await browser?.close();server.close();}
