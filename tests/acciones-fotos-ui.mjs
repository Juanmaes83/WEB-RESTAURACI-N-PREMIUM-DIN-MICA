// AR12 · Subir foto, revisar derechos, votar desde dos cuentas, retirar y ver la favorita. Imágenes dibujadas en la prueba.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {almacenPrueba} from './support/acciones-fotos.mjs';
import {limpiarJpeg} from '../commerce/acciones-imagen.mjs';
import {setAlmacenFactory,setUserResolver} from '../server/commerce-http.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,http,quotes,sql,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST=process.env.ACCIONES_FOTOS_TEST='1';
// Almacén por HTTP en este equipo: WebKit no entrega a Playwright el cuerpo de una subida interceptada.
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
let almacen;
const deposito=createServer(async(q,r)=>{
  const url=ALMACEN+q.url,partes=[];
  for await(const x of q)partes.push(x);
  if(q.method==='OPTIONS')return r.writeHead(204,cors).end();
  if(q.method==='PUT'){
    almacen.recibir(url,new Uint8Array(Buffer.concat(partes)));
    return r.writeHead(200,{...cors,'content-type':'application/json'}).end('{}');
  }
  const v=almacen.ver(url);
  return v?r.writeHead(200,{...cors,'content-type':'image/jpeg'}).end(Buffer.from(v)):r.writeHead(404,cors).end();
});
await new Promise(ok=>deposito.listen(0,'127.0.0.1',ok));
const ALMACEN='http://127.0.0.1:'+deposito.address().port;
almacen=almacenPrueba(ALMACEN);
setAlmacenFactory(()=>almacen);
setUserResolver(async id=>id?{id:id.replace('Bearer ',''),email:'qa@example.invalid',emailVerified:true}:null);
const {vencer}=prepararSorteo(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'fotos'});
// Corta una subida antes de que llegue al almacén.
const cortable=(p,s)=>p.route(ALMACEN+'/subir/**',r=>s.cortar&&r.request().method()==='PUT'?(s.cortar=false,r.abort()):r.continue());
try{
  // Tres escenas dibujadas: atardecer, mesa y farolillos.
  const lienzo=await b.newPage();
  const escenas=await lienzo.evaluate(()=>['tarde','mesa','luces','pequena'].map((k,i)=>{
    const c=Object.assign(document.createElement('canvas'),k==='pequena'?{width:200,height:200}:{width:2400,height:1800}),x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,0,1800);
    for(const [n,color] of [['#20304f','#e98a52','#f7d08a'],['#3a5a4c','#89a57f','#e9e0c4'],['#14182b','#38305a','#a3563f'],['#000','#555','#fff']][i].entries())g.addColorStop(n/2,color);
    x.fillStyle=g;x.fillRect(0,0,2400,1800);
    x.fillStyle=['#ffe9b0','#fffaf0','#ffcf70','#fff'][i];
    if(k==='tarde'){x.beginPath();x.arc(1500,900,260,0,7);x.fill();x.fillStyle='#17201f';x.fillRect(0,1320,2400,480);for(let n=0;n<6;n++){x.fillRect(200+n*380,1060,22,280);x.beginPath();x.moveTo(40+n*380,1080);x.lineTo(210+n*380,900);x.lineTo(380+n*380,1080);x.fill()}}
    if(k==='mesa'){x.beginPath();x.ellipse(1200,1000,820,460,0,0,7);x.fill();for(const [px,py,r,color] of [[900,940,210,'#c8643c'],[1450,1060,250,'#7d9a52'],[1330,790,120,'#8a2f3c']]){x.fillStyle='#e6ddcb';x.beginPath();x.arc(px,py,r+50,0,7);x.fill();x.fillStyle=color;x.beginPath();x.arc(px,py,r,0,7);x.fill()}}
    if(k==='luces')for(let n=0;n<11;n++){x.globalAlpha=.25;x.beginPath();x.arc(150+n*210,420+Math.sin(n/1.6)*190,130,0,7);x.fill();x.globalAlpha=1;x.beginPath();x.arc(150+n*210,420+Math.sin(n/1.6)*190,52,0,7);x.fill()}
    return c.toDataURL('image/png').split(',')[1];
  }));
  await lienzo.close();
  const archivo=i=>({name:'foto.png',mimeType:'image/png',buffer:Buffer.from(escenas[i],'base64')});

  // Studio: concurso de fotos con voto popular.
  const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo concurso',contacto:'Recepción',resolucion:'Fallo del jurado',reclamacion:'En persona'};
  const {accionId}=await post('crear',{datos:{...datosSorteo,tipo:'concurso',titulo:'La mejor foto de la terraza',premio:'Cena para dos',suplentes:0,
    criterios:'Luz, encuadre y cercanía.',reglas:'Una foto hecha por ti en nuestra terraza.',ficha,jurado:{criterios:[{nombre:'Luz',peso:10}],miembros:[owner]}}});
  const jefe=await studio(owner);
  await jefe.click(/^La mejor foto de la terraza Concurso · Borrador/);
  await jefe.p.locator('[name=formato]').selectOption('foto');
  await jefe.p.locator('[name=popular]').check();
  await jefe.p.locator('[name=horasPopular]').fill('24');
  await jefe.click('Guardar borrador');
  await jefe.p.getByText('Acción guardada.').waitFor();
  await jefe.click('Activar');
  await jefe.p.getByText('Activa',{exact:true}).waitFor();
  const [{slug,revision}]=await sql('select slug,revision from public.acciones where id=$1',[accionId]);
  const link=rutaFicha(R1,slug,{source:'web',content:'qr'});

  async function publico(quien,width=390){
    const ctx=await b.newContext({locale:'es-ES',viewport:{width,height:844},reducedMotion:'reduce'}),p=await ctx.newPage(),s={cortar:false,perder:''};
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(e.message));
    if(quien)await p.addInitScript(q=>{if(!sessionStorage.getItem('rs-customer-session'))sessionStorage.setItem('rs-customer-session',q)},quien);
    await cortable(p,s);
    await p.route('**/api/**',async r=>{
      const body=r.request().postDataJSON(),auth=r.request().headers().authorization;
      const json=body.action==='acciones-ficha'||body.action==='acciones-galeria'?await quotes(body):await http(body,auth);
      if(s.perder&&[body.action,body.paso].includes(s.perder)){s.perder='';return r.abort()}
      return r.fulfill({status:json.status,json});
    });
    await p.goto(url+link);
    await p.locator('article').waitFor();
    return {ctx,p,s};
  }
  const ancho=async(p,nombre,zona)=>{
    for(const width of [320,390,1200]){
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nombre+width);
      for(const alto of await p.locator(zona+' :is(button,input:not([type=checkbox]))').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height).filter(Boolean)))
        assert.ok(alto>=43.9,nombre+width+' '+alto);
      if(FOTOS){
        await p.locator(zona).evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
        await p.waitForFunction(z=>[...document.querySelectorAll(z+' img')].every(i=>i.complete),zona);
        await p.screenshot({path:`${FOTOS}/fotos-${nombre}-${width}.png`});
      }
    }
    await p.setViewportSize({width:390,height:844});
  };
  const personas=[randomUUID(),randomUUID(),randomUUID()],titulos=['El último sol','Mesa para compartir','Luces de septiembre'];
  for(const [i,quien] of personas.entries()){
    const {ctx,p,s}=await publico(quien),box=p.locator('#entry');
    await box.locator('input:not([type])').fill(titulos[i]);
    if(!i){
      await box.locator('input[type=file]').setInputFiles(archivo(3));
      await box.getByText(/La foto es muy pequeña/).waitFor();
      await box.locator('input[type=file]').setInputFiles({name:'x.jpg',mimeType:'image/jpeg',buffer:Buffer.from('no es una foto')});
      await box.getByText(/No se pudo leer esa foto/).waitFor();
    }
    await box.locator('input[type=file]').setInputFiles(archivo(i));
    await box.locator('.preview').waitFor();
    assert.equal(await box.locator('input:not([type])').inputValue(),titulos[i],'elegir foto no borra el título');
    await box.getByRole('checkbox').check();
    if(!i){
      await ancho(p,'enviar','#entry');
      s.cortar=true;
      await box.getByRole('button',{name:'Enviar participación'}).click();
      await box.getByText(/No se pudo confirmar/).waitFor();
      s.perder='acciones-participar';   // La segunda vez se guarda, pero la respuesta no llega.
      await box.getByRole('button',{name:'Reintentar envío'}).click();
      await box.getByText(/No se pudo confirmar/).waitFor();
      await box.getByRole('button',{name:'Reintentar envío'}).click();
    }else await box.getByRole('button',{name:'Enviar participación'}).click();
    await box.getByText(/Participación registrada/).waitFor().catch(async e=>{throw Error(titulos[i]+': '+await box.innerText(),{cause:e})});
    await box.getByText(/se revisará antes de aparecer/).waitFor();
    assert.equal(await p.locator('#gallery img').count(),0,'pendiente: no se ve');
    await ctx.close();
  }
  assert.equal((await sql('select 1 from public.accion_entradas')).length,3);
  assert.equal([...almacen.archivos.keys()].filter(k=>k.includes('/entrada/')).length,0);
  for(const v of almacen.archivos.values()){
    const f=limpiarJpeg(v);
    assert.deepEqual([f.ancho,f.alto],[1600,1200]);
  }
  console.log('PASS AR12 · foto convertida en el navegador, subida cortada, respuesta perdida y una sola candidatura');

  // Revisión.
  await jefe.click('Recargar versión guardada');
  await jefe.click('Cargar fotos');
  const panel=jefe.p.locator('.ar-fotos');
  await panel.locator('article').nth(2).waitFor();
  await medir(jefe.p,'.ar-fotos','revisar');
  for(const [i,titulo] of titulos.entries()){
    const card=panel.locator('article',{hasText:titulo});
    if(!i){
      await card.getByRole('button',{name:'Publicar en la galería'}).click();
      await panel.getByText('Marca la comprobación y escribe qué has mirado.').waitFor();
    }
    await card.getByRole('checkbox').check();
    await card.getByRole('textbox').fill('Autoría y personas comprobadas');
    await card.getByRole('button',{name:'Publicar en la galería'}).click();
    await panel.locator('article',{hasText:titulo}).getByText('Publicada',{exact:true}).waitFor();
  }
  await vencer(accionId);
  assert.equal((await post('cerrar',{accionId,revision})).status,201);
  await jefe.click('Recargar versión guardada');
  console.log('PASS AR12 · revisión con imagen y derechos antes de publicar');

  // Galería y voto. Sin sesión se ve, pero hay que entrar para votar.
  const anonimo=await publico(null);
  await anonimo.p.locator('#gallery img').nth(2).waitFor();
  assert.ok(await anonimo.p.locator('#gallery img').evaluateAll(async xs=>{await Promise.all(xs.map(x=>x.decode()));return xs.every(x=>x.naturalWidth===1600)}));
  await ancho(anonimo.p,'galeria','#gallery');
  // EX08 · El muro: las mismas fotos publicadas, a pantalla completa. Se abre, se amplía, se cierra y todo sigue igual.
  {
    const p=anonimo.p,abrir=p.getByRole('button',{name:'Ver como muro'}),muro=p.locator('#muro');
    await abrir.click();
    await muro.locator('.print').nth(2).waitFor();
    assert.deepEqual((await muro.locator('.print').evaluateAll(l=>l.map(x=>x.getAttribute('aria-label')))).sort(),titulos.map(x=>'Ampliar · '+x).sort());
    for(const width of [320,390,1200]){
      await p.setViewportSize({width,height:844});
      assert.ok(await muro.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'muro '+width);
      assert.ok(await muro.locator('button').evaluateAll(l=>l.every(x=>x.getBoundingClientRect().height>=43.9)),'botones '+width);
      assert.ok(await muro.locator('.print img').evaluateAll(async l=>{await Promise.all(l.map(x=>x.decode()));return l.every(x=>x.src.startsWith('blob:')&&x.naturalWidth===1600)}));
      if(FOTOS)await p.screenshot({path:`${FOTOS}/muro-${width}.png`});
    }
    await p.setViewportSize({width:390,height:844});
    await muro.getByRole('button',{name:'Ampliar · Luces de septiembre'}).click();
    await muro.getByRole('button',{name:'Volver al muro'}).waitFor();
    if(FOTOS)await p.screenshot({path:`${FOTOS}/muro-foto-390.png`});
    await p.waitForTimeout(400); // la escena no cuenta dos toques seguidos
    await muro.getByRole('button',{name:'Volver al muro'}).click();
    await muro.locator('.print').nth(2).waitFor();
    assert.equal(await muro.evaluate(e=>e.firstElementChild.firstElementChild.shadowRoot.activeElement.getAttribute('aria-label')),'Ampliar · Luces de septiembre');
    await p.waitForTimeout(400);
    await muro.getByRole('button',{name:'English',exact:true}).click();
    await muro.getByRole('button',{name:'Close the wall'}).waitFor();
    await p.keyboard.press('Escape');
    await muro.waitFor({state:'detached'});
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Ver como muro','el foco vuelve al botón');
    // Si las fotos no llegan, se dice y no se abre un muro vacío.
    await p.route(ALMACEN+'/**',r=>r.abort());
    await abrir.click();
    await p.locator('#gallery').getByText('No se pudo abrir el muro. Vuelve a intentarlo.').waitFor();
    assert.equal(await muro.count(),0);
    await p.unroute(ALMACEN+'/**');
  }
  await anonimo.p.getByRole('button',{name:'Votar esta foto: El último sol'}).click();
  await anonimo.p.getByLabel('Correo de tu cuenta verificada').waitFor();
  await anonimo.ctx.close();
  const vecinos=[randomUUID(),randomUUID()];
  for(const [i,quien] of vecinos.entries()){
    const v=await publico(quien),g=v.p.locator('#gallery');
    await g.getByRole('button',{name:'Votar esta foto: Mesa para compartir'}).click();
    if(!i){
      await ancho(v.p,'confirmar','#gallery');
      v.s.perder='votar';
      await g.getByRole('button',{name:'Confirmar voto'}).click();
      await g.getByText(/No se pudo completar/).waitFor();
    }
    await g.getByRole('button',{name:'Confirmar voto'}).click();
    await g.getByText('Voto guardado. Gracias.').waitFor();
    await g.getByText('Tu voto',{exact:true}).waitFor();
    assert.equal(await g.getByRole('button',{name:/Votar esta foto/}).count(),0);
    await v.ctx.close();
  }
  assert.equal((await sql('select 1 from public.accion_apoyos')).length,2);
  const autora=await publico(personas[2]),g=autora.p.locator('#gallery');
  await g.getByText('Tu foto',{exact:true}).waitFor();
  await g.getByRole('button',{name:'Retirar mi foto'}).click();
  await g.getByRole('button',{name:'Sí, retirar y borrar'}).click();
  await g.getByText('Foto retirada.').waitFor();
  assert.equal(await g.locator('img').count(),2);
  assert.equal(almacen.archivos.size,2);
  await autora.ctx.close();
  console.log('PASS AR12 · galería, dos cuentas en la misma red, voto único y retirada con borrado');

  // La mesa del jurado enseña las fotos que siguen en concurso.
  await jefe.click('Volver a la lista');
  const mesa=jefe.p.locator('.ar-mesa');
  await mesa.locator('summary').click();
  await mesa.locator('article img').nth(1).waitFor();
  assert.equal(await mesa.locator('article').count(),2);
  await medir(jefe.p,'.ar-mesa','mesa');
  for(const titulo of titulos.slice(0,2)){
    const card=mesa.locator('article',{hasText:titulo});
    await card.locator('select').selectOption(titulo===titulos[0]?'9':'7');
    await card.getByRole('textbox').fill('Luz');
    await card.getByRole('button',{name:'Guardar voto definitivo'}).click();
    await card.getByText('Voto guardado').waitFor();
  }
  await jefe.click('Actualizar');
  await jefe.p.getByRole('button',{name:/La mejor foto de la terraza/}).click();
  await jefe.click('Emitir el fallo');
  await jefe.click('Sí, emitir el fallo');
  await jefe.p.getByRole('heading',{name:'Acta del jurado'}).waitFor();
  assert.match(await jefe.p.locator('.ar-puestos li').first().textContent(),/El último sol/);
  await sql('alter table public.accion_cierres disable trigger user');
  await sql("update public.accion_cierres set fecha=fecha-interval '25 hours'");
  await jefe.click('Cargar fotos');
  await jefe.click('Fijar la favorita del público');
  await panel.getByText(/Mesa para compartir · 2 \/ 2/).waitFor();
  await jefe.idioma('en');
  await panel.getByRole('heading',{name:'Public vote'}).waitFor();
  await medir(jefe.p,'.ar-fotos','popular-en');
  await jefe.ctx.close();
  const fin=await publico(null);
  await fin.p.getByText(/Favorita del público · 2 \/ 2/).waitFor();
  await fin.p.locator('#lang').click();
  await fin.p.getByText(/Public favourite · 2 \/ 2/).waitFor();
  await ancho(fin.p,'favorita-en','#gallery');
  await fin.ctx.close();
  assert.deepEqual(errors,[]);
  console.log('PASS AR12 · jurado con fotos, mención popular aparte, ES/EN y 320/390/1200');
}finally{await b.close();server.close();deposito.close();await close()}
