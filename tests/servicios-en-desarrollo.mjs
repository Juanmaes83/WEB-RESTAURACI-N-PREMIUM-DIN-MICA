/* Servicios en desarrollo · fichas «En desarrollo» en el Studio real (23/12/2026, orden de Juan de las 10:46–10:53).
   Chromium a 390 y 1280 px, datos ficticios, sin red: fuera de localhost decide el servidor («servicios-status»),
   aquí se simula su respuesta. Comprueba: dormidas sin interruptor; con él, pestaña «Servicios» con 6 fichas
   (nombre, beneficio y en pequeño «En desarrollo · Contacta con nuestro equipo técnico»); nada se activa ni simula;
   el clic se cuenta una vez y sin datos; el contacto pide sesión y consentimiento.
     node tests/servicios-en-desarrollo.mjs · QA_DIR=<capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {startServer} from './static-server.mjs';
import {SERVICES,STATUS,CTA,validateInterest} from '../commerce/servicios-catalogo.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const NOW_WORDS=/\b(ya disponible|disponible ya|activa(do)? ya|próximamente|en \d+ (días|semanas|meses)|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|20\d\d|gratis|garantiza)/i;

await ok('catálogo: 6 servicios que aún no existen, cada uno con su ficha M, nombre y beneficio breve, sin fechas ni promesas',async()=>{
  assert.deepEqual(SERVICES.map(s=>s.id),['reserva-online','pedido-mesa','barra-cocina','whatsapp-instagram','video-platos','dominio-correo']);
  for(const s of SERVICES){
    assert.match(s.ficha,/^M\d\d$/);assert.ok(s.name.length<=40,s.name);assert.ok(s.benefit.length<=100,s.benefit);
    assert.doesNotMatch(s.name+' '+s.benefit,NOW_WORDS);assert.doesNotMatch(s.name+' '+s.benefit,/\d+ ?(€|%)/);
  }
  assert.equal(STATUS,'En desarrollo');assert.equal(CTA,'Contacta con nuestro equipo técnico');
});

await ok('validación: clic sin nada más; contacto con consentimiento true y nota ≤ 500; servicios fuera de la lista no',async()=>{
  assert.deepEqual(validateInterest({service:'video-platos',kind:'clic',note:'ignorada'}),{ok:true,value:{service:'video-platos',kind:'clic',note:null}});
  assert.deepEqual(validateInterest({service:'video-platos',kind:'contacto',consent:true,note:'  Para  Instagram '}).value,{service:'video-platos',kind:'contacto',note:'Para Instagram'});
  assert.deepEqual(validateInterest({service:'video-platos',kind:'contacto',consent:'true'}).errors,['consent']);
  assert.deepEqual(validateInterest({service:'video-platos',kind:'contacto',consent:true,note:'x'.repeat(501)}).errors,['note']);
  assert.deepEqual(validateInterest({service:'tpv',kind:'clic'}).errors,['service']);
  assert.deepEqual(validateInterest({service:'video-platos'}).errors,['kind']);
});

await ok('cableado: interruptor SERVICIOS_TEST nunca en Producción; el Studio pregunta antes de descargar nada; la nube solo presta la sesión',async()=>{
  const dem=await readFile(new URL('../server/service-demand.mjs',import.meta.url),'utf8');
  assert.match(dem,/env\('SERVICIOS_TEST'\)==='1'&&env\('VERCEL_ENV'\)!=='production'/);
  const http=await readFile(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(http,/action==='servicio-interes'\)\{\s*if\(!serviciosEnabled\(env\)\)return send\(res,\{status:404/);
  const guard=await readFile(new URL('../class4-runtime-guard.js',import.meta.url),'utf8');
  assert.match(guard,/action:'servicios-status'\}\)\}\);\s*const d=await r\.json\(\)\.catch\(\(\)=>\(\{\}\)\);\s*if\(!\(r\.ok&&d\.ok===true&&d\.enabled===true\)\)return;\s*\(await import\('\.\/studio-servicios\.mjs'\)\)\.mount\(\);/);
  const cloud=await readFile(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8');
  assert.doesNotMatch(cloud,/import\('\.\/studio-servicios\.mjs'\)/,'la nube no descarga las fichas');
  assert.match(cloud,/servicesSession\(\)\{ return draft && session\?\.user\?\.id && !publication && !site \? \{token, projectId: draft\.id\} : null; \}/);
});

const {server,url:local}=await startServer(0);
const url=local.replace(/\/\/(127\.0\.0\.1|localhost)/,'//ensayo.test');
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())})};

async function studio(viewport,{serverOn=true,status=200,session=false,calls=[]}={}){
  const ctx=await browser.newContext({viewport});
  await ctx.route('**/*',async r=>{
    const u=r.request().url();
    if(u.startsWith(url+'/api/quotes')&&r.request().method()==='POST'){
      const b=JSON.parse(r.request().postData()||'{}');calls.push({...b,auth:r.request().headers().authorization||null});
      if(b.action==='servicio-interes')return r.fulfill({status:201,contentType:'application/json',body:JSON.stringify({status:201,ok:true})});
      if(status!==200)return r.fulfill({status,contentType:'application/json',body:JSON.stringify({ok:false,reason:'compra no autorizada en producción'})});
      return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:b.action==='servicios-status'?serverOn:false})});
    }
    return u.startsWith(url)?r.continue():r.abort();
  });
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  if(session)await page.evaluate(()=>{window.RestaurantCloudPreview={...(window.RestaurantCloudPreview||{}),servicesSession:()=>({token:async()=>'token-ficticio',projectId:'11111111-2222-4333-8444-555555555555'})}});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="project"]',{timeout:20000});
  await page.waitForTimeout(1200);
  return {ctx,page,calls};
}

try{
  for(const [label,opts] of [['dormidas (sin SERVICIOS_TEST)',{serverOn:false}],['Producción (503)',{status:503}]]){
    await ok(`${label}: sin pestaña «Servicios», sin módulo descargado y sin contar nada`,async()=>{
      const {ctx,page,calls}=await studio({width:1280,height:800},opts);
      assert.ok(calls.some(c=>c.action==='servicios-status'));
      assert.equal(await page.locator('#studio .studio-nav [data-panel="services"]').count(),0);
      assert.equal(await page.locator('.fs-svc').count(),0);
      assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>/studio-servicios\.mjs|servicios-catalogo\.mjs/.test(e.name))),false);
      assert.equal(calls.filter(c=>c.action==='servicio-interes').length,0);
      await ctx.close();
    });
  }

  for(const [w,h] of [[390,844],[1280,800]]){
    await ok(`${w}px: pestaña «Servicios» con 6 fichas: nombre, beneficio y en pequeño «En desarrollo · Contacta…», sin desbordar`,async()=>{
      const {ctx,page}=await studio({width:w,height:h});
      const tab=page.locator('#studio .studio-nav [data-panel="services"]');
      await tab.scrollIntoViewIfNeeded();await tab.click();
      const panel=page.locator('#studio .studio-panel[data-panel="services"]');
      await panel.waitFor();assert.equal(await panel.isVisible(),true);
      assert.equal(await page.locator('#studio .studio-panel:not([hidden])').count(),1,'solo se ve este panel');
      const cards=panel.locator('.fs-svc');assert.equal(await cards.count(),6);
      for(const s of SERVICES){
        const c=panel.locator(`[data-service="${s.id}"]`);
        assert.equal(await c.getByRole('heading',{name:s.name}).count(),1);
        assert.equal((await c.locator('p').innerText()).trim(),s.benefit);
        assert.equal((await c.locator('.fs-svc__status').innerText()).trim().toLowerCase(),'en desarrollo');
        assert.equal(await c.getByRole('button',{name:`${CTA}: ${s.name}`}).count(),1);
        assert.equal(await c.locator('input,select,a,[role=switch]').count(),0,'la ficha no activa nada');
      }
      const m=await panel.evaluate(p=>{const g=p.querySelector('.fs-svc'),st=p.querySelector('.fs-svc__status'),b=p.querySelector('.fs-svc__cta'),h4=p.querySelector('.fs-svc h4');
        const cs=getComputedStyle(b);
        return {boxed:cs.borderTopStyle!=='none'&&parseFloat(cs.borderTopWidth)>0,over:p.scrollWidth>p.clientWidth+1,status:parseFloat(getComputedStyle(st).fontSize),title:parseFloat(getComputedStyle(h4).fontSize),
          btn:b.getBoundingClientRect().height,body:getComputedStyle(g).backgroundColor}});
      assert.equal(m.over,false,'no desborda');
      assert.ok(m.status<=10&&m.status<m.title/2,'«En desarrollo» en pequeño');
      assert.ok(m.btn>=44,'el botón se toca bien');
      assert.equal(m.boxed,false,'el contacto va en pequeño, como enlace, sin caja');
      assert.equal(m.body,'rgb(255, 253, 248)','fondo del Studio');
      if(out)await page.locator('#studio').screenshot({path:`${out}/servicios-${w}.png`});
      await ctx.close();
    });
  }

  await ok('sin sesión (Studio de demostración): el clic se cuenta una vez y sin datos; el diálogo pide entrar, no envía nada',async()=>{
    const {ctx,page,calls}=await studio({width:390,height:844});
    await page.locator('#studio .studio-nav [data-panel="services"]').click();
    const cta=page.getByRole('button',{name:`${CTA}: Vídeo de tus platos`});
    await cta.click();
    const d=page.locator('dialog.fs-svc-dialog[open]');await d.waitFor();
    assert.match(await d.innerText(),/Todavía no está disponible y no tiene fecha/);
    assert.match(await d.innerText(),/entra en el Studio con tu cuenta/);
    assert.equal(await d.locator('form,textarea,input').count(),0);
    if(out)await page.screenshot({path:`${out}/servicios-dialogo-sin-sesion-390.png`});
    await d.getByRole('button',{name:'Cerrar'}).click();await d.waitFor({state:'detached'});
    await cta.click();await page.locator('dialog.fs-svc-dialog[open]').waitFor();
    await page.waitForTimeout(300);
    const sent=calls.filter(c=>c.action==='servicio-interes');
    assert.deepEqual(sent.map(c=>[c.service,c.kind,c.auth,c.restaurantId,'note' in c,'consent' in c]),[['video-platos','clic',null,'00000000-0000-4000-8000-000000000000',false,false]]);
    await ctx.close();
  });

  await ok('con sesión: sin la casilla no se envía; con ella, un contacto con la sesión, la nota y el local; aviso honesto',async()=>{
    const {ctx,page,calls}=await studio({width:1280,height:800},{session:true});
    await page.locator('#studio .studio-nav [data-panel="services"]').click();
    await page.getByRole('button',{name:`${CTA}: Reservas desde tu web y Google`}).click();
    const d=page.locator('dialog.fs-svc-dialog[open]');await d.waitFor();
    await d.getByLabel('¿Qué te gustaría que hiciera? (opcional)').fill('Reservas para grupos de terraza');
    await d.getByRole('button',{name:'Enviar'}).click();
    await d.getByText('Marca la casilla para que podamos escribirte.').waitFor();
    assert.equal(calls.filter(c=>c.kind==='contacto').length,0,'sin consentimiento no sale nada');
    await d.getByLabel(/Acepto que el equipo técnico de Food Studio guarde este mensaje/).check();
    if(out)await page.screenshot({path:`${out}/servicios-dialogo-con-sesion-1280.png`});
    await d.getByRole('button',{name:'Enviar'}).click();
    await d.getByText('Recibido. El equipo técnico te escribirá sobre «Reservas desde tu web y Google». Aún no tiene fecha.').waitFor();
    const c=calls.filter(x=>x.kind==='contacto');
    assert.deepEqual(c.map(x=>[x.service,x.consent,x.note,x.auth,x.restaurantId]),[['reserva-online',true,'Reservas para grupos de terraza','Bearer token-ficticio','11111111-2222-4333-8444-555555555555']]);
    assert.equal(await d.locator('form').count(),0,'no se reenvía');
    await ctx.close();
  });

  await ok('sin errores de página en ningún recorrido',async()=>{assert.deepEqual(errors,[])});
}finally{await browser.close();server.close()}
console.log(`servicios-en-desarrollo: ${n}/${n}`);
