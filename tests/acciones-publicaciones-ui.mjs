// AR18 · Programar desde Studio con el motor real de «Publicar en redes»: dos cuentas, subida cortada, reintento y parada. ES/EN y tres anchos.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {guion,restaurar} from './support/acciones-fuentes.mjs';
import {almacenPrueba} from './support/acciones-fotos.mjs';
import {limpiarJpeg} from '../commerce/acciones-imagen.mjs';
import {setAlmacenFactory} from '../server/commerce-http.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,http,quotes,sql,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_PUBLICAR_TEST'])process.env[k]='1';
const {crear}=prepararSorteo(env),cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
let almacen;
const deposito=createServer(async(q,r)=>{
  const partes=[];
  for await(const x of q)partes.push(x);
  if(q.method==='PUT')almacen.recibir(ALMACEN+q.url,new Uint8Array(Buffer.concat(partes)));
  r.writeHead(q.method==='OPTIONS'?204:200,cors).end();
});
await new Promise(ok=>deposito.listen(0,'127.0.0.1',ok));
const ALMACEN='http://127.0.0.1:'+deposito.address().port;
almacen=almacenPrueba(ALMACEN);setAlmacenFactory(()=>almacen);
const {server,url}=await startServer(0),b=await (MOTOR==='webkit'?webkit:chromium).launch(),errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'anuncios'});
const salidas=[];let falla=true;
guion({},{publicar:async x=>{salidas.push(x);if(falla&&x.cuenta.endsWith('-tt'))throw Object.assign(Error(),{rechazo:'formato'});return {estado:x.modo==='publicar'?'publicada':'borrador',externo:'e-'+x.clave}}});
try{
  const a=await crear([],{titulo:'La noche del bacalao'},false),s=await studio(owner),caja=s.p.locator('.ar-anuncios');
  const di=t=>caja.locator('[role=status]').getByText(t).waitFor(),boton=(n,en=caja)=>en.getByRole('button',{name:n,exact:true}).first().click();
  const fila=n=>caja.locator('.ar-cola li',{hasText:n});
  // La página del panel es simulada y Chromium la trata como externa: necesita permiso para el almacén de esta máquina.
  if(MOTOR!=='webkit')await s.ctx.grantPermissions(['local-network-access']).catch(e=>{if(!/Unknown permission/.test(e.message))throw e});   // Los navegadores anteriores no lo tienen ni lo piden.
  for(const f of ['video-platos-mp4','video-platos','video-platos-sonido','publicar-redes'])await s.p.addScriptTag({url:`${url}/${f}.js`});
  // Una foto dibujada aquí, guardada como la guarda «Publicar en redes».
  await s.p.evaluate(async ref=>{
    const R=window.PublicarRedes,c=Object.assign(document.createElement('canvas'),{width:1400,height:1400}),x=c.getContext('2d'),g=x.createRadialGradient(700,700,80,700,700,900);
    g.addColorStop(0,'#f3c14b');g.addColorStop(.5,'#c4501f');g.addColorStop(1,'#2a1a12');x.fillStyle=g;x.fillRect(0,0,1400,1400);
    const p=R.nueva({accionId:ref.accionId,accionVersion:ref.revision,finalidad:'anuncio',nombre:'La noche del bacalao',titular:'La noche del bacalao',texto:'Participa hasta el domingo.',dia:'2097-06-01',hora:'20:00',tiene:true});
    await R.guardaArchivo(p.id,await new Promise(ok=>c.toBlob(ok,'image/jpeg',.9)));await R.guarda(p);
  },a);
  await s.click('La noche del bacalao · local-a · Sorteo · Activa');
  await caja.locator('summary').click();
  await caja.getByText('Todavía no hay anuncios programados.').waitFor();
  assert.equal(await caja.locator('[name=horaAnuncio]').inputValue(),'2097-06-01T20:00');
  await boton('Programar');await di('Elige al menos una cuenta.');
  const cuenta=n=>caja.getByLabel(n);
  assert.deepEqual(await cuenta('TikTok de ensayo').locator('option').allTextContents(),['No enviar','Subir como borrador']);
  await cuenta('Instagram de ensayo').selectOption('publicar');
  await cuenta('TikTok de ensayo').selectOption('borrador');
  await boton('Programar');await di('Marca la autorización para guardar la copia.');
  await caja.locator('[name=autorizaCopia]').check();
  await medir(s.p,'.ar-anuncios','preparar');
  // La subida se corta. Nada queda programado y se puede repetir.
  let cortar=true;
  await s.p.route(ALMACEN+'/subir/**',r=>cortar&&r.request().method()==='PUT'?(cortar=false,r.abort()):r.continue());
  await boton('Programar');await di('No se pudo completar. Lo guardado se conserva.');
  assert.equal((await sql('select 1 from public.accion_publicaciones')).length,0);
  s.perder='programar';
  await boton('Programar');await di('No se pudo completar. Lo guardado se conserva.');
  await boton('Programar');await di('Anuncio programado.');
  assert.equal(await caja.locator('.ar-cola li').count(),2,'una respuesta perdida no duplica');
  // Cada red recibe su formato, sin metadatos.
  const medidas=[...almacen.archivos].filter(([k])=>!k.includes('entrada-')).map(([,v])=>{const j=limpiarJpeg(v);return j.ancho+'x'+j.alto}).sort();
  assert.deepEqual([medidas.length,new Set(medidas).size],[2,2],medidas.join());
  await boton('Enviar lo que toca ahora');await di('No toca ningún anuncio todavía.');
  await sql("update public.accion_publicaciones set turno=now()-interval '1 minute'");
  await boton('Enviar lo que toca ahora');await di('Envíos revisados.');
  await fila('Instagram de ensayo').getByText('Publicado',{exact:true}).waitFor();
  await fila('TikTok de ensayo').getByText('La red lo rechazó.').waitFor();
  await medir(s.p,'.ar-cola','cola');
  falla=false;
  await boton('Reintentar',fila('TikTok de ensayo'));
  await fila('TikTok de ensayo').getByText('Borrador subido').waitFor();
  assert.deepEqual([salidas.length,salidas.filter(x=>x.cuenta.endsWith('-ig')).length,almacen.archivos.size],[3,1,0]);
  // La marca manual es independiente.
  assert.deepEqual(await s.p.evaluate(async()=>(await window.PublicarRedes.lista()).map(p=>p.hecha)),[{}]);
  await s.idioma('en');
  await caja.getByText('It still has to be published from the network itself.').waitFor();
  if(FOTOS){await caja.locator('.ar-cola').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-160));await s.p.screenshot({path:FOTOS+'/anuncios-en-390.png'})}
  await s.idioma('es');
  assert.deepEqual(await s.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/anuncio|cuenta|programa/i.test(x))),[]);
  console.log('PASS AR18 · Studio programa dos cuentas, sobrevive a cortes, reintenta solo la fallida y no toca la marca manual');

  // Otro anuncio pendiente se detiene al cancelar la acción y se puede anular.
  await caja.locator('[name=horaAnuncio]').fill('2097-06-02T20:00');
  await cuenta('TikTok de ensayo').selectOption('');
  await boton('Programar');await di('Anuncio programado.');
  await post('cancelar',{...a,datos:{motivo:'Prueba'}});
  await sql("update public.accion_publicaciones set turno=now()-interval '1 minute' where estado='programada'");
  await boton('Enviar lo que toca ahora');await di('No se pudo completar. Lo guardado se conserva.');
  const {despachar}=await import('../server/acciones-publicacion.mjs');
  await despachar({rpc:env.rpc,almacen,restaurantId:R1,accionId:a.accionId});
  await s.click('Recargar versión guardada');
  await caja.locator('summary').click();
  await caja.getByText('La acción ha cambiado o ya no está abierta. Revisa el anuncio.').waitFor();
  assert.equal(await caja.locator('[name=horaAnuncio]').count(),0);
  await boton('Anular');await caja.getByText('Anulado').waitFor();
  assert.deepEqual([salidas.length,almacen.archivos.size],[3,0]);
  // Sin llave no hay panel, y la publicación manual sigue.
  process.env.ACCIONES_PUBLICAR_TEST='';
  await crear([],{titulo:'Manual'},false);
  const m=await studio(owner,1200);
  await m.click('Manual · local-a · Sorteo · Activa');
  await m.p.getByRole('button',{name:'Preparar publicación',exact:true}).waitFor();
  assert.equal(await m.p.locator('.ar-anuncios').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS AR18 · cancelar detiene, anular borra la copia, apagado conserva lo manual, ES/EN y 320/390/1200');
}finally{restaurar();await b.close();server.close();deposito.close();await close()}
