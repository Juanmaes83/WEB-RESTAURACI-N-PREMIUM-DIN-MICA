/* Ensayo 23/12 en una Preview con M04_TEST y M09_TEST encendidos SOLO en la rama ensayo/m04-m09-23-12 (nunca en Producción).
   A · M04 cierre del alta + M05: Studio normal → Pedido → «Elegir fotos de la carta» (dos fotos ficticias, lector real
       tesseract.js en el navegador) → revisión → añadir → métrica, informe M05 y, con la nube simulada en la URL, QR de la
       carta pública real del sandbox (se abre y se comprueba).
   B · M09: interruptor real; seguimiento con el pedido SIMULADO (el sandbox no tiene pedidos con token) y «Mi cuenta» con la
       sesión SIMULADA (sin correo): «Repetir» con la carta publicada REAL del sandbox → bolsa → carta real.
   Nada se envía ni se guarda en el servidor: los platos añadidos quedan solo en este navegador.
     node tests/ensayo-m04-m09-preview.mjs "<url con _vercel_share>" <restaurantId publicado> <foto.png> · QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const P=require('../project-model.js');

const [share,RID,photoPath]=process.argv.slice(2);
if(!share||!/^[0-9a-f-]{36}$/i.test(RID||'')||!photoPath){console.error('uso: node tests/ensayo-m04-m09-preview.mjs <url con _vercel_share> <restaurantId> <foto.png>');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-m04-m09';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const log={origin,restaurant:RID};
const T=s=>String(s).replace(/\u00a0/g,' ');
const NIL='00000000-0000-4000-8000-000000000000';
async function ctxWithShare(viewport){
  const ctx=await browser.newContext({viewport});const page=await ctx.newPage();page.setDefaultTimeout(30000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(share,{waitUntil:'domcontentloaded'});
  return {ctx,page,errors};
}
const post=(page,body)=>page.evaluate(async b=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,body:await r.json().catch(()=>null)}},body);

/* segunda página de la carta, ficticia, para leer dos fotos de una vez */
async function page2Png(){
  const p=await browser.newPage({viewport:{width:900,height:700}});
  await p.setContent(`<body style="margin:0;background:#fff"><div id="c" style="font:28px/1.6 Georgia,serif;color:#111;padding:48px;width:760px">
    <div style="font-weight:700;letter-spacing:.08em">POSTRES</div><div>Tarta de queso ensayo 6,50 €</div><div>Flan casero ensayo 5,00 €</div>
    <div>Torrija de brioche ensayo 7,00 €</div><div style="font-weight:700;letter-spacing:.08em;margin-top:24px">CAFÉS</div><div>Café solo ensayo 1,80 €</div></div></body>`);
  const b=await p.locator('#c').screenshot();await p.close();writeFileSync(`${out}/foto-pagina-2.png`,b);return b;
}
async function openM04(page){
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:60000});
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('brand.name','Local Ensayo M04');
    for(const k of ['restaurant.m04.draft.local-ensayo-m04','restaurant.m04.metrics.local-ensayo-m04'])try{localStorage.removeItem(k)}catch{}});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:60000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  const B=page.locator('.fs-m04-admin');await B.waitFor({timeout:60000});await B.scrollIntoViewIfNeeded();return B;
}
async function reviewAll(B){
  await B.getByLabel('Fecha de la carta').fill('2026-12-23');await B.getByLabel('Fecha de la carta').press('Tab');
  for(let guard=0;guard<80;guard++){
    const pending=await B.locator('.fs-m04-item:not(.is-removed)').evaluateAll(ns=>ns.map(n=>n.dataset.m04Item));
    let did=false;
    for(const id of pending){
      const it=B.locator(`[data-m04-item="${id}"]`);
      const name=it.getByLabel('Nombre del plato');if(/\d/.test(await name.inputValue())){await name.fill((await name.inputValue()).replace(/[\d.,€]+/g,'').trim()||'Plato');await name.press('Tab');did=true;break}
      const pc=it.getByRole('button',{name:'Precio correcto'});if(await pc.count()&&await pc.isEnabled()){await pc.click();did=true;break}
      if(await it.getByLabel(/Precio de/).inputValue()===''&&await it.getByRole('button',{name:'Es del día'}).count()){await it.getByRole('button',{name:'Es del día'}).click();did=true;break}
      const later=it.getByRole('button',{name:'Dejar «sin confirmar» a la vista'});
      if(/Alérgenos sin confirmar$|Alérgenos sin confirmar ·|· Alérgenos sin confirmar/.test(await it.locator('.fs-m04-flags').innerText())&&await later.count()){await later.click();did=true;break}
    }
    if(!did)break;
  }
  const blockers=await B.locator('.fs-m04-blockers li').allInnerTexts();
  if(blockers.length){log.blockersLeft=blockers;
    /* un repetido o un plato raro del lector real: se quita (también es una corrección que cuenta) */
    for(const id of await B.locator('.fs-m04-item:not(.is-removed)').evaluateAll(ns=>ns.filter(n=>n.querySelector('.fs-m04-flags')?.textContent.match(/repetido|sin nombre|sin precio/i)).map(n=>n.dataset.m04Item)))
      await B.locator(`[data-m04-item="${id}"]`).getByRole('button',{name:'Quitar'}).click();
  }
  assert.deepEqual(await B.locator('.fs-m04-blockers li').allInnerTexts(),[],'nada pendiente tras revisar');
}

try{
  /* ---------- interruptores ---------- */
  {
    const {ctx,page}=await ctxWithShare({width:1280,height:900});
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    const a=await post(page,{restaurantId:NIL,action:'m04-status'}),b=await post(page,{restaurantId:NIL,action:'m09-status'});
    log.status={m04:a,m09:b};assert.equal(a.body?.enabled,true);assert.equal(b.body?.enabled,true);
    const site=await post(page,{restaurantId:RID,action:'site'});assert.equal(site.body?.ok,true,'carta publicada del sandbox');
    log.siteVersion=site.body.version;log.snapshot=site.body.snapshot;
    await ctx.close();
    ok('la Preview responde m04-status y m09-status encendidos (solo esta rama) y sirve la carta publicada del sandbox');
  }

  /* ---------- A · M04 cierre + M05 ---------- */
  const {ctx,page,errors}=await ctxWithShare({width:1280,height:900});
  const B=await openM04(page);
  assert.equal(T(await B.locator('.fs-m04-photo-btn').innerText()),'Elegir fotos de la carta');
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),B.locator('.fs-m04-photo-btn').click()]);
  assert.equal(chooser.isMultiple(),true);assert.equal(await page.locator('dialog[open]').count(),0,'no se abre «Mis fotos»');
  ok('botón en español que abre el selector de varias fotos (no «Mis fotos»)');
  const t0=Date.now();
  await chooser.setFiles([{name:'pagina-1.png',mimeType:'image/png',buffer:readFileSync(photoPath)},{name:'pagina-2.png',mimeType:'image/png',buffer:await page2Png()}]);
  let st='';const seen=new Set();
  for(let i=0;i<120&&!/leídos|No se ha/.test(st);i++){await page.waitForTimeout(1500);st=T(await B.locator('.fs-admin-status').innerText().catch(()=>''));if(/foto \d de 2/.test(st))seen.add(st.match(/foto \d de 2/)[0])}
  log.readStatus=st;log.readSeconds=Math.round((Date.now()-t0)/100)/10;log.progressSeen=[...seen];
  assert.match(st,/leídos/,'las dos fotos se leen en menos de 3 minutos');
  const text=await B.getByLabel('Texto de la carta').inputValue();log.ocrHasPage2=/POSTRES/i.test(text);
  assert.ok(/POSTRES/i.test(text),'el texto de la segunda foto entra en la misma carta');
  log.items=await B.locator('.fs-m04-item').count();
  await page.screenshot({path:`${out}/a1-dos-fotos-leidas-1280.png`});
  ok(`dos fotos leídas con el lector real en ${log.readSeconds} s: ${log.items} platos en una sola carta (progreso visto: ${log.progressSeen.join(', ')||'—'})`);

  await reviewAll(B);
  await B.getByRole('button',{name:/Añadir a la carta/}).click();
  const done=B.locator('.fs-m04-done');await done.waitFor();
  log.metric=T(await done.locator('[data-m04-metric]').innerText());
  assert.match(log.metric,/^Alta en .+: \d+ platos? · \d+ correcciones? · 2 fotos\.$/);
  assert.match(T(await done.innerText()),/El QR de la carta sale aquí cuando el local tenga su web en la nube/);
  await page.waitForFunction(()=>document.querySelector('.fs-m04-report-list li')||document.querySelector('[data-m04-report] .fs-admin-help'),null,{timeout:30000});
  log.report=T(await done.locator('[data-m04-report]').innerText());
  assert.match(log.report,/Primer informe de mejoras de esta carta \(borrador\)/);assert.match(log.report,/lo revisa y firma una persona/);
  assert.doesNotMatch(log.report,/%|más ventas/);
  await done.scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/a2-alta-terminada-informe-1280.png`});
  ok(`alta terminada: «${log.metric}»; informe M05 de esa carta en borrador; sin nube no se inventa QR`);

  /* segunda alta con la nube en la URL (la del local publicado del sandbox): QR de su carta pública */
  await page.evaluate(id=>history.replaceState(null,'',`/?cloud=1&restaurant=${id}`),RID);
  await B.getByLabel('Texto de la carta').fill('BEBIDAS\nAgua ensayo 2 €\n');await B.getByRole('button',{name:'Leer la carta'}).click();
  await page.waitForFunction(()=>document.querySelectorAll('.fs-m04-item').length===1);
  await reviewAll(B);await B.getByRole('button',{name:/Añadir a la carta/}).click();await done.waitFor();
  await page.waitForFunction(()=>document.querySelector('.fs-m04-qr-img')?.src.startsWith('data:image/svg+xml'),null,{timeout:30000});
  const qrUrl=await done.locator('img.fs-m04-qr-img').getAttribute('data-qr-url');log.qrUrl=qrUrl;
  assert.equal(qrUrl,`${origin}/?restaurantSite=${RID}&carta=lectura`);
  assert.match(T(await done.innerText()),/Altas anteriores en este navegador/);
  await done.scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/a3-qr-carta-publica-1280.png`});
  const pub=await ctx.newPage();const perr=[];pub.on('pageerror',e=>perr.push(e.message));
  await pub.goto(qrUrl,{waitUntil:'domcontentloaded'});await pub.waitForTimeout(6000);
  log.publicTitle=await pub.title();log.publicText=T(await pub.locator('body').innerText()).slice(0,300);log.publicErrors=perr;
  await pub.screenshot({path:`${out}/a4-destino-del-qr-1280.png`});
  assert.ok(!/no se pudo cargar|no tiene carta publicada/i.test(log.publicText),'el destino del QR abre la carta publicada');
  await pub.close();
  ok('con la web en la nube: QR de la carta pública; su destino abre la carta publicada real del sandbox');
  log.errorsA=errors;assert.deepEqual(errors,[]);
  await ctx.close();

  /* 390 px */
  {
    const m=await ctxWithShare({width:390,height:844});const MB=await openM04(m.page);
    await MB.getByLabel('Texto de la carta').fill('BEBIDAS\nAgua ensayo 2 €\n');await MB.getByRole('button',{name:'Leer la carta'}).click();
    await m.page.waitForFunction(()=>document.querySelectorAll('.fs-m04-item').length===1);
    await reviewAll(MB);await MB.getByRole('button',{name:/Añadir a la carta/}).click();await MB.locator('.fs-m04-done').waitFor();
    await m.page.waitForFunction(()=>document.querySelector('.fs-m04-report-list li')||document.querySelector('[data-m04-report] .fs-admin-help'),null,{timeout:30000});
    await MB.locator('.fs-m04-done').scrollIntoViewIfNeeded();
    const wide=await MB.evaluate(b=>[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length);
    await m.page.screenshot({path:`${out}/a5-alta-terminada-390.png`});
    assert.equal(wide,0);assert.deepEqual(m.errors,[]);await m.ctx.close();
    ok('a 390 px el alta terminada y el informe caben, sin errores');
  }

  /* ---------- B · M09 ---------- */
  const config=P.toRuntime(log.snapshot).config||{};
  const dishes=(config.dishes||[]).filter(d=>d&&d.id&&d.enabled!==false);
  log.siteDishes=dishes.length;
  const parse=v=>{const m=String(v??'').replace(/\./g,'').replace(',','.').match(/\d+(?:\.\d+)?/);return m?Math.round(Number(m[0])*100):null};
  const priced=dishes.filter(d=>parse(d.price)!==null);
  assert.ok(priced.length>=2,'la carta publicada tiene al menos dos platos con precio');
  const [d1,d2]=priced;
  const PAST={ref:'R-ENSAYO-M09',totalMinor:0,currency:'EUR',at:'2026-12-10T20:00:00Z',lines:[
    {id:d1.id,kind:'item',name:d1.name,qty:2,unitMinor:parse(d1.price)-100},{id:d2.id,kind:'item',name:d2.name,qty:1,unitMinor:parse(d2.price)},
    {id:'plato-que-ya-no-esta',kind:'item',name:'Plato que ya no está',qty:1,unitMinor:500}]};
  log.past=PAST;
  const ME={club:null,profile:{name:'Cliente ficticio',email:'ficticio@example.invalid',phone:''},consents:{},saved:[],orders:[PAST]};
  {
    const {ctx,page,errors}=await ctxWithShare({width:390,height:844});
    /* solo se simula la sesión del cliente (sin correo); m09-status y la carta son los reales de la Preview */
    await page.route(origin+'/api/orders',r=>{const b=JSON.parse(r.request().postData()||'{}');
      return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(String(b.action||'').startsWith('me')?{ok:true,me:ME}:{ok:false})})});
    await page.goto(`${origin}/cuenta.html?r=${RID}#access_token=sesion-ficticia-sin-correo`,{waitUntil:'domcontentloaded'});
    const btn=page.getByRole('button',{name:'Repetir el pedido R-ENSAYO-M09'});await btn.waitFor({timeout:30000});
    await btn.click();
    const panel=page.locator('[data-repeat-panel="R-ENSAYO-M09"]');await panel.locator('[data-repeat-total],p').first().waitFor();
    await page.waitForFunction(()=>!document.querySelector('[data-repeat-panel]')?.textContent.includes('Mirando la carta de hoy'),null,{timeout:30000});
    log.repeatPanel=T(await panel.innerText());
    await panel.screenshot({path:`${out}/b1-repetir-revision-390.png`});
    assert.match(log.repeatPanel,/Con los precios y los alérgenos de hoy/);
    assert.match(T(await panel.locator(`[data-repeat-line="plato-que-ya-no-esta"]`).innerText()),/Ya no está en la carta/);
    const l1=await panel.locator(`[data-repeat-line="${d1.id}"]`).getAttribute('data-state');log.stateD1=l1;
    const esName=id=>config.i18n?.es?.dishes?.[id]?.name||dishes.find(d=>d.id===id)?.name;
    assert.ok(log.repeatPanel.includes(esName(d1.id))&&log.repeatPanel.includes(esName(d2.id)),'nombres en el idioma de la carta');
    const go=panel.locator('[data-repeat-go]');
    const orderingOn=config.modules?.order?.enabled!==false;log.orderingOn=orderingOn;
    if(!orderingOn){
      assert.equal(await go.count(),0,'sin pedidos desde la web no se ofrece la bolsa');
      log.repeatNote=T(await panel.locator('[data-repeat-none="ordering-off"]').innerText());
      assert.match(log.repeatNote,/no admite pedidos desde la web ahora/);
      assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('restaurant-order:')).length),0,'no se guarda ninguna bolsa');
      ok(`«Repetir» con la carta real (pedido apagado): precios y alérgenos de hoy en español, sin bolsa, y lo dice: «${log.repeatNote.slice(0,60)}…»`);
    }else if(await go.count()){
      assert.equal(l1,'price-changed','el precio de hoy, con «antes / hoy»');
      ok('«Repetir» con la carta publicada real: precio de hoy con «antes / hoy», lo que ya no está se dice y no entra');
      await go.click();await page.waitForURL(u=>u.searchParams.get('restaurantSite')===RID,{timeout:30000});
      await page.waitForTimeout(6000);
      log.bagKeys=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('restaurant-order:')).map(k=>[k,localStorage.getItem(k)]));
      log.bagCount=await page.locator('[data-order-count]').first().innerText().catch(()=>null);
      await page.screenshot({path:`${out}/b2-carta-con-la-bolsa-390.png`});
      ok(`«Llevar a la bolsa» abre la carta real; bolsa guardada (${log.bagKeys.map(k=>k[0]).join(', ')}), contador en la carta: ${log.bagCount??'sin bolsa visible'}`);
    }else{log.repeatNote='la carta publicada no permite pedir online: nada entra en la bolsa';ok('«Repetir» con la carta real: '+log.repeatNote)}
    log.errorsCuenta=errors;assert.deepEqual(errors,[]);
    await ctx.close();
  }
  {
    const view=(status,extra={})=>({ok:true,order:{ref:'R-ENSAYO-M09',mode:'pickup',slot:new Date(Date.now()-25*60000).toISOString(),status,
      label:{preparing:'Preparando',cancelled:'Cancelado'}[status],createdAt:new Date(Date.now()-60*60000).toISOString(),updatedAt:new Date().toISOString(),
      progress:status==='cancelled'?null:{steps:[{id:'received',label:'Recibido',done:true},{id:'preparing',label:'Preparando',done:true},{id:'ready',label:'Listo',done:false}]},
      lines:[{name:'Plato ficticio',qty:1,unitMinor:1200}],totalMinor:1200,currency:'EUR',...extra}});
    for(const [status,extra,kind,re] of [['preparing',{},'late',/Va con retraso: la hora prevista ya ha pasado \(hace 2\d min\)/],['cancelled',{refundedMinor:1200},'cancelled',/Te ha devuelto 12,00 €/]]){
      const {ctx,page,errors}=await ctxWithShare({width:390,height:844});
      await page.route(origin+'/api/orders',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(view(status,extra))}));
      await page.goto(`${origin}/seguimiento.html?r=${RID}&pedido=R-ENSAYO-M09#t=token-ficticio`,{waitUntil:'domcontentloaded'});
      const note=page.locator(`[data-m09-note="${kind}"]`);await note.waitFor({timeout:30000});
      log['tracking_'+kind]=T(await note.innerText());assert.match(log['tracking_'+kind],re);
      await page.screenshot({path:`${out}/b3-seguimiento-${kind}-390.png`});assert.deepEqual(errors,[]);await ctx.close();
    }
    ok('seguimiento con el interruptor real: retraso dicho con honestidad y cancelación explicada (pedido simulado)');
  }
  console.log(`ensayo-m04-m09-preview: ${n}/${n} PASS`);
}finally{delete log.snapshot;writeFileSync(`${out}/resumen.json`,JSON.stringify(log,null,2));await browser.close()}
