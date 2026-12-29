// AR14 · Invitar y aceptar desde la página pública, y leer el recuento en Studio. ES/EN y tres anchos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararReferidos,ficha} from './support/acciones-referidos.mjs';
import {datosSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,http,quotes,sql,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_REFERIDOS_TEST'])process.env[k]='1';
const {persona,participar,comprar}=await prepararReferidos(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'referidos'});
try{
  const {accionId}=await post('crear',{datos:{...datosSorteo,titulo:'Cena para dos',suplentes:0,ficha}});
  const jefe=await studio(owner);
  await jefe.click('Cena para dos · local-a · Sorteo · Borrador');
  await jefe.p.locator('[name=referidos]').check();
  await jefe.p.locator('[name=maximoReferidos]').fill('2');
  await medir(jefe.p,'fieldset:has(> label > [name=referidos])','ajuste');
  await jefe.click('Guardar borrador');
  await jefe.p.getByText('Acción guardada.').waitFor();
  assert.equal(await jefe.p.locator('[name=maximoReferidos]').inputValue(),'2');
  await jefe.click('Activar en ensayo');
  await jefe.p.getByText('Activa',{exact:true}).waitFor();
  const [{slug,revision}]=await sql('select slug,revision from public.acciones where id=$1',[accionId]);
  const a={accionId,slug,revision},ana=await persona(),luis=await persona();

  async function publico(quien,ruta=rutaFicha(R1,slug,{source:'web',content:'qr'}),locale='es-ES'){
    const ctx=await b.newContext({locale,viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await ctx.newPage(),s={ctx,p,perder:'',envios:[]};
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    if(quien)await p.addInitScript(q=>sessionStorage.setItem('rs-customer-session',q),quien);
    await p.route('**/api/**',async r=>{
      const body=r.request().postDataJSON(),json=body.action==='acciones-ficha'?await quotes(body):await http(body,r.request().headers().authorization?.replace('Bearer ',''));
      s.envios.push(body);
      if(s.perder===body.paso){s.perder='';return r.abort()}
      return r.fulfill({status:json.status,json});
    });
    await p.goto(url+ruta);
    await p.locator('article').waitFor();
    s.box=p.locator('#invite');
    s.click=name=>s.box.getByRole('button',{name,exact:true}).click();
    s.fila=async n=>(await s.box.locator('dd').nth(n).textContent());
    return s;
  }
  const anchos=async(s,nombre)=>{
    for(const width of [320,390,1200]){
      await s.p.setViewportSize({width,height:844});
      assert.ok(await s.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nombre+width);
      for(const alto of await s.box.locator(':is(button,input)').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height)))assert.ok(alto>=43.9,nombre+width);
      if(FOTOS){
        await s.box.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
        await s.p.screenshot({path:`${FOTOS}/referidos-${nombre}-${width}.png`});
      }
    }
    await s.p.setViewportSize({width:390,height:844});
  };
  // Quien participa crea su enlace. Una respuesta perdida no crea dos.
  const anaWeb=await publico(ana);
  await anaWeb.click('Ver mis invitaciones');
  await anaWeb.box.getByText('Primero participa en el sorteo. Después podrás invitar.').waitFor();
  assert.equal((await participar(a,ana)).status,201);
  await anaWeb.click('Actualizar');
  anaWeb.perder='codigo';
  await anaWeb.click('Crear mi enlace');
  await anaWeb.box.getByText('No se pudo completar. Vuelve a intentarlo.').waitFor();
  await anaWeb.click('Crear mi enlace');
  const campo=anaWeb.box.getByLabel('Tu enlace de invitación');
  await campo.waitFor();
  const enlace=new URL(await campo.inputValue());
  assert.equal((await sql('select 1 from public.accion_invitaciones')).length,1);
  assert.equal(enlace.searchParams.get('utm_source'),'whatsapp');
  assert.equal(enlace.searchParams.get('utm_content'),'invitacion');
  assert.equal(await campo.evaluate(e=>document.activeElement===e),true,'el foco va al enlace');
  await anchos(anaWeb,'invitar');

  // Sin sesión se explica la invitación, y entrar conserva el código.
  const nadie=await publico(null,enlace.pathname+enlace.search);
  await nadie.box.getByText('Te han invitado').waitFor();
  assert.equal(await nadie.box.getByRole('button').count(),0);
  let vuelta;
  await nadie.p.route('**/api/restaurant-preview-config',r=>r.fulfill({json:{url:'https://ensayo.invalid',key:'publica'}}));
  await nadie.p.route('https://ensayo.invalid/**',r=>{vuelta=new URL(new URL(r.request().url()).searchParams.get('redirect_to'));return r.fulfill({json:{}, headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}})});
  await nadie.p.locator('#entry input[type=email]').fill('ficticio@example.invalid');
  await nadie.p.locator('#entry button').click();
  await nadie.p.locator('#entry').getByText('Abre el enlace en esta misma pestaña para continuar.').waitFor();
  assert.equal(vuelta.searchParams.get('i'),enlace.searchParams.get('i'));
  assert.equal((await sql('select 1 from public.accion_referidos')).length,0,'abrir no atribuye');

  // Aceptar es un gesto propio. El código no se manda hasta pulsarlo.
  const luisWeb=await publico(luis,enlace.pathname+enlace.search);
  await luisWeb.box.getByText('Te han invitado').waitFor();
  assert.ok(luisWeb.envios.every(x=>!('codigo' in x)));
  assert.ok(await luisWeb.p.evaluate(()=>document.querySelector('#invite').compareDocumentPosition(document.querySelector('.body'))&4),'la invitación va antes que las bases');
  await anchos(luisWeb,'aceptar');
  luisWeb.perder='aceptar';
  await luisWeb.click('Aceptar la invitación');
  await luisWeb.box.getByText('No se pudo completar. Vuelve a intentarlo.').waitFor();
  await luisWeb.click('Aceptar la invitación');
  await luisWeb.box.getByText('Has aceptado una invitación.').waitFor();
  assert.equal(await luisWeb.fila(1),'0');
  const o=await comprar(luis);
  await luisWeb.click('Actualizar');
  await luisWeb.p.waitForFunction(()=>document.querySelectorAll('#invite dd')[1]?.textContent==='1');
  await anaWeb.click('Actualizar');
  await anaWeb.p.waitForFunction(()=>[...document.querySelectorAll('#invite dd')].map(x=>x.textContent).join()==='1,1');
  const propia=await publico(ana,enlace.pathname+enlace.search,'en-GB');
  await propia.click('Accept the invitation');
  await propia.box.getByText('This is your own link. You cannot invite yourself.').waitFor();
  await propia.click('See my invitations');
  await propia.box.getByLabel('Your invitation link').waitFor();
  await anchos(propia,'en');
  console.log('PASS AR14 · enlace propio, invitación aceptada, compra cobrada, reintentos y ES/EN');

  await jefe.click('Ver resultados');
  const informe=jefe.p.locator('.ar-informe');
  await informe.getByText('Primeras compras cobradas').waitFor();
  const cifra=async k=>informe.locator('dl>div',{hasText:k}).locator('dd').textContent();
  assert.deepEqual([await cifra('Enlaces creados'),await cifra('Invitaciones aceptadas'),await cifra('Primeras compras cobradas'),await cifra('Entradas adicionales')],['1','1','1','2']);
  await o.aviso('refund.succeeded',3200);
  await jefe.click('Actualizar resultados');
  await informe.getByText('Retiradas por devolución').waitFor();
  assert.deepEqual([await cifra('Entradas adicionales'),await cifra('Retiradas por devolución')],['0','2']);
  await medir(jefe.p,'.ar-informe','studio');
  if(FOTOS){
    await informe.getByRole('heading',{name:'Invitaciones'}).evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
    await jefe.p.screenshot({path:FOTOS+'/referidos-recuento-390.png'});
  }
  await jefe.idioma('en');
  await informe.getByText('First purchases paid').waitFor();
  assert.deepEqual(await jefe.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/nvita|dicional|devoluci/i.test(x))),[]);
  assert.deepEqual(errors,[]);
  console.log('PASS AR14 · Studio activa, cuenta sin nombres, devolución y 320/390/1200');
}finally{await b.close();server.close();await close()}
