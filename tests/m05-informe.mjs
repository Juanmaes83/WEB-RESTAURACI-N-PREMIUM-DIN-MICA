/* M05 · Revisión humana del informe de 3 mejoras (audit-review.js) y su uso en visita.html.
     node tests/m05-informe.mjs
   1 · reglas: borrador sin firma no se imprime; firma con nombre; sin cifras; cambio quita la firma;
       respuesta del local solo tras firmar; registro sin datos de clientes.
   2 · Chromium (escritorio y móvil): revisar, firmar, imprimir una página A4 con el nombre del local,
       guardar la respuesta y descargar el registro. Datos ficticios; /api/quotes simulado. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const require=createRequire(import.meta.url);
const V=require('../audit-review.js');
const A=require('../menu-audit.js');
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};

const config={brand:{name:'Casa Ensayo'},
  visit:{service:'13:00 — 16:00',address:'Calle Falsa 1',contact:'600 000 000'},
  dishes:[
    {id:'a',name:'Arroz',price:'',short:'Arroz meloso',image:'a.webp',allergens:''},
    {id:'b',name:'Croquetas',price:'9',short:'',image:'',allergens:''},
    {id:'c',name:'Flan',price:'5',short:'Casero',image:'',allergens:'Huevo, leche'}
  ]};
const report=A.audit(config);
const T0=new Date('2026-12-22T10:00:00Z');

await ok('reglas · el borrador no se imprime ni admite respuesta hasta firmarlo',()=>{
  const s=V.start(report);
  assert.equal(s.items.length,3);assert.equal(V.signed(s),false);assert.equal(V.printable(s),null);
  assert.equal(V.respond(s,'activar').ok,false);
});
await ok('reglas · firmar exige nombre; firmado se imprime con el nombre del local y la fecha',()=>{
  const s=V.start(report);
  assert.deepEqual(V.sign(s,' ',T0).problems,['Pon el nombre de quien revisa.']);
  const r=V.sign(s,'Juan',T0);assert.equal(r.ok,true);
  const p=V.printable(r.state);
  assert.equal(p.title,'Tres cosas de la carta de Casa Ensayo que podemos mejorar');
  assert.equal(p.date,'2026-12-22');assert.equal(p.reviewer,'Juan');assert.equal(p.items.length,3);
});
await ok('reglas · sin cifras inventadas, sin textos vacíos y al menos una mejora',()=>{
  let s=V.start(report);
  for(const bad of ['Venderás un 20 % más','Pedirán el doble','3 veces más reservas','5x más']){
    const e=V.edit(s,0,{benefit:bad});assert.equal(V.sign(e,'Juan').ok,false,bad);
  }
  assert.equal(V.sign(V.edit(s,1,{action:'  '}),'Juan').ok,false);
  for(let i=0;i<3;i++)s=V.edit(s,i,{keep:false});
  assert.deepEqual(V.sign(s,'Juan').problems,['Elige al menos una mejora.']);
  /* una mejora quitada no se revisa ni se imprime */
  const one=V.sign(V.edit(V.edit(V.start(report),0,{keep:false,benefit:'20 %'}),1,{keep:false}),'Juan',T0);
  assert.equal(one.ok,true);assert.equal(V.printable(one.state).items.length,1);
  assert.equal(V.printable(one.state).title,'Una cosa de la carta de Casa Ensayo que podemos mejorar');
});
await ok('reglas · cualquier cambio después de firmar quita la firma',()=>{
  const s=V.sign(V.start(report),'Juan',T0).state;
  const e=V.edit(s,0,{action:'Otra frase'});
  assert.equal(V.signed(e),false);assert.equal(V.printable(e),null);
});
await ok('reglas · respuesta del local con fecha; respuestas fuera de lista rechazadas; registro sin clientes',()=>{
  const s=V.sign(V.start(report),'Juan',T0).state;
  assert.equal(V.respond(s,'comprar').ok,false);
  const r=V.respond(s,'hablar','Martes por la tarde',T0);
  assert.equal(r.ok,true);assert.equal(r.state.response.label,'Hablamos 15 minutos otro día');
  const rec=V.record(r.state,'id-1');
  assert.deepEqual(Object.keys(rec).sort(),['improvements','kind','reviewedAt','reviewer','response','restaurant','restaurantId','version'].sort());
  assert.equal(rec.improvements.length,3);assert.equal(rec.response.note,'Martes por la tarde');
});

const ID='25800000-0000-4000-8000-0000000000aa';
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  for(const [label,opts] of [['escritorio',{viewport:{width:1280,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const ctx=await browser.newContext({...opts,acceptDownloads:true});const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{window.__prints=0;window.print=()=>{window.__prints++}});
    /* la hoja está dormida salvo que el servidor la encienda (VISITA_TEST): aquí, encendida */
    await page.route('**/api/quotes',route=>route.fulfill({status:200,contentType:'application/json',
      body:JSON.parse(route.request().postData()||'{}').action==='visita-status'?'{"status":200,"ok":true,"enabled":true,"prices":{"carta":29,"pedidos":49,"sala":79}}'
        :JSON.stringify({ok:true,projectId:ID,version:1,snapshot:config,media:{}})}));
    await page.goto(`${BASE}/visita.html?restaurantSite=${ID}`,{waitUntil:'load'});
    await page.waitForFunction(()=>document.documentElement.dataset.visit==='loaded',null,{timeout:15000});

    await ok(`página ${label} · imprimir y responder bloqueados hasta revisar`,async()=>{
      assert.equal(await page.isDisabled('#print'),true);assert.equal(await page.isDisabled('#save-answer'),true);
      assert.equal(await page.locator('[data-review-keep]').count(),3);
    });
    await page.click('#sign');
    await ok(`página ${label} · sin nombre no se firma`,async()=>{
      assert.match(await page.textContent('#review-status'),/nombre de quien revisa/);assert.equal(await page.isDisabled('#print'),true);
    });
    await page.fill('[data-review-benefit="0"]','Venderás un 30 % más');
    await page.fill('#reviewer','Revisora Ficticia');await page.click('#sign');
    await ok(`página ${label} · con cifras no se firma`,async()=>{
      assert.match(await page.textContent('#review-status'),/sin cifras inventadas/);assert.equal(await page.isDisabled('#print'),true);
    });
    await page.fill('[data-review-benefit="0"]','El cliente decide sin preguntar en sala.');
    await page.uncheck('[data-review-keep="2"]');
    await page.click('#sign');
    await ok(`página ${label} · firmado: se puede imprimir`,async()=>{
      assert.match(await page.textContent('#review-status'),/Revisado por Revisora Ficticia/);assert.equal(await page.isDisabled('#print'),false);
    });
    await page.fill('[data-review-action="1"]','Escribir una línea por plato con el ingrediente principal.');
    await ok(`página ${label} · un cambio después de firmar quita la firma`,async()=>{
      assert.equal(await page.isDisabled('#print'),true);assert.match(await page.textContent('#review-status'),/falta volver a revisar/);
    });
    await page.click('#sign');await page.click('#print');
    await page.emulateMedia({media:'print'});
    await ok(`página ${label} · informe de una página: nombre del local, 2 mejoras, firma y nada más`,async()=>{
      assert.equal(await page.evaluate(()=>window.__prints),1);
      const v=await page.evaluate(()=>({main:getComputedStyle(document.querySelector('main')).display,
        report:getComputedStyle(document.getElementById('print-report')).display,text:document.getElementById('print-report').innerText,
        items:document.querySelectorAll('#print-report li').length}));
      assert.equal(v.main,'none');assert.equal(v.report,'block');assert.equal(v.items,2);
      assert.match(v.text,/Dos cosas de la carta de Casa Ensayo/);assert.match(v.text,/Revisado por Revisora Ficticia/);
      assert.match(v.text,/Escribir una línea por plato con el ingrediente principal/);
      assert.doesNotMatch(v.text,/PRECIO|€/);
      const pdf=await page.pdf({format:'A4'});
      const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
      assert.equal(pages,1,`páginas: ${pages}`);
    });
    await page.emulateMedia({media:'screen'});
    await page.selectOption('#answer','pensarlo');await page.fill('#answer-note','Vuelve a llamar en enero');
    await page.click('#save-answer');
    await ok(`página ${label} · respuesta del local guardada y registro descargable`,async()=>{
      assert.match(await page.textContent('#answer-status'),/Lo piensa/);
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('fs-visita-registro')));
      assert.equal(saved.at(-1).response.answer,'pensarlo');assert.equal(saved.at(-1).restaurantId,ID);
      assert.equal(saved.at(-1).improvements.length,2);
      const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);
      assert.match(dl.suggestedFilename(),/^visita-Casa-Ensayo-\d{4}-\d{2}-\d{2}\.json$/);
      assert.deepEqual(errors,[]);
    });
    if(process.env.M05_SHOTS){await page.screenshot({path:`${process.env.M05_SHOTS}/m05-revision-${label}.png`,fullPage:true});
      await page.emulateMedia({media:'print'});await page.screenshot({path:`${process.env.M05_SHOTS}/m05-papel-${label}.png`});await page.emulateMedia({media:'screen'})}
    await ctx.close();
  }
}finally{await browser.close();server.close()}
console.log(`M05_INFORME_PASS ${pass}`);
