/* Momentos · lote 4: Las Horas de la Casa, Tirón de Mantel y ¿Cuántos Sois? (momentos-horas.html).
     node tests/momentos-horas-e2e.mjs [datos] [dormido] [horas] [mantel] [cuantos]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW. /api/quotes simulado: ninguna petición lleva datos fuera. Capturas en tests/screenshots/momentos-horas/. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const H=createRequire(import.meta.url)('../momentos-horas-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-horas';fs.mkdirSync(SHOTS,{recursive:true});
const DAY=[{key:'d',from:'9:00',to:'12:00'},{key:'v',from:'12:00',to:'13:30'},{key:'c',from:'13:30',to:'16:30'},{key:'m',from:'17:00',to:'19:30'},{key:'n',from:'20:00',to:'24:00'}];

if(part('datos')){
  await ok('horas · qué se sirve en cada minuto, el hueco dice cuándo se vuelve y lo mal escrito no existe',()=>{
    const m=H.moments(DAY);assert.equal(m.length,5);assert.equal(H.at(H.mins('13:29'),m).moment.key,'v');assert.equal(H.at(H.mins('13:30'),m).moment.key,'c');
    const g=H.at(H.mins('16:45'),m);assert.equal(g.open,false);assert.equal(g.next.key,'m');assert.equal(H.at(H.mins('23:59'),m).moment.key,'n');
    assert.deepEqual(H.moments([{from:'25:00',to:'9:00'},{from:'9:00'},{from:'9:00',to:'9:00'},null]),[]);assert.deepEqual(H.moments(null),[]);
    assert.deepEqual(H.moments([{key:'a',from:'9:00',to:'12:00'},{key:'b',from:'11:00',to:'13:00'}]).map(x=>x.key),['a']);const late=H.moments([{key:'x',from:'20:00',to:'2:00'}]);assert.equal(late[0].b,1560);assert.equal(H.hhmm(1500),'1:00');
    assert.equal(H.limit(0,m),540);assert.equal(H.limit(9999,m),1425);assert.equal(H.theTime('1:00'),'a la 1:00');assert.equal(H.theTime('13:30'),'a las 13:30');
  });
  await ok('horas · la aguja parada en un cuarto nunca deja dos fotos mezcladas y la luz no da saltos',()=>{
    const m=H.moments(DAY);for(let t=540;t<=1425;t+=15){const b=H.blend(t,m);assert.ok(b.mix===0||b.mix===1,`${H.hhmm(t)} ${b.mix}`)}
    const seen=t=>{const b=H.blend(t,m);return b.a+(b.b-b.a)*b.mix};for(let t=540;t<1425;t+=.5)assert.ok(Math.abs(seen(t+.5)-seen(t))<.06,H.hhmm(t));assert.equal(seen(H.mins('13:30')),2);
    assert.deepEqual(H.hands(H.mins('15:00')),{hour:90,minute:0});assert.deepEqual(H.hands(H.mins('13:30')),{hour:45,minute:180});assert.equal(H.turn(350,10),40);assert.equal(H.turn(10,350),-40);
  });
  await ok('horas · mesas libres solo si el local lo sabe de esa hora',()=>{
    const f={'14:00':2,'14:30':0,'15:00':1,'15:30':'4','16:00':-1};assert.equal(H.tables(840,f).text,'Quedan 2 mesas a las 14:00');assert.equal(H.tables(870,f).text,'No quedan mesas a las 14:30');assert.equal(H.tables(900,f).text,'Queda una mesa a las 15:00');
    for(const t of [930,960,975])assert.equal(H.tables(t,f).known,false);assert.equal(H.tables(840,null).known,false);
  });
  await ok('mantel · toca la carta de esta hora o la siguiente, y un tirón es un tirón',()=>{
    const c=[{from:'13:30',to:'16:30'},{from:'20:00',to:'1:00'}];assert.deepEqual(['14:00','18:00','21:00','0:30','8:00'].map(t=>H.cardAt(H.mins(t),c)),[0,1,1,1,0]);assert.equal(H.cardAt(600,[{},{}]),0);
    assert.deepEqual([[.4,0],[.1,1.5],[.1,.4],[.03,5],[0,0]].map(a=>H.pull(...a)),[true,true,false,false,false]);
  });
  await ok('cuántos · cada persona tiene su silla, de 2 a 200, y nadie se sienta encima de nadie',()=>{
    for(const r of [.5,1,1.8])for(let n=2;n<=200;n++){const s=H.seats(n,r);assert.equal(s.seats.length,n);assert.equal(s.tables.length,Math.ceil(n/20));assert.equal(s.tables.reduce((a,t)=>a+t.seats,0),n);
      if(n%9===0||n===200){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=s.seats[i],b=s.seats[j];assert.ok(a.side!==b.side||a.y!==b.y||Math.abs(a.x-b.x)>.55,`${n}: ${i} y ${j}`)}for(const t of s.tables)for(const u of s.tables)assert.ok(t===u||t.y!==u.y||t.x+t.len<u.x||u.x+u.len<t.x)}}
    /* al crecer el grupo, quien ya estaba sentado no se mueve */
    for(const [a,b] of [[20,48],[48,200],[6,12]]){const x=H.seats(a,1.2).seats,y=H.seats(b,1.2).seats;x.forEach((s,i)=>assert.ok(Math.abs(s.x-y[i].x)<1e-9&&s.y===y[i].y))}
    for(let n=2;n<=200;n++)assert.equal(H.people(H.slide(n)),n);assert.equal(H.whole('48'),48);assert.equal(H.whole('0'),2);assert.equal(H.whole('9999'),200);assert.equal(H.whole('hola'),null);
  });
  await ok('cuántos · la sala más pequeña en la que caben y el menú solo suma con precio cerrado y mínimo cumplido',()=>{
    const R=[{name:'Jardín',max:200},{name:'Comedor',max:30},{name:'Sin aforo'}];assert.equal(H.room(30,R).room.name,'Comedor');assert.equal(H.room(31,R).room.name,'Jardín');assert.deepEqual(H.room(201,R),{known:true,fits:false,max:200});assert.equal(H.room(5,[]).known,false);
    assert.deepEqual(H.quote(48,{price:'38 €',min:10}),{known:true,ok:true,each:'38 €',total:'1824 €'});assert.equal(H.quote(3,{price:'9,50 €'}).total,'28,50 €');assert.deepEqual(H.quote(6,{price:'38 €',min:10}),{known:true,ok:false,min:10});
    for(const p of ['desde 38 €','38-45 €','según mercado','',null])assert.equal(H.quote(20,{price:p}).known,false,String(p));assert.equal(H.quote(20,null).known,false);
  });
  await ok('biblioteca · cada foto está guardada, catalogada y con su procedencia',()=>{
    const list=JSON.parse(fs.readFileSync('assets/biblioteca/catalogo.json','utf8')).familias['momentos-horas-grupos'],base='assets/biblioteca/momentos-horas-grupos/',pz=Object.values(JSON.parse(fs.readFileSync(base+'PROVENANCE.json','utf8')).piezas),disk=fs.readdirSync(base).filter(f=>!/^PROVENANCE/.test(f)).sort();
    assert.deepEqual(pz.map(p=>p.archivo).sort(),disk);assert.deepEqual(list.map(x=>x.file.slice(base.length)).sort(),disk);
    for(const p of pz){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(base+p.archivo)).digest('hex'),p.sha256,p.archivo);assert.ok(p.es&&p.en&&p.generacion.model&&p.generacion.job&&p.generacion.prompt,p.archivo);assert.match(p.archivo,/^[a-z0-9]+(-[a-z0-9]+)*\.webp$/)}
  });
}

if(['dormido','horas','mantel','cuantos'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,init=null,block=null}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:w<500}),errors=[],out=[],page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/500|ERR_FAILED/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
  page.on('request',r=>{if(r.method()!=='GET')out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});if(init)await page.addInitScript(init);if(block)await page.route(block,r=>r.abort());
  await page.route('**/api/quotes',r=>fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}}));
  await page.goto(`${url}/momentos-horas.html${query}`);return {ctx,page,errors,out};
}
const awake=p=>p.waitForFunction(()=>document.documentElement.dataset.momentos==='awake',null,{timeout:30000});
const shot=(p,n,full)=>p.screenshot({path:`${SHOTS}/${n}.jpg`,type:'jpeg',quality:82,fullPage:!!full});
const noOverflow=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desborde horizontal');
/* cada botón: dentro del ancho, de 44 px o más, bajo la barra y sin otro encima (se baja hasta él si hace falta) */
const buttons=p=>p.evaluate(()=>{const bad=[],top=document.querySelector('#bar').getBoundingClientRect().bottom;for(const b of document.querySelectorAll('.mo button')){if(!b.getClientRects().length)continue;b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(r.left<-.5||r.right>innerWidth+.5||r.top<top-.5||r.height<44||(e!==b&&!b.contains(e)))bad.push([b.textContent,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom),e?.className])}scrollTo(0,0);return bad});
const clean=async(...l)=>{for(const x of l){assert.deepEqual(x.errors,[]);assert.equal(x.out.filter(r=>!/heroes-status/.test(r)).length,0,x.out.join());await x.ctx.close()}};
const text=(p,s)=>p.locator(s).first().innerText();

if(part('dormido'))await ok('dormido · apagado o con error no se enseña nada ni se piden fotos',async()=>{
  for(const o of [{enabled:false},{fail:true}]){const x=await open('',o);await x.page.waitForFunction(()=>document.documentElement.dataset.momentos==='asleep');assert.equal(await x.page.locator('#mo').count(),0);assert.match(await text(x.page,'#gate'),/no disponible/);assert.equal(await x.page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/webp/.test(r.name)).length),0);await clean(x)}
  const all=await open('');await awake(all.page);assert.equal(await all.page.locator('main .mo').count(),3);await noOverflow(all.page);await clean(all);
});

if(part('horas')){
  const st=p=>p.evaluate(()=>momentos.horas.state()),rest=(p,t)=>p.waitForFunction(t=>{const s=momentos.horas.state();return s.time===t&&s.cur===s.goal&&s.loaded===5},t,{timeout:20000});
  await ok('horas · empieza a la hora que es y dice platos, precios, mesas y botón de esa hora',async()=>{
    const x=await open('?pieza=horas&hora=13:52'),p=x.page;await awake(p);await rest(p,'14:00');assert.equal(await text(p,'.mo-h-que'),'Comida');assert.match(await text(p,'.mo-platitos'),/Paella de marisco\s*19 €/);assert.match(await text(p,'.mo-h-mesas'),/Quedan 2 mesas a las 14:00 · dato de ejemplo/);
    assert.equal(await p.locator('.mo-cta .mo-b').first().innerText(),'Reservar a las 14:00');await p.locator('.mo-cta .mo-b').first().click();assert.match(await text(p,'#toast'),/reserva a las 14:00\. No se envía nada/);
    const a=await p.locator('.mo-aguja').first().evaluate(n=>n.style.transform);assert.equal(a,'rotate(60deg)');assert.deepEqual(await buttons(p),[]);await noOverflow(p);await p.evaluate(()=>{document.querySelector('#toast').hidden=true});await shot(p,'horas-comida-1280');
    /* sin mesas: ofrece la primera hora que sí tiene */
    await p.evaluate(()=>momentos.horas.go('14:30'));await rest(p,'14:30');assert.match(await text(p,'.mo-h-mesas'),/No quedan mesas a las 14:30/);await p.locator('.mo-cta .mo-b').first().click();await rest(p,'15:30');await clean(x);
  });
  await ok('horas · la aguja se arrastra, topa al abrir y al cerrar, y el hueco dice cuándo se vuelve',async()=>{
    const x=await open('?pieza=horas&hora=13:30'),p=x.page;await awake(p);await rest(p,'13:30');const b=await p.locator('.mo-esfera').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2,R=b.width*.3,at=d=>[cx+R*Math.sin(d*Math.PI/180),cy-R*Math.cos(d*Math.PI/180)];
    await p.mouse.move(...at(45));await p.mouse.down();for(let d=45;d<=133;d+=4)await p.mouse.move(...at(d));await p.mouse.move(...at(133));await p.mouse.up();await rest(p,'16:30');assert.equal(await text(p,'.mo-h-que'),'La cocina descansa');assert.match(await text(p,'.mo-h-dicho'),/Volvemos a las 17:00/);assert.equal(await p.locator('.mo-platitos').count(),0);
    /* tres vueltas atrás no rompen nada: se queda en la hora de abrir */
    await p.mouse.move(...at(135));await p.mouse.down();for(let d=135;d>=-945;d-=15)await p.mouse.move(...at(d));await p.mouse.up();await rest(p,'9:00');assert.equal((await st(p)).moment,'desayuno');
    /* un toque sobre la esfera lleva la aguja a esa hora */
    await p.mouse.click(...at(330));await rest(p,'11:00');await p.getByRole('button',{name:'Cena'}).click();await rest(p,'21:30');assert.equal(await p.locator('#horas').getAttribute('data-noche'),'1');await shot(p,'horas-cena-1280');await clean(x);
  });
  await ok('horas · con teclado, sin movimiento, sin WebGL, sin fotos y en móvil',async()=>{
    const a=await open('?pieza=horas&hora=9:00&webgl=0',{reduced:true}),p=a.page;await awake(p);await rest(p,'9:00');assert.equal((await st(p)).webgl,false);const d=p.locator('.mo-esfera');await d.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('PageUp');await rest(p,'10:15');assert.equal(await d.getAttribute('aria-valuetext'),'10:15, Desayuno');await p.keyboard.press('End');await rest(p,'23:45');assert.equal(await p.locator('.mo-cta .mo-b').first().innerText(),'Reservar a las 23:45');await p.keyboard.press('Home');await rest(p,'9:00');
    const m=await open('?pieza=horas&hora=20:40',{w:390,h:844});await awake(m.page);await rest(m.page,'20:45');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await shot(m.page,'horas-cena-390',true);
    const s=await open('?pieza=horas&hora=18:00',{w:360,h:640});await awake(s.page);await rest(s.page,'18:00');assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);const r=await s.page.locator('.mo-esfera').boundingBox();assert.ok(r.x>=0&&r.x+r.width<=360&&r.y>=50,JSON.stringify(r));
    const n=await open('?pieza=horas&hora=18:00',{block:/horas-(ancha|alta)-merienda/});await n.page.waitForFunction(()=>{const s=window.momentos?.horas.state();return s&&s.loaded===4&&s.time==='18:00'&&s.cur===s.goal});assert.equal(await text(n.page,'.mo-h-que'),'Merienda');n.errors.length=0;await clean(a,m,s,n);
  });
}

if(part('mantel')){
  const st=p=>p.evaluate(()=>momentos.mantel.state()),calmed=(p,k)=>p.waitForFunction(k=>{const s=momentos.mantel.state();return s.card===k&&s.phase==='quieto'&&s.s===0&&s.moved<.5},k,{timeout:20000});
  await ok('mantel · empieza con la carta de ahora; el tirón cambia de carta y todo sigue en su sitio',async()=>{
    const x=await open('?pieza=mantel&hora=14:00'),p=x.page;await awake(p);await calmed(p,'mediodia');assert.match(await text(p,'.mo-platitos'),/Merluza en salsa verde\s*18 €/);const pos=()=>p.evaluate(()=>[...document.querySelectorAll('.mo-t-cosa')].map(n=>[n.style.left,n.style.top]));const before=await pos();assert.deepEqual(await buttons(p),[]);
    await p.getByRole('button',{name:'Tirar del mantel y ver Carta de noche'}).click();await calmed(p,'noche');assert.deepEqual(await pos(),before);assert.match(await text(p,'.mo-platitos'),/Merluza en salsa verde\s*21 €/);await p.waitForFunction(()=>momentos.mantel.state().lit===1);
    await p.locator('.mo-cta .mo-b').first().click();assert.match(await text(p,'#toast'),/reserva a las 21:00\. No se envía nada/);await p.evaluate(()=>{document.querySelector('#toast').hidden=true});await shot(p,'mantel-noche-1280');
    await p.evaluate(()=>momentos.mantel.hold(.4));await shot(p,'mantel-tiron-1280');await clean(x);
  });
  await ok('mantel · tirar despacio lo devuelve, tirar de verdad lo saca, a los dos lados',async()=>{
    const x=await open('?pieza=mantel&hora=21:00'),p=x.page;await awake(p);await calmed(p,'noche');const b=await p.locator('.mo-t-mesa').boundingBox(),y=b.y+b.height*.5,at=f=>[b.x+b.width*f,y];
    await p.mouse.move(...at(.5));await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(...at(.5+i*.012));await p.waitForTimeout(40)}assert.ok((await st(p)).s>.03);await p.mouse.up();await calmed(p,'noche');assert.equal((await st(p)).pulls,0);
    await p.mouse.move(...at(.7));await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(...at(.7-i*.05));await p.mouse.up();await calmed(p,'mediodia');assert.equal((await st(p)).pulls,1);assert.equal(await p.locator('#mantel').getAttribute('data-noche'),'0');await clean(x);
  });
  await ok('mantel · sin movimiento, sin WebGL y en móvil; con el dedo la página se sigue bajando',async()=>{
    const a=await open('?pieza=mantel&hora=14:00&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.equal((await st(p)).webgl,false);await p.locator('.mo-t-tira').press('Enter');await calmed(p,'noche');assert.match(await p.locator('.mo-sr').innerText(),/Todo sigue en su sitio/);
    const m=await open('?pieza=mantel&hora=14:00',{w:390,h:844});await awake(m.page);await calmed(m.page,'mediodia');assert.equal(await m.page.locator('.mo-t-mesa').evaluate(n=>getComputedStyle(n).touchAction),'pan-y');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await shot(m.page,'mantel-dia-390',true);await clean(a,m);
  });
}

if(part('cuantos')){
  const st=p=>p.evaluate(()=>momentos.cuantos.state()),sat=(p,n)=>p.waitForFunction(n=>{const s=momentos.cuantos.state();return s.n===n&&s.drawn===n&&s.shown===n&&s.still},n,{timeout:25000});
  await ok('cuántos · el número escrito pone esas sillas, su sala, su menú y su botón',async()=>{
    const x=await open('?pieza=cuantos'),p=x.page;await awake(p);await sat(p,12);assert.match(await text(p,'.mo-q-s'),/Comedor, hasta 30/);assert.match(await text(p,'.mo-q-m'),/456 €/);const near=(await st(p)).scale;assert.deepEqual(await buttons(p),[]);await shot(p,'cuantos-12-1280');
    const n=p.getByRole('textbox',{name:'Número de personas'});await n.click();await n.fill('48');await sat(p,48);assert.ok((await st(p)).scale<near);assert.equal((await st(p)).tables,3);assert.match(await text(p,'.mo-q-s'),/Salón, hasta 90/);assert.match(await text(p,'.mo-q-m'),/1824 € · Menú de grupo, 38 € por persona/);assert.match(await text(p,'#cuantos .mo-src'),/lo confirma el restaurante/);
    await p.getByRole('button',{name:'Pedir presupuesto para 48'}).click();assert.match(await text(p,'#toast'),/presupuesto para 48\. No se envía nada/);await n.fill('6');await sat(p,6);assert.equal(await p.locator('.mo-cta .mo-b').innerText(),'Reservar para 6');assert.match(await text(p,'.mo-q-m'),/a partir de 10/);
    /* lo que no vale se corrige al salir */
    await n.fill('');await n.press('Enter');assert.equal(await n.inputValue(),'6');await n.fill('999');await n.press('Enter');await sat(p,200);assert.equal(await n.inputValue(),'200');assert.equal(await p.getByRole('button',{name:'Una persona más'}).isDisabled(),true);await p.evaluate(()=>{document.querySelector('#toast').hidden=true});await shot(p,'cuantos-200-1280');await clean(x);
  });
  await ok('cuántos · deslizador, botones y teclado de uno en uno',async()=>{
    const x=await open('?pieza=cuantos'),p=x.page;await awake(p);await sat(p,12);await p.getByRole('button',{name:'Una persona más'}).click();await sat(p,13);await p.getByRole('button',{name:'Una persona menos'}).click();await sat(p,12);const r=p.getByRole('slider');await r.focus();await p.keyboard.press('ArrowRight');await sat(p,13);await p.keyboard.press('PageUp');await sat(p,23);assert.equal(await r.getAttribute('aria-valuetext'),'23 personas');await p.keyboard.press('Home');await sat(p,2);
    const b=await r.boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForFunction(()=>{const n=momentos.cuantos.state().n;return n>=17&&n<=23});await clean(x);
  });
  await ok('cuántos · sin movimiento y en móvil',async()=>{
    const a=await open('?pieza=cuantos',{reduced:true});await awake(a.page);await sat(a.page,12);await a.page.evaluate(()=>momentos.cuantos.set(120));await sat(a.page,120);assert.match(await text(a.page,'.mo-q-s'),/Jardín/);
    const m=await open('?pieza=cuantos',{w:390,h:844});await awake(m.page);await m.page.evaluate(()=>momentos.cuantos.set(48));await sat(m.page,48);assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await shot(m.page,'cuantos-48-390',true);
    const s=await open('?pieza=cuantos',{w:360,h:640});await awake(s.page);await sat(s.page,12);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);await clean(a,m,s);
  });
}
await browser.close();server.close();
}
console.log(`\n${pass} bloques OK`);
