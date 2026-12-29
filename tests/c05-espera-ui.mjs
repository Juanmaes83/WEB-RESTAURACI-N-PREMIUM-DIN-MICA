/* C05 · lista de espera: página del cliente (espera.html) y panel del equipo (studio-waitlist.mjs) en Chromium,
   con una lista simulada que imita la candidata (un apunte por clave, una mesa ofrecida a una sola persona).
     node tests/c05-espera-ui.mjs */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {positionText,graceText} from '../espera.mjs';
import {waitedMinutes,graceLeft,doorUrl,enabled} from '../studio-waitlist.mjs';
import {waitlistEnabled} from '../server/waitlist.mjs';
import {readFileSync} from 'node:fs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555';
await ok('textos: posición aproximada y gracia',async()=>{
  assert.equal(positionText(0),'Eres el siguiente.');assert.equal(positionText(1),'Hay 1 grupo delante de ti.');assert.equal(positionText(3),'Hay 3 grupos delante de ti.');
  assert.equal(graceText(245),'Tienes 4:05 para presentarte.');assert.match(graceText(0),/ha terminado/);
  assert.equal(waitedMinutes('2026-12-21T20:00:00Z',Date.parse('2026-12-21T20:12:30Z')),12);
  assert.equal(graceLeft('2026-12-21T20:05:00Z',Date.parse('2026-12-21T20:04:00Z')),60);
  assert.equal(doorUrl('https://casa.example',R),'https://casa.example/espera.html?r='+R);
});

/* lista simulada en Node, compartida por la página del cliente y el panel */
const L={open:false,grace:5,max:6,rows:[],id:0};
const view=w=>({ticket:w.ticket,status:w.status,guest:w.guest,party:w.party,
  ahead:w.status==='waiting'?L.rows.filter(o=>o.status==='waiting'&&o.id<w.id).length:null,
  table:['offered','coming'].includes(w.status)?w.offered_table:null,
  graceSeconds:['offered','coming'].includes(w.status)?Math.max(0,Math.round((Date.parse(w.offer_until)-Date.now())/1000)):null});
const active=w=>['waiting','offered','coming'].includes(w.status);
let ESPERA_ON=true;const seenActions=[];
function api(b){
  /* la marca del local (C17) pregunta si está despierta; aquí, dormida */if(b.action==='marca-status')return [200,{ok:true,enabled:false}];
  seenActions.push(b.action);
  if(b.action==='espera-status')return [200,{ok:true,enabled:ESPERA_ON}];
  if(b.action==='wait'){
    const ex=L.rows.find(w=>w.key===b.key&&active(w));if(ex)return [200,{ok:true,entry:view(ex)}];
    if(!L.open)return [409,{ok:false,reason:'closed'}];
    if(b.party>L.max)return [422,{ok:false,reason:'party',maxParty:L.max}];
    const w={id:++L.id,ticket:'00000000-0000-4000-8000-'+String(L.id).padStart(12,'0'),key:b.key,guest:b.guest,party:b.party,status:'waiting',created_at:new Date().toISOString()};
    L.rows.push(w);return [201,{ok:true,entry:view(w)}];
  }
  const w=L.rows.find(x=>x.ticket===b.ticket);if(!w)return [404,{ok:false,status:404,reason:'unknown'}];
  if(b.action==='waitAnswer'){if(b.answer==='confirm'&&w.status==='offered')w.status='coming';else if(b.answer==='leave'&&['waiting','offered'].includes(w.status))w.status='left'}
  return [200,{ok:true,entry:view(w)}];
}
function rest(method,path,body){
  if(path.includes('restaurant_waitlist_settings')){
    if(method==='POST'){Object.assign(L,{open:body.open,grace:body.grace_minutes,max:body.max_party});return null}
    return [{open:L.open,grace_minutes:L.grace,max_party:L.max}];
  }
  if(method==='PATCH'){const w=L.rows.find(x=>x.id===Number(path.split('id=eq.')[1]));
    if(body.status==='offered'){if(L.rows.some(o=>o!==w&&['offered','coming'].includes(o.status)&&o.offered_table===body.offered_table))throw new Error('409');
      w.offered_table=body.offered_table;w.offer_until=new Date(Date.now()+L.grace*60000).toISOString()}
    w.status=body.status;if(body.status==='seated')w.status_at=new Date().toISOString();return null}
  if(path.includes('status=eq.seated'))return L.rows.filter(w=>w.status==='seated').map(w=>({id:w.id}));
  return L.rows.filter(active).map(w=>({id:w.id,guest:w.guest,party:w.party,status:w.status,offered_table:w.offered_table||null,offer_until:w.offer_until||null,created_at:w.created_at}));
}

const {server,url:BASE}=await startServer(0);
const b=await chromium.launch();
async function staff(viewport){
  const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.exposeFunction('__rest',(m,path,body)=>JSON.stringify(rest(m,path,body)??null));
  await p.route(BASE+'/c05-vacia.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><body><div id="panel"></div></body></html>'}));
  await p.goto(BASE+'/c05-vacia.html');
  await p.evaluate(async R=>{
    const request=async(path,{method='GET',body}={})=>{const r=await window.__rest(method,path,body??null);const v=JSON.parse(r);return v};
    window.__request=request;
    const m=await import('/studio-waitlist.mjs');await m.mount(document.querySelector('#panel'),{request,projectId:R,refreshMs:0});
  },R);
  return {p,errs,reload:async()=>{await p.evaluate(async R=>{document.querySelector('#panel').replaceChildren();const m=await import('/studio-waitlist.mjs');await m.mount(document.querySelector('#panel'),{request:window.__request,projectId:R,refreshMs:0})},R)}};
}
async function client(viewport){
  const ctx=await b.newContext({viewport});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(BASE+'/api/quotes',async r=>{const [status,body]=api(JSON.parse(r.request().postData()));await r.fulfill({status,contentType:'application/json',body:JSON.stringify({status,...body})})});
  await p.goto(`${BASE}/espera.html?r=${R}&n=Casa%20Ficticia`);return {p,errs,ctx};
}
const join=async(p,guest,party)=>{await p.locator('#es-guest').fill(guest);await p.locator('#es-party').fill(String(party));await p.getByRole('button',{name:'Apuntarme'}).click();await p.waitForTimeout(150)};

await ok('flujo completo · cerrada, se abre, dos clientes en cola, oferta única, «voy», sentado y medición',async()=>{
  const S=await staff({width:1280,height:900});
  const A=await client({width:390,height:844}),B=await client({width:390,height:844});
  /* 22/12: sin mensaje, la página no pinta «null» (visto en la Preview del ensayo) */
  assert.doesNotMatch(await A.p.locator('main').innerText(),/\bnull\b/);
  await join(A.p,'Ana',2);
  assert.match(await A.p.locator('[role=status]').innerText(),/cerrada/);
  assert.match(await S.p.locator('[data-wait-summary]').innerText(),/Cerrada · 0 esperando/);
  await S.p.locator('[data-wait-toggle]').click();await S.p.waitForTimeout(150);
  assert.equal(L.open,true);
  await join(A.p,'Ana',2);await join(B.p,'Luis',4);
  assert.equal(await A.p.locator('[data-ahead]').getAttribute('data-ahead'),'0');
  assert.match(await B.p.locator('main').innerText(),/2º[\s\S]*Hay 1 grupo delante de ti/);
  await A.p.reload();await A.p.waitForTimeout(150);                                  /* recargar no duplica: misma posición */
  assert.equal(L.rows.length,2);assert.match(await A.p.locator('main').innerText(),/1º/);
  await S.reload();
  assert.match(await S.p.locator('[data-wait-summary]').innerText(),/Abierta · 2 esperando · 0 mesas rellenadas/);
  const ana=S.p.locator('[data-wait]').filter({hasText:'Ana'});
  await ana.getByRole('textbox').fill('Mesa 4');await ana.getByRole('button',{name:'Ofrecer mesa'}).click();await S.p.waitForTimeout(150);
  const luis=S.p.locator('[data-wait]').filter({hasText:'Luis'});
  await luis.getByRole('textbox').fill('Mesa 4');await luis.getByRole('button',{name:'Ofrecer mesa'}).click();await S.p.waitForTimeout(150);
  assert.match(await S.p.locator('[data-wait-live]').innerText(),/ya está ofrecida a otra persona/);
  await A.p.reload();await A.p.waitForTimeout(200);
  assert.match(await A.p.locator('[data-offer]').innerText(),/Tu mesa está lista[\s\S]*Mesa 4[\s\S]*Tienes [45]:\d\d para presentarte/);
  await A.p.getByRole('button',{name:'Voy'}).click();await A.p.waitForTimeout(150);
  assert.equal(await A.p.getByRole('button',{name:'Ya hemos avisado al equipo'}).isDisabled(),true);
  await S.reload();
  assert.match(await S.p.locator('[data-wait]').filter({hasText:'Ana'}).innerText(),/Viene · Mesa 4/);
  await S.p.locator('[data-wait]').filter({hasText:'Ana'}).getByRole('button',{name:'Sentado'}).click();await S.p.waitForTimeout(150);
  assert.match(await S.p.locator('[data-wait-summary]').innerText(),/1 esperando · 1 mesa rellenada hoy desde la lista/);
  await A.p.reload();await A.p.waitForTimeout(150);
  assert.match(await A.p.locator('main').innerText(),/Que aproveche/);
  for(const x of [S,A,B])assert.deepEqual(x.errs,[]);
  for(const p of [A.p,S.p])assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await A.ctx.close();await B.ctx.close();await S.p.close();
});
await ok('«no vino» libera la mesa; el cliente lo ve; «ya no vengo» saca de la lista',async()=>{
  const S=await staff({width:390,height:844});
  const luis=S.p.locator('[data-wait]').filter({hasText:'Luis'});
  await luis.getByRole('textbox').fill('Mesa 4');await luis.getByRole('button',{name:'Ofrecer mesa'}).click();await S.p.waitForTimeout(150);
  await S.p.locator('[data-wait]').filter({hasText:'Luis'}).getByRole('button',{name:'No vino'}).click();await S.p.waitForTimeout(150);
  assert.match(await S.p.locator('[data-wait-live]').innerText(),/Mesa 4 queda libre para el siguiente/);
  const C=await client({width:390,height:844});await join(C.p,'Eva',2);
  await C.p.getByRole('button',{name:'Ya no vengo'}).click();await C.p.waitForTimeout(150);
  assert.match(await C.p.locator('main').innerText(),/Has salido de la lista/);
  assert.equal(L.rows.find(w=>w.guest==='Eva').status,'left');
  assert.equal(L.rows.find(w=>w.guest==='Luis').status,'absent');
  assert.deepEqual([...S.errs,...C.errs],[]);
  assert.equal(await S.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await C.ctx.close();await S.p.close();
});
await ok('grupo mayor que el máximo y enlace sin local: mensajes claros',async()=>{
  const C=await client({width:390,height:844});await join(C.p,'Grupo',9);
  assert.match(await C.p.locator('[role=status]').innerText(),/más de 6 personas, habla con el equipo/);
  await C.p.goto(`${BASE}/espera.html`);assert.match(await C.p.locator('main').innerText(),/no es válido/);
  assert.deepEqual(C.errs,[]);await C.ctx.close();
});
await ok('dormida · apagada (lo normal, y siempre en Producción): la página lo dice, no apunta ni guarda nada; Studio no monta el panel',async()=>{
  assert.equal(waitlistEnabled({}),false);assert.equal(waitlistEnabled({WAITLIST_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(waitlistEnabled({WAITLIST_TEST:'1',VERCEL_ENV:'preview'}),true);
  const http=readFileSync(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(http,/action==='espera-status'\)return send\(res,\{status:200,ok:true,enabled:waitlistEnabled\(process\.env,p\.body\.restaurantId\)\}\)/);
  assert.match(http,/\['wait','waitStatus','waitAnswer'\]\.includes\(p\.body\.action\)&&!waitlistEnabled\(process\.env,p\.body\.restaurantId\)\)return send\(res,\{status:404,ok:false,reason:'espera'\}\)/);
  assert.match(readFileSync(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8'),/if \(await m\.enabled\(\{projectId:draft\.id\}\)\) m\.mount\(panel/);
  const f=(status,body)=>async()=>{if(status==='throw')throw new Error('red');return {ok:status<400,json:async()=>body}};
  assert.equal(await enabled({projectId:R,fetchImpl:f(200,{ok:true,enabled:true})}),true);
  for(const [s,x] of [[200,{ok:true,enabled:false}],[200,{ok:true}],[404,{ok:false}],[503,{ok:true,enabled:true}],['throw',null]])
    assert.equal(await enabled({projectId:R,fetchImpl:f(s,x)}),false,JSON.stringify([s,x]));
  ESPERA_ON=false;seenActions.length=0;
  try{
    const C=await client({width:390,height:844});
    await C.p.getByText('La lista de espera no está disponible ahora.').waitFor();
    assert.equal(await C.p.locator('form,#es-guest').count(),0);
    assert.deepEqual(seenActions,['espera-status']);
    assert.equal(await C.p.evaluate(()=>localStorage.length),0);
    assert.deepEqual(C.errs,[]);await C.ctx.close();
  }finally{ESPERA_ON=true}
});
await b.close();server.close();
console.log(`c05-espera-ui: ${n}/${n} PASS`);
