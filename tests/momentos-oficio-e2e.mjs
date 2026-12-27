/* Momentos · lote 6: La Cuchara, Mundo en Miniatura y Una Barra, Cien Años (momentos-oficio.html).
     node tests/momentos-oficio-e2e.mjs [datos] [dormido] [cuchara] [mundo] [barra]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW. /api/quotes simulado: ninguna petición lleva datos fuera. Capturas en tests/screenshots/momentos-oficio/. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const D=createRequire(import.meta.url)('../momentos-oficio-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-oficio';fs.mkdirSync(SHOTS,{recursive:true});
const NOW=new Date('2026-12-27T17:00:00Z');

if(part('datos')){
  await ok('cuchara · espacios con nombre y foto, tres como mucho, y el giro por el camino corto',()=>{
    const r=(id,x)=>({id,name:id,src:'x.webp',...x});assert.deepEqual(D.rooms([r('a'),r('a'),r('b',{src:''}),r('c',{name:' '}),null,r('d'),r('e'),r('f')]).map(x=>x.id),['a','d','e']);assert.deepEqual(D.rooms(null),[]);
    for(let from=-9;from<=9;from+=.37)for(const i of [0,1,2]){const to=D.turn(from,i);assert.ok(Math.abs(to-from)<=Math.PI+1e-9);assert.equal(D.facing(to,3),i)}
    assert.equal(D.facing(2*D.SPAN,2),0);assert.equal(D.facing(-D.SPAN,2),0);assert.equal(D.facing(D.SPAN,1),0);
  });
  await ok('mundo · sin nombre no hay plato; sin precio no se inventa; la cámara sube sin saltos',()=>{
    assert.equal(D.dish({price:12}).known,false);const d=D.dish({name:' Paella\n de marisco ',price:19.5,per:'por persona',min:2});assert.equal(d.name,'Paella de marisco');assert.equal(d.priceText.replace(/\u00a0/g,' '),'19,50 € por persona');assert.equal(D.minText(d),'mínimo 2 personas');
    for(const price of [0,-3,'x',null,undefined])assert.equal(D.dish({name:'P',price}).priceText,'');assert.equal(D.minText(D.dish({name:'P',min:1})),'');
    const a={x:.52,y:.51,w:.0001,r:-.1},b={x:.5,y:.48,w:.0014,r:0};let last=a;for(const k of ['x','y','w','r']){assert.ok(Math.abs(D.camera(0,a,b)[k]-a[k])<1e-9);assert.ok(Math.abs(D.camera(1,a,b)[k]-b[k])<1e-9)}
    for(let p=.01;p<=1;p+=.01){const c=D.camera(p,a,b);assert.ok(c.w>=last.w&&c.w/last.w<1.06);last=c}
  });
  await ok('barra · solo fechas del local, pasadas y en orden; con menos de dos no hay historia',()=>{
    const h=D.history({years:[{year:1986,text:'c'},{year:1926,text:'a',price:'0,75 pesetas'},{year:1926,text:'otra'},{year:2030,text:'futuro'},{year:1958},{year:'1940',text:'x'},{year:1200,text:'x'}],today:{text:'hoy'}},NOW);
    assert.deepEqual(h.list.map(e=>e.year),[1926,1986,2026]);assert.equal(h.title,'Una barra, cien años');assert.equal(h.list[1].price,'');
    assert.equal(D.history({years:[{year:1926,text:'a'}]},NOW).known,false);assert.equal(D.history(null,NOW).known,false);assert.equal(D.history({today:{text:'hoy'}},NOW).known,false);assert.equal(D.history({years:[{year:2026,text:'abre'}],today:{text:'hoy'}},NOW).known,false);
    assert.equal(D.history({years:[{year:1980,text:'a'},{year:1990,text:'b'}]},NOW).title,'Una barra, 46 años');assert.equal(D.history({years:Array.from({length:9},(_,i)=>({year:1930+i,text:'x'})),today:{text:'hoy'}},NOW).list.length,6);
    assert.deepEqual([1899,1939,1940,1969,1970,1999,2000,2026].map(D.era),['1926','1926','1958','1958','1986','1986','hoy','hoy']);
  });
  await ok('biblioteca · cada foto está guardada, catalogada y con su procedencia',()=>{
    const list=JSON.parse(fs.readFileSync('assets/biblioteca/catalogo.json','utf8')).familias['momentos-oficio'],base='assets/biblioteca/momentos-oficio/',pz=Object.values(JSON.parse(fs.readFileSync(base+'PROVENANCE.json','utf8')).piezas),disk=fs.readdirSync(base).filter(f=>!/^PROVENANCE/.test(f)).sort();
    assert.deepEqual(pz.map(p=>p.archivo).sort(),disk);assert.deepEqual(list.map(x=>x.file.slice(base.length)).sort(),disk);
    for(const p of pz){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(base+p.archivo)).digest('hex'),p.sha256,p.archivo);assert.ok(p.es&&p.en&&p.generacion.model&&p.generacion.job&&p.generacion.prompt,p.archivo);assert.match(p.archivo,/^[a-z0-9]+(-[a-z0-9]+)*\.webp$/)}
  });
}

if(['dormido','cuchara','mundo','barra'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,init=null,block=null}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:w<500,isMobile:w<500,acceptDownloads:true}),errors=[],out=[],page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/500|ERR_FAILED/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
  page.on('request',r=>{if(r.method()!=='GET')out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});if(init)await page.addInitScript(init);if(block)await page.route(block,r=>r.abort());
  await page.route('**/api/quotes',r=>fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}}));
  await page.goto(`${url}/momentos-oficio.html${query}`);return {ctx,page,errors,out};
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

const quiet=(p,k)=>p.waitForFunction(k=>momentos[k].state().still,k,{timeout:30000});
if(part('cuchara')){
  const st=p=>p.evaluate(()=>momentos.cuchara.state());
  await ok('cuchara · se gira con los botones y arrastrando, y el texto dice qué se refleja',async()=>{
    const x=await open('?pieza=cuchara'),p=x.page;await awake(p);assert.equal(await text(p,'.mo-k-h'),'La sala');assert.deepEqual(await buttons(p),[]);await noOverflow(p);await quiet(p,'cuchara');await shot(p,'cuchara-sala-1280');
    await btn(p,'La cocina').click();assert.equal(await text(p,'.mo-k-h'),'La cocina');assert.equal(await btn(p,'La cocina').getAttribute('aria-pressed'),'true');await quiet(p,'cuchara');await shot(p,'cuchara-cocina-1280');
    /* de lado, hacia la izquierda, llega el siguiente espacio */
    await p.mouse.move(980,420);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move(980-i*36,420);await p.mouse.up();await p.waitForFunction(()=>momentos.cuchara.state().room==='terraza',null,{timeout:8000});await quiet(p,'cuchara');assert.equal(await text(p,'.mo-k-h'),'La terraza');await shot(p,'cuchara-terraza-1280');await clean(x);
  });
  await ok('cuchara · se entra en el espacio y se vuelve; Escape también sale',async()=>{
    const x=await open('?pieza=cuchara'),p=x.page;await awake(p);await btn(p,'Entrar').click();await p.waitForFunction(()=>momentos.cuchara.state().zoom===1,null,{timeout:20000});await shot(p,'cuchara-dentro-1280');await btn(p,'Reservar aquí').click();assert.match(await text(p,'#toast'),/No se envía nada/);
    await btn(p,'La terraza').click();await quiet(p,'cuchara');assert.equal((await st(p)).inside,true);await p.keyboard.press('Escape');await p.waitForFunction(()=>momentos.cuchara.state().zoom===0,null,{timeout:20000});assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Entrar');await clean(x);
  });
  await ok('cuchara · con uno o dos espacios, en calma, sin WebGL, sin fotos y en móvil sin que salte la página',async()=>{
    const u=await open('?pieza=cuchara&espacios=1');await awake(u.page);assert.equal(await u.page.locator('.mo-k-sitio:visible').count(),0);const d=await open('?pieza=cuchara&espacios=2');await awake(d.page);await btn(d.page,'La cocina').click();await btn(d.page,'La sala').click();await quiet(d.page,'cuchara');assert.equal((await st(d.page)).room,'sala');
    const a=await open('?pieza=cuchara&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.equal((await st(p)).webgl,false);await btn(p,'La terraza').focus();await p.keyboard.press('Enter');assert.ok((await st(p)).still);await shot(p,'cuchara-calma-1280');await btn(p,'Entrar').click();assert.equal((await st(p)).zoom,1);
    const m=await open('?pieza=cuchara',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'cuchara');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await shot(m.page,'cuchara-390',true);await btn(m.page,'Entrar').tap();same(await height(m.page,'cuchara'),h0);assert.deepEqual(await buttons(m.page),[]);
    const s=await open('?pieza=cuchara',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);
    const n=await open('?pieza=cuchara',{block:/cuchara-plata/});await awake(n.page);await btn(n.page,'La cocina').click();assert.equal(await text(n.page,'.mo-k-h'),'La cocina');await clean(u,d,a,m,s,n);
  });
}

if(part('mundo')){
  const st=p=>p.evaluate(()=>momentos.mundo.state());
  await ok('mundo · la cámara sube con el botón y al llegar se descubre el plato con precio y alérgenos',async()=>{
    const x=await open('?pieza=mundo'),p=x.page;await awake(p);assert.equal(await text(p,'.mo-g-h'),'Un campo amarillo');assert.equal(await p.locator('.mo-g-precio').isVisible(),false);assert.deepEqual(await buttons(p),[]);await noOverflow(p);await shot(p,'mundo-abajo-1280');
    await btn(p,'Subir').click();await p.waitForFunction(()=>momentos.mundo.state().p>.42,null,{timeout:30000});await shot(p,'mundo-nubes-1280');await quiet(p,'mundo');assert.equal((await st(p)).p,1);assert.equal(await text(p,'.mo-g-h'),'Paella de marisco');assert.match((await text(p,'.mo-g-precio')).replace(/\u00a0/g,' '),/19,50 € por persona · mínimo 2 personas/);assert.match(await text(p,'.mo-g-al'),/crustáceos, moluscos, pescado, sulfitos \(DEMO\)/);assert.match(await text(p,'.mo-src'),/no va en el plato/);
    await shot(p,'mundo-arriba-1280');await btn(p,'Reservar mesa').click();assert.match(await text(p,'#toast'),/No se envía nada/);await btn(p,'Volver a bajar').click();await p.waitForFunction(()=>momentos.mundo.state().p===0,null,{timeout:30000});assert.equal(await text(p,'.mo-g-h'),'Un campo amarillo');await clean(x);
  });
  await ok('mundo · en un equipo lento (tres fotogramas por segundo) la subida dura parecido, no cinco veces más',async()=>{
    const x=await open('?pieza=mundo',{init:()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),330);window.cancelAnimationFrame=clearTimeout}}),p=x.page;await awake(p);await p.waitForFunction(()=>document.getElementById('mundo').dataset.ready==='1',null,{timeout:30000});
    await btn(p,'Subir').click();await p.waitForFunction(()=>momentos.mundo.state().p===1,null,{timeout:20000});await clean(x)});
  await ok('mundo · con el mando y el teclado se para donde se quiera',async()=>{
    const x=await open('?pieza=mundo'),p=x.page;await awake(p);const r=p.locator('.mo-range');await r.fill('50');await quiet(p,'mundo');assert.equal((await st(p)).p,.5);assert.equal((await st(p)).up,false);assert.equal(await r.getAttribute('aria-valuetext'),'Subiendo');await r.focus();await p.keyboard.press('End');await quiet(p,'mundo');assert.equal((await st(p)).up,true);assert.equal(await r.getAttribute('aria-valuetext'),'La mesa entera');await clean(x);
  });
  await ok('mundo · en calma empieza arriba; sin WebGL, sin fotos y en móvil sin que salte la página',async()=>{
    const a=await open('?pieza=mundo&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.equal(await text(p,'.mo-g-h'),'Paella de marisco');await shot(p,'mundo-calma-1280');await btn(p,'Volver a bajar').click();assert.equal((await st(p)).p,0);
    const m=await open('?pieza=mundo',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'mundo');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await m.page.locator('.mo-range').fill('100');await quiet(m.page,'mundo');same(await height(m.page,'mundo'),h0);assert.deepEqual(await buttons(m.page),[]);await shot(m.page,'mundo-390',true);
    const s=await open('?pieza=mundo',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);
    const n=await open('?pieza=mundo',{block:/paella-cerca/});await awake(n.page);assert.equal(await text(n.page,'.mo-g-h'),'Paella de marisco');assert.equal(await n.page.locator('.mo-g-alto').isVisible(),false);await clean(a,m,s,n);
  });
}

if(part('barra')){
  const st=p=>p.evaluate(()=>momentos.barra.state());
  await ok('barra · se elige un año, el rayo cambia la época y la nota de recreación no se va nunca',async()=>{
    const x=await open('?pieza=barra&ano=2026'),p=x.page;await awake(p);assert.equal(await text(p,'.mo-b-h'),'Una barra, cien años');assert.equal(await text(p,'.mo-b-ano'),'1926');assert.deepEqual((await st(p)).eras,['1926','1958','1986','hoy']);assert.deepEqual(await buttons(p),[]);await noOverflow(p);await shot(p,'barra-1926-1280');
    await btn(p,'1958').click();await p.waitForFunction(()=>momentos.barra.state().m>.45,null,{timeout:15000});await shot(p,'barra-rayo-1280');await quiet(p,'barra');assert.equal(await text(p,'.mo-b-ano'),'1958');assert.match(await text(p,'.mo-b-precio'),/Tortilla de la casa: 6 pesetas/);assert.match(await text(p,'.mo-src'),/Recreación\. No es una foto de archivo/);
    await btn(p,'Hoy').click();await p.waitForFunction(()=>momentos.barra.state().i===3,null,{timeout:20000});assert.equal(await text(p,'.mo-b-ano'),'Hoy');await shot(p,'barra-hoy-1280');await btn(p,'Reservar mesa').click();assert.match(await text(p,'#toast'),/No se envía nada/);await clean(x);
  });
  await ok('barra · los años pasan solos, se pueden parar y se pasan con el dedo',async()=>{
    const x=await open('?pieza=barra'),p=x.page;await awake(p);await btn(p,'Ver pasar los años').click();await p.waitForFunction(()=>momentos.barra.state().i===1,null,{timeout:20000});await btn(p,'Parar').click();await quiet(p,'barra');const i=(await st(p)).i;assert.ok(i>=1&&i<=2);await p.waitForTimeout(1200);assert.equal((await st(p)).i,i);
    await btn(p,'Ver pasar los años').click();await p.waitForFunction(()=>{const s=momentos.barra.state();return s.i===3&&!s.play},null,{timeout:30000});await p.mouse.move(500,300);await p.mouse.down();await p.mouse.move(700,305);await p.mouse.up();await p.waitForFunction(()=>momentos.barra.state().i===2,null,{timeout:15000});await clean(x);
  });
  await ok('barra · con una sola fecha no se monta; en otro año, la edad cambia',async()=>{
    const x=await open('?pieza=barra&historia=corta');await awake(x.page);assert.equal(await x.page.locator('#barra').isVisible(),false);const y=await open('?pieza=barra&ano=2031');await awake(y.page);assert.equal(await text(y.page,'.mo-b-h'),'Una barra, 105 años');await clean(x,y);
  });
  await ok('barra · en calma, sin WebGL, sin fotos y en móvil sin que salte la página',async()=>{
    const a=await open('?pieza=barra&webgl=0',{reduced:true}),p=a.page;await awake(p);assert.equal(await p.getByRole('button',{name:'Ver pasar los años'}).count(),0);await btn(p,'1986').focus();await p.keyboard.press('Enter');assert.equal((await st(p)).i,2);assert.equal(await text(p,'.mo-b-ano'),'1986');await shot(p,'barra-calma-1280');
    const m=await open('?pieza=barra',{w:390,h:844});await awake(m.page);const h0=await height(m.page,'barra');assert.deepEqual(await buttons(m.page),[]);await noOverflow(m.page);await btn(m.page,'1986').tap();await quiet(m.page,'barra');same(await height(m.page,'barra'),h0);await shot(m.page,'barra-390',true);
    const s=await open('?pieza=barra',{w:360,h:640});await awake(s.page);assert.deepEqual(await buttons(s.page),[]);await noOverflow(s.page);
    const n=await open('?pieza=barra',{block:/barra-1958/});await awake(n.page);await btn(n.page,'1958').click();assert.equal(await text(n.page,'.mo-b-ano'),'1958');assert.match(await text(n.page,'.mo-b-precio'),/6 pesetas/);await clean(a,m,s,n);
  });
}
await browser.close();server.close();
}
console.log(`\nMomentos lote 6: ${pass} comprobaciones superadas`);
