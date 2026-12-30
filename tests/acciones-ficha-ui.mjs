import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {MOTOR,FOTOS:fotos}=process.env;   // antes de entornoAcciones, que limpia el entorno
const {R1,R2,quotes,post,close}=await entornoAcciones();
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST='1';
const {server,url}=await startServer(0);
const browser=await (MOTOR==='webkit'?webkit:chromium).launch();
try{
  const {accionId}=await post('crear',{datos:{
    tipo:'sorteo',titulo:'Una cena para dos',bases:'Una participación por persona.\nNo se admite el canje por dinero.',
    reglas:'Responde a la pregunta del restaurante.',premio:'Menú de temporada con maridaje',unidades:1,suplentes:1,
    plazoHoras:48,inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a',
    ficha:{organizador:'Casa del Río',requisitos:'Mayores de 18 años residentes en España.',privacidad:'Solo para el sorteo.',
      contacto:'Recepción del restaurante',resolucion:'Sorteo público y aviso individual.',reclamacion:'En el restaurante.'}
  }});
  const a=await post('activar',{accionId,revision:1});
  const {slug}=a.resultado;
  const p=await browser.newPage({locale:'es-ES',viewport:{width:320,height:780},reducedMotion:'reduce'});
  const calls=[],errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  let outage=false;
  await p.route('**/api/**',async route=>{
    const req=route.request(),b=req.postDataJSON();
    assert.equal(req.headers().referer,undefined);
    if(b.action==='marca-status')return route.fulfill({json:{ok:true,enabled:false}});   // C17 dormida: la página se queda como es
    assert.equal(b.action,'acciones-ficha');
    assert.ok(!JSON.stringify(b).includes('privado'));
    calls.push(b);
    if(outage)return route.fulfill({status:503,json:{ok:false}});
    const json=await quotes(b);
    await route.fulfill({status:json.status,json});
  });
  const base='http://localhost:'+new URL(url).port;
  const link=base+rutaFicha(R1,slug,{source:'instagram',content:'aviso'});
  await p.goto(link+'&utm_term=privado');
  await p.getByText('Próximamente').waitFor();
  assert.ok((await p.textContent('article')).includes('No se admite el canje'));
  assert.equal(await p.locator('form,input').count(),0);
  for(const width of [320,390,1200]){
    await p.setViewportSize({width,height:800});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(fotos)await p.screenshot({path:fotos+'/ficha-'+width+'.png'});
  }
  // En un Mac, Safari solo llega a los botones con Alt+Tab. Se comprueba que el foco está en el botón antes de pulsar.
  await p.locator('#brand').click();
  for(let i=0;i<4&&await p.evaluate(()=>document.activeElement.id)!=='lang';i++){await p.keyboard.press(MOTOR==='webkit'?'Alt+Tab':'Tab');await p.waitForTimeout(150)}
  assert.equal(await p.evaluate(()=>document.activeElement.id),'lang');await p.keyboard.press('Enter');
  await p.getByText('Full terms').waitFor();
  assert.equal(calls.length,1);
  assert.deepEqual(calls[0].origen,{source:'instagram',content:'aviso'});
  await p.goto(link.replace(R1,R2));
  await p.getByText('Esta acción no está disponible.').waitFor();
  assert.equal(await p.locator('article').isVisible(),false);
  outage=true;await p.goto(link);
  await p.getByText('Volver a intentar').waitFor();
  outage=false;await p.getByText('Volver a intentar').click();
  await p.getByText('Próximamente').waitFor();
  assert.deepEqual((await post('ver',{accionId})).visitas,[{origen:'instagram',contenido:'aviso',total:2}]);
  const promo=await post('crear',{datos:{tipo:'promo',locationId:'local-a',titulo:'Descuento de prueba',bases:'No acumulable',
    reglas:'Usa el cupón al pedir',inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',codigo:'MESA10',ficha:a.resultado.ficha}});
  const active=await post('activar',{accionId:promo.accionId,revision:1});
  await p.goto(base+rutaFicha(R1,active.resultado.slug));
  await p.getByText('En curso').waitFor();
  assert.ok((await p.textContent('article')).includes('MESA10'));
  assert.equal(await p.getByText('Ver la carta').getAttribute('href'),'/?restaurantSite='+R1+'&carta=lectura');
  assert.deepEqual(errors,[]);
  console.log('PASS AR06 · página pública con PostgreSQL, 320/390/1200, idioma, teclado, privacidad, 404 y reintento');
}finally{await browser.close();server.close();await close()}
