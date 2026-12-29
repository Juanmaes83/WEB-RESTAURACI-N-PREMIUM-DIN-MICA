// Studio real con sesión y transporte simulados. Sin cuentas ni anuncios externos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const browser=await (process.env.MOTOR==='webkit'?webkit:chromium).launch();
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
  const base='http://localhost:'+new URL(url).port;
  await p.goto(base+'/');
  await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick);
  await p.evaluate(()=>document.querySelector('.studio-open').click());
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
  await open('redes');
  assert.equal(await panel.isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS Acciones · apagado, sesión, calendario, vídeo, doble montaje, 320 px y traducción');
}finally{await browser.close();server.close()}
