/* C7 · El recordatorio de reserva en el navegador, contra Postgres de verdad (PGlite): el dueño lo enciende, confirma, el cliente cancela y el recordatorio se quita.
     node --import ./tests/support/local-resources.mjs tests/recordatorio-e2e.mjs [studio cliente dormida]    MOTOR=webkit para el motor de Safari · FOTOS=<carpeta> */
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';
import {EN} from '../studio-recordatorio.mjs';
const parts=process.argv.slice(2).filter(x=>/^[a-z]+$/.test(x)),part=x=>!parts.length||parts.includes(x),FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R='11111111-2222-4333-8444-555555555555',{db,rpc}=await pgSandbox();
for(const f of ['restaurant_reservations.sql','restaurant_reservations_public.sql','reservation_reminders.sql'])await db.exec(readFileSync(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Casa Ficticia','{}'::jsonb)`,[R,OWNER]);await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[R]);
await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot) values ($1,true,array['13:30','21:00'],20)`,[R]);
/* una sola conexión: cada operación entra en fila con su papel */
let chain=Promise.resolve();const serial=f=>{const p=chain.then(f);chain=p.catch(()=>{});return p};
const server=(name,args)=>name==='quotes_context'?Promise.resolve(null):serial(async()=>{await db.exec('reset role');return rpc(name,args)}),sql=(q,v)=>serial(async()=>{await db.exec('reset role');return (await db.query(q,v)).rows});
const asOwner=f=>serial(async()=>{await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${OWNER}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);try{return await f()}finally{await db.exec('reset role')}});
let user={id:OWNER};H.setRpcFactory(()=>server);H.setUserResolver(async()=>user);Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESERVATIONS_BOOK_TEST:'1',RESERVAS_PUBLICAS_TEST:'1',RECORDATORIO_TEST:'1'});
/* lo justo de la base que piden los dos paneles que ya existían */
const rest=(method,path,body)=>asOwner(async()=>{const u=new URL(path,'http://x'),t=u.pathname.split('/').pop(),q=k=>(u.searchParams.get(k)||'').replace(/^eq\./,'');
  if(t==='restaurant_reservations')return method==='PATCH'?(await db.query('update public.restaurant_reservations set status=$2 where id=$1',[q('id'),body.status]),null):(await db.query(`select id,ref,channel,at_time::text,party,table_label,guest,notes,status from public.restaurant_reservations where project_id=$1 and day=$2 order by at_time,id`,[R,q('day')])).rows;
  if(t==='restaurant_reservation_settings')return (await db.query('select open,slots,per_slot,max_party,days_ahead from public.restaurant_reservation_settings where project_id=$1',[R])).rows;
  if(t==='restaurant_reservation_requests')return [];throw new Error('ruta no simulada '+t)});
const madrid=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date()),day=k=>{const d=new Date(madrid()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)};
const {server:web,url:BASE}=await startServer(0),browser=await pw[process.env.MOTOR||'chromium'].launch();
const seen=[],files=[];let down=false;
async function context(o={}){const c=await browser.newContext({viewport:{width:1280,height:900},...o});c.on('request',r=>files.push(r.url()));
  for(const k of ['quotes','kitchen'])await c.route(BASE+'/api/'+k,async route=>{const body=route.request().postDataJSON();if(body.action==='marca-status')return route.fulfill({json:{ok:true,enabled:false}});seen.push(body.action);
    if(down&&/^(reservaCancel|recordatorio-guardar|recordatorio)$/.test(body.action))return route.abort('connectionreset');
    const r={setHeader(){},end(b){this.body=b}};await H[k](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:route.request().headers(),socket:{}}),r);return route.fulfill({status:r.statusCode,contentType:'application/json',body:r.body})});return c}
async function studio(c,{lang='es',date=day(5)}={}){const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.exposeFunction('__rest',(m,x,b)=>rest(m,x,b).then(v=>JSON.stringify(v??null)));
  await p.route(BASE+'/rec-vacia.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/styles.css"><style>body{background:#fffdf8;color:#1d1b17;margin:0;font:16px/1.5 system-ui,sans-serif}#panel{padding:16px;max-width:960px;margin:auto}.rs-bill{display:grid;gap:12px}.rs-bill__cta{background:#1d1b17;color:#fff;border:0;border-radius:8px;padding:10px 16px;font:600 16px system-ui}.rs-bill__ghost{background:#fff;color:#1d1b17;border:1px solid #8d8474;border-radius:8px;padding:10px 16px;font:600 16px system-ui}</style><body><div id="panel"></div></body></html>`}));
  await p.goto(BASE+'/rec-vacia.html');await p.evaluate(async({R,date})=>{const request=async(x,{method='GET',body}={})=>JSON.parse(await window.__rest(method,x,body??null)),token=async()=>'tk',panel=document.querySelector('#panel');
    for(const f of ['/studio-reservations.mjs','/studio-reservas-publicas.mjs']){const m=await import(f);if(await m.enabled({token,projectId:R}))await m.mount(panel,{request,token,projectId:R,date})}window.__listo=true},{R,date});return p}
async function client(c,q=''){const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`${BASE}/reservar.html?r=${R}&n=Casa%20Ficticia${q}`);await p.waitForFunction(()=>document.getElementById('app').dataset.reserva==='on');return p}
async function book(p,guest,k=5){await p.locator('#rv-day').fill(day(k));await p.locator('#rv-day').dispatchEvent('change');await p.locator('.slot').filter({hasText:'21:00'}).click();await p.locator('#rv-guest').fill(guest);await p.locator('#rv-contact').fill('ana@example.invalid');await p.locator('#rv-consent').check();await p.locator('form button[type=submit]').click();return p.locator('[data-reserva-ref]').innerText()}
const wide=p=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),shot=async(p,name,l)=>FOTOS&&(l||p).screenshot({path:`${FOTOS}/${name}.png`}),dice=(p,re)=>p.locator('[data-rec-dice]').filter({hasText:re}).waitFor();
const state=ref=>sql('select m.state from public.restaurant_reservation_reminders m join public.restaurant_reservations r on r.id=m.reservation_id where r.ref=$1',[ref]).then(x=>x[0]?.state);
/* lo que se pulsa y lo que se lee, medido */
const touch=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s+' :is(button,select,summary,label.srec-c)')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().height<43.5).map(x=>x.textContent.slice(0,40)),sel);
const small=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s+' *')].filter(x=>[...x.childNodes].some(c=>c.nodeType===3&&c.data.trim())&&parseFloat(getComputedStyle(x).fontSize)<12).map(x=>x.textContent.slice(0,40)),sel);

if(part('studio')){
  await ok('el dueño lo enciende, confirma una reserva y ve su recordatorio; la cancela y desaparece de los que esperan',async()=>{
    const cc=await context({viewport:{width:390,height:844}}),c=await context(),guest=await client(cc),ref=await book(guest,'Marta'),p=await studio(c),rec=p.locator('[data-recordatorio]');await rec.locator('form').waitFor();
    assert.match(await rec.locator('[data-rec-ensayo]').innerText(),/todavía no se envía nada/);assert.equal(await rec.locator('[data-rec-on]').isChecked(),false);assert.match(await rec.locator('[data-rec-cuantos]').innerText(),/Ninguno/);
    await rec.locator('[data-rec-on]').check();await rec.locator('[data-rec-guardar]').click();await dice(p,/^Guardado\. Los recordatorios se preparan/);
    await p.locator(`[data-res="${ref}"]`).getByRole('button',{name:'Confirmada'}).click();const row=rec.locator(`[data-rec-proximos] [data-rec="${ref}"]`);await row.waitFor();
    assert.match(await row.innerText(),/Marta · 2 personas · por correo\s+Saldría el .*21:00/);assert.equal(await rec.locator('[data-rec-cuantos]').innerText(),'Un recordatorio preparado');assert.equal(/ana@example/.test(await rec.innerText()),false);await shot(p,'studio-ordenador',rec);
    await p.locator(`[data-res="${ref}"]`).getByRole('button',{name:'Cancelada'}).click();await row.waitFor({state:'detached'});assert.equal(await state(ref),'removed');
    await rec.locator('summary').click();assert.match(await rec.locator(`[data-rec-pasados] [data-rec="${ref}"]`).innerText(),/Quitado: la reserva se canceló\./);assert.deepEqual([...p.errs,...guest.errs],[]);await c.close();await cc.close();
  });
  await ok('el «cuándo» cambia el ejemplo al momento; lo que no se ha guardado no se pierde si llega otra reserva',async()=>{
    const c=await context(),p=await studio(c),rec=p.locator('[data-recordatorio]');await rec.locator('form').waitFor();const a=await rec.locator('[data-rec-ejemplo]').innerText();assert.match(a,/a las 21:00\./);
    await rec.locator('[data-rec-cuando]').selectOption('3');assert.match(await rec.locator('[data-rec-ejemplo]').innerText(),/a las 18:00\./);
    const again=p.waitForResponse(r=>r.url().endsWith('/api/kitchen')&&r.request().postDataJSON().action==='recordatorio');await p.evaluate(()=>document.dispatchEvent(new Event('reservas:cambio')));await again;await p.waitForTimeout(150);
    assert.equal(await rec.locator('[data-rec-cuando]').inputValue(),'3');assert.match(await rec.locator('[data-rec-ejemplo]').innerText(),/a las 18:00\./);assert.deepEqual(p.errs,[]);await c.close();
  });
  await ok('sin conexión no dice «guardado»; al volver, se guarda. Y quien no es el dueño lo sabe',async()=>{
    const c=await context(),p=await studio(c),rec=p.locator('[data-recordatorio]');await rec.locator('form').waitFor();down=true;await rec.locator('[data-rec-guardar]').click();await dice(p,/^No se ha podido guardar/);down=false;await rec.locator('[data-rec-guardar]').click();await dice(p,/^Guardado/);await p.close();
    down=true;const x=await studio(c);await x.locator('[data-rec-otra]').waitFor();down=false;await x.locator('[data-rec-otra]').click();await x.locator('[data-rec-guardar]').waitFor();await x.close();
    user={id:'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff'};try{const y=await studio(c);await y.locator('[data-recordatorio]').filter({hasText:/Solo el dueño del local/}).waitFor();assert.equal(await y.locator('[data-recordatorio] form').count(),0)}finally{user={id:OWNER}}await c.close();
  });
  await ok('a 320 px, en inglés, con teclado: cabe, se lee, se pulsa y no queda nada en español',async()=>{
    const c=await context({viewport:{width:320,height:700},reducedMotion:'reduce'}),p=await studio(c,{lang:'en'}),rec=p.locator('[data-recordatorio]');await rec.locator('form').waitFor();
    assert.equal(await wide(p),false);assert.deepEqual(await touch(p,'[data-recordatorio]'),[]);assert.deepEqual(await small(p,'[data-recordatorio]'),[]);
    const es=await rec.evaluate((e,keys)=>{const c=e.cloneNode(true);c.querySelectorAll('[lang=es]').forEach(x=>x.remove());return keys.filter(k=>c.textContent.includes(k))},Object.keys(EN).filter(k=>EN[k]!==k&&!k.includes('{')&&k.length>8));assert.deepEqual(es,[]);
    await rec.locator('[data-rec-on]').focus();await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-rec-cuando')),true);/* en un Mac, Safari solo llega a los botones con Alt+Tab, salvo que la persona lo cambie en sus ajustes */await p.keyboard.press(process.env.MOTOR==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab');assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-rec-guardar')),true);await p.keyboard.press('Enter');await dice(p,/^Saved/);assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-rec-guardar')),true);
    assert.deepEqual(p.errs,[]);await shot(p,'studio-320-ingles',rec);await c.close();
  });
}
if(part('cliente')){
  await sql(`update public.restaurant_reservation_settings set remind=true,remind_hours=24`);
  await ok('el cliente cancela su reserva: se le pregunta antes, la mesa queda libre y el recordatorio se quita',async()=>{
    const c=await context({viewport:{width:390,height:844}}),p=await client(c),ref=await book(p,'Ana');await sql(`update public.restaurant_reservations set status='confirmed' where ref=$1`,[ref]);assert.equal(await state(ref),'waiting');
    await p.reload();const ask=p.locator('[data-reserva-cancelar]');await ask.click();await shot(p,'cliente-pregunta');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'No, la mantengo');await p.getByRole('button',{name:'No, la mantengo'}).click();assert.equal(await state(ref),'waiting');
    await ask.click();down=true;await p.locator('[data-reserva-cancelar-si]').click();await p.locator('[data-reserva-live]').filter({hasText:/la reserva sigue en pie/}).waitFor();assert.equal(await state(ref),'waiting');down=false;
    await p.locator('[data-reserva-cancelar-si]').click();await p.locator('[data-reserva-estado=cancelled]').waitFor();assert.equal(await p.locator('[data-reserva-status]').innerText(),'Has cancelado la reserva.');assert.match(await p.locator('[data-reserva-live]').innerText(),/^Reserva cancelada/);
    assert.equal(await state(ref),'removed');assert.equal(await ask.count(),0);await shot(p,'cliente-cancelada');await p.reload();await p.locator('[data-reserva-estado=cancelled]').waitFor();assert.deepEqual(p.errs,[]);await c.close();
  });
  await ok('si el local ya la ha sentado, no se cancela y se explica; en inglés y a 320 px',async()=>{
    const c=await context({viewport:{width:320,height:700}}),p=await client(c,'&lang=en'),ref=await book(p,'Tom');await p.locator('[data-reserva-cancelar]').filter({hasText:'Cancel my booking'}).click();
    for(const s of ['confirmed','seated'])await sql(`update public.restaurant_reservations set status=$2 where ref=$1`,[ref,s]);
    await p.locator('[data-reserva-cancelar-si]').click();await p.locator('[data-reserva-live]').filter({hasText:/can no longer be cancelled here/}).waitFor();assert.equal(await wide(p),false);assert.deepEqual(p.errs,[]);await c.close();
  });
}
if(part('dormida')){
  await ok('dormida: ni panel, ni botón, ni una descarga; las reservas siguen igual',async()=>{
    delete process.env.RECORDATORIO_TEST;files.length=0;seen.length=0;const c=await context(),p=await studio(c);await p.locator('[data-reservas-web] [data-web-toggle]').waitFor();const g=await client(c),ref=await book(g,'Eva');await g.waitForTimeout(400);
    assert.match(ref,/^R-/);assert.equal(await g.locator('[data-reserva-cancelar]').count(),0);assert.equal(await p.locator('[data-recordatorio]').count(),0);assert.deepEqual(seen.filter(x=>/^recordatorio(-guardar)?$|reservaCancel/.test(x)),[]);
    assert.deepEqual(files.filter(x=>/mesa\.webp/.test(x)),[]);assert.deepEqual([...p.errs,...g.errs],[]);await c.close();process.env.RECORDATORIO_TEST='1';
  });
}
await browser.close();web.close();console.log(`recordatorio-e2e: ${n}/${n} PASS`);process.exit(0);
