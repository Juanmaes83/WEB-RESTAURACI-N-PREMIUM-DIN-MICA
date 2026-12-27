/* Momentos · lote 5: Marcado a Fuego, La Conserva y El Retorno (momentos-volver.html).
     node tests/momentos-volver-e2e.mjs [datos] [dormido] [fuego] [conserva] [retorno]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW. /api/quotes simulado: ninguna petición lleva datos fuera. Capturas en tests/screenshots/momentos-volver/. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const V=createRequire(import.meta.url)('../momentos-volver-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-volver';fs.mkdirSync(SHOTS,{recursive:true});
const NOW=new Date('2026-12-27T17:00:00Z');

if(part('datos')){
  await ok('fuego · solo valen visitas con fecha, ya pasadas y una vez cada una',()=>{
    const l=[{id:1,date:'2026-12-01'},{id:1,date:'2026-12-01'},{id:2,date:'2026-12-01'},{id:3,date:'2026-12-28'},{id:4,date:'2026-02-30'},{id:5},null,{date:'2026-11-02'},{date:'2026-11-02'},{id:6,date:'2026-12-27'}];
    assert.deepEqual(V.visits(l,NOW,'Europe/Madrid').map(v=>v.date),['2026-11-02','2026-12-01','2026-12-01','2026-12-27']);assert.deepEqual(V.visits(null,NOW),[]);
    /* a las 23:30 UTC en Madrid ya es mañana */
    assert.equal(V.visits([{date:'2026-12-28'}],new Date('2026-12-27T23:30:00Z'),'Europe/Madrid').length,1);
  });
  await ok('fuego · la décima completa la tabla y la undécima estrena otra',()=>{
    for(let n=0;n<=45;n++){const b=V.board(n,10);assert.equal((b.board-1)*10+b.marks,n);assert.equal(b.left,10-b.marks);assert.equal(b.complete,n>0&&n%10===0)}
    assert.equal(V.leftText(V.board(9)),'Te falta una visita para completar la tabla');assert.equal(V.leftText(V.board(10)),'Tabla completa');assert.equal(V.board(11).board,2);
  });
  await ok('conserva · se guarda fecha, plato y cuántos erais: ni nombre, ni teléfono, ni correo',()=>{
    const s=V.make({date:'2026-12-26',dish:'  Merluza\n en salsa verde ',people:2,name:'Ana',phone:'600',email:'a@b.c'},NOW);assert.deepEqual(s,{v:1,date:'2026-12-26',dish:'Merluza en salsa verde',people:2});
    for(const v of [null,{date:'2026-12-29',dish:'x'},{date:'2026-12-26'},{date:'ayer',dish:'x'},{date:'2025-11-01',dish:'x'}])assert.equal(V.make(v,NOW),null);assert.equal(V.make({date:'2026-12-26',dish:'x',people:'muchos'},NOW).people,null);
  });
  await ok('conserva · se abre al año, 30 días, y después no existe',()=>{
    const s={v:1,date:'2026-12-26',dish:'x'},at=d=>V.jar(s,new Date(d+'T12:00:00Z'),'Europe/Madrid');assert.equal(at('2026-12-27').left,364);assert.equal(at('2027-12-25').phase,'cerrado');assert.equal(at('2027-12-26').phase,'abierto');assert.equal(at('2028-01-25').phase,'abierto');assert.equal(at('2028-01-26').phase,'caducado');
    assert.equal(V.anniversary('2024-02-29'),'2025-02-28');assert.equal(V.anniversary('2027-03-01'),'2028-03-01');
    const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};assert.equal(V.store(st,'a',s),true);assert.deepEqual(V.load(st,'a',NOW),s);assert.equal(V.load(st,'otro',NOW),null);
    assert.equal(V.load(st,'a',new Date('2028-02-01T12:00:00Z')),null);assert.equal(m.size,0);st.setItem('momentos-conserva:a','{roto');assert.equal(V.load(st,'a',NOW),null);assert.equal(m.size,0);
    const no={getItem(){throw 1},setItem(){throw 1},removeItem(){throw 1}};assert.equal(V.store(no,'a',s),false);assert.equal(V.load(no,'a',NOW),null);assert.equal(V.drop(no,'a'),false);
  });
  await ok('conserva · el aviso del calendario está bien escrito y nada se cuela en él',()=>{
    const t=V.ics(V.jar({v:1,date:'2026-12-26',dish:'Arroz; con, cosas\\ñ'},NOW),{place:'Casa Inés\r\nATTENDEE:x',url:'javascript:1',now:NOW});assert.ok(t.endsWith('END:VCALENDAR\r\n'));assert.ok(!/[^\r]\n/.test(t));assert.match(t,/DTSTART;VALUE=DATE:20271226\r\nDTEND;VALUE=DATE:20271227/);assert.match(t,/Arroz\\; con\\, cosas\\\\ñ/);
    assert.ok(!/^ATTENDEE/m.test(t)&&!/javascript/.test(t));for(const l of t.split('\r\n'))assert.ok(Buffer.byteLength(l)<=75,l);assert.equal(V.ics({known:false}),'');
  });
  await ok('retorno · abierta, cerrada y vuelve solo si el local lo confirma; los votos, todos o ninguno',()=>{
    const d=[{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'}],p=x=>V.poll({dishes:d,...x},NOW,'Europe/Madrid');assert.equal(p({ends:'2026-12-27'}).endsText,'Último día para votar');assert.equal(p({ends:'2026-12-28'}).endsText,'Puedes votar hasta mañana');assert.equal(p({ends:'2026-12-26'}).phase,'cerrada');assert.equal(p({}).phase,'abierta');assert.equal(p({}).endsText,'');
    assert.equal(p({ends:'2026-12-26',votes:{a:9,b:1,c:1}}).phase,'cerrada');const w=p({returns:{dish:'b',from:'2027-01-05'}});assert.equal(w.winner.id,'b');assert.equal(w.here,false);assert.equal(p({returns:{dish:'z',from:'2027-01-05'}}).phase,'abierta');assert.equal(p({returns:{dish:'b'}}).phase,'abierta');
    assert.equal(V.poll({dishes:[d[0],d[0]]},NOW).known,false);assert.equal(V.poll({dishes:[...d,{id:'d',name:'D'}]},NOW).dishes.length,3);
    assert.equal(V.tally({a:1,b:2},d).known,false);assert.equal(V.tally({a:1,b:2,c:-1},d).known,false);assert.equal(V.tally(null,d).known,false);const t=V.tally({a:1,b:3,c:3},d);assert.equal(t.total,7);assert.deepEqual(t.top,['b','c']);assert.equal(t.rows[0].text,'1 voto');assert.deepEqual(V.tally({a:0,b:0,c:0},d).top,[]);
  });
  await ok('biblioteca · cada foto está guardada, catalogada y con su procedencia',()=>{
    const list=JSON.parse(fs.readFileSync('assets/biblioteca/catalogo.json','utf8')).familias['momentos-volver'],base='assets/biblioteca/momentos-volver/',pz=Object.values(JSON.parse(fs.readFileSync(base+'PROVENANCE.json','utf8')).piezas),disk=fs.readdirSync(base).filter(f=>!/^PROVENANCE/.test(f)).sort();
    assert.deepEqual(pz.map(p=>p.archivo).sort(),disk);assert.deepEqual(list.map(x=>x.file.slice(base.length)).sort(),disk);
    for(const p of pz){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(base+p.archivo)).digest('hex'),p.sha256,p.archivo);assert.ok(p.es&&p.en&&p.generacion.model&&p.generacion.job&&p.generacion.prompt,p.archivo);assert.match(p.archivo,/^[a-z0-9]+(-[a-z0-9]+)*\.webp$/)}
  });
}

if(['dormido','fuego','conserva','retorno'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,init=null,block=null}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:w<500,isMobile:w<500,acceptDownloads:true}),errors=[],out=[],page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/500|ERR_FAILED/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
  page.on('request',r=>{if(r.method()!=='GET')out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});if(init)await page.addInitScript(init);if(block)await page.route(block,r=>r.abort());
  await page.route('**/api/quotes',r=>fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}}));
  await page.goto(`${url}/momentos-volver.html${query}`);return {ctx,page,errors,out};
}
const awake=p=>p.waitForFunction(()=>document.documentElement.dataset.momentos==='awake',null,{timeout:30000});
const shot=(p,n,full)=>p.screenshot({path:`${SHOTS}/${n}.jpg`,type:'jpeg',quality:82,fullPage:!!full});
const noOverflow=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desborde horizontal');
/* cada botón visible: dentro del ancho, de 44 px o más, bajo la barra y sin otro encima (se baja hasta él si hace falta) */
const buttons=p=>p.evaluate(()=>{const bad=[],top=document.querySelector('#bar').getBoundingClientRect().bottom;for(const b of document.querySelectorAll('.mo button')){if(!b.getClientRects().length||getComputedStyle(b).visibility==='hidden'||b.disabled)continue;b.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(r.left<-3||r.right>innerWidth+3||r.top<top-.5||r.height<44||(e!==b&&!b.contains(e)))bad.push([b.textContent||b.ariaLabel,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom),e?.className])}scrollTo(0,0);return bad});
const clean=async(...l)=>{for(const x of l){assert.deepEqual(x.errors,[]);assert.equal(x.out.filter(r=>!/heroes-status/.test(r)).length,0,x.out.join());await x.ctx.close()}};
const text=(p,s)=>p.locator(s).first().innerText(),btn=(p,name)=>p.getByRole('button',{name}).first();
/* un píxel de margen por el redondeo del texto */
const same=(a,b)=>assert.ok(Math.abs(a-b)<=1,`la página salta: ${a} y ${b}`);
const height=(p,id)=>p.evaluate(id=>Math.round(document.getElementById(id).getBoundingClientRect().height),id);

if(part('dormido'))await ok('dormido · apagado o con error no se enseña nada, no se piden fotos ni se toca lo guardado',async()=>{
  for(const o of [{enabled:false},{fail:true}]){const x=await open('',o);await x.page.waitForFunction(()=>document.documentElement.dataset.momentos==='asleep');assert.equal(await x.page.locator('#mo').count(),0);assert.match(await text(x.page,'#gate'),/no disponible/);assert.equal(await x.page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/webp/.test(r.name)).length+localStorage.length),0);await clean(x)}
  const all=await open('');await awake(all.page);assert.equal(await all.page.locator('main .mo').count(),3);await noOverflow(all.page);assert.equal(await all.page.evaluate(()=>localStorage.length),0);await clean(all);
});

if(part('fuego')){
  const st=p=>p.evaluate(()=>momentos.fuego.state()),marks=(p,n)=>p.waitForFunction(n=>{const s=momentos.fuego.state();return s.marks===n&&s.m.filter(v=>v===1).length>=n},n,{timeout:20000}),quiet=p=>p.waitForFunction(()=>momentos.fuego.state().still,null,{timeout:25000});
  await ok('fuego · enseña las visitas del club y marca la nueva con el botón',async()=>{
    const x=await open('?pieza=fuego&dia=2026-12-27'),p=x.page;await awake(p);let s=await st(p);assert.deepEqual([s.burnt,s.total,s.pending,s.marks,s.target],[6,7,1,6,6]);assert.match(await text(p,'.mo-f-n'),/6\s*de 10 visitas/);assert.match(await text(p,'.mo-f-nueva'),/Visita nueva: jueves 24 de diciembre/);assert.deepEqual(await buttons(p),[]);await noOverflow(p);
    await btn(p,'Marcarla a fuego').click();await p.waitForFunction(()=>momentos.fuego.state().p>.5);await shot(p,'fuego-hierro-1280');await marks(p,7);assert.match(await text(p,'.mo-f-dicho'),/Te faltan 3 visitas/);assert.equal(await p.locator('.mo-f-nueva').count(),0);assert.equal(await p.getByRole('button',{name:'Marcarla a fuego'}).count(),0);await shot(p,'fuego-brasa-1280');
    await p.locator('.mo-fuego summary').click();assert.equal(await p.locator('.mo-fuego details p').count(),7);await btn(p,'Reservar la próxima').click();assert.match(await text(p,'#toast'),/No se envía nada/);await quiet(p);await clean(x);
  });
  await ok('fuego · apretando la madera: si se suelta antes se queda a medias y luego sigue',async()=>{
    const x=await open('?pieza=fuego'),p=x.page;await awake(p);await p.waitForTimeout(300);const b=await p.locator('.mo-f-punto').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.waitForFunction(()=>momentos.fuego.state().p>.25);await p.mouse.up();await p.waitForTimeout(500);
    let s=await st(p);assert.ok(s.p>.2&&s.p<1,String(s.p));assert.equal(s.burnt,6);await p.waitForTimeout(300);assert.equal((await st(p)).p,s.p);await p.mouse.down();await marks(p,7);await p.mouse.up();assert.equal((await st(p)).burnt,7);await clean(x);
  });
  await ok('fuego · la décima completa el dibujo y la siguiente estrena tabla',async()=>{
    const x=await open('?pieza=fuego&visitas=11&vistas=9'),p=x.page;await awake(p);await btn(p,'Marcarla a fuego').click();await p.waitForFunction(()=>{const s=momentos.fuego.state();return s.complete&&s.m[10]===1},null,{timeout:20000});assert.match(await text(p,'.mo-f-premio'),/Postre de la casa para dos/);await shot(p,'fuego-completa-1280');
    await btn(p,'Sacar otra tabla').click();let s=await st(p);assert.deepEqual([s.board,s.marks,s.pending],[2,0,1]);assert.match(await text(p,'.mo-f-dicho'),/Tabla 2\. Te faltan 10/);await btn(p,'Marcarla a fuego').click();await marks(p,1);assert.equal((await st(p)).burnt,11);await clean(x);
    const z=await open('?pieza=fuego&visitas=0');await awake(z.page);s=await st(z.page);assert.deepEqual([s.marks,s.pending,s.target],[0,0,-1]);assert.equal(await z.page.locator('.mo-fuego details').isHidden(),true);await clean(z);
  });
  await ok('fuego · sin movimiento, sin WebGL, sin fotos y en móvil sin que salte la página',async()=>{
    const a=await open('?pieza=fuego&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.equal((await st(p)).webgl,false);await btn(p,'Marcarla a fuego').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>momentos.fuego.state().marks===7);assert.equal((await st(p)).m[6],1);await shot(p,'fuego-calma-1280');
    const m=await open('?pieza=fuego',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'fuego');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await btn(m.page,'Marcarla a fuego').tap();await marks(m.page,7);same(await height(m.page,'fuego'),h0);await shot(m.page,'fuego-390',true);
    const s=await open('?pieza=fuego&visitas=12',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);
    const n=await open('?pieza=fuego',{block:/tabla-roble/});await awake(n.page);assert.match(await text(n.page,'.mo-f-n'),/6\s*de 10/);assert.equal(await n.page.locator('.mo-f-hierro').isHidden(),true);await clean(a,m,s,n);
  });
}

if(part('conserva')){
  const st=p=>p.evaluate(()=>momentos.conserva.state()),raw=p=>p.evaluate(()=>localStorage.getItem('momentos-conserva:ensayo-lote-5'));
  await ok('conserva · no guarda nada hasta que se pulsa el botón que lo explica; vaciar lo borra',async()=>{
    const x=await open('?pieza=conserva&dia=2026-12-27'),p=x.page;await awake(p);assert.equal(await raw(p),null);assert.match(await text(p,'.mo-c-ley'),/solo en este navegador\. El restaurante no lo recibe y no se envía nada\. Dura hasta el martes 25 de enero de 2028; pasado ese día, se borra al volver a esta página/);assert.deepEqual(await buttons(p),[]);await noOverflow(p);await shot(p,'conserva-nueva-1280');
    await btn(p,'Gambas al ajillo').click();assert.equal(await raw(p),null);assert.equal(await btn(p,'Gambas al ajillo').getAttribute('aria-pressed'),'true');await btn(p,'Cerrar el tarro en este navegador').click();assert.deepEqual(JSON.parse(await raw(p)),{v:1,date:'2026-12-26',dish:'Gambas al ajillo',people:2});
    await p.waitForFunction(()=>momentos.conserva.state().cork==='puesto',null,{timeout:15000});assert.equal(await text(p,'.mo-c-h'),'Faltan 364 días');await shot(p,'conserva-cerrada-1280');
    /* al volver otro día sigue ahí */
    await p.reload();await awake(p);assert.equal((await st(p)).phase,'cerrado');await btn(p,'Vaciar el tarro').click();assert.match(await text(p,'.mo-c-h'),/¿Lo vaciamos\?/);await btn(p,'Volver').click();assert.ok(await raw(p));await btn(p,'Vaciar el tarro').click();await btn(p,'Sí, vaciar').click();assert.equal(await raw(p),null);assert.equal((await st(p)).phase,'nuevo');assert.match(await text(p,'.mo-nota'),/Tarro vacío/);await clean(x);
  });
  await ok('conserva · el aviso se descarga para el calendario del cliente, sin enviar nada',async()=>{
    const x=await open('?pieza=conserva&dia=2026-12-27'),p=x.page;await awake(p);await btn(p,'Cerrar el tarro').click();const [d]=await Promise.all([p.waitForEvent('download'),btn(p,'Ponerlo en mi calendario').click()]);assert.equal(d.suggestedFilename(),'tarro-aniversario.ics');const t=fs.readFileSync(await d.path(),'utf8');assert.match(t,/DTSTART;VALUE=DATE:20271226/);assert.match(t.replace(/\r\n /g,''),/SUMMARY:Hace un año: Merluza en salsa verde en Casa Inés/);await clean(x);
  });
  await ok('conserva · al año se abre con la propuesta del local y, pasado el plazo, se borra al entrar',async()=>{
    const jar=d=>`localStorage.setItem('momentos-conserva:ensayo-lote-5',JSON.stringify({v:1,date:'${d}',dish:'Merluza en salsa verde',people:2}))`;
    const x=await open('?pieza=conserva&dia=2027-12-26',{init:jar('2026-12-26')}),p=x.page;await awake(p);await p.waitForFunction(()=>momentos.conserva.state().glow>.9,null,{timeout:15000});assert.equal(await text(p,'.mo-c-h'),'Merluza en salsa verde');assert.match(await text(p,'.mo-c-dicho'),/Sábado 26 de diciembre de 2026, mesa para dos\. Si vuelves este mes/);await shot(p,'conserva-aniversario-1280');await btn(p,'Reservar mesa').click();assert.match(await text(p,'#toast'),/No se envía nada/);
    const y=await open('?pieza=conserva&dia=2028-01-26',{init:`if(!sessionStorage.x){sessionStorage.x=1;${jar('2026-12-26')}}`});await awake(y.page);assert.equal(await raw(y.page),null);assert.equal((await st(y.page)).phase,'nuevo');
    const z=await open('?pieza=conserva&dia=2026-12-27');await awake(z.page);await btn(z.page,'Cerrar el tarro').click();await btn(z.page,'Ver el aniversario (ensayo)').click();assert.equal((await st(z.page)).phase,'abierto');await clean(x,y,z);
  });
  await ok('conserva · si el navegador no deja guardar, lo dice; y en calma, sin WebGL y en móvil',async()=>{
    const b=await open('?pieza=conserva',{init:`Object.defineProperty(window,'localStorage',{get(){throw new Error('bloqueado')}})`});await awake(b.page);await btn(b.page,'Cerrar el tarro').click();assert.match(await text(b.page,'.mo-nota'),/no deja guardar/);assert.equal((await st(b.page)).phase,'nuevo');
    const a=await open('?pieza=conserva&webgl=0',{reduced:true});await awake(a.page);await btn(a.page,'Cerrar el tarro').click();assert.equal((await st(a.page)).cork,'puesto');await shot(a.page,'conserva-calma-1280');
    const m=await open('?pieza=conserva',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'conserva');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await btn(m.page,'Cerrar el tarro en este teléfono').tap();same(await height(m.page,'conserva'),h0);await btn(m.page,'Ver el aniversario (ensayo)').tap();same(await height(m.page,'conserva'),h0);assert.deepEqual(await buttons(m.page),[]);await shot(m.page,'conserva-390',true);
    const s=await open('?pieza=conserva',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);await clean(a,b,m,s);
  });
}

if(part('retorno')){
  const st=p=>p.evaluate(()=>momentos.retorno.state()),dish=(p,k)=>p.locator(`[data-plato="${k}"]`);
  await ok('retorno · se levantan las campanas, se vota uno, se cambia y los votos solo salen al votar',async()=>{
    const x=await open('?pieza=retorno'),p=x.page;await awake(p);assert.equal(await p.locator('.mo-r-res:visible').count(),0);assert.deepEqual(await buttons(p),[]);await noOverflow(p);await p.waitForTimeout(900);await shot(p,'retorno-campanas-1280');
    await btn(p,'Levantar la campana: Rabo de toro').click();await p.waitForFunction(()=>momentos.retorno.state().up[0]);assert.equal((await st(p)).mine,null);const y0=await p.evaluate(()=>document.querySelector('[data-plato="cordero"] h3').getBoundingClientRect().y);
    await btn(p,'Que vuelva: Cordero al horno').click();await p.waitForFunction(()=>momentos.retorno.state().mine==='cordero');assert.match(await dish(p,'cordero').locator('.mo-r-res').innerText(),/64 votos · 48 %/);assert.equal(await dish(p,'cordero').locator('.mo-b').getAttribute('aria-pressed'),'true');assert.equal(await p.evaluate(()=>document.querySelector('[data-plato="cordero"] h3').getBoundingClientRect().y),y0);
    /* pulsar otra vez no suma; cambiar mueve el voto, no añade otro */
    await dish(p,'cordero').locator('.mo-b').click();assert.match(await dish(p,'cordero').locator('.mo-r-res').innerText(),/64 votos/);await btn(p,'Cambiar a este: Moussaka').click();await p.waitForFunction(()=>momentos.retorno.state().mine==='moussaka');assert.match(await dish(p,'cordero').locator('.mo-r-res').innerText(),/63 votos/);assert.match(await dish(p,'moussaka').locator('.mo-r-res').innerText(),/29 votos/);
    await p.waitForFunction(()=>{const l=momentos.retorno.state().lamps;return l[2]>1&&l[0]<.4});await shot(p,'retorno-voto-1280');await clean(x);
  });
  await ok('retorno · si el voto no se guarda no se cuenta',async()=>{
    const x=await open('?pieza=retorno&voto=falla'),p=x.page;await awake(p);await btn(p,'Que vuelva: Moussaka').click();await p.waitForFunction(()=>/No se ha podido guardar/.test(document.querySelector('.mo-retorno .mo-nota').textContent));assert.equal((await st(p)).mine,null);assert.equal(await p.locator('.mo-r-res:visible').count(),0);await clean(x);
  });
  await ok('retorno · cerrada no se vota ni se anuncia ganador; vuelve el que confirma el local',async()=>{
    const c=await open('?pieza=retorno&fase=cerrada');await awake(c.page);assert.equal(await c.page.locator('.mo-r-texto .mo-b:visible').count(),0);assert.match(await text(c.page,'.mo-r-dicho'),/El restaurante dirá aquí qué plato vuelve/);assert.deepEqual((await st(c.page)).up,[true,true,true]);
    const v=await open('?pieza=retorno&fase=vuelve&dia=2026-12-27'),p=v.page;await awake(p);await p.waitForFunction(()=>momentos.retorno.state().up[1]);assert.equal(await text(p,'.mo-r-h'),'Cordero al horno');assert.match(await text(p,'.mo-r-dicho'),/En la carta desde el martes 5 de enero/);assert.deepEqual((await st(p)).up,[false,true,false]);await p.waitForTimeout(1200);await shot(p,'retorno-vuelve-1280');
    const xs=await p.evaluate(()=>['rabo','cordero','moussaka'].map(k=>document.querySelector(`[data-plato="${k}"]`).getBoundingClientRect().x));assert.ok(xs[0]<xs[1]&&xs[1]<xs[2]);await btn(p,'Reservar para probar Cordero al horno').click();assert.match(await text(p,'#toast'),/No se envía nada/);await clean(c,v);
  });
  await ok('retorno · con teclado, en calma, sin WebGL y en móvil',async()=>{
    const a=await open('?pieza=retorno&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.deepEqual((await st(p)).up,[true,true,true]);await btn(p,'Que vuelva: Rabo de toro').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>momentos.retorno.state().mine==='rabo');await shot(p,'retorno-calma-1280');
    const m=await open('?pieza=retorno',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'retorno');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await btn(m.page,'Que vuelva: Cordero al horno').tap();await m.page.waitForFunction(()=>momentos.retorno.state().mine==='cordero');same(await height(m.page,'retorno'),h0);await m.page.waitForTimeout(1000);await shot(m.page,'retorno-390',true);
    const s=await open('?pieza=retorno',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);await clean(a,m,s);
  });
}
await browser.close();server.close();
}
console.log(`\nMomentos lote 5: ${pass} comprobaciones superadas`);
