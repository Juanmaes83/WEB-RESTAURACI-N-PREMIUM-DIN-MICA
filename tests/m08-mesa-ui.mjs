/* M08 · Pantalla de mesa (mesa.html + mesa-screen.mjs) y panel del personal (studio-table-calls.mjs).
     node tests/m08-mesa-ui.mjs
   Chromium en escritorio y móvil con /api/quotes simulado que se comporta como la base (un aviso por tipo). */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {describe,minutes} from '../mesa-screen.mjs';
import {sortOpen,daySummary,ago} from '../studio-table-calls.mjs';
import {resolveQr} from '../qr-landing.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',C='a000000000000001';

await ok('textos · aviso nuevo, repetido con espera, ya enviado al refrescar, reiterado y en camino',()=>{
  assert.match(describe('camarero',{fresh:true,status:'enviado'}),/Aviso enviado/);
  assert.equal(describe('cuenta',{fresh:false,repeat:true,status:'enviado',waitingSeconds:130}),'Ya está pedido: llevas 2 minutos esperando.');
  assert.match(describe('cuenta',{fresh:false,repeat:false,status:'enviado',waitingSeconds:130}),/^Aviso enviado hace 2 minutos/);
  assert.match(describe('camarero',{fresh:false,repeat:true,status:'enviado',waitingSeconds:200,reminded:true}),/vuelto a avisar/);
  assert.match(describe('cuenta',{status:'en_camino'}),/te traen la cuenta/);
  assert.equal(minutes(30),'menos de un minuto');assert.equal(minutes(61),'1 minuto');
});
await ok('salto del QR · el destino «mesa» se sigue solo si lleva un código bien formado',async()=>{
  const loc=search=>{const l={search,to:null,replace(u){l.to=u}};return l};
  const f=url=>async()=>({ok:true,json:async()=>({ok:true,projectId:R,url})});
  let l=loc(`?c=${C}&r=${R}`);await resolveQr({loc:l,msg:null,fetchImpl:f(`/mesa.html?r=${R}&c=${C}`)});assert.equal(l.to,`/mesa.html?r=${R}&c=${C}`);
  l=loc(`?c=${C}&r=${R}`);await resolveQr({loc:l,msg:null,fetchImpl:f(`/mesa.html?r=${R}&c=../x`)});assert.equal(l.to,`/?restaurantSite=${R}&carta=lectura`);
});
await ok('panel · reiterados primero, después los más antiguos; mediana de respuesta del día',()=>{
  const t=m=>new Date(Date.UTC(2026,11,22,12,m)).toISOString();
  const rows=[
    {id:1,code:'a',kind:'camarero',status:'enviado',created_at:t(10)},
    {id:2,code:'b',kind:'cuenta',status:'enviado',created_at:t(12),reminded_at:t(16)},
    {id:3,code:'a',kind:'cuenta',status:'atendido',created_at:t(0),on_way_at:t(2),done_at:t(5)},
    {id:4,code:'b',kind:'cuenta',status:'atendido',created_at:t(0),done_at:t(6),on_way_at:t(6),reminded_at:t(4)},
    {id:5,code:'a',kind:'camarero',status:'atendido',created_at:t(0),on_way_at:t(1),done_at:t(1)}];
  assert.deepEqual(sortOpen(rows).map(r=>r.id),[2,1]);
  const s=daySummary(rows,{a:'Mesa 1',b:'Terraza'});
  assert.deepEqual(s.byKind.map(k=>[k.kind,k.count,k.median]),[['camarero',1,60],['cuenta',2,240]]);
  assert.deepEqual(s.byTable.map(t=>[t.label,t.median]),[['Terraza',360],['Mesa 1',90]]);
  assert.equal(s.reminded,1);assert.equal(ago(59),'menos de 1 min');assert.equal(ago(240),'4 min');
});

const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  for(const [label,opts] of [['escritorio',{viewport:{width:1280,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const ctx=await browser.newContext(opts);const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const calls={};let posts=0;
    await page.route('**/api/quotes',async route=>{
      const b=JSON.parse(route.request().postData());
      /* los juegos de la espera (lote E) preguntan si están despiertos; aquí, dormidos */
      if(b.action==='sala-status'||b.action==='marca-status')return route.fulfill({json:{ok:true,enabled:false}});posts++;
      assert.equal(b.restaurantId,R);assert.equal(b.code,C);
      if(b.action==='table')return route.fulfill({status:200,contentType:'application/json',
        body:JSON.stringify({ok:true,label:'Mesa 1',calls:Object.entries(calls).map(([kind,c])=>({kind,status:c.status,waitingSeconds:c.wait}))})});
      const had=calls[b.kind];if(!had)calls[b.kind]={status:'enviado',wait:0};else had.wait+=200;
      return route.fulfill({status:had?200:201,contentType:'application/json',body:JSON.stringify({ok:true,label:'Mesa 1',
        call:{kind:b.kind,status:calls[b.kind].status,fresh:!had,reminded:!!had&&calls[b.kind].wait>=180,waitingSeconds:calls[b.kind].wait}})});
    });
    await page.goto(`${BASE}/mesa.html?r=${R}&c=${C}`);
    await page.getByRole('heading',{name:'Mesa 1'}).waitFor();
    await page.getByRole('button',{name:'Llamar al camarero'}).click();
    await page.locator('[data-note=camarero]').filter({hasText:'Aviso enviado'}).waitFor();
    await page.getByRole('button',{name:'Llamar al camarero'}).click();
    await page.locator('[data-note=camarero]').filter({hasText:'Ya está pedido'}).waitFor();
    await ok(`mesa ${label} · un aviso; la segunda pulsación recuerda la espera y lo reitera`,async()=>{
      assert.match(await page.textContent('[data-note=camarero]'),/llevas 3 minutos esperando\. Lo hemos vuelto a avisar/);
      assert.equal(Object.keys(calls).length,1);assert.deepEqual(errors,[]);
    });
    calls.camarero.status='en_camino';
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await page.locator('[data-note=camarero]').filter({hasText:'En camino'}).waitFor();
    await ok(`mesa ${label} · el cliente ve «En camino» cuando el personal lo marca`,async()=>{
      assert.match(await page.textContent('[data-note=camarero]'),/el camarero viene a la mesa/);
    });
    await ok(`mesa ${label} · enlaces a la carta y a opinar del mismo local, sin desbordar`,async()=>{
      assert.equal(await page.getAttribute('.menu','href'),`/?restaurantSite=${R}&carta=lectura`);
      assert.equal(await page.getAttribute('.opinion','href'),`/opinion.html?r=${R}`);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    });
    await page.goto(`${BASE}/mesa.html?r=${R}&c=../../x`);
    await ok(`mesa ${label} · código no válido: aviso y sin llamadas`,async()=>{
      const before=posts;assert.match(await page.textContent('#app'),/no es válido/);assert.equal(posts,before);
    });
    await ctx.close();
  }

  await ok('mesa dormida · con el interruptor apagado (404 qr) va a la carta del local, sin botones de llamada',async()=>{
    const ctx=await browser.newContext({viewport:{width:390,height:800}});const page=await ctx.newPage();
    const errs=[];page.on('pageerror',e=>errs.push(e.message));
    const sent=[];
    await page.route('**/api/quotes',async route=>{const b=JSON.parse(route.request().postData());/* la marca del local (C17) pregunta si está despierta; aquí, dormida */if(b.action==='marca-status')return route.fulfill({json:{ok:true,enabled:false}});sent.push(b);
      await route.fulfill({status:404,contentType:'application/json',body:JSON.stringify({status:404,ok:false,reason:'qr'})})});
    await page.route('**/?restaurantSite=**',route=>route.fulfill({status:200,contentType:'text/html',body:'<p>carta</p>'}));
    await page.goto(`${BASE}/mesa.html?r=${R}&c=${C}`);
    await page.waitForURL(/restaurantSite=.*carta=lectura/);
    assert.equal(new URL(page.url()).searchParams.get('restaurantSite'),R);
    assert.deepEqual(sent.map(s=>s.action),['table']);
    assert.deepEqual(errs,[]);
    await ctx.close();
  });

  /* Muse: respuesta diferida. Mientras el servidor no contesta no hay botones; dormida, nunca llegan a pintarse */
  for(const [label,reply,expect] of [
    ['dormida (404 qr)',{status:404,body:{status:404,ok:false,reason:'qr'}},'asleep'],
    ['encendida',{status:200,body:{ok:true,label:'Mesa 7',calls:[]}},'ready'],
    ['error del servidor',{status:500,body:{ok:false}},'off']]){
    await ok(`mesa · respuesta diferida, ${label}: ningún botón de llamada antes de confirmar`,async()=>{
      const ctx=await browser.newContext({viewport:{width:390,height:800}});const page=await ctx.newPage();
      const errs=[];page.on('pageerror',e=>errs.push(e.message));
      let release;const gate=new Promise(r=>release=r);
      await page.route('**/api/quotes',async route=>{await gate;await route.fulfill({status:reply.status,contentType:'application/json',body:JSON.stringify(reply.body)})});
      await page.route('**/?restaurantSite=**',route=>route.fulfill({status:200,contentType:'text/html',body:'<p>carta</p>'}));
      /* cualquier botón de llamada que llegue a existir, aunque sea un instante, queda anotado */
      await page.addInitScript(()=>{window.__seen=[];new MutationObserver(()=>{for(const b of document.querySelectorAll('button[data-call]'))if(!window.__seen.includes(b.dataset.call))window.__seen.push(b.dataset.call)}).observe(document,{childList:true,subtree:true})});
      await page.goto(`${BASE}/mesa.html?r=${R}&c=${C}`);
      await page.waitForFunction(()=>document.documentElement.dataset.mesa==='checking');
      await page.waitForTimeout(600);
      assert.equal(await page.locator('button').count(),0);
      assert.match(await page.textContent('#app'),/Cargando/);
      assert.deepEqual(await page.evaluate(()=>window.__seen),[]);
      if(expect==='asleep'){
        /* antes de salir hacia la carta se mira el estado: nunca hubo botones */
        await page.evaluate(()=>{addEventListener('beforeunload',()=>sessionStorage.setItem('seen',JSON.stringify(window.__seen)))});
        release();
        await page.waitForURL(/restaurantSite=.*carta=lectura/);
        assert.equal(await page.evaluate(()=>sessionStorage.getItem('seen')),'[]');
      }else{
        release();
        await page.waitForFunction(e=>document.documentElement.dataset.mesa===e,expect);
        if(expect==='ready'){assert.equal(await page.locator('button[data-call]').count(),2);assert.equal(await page.textContent('h1'),'Mesa 7')}
        else{assert.equal(await page.locator('button[data-call]').count(),0);assert.match(await page.textContent('#app'),/No se pudo abrir la mesa/);
          assert.equal(await page.getByRole('button',{name:'Volver a intentarlo'}).count(),1)}
      }
      assert.deepEqual(errs,[]);await ctx.close();
    });
  }

  /* panel del personal con una «base» en memoria que imita PostgREST */
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${BASE}/mesa.html?r=x&c=y`);
  await page.evaluate(async ({R})=>{
    const now=Date.now(),iso=m=>new Date(now-m*60000).toISOString();
    const db={calls:[
      {id:1,code:'a000000000000001',kind:'camarero',status:'enviado',created_at:iso(2),reminded_at:null,on_way_at:null,done_at:null},
      {id:2,code:'a000000000000002',kind:'cuenta',status:'enviado',created_at:iso(5),reminded_at:iso(1),on_way_at:null,done_at:null}],
      codes:[{code:'a000000000000001',label:'Mesa 1'},{code:'a000000000000002',label:'Terraza 2'}],log:[]};
    window.__db=db;
    const request=async(path,{method='GET',body}={})=>{
      db.log.push({path,method,body});
      if(path.startsWith('/rest/v1/restaurant_table_calls')){
        if(method==='PATCH'){const id=Number(path.match(/id=eq\.(\d+)/)[1]);const c=db.calls.find(x=>x.id===id);
          const t=new Date().toISOString();if(body.status==='en_camino')c.on_way_at=t;if(body.status==='atendido'){c.done_at=t;c.on_way_at??=t}c.status=body.status;return}
        return db.calls.map(x=>({...x}));
      }
      if(path.startsWith('/rest/v1/restaurant_qr_codes'))return db.codes;
      throw new Error(path);
    };
    const panel=document.createElement('div');document.body.replaceChildren(panel);
    const m=await import('/studio-table-calls.mjs');window.__p=m.mount(panel,{request,projectId:R,poll:60000});
  },{R});
  const box=page.locator('[data-table-calls]');
  await box.locator('[data-call]').first().waitFor();
  await ok('panel · avisos abiertos, el reiterado primero, con espera',async()=>{
    const order=await box.locator('[data-call]').evaluateAll(ls=>ls.map(l=>l.dataset.call));
    assert.deepEqual(order,['2','1']);
    assert.match(await box.locator('[data-call="2"]').innerText(),/Terraza 2 · Pide la cuenta · hace 5 min · Reiterado/);
  });
  await box.locator('[data-call="1"]').getByRole('button',{name:'En camino'}).click();
  await box.locator('[data-call="1"][data-status=en_camino]').waitFor();
  await box.locator('[data-call="1"]').getByRole('button',{name:'Atendido'}).click();
  await box.locator('[data-call="1"]').waitFor({state:'detached'});
  await ok('panel · «En camino» y «Atendido» guardan el estado; atendido sale de la lista y suma al día',async()=>{
    const patches=await page.evaluate(()=>window.__db.log.filter(l=>l.method==='PATCH').map(l=>[l.path,l.body.status]));
    assert.deepEqual(patches,[['/rest/v1/restaurant_table_calls?id=eq.1','en_camino'],['/rest/v1/restaurant_table_calls?id=eq.1','atendido']]);
    assert.match(await box.locator('tr[data-kind=camarero]').innerText(),/Llama al camarero\s+1\s+/);
    assert.equal(await box.locator('tr[data-table=a000000000000001]').count(),1);
    const q=await page.evaluate(()=>window.__db.log.find(l=>l.path.includes('table_calls')&&l.method==='GET').path);
    assert.match(q,/or=\(status\.neq\.atendido,created_at\.gte\.\d{4}-/);
    assert.deepEqual(errors,[]);
  });
  await ok('panel · sin tablas en el entorno: aviso y Studio sigue',async()=>{
    const t=await page.evaluate(async ()=>{const p=document.createElement('div');document.body.append(p);
      const m=await import('/studio-table-calls.mjs');m.mount(p,{request:async()=>{throw new Error('404')},projectId:'x'});
      await new Promise(r=>setTimeout(r,100));return p.textContent});
    assert.match(t,/aún no están activados/);
  });
  await ctx.close();
}finally{await browser.close();server.close()}
console.log(`M08_MESA_UI_PASS ${n}`);
