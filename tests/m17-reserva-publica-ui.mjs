/* M17 · reserva pública de punta a punta en Chromium, contra Postgres de verdad (PGlite con las candidatas):
   reservar.html → POST /api/quotes (server/commerce-http.mjs) → restaurant_reservation_book, y el Studio del dueño
   (studio-reservations.mjs + studio-reservas-publicas.mjs) leyendo la base con RLS como si fuera PostgREST.
   Apagado y encendido; la reserva aparece PENDIENTE en el panel «Reservas» y el local la confirma. Datos ficticios.
     node tests/m17-reserva-publica-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';
import {parseSlots,publicUrl,DEFAULTS} from '../studio-reservas-publicas.mjs';
import {STATUS_TEXT,dayLabel} from '../reservar.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R='11111111-2222-4333-8444-555555555555';
const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_reservations.sql','restaurant_reservations_public.sql'])
  await db.exec(await readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Casa Ficticia','{}'::jsonb)`,[R,OWNER]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[R]);

/* una sola conexión: cada operación entra en fila con su rol (servidor = sin rol de sesión; Studio = el dueño con RLS) */
let chain=Promise.resolve();const serial=fn=>{const p=chain.then(fn);chain=p.catch(()=>{});return p};
const asServer=(name,args)=>serial(async()=>{await db.exec('reset role');return rpc(name,args)});
const asOwner=fn=>serial(async()=>{
  await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${OWNER}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);
  try{return await fn()}finally{await db.exec('reset role')}});
const sql=(q,v)=>serial(async()=>{await db.exec('reset role');return (await db.query(q,v)).rows});
H.setRpcFactory(()=>asServer);
H.setUserResolver(async()=>({id:OWNER}));
Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESERVATIONS_BOOK_TEST:'1'});

/* PostgREST mínimo para las rutas que usan los dos paneles, siempre como el dueño (RLS de la candidata) */
const fail=e=>{throw new Error(`No se pudo completar la operación (${/permission|row-level/.test(e.message)?403:409}).`)};
function rest(method,path,body){
  const u=new URL(path,'http://x'),t=u.pathname.replace('/rest/v1/',''),eq=k=>(u.searchParams.get(k)||'').replace(/^eq\./,'');
  return asOwner(async()=>{try{
    if(t==='restaurant_reservations'&&method==='GET')
      return (await db.query(`select id,ref,channel,to_char(at_time,'HH24:MI:SS') at_time,party,table_label,guest,notes,status
        from public.restaurant_reservations where project_id=$1 and day=$2 order by at_time,id`,[eq('project_id'),eq('day')])).rows;
    if(t==='restaurant_reservations'&&method==='PATCH'){await db.query(`update public.restaurant_reservations set status=$2 where id=$1`,[eq('id'),body.status]);return null}
    if(t==='restaurant_reservations'&&method==='POST'){await db.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,table_label,guest,notes,status)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,[body.project_id,body.channel,body.day,body.at_time,body.party,body.table_label,body.guest,body.notes,body.status]);return null}
    if(t==='restaurant_reservation_settings'&&method==='GET')
      return (await db.query(`select open,slots,per_slot,max_party,days_ahead from public.restaurant_reservation_settings where project_id=$1`,[eq('project_id')])).rows;
    if(t==='restaurant_reservation_settings'&&method==='POST'){await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot,max_party,days_ahead)
      values ($1,$2,$3,$4,$5,$6) on conflict (project_id) do update set open=excluded.open,slots=excluded.slots,per_slot=excluded.per_slot,
      max_party=excluded.max_party,days_ahead=excluded.days_ahead,updated_at=now()`,[body.project_id,body.open,body.slots,body.per_slot,body.max_party,body.days_ahead]);return null}
    if(t==='restaurant_reservation_requests'&&method==='GET')
      return (await db.query(`select q.contact_kind,q.contact,q.consent_at,json_build_object('ref',r.ref,'day',r.day,'at_time',to_char(r.at_time,'HH24:MI:SS'),
        'party',r.party,'guest',r.guest,'status',r.status) restaurant_reservations from public.restaurant_reservation_requests q
        join public.restaurant_reservations r on r.id=q.reservation_id where q.project_id=$1 and q.contact is not null order by q.created_at desc limit 50`,[eq('project_id')])).rows;
    throw new Error('ruta no simulada '+method+' '+t);
  }catch(e){if(/no simulada/.test(e.message))throw e;fail(e)}});
}
/* las rutas de verdad del servidor, llamadas desde el navegador */
const seen=[];let dropNextBook=false;
async function callRoute(handler,body,headers={}){
  const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};
  await handler(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers}),r);return r;
}
const serve=handler=>async route=>{
  const body=route.request().postDataJSON();/* la marca del local (C17) pregunta si está despierta; aquí, dormida */if(body.action==='marca-status')return route.fulfill({json:{ok:true,enabled:false}});seen.push(body.action);
  const r=await callRoute(handler,body,route.request().headers());
  if(dropNextBook&&body.action==='reservaBook'){dropNextBook=false;return route.abort('connectionreset')}   /* llegó, pero la respuesta se pierde */
  return route.fulfill({status:r.statusCode,contentType:'application/json',body:r.body});
};
const madrid=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());
const day=k=>{const d=new Date(madrid()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)};
const count=async(where='')=>(await sql(`select count(*)::int c from public.restaurant_reservations where project_id=$1 ${where}`,[R]))[0].c;

await ok('piezas puras: franjas, enlace, valores por defecto prudentes y textos',async()=>{
  assert.deepEqual(parseSlots('21:00, 13:30 9:30;21:00'),['09:30','13:30','21:00']);
  assert.equal(parseSlots('13:30, 25:00'),null);assert.equal(parseSlots(''),null);
  assert.equal(publicUrl('https://casa.example',R),'https://casa.example/reservar.html?r='+R);
  assert.deepEqual(DEFAULTS,{open:false,slots:['13:30','14:00','14:30','20:30','21:00','21:30'],per_slot:2,max_party:6,days_ahead:30});
  assert.match(STATUS_TEXT.pending,/Pendiente/);assert.match(dayLabel('2027-01-08'),/viernes, 8 de enero/);
});

const {server,url:BASE}=await startServer(0);
const b=await chromium.launch();
async function context(viewport){
  const ctx=await b.newContext({viewport});
  await ctx.route(BASE+'/api/quotes',serve(H.quotes));await ctx.route(BASE+'/api/kitchen',serve(H.kitchen));
  return ctx;
}
async function client(ctx,{wait=true}={}){
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`${BASE}/reservar.html?r=${R}&n=Casa%20Ficticia`);
  if(wait)await p.waitForFunction(()=>['on','asleep'].includes(document.getElementById('app').dataset.reserva));
  return {p,errs};
}
async function studio(ctx,date){
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.exposeFunction('__rest',(m,path,body)=>rest(m,path,body).then(v=>JSON.stringify(v??null)));
  await p.route(BASE+'/m17-web-vacia.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><body><div id="panel"></div></body></html>'}));
  await p.goto(BASE+'/m17-web-vacia.html');
  await p.evaluate(async({R,date})=>{
    const request=async(path,{method='GET',body}={})=>JSON.parse(await window.__rest(method,path,body??null));
    const panel=document.querySelector('#panel'),token=async()=>'tk';
    /* igual que restaurant-cloud-preview.js: cada panel pregunta al servidor antes de montarse */
    for(const mod of ['/studio-reservations.mjs','/studio-reservas-publicas.mjs']){
      const m=await import(mod);if(await m.enabled({token,projectId:R}))await m.mount(panel,{request,projectId:R,date});
    }
    window.__studioReady=true;
  },{R,date});
  return {p,errs};
}
const overflow=p=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);

await ok('APAGADO: la página solo dice que no está disponible, no pide franjas; el Studio no monta el panel nuevo; la ruta da 404',async()=>{
  delete process.env.RESERVAS_PUBLICAS_TEST;seen.length=0;
  const ctx=await context({width:390,height:844});
  const {p,errs}=await client(ctx);
  assert.equal(await p.evaluate(()=>document.getElementById('app').dataset.reserva),'asleep');
  assert.match(await p.locator('#app').innerText(),/no están disponibles ahora/);
  assert.equal(await p.locator('[data-reserva-form]').count(),0);
  const direct=await p.evaluate(async R=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({restaurantId:R,action:'reservaBook',key:'clave-a-mano-1234567890',day:'2027-01-08',time:'20:30',party:2,guest:'X',contact:'600000001',consent:true})});return r.status},R);
  assert.equal(direct,404);assert.deepEqual(seen,['reserva-status','reservaBook']);
  const s=await studio(ctx,day(3));
  assert.equal(await s.p.locator('[data-reservations]').count(),1);     /* el libro sigue como estaba */
  assert.equal(await s.p.locator('[data-reservas-web]').count(),0);
  assert.equal(await count(),0);assert.deepEqual([...errs,...s.errs],[]);
  await ctx.close();
});

await ok('APAGADO: la web pública no cambia (ningún archivo de la web enlaza la página nueva) y el Studio la monta solo tras preguntar',async()=>{
  for(const f of ['index.html','app-v4.js','restaurant-cloud-preview.js'])
    assert.equal(readFileSync(new URL('../'+f,import.meta.url),'utf8').includes('reservar.html'),false,f);
  assert.match(readFileSync(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8'),
    /import\('\.\/studio-reservas-publicas\.mjs'\)\.then\(async m => \{ if \(await m\.enabled\(\{token, projectId:draft\.id\}\)\) m\.mount\(panel/);
});

for(const [tag,viewport,k] of [['móvil',{width:390,height:844},3],['escritorio',{width:1280,height:900},4]]){
  await ok(`ENCENDIDO · ${tag}: el dueño abre franjas con cupo 1; el cliente pide mesa (reintento sin duplicar); aparece PENDIENTE en «Reservas»; el local confirma`,async()=>{
    process.env.RESERVAS_PUBLICAS_TEST='1';
    seen.length=0;await sql(`delete from public.restaurant_reservation_settings`);   /* cada pasada empieza cerrada, con los valores por defecto */
    const ctx=await context(viewport);
    /* antes de abrir: la página está encendida pero el local no admite reservas */
    const first=await client(ctx);
    await first.p.locator('[data-slots]').filter({hasText:/no admite reservas/}).waitFor();
    await first.p.close();
    /* el dueño, en el Studio */
    const s=await studio(ctx,day(k));
    const web=s.p.locator('[data-reservas-web]');await web.waitFor();
    assert.match(await web.locator('[data-web-summary]').innerText(),/Cerradas · 6 franjas · hasta 2 reservas a la vez/);
    assert.equal(await web.locator('[data-web-page]').getAttribute('href'),publicUrl(BASE,R));
    await web.locator('[data-web-slots]').fill('20:30, 21:00, 22:00');await web.locator('[data-web-cupo]').fill('1');
    await web.getByRole('button',{name:'Guardar franjas'}).click();
    await web.locator('[data-web-summary]').filter({hasText:/3 franjas · hasta 1 reserva a la vez/}).waitFor();
    await web.locator('[data-web-toggle]').click();
    await web.locator('[data-web-summary]').filter({hasText:/^Abiertas/}).waitFor();
    /* el cliente */
    const {p,errs}=await client(ctx);
    await p.locator('#rv-day').fill(day(k));await p.locator('#rv-day').dispatchEvent('change');
    await p.locator('[data-slots] input[value="20:30"]').waitFor();
    await p.locator('[data-slots] label').filter({hasText:'20:30'}).click();
    await p.locator('#rv-guest').fill('Marta '+tag);await p.locator('#rv-contact').fill('600 111 22'+k);
    await p.getByRole('button',{name:'Pedir mesa'}).click();             /* sin consentimiento no sale nada */
    assert.match(await p.locator('[data-reserva-live]').innerText(),/Marca la casilla/);
    assert.equal(seen.filter(a=>a==='reservaBook').length,0);
    await p.locator('#rv-consent').check();
    dropNextBook=true;                                                    /* la solicitud llega, pero la respuesta se pierde */
    await p.getByRole('button',{name:'Pedir mesa'}).click();
    await p.locator('[data-reserva-live]').filter({hasText:/Sin conexión/}).waitFor();
    assert.equal(await count(`and day='${day(k)}'`),1);
    await p.getByRole('button',{name:'Pedir mesa'}).dblclick();         /* reintento y doble clic: la misma clave */
    await p.locator('[data-reserva-status]').waitFor();
    assert.equal(await p.locator('[data-reserva-status]').innerText(),STATUS_TEXT.pending);
    assert.match(await p.locator('[data-reserva-live]').innerText(),/no se ha duplicado/);
    const ref=await p.locator('[data-reserva-ref]').innerText();assert.match(ref,/^R-[0-9A-F]{8}$/);
    assert.equal(await count(`and day='${day(k)}'`),1);
    assert.deepEqual(await sql(`select channel,status,table_label from public.restaurant_reservations where ref=$1`,[ref]),[{channel:'web',status:'pending',table_label:''}]);
    /* otro cliente, mismo día: cupo 1 y 90 minutos → 20:30 y 21:00 completas, 22:00 libre */
    const other=await client(await context(viewport));                  /* otro navegador: otra clave */
    await other.p.locator('#rv-day').fill(day(k));await other.p.locator('#rv-day').dispatchEvent('change');
    await other.p.locator('[data-slots] input[value="22:00"]').waitFor();
    assert.deepEqual(await other.p.locator('[data-slots] input').evaluateAll(xs=>xs.map(x=>[x.value,x.disabled])),[['20:30',true],['21:00',true],['22:00',false]]);
    assert.equal(await overflow(other.p),false);
    await other.p.context().close();
    /* el panel «Reservas» del Studio la muestra pendiente, de la web; el panel nuevo, su contacto */
    await s.p.close();
    const s2=await studio(ctx,day(k));
    const li=s2.p.locator(`[data-reservations] [data-res="${ref}"]`);await li.waitFor();
    assert.match(await li.innerText(),new RegExp(`20:30 2 pers\\. · sin mesa · Marta ${tag} · Web propia`));
    assert.equal(await li.locator('[data-res-status]').innerText(),'Pendiente');
    assert.deepEqual(await li.getByRole('button').allInnerTexts(),['Confirmada','Cancelada']);
    const c=s2.p.locator(`[data-web-contact="${ref}"]`);await c.waitFor();
    assert.equal(await c.locator('[data-web-contact-value]').innerText(),'60011122'+k);
    await li.getByRole('button',{name:'Confirmada'}).click();
    await s2.p.locator(`[data-reservations] [data-res="${ref}"] [data-res-status]`).filter({hasText:'Confirmada'}).waitFor();
    /* el cliente vuelve a la página y lo ve (sin avisos en este tramo) */
    await p.reload();await p.locator('[data-reserva-status]').waitFor();
    assert.equal(await p.locator('[data-reserva-status]').innerText(),STATUS_TEXT.confirmed);
    assert.equal(await overflow(p),false);assert.equal(await overflow(s2.p),false);
    assert.deepEqual([...errs,...s2.errs],[]);
    await ctx.close();
  });
}
await ok('ENCENDIDO: la página no muestra nada de legal; solo el hueco marcado «pendiente (M16)», y ningún aviso enviado',async()=>{
  const ctx=await context({width:390,height:844});const {p,errs}=await client(ctx);
  await p.locator('[data-reserva-form]').waitFor();
  assert.equal(await p.locator('[data-m16="pendiente"]').innerText(),'Información sobre privacidad: pendiente (M16).');
  assert.equal(await p.locator('a').count(),0);                        /* ni enlaces a páginas legales ni a nada */
  const html=readFileSync(new URL('../reservar.html',import.meta.url),'utf8')+readFileSync(new URL('../reservar.mjs',import.meta.url),'utf8');
  assert.equal(/legal-|cookie|condiciones\.html|privacidad\.html|stripe|whatsapp|wa\.me/i.test(html),false);
  assert.equal(/fetch\(/.test(readFileSync(new URL('../server/reservas-publicas.mjs',import.meta.url),'utf8')),false);   /* el servidor no llama a nadie */
  assert.deepEqual(errs,[]);await ctx.close();
});
await b.close();server.close();
console.log(`m17-reserva-publica-ui: ${n}/${n} PASS`);
