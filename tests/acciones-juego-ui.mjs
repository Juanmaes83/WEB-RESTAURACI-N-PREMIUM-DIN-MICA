// AR15 · Cuestionario, ruleta y rasca en la página pública y en Studio. ES/EN, teclado, movimiento reducido y tres anchos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararJuego,cuestionario} from './support/acciones-juego.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {datosSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,http,quotes,sql,rpc,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_REFERIDOS_TEST','ACCIONES_JUEGO_TEST'])process.env[k]='1';
const {persona,crear,entrar}=await prepararJuego(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'juego'});
async function publico(a,quien,{locale='es-ES',reducedMotion='reduce',azar}={}){
  const ctx=await b.newContext({locale,viewport:{width:390,height:844},reducedMotion,...(FOTOS&&reducedMotion!=='reduce'?{recordVideo:{dir:FOTOS,size:{width:390,height:844}}}:{})}),p=await ctx.newPage(),s={ctx,p,perder:'',envios:[]};
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(q=>sessionStorage.setItem('rs-customer-session',q),quien);
  await p.route('**/api/**',async r=>{
    const body=r.request().postDataJSON();
    s.envios.push(body);
    // El entero lo fija la prueba para saber qué premio sale. En la aplicación lo genera el servidor.
    const json=body.action==='acciones-ficha'?await quotes(body):azar!=null&&body.paso==='jugar'?await rpc('acciones_jugar',{p_restaurant:R1,p_slug:a.slug,p_user:quien,p_azar:azar}):
      await http(body,r.request().headers().authorization?.replace('Bearer ',''));
    if(s.perder&&s.perder===body.paso){s.perder='';return r.abort()}
    return r.fulfill({status:json.status,json});
  });
  await p.goto(url+rutaFicha(R1,a.slug,{source:'web',content:'qr'}));
  await p.locator('article').waitFor();
  s.box=p.locator('#game');
  s.click=(name,box=s.box)=>box.getByRole('button',{name,exact:true}).click();
  return s;
}
async function anchos(s,selector,nombre){
  const box=s.p.locator(selector);
  for(const width of [320,390,1200]){
    await s.p.setViewportSize({width,height:844});
    // El ancho nuevo puede tardar un instante. Un desborde que dure falla y dice qué elemento es.
    await s.p.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,null,{timeout:3000}).catch(async()=>assert.fail(nombre+width+' '+
      await s.p.evaluate(()=>JSON.stringify([innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.tagName+'#'+e.id).slice(0,12)]))));
    for(const alto of await box.locator(':is(button,input:not([type=radio],[type=checkbox]),label.accept)').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().height)))assert.ok(alto>=43.9,nombre+width+' '+alto);
    if(FOTOS){
      await box.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
      await s.p.screenshot({path:`${FOTOS}/juego-${nombre}-${width}.png`});
    }
  }
  await s.p.setViewportSize({width:390,height:844});
}
const foco=(s,x)=>s.p.waitForFunction(x=>document.activeElement?.matches(x),x);
try{
  // Studio: configurar la ruleta y activarla.
  const {accionId}=await post('crear',{datos:{...datosSorteo,titulo:'La ruleta del café',ficha}}),jefe=await studio(owner);
  await jefe.click('La ruleta del café · local-a · Sorteo · Borrador');
  const campo=n=>jefe.p.locator(`[name=${n}]`);
  await campo('juego').selectOption('cuestionario');
  await campo('preguntaTexto').fill('¿Qué lleva el alioli?');
  await campo('preguntaOpciones').fill('Ajo y aceite\nMayonesa');
  await jefe.click('Añadir pregunta');
  assert.equal(await campo('preguntaTexto').count(),2);
  assert.equal(await campo('preguntaTexto').nth(1).evaluate(e=>e===document.activeElement),true);
  await medir(jefe.p,'fieldset:has(> label > [name=juego])','cuestionario-studio');
  await campo('juego').selectOption('ruleta');
  assert.equal(await campo('unidades').isVisible(),false);
  await campo('jugadas').fill('10');
  await campo('premioNombre').fill('Café de especialidad');
  await campo('premioUnidades').fill('3');
  await jefe.click('Añadir premio');
  await campo('premioNombre').nth(1).fill('Postre de la casa');
  await campo('premioUnidades').nth(1).fill('2');
  await medir(jefe.p,'fieldset:has(> label > [name=juego])','ruleta-studio');
  await jefe.click('Guardar borrador');
  await jefe.p.getByText('Acción guardada.').waitFor();
  assert.deepEqual([await campo('juego').inputValue(),await campo('jugadas').inputValue(),await campo('premioNombre').nth(1).inputValue()],['ruleta','10','Postre de la casa']);
  await jefe.click('Activar en ensayo');
  await jefe.p.getByText('Activa',{exact:true}).waitFor();
  assert.equal(await jefe.p.locator('.ar-acta').count(),0,'sin cierre ni sorteo posterior');
  const [{slug,revision}]=await sql('select slug,revision from public.acciones where id=$1',[accionId]),a={accionId,slug,revision};

  // Ruleta con movimiento reducido: una respuesta perdida no gasta otra jugada y no hay giro.
  const ana=await persona(),web=await publico(a,ana,{azar:'0'});
  await web.box.getByText('10 jugadas y estos premios').waitFor();
  await web.p.locator('#entry input[type=checkbox]').check();
  assert.equal(await web.p.locator('#entry textarea').count(),0);
  await web.p.locator('#entry button[type=submit]').click();
  await web.p.locator('#entry').getByText('Ya puedes jugar más arriba.').waitFor();
  await web.click('Preparar mi jugada');
  await web.box.getByRole('button',{name:'Girar la ruleta'}).waitFor();
  await anchos(web,'#game','ruleta');
  web.perder='jugar';
  await web.click('Girar la ruleta');
  await web.box.getByText('No se pudo confirmar. Repite: tu jugada no cambia.').waitFor();
  await web.click('Girar la ruleta');
  await web.box.locator('output',{hasText:'Has ganado: Café de especialidad'}).waitFor();
  await foco(web,'#game output');
  assert.equal(await web.p.evaluate(()=>document.getAnimations().filter(x=>x.playState==='running').length),0,'sin giro');
  assert.equal((await sql('select 1 from public.accion_jugadas where accion_id=$1',[accionId])).length,1);
  // El tramo que queda bajo la marca es el del premio.
  const tramo=s=>s.p.evaluate(()=>{const r=document.querySelector('.wheel').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.2;
    return [...document.querySelectorAll('.disc text')].map(t=>{const q=t.getBoundingClientRect();return [t.textContent,Math.hypot(q.left+q.width/2-x,q.top+q.height/2-y)]}).sort((a,b)=>a[1]-b[1])[0][0]});
  assert.equal(await tramo(web),'Café de especialidad');
  await anchos(web,'#game','ruleta-premio');
  await web.p.locator('#prize').waitFor();

  // Con movimiento, el giro acaba en el resultado que ya estaba guardado.
  const luis=await persona();
  await entrar(a,luis,{jugar:true});
  const gira=await publico(a,luis,{reducedMotion:'no-preference',azar:'8'});
  await gira.click('Preparar mi jugada');
  await gira.click('Girar la ruleta');
  await gira.p.waitForFunction(()=>document.querySelector('.disc')?.getAnimations().length===1);
  assert.equal(await gira.box.locator('output').count(),0,'el resultado se lee al terminar');
  assert.equal((await sql('select premio from public.accion_jugadas where accion_id=$1 and numero=2',[accionId]))[0].premio,null);
  await gira.box.getByText('Esta vez no ha tocado. Gracias por jugar.').waitFor();
  await foco(gira,'#game output');
  assert.equal(await tramo(gira),'Sin premio');
  if(FOTOS)await gira.p.screenshot({path:FOTOS+'/juego-sin-premio-390.png'});
  await gira.ctx.close();
  console.log('PASS AR15 · ruleta: respuesta perdida, resultado guardado antes del giro, foco y movimiento reducido');

  // Rasca: con el dedo o con el botón, y en inglés.
  const r=await crear({modo:'rasca',jugadas:4,premios:[{nombre:'Croquetas',unidades:2}]},{titulo:'Rasca y prueba'}),[eva,leo]=[await persona(),await persona()];
  for(const x of [eva,leo])await entrar(r,x,{jugar:true});
  const rasca=await publico(r,eva,{reducedMotion:'no-preference',azar:'0'});
  await rasca.click('Preparar mi jugada');
  await rasca.click('Abrir mi rasca');
  await rasca.box.locator('canvas').waitFor();
  await foco(rasca,'#game .plain');
  await rasca.box.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
  const q=await rasca.box.locator('canvas').boundingBox(),mover=async(x,y)=>rasca.p.mouse.move(q.x+q.width*x,q.y+q.height*y,{steps:12});
  await mover(.05,.3);await rasca.p.mouse.down();await mover(.8,.3);
  if(FOTOS)await rasca.p.screenshot({path:FOTOS+'/juego-rasca-390.png'});
  await mover(.95,.55);await mover(.05,.6);await mover(.95,.8);
  await rasca.box.locator('output',{hasText:'Has ganado: Croquetas'}).waitFor();
  await rasca.p.mouse.up();
  await rasca.ctx.close();
  const boton=await publico(r,leo,{reducedMotion:'no-preference',locale:'en-GB',azar:'2'});
  await boton.click('Get my play ready');
  await boton.click('Open my scratch card');
  await foco(boton,'#game .plain');
  await anchos(boton,'#game','rasca-en');
  await foco(boton,'#game .plain');
  await boton.p.keyboard.press('Enter');
  await boton.box.getByText('No prize this time. Thank you for playing.').waitFor();
  await boton.ctx.close();
  const otra=await publico(r,eva);
  await otra.click('Preparar mi jugada');
  await otra.box.locator('output',{hasText:'Has ganado: Croquetas'}).waitFor();
  await otra.ctx.close();
  console.log('PASS AR15 · rasca con puntero, teclado, inglés y vuelta posterior');

  // Cuestionario.
  const c=await crear(cuestionario,{titulo:'¿Conoces la casa?'}),sabe=await persona(),falla=await persona(),uno=await publico(c,sabe);
  await uno.p.getByText('al menos 2 de 3.').waitFor();
  const elegir=async(s,xs)=>{for(const [i,n] of xs.entries())await s.p.locator(`[name=pregunta-${i}]`).nth(n).check();await s.p.locator('#entry input[type=checkbox]').check()};
  await elegir(uno,[0,1,1]);
  assert.equal(await uno.p.getByRole('radiogroup').count(),3);
  assert.equal(await uno.p.getByRole('radiogroup',{name:'¿Qué lleva el alioli?'}).count(),await uno.p.getByText('¿Qué lleva el alioli?',{exact:true}).count());
  await anchos(uno,'#entry','cuestionario');
  await uno.p.locator('#entry button[type=submit]').click();
  await uno.p.locator('#entry').getByText('Aciertos: 2 / 3. Entras en el sorteo.').waitFor();
  const dos=await publico(c,falla);
  await elegir(dos,[1,0,1]);
  await dos.p.locator('#entry button[type=submit]').click();
  await dos.p.locator('#entry').getByText('Aciertos: 0 / 3. No llega al mínimo de 2').waitFor();
  assert.ok(!JSON.stringify(await quotes({action:'acciones-ficha',restaurantId:R1,slug:c.slug})).includes('correcta'));

  // Terminado el plazo y sin sesión, quien ganó todavía puede entrar a por su código.
  await env.sql("update public.acciones set inicio=now()-interval '2 hours',fin=now()-interval '1 hour',datos=datos||jsonb_build_object('inicio',to_char(now()-interval '2 hours','YYYY-MM-DD\"T\"HH24:MI:SS+00:00'),'fin',to_char(now()-interval '1 hour','YYYY-MM-DD\"T\"HH24:MI:SS+00:00')) where id=$1",[r.accionId]);
  await env.sql('update public.accion_versiones v set datos=a.datos from public.acciones a where a.id=v.accion_id and a.id=$1',[r.accionId]);
  const fuera=await publico(r,'');
  await fuera.p.locator('#prize input[type=email]').waitFor();
  assert.equal(await fuera.box.isVisible(),false);
  await fuera.ctx.close();

  // Studio lee las existencias sin nombres.
  await jefe.click('Recargar versión guardada');
  await jefe.p.locator('.ar-premios').getByText('Café de especialidad').first().waitFor();
  assert.equal(await jefe.p.getByRole('button',{name:'Cancelar acción',exact:true}).count(),0);
  await jefe.click('Ver resultados');
  const informe=jefe.p.locator('.ar-informe'),cifra=async k=>informe.locator('dl>div',{hasText:k}).locator('dd').textContent();
  await informe.getByText('Jugadas hechas').waitFor();
  assert.deepEqual([await cifra('Jugadas hechas'),await cifra('Jugadas libres'),await cifra('Premios que quedan')],['2','8','4']);
  await informe.getByText('2 / 3',{exact:true}).waitFor();
  await informe.getByRole('heading',{name:'Jugadas'}).evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));
  if(FOTOS)await jefe.p.screenshot({path:FOTOS+'/juego-informe.png'});
  await jefe.idioma('en');
  await informe.getByText('Plays made').waitFor();
  assert.deepEqual(await jefe.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/jugada|cuestionario|ruleta|rasca|acierto|premio/i.test(x))),[]);
  assert.deepEqual(errors,[]);
  console.log('PASS AR15 · cuestionario, Studio, existencias y 320/390/1200');
}finally{await b.close();server.close();await close()}
