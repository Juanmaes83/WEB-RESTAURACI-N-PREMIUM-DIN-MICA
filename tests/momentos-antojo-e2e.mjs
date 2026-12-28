/* Momentos · lote 3: La Última Croqueta, Mordisco, Antojo y Se Oye Rico (momentos-antojo.html).
     node tests/momentos-antojo-e2e.mjs [datos] [dormido] [croqueta] [mordisco] [antojo] [oye]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW. /api/quotes simulado: ninguna petición lleva datos fuera. Capturas en tests/screenshots/momentos-antojo/. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const C=createRequire(import.meta.url)('../momentos-antojo-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-antojo';fs.mkdirSync(SHOTS,{recursive:true});

if(part('datos')){
  await ok('precio · dos raciones se suman bien y lo que no se entiende no se inventa',()=>{
    assert.deepEqual([C.price('9,50 €',2),C.price('€19',2),C.price('14',1),C.price('0,05€',2),C.price('4.5 €',2)],['19,00 €','38 €','14 €','0,10 €','9,00 €']);
    for(const x of ['','según mercado','12-15 €','9,50 € / ración',null,undefined,'-3 €'])assert.equal(C.price(x,2),'',String(x));assert.equal(C.price('9 €',0),'');assert.equal(C.price('9 €',1.5),'');
  });
  await ok('croqueta · siempre huye del dedo y nunca se sale del plato',()=>{
    for(let t=0;t<4;t++)for(let i=0;i<400;i++){const a=i*2.399,r=Math.sqrt(i/400)*.95,f={x:Math.cos(a)*r,y:Math.sin(a)*r},at={x:Math.sin(i)*.56,y:Math.cos(i*1.7)*.56},p=C.dodge(at,f,t);assert.ok(Math.hypot(p.x,p.y)<=.561);assert.ok(Math.hypot(p.x-f.x,p.y-f.y)>=.55,`${i} ${JSON.stringify([f,p])}`)}
    const L=C.pile(12);assert.equal(L.length,12);assert.ok(L.every(c=>Math.hypot(c.x,c.y)<.68));assert.deepEqual(L,C.pile(12));
  });
  await ok('antojo · solo platos que hoy están en la carta, con su nombre, precio y alérgenos',()=>{
    const menu=[{id:'a',name:'Uno',price:'9 €',allergens:'Gluten'},{id:'b',name:'Dos',available:false},{id:'c',name:''}],r=C.onMenu([{dish:'a',word:'Crujiente'},{dish:'b',word:'x'},{dish:'c',word:'y'},{dish:'z',word:'w'}],menu);
    assert.deepEqual(r,[{dish:'a',word:'Crujiente',name:'Uno',price:'9 €',allergens:'Gluten'}]);assert.deepEqual(C.onMenu(null,null),[]);
  });
  await ok('se oye rico · solo avanza mientras suena; contorno y zoom sin saltos',()=>{
    assert.equal(C.heard(.4,1,false),.4);assert.ok(C.heard(.4,.1,true)>.4);assert.equal(C.heard(.99,9,true),1);
    const o=C.outline([1,2,3,4]);assert.equal(o(0),1);assert.equal(o(Math.PI*2),1);assert.equal(o(Math.PI),3);assert.ok(Math.abs(o(-Math.PI/2)-4)<1e-9);assert.ok(Math.abs(o(Math.PI*1.75)-2.5)<1e-9);
    assert.equal(C.zoom(8,2,0),8);assert.ok(Math.abs(C.zoom(8,2,1)-2)<1e-9);assert.ok(Math.abs(C.zoom(8,2,.5)-4)<1e-9);
  });
  await ok('biblioteca · cada foto y cada sonido está guardado, catalogado y con su procedencia',()=>{
    const cat=JSON.parse(fs.readFileSync('assets/biblioteca/catalogo.json','utf8')),html=fs.readFileSync('momentos-antojo.html','utf8'),katana=fs.readFileSync('katana-viva.js','utf8');
    for(const [dir,list] of [['momentos-antojo',cat.familias['momentos-antojo']],['sonidos',cat.sonidos]]){
      const base=`assets/biblioteca/${dir}/`,pz=Object.values(JSON.parse(fs.readFileSync(base+'PROVENANCE.json','utf8')).piezas),disk=fs.readdirSync(base).filter(f=>!/^PROVENANCE/.test(f)).sort();
      assert.deepEqual(pz.map(p=>p.archivo).sort(),disk);assert.deepEqual(list.map(x=>x.file.slice(base.length)).sort(),disk);
      for(const p of pz){assert.equal(crypto.createHash('sha256').update(fs.readFileSync(base+p.archivo)).digest('hex'),p.sha256,p.archivo);assert.ok(p.es&&p.en&&p.generacion.model&&p.generacion.job&&p.generacion.prompt,p.archivo);assert.match(p.archivo,/^[a-z0-9]+(-[a-z0-9]+)*\.(webp|mp3)$/)}
    }
    /* ningún sonido suelto: lo usa este lote o Katana Viva */
    for(const s of cat.sonidos)assert.ok([html,katana].some(x=>x.includes(s.file.split('/').at(-1))),s.file);
  });
}

if(['dormido','croqueta','mordisco','antojo','oye'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,init=null,block=null}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:w<500}),errors=[],out=[],page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/500|ERR_FAILED/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
  page.on('request',r=>{if(r.method()!=='GET')out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});if(init)await page.addInitScript(init);if(block)await page.route(block,r=>r.abort());
  await page.route('**/api/quotes',r=>fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}}));
  await page.goto(`${url}/momentos-antojo.html${query}`);return {ctx,page,errors,out};
}
const awake=p=>p.waitForFunction(()=>document.documentElement.dataset.momentos==='awake',null,{timeout:30000});
const shot=(p,n)=>p.screenshot({path:`${SHOTS}/${n}.jpg`,type:'jpeg',quality:82});
const noOverflow=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desborde horizontal');
/* cada botón visible: dentro de la pantalla, bajo la barra, de 44 px o más y sin otro botón encima */
const buttons=p=>p.evaluate(()=>{const bad=[],top=document.querySelector('#bar').getBoundingClientRect().bottom;for(const b of document.querySelectorAll('.mo .mo-b,.mo .mo-son,.mo .mo-oye-c')){if(!b.getClientRects().length)continue;const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.top<top-.5||r.height<44||(e!==b&&!b.contains(e)))bad.push([b.textContent,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom),e?.className])}return bad});
/* en vertical, el texto empieza donde acaba el plato (se admite el borde fundido) */
const clear=(p,bottom)=>p.evaluate(b=>{if(innerWidth>innerHeight)return 0;const h=[...document.querySelectorAll('.mo .mo-h')].find(n=>n.getClientRects().length&&!n.classList.contains('mo-ant-h')).getBoundingClientRect().top;return Math.max(0,Math.round(b-h))},bottom);
const st=(p,k)=>p.evaluate(k=>window.momentos[k].state(),k),toast=p=>p.locator('#toast').innerText();
const only=({out})=>assert.ok(out.every(o=>/\/api\/quotes .*heroes-status/.test(o)),`peticiones inesperadas: ${out}`);
const end=async x=>{assert.deepEqual(x.errors,[]);only(x);await x.ctx.close()};
const SIZES=[[1280,800],[390,844],[360,640]];
try{
if(part('dormido')){
  await ok('dormido · apagado o con error del servidor no se enseña ni se descarga nada',async()=>{
    for(const o of [{enabled:false},{fail:true}]){const x=await open('',o),media=[];x.page.on('request',r=>/biblioteca/.test(r.url())&&media.push(r.url()));await x.page.waitForFunction(()=>document.documentElement.dataset.momentos==='asleep');
      assert.equal(await x.page.locator('#mo,#bar').count(),0);assert.match(await x.page.locator('#gate').innerText(),/no disponible/);assert.deepEqual(media,[]);await end(x)}
  });
  await ok('las cuatro juntas · cargan sin errores y sin desborde en ordenador y móvil',async()=>{
    await Promise.all(SIZES.map(async([w,h])=>{const x=await open('',{w,h});await awake(x.page);assert.deepEqual(await x.page.$$eval('.mo',n=>n.map(s=>s.dataset.ready)),['1','1','1','1']);await noOverflow(x.page);await end(x)}));
  });
}
if(part('croqueta')){
  await ok('croqueta · huye dos veces y a la tercera son dos raciones con su precio',async()=>{
    await Promise.all(SIZES.map(async([w,h])=>{const x=await open('?pieza=croqueta',{w,h}),p=x.page;await awake(p);let last=null;
      const poke=()=>p.evaluate(()=>{const r=document.querySelector('.mo-cro-plato').getBoundingClientRect(),s=momentos.croqueta.state();return {x:r.left+(s.x+1)/2*r.width+6,y:r.top+(s.y+1)/2*r.height+4}});
      for(let i=1;i<=3;i++){const c=await poke();w<500?await p.touchscreen.tap(c.x,c.y):await p.mouse.click(c.x,c.y);assert.equal(await p.locator('#croqueta').getAttribute('data-tries'),String(i));if(i<3){await p.waitForFunction(()=>momentos.croqueta.state().rest);const s=await st(p,'croqueta');if(last)assert.ok(Math.hypot(s.x-last.x,s.y-last.y)>.3,'no se ha movido');assert.ok(Math.hypot(s.x,s.y)<.6);last=s;await p.waitForTimeout(950)}}
      await p.waitForFunction(()=>{const s=momentos.croqueta.state();return s.count===12&&s.rest},null,{timeout:9000});assert.match(await p.locator('#croqueta').innerText(),/Mejor pide dos raciones[\s\S]*19,00 €[\s\S]*Alérgenos: Gluten/);assert.deepEqual(await buttons(p),[]);assert.ok(await clear(p,await p.evaluate(()=>document.querySelector('.mo-cro-plato').getBoundingClientRect().bottom))<=6);await shot(p,`croqueta-${w}`);
      await p.getByRole('button',{name:/Pedir dos raciones/}).click();assert.match(await toast(p),/dos de Croquetas de jamón al pedido\. No se envía nada/);await p.getByRole('button',{name:'Otra vez'}).click();assert.equal((await st(p,'croqueta')).count,1);await noOverflow(p);await end(x)}));
  });
  await ok('croqueta · con teclado y sin movimiento se llega igual al final',async()=>{
    const x=await open('?pieza=croqueta',{reduced:true}),p=x.page;await awake(p);await p.locator('.mo-cro-toca').focus();for(let i=0;i<3;i++)await p.keyboard.press('Enter');const s=await st(p,'croqueta');assert.deepEqual([s.count,s.rest,s.tries],[12,true,3]);
    assert.match(await p.evaluate(()=>document.activeElement.textContent),/Pedir dos raciones/);await end(x);
  });
}
if(part('mordisco')){
  await ok('mordisco · tres bocados, migas, crujido y la pregunta final',async()=>{
    await Promise.all(SIZES.map(async([w,h])=>{const x=await open('?pieza=mordisco',{w,h}),p=x.page;await awake(p);const px=()=>p.evaluate(()=>{const c=document.querySelector('.mo-mor canvas'),b=momentos.mordisco.state().box,k=c.width/c.clientWidth,d=c.getContext('2d').getImageData((b.x+b.w*.3)*k,(b.y+b.h*.5)*k,1,1).data;return d[0]+d[1]+d[2]});
      const a=await px();for(let i=1;i<=3;i++){await p.locator('.mo-mor-toca').click();assert.equal(await p.locator('#mordisco').getAttribute('data-bites'),String(i));if(i===1)assert.ok((await st(p,'mordisco')).crumbs>20);await p.waitForTimeout(700);if(i===2)await shot(p,`mordisco-dos-${w}`)}
      await p.waitForTimeout(500);assert.ok(await px()<a-60,'donde estaba la carne ya no hay nada');assert.equal((await st(p,'mordisco')).sound,true);assert.match(await p.locator('#mordisco').innerText(),/¿Te has quedado con hambre\?[\s\S]*Hamburguesa de la casa · 14,50 €[\s\S]*Alérgenos/);assert.deepEqual(await buttons(p),[]);assert.ok(await clear(p,await p.evaluate(()=>{const b=momentos.mordisco.state().box;return b.y+b.h*.8}))<=6);await shot(p,`mordisco-${w}`);
      await p.getByRole('button',{name:'Pedir la mía'}).click();assert.match(await toast(p),/Hamburguesa de la casa al pedido/);await p.getByRole('button',{name:'Otra entera'}).click();assert.equal((await st(p,'mordisco')).bites,0);await noOverflow(p);await end(x)}));
  });
  await ok('mordisco · con teclado y sin movimiento; si faltan las fotos, el plato se puede pedir igual',async()=>{
    const x=await open('?pieza=mordisco',{reduced:true}),p=x.page;await awake(p);await p.locator('.mo-mor-toca').focus();for(let i=0;i<3;i++)await p.keyboard.press('Enter');assert.equal((await st(p,'mordisco')).bites,3);assert.equal((await st(p,'mordisco')).crumbs,0);assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Pedir la mía');await end(x);
    const y=await open('?pieza=mordisco',{block:'**/hamburguesa-*'});await awake(y.page);await y.page.getByRole('button',{name:'Pedir la mía'}).click();assert.match(await toast(y.page),/Hamburguesa/);await end(y);
  });
}
if(part('antojo')){
  await ok('antojo · de la textura al plato, con precio y alérgenos, y vuelta atrás',async()=>{
    await Promise.all(SIZES.map(async([w,h],j)=>{const x=await open('?pieza=antojo',{w,h}),p=x.page,NAME=['Gambas al ajillo picante','Ceviche de lubina','Carrillera al vino tinto'][j],n=[2,3,1][j];await awake(p);await shot(p,`antojo-${w}`);assert.deepEqual(await p.locator('.mo-ant-b').allInnerTexts(),['Crujiente','Meloso','Picante','Fresco']);
      const cover=await p.$$eval('.mo-ant-b',b=>b.map(x=>x.getBoundingClientRect()).reduce((a,r)=>a+r.width*r.height,0)/innerWidth/innerHeight);assert.ok(cover>.9,'las texturas llenan la pantalla');
      await p.locator('.mo-ant-b').nth(n).click();await p.waitForFunction(()=>momentos.antojo.state().k===1&&momentos.antojo.state().card);await p.waitForTimeout(600);const t=await p.locator('.mo-ant-f').innerText();assert.ok(t.includes(NAME)&&/€/.test(t)&&/Alérgenos/.test(t),t);assert.deepEqual(await buttons(p),[]);await shot(p,`antojo-plato-${w}`);
      await p.getByRole('button',{name:'Lo quiero'}).click();assert.ok((await toast(p)).includes(NAME));await p.getByRole('button',{name:'Otro antojo'}).click();await p.waitForFunction(()=>momentos.antojo.state().open===-1);assert.equal(await p.evaluate(()=>document.activeElement.className),'mo-ant-b');await noOverflow(p);await end(x)}));
  });
  await ok('antojo · sin movimiento, el plato sale al momento; con teclado también',async()=>{
    const x=await open('?pieza=antojo',{reduced:true}),p=x.page;await awake(p);await p.locator('.mo-ant-b').first().focus();await p.keyboard.press('Enter');assert.equal((await st(p,'antojo')).card,true);assert.match(await p.locator('.mo-ant-f').innerText(),/Alcachofas fritas/);await p.getByRole('button',{name:'Otro antojo'}).press('Enter');assert.equal((await st(p,'antojo')).open,-1);await end(x);
  });
}
if(part('oye')){
  const press=async p=>{const b=await p.locator('.mo-oye-toca').boundingBox();await p.mouse.move(b.x+b.width*.4,b.y+b.height*.45);await p.mouse.down()};
  await ok('se oye rico · nada suena sin permiso; suena solo mientras se toca y al final sale el plato',async()=>{
    await Promise.all(SIZES.map(async([w,h])=>{const x=await open('?pieza=oye',{w,h}),p=x.page;await awake(p);assert.equal((await st(p,'oye')).running,false);assert.deepEqual(await buttons(p),[]);await p.getByRole('button',{name:'Activar el sonido'}).click();
      await press(p);await p.waitForFunction(()=>{const s=momentos.oye.state();return s.voice&&s.running&&s.level>.05&&s.p>.1},null,{timeout:8000});await shot(p,`oye-${w}`);await p.mouse.up();const a=await st(p,'oye');assert.deepEqual([a.voice,a.hold],[false,false]);await p.waitForTimeout(300);assert.equal((await st(p,'oye')).p,a.p,'al soltar no avanza');
      await press(p);await p.waitForFunction(()=>momentos.oye.state().p===1,null,{timeout:12000});await p.mouse.up();assert.match(await p.locator('#oye').innerText(),/Hogaza de masa madre[\s\S]*4,50 €[\s\S]*Alérgenos: Gluten/);await p.waitForTimeout(700);assert.deepEqual(await buttons(p),[]);assert.ok(await clear(p,await p.evaluate(()=>{const b=momentos.oye.state().box;return b.y+b.s*.92}))<=14);await shot(p,`oye-plato-${w}`);
      await p.getByRole('button',{name:'Lo quiero'}).click();assert.match(await toast(p),/Hogaza/);await p.getByRole('button',{name:'Ahora, brasa'}).click();assert.equal((await st(p,'oye')).at,1);await noOverflow(p);await end(x)}));
  });
  await ok('se oye rico · en silencio, con teclado, sin WebGL y sin movimiento también se descubre',async()=>{
    const x=await open('?pieza=oye&webgl=0',{reduced:true}),p=x.page;await awake(p);await p.getByRole('button',{name:'Seguir sin sonido'}).click();assert.equal(await p.locator('.mo-son').isVisible(),false);await p.keyboard.down('Space');await p.waitForFunction(()=>momentos.oye.state().p===1,null,{timeout:12000});await p.keyboard.up('Space');const s=await st(p,'oye');assert.deepEqual([s.mode,s.webgl,s.running],['mudo',false,false]);assert.equal(await p.evaluate(()=>scrollY),0);assert.match(await p.locator('#oye').innerText(),/Hogaza/);await end(x);
    const y=await open('?pieza=oye',{init:()=>{delete window.AudioContext;delete window.webkitAudioContext}});await awake(y.page);await y.page.getByRole('button',{name:'Activar el sonido'}).click();assert.equal((await st(y.page,'oye')).mode,'mudo');await end(y);
  });
  await ok('se oye rico · apagar el sonido y cambiar de pestaña lo callan',async()=>{
    const x=await open('?pieza=oye'),p=x.page;await awake(p);await p.getByRole('button',{name:'Activar el sonido'}).click();const b=p.locator('.mo-son');assert.equal(await b.innerText(),'Sonido encendido');await b.click();assert.equal(await b.innerText(),'Sonido apagado');
    await press(p);await p.waitForFunction(()=>momentos.oye.state().hold);
    await p.evaluate(()=>document.querySelector('.mo-oye-toca').dispatchEvent(new FocusEvent('blur')));assert.equal((await st(p,'oye')).hold,true,'en Safari, pulsar quita el foco: no debe soltar');await p.evaluate(()=>dispatchEvent(new Event('blur')));assert.equal((await st(p,'oye')).hold,false);await p.mouse.up();await end(x);
  });
}
}finally{await browser.close();server.close()}
}
console.log(`\n${pass} PASS · MOMENTOS_ANTOJO`);
