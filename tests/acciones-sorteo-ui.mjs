import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,editor,post,http,quotes,sql,close}=env;
process.env.ACCIONES_TEST='1';
const {crear,importar,filas,vencer,contar}=prepararSorteo(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
try{
  const ref=await crear(['Ana','Luis','Eva','Paz','Leo'],{titulo:'Cena para dos'},false);
  await importar(ref,filas(['X'],{authorId:''}));
  await vencer(ref.accionId);
  await crear(['Ana'],{titulo:'Sorteo sin cupo'});
  let actor=owner,perder='',errors=[];
  const pedidos=[];
  const abrir=async(width,opciones={})=>{
    const ctx=await b.newContext({viewport:{width,height:844},acceptDownloads:true,...opciones});
    const p=await ctx.newPage();
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/api/**',async route=>{
      const body=route.request().postDataJSON();
      const json=body.action==='acciones-status'?await quotes(body):await http(body,actor);
      if(body.op)pedidos.push(body);
      if(perder===body.op){perder='';return route.abort()}   // El servidor lo guardó, pero la respuesta no llega.
      await route.fulfill({status:json.status,json});
    });
    await p.route(url+'/panel',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width"><body style="background:#faf7ed;margin:12px"><div id="studio"><div class="studio-nav"></div>
      <div id="studio-scroll"><div data-panel="publicar-redes"></div></div></div></body></html>`}));
    await p.goto(url+'/panel');
    await p.addScriptTag({url:url+'/dos-idiomas.js'});
    await p.evaluate(async id=>{
      window.RestaurantLocal={id:()=>id};
      await (await import('/studio-acciones.mjs')).mount({token:async()=>'ficticia',projectId:id});
    },R1);
    await p.getByRole('button',{name:'Acciones'}).click();
    return {ctx,p,acta:p.locator('.ar-acta'),click:name=>p.getByRole('button',{name}).first().click()};
  };
  const foto=async(p,nombre)=>{
    const previo=p.viewportSize();
    for(const width of [320,390,1200]){
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nombre+' '+width);
      for(const alto of await p.locator('.ar-acta :is(button,summary)').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height)))
        assert.ok(alto>=44,nombre+' botón de '+alto);
      if(FOTOS){
        await p.locator('.ar-acta').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
        await p.screenshot({path:`${FOTOS}/sorteo-${nombre}-${width}.png`});
      }
    }
    await p.setViewportSize(previo);
  };

  const movil={reducedMotion:'reduce',...(FOTOS?{recordVideo:{dir:FOTOS,size:{width:390,height:844}}}:{})};
  const {ctx,p,acta,click}=await abrir(390,movil);
  await click('Cena para dos');
  await acta.getByRole('heading',{name:'Cierre y sorteo'}).waitFor();
  await foto(p,'pendiente');
  // El primer intento encuentra una revisión. Volver no envía nada.
  await click('Cerrar lista definitivamente');
  const aviso=acta.getByRole('button',{name:'Volver'});
  assert.ok(await aviso.evaluate(e=>e===document.activeElement),'el foco empieza en la opción segura');
  await foto(p,'confirmar');
  await p.keyboard.press('Enter');
  assert.equal(pedidos.filter(x=>x.op==='cerrar').length,0);
  await click('Cerrar lista definitivamente');
  await click('Sí, cerrar la lista');
  await acta.getByText('Hay entradas en revisión. Decide sobre ellas antes de cerrar.').waitFor();
  assert.equal(await contar('accion_cierres'),0);
  await foto(p,'bloqueado');
  await click('Revisar participantes');
  const dudosa=p.locator('article',{has:p.locator('strong',{hasText:'En revisión'})});
  await dudosa.locator('select').selectOption('rechazada');
  await dudosa.locator('input').fill('Autor sin identificar');
  await dudosa.getByRole('button').click();
  await p.getByText('Revisión al día').waitFor();
  await click('Cerrar lista definitivamente');
  await click('Sí, cerrar la lista');
  await acta.getByRole('button',{name:'Realizar el sorteo'}).waitFor();
  assert.ok(await acta.evaluate(e=>e===document.activeElement));
  await foto(p,'cerrada');
  // Cerrada: la lista se consulta, pero ya no se importa ni se modera.
  await click('Revisar participantes');
  await p.locator('article').first().waitFor();
  assert.equal(await p.getByText('Importar CSV autorizado').count(),0);
  assert.equal(await p.locator('article select').count(),0);
  // Se pierde la respuesta del sorteo. Repetir recupera el acta guardada.
  perder='resolver';
  await click('Realizar el sorteo');
  await click('Sí, sortear ahora');
  await acta.getByText(/no se hará un segundo sorteo/).waitFor();
  assert.equal(await contar('accion_resoluciones'),1);
  const [guardada]=await sql('select titulares||reservas ids from public.accion_resoluciones');
  await click('Realizar el sorteo');
  await click('Sí, sortear ahora');
  await acta.getByRole('heading',{name:'Acta del sorteo'}).waitFor();
  const puestos=()=>acta.locator('.ar-puestos small').allTextContents().then(xs=>xs.map(x=>x.split(' · ').at(-1)));
  assert.deepEqual(await puestos(),guardada.ids);
  assert.equal(new Set(guardada.ids).size,3);
  const sorteos=pedidos.filter(x=>x.op==='resolver');
  assert.equal(sorteos[0].clave,sorteos[1].clave);
  for(const x of sorteos)assert.deepEqual(Object.keys(x).sort(),['accionId','action','clave','op','restaurantId','revision']);
  await foto(p,'acta');
  for(const name of ['Cancelar acción','Archivar'])assert.equal(await p.getByRole('button',{name}).count(),0);
  // Descargar y recargar no llaman a la operación de sorteo.
  const total=pedidos.length;
  const [descarga]=await Promise.all([p.waitForEvent('download'),click('Descargar acta')]);
  const texto=await readFile(await descarga.path(),'utf8');
  for(const id of guardada.ids)assert.ok(texto.includes(id));
  assert.ok(!/Ana|Luis|Eva|Paz|Leo/.test(texto),'el archivo no lleva nombres');
  assert.equal(pedidos.length,total);
  await click('Recargar versión guardada');
  await acta.waitFor();
  assert.deepEqual(await puestos(),guardada.ids);
  await p.evaluate(()=>document.documentElement.dataset.locale='en');
  await acta.getByRole('heading',{name:'Draw record'}).waitFor();
  await acta.getByText('Verification details').click();
  await foto(p,'acta-en');
  await ctx.close();
  console.log('PASS AR09 · Studio cierra, sortea, recupera una respuesta perdida, descarga y recarga la misma acta');

  // Sesión nueva: mismo resultado. Después, falta de cupo y cancelación motivada.
  const otra=await abrir(1200,{reducedMotion:'reduce'});
  await otra.click('Cena para dos');
  await otra.acta.getByRole('heading',{name:'Acta del sorteo'}).waitFor();
  assert.deepEqual((await otra.acta.locator('.ar-puestos small').allTextContents()).map(x=>x.split(' · ').at(-1)),guardada.ids);
  await otra.click('Volver a la lista');
  await otra.click('Sorteo sin cupo');
  await otra.click('Cerrar lista definitivamente');
  await otra.click('Sí, cerrar la lista');
  await otra.click('Realizar el sorteo');
  await otra.click('Sí, sortear ahora');
  await otra.acta.getByText(/No se asignan premios/).waitFor();
  await foto(otra.p,'sin-cupo');
  await otra.p.getByText('Cancelar esta acción',{exact:true}).click();
  await otra.p.getByLabel('Por qué se cancela').fill('Falta de participantes');
  await otra.click('Cancelar acción');
  await otra.acta.getByText('Acción cancelada después del cierre. No hay resultado.').waitFor();
  assert.equal(await contar('accion_resoluciones'),1);
  await otra.ctx.close();
  // Quien solo edita no ve el acta ni las operaciones.
  actor=editor;
  const edicion=await abrir(390,{reducedMotion:'reduce'});
  await edicion.click('Cena para dos');
  await edicion.p.getByText('Recargar versión guardada').waitFor();
  assert.equal(await edicion.acta.count(),0);
  await edicion.ctx.close();
  assert.deepEqual(errors,[]);
  console.log('PASS AR09 · sesión nueva, falta de cupo, edición sin acceso, ES/EN y 320/390/1200');
}finally{await b.close();server.close();await close()}
