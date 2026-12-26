/* M12 · «Probar respuestas» en el Studio, de punta a punta en Chromium.
     node tests/m12-respuestas-e2e.mjs
   El panel real (studio-respuestas.mjs) llama a /api/kitchen; la petición se atiende con el manejador REAL de
   server/commerce-http.mjs en Node, con sesión, dueño y carta publicada simulados (datos ficticios, sin red).
   Cubre: interruptor apagado → panel no montado (también en Producción); respuesta con fuente; derivación de
   alérgenos y quejas; dato ausente → derivar; móvil sin desbordes y sin errores de consola.
   Capturas en tests/screenshots/m12-respuestas/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {kitchen,setOwnerLookup,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';
import {R,OWNER,BASE,fakeRpc} from './support/m12-fixture.mjs';

let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/m12-respuestas';fs.mkdirSync(SHOTS,{recursive:true});

Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',COMMERCE_ALLOW_PRODUCTION:'0',PUBLIC_BASE_URL:BASE});
delete process.env.ATENCION_RESPUESTAS_TEST;
setOwnerLookup(async id=>id===R?{id,ownerId:OWNER}:null);
setUserResolver(async auth=>auth?{id:auth.replace(/^Bearer /,'')}:null);
setRpcFactory(()=>fakeRpc());
const calls=[];
/* /api/kitchen del navegador → manejador real en Node */
const realKitchen=async route=>{
  const r=route.request();
  const body=r.postData()||'';calls.push(JSON.parse(body||'{}'));
  const req=Readable.from([Buffer.from(body)]);
  Object.assign(req,{method:r.method(),headers:{authorization:r.headers().authorization}});
  let status=500,out='';
  const res={setHeader(){},set statusCode(v){status=v},get statusCode(){return status},end(d){out=d}};
  await kitchen(req,res);
  return route.fulfill({status,contentType:'application/json',body:out});
};

const {server,url}=await startServer(0);
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
async function open(viewport={width:1280,height:900},user=OWNER){
  const ctx=await browser.newContext({viewport});
  const page=await ctx.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('**/api/kitchen',realKitchen);
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  /* el mismo montaje que hace restaurant-cloud-preview.js en el panel del proyecto */
  const mount=()=>page.evaluate(async ([R,user])=>{
    const m=await import('/studio-respuestas.mjs');
    document.querySelector('dialog[data-m12]')?.remove();
    const panel=document.createElement('dialog');panel.dataset.m12='1';document.body.append(panel);
    panel.style.cssText='width:min(720px,92vw);max-height:90vh;overflow:auto;background:#fff;color:#111;padding:20px';
    const opts={projectId:R,token:async()=>user};
    await m.mount(panel,{projectId:'nope',token:opts.token});
    if(panel.children.length)throw Error('id inválido montado');
    await Promise.all([m.mount(panel,opts),m.mount(panel,opts)]);
    panel.showModal();
    return panel.querySelectorAll('[data-respuestas]').length;
  },[R,user]);
  return {ctx,page,errors,mount};
}
const askIn=async(page,q)=>{
  await page.fill('#rs-respuestas-q',q);
  await page.click('[data-respuestas-form] button[type=submit]');
  await page.locator('[data-respuestas-kind]').waitFor();
  return page.evaluate(()=>({kind:document.querySelector('[data-respuestas-kind]').dataset.respuestasKind,
    label:document.querySelector('[data-respuestas-kind]').textContent,
    text:document.querySelector('[data-respuestas-text]').textContent,
    sources:[...document.querySelectorAll('[data-respuestas-sources] li')].map(l=>l.textContent)}));
};

try{
  await ok('interruptor apagado → el panel no se monta (y no se pregunta nada)',async()=>{
    const {ctx,page,errors,mount}=await open();
    assert.equal(await mount(),0);
    assert.equal(await page.locator('[data-respuestas]').count(),0);
    assert.ok(calls.every(c=>c.action==='respuestas-status'));
    assert.deepEqual(errors,[]);
    await ctx.close();
  });
  await ok('en Producción, aunque la variable esté puesta → panel no montado',async()=>{
    Object.assign(process.env,{ATENCION_RESPUESTAS_TEST:'1',VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:R});
    const {ctx,mount}=await open();
    assert.equal(await mount(),0);
    await ctx.close();
    Object.assign(process.env,{VERCEL_ENV:'preview',COMMERCE_ALLOW_PRODUCTION:'0',COMMERCE_PRODUCTION_RESTAURANTS:''});
  });
  await ok('otra persona que no es el dueño → panel no montado',async()=>{
    const {ctx,mount}=await open(undefined,'otra-persona');
    assert.equal(await mount(),0);
    await ctx.close();
  });

  process.env.ATENCION_RESPUESTAS_TEST='1';
  const {ctx,page,errors,mount}=await open();
  await ok('encendido en Preview → un solo panel aunque se monte dos veces',async()=>{
    assert.equal(await mount(),1);
    assert.match(await page.locator('[data-respuestas] h4').textContent(),/Probar respuestas/);
    assert.match(await page.locator('[data-respuestas]').textContent(),/no hay ningún canal conectado/);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/01-panel.png`});
  });
  await ok('respuesta con fuente · horario y precio de un plato',async()=>{
    let a=await askIn(page,'¿A qué hora abrís el sábado?');
    assert.equal(a.kind,'answer');assert.match(a.label,/Respuesta con datos publicados/);
    assert.match(a.text,/sábado: 13:00–16:30 y 20:00–00:30/);
    assert.deepEqual(a.sources,['Carta publicada (versión 3) · horario de «MAREA Puerto»']);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/02-horario.png`});
    a=await askIn(page,'¿Cuánto cuesta el arroz a banda?');
    assert.equal(a.kind,'answer');assert.match(a.text,/18 €/);assert.deepEqual(a.sources,['Carta publicada (versión 3) · «Arroz a banda»']);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/03-precio.png`});
  });
  await ok('alérgenos → se deriva, citando la ficha publicada',async()=>{
    const a=await askIn(page,'¿La tarta de queso lleva gluten?');
    assert.equal(a.kind,'derive');assert.match(a.label,/Se deriva a una persona · Alérgenos/);
    assert.match(a.text,/declara: Lácteos y Gluten/);assert.match(a.text,/confírmalo con el personal/);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/04-alergenos.png`});
  });
  await ok('queja → se deriva, sin fuente ni respuesta automática',async()=>{
    const a=await askIn(page,'Quiero poner una queja, el arroz llegó frío');
    assert.equal(a.kind,'derive');assert.match(a.label,/Queja/);assert.deepEqual(a.sources,[]);
    assert.match(await page.locator('[data-respuestas-result]').textContent(),/Fuente: ninguna/);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/05-queja.png`});
  });
  await ok('dato ausente → se deriva sin inventar',async()=>{
    const a=await askIn(page,'¿Tenéis parking?');
    assert.equal(a.kind,'derive');assert.match(a.label,/Dato no publicado/);assert.match(a.text,/No tengo ese dato publicado/);
    await page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/06-ausente.png`});
  });
  await ok('los ejemplos preguntan con un clic; pregunta vacía no llama al servidor',async()=>{
    await page.getByRole('button',{name:'¿Tenéis terraza?'}).click();
    await page.waitForFunction(()=>/Terraza sobre el muelle/.test(document.querySelector('[data-respuestas-text]')?.textContent||''));
    const before=calls.length;
    await page.fill('#rs-respuestas-q','   ');
    await page.click('[data-respuestas-form] button[type=submit]');
    await page.getByText('Escribe una pregunta.').waitFor();
    assert.equal(calls.length,before);
    assert.equal(await page.getAttribute('#rs-respuestas-q','maxlength'),'300');
  });
  await ok('el texto del servidor se pinta como texto (sin HTML)',async()=>{
    await askIn(page,'<img src=x onerror=alert(1)> ¿abrís?');
    assert.equal(await page.locator('[data-respuestas-result] img').count(),0);
    assert.deepEqual(errors,[]);
  });
  await ctx.close();

  await ok('móvil 390 px · sin desbordes y sin errores',async()=>{
    const m=await open({width:390,height:844});
    assert.equal(await m.mount(),1);
    await askIn(m.page,'¿La tarta de queso lleva gluten?');
    const over=await m.page.evaluate(()=>{const s=document.querySelector('[data-respuestas]');return s.scrollWidth-s.clientWidth});
    assert.ok(over<=1,'desborde horizontal '+over);
    await m.page.locator('[data-respuestas]').screenshot({path:`${SHOTS}/07-movil.png`});
    assert.deepEqual(m.errors,[]);
    await m.ctx.close();
  });
  console.log(`PASS ${pass}/${pass} M12 «Probar respuestas» (e2e)`);
}finally{await browser.close();server.close()}
