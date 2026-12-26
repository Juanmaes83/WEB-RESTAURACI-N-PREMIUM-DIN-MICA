/* M03 · hoja A4 con todos los QR de mesa y escaneos por mesa en 7 y 30 días (dormido con RESTAURANT_QR_TEST).
     node tests/m03-hoja-escaneos-e2e.mjs
   Postgres real en memoria (PGlite) con las migraciones y la candidata restaurant_qr_codes.sql; el panel de Studio
   (studio-qr.mjs) corre en Chromium y lee la base con la RLS del dueño a través de un traductor PostgREST mínimo.
   1 · base: el dueño lee la hora de SUS escaneos; otro dueño y anónimo no;
   2 · panel: escaneos por mesa en 7 y 30 días; sin datos, «aún sin escaneos» (nunca un 0);
   3 · hoja A4: solo mesas activas, nombre bajo cada QR (escapado), el QR lleva la dirección fija; 12 por hoja,
       tamaño A4 y barra oculta al imprimir; si el navegador bloquea la pestaña, queda el enlace;
   4 · interruptor apagado o Producción: el servidor dice enabled:false y Studio no monta nada. Datos ficticios. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';
import {scanWindows,scanText,sheetHtml,sheetItems,qrSvg,printedUrl,SHEET_PER_PAGE} from '../studio-qr.mjs';

const qrcode=createRequire(import.meta.url)('../vendor/qrcode-generator.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const ORIGIN='https://casa.example',XSS='<img src=x onerror=alert(1)>';

/* ---------- base ---------- */
const {db,rpc}=await pgSandbox();
H.setRpcFactory(()=>rpc);
await db.exec(await readFile(new URL('../supabase/candidates/restaurant_qr_codes.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
const as=async who=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);
const asAnon=async()=>db.exec(`reset role; set role anon; select set_config('request.jwt.claim.sub','',false)`);
const admin=async()=>db.exec(`reset role`);
/* PGlite es una sola conexión: cada petición cambia de rol, así que van en fila */
let lock=Promise.resolve();const serial=fn=>{const p=lock.then(fn);lock=p.catch(()=>{});return p};

const code={};
await as(OWNER);
for(const label of ['Mesa 1','Terraza',XSS,'Retirada'])
  code[label]=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,$2) returning code`,[R1,label])).rows[0].code;
await db.query(`update public.restaurant_qr_codes set retired_at=now() where code=$1`,[code.Retirada]);
await as(OTHER);
code.ajena=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Barra') returning code`,[R2])).rows[0].code;
await admin();
const seed=async(c,project,ago,times)=>db.query(`insert into public.restaurant_qr_scans(code,project_id,destination,scanned_at)
  select $1,$2,'carta',now()-$3::interval from generate_series(1,$4)`,[c,project,ago,times]);
await seed(code['Mesa 1'],R1,'1 day',2);await seed(code['Mesa 1'],R1,'10 days',3);await seed(code['Mesa 1'],R1,'40 days',1);
await seed(code.Retirada,R1,'2 days',1);await seed(code.ajena,R2,'1 day',4);

/* traductor PostgREST mínimo y SOLO de lectura: lo justo para las tres consultas del panel, con la RLS del dueño */
const IDENT=/^[a-z_]+$/;
const rest=(path,who=OWNER)=>serial(async()=>{
  const u=new URL(path,'http://x'),table=u.pathname.split('/').pop();
  assert.match(table,/^restaurant_qr_(codes|settings|scans)$/);
  const cols=(u.searchParams.get('select')||'*').split(',');cols.forEach(c=>assert.match(c,IDENT));
  const where=[],args=[];let tail='';
  for(const [k,v] of u.searchParams){
    if(k==='select')continue;
    if(k==='order'){const [c,d]=v.split('.');assert.match(c,IDENT);tail+=` order by ${c} ${d==='desc'?'desc':'asc'}`;continue}
    if(k==='limit'){tail+=` limit ${Number.parseInt(v,10)}`;continue}
    const m=/^(eq|gte)\.(.*)$/.exec(v);assert.ok(m&&IDENT.test(k),`filtro ${k}=${v}`);
    args.push(m[2]);where.push(`${k} ${m[1]==='eq'?'=':'>='} $${args.length}`);
  }
  await as(who);
  try{const r=await db.query(`select ${cols.join(',')} from public.${table}${where.length?' where '+where.join(' and '):''}${tail}`,args);
    return JSON.parse(JSON.stringify(r.rows))}
  finally{await admin()}
});
const scansPath=project=>`/rest/v1/restaurant_qr_scans?select=code,scanned_at&project_id=eq.${project}&scanned_at=gte.${new Date(Date.now()-30*864e5).toISOString()}&order=scanned_at.desc&limit=10000`;

await ok('base · el dueño lee la hora de sus escaneos de 30 días; otro dueño ve 0 filas de ese local; anónimo, rechazado',async()=>{
  const mine=await rest(scansPath(R1));
  assert.equal(mine.length,6);assert.ok(mine.every(r=>r.scanned_at&&!Number.isNaN(Date.parse(r.scanned_at))));
  assert.deepEqual(await rest(scansPath(R1),OTHER),[]);
  await serial(async()=>{await asAnon();try{await assert.rejects(db.query(`select scanned_at from public.restaurant_qr_scans`))}finally{await admin()}});
});
await ok('base · 7 y 30 días por mesa con los datos reales; sin datos no hay 0',async()=>{
  const w=scanWindows(await rest(scansPath(R1)));
  assert.deepEqual(w[code['Mesa 1']],{d7:2,d30:5});assert.deepEqual(w[code.Retirada],{d7:1,d30:1});
  assert.equal(w[code.Terraza],undefined);assert.equal(w[code.ajena],undefined);
  assert.equal(scanText(w[code['Mesa 1']]),'5 escaneos en 30 días · 2 en 7 días');
  assert.equal(scanText(w[code.Retirada]),'1 escaneo en 30 días · 1 en 7 días');
  assert.equal(scanText(w[code.Terraza]),'aún sin escaneos');
  assert.match(scanText({d7:1,d30:3},{partial:true}),/^al menos 3 escaneos en 30 días · al menos 1 en 7 días$/);
  assert.doesNotMatch(scanText(undefined,{partial:true}),/^0|aún sin/);
  /* fila sin fecha legible (otro simulador): cuenta en 30 días, no en 7 */
  assert.deepEqual(scanWindows([{code:'a'},{code:'a',scanned_at:new Date().toISOString()}]).a,{d7:1,d30:2});
});
await ok('hoja · solo mesas activas, 12 por hoja, nombres escapados y la dirección fija en cada QR',async()=>{
  const items=sheetItems(qrcode,[{code:'aaaaaaaaaaaaaaaa',label:'A'},{code:'bbbbbbbbbbbbbbbb',label:XSS},{code:'cccccccccccccccc',label:'R',retired_at:'2026-12-01'}],{origin:ORIGIN,projectId:R1});
  assert.deepEqual(items.map(i=>i.url),[printedUrl(ORIGIN,'aaaaaaaaaaaaaaaa',R1),printedUrl(ORIGIN,'bbbbbbbbbbbbbbbb',R1)]);
  const html=sheetHtml(items);
  assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.match(html,/@page\{size:A4 portrait;margin:12mm\}/);assert.match(html,/@media print/);
  assert.ok(!/https?:\/\/(?!casa\.example|www\.w3\.org)/.test(html),'sin servicios externos');
  const many=Array.from({length:SHEET_PER_PAGE+1},(_,i)=>({code:String(i).padStart(16,'0'),label:`Mesa ${i+1}`,svg:'<svg></svg>'}));
  assert.equal((sheetHtml(many).match(/class="page"/g)||[]).length,2);
});

/* ---------- navegador ---------- */
const pathD=svg=>/ d="([^"]+)"/.exec(svg)?.[1];
const pdfPages=buf=>{const s=buf.toString('latin1');return {pages:(s.match(/\/Type\s*\/Page(?![a-zA-Z])/g)||[]).length,box:/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(s)}};
const callQuotes=async(body,envs)=>{const keep={...process.env};Object.assign(process.env,envs);
  const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};
  try{await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r)}
  finally{for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k]}
  return {status:r.statusCode||200,body:r.body}};

const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  const mountPanel=async(page)=>{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const calls=[];
    await page.exposeFunction('__rest',p=>{calls.push(p);return rest(p)});
    await page.goto(`${BASE}/q.html?c=bad&r=nope`);
    await page.evaluate(async ({R1,ORIGIN})=>{
      const request=async(path,o={})=>{if((o.method||'GET')!=='GET')throw new Error('solo lectura en esta prueba');return window.__rest(path)};
      const panel=document.createElement('div');document.body.replaceChildren(panel);
      const m=await import('/studio-qr.mjs');window.__qr=m.mount(panel,{request,projectId:R1,origin:ORIGIN});
    },{R1,ORIGIN});
    const box=page.locator('[data-qr-tables]');
    await box.locator('ul.rs-qr__list [data-qr-code]').first().waitFor();
    return {box,errors,calls};
  };
  const row=(box,c)=>box.locator(`[data-qr-code="${c}"] [data-qr-scans]`);

  const ctx=await browser.newContext({viewport:{width:1280,height:900}});const page=await ctx.newPage();
  const {box,errors,calls}=await mountPanel(page);
  await ok('panel · escaneos por mesa en 7 y 30 días leídos de la base; sin datos, «aún sin escaneos»',async()=>{
    assert.equal(await row(box,code['Mesa 1']).innerText(),'5 escaneos en 30 días · 2 en 7 días');
    assert.equal(await row(box,code.Terraza).innerText(),'aún sin escaneos');
    assert.equal(await row(box,code[XSS]).innerText(),'aún sin escaneos');
    assert.doesNotMatch(await box.innerText(),/(^|\D)0 escaneos/);
    const q=calls.find(p=>p.includes('qr_scans'));
    assert.match(q,/select=code,scanned_at&/);assert.match(q,/scanned_at=gte\.\d{4}-\d{2}-\d{2}T/);assert.match(q,/order=scanned_at\.desc/);
    assert.equal(await box.locator('[data-qr-scans-partial]').count(),0);
  });
  await ok('panel · la mesa retirada muestra sus escaneos aparte y no entra en la hoja',async()=>{
    await box.getByText('Mesas retiradas (1)').click();
    assert.equal(await row(box,code.Retirada).innerText(),'1 escaneo en 30 días · 1 en 7 días · abre la carta');
    assert.equal(await box.getByRole('button',{name:'Hoja A4 para imprimir (3 mesas)'}).count(),1);
  });

  const openSheet=async()=>{
    const [popup]=await Promise.all([ctx.waitForEvent('page'),box.locator('[data-qr-sheet]').click()]);
    await popup.waitForLoadState();await popup.locator('figure.qr').first().waitFor();return popup;
  };
  let popup=await openSheet();
  await ok('hoja · pestaña aparte con las 3 mesas activas en orden, nombre bajo cada QR y nada inyectado',async()=>{
    const figs=await popup.locator('figure.qr').evaluateAll(f=>f.map(x=>({code:x.dataset.qrCode,label:x.querySelector('figcaption').textContent,svg:!!x.querySelector('svg')})));
    assert.deepEqual(figs,[['Mesa 1'],['Terraza'],[XSS]].map(([l])=>({code:code[l],label:l,svg:true})));
    assert.equal(await popup.locator('img,script').count(),0);
    assert.match(await page.locator('[role=status]').innerText(),/Hoja A4 abierta en otra pestaña/);
    assert.match(await popup.title(),/QR de mesa/);
  });
  await ok('hoja · cada QR codifica la dirección fija de su mesa (igual que el PNG y la NFC)',async()=>{
    const ds=await popup.locator('figure.qr .code svg path').evaluateAll(p=>p.map(x=>x.getAttribute('d')));
    const want=['Mesa 1','Terraza',XSS].map(l=>pathD(qrSvg(qrcode,printedUrl(ORIGIN,code[l],R1))));
    assert.deepEqual(ds,want);assert.notEqual(ds[0],ds[1]);
  });
  await ok('hoja · al imprimir: barra oculta, una hoja A4, 12 QR por hoja',async()=>{
    await popup.emulateMedia({media:'print'});
    assert.equal(await popup.locator('.bar').evaluate(e=>getComputedStyle(e).display),'none');
    const one=pdfPages(await popup.pdf({preferCSSPageSize:true,printBackground:true}));
    assert.equal(one.pages,1);
    assert.ok(one.box&&Math.abs(+one.box[1]-595.28)<2&&Math.abs(+one.box[2]-841.89)<2,`tamaño ${one.box?.[0]}`);
    const size=await popup.locator('figure.qr .code').first().evaluate(e=>e.getBoundingClientRect().width);
    assert.ok(size>150&&size<170,`QR de ~42 mm en papel (${size}px)`);
    await popup.close();
    /* 10 mesas más: 13 activas → dos hojas, 12 en la primera */
    await serial(async()=>{await as(OWNER);try{for(let i=2;i<=11;i++)await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,$2)`,[R1,`Mesa ${i}`])}finally{await admin()}});
    await page.evaluate(()=>window.__qr.render());
    await box.getByRole('button',{name:'Hoja A4 para imprimir (13 mesas)'}).waitFor();
    popup=await openSheet();await popup.emulateMedia({media:'print'});
    assert.deepEqual(await popup.locator('section.page').evaluateAll(s=>s.map(x=>x.querySelectorAll('figure.qr').length)),[12,1]);
    assert.equal(pdfPages(await popup.pdf({preferCSSPageSize:true})).pages,2);
    await popup.close();
  });
  await ok('hoja · si el navegador bloquea la pestaña, el aviso lo dice y queda el enlace «Abrir la hoja A4»',async()=>{
    await page.evaluate(()=>{window.open=()=>null});
    await box.locator('[data-qr-sheet]').click();
    await page.locator('[role=status]').getByText(/no dejó abrir otra pestaña/).waitFor();
    const href=await box.locator('[data-qr-sheet-link]').getAttribute('href');
    assert.match(href,/^blob:/);
    const p2=await ctx.newPage();await p2.goto(href);
    assert.equal(await p2.locator('figure.qr').count(),13);await p2.close();
    assert.deepEqual(errors,[]);
  });
  await ctx.close();

  const mctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const m=await mountPanel(await mctx.newPage());
  await ok('móvil · las cifras por mesa y el botón de la hoja se ven',async()=>{
    assert.equal(await row(m.box,code['Mesa 1']).innerText(),'5 escaneos en 30 días · 2 en 7 días');
    assert.ok(await m.box.locator('[data-qr-sheet]').isVisible());assert.deepEqual(m.errors,[]);
  });
  await mctx.close();

  /* interruptor: el mismo arranque que restaurant-cloud-preview.js (enabled → mount), con el servidor de verdad */
  for(const [label,envs,want] of [
    ['apagado (sin RESTAURANT_QR_TEST)',{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'},false],
    ['Producción, aunque lleve el interruptor',{COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:R1,VERCEL_ENV:'production',RESTAURANT_QR_TEST:'1'},false],
    ['encendido en Preview',{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESTAURANT_QR_TEST:'1'},true]]){
    const c=await browser.newContext();const p=await c.newPage();const replies=[];
    await p.route('**/api/quotes',async route=>{const r=await callQuotes(JSON.parse(route.request().postData()),envs);replies.push(JSON.parse(r.body));
      route.fulfill({status:r.status,contentType:'application/json',body:r.body})});
    await p.goto(`${BASE}/q.html?c=bad&r=nope`);
    const mounted=await p.evaluate(async R1=>{
      const panel=document.createElement('div');document.body.replaceChildren(panel);const asked=[];
      const m=await import('/studio-qr.mjs');
      if(await m.enabled({projectId:R1}))m.mount(panel,{request:async path=>{asked.push(path);return []},projectId:R1});
      await new Promise(r=>setTimeout(r,150));
      return {panel:!!panel.querySelector('[data-qr-tables]'),sheet:!!panel.querySelector('[data-qr-sheet]'),asked};
    },R1);
    await ok(`interruptor ${label} · ${want?'monta el panel':'Studio no monta nada ni pide restaurant_qr_*'}`,async()=>{
      assert.equal(mounted.panel,want);assert.equal(mounted.asked.length>0,want);assert.equal(mounted.sheet,false);
      if(want)assert.deepEqual([replies[0].ok,replies[0].enabled],[true,true]);
      else if(envs.VERCEL_ENV==='production')assert.notEqual(replies[0].enabled,true);
      else assert.deepEqual([replies[0].ok,replies[0].enabled],[true,false]);
    });
    await c.close();
  }
}finally{await browser.close();server.close()}
console.log(`M03_HOJA_ESCANEOS_PASS ${n}`);
