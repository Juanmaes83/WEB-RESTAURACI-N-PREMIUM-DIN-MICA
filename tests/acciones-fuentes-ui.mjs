// AR16 · Traer comentarios desde Studio: caída, continuar, espera, cierre bloqueado y sin cuenta autorizada. ES/EN y tres anchos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {guion,restaurar,pagina} from './support/acciones-fuentes.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,http,quotes,sql,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FUENTES_TEST'])process.env[k]='1';
const {crear}=prepararSorteo(env);
const {server,url}=await startServer(0),b=await (MOTOR==='webkit'?webkit:chromium).launch(),errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'fuentes'});
try{
  const a=await crear([],{titulo:'Comenta y gana',suplentes:0},false),s=await studio(owner),caja=s.p.locator('.ar-fuentes');
  const dato=async k=>caja.locator('dl>div',{hasText:k}).locator('dd').textContent();
  let falla=true;
  guion({'':pagina([1,2,3,4],'dos'),dos:()=>{if(falla)throw Error('x');return pagina([4,5,6],'tres')},tres:pagina([7])});
  await s.click('Comenta y gana · local-a · Sorteo · Activa');
  await s.click('Revisar participantes');
  await caja.locator('summary').click();
  await caja.getByText('Cuenta de ensayo · Publicación de ensayo').waitFor({state:'attached'});
  await caja.locator('[name=palabra]').fill('cena');
  await medir(s.p,'.ar-fuentes','inicio');
  // Una sola pulsación lee todas las páginas que puede. La caída deja lo leído a la vista.
  await caja.getByRole('button',{name:'Traer comentarios',exact:true}).click();
  await caja.getByText('Lectura a medias').waitFor();
  await caja.getByText('La red no responde. Lo guardado se conserva.').waitFor();
  assert.deepEqual([await dato('Comentarios guardados'),await dato('Repetidos')],['4','0']);
  await s.p.getByText('Resolución bloqueada').waitFor();
  await medir(s.p,'.ar-fuentes','a-medias');
  assert.equal(await caja.locator('[name=palabra]').isDisabled(),true,'las reglas quedan fijas');
  // Salir y volver: el progreso está en el servidor.
  falla=false;
  await s.click('Recargar versión guardada');
  await s.click('Revisar participantes');
  await caja.locator('summary').click();
  await caja.getByRole('button',{name:'Continuar la lectura',exact:true}).click();
  await caja.getByText('Lectura completa').waitFor();
  assert.deepEqual([await dato('Comentarios guardados'),await dato('Repetidos'),await caja.locator('[name=palabra]').inputValue()],['7','1','cena']);
  await caja.getByText('Antes de cerrar, vuelve a traer los comentarios').waitFor();
  await medir(s.p,'.ar-fuentes','completa');
  assert.ok(s.pedidos.every(x=>!JSON.stringify(x).includes('"dos"')));
  console.log('PASS AR16 · caída, continuar tras recargar, recuento y reglas fijas');

  guion({'':{filas:[],siguiente:null,completa:false,errores:[{codigo:'limite',espera:300}]}});
  await caja.getByRole('button',{name:'Traer comentarios',exact:true}).click();
  await caja.getByText('La red pide esperar hasta').waitFor();
  await s.idioma('en');
  await caja.getByText('The network asks to wait until').waitFor();
  if(FOTOS){await caja.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));await s.p.screenshot({path:FOTOS+'/fuentes-espera-en-390.png'})}
  await s.idioma('es');
  await sql("update public.accion_lotes set espera=now()-interval '1 second' where accion_id=$1",[a.accionId]);
  guion({'':pagina([1])},{cuentas:async()=>[]});
  await s.click('Recargar versión guardada');
  await s.click('Revisar participantes');
  await caja.locator('summary').click();
  await caja.getByText('No hay ninguna cuenta autorizada para este local.').waitFor();
  await medir(s.p,'.ar-fuentes','sin-cuenta');
  assert.deepEqual(await s.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/comentario|lectura|red |cuenta/i.test(x))),[]);
  process.env.ACCIONES_FUENTES_TEST='';
  const apagado=await studio(owner,1200);
  await apagado.click('Comenta y gana · local-a · Sorteo · Activa');
  await apagado.click('Revisar participantes');
  await apagado.p.getByText('Importar CSV autorizado').waitFor();
  assert.equal(await apagado.p.locator('.ar-fuentes').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS AR16 · espera, sin cuenta autorizada, apagado, ES/EN y 320/390/1200');
}finally{restaurar();await b.close();server.close();await close()}
