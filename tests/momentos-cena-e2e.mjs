/* Momentos · lote 2: La Sobremesa al Revés, La Vela de tu Reserva y Te Invito (momentos-cena.html).
     node tests/momentos-cena-e2e.mjs [datos] [dormido] [sobremesa] [vela] [invito]     (sin nombres, todo)
   Mismo interruptor que los heroes WOW. /api/quotes simulado: ninguna petición lleva datos fuera. Capturas en tests/screenshots/momentos-cena/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const C=createRequire(import.meta.url)('../momentos-cena-datos.js');

const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const SHOTS='tests/screenshots/momentos-cena';fs.mkdirSync(SHOTS,{recursive:true});
const NOW=new Date('2026-12-27T09:00:00Z'),TZ='Europe/Madrid',CARD=[{id:'merl',name:'Merluza',price:'18 €'}],PH={debo:'Te debo una'};
const raw=a=>Buffer.from(JSON.stringify(a)).toString('base64url');

if(part('datos')){
  const F=['0:52','23:35','22:20','21:10','20:30'];
  await ok('sobremesa · el reloj solo va hacia atrás y termina en la mesa puesta',()=>{
    let last=Infinity;for(let p=0;p<=1.0001;p+=.002){const r=C.rewind(p,F),m=C.mins(r.clock),v=m<720?m+1440:m;assert.ok(v<=last,`${p} ${r.clock}`);last=v;assert.ok(r.mix>=0&&r.mix<=1&&r.to===r.from+1)}
    assert.equal(C.rewind(0,F).clock,'0:52');assert.deepEqual([C.rewind(.9,F).clock,C.rewind(.9,F).at,C.rewind(1,F).done],['20:30',4,true]);
  });
  await ok('vela · noches que faltan en la hora del restaurante, hoy, ahora y pasada',()=>{
    const t=(date,time,now,o={})=>C.candle({date,time,created:'2026-12-20T09:00:00Z',...o},new Date(now),TZ);
    assert.equal(t('2026-12-31','21:00',NOW).text,'Quedan 4 noches');assert.equal(t('2026-12-28','21:00',NOW).text,'Es mañana');assert.equal(t('2026-12-27','21:00',NOW).text,'Es hoy, a\u00a0las\u00a021:00');assert.equal(t('2026-12-27','13:30',NOW).text,'Es hoy, a\u00a0las\u00a013:30');
    assert.equal(t('2026-12-28','21:00','2026-12-27T23:30:00Z').text,'Es hoy, a\u00a0las\u00a021:00','en Madrid ya es día 28');
    assert.equal(t('2026-12-27','21:00','2026-12-27T20:10:00Z').phase,'ahora');assert.equal(t('2026-12-27','21:00','2026-12-27T23:30:00Z').phase,'pasada');
    const r=['2026-12-20T09:00:00Z','2026-12-24T09:00:00Z','2026-12-30T09:00:00Z','2027-01-01T09:00:00Z'].map(n=>t('2026-12-31','21:00',n).ratio);assert.equal(r[0],1);assert.ok(r[0]>r[1]&&r[1]>r[2]&&r[2]>0);assert.equal(r[3],0);
    for(const b of [null,{},{date:'2026-02-30',time:'21:00'},{date:'2026-12-31',time:'99:00'}])assert.deepEqual(C.candle(b,NOW),{known:false});
  });
  await ok('te invito · solo días y horas en que abre; hoy, con una hora de margen',()=>{
    const S={tz:TZ,week:{0:[['13:00','17:00']],4:[['20:00','23:30']],5:[['20:00','1:00']]},closedDates:['2027-01-01']},d=C.days(S,new Date('2026-12-27T12:10:00Z'),3);
    assert.deepEqual(d.map(x=>x.date),['2026-12-27','2026-12-31','2027-01-03']);assert.deepEqual(d[0].times,['14:30','15:00','15:30']);assert.equal(d[1].times.at(-1),'22:00');assert.deepEqual(C.days({},NOW),[]);assert.deepEqual(C.days(null,NOW),[]);
  });
  await ok('te invito · el enlace lleva lo justo y no se puede usar para colar textos, platos ni precios',()=>{
    const u=c=>C.unpack(c,{dishes:CARD,phrases:PH,now:NOW,tz:TZ}),c=C.pack({from:'  José   María ',dish:'merl',date:'2026-12-31',time:'21:00',phrase:'debo'});
    assert.match(c,/^[\w-]+$/);const r=u(c);assert.deepEqual([r.ok,r.from,r.dish.price,r.when,r.phrase],[true,'José María','18 €','jueves 31 de diciembre, 21:00','Te debo una']);
    assert.equal(u(raw([1,'<img src=x onerror=1>','merl','2026-12-31','21:00','debo'])).from,'img srcx onerror');
    assert.equal(u(raw([1,'Ana','merl','2026-12-31','21:00','Llama al 600 000 000'])).phrase,'','una frase que no es de la lista no se enseña');assert.equal(u(raw([1,'Ana','merl','2026-12-31','21:00','constructor'])).phrase,'');
    assert.equal(u(raw([1,'Ana','caviar','2026-12-31','21:00','debo'])).reason,'sin-plato');assert.equal(u(raw([1,'Ana','merl','2026-12-27','09:30','debo'])).reason,'caducada');
    for(const x of ['','%%%','abc',c.slice(0,-9),raw({}),raw([2,'Ana','merl','2026-12-31','21:00']),raw([1,'','merl','2026-12-31','21:00']),raw([1,'Ana','merl','2026-13-31','21:00']),raw([1,'Ana','merl',20261231,'21:00']),raw([1,{},'merl','2026-12-31','21:00']),raw([1,'Ana','merl','2029-12-31','21:00']),'A'.repeat(500)])assert.equal(u(x).reason,'rota',x.slice(0,30));
  });
}

if(['dormido','sobremesa','vela','invito'].some(part)){
const {server,url}=await startServer(0),browser=await chromium.launch();
async function open(query,{w=1280,h=800,reduced=false,enabled=true,fail=false,ctx=null}={}){
  ctx??=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference'});const errors=[],page=await ctx.newPage(),out=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/500/.test(m.text()))errors.push(m.text())});page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
  page.on('request',r=>{if(r.method()!=='GET'||/#|i=/.test(r.url()))out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});
  await page.route('**/api/quotes',r=>fail?r.fulfill({status:500,body:'x'}):r.fulfill({json:{status:200,ok:true,enabled}}));
  await page.goto(`${url}/momentos-cena.html${query}`);return {ctx,page,errors,out};
}
const awake=p=>p.waitForFunction(()=>document.documentElement.dataset.momentos==='awake',null,{timeout:30000});
const shot=(p,n)=>p.screenshot({path:`${SHOTS}/${n}.jpg`,type:'jpeg',quality:82});
const noOverflow=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'desborde horizontal');
const inside=(p,sel)=>p.$$eval(sel,ns=>ns.filter(n=>n.getClientRects().length).every(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&r.height>=44}));
try{
if(part('dormido')){
  await ok('dormido · apagado o con error del servidor no se enseña nada',async()=>{
    for(const o of [{enabled:false},{fail:true}])for(const q of ['','#i=abc']){const {ctx,page}=await open(q,o);await page.waitForFunction(()=>document.documentElement.dataset.momentos==='asleep');assert.equal(await page.locator('canvas,.mo').count(),0);assert.match(await page.locator('#gate').textContent(),/no disponible/);await ctx.close()}
  });
  await ok('página entera · las tres piezas juntas, sin errores ni desbordes, en móvil y escritorio',async()=>{
    for(const [w,h] of [[390,844],[1280,800]]){const {ctx,page,errors,out}=await open('',{w,h});await awake(page);await noOverflow(page);assert.equal(await page.locator('.mo[data-ready="1"]').count(),3);
      const H=await page.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=h*.9){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(80)}
      assert.deepEqual(errors,[]);assert.equal(out.length,1,'solo pregunta por el interruptor');await ctx.close()}
  });
}
if(part('sobremesa')){
  await ok('sobremesa · la noche se rebobina con el scroll de verdad, y vuelve si se sube',async()=>{
    const {ctx,page,errors}=await open('?pieza=sobremesa');await awake(page);await page.waitForFunction(()=>momentos.sobremesa.state().loaded===5);const st=()=>page.evaluate(()=>momentos.sobremesa.state());
    assert.equal((await st()).clock,'0:52');assert.equal((await st()).webgl,true);assert.equal(await page.$eval('.mo-nombre',n=>n.inert),true);await shot(page,'sobremesa-1');
    await page.mouse.move(600,400);await page.mouse.wheel(0,1300);await page.waitForFunction(()=>momentos.sobremesa.state().p>.33);const mid=(await st()).p;await shot(page,'sobremesa-2');
    await page.mouse.wheel(0,-900);await page.waitForFunction(m=>momentos.sobremesa.state().p<m-.1,mid);
    await page.mouse.wheel(0,9000);await page.waitForFunction(()=>momentos.sobremesa.state().clock==='20:30');await page.waitForFunction(()=>!document.querySelector('.mo-nombre').inert);
    await page.fill('.mo-nombre input','Marta<b>');assert.equal(await page.textContent('.mo-tarjeta'),'Martab');await page.fill('.mo-nombre input','Marta');await page.waitForFunction(()=>+document.querySelector('.mo-tarjeta').style.opacity>.9);await shot(page,'sobremesa-3');
    await page.click('text=Reservar esta mesa');assert.match(await page.textContent('#toast'),/a nombre de Marta a las 20:30.*No se envía nada/);assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('sobremesa · en móvil la llama no pisa el texto y el nombre cae dentro de la tarjeta',async()=>{
    const {ctx,page}=await open('?pieza=sobremesa',{w:390,h:844});await awake(page);await page.waitForFunction(()=>momentos.sobremesa.state().loaded===5);await page.evaluate(()=>momentos.sobremesa.jump(1));await page.waitForFunction(()=>+document.querySelector('.mo-nombre').style.opacity>.9);await noOverflow(page);
    const b=await page.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return {say:q('.mo-dicho').bottom,card:[q('.mo-tarjeta').left,q('.mo-tarjeta').right,q('.mo-tarjeta').bottom],form:q('.mo-nombre').top}});
    assert.ok(b.say<844*.18,`texto ${b.say}`);assert.ok(b.card[0]>100&&b.card[1]<310&&b.card[2]<b.form,JSON.stringify(b));assert.equal(await inside(page,'.mo-nombre input,.mo-nombre button'),true);await shot(page,'sobremesa-4-movil');await ctx.close();
  });
  await ok('sobremesa · movimiento reducido y sin WebGL: la mesa puesta, quieta y con su formulario',async()=>{
    const {ctx,page,errors}=await open('?pieza=sobremesa&webgl=0',{reduced:true});await awake(page);assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),true);
    const s=await page.evaluate(()=>momentos.sobremesa.state());assert.deepEqual([s.clock,s.webgl],['20:30',false]);assert.equal(await page.$eval('.mo-nombre',n=>n.inert),false);await page.fill('.mo-nombre input','Ana');await page.click('text=Reservar esta mesa');assert.match(await page.textContent('#toast'),/Ana/);
    assert.equal(await page.locator('.mo-sobremesa ol li').count(),5);await page.waitForFunction(()=>momentos.sobremesa.state().loaded===5);await shot(page,'sobremesa-5-reducido');assert.deepEqual(errors,[]);await ctx.close();
  });
}
if(part('vela')){
  await ok('vela · se consume con los días y nunca se come el nombre',async()=>{
    const {ctx,page,errors}=await open('?pieza=vela&faltan=11');await awake(page);const lit=()=>page.waitForFunction(()=>{const s=momentos.vela.state();return s.lit>.95&&Math.abs(s.ratio-s.goal)<.01});await lit();
    assert.equal(await page.textContent('#vela h2'),'Quedan 11 noches');const a=await page.evaluate(()=>momentos.vela.state().ratio);await shot(page,'vela-1');
    await page.selectOption('#s-dia','1');await lit();assert.equal(await page.textContent('#vela h2'),'Es mañana');const b=await page.evaluate(()=>momentos.vela.state().ratio);assert.ok(a>.98&&b<.25&&b>0,`${a} ${b}`);await shot(page,'vela-2');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('vela · cambiar, avisar y anular en móvil, con vuelta atrás y confirmación',async()=>{
    const {ctx,page}=await open('?pieza=vela',{w:390,h:844});await awake(page);await noOverflow(page);assert.equal(await inside(page,'.mo-vela-b button'),true);
    await page.click('text=Cambiar la hora');assert.equal(await page.locator('.mo-vela-b button:text-is("21:00")').count(),0,'la hora que ya tiene no se ofrece');await page.click('text=22:00');assert.match(await page.textContent('.mo-vela-t'),/22:00/);assert.match(await page.textContent('.mo-vela-b'),/El restaurante lo confirma/);
    await page.click('text=Llegamos tarde');await page.click('text=20 min');assert.match(await page.textContent('.mo-vela-b'),/unos 20 minutos/);
    await page.click('text=Anular');await page.click('text=Volver');assert.equal(await page.evaluate(()=>momentos.vela.state().cancelled),false);await page.click('text=Anular');await page.click('text=Sí, anular');
    await page.waitForFunction(()=>momentos.vela.state().lit===0);assert.equal(await page.textContent('#vela h2'),'Vela apagada');assert.equal(await page.locator('text=Llegamos tarde').count(),0);await shot(page,'vela-3-anulada');await ctx.close();
  });
  await ok('vela · si el aviso falla no se da por hecho y la vela sigue encendida; sin reserva no se inventa',async()=>{
    const {ctx,page}=await open('?pieza=vela');await awake(page);
    const r=await page.evaluate(async()=>{const s=document.querySelector('#vela'),mk=(booking,action)=>{momentos.vela.destroy();momentos.vela=Momentos.vela(s,{booking,action,times:['21:00'],candle:{src:'./assets/momentos/vela.webp',w:420,h:1703,bx:83,bw:257,rim:1489,cap:112,wick:[216,25]},media:{wide:{src:'./assets/momentos/vela-fondo-ancho.webp',base:.8}}})};
      const w=MomentosCenaDatos.wall(new Date(),'Europe/Madrid'),b={name:'Ana',people:3,date:MomentosCenaDatos.plus(w.date,3),time:'21:00'},go=async t=>{[...s.querySelectorAll('button')].find(x=>x.textContent===t).click();await new Promise(r=>setTimeout(r,60))},out=[];
      for(const f of [async()=>false,async()=>{throw new Error('red')}]){mk(b,f);await momentos.vela.ready;await go('Anular');await go('Sí, anular');out.push(momentos.vela.state().cancelled,s.querySelector('.mo-nota').textContent)}
      mk({},()=>{});await momentos.vela.ready;out.push(s.querySelector('h2').textContent,s.querySelectorAll('button').length);return out});
    assert.deepEqual(r,[false,'No se ha podido enviar. Inténtalo otra vez o llama al restaurante.',false,'No se ha podido enviar. Inténtalo otra vez o llama al restaurante.','No encontramos tu reserva',0]);await ctx.close();
  });
  await ok('vela · movimiento reducido y sin WebGL: encendida, quieta y con todo a mano',async()=>{
    const {ctx,page,errors}=await open('?pieza=vela&webgl=0&faltan=4',{w:390,h:700,reduced:true});await awake(page);const s=await page.evaluate(()=>momentos.vela.state());assert.deepEqual([s.webgl,s.lit,s.ratio===s.goal],[false,1,true]);assert.equal(await inside(page,'.mo-vela-b button'),true);await shot(page,'vela-4-reducido');assert.deepEqual(errors,[]);await ctx.close();
  });
}
if(part('invito')){
  let code='';
  await ok('te invito · se crea, la servilleta lo tapa y el enlace no sale del navegador',async()=>{
    const {ctx,page,errors,out}=await open('?pieza=invito');await awake(page);await page.click('text=Crear la invitación');assert.match(await page.textContent('.mo-forma .mo-nota'),/Pon tu nombre/);assert.equal(await page.locator('.mo-enlace').isVisible(),false);
    await page.check('input[aria-label="Gambas al ajillo"]');await page.check('input[value=celebrar]');await page.fill('.mo-forma input[type=text]','Lucía');assert.match(await page.textContent('.mo-carta'),/Lucía te invita.*Gambas al ajillo.*21:00.*Hay que celebrarlo/);assert.doesNotMatch(await page.textContent('.mo-carta'),/€/,'en la tarjeta no va el precio');
    await page.click('text=Crear la invitación');await page.waitForFunction(()=>momentos.invito.state().up===0);await shot(page,'invito-1');code=await page.evaluate(()=>momentos.invito.state().code);assert.match(await page.getAttribute('.mo-enlace a','href'),new RegExp(`#i=${code}$`));
    await page.fill('.mo-forma input[type=text]','Luis');assert.equal(await page.locator('.mo-enlace').isVisible(),false,'si se cambia algo hay que crearla otra vez');assert.equal(out.length,1);assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('te invito · quien la abre tira de la servilleta, acepta y sois dos',async()=>{
    const {ctx,page,errors,out}=await open('#i='+code);await awake(page);assert.equal(await page.locator('#sobremesa,#vela').count(),0);assert.match(await page.textContent('.mo-carta'),/Lucía te invita/);assert.doesNotMatch(await page.textContent('.mo-carta'),/Gambas/,'todavía es sorpresa');
    const b=await page.locator('.mo-tela').boundingBox(),x=b.x+b.width*.7,y=b.y+b.height*.7;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-60,y-30,{steps:4});await page.mouse.up();await page.waitForFunction(()=>momentos.invito.state().up===0);assert.equal(await page.evaluate(()=>momentos.invito.state().phase),'cerrada','un tironcito no la abre');
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-330,y-220,{steps:12});await page.waitForFunction(()=>momentos.invito.state().up>.3);await shot(page,'invito-2-tirando');await page.mouse.up();
    await page.waitForSelector('text=Acepto');assert.match(await page.textContent('.mo-carta'),/Gambas al ajillo.*Hay que celebrarlo.*Alérgenos: Crustáceos/);await page.click('text=Acepto');assert.match(await page.textContent('.mo-lado'),/Ya sois dos.*todavía no está reservada/);await page.waitForTimeout(1900);await shot(page,'invito-3-dos');
    await page.click('text=Pedir mesa para dos');assert.match(await page.textContent('#toast'),/mesa para 2.*No se envía nada/);assert.equal(out.length,1,'la invitación no llega a ningún servidor');assert.ok(!out[0].includes(code));assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('te invito · con teclado, en móvil, sin WebGL y sin movimiento; y decir que no',async()=>{
    const {ctx,page,errors}=await open('?webgl=0#i='+code,{w:390,h:844,reduced:true});await awake(page);await noOverflow(page);await page.focus('.mo-alza');await page.keyboard.press('Enter');await page.waitForSelector('text=Acepto');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Acepto');assert.equal(await inside(page,'.mo-lado button'),true);
    await page.click('text=Ese día no puedo');assert.match(await page.textContent('.mo-lado'),/Díselo a Lucía/);await page.click('text=Avisar a Lucía');assert.match(await page.textContent('#toast'),/Mensaje para enviar tú/);await shot(page,'invito-4-movil');assert.deepEqual(errors,[]);await ctx.close();
  });
  await ok('te invito · caducada, rota o con un plato que ya no está: se dice, sin inventar',async()=>{
    for(const [c,t] of [[raw([1,'Ana','merl','2026-01-05','21:00','debo']),/ya ha pasado/],['xx',/No podemos leer/],[raw([1,'Ana','caviar',C.plus(C.wall(new Date(),TZ).date,3),'21:00','debo']),/ya no está en la carta/]]){const {ctx,page,errors}=await open('#i='+c,{w:390,h:844});await awake(page);assert.match(await page.textContent('.mo-lado'),t);assert.equal(await page.locator('.mo-alza,.mo-tela').count(),0);assert.deepEqual(errors,[]);await ctx.close()}
  });
}
}finally{await browser.close();server.close?.()}
}
console.log(`PASS ${pass} comprobaciones`);process.exit(0);
