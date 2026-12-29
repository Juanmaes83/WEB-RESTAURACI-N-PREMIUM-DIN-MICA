// AR11 · Configurar el jurado, votar desde cocina, desempatar con motivo y entregar con AR10.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,http,quotes,sql,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST='1';
const {importar,filas,vencer}=prepararSorteo(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'jurado'});
try{
  const cocina=randomUUID();
  await sql("insert into auth.users(id,email) values ($1,'marta@example.invalid')",[cocina]);
  await sql("update auth.users set email='equipo-'||left(id::text,4)||'@example.invalid' where email is null");
  await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a','kitchen')",[R1,cocina]);
  const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo concurso',contacto:'Recepción',resolucion:'Fallo del jurado',reclamacion:'En persona'};
  const {accionId}=await post('crear',{datos:{...datosSorteo,tipo:'concurso',titulo:'Pon nombre al postre',premio:'Cena con el postre ganador',
    criterios:'Buscamos un nombre breve y propio.',suplentes:1,ficha}});

  setUserResolver(async id=>id?{id,email:id===owner?'juan@example.invalid':'marta@example.invalid',emailVerified:true}:null);
  const jefe=await studio(owner);
  await jefe.click('Pon nombre al postre · local-a · Concurso · Borrador');
  const jurado=jefe.p.locator('.ar-jurado');
  await jurado.waitFor();
  const pesos=jurado.locator('[name=peso]');
  assert.deepEqual(await pesos.evaluateAll(xs=>xs.map(x=>x.value)),['6','4']);
  await pesos.nth(1).fill('3');
  await jurado.getByText('Suma de pesos: 9 / 10').waitFor();
  await jefe.click('Añadir criterio');
  await jurado.locator('[name=criterio]').nth(2).fill('Fácil de recordar');
  await jurado.getByText('Suma de pesos: 10 / 10').waitFor();
  await jurado.getByRole('button',{name:'Quitar criterio'}).nth(2).click();
  await pesos.nth(1).fill('4');
  await jurado.getByRole('checkbox',{name:/Tú/}).check();
  await jurado.getByRole('checkbox',{name:/marta/}).check();
  await medir(jefe.p,'.ar-jurado','configurar');
  await jefe.click('Guardar borrador');
  await jefe.p.getByText('Acción guardada.').waitFor();
  await jefe.click('Activar en ensayo');
  await jefe.p.getByText('Activa',{exact:true}).waitFor();
  const [{datos}]=await sql('select datos from public.accion_versiones where accion_id=$1',[accionId]);
  assert.deepEqual(datos.jurado.miembros,[owner,cocina].sort());
  assert.deepEqual(datos.jurado.criterios.map(c=>c.peso),[6,4]);
  const [{revision,slug}]=await sql('select revision,slug from public.acciones where id=$1',[accionId]);
  const ref={accionId,revision};
  const nombres=['Nube de avellana','La última cucharada','Domingo en casa'];
  assert.equal((await importar(ref,filas(['Ana','Luis','Eva']).map((x,i)=>({...x,text:nombres[i]})),{reglas:{}})).status,200);
  await vencer(accionId);
  await jefe.click('Recargar versión guardada');
  await jefe.click('Cerrar lista definitivamente');
  await jefe.click('Sí, cerrar la lista');
  const acta=jefe.p.locator('.ar-acta');
  await acta.getByText('Faltan votos. El fallo se podrá emitir cuando estén todos.').waitFor();
  assert.equal(await acta.getByRole('button',{name:'Emitir el fallo'}).count(),0);
  await medir(jefe.p,'.ar-acta','esperando');
  console.log('PASS AR11 · Studio configura pesos y jurado, activa y cierra la lista');

  // Cocina: solo la mesa, sin nombres.
  const votar=async(s,notas)=>{
    const mesa=s.p.locator('.ar-mesa');
    await mesa.locator('summary').click();
    await mesa.locator('article').first().waitFor();
    for(const nombre of nombres){
      const card=mesa.locator('article',{hasText:nombre});
      const [x,y]=notas[nombre];
      await card.locator('select').nth(0).selectOption(String(x));
      await card.locator('select').nth(1).selectOption(String(y));
      await card.getByRole('textbox').fill('Encaja con el plato');
      if(s.antes)await s.antes(card);
      await card.getByRole('button',{name:'Guardar voto definitivo'}).click();
      if(s.despues)await s.despues(card);
      await card.getByText('Voto guardado').waitFor();
    }
    await mesa.getByText('Has terminado. El responsable emitirá el fallo.').waitFor();
    return mesa;
  };
  const marta=await studio(cocina);
  await marta.p.locator('.ar-mesa').waitFor();
  assert.equal(await marta.p.getByRole('button',{name:'Nueva acción'}).count(),0);
  let primera=true;
  marta.antes=async card=>{
    if(!primera)return;
    await card.getByText('Tu puntuación: 9,2 / 10').waitFor();
    await medir(marta.p,'.ar-mesa','mesa');
    marta.perder='evaluar';
  };
  marta.despues=async card=>{
    if(!primera)return;
    primera=false;
    await card.getByText('Sin respuesta. Repite la operación.').waitFor();
    await card.getByRole('button',{name:'Guardar voto definitivo'}).click();
  };
  const iguales={'Nube de avellana':[10,8],'La última cucharada':[10,8],'Domingo en casa':[4,5]};
  const mesa=await votar(marta,iguales);
  assert.ok(!/Ana|Luis|Eva/.test(await mesa.textContent()));
  assert.equal((await sql('select 1 from public.accion_votos')).length,3,'una respuesta perdida no duplica el voto');
  await marta.idioma('en');
  await mesa.getByText('You are done. The manager will issue the decision.').waitFor();
  await medir(marta.p,'.ar-mesa','votada-en');
  await marta.ctx.close();

  // El responsable también es jurado. Con los votos empatados debe decidir con motivo.
  await jefe.click('Volver a la lista');
  await votar(jefe,{'Nube de avellana':[8,6],'La última cucharada':[8,6],'Domingo en casa':[5,5]});
  await jefe.click('Actualizar');
  await jefe.p.getByRole('button',{name:/Pon nombre al postre/}).click();
  await acta.getByRole('button',{name:'Emitir el fallo'}).click();
  assert.ok(await acta.getByRole('button',{name:'Volver',exact:true}).evaluate(e=>e===document.activeElement));
  await jefe.click('Sí, emitir el fallo');
  await acta.getByText(/Hay un empate que afecta al resultado/).waitFor();
  assert.equal(await acta.locator('article').count(),2);
  assert.equal(await acta.getByText(/8,2 \/ 10/).count(),2);
  await jefe.click('Decidir y emitir el fallo');
  await acta.getByText('Cada puesto debe ser distinto y hace falta un motivo.').waitFor();
  await acta.locator('article',{hasText:'La última cucharada'}).locator('select').selectOption({value:'0'});
  await acta.locator('article',{hasText:'Nube de avellana'}).locator('select').selectOption({value:'1'});
  await acta.getByRole('textbox').fill('Se recuerda mejor en la carta');
  await medir(jefe.p,'.ar-fallo','empate');
  jefe.perder='fallar';
  await jefe.click('Decidir y emitir el fallo');
  await acta.getByText('Sin respuesta. Repite la operación.').waitFor();
  await jefe.click('Decidir y emitir el fallo');
  await acta.getByRole('heading',{name:'Acta del jurado'}).waitFor();
  assert.equal((await sql('select 1 from public.accion_resoluciones')).length,1);
  const puestos=await acta.locator('.ar-puestos li').allTextContents();
  assert.ok(/La última cucharada.*8,2 \/ 10/.test(puestos[0])&&/Nube de avellana.*8,2 \/ 10/.test(puestos[1]));
  await acta.getByText('Datos de comprobación').click();
  await acta.getByText(/Se recuerda mejor en la carta/).waitFor();
  await acta.getByText(/Originalidad 60 %/).waitFor();
  await medir(jefe.p,'.ar-acta','acta');
  assert.equal(await jefe.p.locator('.ar-premio').count(),1,'el premio pasa a la entrega de AR10');
  await jefe.idioma('en');
  await acta.getByRole('heading',{name:'Jury record'}).waitFor();
  await medir(jefe.p,'.ar-acta','acta-en');
  await jefe.ctx.close();
  console.log('PASS AR11 · voto sin nombres, respuesta perdida, empate motivado, acta y premio');

  // Bases públicas: pesos y número de personas, sin decir quiénes son.
  const ctx=await b.newContext({viewport:{width:390,height:844},locale:'es-ES'}),p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/api/**',async route=>route.fulfill({json:await quotes(route.request().postDataJSON())}));
  await p.goto(url+rutaFicha(R1,slug,{source:'web',content:'qr'}));
  await p.getByText('Originalidad · 60 %').waitFor();
  await p.getByText('Personas en el jurado · 2').waitFor();
  assert.ok(!/marta|juan@|example/.test(await p.content()));
  await p.getByText('Criterios del jurado').scrollIntoViewIfNeeded();
  if(FOTOS)await p.screenshot({path:FOTOS+'/jurado-bases-390.png'});
  await ctx.close();
  assert.deepEqual(errors,[]);
  console.log('PASS AR11 · bases públicas, ES/EN y 320/390/1200');
}finally{await b.close();server.close();await close()}
