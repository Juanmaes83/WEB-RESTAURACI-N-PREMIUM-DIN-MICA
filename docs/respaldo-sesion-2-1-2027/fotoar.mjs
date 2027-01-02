import {entornoAcciones} from './acc-wt/tests/support/acciones.mjs';
import {chromium} from 'playwright';
import {startServer} from './acc-wt/tests/static-server.mjs';
const {R1,owner,post,http,close}=await entornoAcciones();
for(const k of ['TEST','FICHA_TEST','PARTICIPAR_TEST','FOTOS_TEST','JUEGO_TEST','REFERIDOS_TEST'])process.env['ACCIONES_'+k]='1';
const {server,url}=await startServer(0),b=await chromium.launch(),D=process.argv[2];
for(const [tipo,titulo] of [['sorteo','Una cena para dos en San Valentín'],['promo','Martes de croquetas']])await post('crear',{datos:{tipo,titulo,locationId:'local-a',...(tipo==='sorteo'?{premio:'Menú de temporada para dos',unidades:1,suplentes:1,plazoHoras:48}:{}),bases:'x',reglas:'y',inicio:'2027-02-01T10:00+01:00',fin:'2027-02-13T23:00+01:00'}});
for(const [w,h] of [[390,844],[1366,960]]){
 const p=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<500?2:1,reducedMotion:'reduce',locale:'es-ES'})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:r.request().postDataJSON().action==='acciones-status'}}));
 await p.route('**/api/orders',async r=>{const j=await http(r.request().postDataJSON(),owner);await r.fulfill({status:j.status,json:j})});
 const base='http://localhost:'+new URL(url).port;await p.goto(base+'/');await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick);
 await p.evaluate(id=>{document.documentElement.dataset.restaurantId=id;document.querySelector('.studio-open').click()},R1);
 for(const f of ['dos-idiomas','video-platos-mp4','video-platos','video-platos-sonido','video-platos-studio','publicar-redes','publicar-redes-studio','accesos-datos','accesos-studio','studio-orden-datos','studio-orden','studio-legible'])await p.addScriptTag({url:base+'/'+f+'.js'}).catch(()=>{});
 await p.evaluate(()=>{RestaurantPublicarStudio.tab();RestaurantVideoStudio.tab()});await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo');
 await p.evaluate(async()=>(await import('/studio-acciones.mjs')).mount({token:async()=>'x',projectId:RestaurantLocal.id()}));await p.evaluate(()=>RestaurantStudioOrden.va('acciones'));
 const q=p.locator('#studio-scroll [data-panel=acciones]');await p.waitForTimeout(900);await p.screenshot({path:`${D}/lista-${w}.png`});
 await q.getByRole('button',{name:'Nueva acción'}).click();await p.waitForTimeout(600);await p.screenshot({path:`${D}/nueva-${w}.png`});
 await q.locator('[name=tipo][value=sorteo]').check();
 for(const [k,sel] of [['cuando','[name=inicio]'],['premio','[name=premio]'],['leer','[name=reglas]'],['guardar','button.ar-main']]){await q.locator(sel).last().evaluate(e=>{const s=document.getElementById('studio-scroll');s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-120});await p.waitForTimeout(300);await p.screenshot({path:`${D}/${k}-${w}.png`})}
 await q.locator('[name=tipo][value=promo]').check();await q.getByText('Crear cupón',{exact:true}).click();await q.locator('[name=codigo]').evaluate(e=>{const s=document.getElementById('studio-scroll');s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-160});await p.waitForTimeout(300);await p.screenshot({path:`${D}/cupon-${w}.png`});
}
await b.close();server.close();await close();
