/* M09 · «Repetir mi pedido» (Mi cuenta) y estado honesto (seguimiento). Modelo puro + Chromium con /api simulada.
   Datos ficticios, sin red. node tests/m09-repetir.mjs · QA_DIR=<carpeta para capturas, opcional> */
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {buildCatalog} from '../commerce/catalog.mjs';
import * as R from '../commerce/repeat-order.mjs';
const require=createRequire(import.meta.url);
const OM=require('../class32-order-model.js'),P=require('../project-model.js');
const out=process.env.QA_DIR||'';if(out)await mkdir(out,{recursive:true});
const engineSrc=await readFile(new URL('../class32-order-engine.js',import.meta.url),'utf8');
const T=async loc=>(await loc.innerText()).replace(/\u00a0/g,' ');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};

const RID='11111111-2222-4333-8444-555555555555';
const SNAP={brand:{name:'Casa Ensayo Nueve'},dishes:[
  {id:'arroz',name:'Arroz meloso',price:'14,00 €',allergens:'Pescado, Crustáceos'},
  {id:'croq',name:'Croquetas',price:'9',allergens:'Alérgenos sin confirmar: pregunta al equipo',allergensStatus:'sin-confirmar-visible'},
  {id:'tarta',name:'Tarta de queso',price:'6',allergens:'Lácteos, Huevos'},
  {id:'pulpo',name:'Pulpo',price:'',allergens:'Moluscos'},
  {id:'pizza',name:'Pizza',price:'12',allergens:'Gluten'},
  {id:'oculto',name:'Plato retirado',price:'8',enabled:false}],
  modules:{order:{enabled:true,unavailable:['tarta'],variants:{pizza:[{id:'m',label:'Mediana',price:'12'},{id:'g',label:'Grande',price:'16'}]}}}};
const PAST={ref:'R-9Q1',totalMinor:7400,currency:'EUR',at:'2026-12-10T20:00:00Z',lines:[
  {id:'arroz',kind:'item',name:'Arroz meloso',qty:2,unitMinor:1200},{id:'croq',kind:'item',name:'Croquetas',qty:1,unitMinor:900},
  {id:'tarta',kind:'item',name:'Tarta de queso',qty:1,unitMinor:600},{id:'gazpacho',kind:'item',name:'Gazpacho',qty:1,unitMinor:500},
  {id:'oculto',kind:'item',name:'Plato retirado',qty:1,unitMinor:800},{id:'pulpo',kind:'item',name:'Pulpo',qty:1,unitMinor:1800},
  {id:'pizza',kind:'item',name:'Pizza (Grande)',qty:1,unitMinor:1600},{id:'menu-1',kind:'combo',name:'Menú del día',qty:1,unitMinor:1500}]};
const config=P.toRuntime(SNAP).config;
const menu=R.menuFromConfig(config,{buildCatalog,orderModel:OM});
const plan=R.rebuildOrder(PAST,menu);
const by=id=>plan.lines.find(l=>l.id===id);

await ok('modelo: precio, disponibilidad y alérgenos de HOY; lo que no se puede pedir no entra en la bolsa y se dice',()=>{
  assert.deepEqual(plan.lines.map(l=>[l.id,l.state]),[['arroz','price-changed'],['croq','ok'],['tarta','sold-out'],['gazpacho','removed'],
    ['oculto','removed'],['pulpo','ask'],['pizza','price-changed'],['menu-1','combo']]);
  assert.deepEqual([by('arroz').fromMinor,by('arroz').unitMinor],[1200,1400],'se enseña antes / hoy');
  assert.equal(by('arroz').name,'Arroz meloso');
  assert.deepEqual(plan.bag,[{dishId:'arroz',qty:2,extras:[]},{dishId:'croq',qty:1,extras:[]},{dishId:'pizza',qty:1,extras:[]}]);
  assert.equal(plan.totalMinor,2*1400+900+1200);assert.equal(plan.left,5);assert.equal(plan.needsConfirmation,true);
  assert.equal(by('pizza').options,true,'con opciones: se elige de nuevo, no se adivina «Grande»');
});
await ok('modelo: alérgenos los publicados hoy; vacíos o «sin confirmar» → preguntar; nunca los de la otra vez',()=>{
  assert.deepEqual(by('arroz').allergens,{confirmed:true,text:'Pescado, Crustáceos'});
  assert.deepEqual(by('croq').allergens,{confirmed:false,text:R.ALLERGENS_ASK});
  assert.equal(R.allergensNow({allergens:''}).confirmed,false);assert.equal(R.allergensNow({allergens:'Pendiente de revisión de cocina'}).confirmed,false);
  assert.equal(R.allergensNow({allergens:'Gluten',allergensStatus:'sin-confirmar'}).confirmed,false);
  assert.ok(!JSON.stringify(plan).includes('"allergens":"'),'el historial no aporta alérgenos');
  const same=R.rebuildOrder({lines:[{id:'arroz',kind:'item',name:'Arroz',qty:1,unitMinor:1400}]},menu);
  assert.equal(same.lines[0].state,'ok');assert.equal(same.needsConfirmation,false);assert.equal(same.repeatable,true);
  assert.equal(R.rebuildOrder({lines:[{id:'gazpacho',kind:'item',qty:1,unitMinor:500}]},menu).repeatable,false);
  assert.equal(R.rebuildOrder(null,menu).lines.length,0);
});
await ok('modelo: la bolsa es la de la carta (misma clave) y la carta la acepta al validarla',()=>{
  const engine=engineSrc;
  assert.match(engine,/const keyFor=\(\)=>`restaurant-order:\$\{slug\(brand\(\)\)\}`/);
  assert.equal(R.bagKey('Casa Ensayo Nueve'),'restaurant-order:casa-ensayo-nueve');assert.equal(R.bagSlug('Ñandú & Café'),'nandu-cafe');
  const mem=new Map([['restaurant-order:casa-ensayo-nueve',JSON.stringify({bag:[{key:OM.lineKey('arroz',[],'',''),dishId:'arroz',extras:[],qty:1}],last:{ref:'X'}})]]);
  const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
  const r=R.addToBag(storage,'Casa Ensayo Nueve',plan.bag,OM.lineKey);
  const saved=JSON.parse(mem.get(r.key));
  assert.equal(r.count,5);assert.deepEqual(saved.last,{ref:'X'},'no toca el último pedido guardado');
  assert.equal(saved.bag.find(l=>l.dishId==='arroz').qty,3,'suma a lo que ya había');
  const cat=OM.catalog(config.dishes,OM.normalize(config.modules.order));
  assert.deepEqual(OM.sanitize(saved.bag,cat).map(l=>[l.dishId,l.qty]),[['arroz',3],['croq',1],['pizza',1]]);
});
await ok('modelo: carta sin pedidos desde la web → se enseña lo de hoy pero nada va a la bolsa (fallo visto en Preview, 23/12)',()=>{
  const off=P.toRuntime({...SNAP,modules:{order:{...SNAP.modules.order,enabled:false}}}).config;
  const m=R.menuFromConfig(off,{buildCatalog,orderModel:OM});
  assert.equal(m.ordering,false);assert.equal(menu.ordering,true);
  const p=R.rebuildOrder(PAST,m);
  assert.equal(p.ordering,false);assert.equal(p.repeatable,false);assert.deepEqual(p.bag,[]);assert.equal(p.totalMinor,0);
  assert.equal(p.lines.find(l=>l.id==='arroz').unitMinor,1400,'el precio de hoy se sigue enseñando');
});
await ok('modelo: nombres y alérgenos en el idioma de la carta (i18n.es), como los ve el cliente (fallo visto en Preview, 23/12)',()=>{
  const en=P.toRuntime({...SNAP,dishes:SNAP.dishes.map(d=>d.id==='arroz'?{...d,name:'Creamy rice',allergens:'Fish, Crustaceans'}:d),
    i18n:{es:{dishes:{arroz:{name:'Arroz meloso',allergens:'Pescado · crustáceos'}}}}}).config;
  const m=R.menuFromConfig(en,{buildCatalog,orderModel:OM});
  assert.equal(m.items.get('arroz').name,'Arroz meloso');assert.deepEqual(m.items.get('arroz').allergens,{confirmed:true,text:'Pescado · crustáceos'});
  assert.equal(R.menuFromConfig(en,{buildCatalog,orderModel:OM,lang:'en'}).items.get('arroz').name,'Creamy rice');
  assert.equal(m.items.get('croq').name,'Croquetas','sin traducción, el nombre de siempre');
});
await ok('estado honesto: retraso tras la hora prevista, cancelación explicada; nada que decir si va a tiempo o ya está',()=>{
  const slot='2026-12-16T20:30:00Z',t=Date.parse(slot),o=(status,extra={})=>({status,slot,mode:'pickup',...extra});
  assert.equal(R.statusNote(o('preparing'),t+5*60000),null,'dentro de margen');
  const late=R.statusNote(o('preparing'),t+25*60000);assert.equal(late.kind,'late');assert.equal(late.minutes,25);assert.match(late.text,/hace 25 min/);
  assert.equal(R.statusNote(o('ready'),t+60*60000),null,'recogida lista: no hay retraso que contar');
  assert.equal(R.statusNote(o('out_for_delivery',{mode:'delivery'}),t+20*60000).kind,'late');
  assert.equal(R.statusNote(o('picked_up'),t+90*60000),null);
  assert.match(R.statusNote(o('cancelled',{refundedMinor:2400}),t,m=>(m/100)+' €').text,/Te ha devuelto 24 €/);
  assert.match(R.statusNote(o('cancelled'),t).text,/Si llegaste a pagar, recibirás la devolución/);
  assert.equal(R.statusNote(o('preparing',{slot:''}),t+99*60000),null,'sin hora prevista no se inventa un retraso');
});
await ok('servidor: interruptor M09_TEST, nunca en Producción',async()=>{
  const http=await readFile(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(http,/action==='m09-status'\)return send\(res,\{status:200,ok:true,enabled:env\('M09_TEST'\)==='1'&&env\('VERCEL_ENV'\)!=='production'\}\)/);
});

/* ---------- Chromium ---------- */
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
const ME={club:null,profile:{name:'Cliente',email:'cliente@example.invalid',phone:''},consents:{},saved:[],orders:[PAST,{ref:'R-OLD',totalMinor:900,currency:'EUR',at:'2026-11-01T20:00:00Z',lines:[]}]};
async function open(file,{m09,viewport={width:390,height:844},track,snap=SNAP}={}){
  const page=await browser.newPage({viewport});const calls=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://t/**',async r=>{
    const u=new URL(r.request().url());const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/api/quotes'){const b=JSON.parse(r.request().postData());calls.push(b.action);
      if(b.action==='m09-status')return J({status:200,ok:true,enabled:m09});
      if(b.action==='site')return J({ok:true,projectId:RID,version:3,snapshot:snap,media:{}});
      return J({ok:false})}
    if(u.pathname==='/api/orders'){const b=JSON.parse(r.request().postData());calls.push(b.action);return J(b.action==='track'?track:{ok:true,me:ME})}
    if(u.pathname==='/'){calls.push('site-open:'+u.search);return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>carta</title>'})}
    try{const f=await readFile(new URL('..'+u.pathname,import.meta.url));
      return r.fulfill({status:200,contentType:u.pathname.endsWith('.html')?'text/html':'text/javascript',body:f})}
    catch{return r.fulfill({status:404,body:''})}
  });
  return {page,calls,errors,go:async q=>page.goto('https://t/'+file+q)};
}

try{
  await ok('Mi cuenta, dormida (sin M09_TEST): no hay botón «Repetir» ni se pide la carta',async()=>{
    const {page,calls,go}=await open('cuenta.html',{m09:false});await go('?r='+RID+'#access_token=tok');
    await page.getByText('R-9Q1').waitFor();await page.waitForTimeout(200);
    assert.equal(await page.locator('[data-repeat]').count(),0);assert.ok(!calls.includes('site'));assert.ok(calls.includes('m09-status'));
    await page.close();
  });
  await ok('Mi cuenta con M09: «Repetir» → revisión con precios y alérgenos de hoy → «Llevar a la bolsa» abre la carta con la bolsa lista',async()=>{
    const {page,calls,errors,go}=await open('cuenta.html',{m09:true});await go('?r='+RID+'#access_token=tok');
    const btn=page.getByRole('button',{name:'Repetir el pedido R-9Q1'});await btn.waitFor();
    assert.equal(await page.locator('[data-repeat="R-OLD"]').count(),0,'sin líneas guardadas no hay nada que repetir');
    await btn.click();
    const panel=page.locator('[data-repeat-panel="R-9Q1"]');await panel.locator('[data-repeat-total]').waitFor();
    const t=await panel.innerText();
    assert.match(t,/Con los precios y los alérgenos de hoy, no los de la otra vez/);
    assert.match(await T(panel.locator('[data-repeat-line="arroz"]')),/2 × Arroz meloso · 28,00 € hoy \(antes 12,00 € la unidad, hoy 14,00 €\)[\s\S]*Alérgenos hoy: Pescado, Crustáceos/);
    assert.match(await T(panel.locator('[data-repeat-line="croq"]')),/Alérgenos sin confirmar: pregunta al equipo antes de pedir/);
    assert.match(await T(panel.locator('[data-repeat-line="gazpacho"]')),/Ya no está en la carta/);
    assert.match(await T(panel.locator('[data-repeat-line="tarta"]')),/Ahora no se puede pedir desde la web/);
    assert.match(await T(panel.locator('[data-repeat-line="pulpo"]')),/Precio a consultar/);
    assert.match(await T(panel.locator('[data-repeat-line="pizza"]')),/elígelas de nuevo/);
    assert.match(await T(panel.locator('[data-repeat-line="menu-1"]')),/Los menús se eligen de nuevo/);
    assert.match(await T(panel.locator('[data-repeat-total]')),/Total estimado hoy: 49,00 € · 5 platos no entran/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'cabe a 390 px');
    if(out)await panel.screenshot({path:`${out}/m09-repetir-390.png`});
    await page.locator('[data-repeat-go]').click();
    await page.waitForURL(u=>u.pathname==='/');
    assert.ok(calls.includes('site-open:?restaurantSite='+RID));
    const bag=JSON.parse(await page.evaluate(()=>localStorage.getItem('restaurant-order:casa-ensayo-nueve')));
    assert.deepEqual(bag.bag.map(l=>[l.dishId,l.qty]),[['arroz',2],['croq',1],['pizza',1]]);
    assert.deepEqual(errors,[]);
    await page.close();
  });
  await ok('Mi cuenta con M09 y la carta sin pedidos: se ven los precios de hoy, pero no se ofrece la bolsa',async()=>{
    const OFF={...SNAP,modules:{order:{...SNAP.modules.order,enabled:false}}};
    const {page,errors,go}=await open('cuenta.html',{m09:true,snap:OFF});await go('?r='+RID+'#access_token=tok');
    await page.getByRole('button',{name:'Repetir el pedido R-9Q1'}).click();
    const none=page.locator('[data-repeat-none="ordering-off"]');await none.waitFor();
    assert.match(await T(none),/no admite pedidos desde la web ahora/);
    assert.equal(await page.locator('[data-repeat-go]').count(),0);
    assert.match(await T(page.locator('[data-repeat-line="arroz"]')),/28,00 € hoy/);
    assert.deepEqual(errors,[]);await page.close();
  });
  const view=(status,extra={})=>({ok:true,order:{ref:'R-9Q1',mode:'pickup',slot:'2026-12-16T20:30:00Z',status,label:{preparing:'Preparando',cancelled:'Cancelado'}[status],
    createdAt:'2026-12-16T19:50:00Z',updatedAt:'2026-12-16T20:40:00Z',progress:status==='cancelled'?null:{steps:[{id:'received',label:'Recibido',done:true},{id:'preparing',label:'Preparando',done:true},{id:'ready',label:'Listo',done:false}]},
    lines:[{name:'Arroz',qty:2,unitMinor:1400}],totalMinor:2800,currency:'EUR',...extra}});
  const LATE=Date.parse('2026-12-16T20:55:00Z');
  await ok('seguimiento con M09: dice que va con retraso cuando pasó la hora prevista; dormido, no dice nada nuevo',async()=>{
    for(const m09 of [true,false]){
      const {page,go}=await open('seguimiento.html',{m09,track:view('preparing')});
      await page.addInitScript(t=>{const N=Date.now;Date.now=()=>t},LATE);
      await go('?r='+RID+'&pedido=R-9Q1#t=tok');await page.getByText('Preparando').first().waitFor();await page.waitForTimeout(250);
      const note=page.locator('[data-m09-note]');
      if(m09){await note.waitFor();assert.equal(await note.getAttribute('data-m09-note'),'late');assert.match(await T(note),/Va con retraso: la hora prevista ya ha pasado \(hace 25 min\)/);
        if(out)await page.screenshot({path:`${out}/m09-retraso-390.png`});}
      else assert.equal(await note.count(),0);
      await page.close();
    }
  });
  await ok('seguimiento con M09: un pedido cancelado explica qué pasa con el pago',async()=>{
    const {page,go}=await open('seguimiento.html',{m09:true,track:view('cancelled',{refundedMinor:2800})});
    await go('?r='+RID+'&pedido=R-9Q1#t=tok');
    const note=page.locator('[data-m09-note="cancelled"]');await note.waitFor();
    assert.match(await T(note),/El restaurante ha cancelado este pedido\. Te ha devuelto 28,00 €; puede tardar unos días/);
    await page.close();
  });
}finally{await browser.close()}
console.log(`m09-repetir: ${n}/${n} PASS`);
