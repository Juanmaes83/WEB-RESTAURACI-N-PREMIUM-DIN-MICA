/* Momentos · lote 1: La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés (momentos.html).
     node tests/momentos-e2e.mjs [datos] [dormido] [persiana] [vaho] [pizarra] [cuenta]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW (heroes-status; HEROES_WOW_TEST=1 y nunca en Producción).
   /api/quotes y api.met.no simulados: no sale ninguna petición de datos fuera. Capturas en tests/screenshots/momentos/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {heroesEnabled} from '../server/commerce-http.mjs';
const D=createRequire(import.meta.url)('../momentos-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos';fs.mkdirSync(SHOTS,{recursive:true});

if(part('datos')){
  const S={tz:'Europe/Madrid',week:{2:[['13:00','16:30'],['20:00','1:30']],3:[['13:00','16:30']],0:[['13:00','17:00']]}},at=(d,s=S)=>D.openText(D.openState(s,new Date(d)));
  await ok('horario · abierto, de madrugada, entre turnos y próximo día, en la hora del restaurante',()=>{
    assert.equal(at('2026-12-29T13:00:00Z'),'Abierto hasta las 16:30');assert.equal(at('2026-12-30T00:29:00Z'),'Abierto hasta la 1:30');
    assert.equal(at('2026-12-30T00:30:00Z'),'Abrimos hoy a las 13:00');assert.equal(at('2026-12-29T17:00:00Z'),'Abrimos hoy a las 20:00');
    assert.equal(at('2026-12-29T22:00:00Z',{...S,week:{3:S.week[3]}}),'Abrimos mañana a las 13:00');assert.equal(at('2026-12-31T10:00:00Z'),'Abrimos el domingo a las 13:00');
    assert.equal(at('2026-06-30T11:30:00Z'),'Abierto hasta las 16:30','con horario de verano');
  });
  await ok('horario · festivos, lejos y sin datos: no se inventa nada',()=>{
    assert.equal(at('2026-12-29T13:00:00Z',{...S,closedDates:['2026-12-29']}),'Abrimos mañana a las 13:00');
    assert.equal(at('2026-12-31T10:00:00Z',{...S,closedDates:['2027-01-03']}),'Abrimos el martes a las 13:00');
    assert.equal(at('2026-12-31T10:00:00Z',{...S,closedDates:['2027-01-03','2027-01-05','2027-01-06']}),'Abrimos el 10/1 a las 13:00');
    for(const s of [null,{},{week:{}},{week:{1:[]}}])assert.deepEqual(D.openState(s),{known:false});assert.equal(D.openText({known:false}),'');
    assert.equal(at('2026-12-29T13:00:00Z',{week:{1:[['25:00','x']]}}),'Cerrado');
  });
  await ok('tiempo · la previsión manda; sin ella, la estación, y se marca',()=>{
    const f=(temp,icon)=>D.climate({kind:'forecast',temp,icon,text:'x',provider:'met-norway'});
    assert.deepEqual([f(9,'rain'),f(20,'rain'),f(10,'sun'),f(20,'sun'),f(31,'sun')].map(c=>[c.scene,c.rain]),[['frio',true],['frio',true],['frio',false],['templado',false],['calor',false]]);
    assert.equal(f(20,'sun').source,'prevision');
    for(const [m,s] of [[0,'frio'],[3,'templado'],[7,'calor'],[11,'frio']]){const c=D.climate(null,new Date(2026,m,15));assert.equal(c.scene,s);assert.equal(c.source,'estacion');assert.equal(c.temp,null);assert.equal(c.rain,false)}
    assert.equal(D.climate({kind:'far'},new Date(2026,0,15),-34).scene,'calor','hemisferio sur');
  });
  await ok('pizarra · solo cambian los renglones tocados',()=>{
    const a={primeros:['Lentejas','Sopa'],segundos:['Merluza'],postres:['Flan'],price:'14 €'},d=b=>D.diffMenu(a,{...a,...b}).map(x=>x.op+':'+x.key);
    assert.deepEqual(d({}),[]);assert.deepEqual(d({price:'15 €'}),['rewrite:price']);assert.deepEqual(d({primeros:['Lentejas',{name:'Sopa',off:true}]}),['strike:primeros.1']);
    assert.deepEqual(d({primeros:['Lentejas']}),['erase:primeros.1']);assert.deepEqual(d({segundos:['Merluza','Pollo']}),['write:segundos.1']);
    assert.deepEqual(D.diffMenu({...a,primeros:[{name:'Sopa',off:true}]},{...a,primeros:['Sopa']}).map(x=>x.op),['rewrite'],'vuelve a haber: se reescribe sin tachar');
  });
  const C=[['a','Entrantes','9,50 €'],['b','Entrantes','14 €'],['c','Tapas','7 €'],['d','Principales','18 €'],['e','Principales','26 €'],['f','Principales','13 €'],['g','Principales','64 €/kg'],['h','Postres','7,50 €'],['i','Postres','6 €'],['j','Bebidas','4 €'],['k','Bebidas','Consultar']].map(([id,category,price])=>({id,name:id,category,price}));
  await ok('cuenta · precios: solo suman los cerrados',()=>{
    assert.deepEqual(['12 €','12,5 €','9.50','€ 7','7,05 euros','64 €/kg','Consultar','Copa 4 € · Botella 22 €','','0 €',8.4].map(D.cents),[1200,1250,950,700,705,null,null,null,null,null,840]);
    assert.equal(D.money(1205),'12,05 €');assert.equal(D.money(1400),'14 €');
  });
  await ok('cuenta · nunca se pasa, cuadra la suma y cada uno tiene su plato si hay dinero (1.044 casos)',()=>{
    let cases=0;for(let n=1;n<=12;n++)for(let p=1000;p<=8000;p+=250)for(const drinks of [true,false]){for(const more of [0,37]){if(more&&!drinks)continue;cases++;
      const B=p*n+more,r=D.solve({dishes:C,people:n,budget:B,drinks});assert.ok(r.total<=B,`${n}/${B}`);assert.equal(r.total,r.items.reduce((s,i)=>s+i.unit*i.qty,0));assert.equal(r.left,B-r.total);
      if(B>=r.minimum)assert.equal(r.items.filter(i=>i.role==='principal').reduce((s,i)=>s+i.qty,0),n,`principales ${n}/${B}`);else assert.equal(r.short,true);
      if(!drinks)assert.ok(!r.items.some(i=>i.role==='bebida'));assert.deepEqual(r.excluded.map(e=>e.id),['g','k'])}}
    assert.equal(cases,1044);
  });
  await ok('cuenta · quitar, fijar y carta sin precios',()=>{
    const r=D.solve({dishes:C,people:2,budget:7000,banned:['d'],pinned:['e']});assert.ok(r.items.some(i=>i.id==='e'));assert.ok(!r.items.some(i=>i.id==='d'));
    assert.deepEqual(D.solve({dishes:C,people:4,budget:12000}),D.solve({dishes:[...C],people:4,budget:12000}),'mismo pedido, misma mesa');
    const v=D.solve({dishes:[{id:'x',name:'x',price:'Consultar'}],people:2,budget:5000});assert.equal(v.empty,true);assert.equal(v.total,0);
  });
  await ok('interruptor · el de los heroes WOW, nunca en Producción',()=>{
    assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(heroesEnabled({}),false);
  });
}

if(['dormido','persiana','vaho','pizarra','cuenta'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
const MET=(temp,symbol)=>{const h=new Date();h.setMinutes(0,0,0);return {properties:{timeseries:[{time:h.toISOString(),data:{instant:{details:{air_temperature:temp,wind_speed:2}},next_1_hours:{summary:{symbol_code:symbol},details:{precipitation_amount:1}}}}]}}};
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,met=null,touch=false}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',hasTouch:touch}),errors=[],asked=[];
  const page=await ctx.newPage();watch(page,errors);
  await ctx.route('**/api/quotes',r=>{assert.equal(JSON.parse(r.request().postData()).action,'heroes-status');return fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}})});
  await ctx.route('**/api.met.no/**',r=>{asked.push(r.request().url());return met?r.fulfill({json:met,headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:''})});
  await page.goto(`${url}/momentos.html${query}`);return {ctx,page,errors,asked};
}
function watch(page,errors){page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/503/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())})}
const awake=p=>p.waitForFunction(()=>document.documentElement.dataset.momentos==='awake',null,{timeout:30000});
const shot=(p,n)=>p.screenshot({path:`${SHOTS}/${n}.jpg`,type:'jpeg',quality:82});
const noOverflow=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desborde horizontal');
const lum=(p,sel,y0,y1)=>p.evaluate(([sel,y0,y1])=>{const c=document.querySelector(sel),t=document.createElement('canvas');t.width=160;t.height=100;const x=t.getContext('2d');x.drawImage(c,0,0,160,100);const d=x.getImageData(0,y0*100,160,(y1-y0)*100).data;let s=0;for(let i=0;i<d.length;i+=4)s+=.3*d[i]+.59*d[i+1]+.11*d[i+2];return s/(d.length/4)},[sel,y0,y1]);
try{
if(part('dormido')){
  await ok('dormido · apagado o con error del servidor no se enseña nada',async()=>{
    for(const o of [{enabled:false},{fail:true}]){const {ctx,page}=await open('',o);await page.waitForFunction(()=>document.documentElement.dataset.momentos==='asleep');assert.equal(await page.locator('canvas,.mo,#dueno').count(),0);assert.match(await page.locator('#gate').textContent(),/no disponible/);await ctx.close()}
  });
  await ok('página entera · las cuatro piezas juntas, sin errores ni desbordes, en móvil y escritorio',async()=>{
    for(const [w,h] of [[390,844],[1280,800]]){const {ctx,page,errors}=await open('?hora=abierto&tiempo=lluvia',{w,h});await awake(page);await noOverflow(page);assert.equal(await page.locator('.mo[data-ready="1"]').count(),4);
      const H=await page.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=h*.8){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(90)}
      assert.deepEqual(errors,[]);await ctx.close()}
  });
}
if(part('persiana')){
  await ok('persiana · sube con el scroll de verdad y enciende la sala',async()=>{
    const {ctx,page,errors}=await open('?pieza=persiana&hora=abierto');await awake(page);
    const lift=()=>page.$eval('#persiana',n=>+n.dataset.lift);assert.ok(await lift()<.02);assert.equal(await page.$eval('#persiana .mo-copy',n=>n.inert),true,'abajo, los botones de dentro no se pulsan');await shot(page,'persiana-1-bajada');
    await page.mouse.move(600,400);await page.mouse.wheel(0,400);await page.waitForFunction(()=>{const o=+document.querySelector('#persiana').dataset.lift;return o>.4&&o<.7});await page.waitForTimeout(900);await shot(page,'persiana-2-subiendo');
    await page.mouse.wheel(0,500);await page.waitForFunction(()=>+document.querySelector('#persiana').dataset.lift>.98);await page.waitForTimeout(500);await shot(page,'persiana-3-abierta');
    assert.equal(await page.textContent('#persiana .mo-lead'),'Abierto hasta las 23:30');await page.click('#persiana .mo-copy >> text=Reservar mesa');assert.match(await page.textContent('#toast'),/No se envía nada/);
    assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('persiana · cerrado: cede un palmo, dice cuándo abre y se puede reservar',async()=>{
    const {ctx,page,errors}=await open('?pieza=persiana&hora=cerrado',{w:390,h:844});await awake(page);await noOverflow(page);
    assert.match(await page.textContent('.mo-cartel'),/Cerrado ahora.*Abrimos mañana a las 13:00/);
    await page.click('text=Asómate por debajo');await page.waitForFunction(()=>+document.querySelector('#persiana').dataset.lift>.17);await page.waitForTimeout(500);
    assert.ok(await page.$eval('#persiana',n=>+n.dataset.lift)<=.201,'no sube del todo');await shot(page,'persiana-4-cerrado-movil');
    await page.click('.mo-cartel >> text=Reservar mesa');assert.match(await page.textContent('#toast'),/reserva/);assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('persiana · cambia sola al llegar la hora y, sin horario, no dice nada',async()=>{
    const {ctx,page}=await open('?pieza=persiana&hora=abierto');await awake(page);
    const t=await page.evaluate(()=>{const s=document.querySelector('#persiana'),r=[];momentos.persiana.set({known:false});r.push(s.dataset.open,s.querySelector('.mo-lead').hidden,s.querySelector('.mo-cartel').hidden);momentos.persiana.set();r.push(typeof momentos.persiana.state().text);return r});
    assert.deepEqual(t,['1',true,true,'string']);await ctx.close();
  });
  await ok('persiana · movimiento reducido: abierta y quieta, con sus botones',async()=>{
    const {ctx,page}=await open('?pieza=persiana&hora=abierto',{reduced:true});await awake(page);assert.equal(await page.$eval('#persiana',n=>n.dataset.lift),'1.000');assert.equal(await page.$eval('#persiana .mo-copy',n=>n.style.opacity),'1');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),true);await ctx.close();
  });
}
if(part('vaho')){
  await ok('vaho · con lluvia: se escribe solo, se limpia con el ratón y el botón, y se vuelve a empañar',async()=>{
    const {ctx,page,errors}=await open('?pieza=vaho&tiempo=lluvia',{w:960,h:640});await awake(page);assert.equal(await page.evaluate(()=>momentos.vaho.state().webgl),true);
    assert.equal(await page.textContent('#vaho h2'),'Cocido de garbanzos');assert.equal(await page.$eval('#vaho canvas',n=>getComputedStyle(n).touchAction),'pan-y','el gesto vertical sigue bajando la página');
    await page.evaluate(()=>{momentos.vaho.pause();momentos.vaho.step(120)});assert.equal(await page.evaluate(()=>momentos.vaho.state().written),1);assert.ok(await page.evaluate(()=>momentos.vaho.state().drops)>15,'llueve');await shot(page,'vaho-1-escrito');
    assert.equal(await page.$eval('#vaho',n=>+n.dataset.cleared),0);await page.mouse.move(200,300);await page.mouse.down();await page.mouse.move(760,290,{steps:14});await page.mouse.move(220,340,{steps:14});await page.mouse.up();
    const c=await page.$eval('#vaho',n=>+n.dataset.cleared);assert.ok(c>.08&&c<.7,`limpio ${c}`);await page.evaluate(()=>momentos.vaho.step(20));await shot(page,'vaho-2-limpio');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('vaho · tiempo real: previsión citada; solo viajan las coordenadas del restaurante',async()=>{
    const {ctx,page,asked,errors}=await open('?pieza=vaho',{w:390,h:844,met:MET(31,'clearsky_day')});await awake(page);await noOverflow(page);
    assert.equal(await page.$eval('#vaho',n=>n.dataset.scene+n.dataset.source),'calorprevision');assert.equal(await page.textContent('#vaho .mo-lead'),'Despejado · 31 °C en Madrid');assert.match(await page.textContent('.mo-src a'),/MET Norway \(CC BY 4\.0\)/);
    assert.equal(asked.length,1);assert.deepEqual([...new URL(asked[0]).searchParams.keys()],['lat','lon']);await page.waitForTimeout(1900);await shot(page,'vaho-3-calor-movil');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('vaho · si la previsión falla: escena de la estación, y se dice',async()=>{
    const {ctx,page}=await open('?pieza=vaho',{w:700,h:560});await awake(page);assert.equal(await page.$eval('#vaho',n=>n.dataset.source),'estacion');assert.match(await page.textContent('.mo-src'),/Sin previsión/);assert.doesNotMatch(await page.textContent('#vaho .mo-lead'),/°C/);await ctx.close();
  });
  await ok('vaho · sin WebGL y con movimiento reducido también se ve y se limpia',async()=>{
    const {ctx,page,errors}=await open('?pieza=vaho&tiempo=templado&webgl=0',{w:900,h:640,reduced:true});await awake(page);assert.equal(await page.evaluate(()=>momentos.vaho.state().webgl),false);
    const a=await page.$eval('#vaho',n=>+n.dataset.cleared||0);assert.ok(await lum(page,'#vaho canvas',.2,.6)>25);await page.click('text=Limpiar el cristal');await page.waitForFunction(a=>+document.querySelector('#vaho').dataset.cleared>Math.max(a,.9),a);await shot(page,'vaho-4-sin-webgl');assert.deepEqual(errors,[]);await ctx.close();
  });
}
if(part('pizarra')){
  await ok('pizarra · se escribe sola, tocarla la completa, y el menú está en HTML desde el principio',async()=>{
    const {ctx,page,errors}=await open('?pieza=pizarra');await awake(page);assert.equal(await page.locator('#pizarra .mo-sr li').count(),6);assert.match(await page.textContent('#pizarra .mo-sr'),/Precio del menú: 14,50 €/);
    await page.waitForFunction(()=>+document.querySelector('#pizarra').dataset.written>=3);assert.equal(await page.$eval('#pizarra',n=>n.dataset.busy),'1');await shot(page,'pizarra-1-escribiendo');
    await page.click('#pizarra canvas',{position:{x:400,y:300}});await page.waitForFunction(()=>document.querySelector('#pizarra').dataset.written==='12');
    const r=await page.evaluate(()=>momentos.pizarra.state());for(let i=1;i<r.rows.length;i++)assert.ok(r.rows[i].y>r.rows[i-1].y,'renglones en orden');assert.ok(r.rows.every(b=>b.y<r.H-70&&b.x+b.w<r.W*.72),'dentro de la pizarra');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('pizarra · el dueño cambia un plato y agota otro: solo se tocan esos renglones, también en otra pestaña',async()=>{
    const {ctx,page,errors}=await open('?pieza=pizarra');await awake(page);const other=await ctx.newPage();watch(other,errors);await other.goto(`${url}/momentos.html?pieza=pizarra`);await awake(other);
    await page.bringToFront();await page.evaluate(()=>momentos.pizarra.finish());const go=page.locator('#dueno .go');assert.equal(await go.isDisabled(),true);
    await page.fill('[name="segundos.0"]','Bacalao con tomate');await page.check('[name="off.primeros.1"]');assert.equal(await go.isDisabled(),false);const before=await page.evaluate(()=>momentos.pizarra.state());await go.click();
    await page.waitForTimeout(1000);await shot(page,'pizarra-2-borrando');await page.waitForFunction(()=>!momentos.pizarra.state().busy,null,{timeout:12000});await page.waitForTimeout(900);
    const s=await page.evaluate(()=>momentos.pizarra.state());assert.deepEqual([s.erased-before.erased,s.written-before.written,s.struck-before.struck],[1,1,1]);assert.equal(s.rows.find(r=>r.key==='segundos.0').text,'Bacalao con tomate');assert.equal(s.rows.find(r=>r.key==='primeros.1').strike,1);
    assert.match(await page.textContent('#pizarra .mo-sr'),/Ensalada de tomate \(agotado\)/);await shot(page,'pizarra-3-cambiada');
    await other.waitForFunction(()=>/Bacalao con tomate/.test(document.querySelector('#pizarra .mo-sr').textContent));assert.equal(await other.inputValue('[name="segundos.0"]'),'Bacalao con tomate');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('pizarra · móvil: cabe, no desborda y el menú de mañana entra entero',async()=>{
    const {ctx,page,errors}=await open('?pieza=pizarra',{w:390,h:844});await awake(page);await noOverflow(page);await page.evaluate(()=>momentos.pizarra.finish());
    await page.click('#otro');await page.waitForFunction(()=>document.querySelector('#pizarra .mo-sr').textContent.includes('Arroz caldoso'));await page.waitForFunction(()=>scrollY<60);await page.evaluate(()=>momentos.pizarra.finish());await page.waitForTimeout(200);
    const r=await page.evaluate(()=>momentos.pizarra.state());assert.ok(r.rows.every(b=>b.x>=0&&b.x+b.w<=392+b.h),'renglones dentro');await shot(page,'pizarra-4-movil');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('pizarra · movimiento reducido: escrita desde el principio y los cambios salen al momento',async()=>{
    const {ctx,page}=await open('?pieza=pizarra',{reduced:true});await awake(page);assert.equal(await page.$eval('#pizarra',n=>n.dataset.written),'12');
    await page.fill('[name="price"]','16 €');await page.click('#dueno .go');await page.waitForFunction(()=>momentos.pizarra.state().rows.some(r=>r.text==='16 €'&&r.show===1));assert.equal(await page.evaluate(()=>momentos.pizarra.state().busy),false);await ctx.close();
  });
}
if(part('cuenta')){
  const vis=p=>p.evaluate(()=>{const t=document.querySelector('.mo-plates').getBoundingClientRect(),l=[...document.querySelectorAll('.mo-plate')].filter(n=>n.isConnected).map(n=>{const b=n.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2}});
    let worst=0;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)worst=Math.max(worst,(l[i].r+l[j].r-Math.hypot(l[i].x-l[j].x,l[i].y-l[j].y))/Math.min(l[i].r,l[j].r));return {n:l.length,worst,out:l.some(q=>q.x-q.r<t.left-q.r*.2||q.x+q.r>t.right+q.r*.2||q.y-q.r<t.top-q.r*.2||q.y+q.r>t.bottom+q.r*.2)}});
  await ok('cuenta · la mesa se llena hasta cuadrar; lo que se ve, lo que suma y lo que dice coinciden',async()=>{
    const {ctx,page,errors}=await open('?pieza=cuenta',{w:1440,h:900});await awake(page);
    for(const [n,ph,tag] of [[4,35,'1-cuatro'],[2,20,'2-dos'],[12,60,'3-doce']]){await page.evaluate(v=>momentos.cuenta.set(v),{people:n,perHead:ph});await page.waitForTimeout(2100);const s=await page.evaluate(()=>momentos.cuenta.state()),v=await vis(page),q=s.items.reduce((a,i)=>a+i.qty,0);
      assert.equal(v.n,q,'un plato en la mesa por cada uno de la cuenta');assert.ok(v.worst<.16,`${n}: se pisan ${v.worst.toFixed(2)}`);assert.equal(v.out,false,`${n}: dentro de la mesa`);assert.ok(s.total<=n*ph*100);assert.equal(await page.textContent('.mo-sum'),D.money(s.total));await shot(page,`cuenta-${tag}`)}
    assert.match(await page.textContent('.mo-note'),/Chuletón a la brasa \(64 €\/kg\)/);assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('cuenta · teclado, quitar, volver a poner, fijar, sin bebida y presupuesto corto',async()=>{
    const {ctx,page,errors}=await open('?pieza=cuenta');await awake(page);const st=()=>page.evaluate(()=>momentos.cuenta.state());
    await page.focus('.mo-range');await page.keyboard.press('ArrowRight');assert.equal((await st()).perHead,36);await page.click('[aria-label="Uno más"]');assert.equal((await st()).people,5);
    const id=(await st()).items[0];await page.click(`[aria-label="Quitar ${id.name}"]`);assert.ok(!(await st()).items.some(i=>i.id===id.id));await page.click(`text=Volver a poner ${id.name}`);assert.deepEqual((await st()).banned,[]);
    const f=(await st()).items.find(i=>i.role==='principal');await page.click(`[aria-label="Fijar ${f.name}"]`);assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-pressed')),'true','el foco sigue en su botón');await page.evaluate(()=>momentos.cuenta.set({perHead:28}));assert.ok((await st()).items.some(i=>i.id===f.id));
    await page.uncheck('.mo-check input');assert.ok(!(await st()).items.some(i=>i.role==='bebida'));
    await page.evaluate(()=>momentos.cuenta.set({people:3,perHead:12}));await page.waitForFunction(()=>/no llega para un plato por persona/.test(document.querySelector('.mo-say').textContent));
    await page.click('text=Alérgenos de esta mesa');assert.match(await page.textContent('.mo-al'),/no tiene en cuenta alergias/);await page.click('text=Pedir esta mesa');assert.match(await page.textContent('#toast'),/No se envía nada/);assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('cuenta · móvil: la mesa se queda a la vista mientras se mueve el mando; blancos de 44 px',async()=>{
    const {ctx,page,errors}=await open('?pieza=cuenta',{w:390,h:844,touch:true});await awake(page);await noOverflow(page);await page.waitForTimeout(1800);const v=await vis(page);assert.ok(v.worst<.2,`se pisan ${v.worst.toFixed(2)}`);
    const b=await page.evaluate(()=>[document.querySelector('.mo-table').getBoundingClientRect(),document.querySelector('.mo-range').getBoundingClientRect()].map(r=>[r.top,r.bottom]));assert.ok(b[0][0]>=0&&b[1][1]<=844,'mesa y mando caben en la misma pantalla');
    assert.deepEqual(await page.$$eval('#cuenta button',l=>l.filter(n=>n.offsetParent&&(n.getBoundingClientRect().height<44)).map(n=>n.textContent)),[]);await shot(page,'cuenta-4-movil');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('cuenta · platos con foto normal o sin foto, nombres largos y movimiento reducido',async()=>{
    const {ctx,page,errors}=await open('?pieza=cuenta',{reduced:true});await awake(page);
    const t=await page.evaluate(()=>{momentos.cuenta.destroy();const s=document.querySelector('#cuenta');const c=Momentos.cuenta(s,{brand:'<b>x</b>',dishes:[{id:'1',name:'Un plato con un nombre larguísimo <i>',category:'Principales',price:'12 €'},{id:'2',name:'Pasta',category:'Principales',price:'14 €',image:'assets/biblioteca/internacional/pasta-carbonara.webp'}],party:{start:2},perHead:{start:20}});return new Promise(r=>setTimeout(()=>r([s.querySelectorAll('.mo-face-tx').length,s.querySelectorAll('.mo-face-ph').length,s.querySelector('b,i')===null,c.state().total]),500))});
    assert.deepEqual(t,[1,1,true,2600]);assert.deepEqual(errors,[]);await ctx.close();
  });
}
}finally{await browser.close();server.close()}
}
console.log(`OK · ${pass} comprobaciones de Momentos lote 1`);
