/* M04 · Banco SINTÉTICO de cartas (assets/m04-cartas/) — CI, sin red.
   Ocho cartas generadas en Higgsfield (gpt_image_2) con platos y precios ficticios: papel con luz normal, foto torcida con
   sombra, dos columnas, pizarra con tiza, letra a mano, «según mercado» con iconos de alérgenos, letra pequeña con
   descripciones y puntos guía sin «€». NO son cartas reales: la decisión «tesseract.js o servicio externo» sigue
   esperando las fotos del piloto (docs/M04-ALTA-DESDE-FOTO.md).
   El texto de cada carta es el que devolvió el lector REAL (tesseract.js 7.0.0, spa) en local con tests/m04-banco-medir.mjs
   (GRABAR=1), guardado en tests/fixtures/m04-cartas/. Aquí no se descarga nada: se comprueba
     1. que el banco está entero (imagen, .esperado.json, procedencia con sha256 y lectura de la misma imagen);
     2. que el borrador sacado de esas lecturas llega al umbral medido (tabla en el documento), sin bajar;
     3. que NINGÚN alérgeno se infiere (ni de los iconos ni de la leyenda) y la leyenda no entra como plato;
     4. en el Studio real (Chromium), que la foto del banco llega a la pantalla de revisión con todos sus platos, los
        alérgenos «sin confirmar» y «Añadir» bloqueado hasta la revisión de una persona.
     node tests/m04-banco-sintetico-e2e.mjs · QA_DIR=<carpeta para capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readdirSync,readFileSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {draftFromText,blockers} from '../commerce/menu-draft.mjs';
import {TESSERACT_URL,TESSERACT_VERSION} from '../commerce/menu-ocr.mjs';
import {score,row} from './m04-banco-puntuar.mjs';

const BANK=new URL('../assets/m04-cartas/',import.meta.url);
const FIX=new URL('./fixtures/m04-cartas/',import.meta.url);
let n=0;const ok=name=>{n++;console.log('PASS',name)};

/* umbral HONESTO: lo medido tras las correcciones de parseMenuText (26/12), sin margen hacia arriba. Si baja, falla. */
/* antes de las reglas nuevas, con las mismas lecturas: nombres 20/69, precios 15/67, «según mercado» 2/2, descripciones 0/8, sobrantes 109 */
const UMBRAL={nombres:51,precios:49,mercado:2,descripciones:6,maxSobrantes:37};

const files=readdirSync(BANK).filter(f=>/\.(webp|png|jpe?g)$/i.test(f)).sort();
const prov=JSON.parse(readFileSync(new URL('PROVENANCE.json',BANK),'utf8'));
const bank=files.map(f=>{
  const id=f.replace(/\.[a-z]+$/i,'');
  const buf=readFileSync(new URL(f,BANK));
  const esperado=JSON.parse(readFileSync(new URL(id+'.esperado.json',BANK),'utf8'));
  const lectura=JSON.parse(readFileSync(new URL(id+'.lectura.json',FIX),'utf8'));
  return {id,f,buf,sha:createHash('sha256').update(buf).digest('hex'),esperado,lectura,pieza:prov.piezas[id]};
});

const {server,url:local}=await startServer(0);
const url=local.replace(/\/\/(127\.0\.0\.1|localhost)/,'//ensayo.test');
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
const errors=[];
try{
  /* 1 · banco entero y trazable */
  assert.ok(bank.length>=6&&bank.length<=9,`de 6 a 9 cartas (hay ${bank.length})`);
  assert.match(prov.descripcion,/SINT[ÉE]TIC/i);
  for(const c of bank){
    assert.ok(c.pieza,`${c.id}: sin entrada en PROVENANCE.json`);
    assert.equal(c.pieza.sha256,c.sha,`${c.id}: sha256 de PROVENANCE`);
    assert.equal(c.pieza.generacion.model,'gpt_image_2');assert.match(c.pieza.generacion.job,/^[0-9a-f-]{36}$/);
    assert.ok(c.pieza.es&&c.pieza.en&&c.pieza.generacion.prompt);
    assert.equal(c.esperado.sintetico,true,`${c.id}: el esperado dice que es sintético`);
    assert.equal(c.lectura.sha256,c.sha,`${c.id}: la lectura grabada es de esta misma imagen`);
    assert.equal(c.lectura.lector,`tesseract.js ${TESSERACT_VERSION}`);
    for(const s of c.esperado.secciones)for(const p of s.platos)assert.ok(p[1]===null||Number.isInteger(p[1]),`${c.id}: precio en céntimos`);
  }
  ok(`banco sintético entero: ${bank.length} cartas con imagen, .esperado.json, procedencia (gpt_image_2, job, sha256) y lectura real grabada de la misma imagen`);

  /* 2 · calidad del borrador sobre las lecturas reales, contra el umbral medido */
  const tot={nombres:0,platos:0,precios:0,conPrecio:0,mercado:0,deMercado:0,descripciones:0,conDescripcion:0,sobrantes:0};
  const results=bank.map(c=>{
    const draft=draftFromText(c.lectura.texto);const s=score(draft,c.esperado.secciones);
    tot.nombres+=s.nombres;tot.platos+=s.platosEsperados;tot.precios+=s.precios;tot.conPrecio+=s.conPrecio;
    tot.mercado+=s.mercado;tot.deMercado+=s.deMercado;tot.descripciones+=s.descripciones;tot.conDescripcion+=s.conDescripcion;
    tot.sobrantes+=s.sobrantes.length;
    console.log(JSON.stringify(row(c.id,s)));
    return {c,draft,s};
  });
  console.log('TOTAL',JSON.stringify(tot));
  assert.ok(tot.nombres>=UMBRAL.nombres,`nombres ${tot.nombres}/${tot.platos} < ${UMBRAL.nombres}`);
  assert.ok(tot.precios>=UMBRAL.precios,`precios ${tot.precios}/${tot.conPrecio} < ${UMBRAL.precios}`);
  assert.ok(tot.mercado>=UMBRAL.mercado,`«según mercado» ${tot.mercado}/${tot.deMercado} < ${UMBRAL.mercado}`);
  assert.ok(tot.descripciones>=UMBRAL.descripciones,`descripciones ${tot.descripciones}/${tot.conDescripcion} < ${UMBRAL.descripciones}`);
  assert.ok(tot.sobrantes<=UMBRAL.maxSobrantes,`platos que sobran ${tot.sobrantes} > ${UMBRAL.maxSobrantes}`);
  ok(`lector real + borrador sobre el banco: nombres ${tot.nombres}/${tot.platos}, precios ${tot.precios}/${tot.conPrecio}, «según mercado» ${tot.mercado}/${tot.deMercado}, descripciones ${tot.descripciones}/${tot.conDescripcion}, sobrantes ${tot.sobrantes} (umbral medido)`);

  /* 3 · alérgenos: nunca se infieren; la leyenda de iconos no es un plato */
  for(const {c,draft,s} of results){
    assert.equal(s.alergenosSinConfirmar,true,`${c.id}: algún alérgeno no nace «sin confirmar»`);
    assert.ok(blockers({...draft,menuDate:'2026-12-26'}).some(b=>b.code==='alergenos')||!s.platosLeidos,`${c.id}: los alérgenos bloquean hasta revisar`);
  }
  const mar=results.find(r=>r.c.id==='carta-mercado-alergenos');
  assert.ok(mar,'falta la carta con iconos de alérgenos');
  assert.match(mar.c.lectura.texto,/gluten|crust|molusc|l[aá]cteo/i,'la lectura real trae la leyenda de alérgenos');
  assert.equal(mar.draft.sections.flatMap(s=>s.items).some(i=>/gluten|crust[aá]ceos|moluscos|l[aá]cteos/i.test(i.name)),false,'la leyenda no entra como plato');
  /* letra a mano: tesseract.js no la lee; el flujo lo dice y pide otra foto en vez de rellenar */
  assert.equal(results.find(r=>r.c.id==='carta-letra-a-mano')?.s.calidad,'mala','la carta manuscrita se marca como foto mala');
  ok('alérgenos: ninguno se infiere (ni de iconos ni de la leyenda), todos nacen «sin confirmar» y bloquean «añadir»; la leyenda no es un plato; la carta manuscrita sale «mala» y pide otra foto');

  /* 4 · Studio real: foto del banco → lector (falso, devuelve la lectura grabada) → pantalla de revisión */
  const FAKE=`export default {createWorker:async()=>({recognize:async()=>({data:{text:window.__ocrText||'',confidence:window.__ocrConf??90}}),terminate:async()=>{}})};`;
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  await ctx.route('**/*',async r=>{
    const u=r.request().url();
    if(u.endsWith('/vendor/tesseract/'+TESSERACT_URL.split('/').pop()))return r.fulfill({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE});
    if(u.startsWith(url+'/api/quotes')&&r.request().method()==='POST'){
      const b=JSON.parse(r.request().postData()||'{}');
      if(b.action==='m04-status')return r.fulfill({status:200,contentType:'application/json',body:'{"status":200,"ok":true,"enabled":true}'});
      return r.fulfill({status:404,contentType:'application/json',body:'{"ok":false}'});
    }
    return u.startsWith(url)?r.continue():r.abort();
  });
  const page=await ctx.newPage();page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept());
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('brand.name','Banco Sintetico');c.set('modules.storefront.catalog',null);c.set('dishes',[]);
    try{localStorage.removeItem('restaurant.m04.draft.banco-sintetico')}catch{}});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]');
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  const B=page.locator('.fs-m04-admin');await B.waitFor();
  for(const id of ['carta-papel-luz','carta-mercado-alergenos','carta-dos-columnas']){
    const r=results.find(x=>x.c.id===id);if(!r)continue;
    const want=r.draft.sections.reduce((a,s)=>a+s.items.length,0);
    await page.evaluate(([t,c])=>{window.__ocrText=t;window.__ocrConf=c},[r.c.lectura.texto,r.c.lectura.confianza]);
    await B.getByLabel('Foto de la carta').setInputFiles({name:r.c.f,mimeType:/\.webp$/.test(r.c.f)?'image/webp':'image/png',buffer:r.c.buf});
    await page.waitForFunction(w=>document.querySelectorAll('.fs-m04-admin .fs-m04-item').length===w,want);
    const ui=await page.evaluate(()=>({add:document.querySelector('.fs-m04-admin .fs-admin-save').disabled,
      sin:[...document.querySelectorAll('.fs-m04-admin .fs-m04-item')].filter(li=>/sin confirmar/i.test(li.textContent)).length}));
    assert.equal(ui.add,true,`${id}: «Añadir» bloqueado hasta revisar`);
    assert.equal(ui.sin,want,`${id}: todos los platos con alérgenos «sin confirmar»`);
    if(out){await B.locator('.fs-m04-item').first().scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/m04-banco-${id}.png`})}
  }
  await ctx.close();
  assert.deepEqual(errors,[]);
  ok('Studio real: la foto del banco llega a la revisión con todos sus platos, alérgenos «sin confirmar» y «Añadir» bloqueado');
  console.log(`m04-banco-sintetico-e2e: ${n}/${n} PASS`);
}finally{await browser.close();server.close()}
