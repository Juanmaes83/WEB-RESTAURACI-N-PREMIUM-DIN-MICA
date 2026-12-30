/* M06 · alta al club desde el QR de la mesa (tramo 2): q.html en Chromium contra la ruta real (H.quotes) y la base
   en memoria (PGlite, con las candidatas de M03 y M06). Datos ficticios.
     node tests/m06-alta-qr-ui.mjs
   1 · apagado: q.html salta igual que hoy y ni carga el módulo del club;
   2 · encendido (escritorio y móvil): un paso, casilla sin marcar y desactivada sin contacto, código guardado, sigue al destino;
   3 · reintento tras un corte de red y doble clic: un solo miembro; mismo contacto: no hay otro; «ahora no» no vuelve a salir. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';
import {resolveQr,cartaUrl} from '../qr-landing.mjs';
import {shouldOffer,formatCode,memberKey,dismissKey} from '../club-join-qr.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

/* 0 · unidad: el salto solo llama a la oferta si el servidor la da y el destino es válido */
const loc=search=>{const l={search,to:null,replace(u){l.to=u}};return l};
const reply=body=>async()=>({ok:true,status:200,json:async()=>body});
await ok('salto · sin «club» en la respuesta no se ofrece nada (igual que hoy)',async()=>{
  let asked=0;const l=loc(`?c=a1b2c3d4e5f60718&r=${R}`);
  await resolveQr({loc:l,msg:null,fetchImpl:reply({ok:true,projectId:R,url:`/opinion.html?r=${R}`}),club:async()=>{asked++}});
  assert.deepEqual([l.to,asked],[`/opinion.html?r=${R}`,0]);
});
await ok('salto · con club.join ofrece y después sigue al destino; si la oferta falla, sigue igual; destino ajeno: ni se ofrece',async()=>{
  const seen=[];const l=loc(`?c=a1b2c3d4e5f60718&r=${R}`);
  await resolveQr({loc:l,msg:null,fetchImpl:reply({ok:true,projectId:R,url:`/opinion.html?r=${R}`,club:{join:true}}),club:async o=>{seen.push([o.r,o.code,l.to])}});
  assert.deepEqual(seen,[[R,'a1b2c3d4e5f60718',null]]);assert.equal(l.to,`/opinion.html?r=${R}`);
  const l2=loc(`?c=a1b2c3d4e5f60718&r=${R}`);
  await resolveQr({loc:l2,msg:null,fetchImpl:reply({ok:true,projectId:R,url:`/opinion.html?r=${R}`,club:{join:true}}),club:async()=>{throw new Error('x')}});
  assert.equal(l2.to,`/opinion.html?r=${R}`);
  let asked=0;const l3=loc(`?c=a1b2c3d4e5f60718&r=${R}`);
  await resolveQr({loc:l3,msg:null,fetchImpl:reply({ok:true,projectId:R,url:'https://phishing.example/',club:{join:true}}),club:async()=>{asked++}});
  assert.deepEqual([l3.to,asked],[cartaUrl(R),0]);
});
await ok('oferta · no se repite a un socio ni durante 30 días tras «ahora no»; código en grupos de 4',async()=>{
  const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
  assert.equal(shouldOffer({storage:s,r:R}),true);
  s.setItem(dismissKey(R),JSON.stringify({at:Date.now()-29*86400000}));assert.equal(shouldOffer({storage:s,r:R}),false);
  s.setItem(dismissKey(R),JSON.stringify({at:Date.now()-31*86400000}));assert.equal(shouldOffer({storage:s,r:R}),true);
  s.setItem(memberKey(R),JSON.stringify({code:'ABCDEF012345'}));assert.equal(shouldOffer({storage:s,r:R}),false);
  s.setItem(memberKey(R),'no-json');assert.equal(shouldOffer({storage:s,r:R}),true);
  assert.equal(formatCode('ABCDEF012345'),'ABCD-EF01-2345');
});

/* base y ruta reales */
const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_qr_codes.sql','club_qr_join.sql'])await db.exec(await readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[R,OWNER]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[R]);
const C=(await db.query(`insert into public.restaurant_qr_codes(project_id,label,destination) values ($1,'Mesa 4','opinion') returning code`,[R])).rows[0].code;
H.setRpcFactory(()=>rpc);
const BASE_ENV={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESTAURANT_QR_TEST:'1'};
Object.assign(process.env,BASE_ENV);
const members=async()=>(await db.query(`select name,contact,comms_consent from public.club_qr_members order by created_at`)).rows;
const consents=async()=>(await db.query(`select text_version from public.club_qr_consent_log`)).rows;
const serve=async body=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};
  await H.quotes(Object.assign(Readable.from([Buffer.from(body)]),{method:'POST',headers:{}}),r);return r};

const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
/* página con la ruta real; `cut` corta la red DESPUÉS de que el servidor procese (la respuesta se pierde) */
const open=async(opts={viewport:{width:1280,height:900}},{cut=0}={})=>{
  const ctx=await browser.newContext(opts);const page=await ctx.newPage();
  const errors=[],sent=[],modules=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('request',q=>{if(/club-join-qr\.mjs/.test(q.url()))modules.push(q.url())});
  let cuts=cut;
  await page.route('**/api/quotes',async route=>{
    const body=route.request().postData();const b=JSON.parse(body);sent.push(b);
    const r=await serve(body);
    if(b.action==='club-join'&&cuts>0){cuts--;return route.abort('connectionreset')}
    route.fulfill({status:r.statusCode,contentType:'application/json',headers:{'cache-control':r.headers['cache-control']||''},body:r.body});
  });
  await page.route('**/opinion.html?**',route=>route.fulfill({status:200,contentType:'text/html',body:'<title>opinion</title><p>destino</p>'}));
  return {ctx,page,errors,sent,modules};
};
const scan=page=>page.goto(`${BASE}/q.html?c=${C}&r=${R}`);
const form=page=>page.getByRole('form',{name:'Únete al club del local'});
try{
  /* 1 · APAGADO */
  {
    delete process.env.CLUB_ALTA_QR_TEST;
    const {ctx,page,errors,sent,modules}=await open();
    await scan(page);await page.waitForURL(/opinion\.html/,{timeout:10000});
    await ok('apagado · q.html salta al destino como hoy, sin formulario y sin cargar el módulo del club',async()=>{
      assert.deepEqual(sent,[{restaurantId:R,action:'qr',code:C}]);assert.deepEqual(modules,[]);assert.deepEqual(errors,[]);
      assert.deepEqual(await members(),[]);
    });
    await ctx.close();
  }
  process.env.CLUB_ALTA_QR_TEST='1';
  /* 2 · ENCENDIDO, escritorio y móvil */
  for(const [label,opts] of [['escritorio',{viewport:{width:1280,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const {ctx,page,errors,sent}=await open(opts);
    await scan(page);await form(page).waitFor();
    const consent=page.getByRole('checkbox',{name:/novedades y ofertas/});
    await ok(`encendido ${label} · un paso: nombre y contacto opcional; casilla sin marcar y desactivada sin contacto; hueco de M16 señalado`,async()=>{
      assert.equal(await consent.isChecked(),false);assert.equal(await consent.isDisabled(),true);
      await page.getByLabel('Correo o teléfono (opcional)').fill('x@example.invalid');
      assert.equal(await consent.isDisabled(),false);assert.equal(await consent.isChecked(),false);
      await consent.check();await page.getByLabel('Correo o teléfono (opcional)').fill('');
      assert.equal(await consent.isDisabled(),true);assert.equal(await consent.isChecked(),false);
      const m16=page.locator('[data-pendiente="M16"]');assert.equal(await m16.count(),1);
      assert.match(await m16.innerText(),/pendiente de M16/);
      assert.equal(await page.getByText(/política de privacidad|aviso legal|RGPD|responsable del tratamiento/i).count(),0);
    });
    await page.getByLabel('Nombre o apodo').fill(label==='móvil'?'Móvil':'Escritorio');
    await page.getByRole('button',{name:'Unirme'}).click();
    await page.getByText(/ya eres del club/).waitFor();
    await ok(`encendido ${label} · alta sin contacto: código a la vista y guardado en el navegador; sin consentimiento`,async()=>{
      const shown=await page.locator('.cq-code').innerText();assert.match(shown,/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
      const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),memberKey(R));
      assert.equal(formatCode(stored.code),shown);
      const join=sent.find(b=>b.action==='club-join');assert.equal(join.consent,false);assert.equal(join.contact,'');
      assert.match(join.requestId,/^[0-9a-f-]{36}$/);
      assert.equal((await members()).at(-1).comms_consent,false);assert.deepEqual(errors,[]);
    });
    await ok(`encendido ${label} · sin tarjeta de sellos en el local no se ofrece ninguna`,async()=>{await page.waitForTimeout(200);assert.equal(await page.getByRole('link',{name:'Ver mi tarjeta de sellos'}).count(),0)});
    await page.getByRole('button',{name:'Seguir'}).click();await page.waitForURL(/opinion\.html/,{timeout:10000});
    await page.goBack();
    await ok(`encendido ${label} · «Seguir» lleva al destino y el salto no queda en el historial`,async()=>assert.ok(!/q\.html/.test(page.url()),page.url()));
    sent.length=0;await scan(page);await page.waitForURL(/opinion\.html/,{timeout:10000});
    await ok(`encendido ${label} · el socio vuelve a escanear: salto directo, sin formulario ni alta`,async()=>{
      assert.deepEqual(sent.map(b=>b.action),['qr']);
    });
    await ctx.close();
  }
  /* 3 · reintento tras corte de red, doble clic, mismo contacto, consentimiento y «ahora no» */
  {
    const before=(await members()).length;
    const {ctx,page,errors,sent}=await open(undefined,{cut:1});
    await scan(page);await form(page).waitFor();
    await page.getByLabel('Nombre o apodo').fill('Reintento');
    await page.getByLabel('Correo o teléfono (opcional)').fill('reintento@example.invalid');
    await page.getByRole('button',{name:'Unirme'}).dblclick();
    await page.getByRole('alert').getByText(/No se ha podido ahora/).waitFor();
    await ok('reintento · el doble clic manda una sola petición; el corte de red deja el alta hecha pero sin respuesta',async()=>{
      assert.equal(sent.filter(b=>b.action==='club-join').length,1);assert.equal((await members()).length,before+1);
    });
    await page.getByRole('button',{name:'Unirme'}).click();
    await page.getByText(/ya eres del club/).waitFor();
    await ok('reintento · la segunda vez usa el mismo identificador: el mismo socio, sin duplicar',async()=>{
      const joins=sent.filter(b=>b.action==='club-join');assert.equal(joins.length,2);assert.equal(joins[0].requestId,joins[1].requestId);
      assert.equal((await members()).length,before+1);assert.equal((await members()).filter(m=>m.contact==='reintento@example.invalid').length,1);
      assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('club-qr-peticion')).length),0);
      assert.deepEqual(errors,[]);
    });
    await ctx.close();
  }
  /* C38 · con la tarjeta de sellos del local puesta */
  {
    const {ctx,page,errors}=await open({viewport:{width:320,height:640}});
    await page.route('**/api/quotes',(route,q)=>JSON.parse(q.postData()).action==='sellos-status'?route.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,enabled:true,ready:true,socios:true})}):route.fallback());
    await scan(page);await form(page).waitFor();await page.getByLabel('Nombre o apodo').fill('Hugo');await page.getByRole('button',{name:'Unirme'}).click();
    const link=page.getByRole('link',{name:'Ver mi tarjeta de sellos'});await link.waitFor();
    await ok('C38 · al unirse, el socio puede abrir su tarjeta de sellos; el botón cabe a 320 px y llega a 44',async()=>{assert.equal(await link.getAttribute('href'),'./cuenta.html?r='+R);assert.ok((await link.boundingBox()).height>=44);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);assert.deepEqual(errors,[])});
    if(process.env.FOTOS)await page.screenshot({path:process.env.FOTOS+'/alta.png'});
    await ctx.close();
  }
  {
    const before=(await members()).length;
    const {ctx,page}=await open();
    await scan(page);await form(page).waitFor();
    await page.getByLabel('Nombre o apodo').fill('Otro');
    await page.getByLabel('Correo o teléfono (opcional)').fill('  REINTENTO@example.invalid ');
    await page.getByRole('checkbox',{name:/novedades y ofertas/}).check();
    await page.getByRole('button',{name:'Unirme'}).click();
    await page.getByText('Ese contacto ya está en el club.').waitFor();
    await ok('mismo contacto desde otro móvil: no hay otro socio, no se cambia el que había y no se guarda código',async()=>{
      assert.equal((await members()).length,before);
      assert.equal((await members()).find(m=>m.contact==='reintento@example.invalid').comms_consent,false);
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),memberKey(R)),null);
      assert.deepEqual(await consents(),[]);
    });
    await ctx.close();
  }
  {
    const {ctx,page}=await open();
    await scan(page);await form(page).waitFor();
    await page.getByLabel('Nombre o apodo').fill('Con permiso');
    await page.getByLabel('Correo o teléfono (opcional)').fill('612 345 678');
    await page.getByRole('checkbox',{name:/novedades y ofertas/}).check();
    await page.getByRole('button',{name:'Unirme'}).click();await page.getByText(/ya eres del club/).waitFor();
    await ok('con contacto y la casilla marcada a mano: consentimiento registrado con la versión del texto; no se envía nada',async()=>{
      const m=(await members()).find(x=>x.name==='Con permiso');assert.deepEqual([m.contact,m.comms_consent],['+34612345678',true]);
      assert.deepEqual(await consents(),[{text_version:'m06-qr-borrador-1'}]);
    });
    await ctx.close();
  }
  {
    const before=(await members()).length;
    const {ctx,page,sent}=await open();
    await scan(page);await form(page).waitFor();
    await page.getByRole('button',{name:'Ahora no'}).click();await page.waitForURL(/opinion\.html/,{timeout:10000});
    sent.length=0;await scan(page);await page.waitForURL(/opinion\.html/,{timeout:10000});
    await ok('«Ahora no» sigue al destino sin alta, y el siguiente escaneo ya no pregunta',async()=>{
      assert.equal((await members()).length,before);assert.deepEqual(sent.map(b=>b.action),['qr']);
    });
    await ctx.close();
  }
}finally{await browser.close();server.close()}
console.log(`M06_ALTA_QR_UI_PASS ${n}`);
