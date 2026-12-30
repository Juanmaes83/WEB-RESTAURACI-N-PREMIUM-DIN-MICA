/* M03 · QR de mesa: página de salto (q.html + qr-landing.mjs) y panel de Studio (studio-qr.mjs).
     node tests/m03-qr-ui.mjs
   1 · salto: destino propio del mismo local; cualquier fallo, tiempo agotado, destino ajeno o código
       raro → la carta del local; local no válido → aviso, sin salto;
   2 · q.html en Chromium (escritorio y móvil) salta de verdad y no deja el salto en el historial;
   3 · panel: crear mesa, destino del local y de una mesa, escaneos de 30 días, QR descargable, sin borrar. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {resolveQr,cartaUrl} from '../qr-landing.mjs';
import {countScans,printedUrl,enabled} from '../studio-qr.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',OTHER='22222222-3333-4444-8555-666666666666',C='a1b2c3d4e5f60718';
const loc=search=>{const l={search,to:null,replace(u){l.to=u}};return l};
const reply=(status,body)=>async()=>({ok:status<400,status,json:async()=>body});
const msg={textContent:''};

await ok('salto · destino propio del mismo local',async()=>{
  const l=loc(`?c=${C}&r=${R}`);
  const r=await resolveQr({loc:l,msg,fetchImpl:reply(200,{ok:true,projectId:R,url:`/opinion.html?r=${R}`})});
  assert.equal(l.to,`/opinion.html?r=${R}`);assert.equal(r.reason,'ok');
});
await ok('salto · fallos y respuestas raras → la carta del local',async()=>{
  const cases=[
    reply(503,{ok:false,reason:'compra desactivada'}),
    reply(502,{ok:false,reason:'retry'}),
    reply(404,{ok:false,reason:'unknown'}),
    reply(200,{ok:true,projectId:OTHER,url:`/opinion.html?r=${OTHER}`}),
    reply(200,{ok:true,projectId:R,url:'https://phishing.example/'}),
    reply(200,{ok:true,projectId:R,url:`//phishing.example/?r=${R}`}),
    async()=>{throw new Error('red')}
  ];
  for(const f of cases){const l=loc(`?c=${C}&r=${R}`);await resolveQr({loc:l,msg,fetchImpl:f});assert.equal(l.to,cartaUrl(R))}
});
await ok('salto · tiempo agotado → la carta',async()=>{
  const l=loc(`?c=${C}&r=${R}`);
  const hang=(u,o)=>new Promise((_,ko)=>o.signal.addEventListener('abort',()=>ko(new Error('abort'))));
  const r=await resolveQr({loc:l,msg,fetchImpl:hang,timeout:50});
  assert.equal(l.to,cartaUrl(R));assert.equal(r.reason,'network');
});
await ok('salto · código mal formado → la carta sin preguntar; local no válido → aviso sin salto',async()=>{
  let asked=0;const f=async()=>{asked++;return {ok:true,json:async()=>({})}};
  const l=loc(`?c=MAL&r=${R}`);await resolveQr({loc:l,msg,fetchImpl:f});assert.equal(l.to,cartaUrl(R));assert.equal(asked,0);
  const m={textContent:''},l2=loc(`?c=${C}&r=nope`);await resolveQr({loc:l2,msg:m,fetchImpl:f});
  assert.equal(l2.to,null);assert.match(m.textContent,/no es válido/);
});
await ok('panel · dormido: solo con enabled:true del servidor; error, apagado o Producción → sin panel',async()=>{
  const sent=[];const f=(status,body)=>async(u,o)=>{sent.push([u,JSON.parse(o.body)]);return {ok:status<300,json:async()=>body}};
  assert.equal(await enabled({projectId:R,fetchImpl:f(200,{ok:true,enabled:true})}),true);
  assert.deepEqual(sent[0],['/api/quotes',{restaurantId:R,action:'qr-status'}]);
  assert.equal(await enabled({projectId:R,fetchImpl:f(200,{ok:true,enabled:false})}),false);
  assert.equal(await enabled({projectId:R,fetchImpl:f(503,{ok:false,reason:'compra no autorizada en producción'})}),false);
  assert.equal(await enabled({projectId:R,fetchImpl:f(200,{ok:true,enabled:'1'})}),false);
  assert.equal(await enabled({projectId:R,fetchImpl:async()=>{throw new Error('red')}}),false);
});
await ok('q.html · con el interruptor apagado (404 qr) abre la carta',async()=>{
  const l=loc(`?c=${C}&r=${R}`);const r=await resolveQr({loc:l,msg,fetchImpl:reply(404,{ok:false,reason:'qr'})});
  assert.equal(l.to,cartaUrl(R));assert.equal(r.reason,'qr');
});
await ok('panel · utilidades',async()=>{
  assert.deepEqual(countScans([{code:'a'},{code:'b'},{code:'a'}]),{a:2,b:1});
  assert.equal(printedUrl('https://x.es',C,R),`https://x.es/q.html?c=${C}&r=${R}`);
});

const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  for(const [label,opts] of [['escritorio',{viewport:{width:1280,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const ctx=await browser.newContext(opts);const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let body=null;
    await page.route('**/api/quotes',async route=>{body=JSON.parse(route.request().postData());
      route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,projectId:R,url:`/opinion.html?r=${R}`})})});
    await page.route('**/opinion.html?**',route=>route.fulfill({status:200,contentType:'text/html',body:'<title>opinion</title><p>destino</p>'}));
    await page.goto(`${BASE}/`,{waitUntil:'commit'}).catch(()=>{});
    await page.goto(`${BASE}/q.html?c=${C}&r=${R}`);
    await page.waitForURL(/opinion\.html/,{timeout:10000});
    await ok(`q.html ${label} · pregunta con código y local, y salta al destino`,async()=>{
      assert.deepEqual(body,{restaurantId:R,action:'qr',code:C});assert.deepEqual(errors,[]);
    });
    await page.goBack();
    await ok(`q.html ${label} · el salto no queda en el historial`,async()=>assert.ok(!/q\.html/.test(page.url()),page.url()));
    await ctx.close();
  }

  /* panel de Studio con una «base» en memoria que imita PostgREST + RLS del dueño */
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${BASE}/q.html?c=bad&r=nope`);
  await page.evaluate(async ({R})=>{
    const db={codes:[],settings:[],scans:[],calls:[]};let seq=0;window.__db=db;
    const request=async(path,{method='GET',body,prefer}={})=>{
      db.calls.push({path,method,body,prefer});
      if(path.startsWith('/rest/v1/restaurant_qr_codes')){
        if(method==='POST'){db.codes.push({code:'c0de'+String(++seq).padStart(12,'0'),label:body.label,destination:null,created_at:new Date(seq).toISOString(),retired_at:null});return undefined}
        if(method==='PATCH'){const c=db.codes.find(x=>path.includes(x.code));Object.assign(c,body);return undefined}
        return db.codes.map(x=>({...x}));
      }
      if(path.startsWith('/rest/v1/restaurant_qr_settings')){
        if(method==='POST'){db.settings=[{destination:body.destination}];return undefined}
        return db.settings;
      }
      if(path.startsWith('/rest/v1/restaurant_qr_scans'))return db.scans;
      throw new Error('ruta '+path);
    };
    const panel=document.createElement('div');document.body.replaceChildren(panel);
    const m=await import('/studio-qr.mjs');window.__qr=m.mount(panel,{request,projectId:R,origin:'https://casa.example'});
  },{R});
  const box=page.locator('[data-qr-tables]');
  await box.getByText('Aún no hay QR de mesa').waitFor();
  await box.getByRole('textbox',{name:'Nombre de la mesa'}).fill('Mesa 4');
  await box.getByRole('button',{name:'Crear QR'}).click();
  await box.locator('[data-qr-code]').first().waitFor();
  await ok('panel · crear el QR de una mesa (el código lo pone la base)',async()=>{
    const calls=await page.evaluate(()=>window.__db.calls.filter(c=>c.method==='POST'));
    assert.deepEqual(calls[0].body,{project_id:R,label:'Mesa 4'});
  });
  await box.getByRole('combobox',{name:'A dónde llevan los QR del local'}).selectOption('opinion');
  await page.waitForFunction(()=>window.__db.settings[0]?.destination==='opinion');
  await box.getByRole('combobox',{name:'A dónde lleva el QR de Mesa 4'}).selectOption('cuenta');
  await page.waitForFunction(()=>window.__db.codes[0]?.destination==='cuenta');
  await ok('panel · destino del local (upsert) y de la mesa, sin reimprimir',async()=>{
    const up=await page.evaluate(()=>window.__db.calls.find(c=>c.path.includes('qr_settings')&&c.method==='POST'));
    assert.match(up.path,/on_conflict=project_id/);assert.equal(up.prefer,'resolution=merge-duplicates');
    await box.getByRole('combobox',{name:'A dónde lleva el QR de Mesa 4'}).selectOption('');
    await page.waitForFunction(()=>window.__db.codes[0]?.destination===null);
  });
  await page.evaluate(()=>{const c=window.__db.codes[0].code;window.__db.scans=[{code:c},{code:c},{code:c}];return window.__qr.render()});
  await box.getByText('3 escaneos en 30 días').waitFor();
  await ok('panel · escaneos de los últimos 30 días',async()=>{
    const q=await page.evaluate(()=>window.__db.calls.filter(c=>c.path.includes('qr_scans')).at(-1).path);
    assert.match(q,/scanned_at=gte\.\d{4}-\d{2}-\d{2}T/);
  });
  await box.getByRole('button',{name:'Ver QR'}).click();
  await box.getByRole('link',{name:'Descargar para imprimir'}).waitFor();
  await ok('panel · QR descargable con la dirección fija impresa; no hay botón de borrar',async()=>{
    const href=await box.getByRole('link',{name:'Descargar para imprimir'}).getAttribute('href');
    assert.match(href,/^data:image\/png;base64,/);
    assert.equal(await box.getByRole('button',{name:/Borrar|Eliminar/}).count(),0);
    assert.deepEqual(errors,[]);
  });
  await ok('panel · retirar una mesa no la borra; se ve aparte y se recupera',async()=>{
    await box.getByRole('button',{name:'Retirar mesa'}).click();
    await box.getByText('Mesas retiradas (1)').waitFor();
    const c=await page.evaluate(()=>window.__db.codes[0]);
    assert.ok(c.retired_at);assert.equal(await page.evaluate(()=>window.__db.codes.length),1);
    assert.match(await box.locator('[role=status]').innerText(),/sigue abriendo la carta/);
    await box.getByText('Aún no hay QR de mesa').waitFor();
    /* otra «Mesa 4» activa: recuperar la retirada se impide con aviso */
    await box.getByRole('textbox',{name:'Nombre de la mesa'}).fill('Mesa 4');
    await box.getByRole('button',{name:'Crear QR'}).click();
    await box.locator('ul.rs-qr__list [data-qr-code]').first().waitFor();
    await box.getByText('Mesas retiradas (1)').click();
    await box.getByRole('button',{name:'Recuperar'}).click();
    await box.getByText(/Ya hay una mesa activa «Mesa 4»/).waitFor();
    assert.ok(await page.evaluate(()=>window.__db.codes[0].retired_at));
    assert.deepEqual(errors,[]);
  });
  await ok('AR06 · solo una mesa puede elegir una ficha del restaurante',async()=>{
    assert.equal(await box.locator('option[value^="accion:"]').count(),0);
    await page.evaluate(async ({R,C,slug})=>{
      const panel=document.createElement('div');panel.id='fichas';document.body.append(panel);
      const m=await import('/studio-qr.mjs');
      await m.enabled({projectId:R,fetchImpl:async()=>({ok:true,json:async()=>({ok:true,enabled:true,fichas:true})})});
      const request=async (path,opts={})=>{
        if(path.endsWith('/acciones_qr_opciones')&&opts.body.p_restaurant===R)return [{slug,titulo:'Una cena',sede:'Centro'}];
        if(opts.method==='PATCH'){window.__destino=opts.body.destination;return}
        if(path.includes('restaurant_qr_codes'))return [{label:'Terraza',code:C}];
        return [];
      };
      m.mount(panel,{projectId:R,request});
    },{R,C,slug:OTHER});
    const fichas=page.locator('#fichas');
    await fichas.getByLabel('A dónde lleva el QR de Terraza').selectOption({label:'Acción · Una cena · Centro'});
    assert.equal(await page.evaluate(()=>window.__destino),'accion:'+OTHER);
    assert.equal(await fichas.locator('option[value^="accion:"]').count(),1);
    assert.deepEqual(errors,[]);
  });
  await ok('panel · sin tablas en el entorno: aviso y Studio sigue',async()=>{
    await page.evaluate(async ()=>{const p=document.createElement('div');document.body.append(p);
      const m=await import('/studio-qr.mjs');m.mount(p,{request:async()=>{throw new Error('404')},projectId:'x'});
      await new Promise(r=>setTimeout(r,100));window.__off=p.textContent});
    assert.match(await page.evaluate(()=>window.__off),/aún no están activados/);
  });
  await ctx.close();
}finally{await browser.close();server.close()}
console.log(`M03_QR_UI_PASS ${n}`);
