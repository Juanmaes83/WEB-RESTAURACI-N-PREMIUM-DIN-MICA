// AR10 · Tres pantallas reales: responsable, persona de atención y ganador con su cuenta.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,editor,manager,post,http,quotes,sql,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST='1';
const {crear,vencer}=prepararSorteo(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[],movil={reducedMotion:'reduce'};
try{
  const atencion=randomUUID();
  await sql('insert into auth.users(id) values ($1)',[atencion]);
  await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a','attention')",[R1,atencion]);
  const ref=await crear(['Ana','Luis','Eva','Paz'],{titulo:'Cena para dos',premio:'Menú de temporada para dos',unidades:2,suplentes:1});
  for(const op of ['cerrar','resolver'])await post(op,ref);
  const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo público',reclamacion:'En persona'};
  const web=await crear([],{titulo:'Mesa de aniversario',premio:'Menú degustación',unidades:1,suplentes:0,ficha},false);
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[web.accionId]);
  const verificar=()=>setUserResolver(async id=>id?{id:id.replace('Bearer ',''),email:'qa@example.invalid',emailVerified:true}:null);
  verificar();
  for(const u of [editor,manager])
    assert.equal((await http({action:'acciones-participar',restaurantId:R1,slug,version:2,aceptaBases:true,respuesta:'Arroz',origen:{source:'web',content:'qr'},clave:randomUUID()},u)).status,201);

  const pantalla=async(width,opciones={})=>{
    const ctx=await b.newContext({viewport:{width,height:844},...movil,...opciones});
    const p=await ctx.newPage();
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    return {ctx,p};
  };
  const medir=async(p,zona,nombre)=>{
    const previo=p.viewportSize();
    for(const width of [320,390,1200]){
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nombre+' '+width);
      for(const alto of await p.locator(zona+' :is(button,summary,select,input)').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height).filter(Boolean)))
        assert.ok(alto>=43.9,`${nombre} ${width}: control de ${alto}`);
      if(FOTOS){
        await p.locator(zona).first().evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
        await p.screenshot({path:`${FOTOS}/premios-${nombre}-${width}.png`});
      }
    }
    await p.setViewportSize(previo);
  };
  const studio=async(actor,width,opciones)=>{
    const {ctx,p}=await pantalla(width,opciones);
    const s={ctx,p,perder:'',pedidos:[],click:name=>p.getByRole('button',{name}).first().click()};
    await p.route('**/api/**',async route=>{
      const body=route.request().postDataJSON();
      const json=body.action==='acciones-status'?await quotes(body):await http(body,actor);
      if(body.op)s.pedidos.push(body);
      if(s.perder===body.op){s.perder='';return route.abort()}
      await route.fulfill({status:json.status,json});
    });
    await p.route(url+'/panel',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width"><body style="background:#faf7ed;margin:12px"><div id="studio"><div class="studio-nav"></div>
      <div id="studio-scroll"><div data-panel="publicar-redes"></div></div></div></body></html>`}));
    await p.goto(url+'/panel');
    await p.addScriptTag({url:url+'/dos-idiomas.js'});
    await p.evaluate(async id=>{
      window.RestaurantLocal={id:()=>id};
      window.RestaurantPublicarStudio={comprobarAccion(){},show(){},ui:{empieza:async d=>{window.borrador=d}}};
      await (await import('/studio-acciones.mjs')).mount({token:async()=>'ficticia',projectId:id});
    },R1);
    await p.getByRole('button',{name:'Acciones'}).click();
    return s;
  };
  const video=nombre=>FOTOS?{recordVideo:{dir:FOTOS,size:{width:390,height:844}}}:{};

  // Responsable: código con comprobación escrita y mensaje privado que no se envía solo.
  const jefe=await studio(owner,390,video());
  await jefe.click('Cena para dos');
  const zona=jefe.p.locator('.ar-premios'),tarjeta=n=>zona.locator('.ar-premio').nth(n-1);
  await zona.getByRole('heading',{name:'Premios y entrega'}).waitFor();
  assert.equal(await zona.locator('.ar-premio').count(),2);
  await medir(jefe.p,'.ar-premios','lista');
  await tarjeta(1).getByRole('button',{name:'Preparar código'}).click();
  await tarjeta(1).getByRole('button',{name:'Crear código nuevo'}).click();
  assert.equal(jefe.pedidos.filter(x=>x.op==='emitir').length,0,'sin comprobación no hay código');
  await tarjeta(1).getByRole('textbox').fill('Respondió desde su cuenta de Instagram');
  jefe.perder='emitir';
  await tarjeta(1).getByRole('button',{name:'Crear código nuevo'}).click();
  await tarjeta(1).getByText('Sin respuesta. Repite la operación.').waitFor();
  await tarjeta(1).getByRole('button',{name:'Crear código nuevo'}).click();
  const codigo=await tarjeta(1).locator('output').textContent();
  assert.match(codigo,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  const mensaje=await tarjeta(1).locator('textarea').inputValue();
  assert.ok(mensaje.includes(codigo)&&mensaje.includes('Menú de temporada para dos'));
  await medir(jefe.p,'.ar-premio','codigo');
  // El segundo ganador renuncia y asciende el suplente.
  const antes=await tarjeta(2).locator('small').first().textContent();
  await tarjeta(2).getByRole('button',{name:'Pasar al suplente'}).click();
  assert.deepEqual(await tarjeta(2).locator('option').allTextContents(),['Renuncia','No cumple las bases']);
  await tarjeta(2).getByRole('textbox').fill('No puede venir');
  await medir(jefe.p,'.ar-premio:nth-of-type(2)','suplente');
  jefe.perder='sustituir';
  await tarjeta(2).getByRole('button',{name:'Sí, pasar al suplente'}).click();
  await tarjeta(2).getByText('Sin respuesta. Repite la operación.').waitFor();
  await tarjeta(2).getByRole('button',{name:'Sí, pasar al suplente'}).click();
  await jefe.p.waitForFunction(x=>document.querySelectorAll('.ar-premio')[1]?.querySelector('small')?.textContent!==x,antes);
  assert.ok(await zona.evaluate(e=>e===document.activeElement));
  assert.equal((await sql("select 1 from public.accion_entrega_eventos where tipo='ascendida'")).length,1);
  await tarjeta(2).getByText('Historial del premio').click();
  await tarjeta(2).getByText(/No puede venir/).waitFor();
  await tarjeta(2).getByRole('button',{name:'Pasar al suplente'}).click();
  await tarjeta(2).getByRole('textbox').fill('Tampoco puede');
  await tarjeta(2).getByRole('button',{name:'Sí, pasar al suplente'}).click();
  await tarjeta(2).getByText('No quedan suplentes. Este premio queda sin adjudicar.').waitFor();
  // Versión pública: solo referencias vigentes.
  assert.equal(await jefe.p.getByLabel('Preparar publicación').inputValue(),'resultado');
  await jefe.click('Preparar publicación');
  await jefe.p.waitForFunction(()=>window.borrador);
  const publica=await jefe.p.evaluate(()=>window.borrador.texto);
  assert.ok(!/Ana|Luis|Eva|Paz|No puede/.test(publica)&&/Referencias ganadoras: [0-9A-F]{8}\n/.test(publica));
  assert.equal(await jefe.p.getByRole('button',{name:'Archivar'}).count(),0);
  console.log('PASS AR10 · Studio prepara código, recupera respuestas perdidas, asciende suplente y publica referencias');

  // Atención: solo ve el mostrador.
  const barra=await studio(atencion,390,video());
  const caja=barra.p.locator('details.ar-premios');
  await caja.getByLabel('Código de recogida').waitFor();
  assert.equal(await barra.p.getByText('Cena para dos').count(),0);
  assert.equal(await barra.p.getByRole('button',{name:'Crear acción'}).count(),0);
  await caja.getByLabel('Código de recogida').fill('AAAA-BBBB-CCCC');
  await barra.click('Comprobar código');
  await caja.getByText('Ese código no sirve. Pide uno nuevo.').waitFor();
  await caja.getByLabel('Código de recogida').fill(codigo.toLowerCase());
  await barra.p.keyboard.press('Enter');
  await caja.getByText('Comprueba que es esta persona antes de entregar.').waitFor();
  assert.equal((await sql("select 1 from public.accion_entregas where estado='entregada'")).length,0,'comprobar no entrega');
  await medir(barra.p,'details.ar-premios','mostrador');
  barra.perder='entregar';
  await barra.click('Confirmar entrega');
  await caja.getByText('Sin respuesta. Repite la operación.').waitFor();
  await barra.click('Confirmar entrega');
  await caja.getByText('Premio entregado.').waitFor();
  assert.equal((await sql("select 1 from public.accion_entrega_eventos where tipo='entregada'")).length,1);
  await caja.getByLabel('Código de recogida').fill(codigo);
  await barra.click('Comprobar código');
  await caja.getByText(/Este premio ya se entregó/).waitFor();
  const [{hora}]=await sql("select to_char(entregada at time zone 'Europe/Madrid','FMHH24:MI') hora from public.accion_entregas where estado='entregada'");
  assert.ok((await caja.locator('[role=status]').textContent()).endsWith(' '+hora),'la hora es la del restaurante');
  await barra.p.evaluate(()=>document.documentElement.dataset.locale='en');
  await caja.getByText('This prize has already been handed over.').waitFor();
  await medir(barra.p,'details.ar-premios','usado-en');
  await barra.ctx.close();
  await jefe.click('Recargar versión guardada');
  await tarjeta(1).getByText('Entregado',{exact:true}).first().waitFor();
  await jefe.p.evaluate(()=>document.documentElement.dataset.locale='en');
  await zona.getByRole('heading',{name:'Prizes and handover'}).waitFor();
  await medir(jefe.p,'.ar-premios','final-en');
  await jefe.p.evaluate(()=>document.documentElement.dataset.locale='es');
  await jefe.click('Archivar');
  await jefe.p.waitForFunction(()=>![...document.querySelectorAll('button')].some(x=>x.textContent==='Archivar'));
  assert.equal((await sql("select 1 from public.acciones where estado='archivada'")).length,1);
  await jefe.ctx.close();
  console.log('PASS AR10 · mostrador con permiso propio, un solo uso, ES/EN, 320/390/1200 y archivo final');

  // Ganador con su cuenta, en la página pública.
  await vencer(web.accionId);
  verificar();
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,web)).status,201);
  const [{gana}]=await sql(`select e.identidad gana from public.accion_entregas p join public.accion_entradas e on e.id=p.entrada where p.accion_id=$1`,[web.accionId]);
  const enlace=url+rutaFicha(R1,slug,{source:'web',content:'qr'});
  const publicaPagina=async(user,locale)=>{
    const s=await pantalla(390,{locale,...video()});
    await s.p.route('**/*',async route=>{
      const req=route.request(),u=new URL(req.url());
      if(u.origin!==new URL(url).origin)return route.abort();
      if(!u.pathname.startsWith('/api/'))return route.continue();
      const body=req.postDataJSON();
      const json=body.action==='acciones-ficha'?await quotes(body):await http(body,req.headers().authorization);
      return route.fulfill({status:json.status,json});
    });
    await s.p.goto(url+'/robots.txt').catch(()=>{});
    await s.p.evaluate(t=>sessionStorage.setItem('rs-customer-session',t),user||'');
    await s.p.goto(enlace);
    s.caja=s.p.locator('#prize');
    await s.caja.waitFor();
    return s;
  };
  const g=await publicaPagina(gana,'es-ES');
  await g.caja.getByRole('button',{name:'Ver mi resultado'}).click();
  await g.caja.getByText('Has ganado: Menú degustación').waitFor();
  assert.equal(await g.caja.locator('output').count(),0,'el código se pide aparte');
  assert.ok((await g.caja.boundingBox()).y<(await g.p.locator('.body').boundingBox()).y,'el resultado va antes que las bases');
  await medir(g.p,'#prize','ganador');
  await g.caja.getByRole('button',{name:'Mostrar código de recogida'}).click();
  const pase=await g.caja.locator('output').textContent();
  await medir(g.p,'#prize','ganador-codigo');
  const guardado=await g.p.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage},location.href]));
  assert.ok(!guardado.includes(pase),'el código no se guarda en el navegador');
  assert.equal((await post('entregar',{datos:{codigo:pase,locationId:'local-a',confirmar:true}})).status,200);
  await g.p.reload();
  await g.caja.getByRole('button',{name:'Ver mi resultado'}).click();
  await g.caja.getByText('Premio entregado. Que lo disfrutes.').waitFor();
  await g.ctx.close();
  const n=await publicaPagina([editor,manager].find(x=>x!==gana),'en-GB');
  await n.caja.getByRole('button',{name:'See my result'}).click();
  await n.caja.getByText('No prize this time. Thank you for taking part.').waitFor();
  await medir(n.p,'#prize','sin-premio-en');
  await n.ctx.close();
  const anonima=await publicaPagina('','es-ES');
  await anonima.caja.getByLabel('Correo con el que participaste').waitFor();
  await medir(anonima.p,'#prize','acceso');
  await anonima.ctx.close();
  assert.deepEqual(errors,[]);
  console.log('PASS AR10 · ganador, no premiado y acceso en la página pública; código fuera del navegador');
}finally{await b.close();server.close();await close()}
