// Studio real con sesión y transporte simulados. Sin cuentas ni anuncios externos.
import assert from 'node:assert/strict';
import {entornoAcciones} from './support/acciones.mjs';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
const fotos=process.env.FOTOS,motor=process.env.MOTOR;
const {R1,owner,post,http,close}=await entornoAcciones();
process.env.ACCIONES_TEST='1';
process.env.ACCIONES_FICHA_TEST='1';
const {server,url}=await startServer(0);
const browser=await (motor==='webkit'?webkit:chromium).launch();
try{
  const p=await browser.newPage({viewport:{width:320,height:780},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  let status=503,requests=0;
  await p.route('**/api/quotes',route=>{
    const action=route.request().postDataJSON().action;
    if(action==='acciones-status'){
      requests++;
      return route.fulfill({status,json:{ok:true,enabled:status===200}});
    }
    return route.fulfill({json:{ok:true,enabled:false}});
  });
  let lose=true,duplicateKey;
  await p.route('**/api/orders',async route=>{
    const req=route.request(),body=req.postDataJSON();
    assert.equal(req.headers().authorization,'Bearer sesion-ficticia');
    assert.equal(body.restaurantId,R1);
    const json=await http(body,owner);
    if(body.op==='crear'){
      if(lose){
        lose=false;
        duplicateKey=body.clave;
        return route.fulfill({status:503,json:{ok:false,status:503}});
      }
      if(duplicateKey){assert.equal(body.clave,duplicateKey);duplicateKey=null;}
    }
    await route.fulfill({status:json.status,json});
  });
  const base='http://localhost:'+new URL(url).port;
  await p.goto(base+'/');
  await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick);
  await p.evaluate(id=>{document.documentElement.dataset.restaurantId=id;document.querySelector('.studio-open').click()},R1);
  const mount=(session=true)=>p.evaluate(async session=>{
    const m=await import('/studio-acciones.mjs');
    return m.mount({token:async()=>session?'sesion-ficticia':'',projectId:RestaurantLocal.id()});
  },session);
  const panel=p.locator('#studio-scroll [data-panel=acciones]');
  await mount();
  assert.equal(requests,0);
  for(const file of ['dos-idiomas','video-platos-mp4','video-platos','video-platos-sonido','video-platos-studio','publicar-redes','publicar-redes-studio','accesos-datos','accesos-studio','studio-orden-datos','studio-orden']){
    await p.addScriptTag({url:base+'/'+file+'.js'});
  }
  await p.evaluate(()=>{RestaurantPublicarStudio.tab();RestaurantVideoStudio.tab()});
  await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo');
  await mount(false);
  assert.equal(requests,0);
  await mount();
  status=201;
  await mount();
  assert.equal(await panel.count(),0);
  const open=id=>p.evaluate(id=>RestaurantStudioOrden.va(id),id);
  await open('redes');
  await p.locator('.prs [data-prs=nueva]').first().waitFor();
  assert.equal(await p.locator('.studio-nav [data-panel=video-platos]').count(),1);
  status=200;
  process.env.ACCIONES_TEST='0';
  await mount();
  assert.equal(await panel.count(),0);
  process.env.ACCIONES_TEST='1';
  await Promise.all([mount(),mount()]);
  assert.equal(await panel.count(),1);
  assert.equal(await p.locator('.studio-nav [data-panel=acciones]').count(),1);
  await open('acciones');
  const create=panel.getByRole('button',{name:'Nueva acción'});
  await create.waitFor();
  assert.ok((await create.boundingBox()).height>=44);
  assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  await p.evaluate(()=>dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));
  await panel.getByRole('button',{name:'New action'}).waitFor();
  await p.evaluate(()=>dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'es'}})));
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  const field=k=>panel.locator('[name='+k+']');
  if(fotos)await p.screenshot({path:fotos+'/acciones-320.png'});
  await create.focus();
  await p.keyboard.press('Enter');
  await field('tipo').selectOption('sorteo');
  await field('titulo').fill('Cena para dos');
  await open('redes');
  assert.equal(await panel.isVisible(),false);
  await open('acciones');
  assert.equal(await field('titulo').inputValue(),'Cena para dos');
  assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  await click('Guardar borrador');
  await panel.getByText(/Sin respuesta/).waitFor();
  await click('Guardar borrador');
  await panel.getByText(/Revisión 1/).first().waitFor();
  const rows=(await post('listar')).items;
  assert.equal(rows.length,1);
  const a=rows[0];
  assert.ok((await post('guardar',{accionId:a.id,revision:1,datos:{...a,titulo:'Cambio en otro equipo'}})).ok);
  await field('titulo').fill('Texto local');
  await click('Guardar borrador');
  await panel.getByText(/Hay cambios/).waitFor();
  assert.equal(await field('titulo').inputValue(),'Texto local');
  p.once('dialog',d=>d.accept());
  await click('Recargar versión guardada');
  await panel.getByText(/Revisión 2/).first().waitFor();
  assert.equal(await field('titulo').inputValue(),'Cambio en otro equipo');
  for(const [k,v] of Object.entries({bases:'Mayores',reglas:'Una entrada',premio:'Cena',inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00'}))await field(k).fill(v);
  await click('Guardar borrador');
  await panel.getByText(/Revisión 3/).first().waitFor();
  {
    await p.setViewportSize({width:1366,height:960});
    await p.evaluate(()=>document.getElementById('studio-scroll').scrollTop=0);
    assert.ok(await field('titulo').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16));
    if(fotos)await p.screenshot({path:fotos+'/acciones-borrador.png'});
    await p.setViewportSize({width:320,height:780});
  }
  await click('Activar en ensayo');
  await panel.getByText('Programada',{exact:true}).waitFor();
  await click('Revisar participantes');
  await panel.getByText('Sin entradas',{exact:true}).waitFor();
  await field('motivo').fill('Cambio de fecha');
  await click('Cancelar acción');
  await click('Archivar');
  await panel.getByText('Archivada',{exact:true}).waitFor();
  await click('Volver a la lista');
  await panel.getByRole('button',{name:/Cambio en otro equipo/}).click();
  await panel.getByText(/Revisión 6/).first().waitFor();
  console.log('PASS Studio → HTTP → PostgreSQL · teclado, copia, 503, 409, activar, cancelar, archivar y volver a abrir');
  await click('Volver a la lista');
  await create.click();
  await p.evaluate(()=>RestaurantStudioConfig.patch({'modules.storefront.checkout':{taxPercent:10,promos:[{code:'OTRO',kind:'fixed',valueMinor:50}]}},{immediate:true}));
  await field('codigo').fill(' mesa 10 ');
  await panel.locator('summary').click();
  await field('c25-value').fill('15');
  await click('Añadir al borrador de la web');
  await panel.getByText('Ya existe ese código.').waitFor();
  await field('codigo').fill(' mesa 15 ');
  await click('Añadir al borrador de la web');
  await panel.getByText('Pendiente de publicar en la web.').waitFor();
  const draft=await p.evaluate(()=>RestaurantStudioConfig.get('modules.storefront.checkout'));
  assert.equal(draft.taxPercent,10);
  assert.deepEqual(draft.promos.map(x=>x.code),['OTRO','MESA15']);
  assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  if(fotos)await p.screenshot({path:fotos+'/cupon-320.png'});
  await field('tipo').selectOption('promo');
  const promo=await post('crear',{datos:{tipo:'promo',titulo:'Descuento de prueba',locationId:'local-a',codigo:'mesa 10',
    bases:'Bases privadas',reglas:'Reglas privadas',inicio:'2098-01-01T10:00+01:00',fin:'2098-01-03T00:00+01:00'}});
  const ref={accionId:promo.accionId,revision:2};
  assert.ok((await post('activar',{...ref,revision:1})).ok);
  p.once('dialog',d=>d.accept());
  await click('Volver a la lista');
  await panel.getByRole('button',{name:/Descuento de prueba/}).click();
  await panel.locator('select[aria-label="Preparar publicación"]').selectOption('aviso');
  await click('Preparar publicación');
  const prs=k=>p.locator('.prs [data-prs="'+k+'"]').first();
  await prs('subir').waitFor();
  const saved=()=>p.evaluate(()=>RestaurantPublicarStudio.ui.guardado());
  const [piece]=await saved();
  assert.equal(piece.accionId,ref.accionId);
  assert.equal(piece.dia,'2098-01-02');
  assert.match(piece.texto,/MESA10/);
  assert.doesNotMatch(piece.texto,/privadas/);
  await prs('archivo').setInputFiles('tests/fixtures/remote-media/hf_20260824_104106_0787565e-8cf4-4fd3-86c2-0583aa9eaece.webp');
  await prs('dia').fill('2098-01-01');
  await prs('dia').dispatchEvent('change');
  await prs('texto').fill('Texto que se conserva');
  await prs('listo').click();
  const [moved]=await saved();
  assert.equal(moved.dia,'2098-01-01');
  assert.equal((await post('ver',ref)).resultado.fin,'2098-01-03T00:00+01:00');
  await p.evaluate(async()=>{const [q]=await PublicarRedes.lista();await RestaurantPublicarStudio.ui.va('edit',q)});
  if(fotos)await p.screenshot({path:fotos+'/aviso-320.png'});
  await prs('publicar').click();
  await prs('descargar').waitFor();
  await prs('descargar').click();
  await p.locator('.prs-di').getByText(/Acción comprobada/).waitFor();
  await prs('cambiar').click();
  await prs('publicar').click();
  await prs('descargar').waitFor();
  await post('cancelar',{...ref,datos:{motivo:'Ensayo'}});
  await prs('descargar').click();
  await p.locator('.prs-di').getByText(/Revisa la acción/).waitFor();
  assert.equal(await prs('texto').inputValue(),'Texto que se conserva');
  await prs('borrar').click();await prs('si-borrar').click();
  await prs('nueva').waitFor();
  assert.equal((await saved()).length,0);
  assert.equal((await post('ver',ref)).resultado.estado,'cancelada');
  console.log('PASS AR05 · ficha, calendario, persistencia, comprobación al descargar y borrado independiente');
  await open('acciones');
  await click('Volver a la lista');
  await create.click();
  await field('tipo').selectOption('sorteo');
  await field('publicarFicha').selectOption('si');
  for(const [key,value] of Object.entries({titulo:'Cena junto al mar',premio:'Menú para dos',bases:'Las bases completas',reglas:'Una entrada',
    inicio:'2098-01-01T10:00+01:00',fin:'2098-01-03T00:00+01:00',organizador:'Casa del Río',requisitos:'Mayores de edad',
    privacidad:'Solo para este sorteo',contacto:'Recepción del local',resolucion:'Sorteo público',reclamacion:'En persona'}))
    await field(key).fill(value);
  await click('Guardar borrador');
  await panel.getByText(/Revisión 1/).first().waitFor();
  await click('Activar en ensayo');
  await field('origenEnlace').selectOption('instagram');
  await field('finalidad').selectOption('aviso');
  const publicUrl=await panel.getByLabel('Enlace a las bases').inputValue();
  assert.ok(publicUrl.startsWith(base+'/accion.html?r='+R1));
  assert.ok(publicUrl.endsWith('&utm_source=instagram&utm_content=aviso'));
  assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  await click('Preparar publicación');
  await prs('subir').waitFor();
  assert.ok((await saved())[0].texto.includes(publicUrl));
  console.log('PASS AR06 · opt-in de Studio y enlace por origen y finalidad en el recordatorio');
  assert.deepEqual(errors,[]);
  console.log('PASS Acciones · apagado, sesión, calendario, vídeo, doble montaje, 320 px y traducción');
}finally{await browser.close();server.close();await close()}
