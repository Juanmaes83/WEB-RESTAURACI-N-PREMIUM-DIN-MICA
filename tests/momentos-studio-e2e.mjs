/* Momentos en Studio (27/12/2026) · las cuatro piezas con los datos de cada restaurante, y la pizarra en vivo.
     node tests/momentos-studio-e2e.mjs             todas las partes
     node tests/momentos-studio-e2e.mjs publica     una o varias: datos | dormida | publica | movil | viva | estudio | dueno | lotes | hambre | noche | cita | movil2 | estudio2
   /api simulado (la pizarra usa el servicio real con una base en memoria) y datos FICTICIOS:
   · datos: del proyecto a cada pieza, sin inventar lo que falta;  · dormida: apagada, con error o en inglés, la web de siempre;
   · publica y movil: orden, portada sustituida sin borrarla, botones de verdad, quitar y volver, sin desbordes;
   · viva: el cliente ve el cambio de menú sin recargar; ayer no es hoy; si falla la red se queda lo que había;
   · estudio: pestaña, guardado, vista previa, horario y qué falta;  · dueno: entrar, guardar, repetir, conflicto, sesión caducada.
   · lotes, hambre, noche, cita, movil2 y estudio2: las siete piezas de los lotes 2 y 3 con la carta, la reserva y el pedido del local.
   Se navega por http://momentos.test (→127.0.0.1): en localhost no se pregunta al servidor. Capturas en tests/screenshots/momentos-studio/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {pizarraService,today} from '../server/pizarra.mjs';

const require=createRequire(import.meta.url),L=require('../momentos-local.js'),D=require('../momentos-datos.js');
const SHOTS=path.join(path.dirname(fileURLToPath(import.meta.url)),'screenshots','momentos-studio');fs.mkdirSync(SHOTS,{recursive:true});
const only=process.argv.slice(2);let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const {server,url}=await startServer(0),BASE=`http://momentos.test:${new URL(url).port}`;
const browser=await chromium.launch({args:['--host-resolver-rules=MAP momentos.test 127.0.0.1','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ID='11111111-2222-4333-8444-555555555555',OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const dish=(id,name,category,price,image,allergens='',x={})=>({id,name,category,price,image,allergens,short:'',enabled:true,...x});
const DISHES=[dish('t1','Croquetas de jamón','Entrantes','9 €','assets/carta-viva/autor-gamba.webp','Gluten, leche'),dish('t2','Ensalada de tomate','Entrantes','8,50 €','assets/momentos/vaho-calor.webp','Ninguno declarado'),
  dish('t3','Cocido de la abuela','Principales','14 €','assets/momentos/vaho-lluvia.webp','Gluten'),dish('t4','Merluza a la plancha','Principales','16 €','assets/momentos/vaho-templado.webp','Pescado'),
  dish('t5','Tarta de queso','Postres','6 €','assets/momentos/cenital-tarta.webp',''),dish('t6','Marisco del día','Principales','S/M','',''),dish('t7','Agua','Bebidas','2 €','','')];
/* carta con lo que piden los lotes 2 y 3: recortes sin fondo, fotos cuadradas y platos sin foto */
const AN='assets/biblioteca/momentos-antojo/',DISHES2=[dish('merl','Merluza en salsa verde','Principales','18 €','assets/biblioteca/pescados/merluza-verde.webp','Pescado, moluscos'),dish('croq','Croquetas de jamón','Entrantes','9,50 €','','Gluten, lácteos, huevo'),
  dish('burg','Hamburguesa de la casa','Principales','14,50 €','','Gluten, lácteos, sésamo'),dish('alca','Alcachofas fritas','Entrantes','11 €',AN+'alcachofas-fritas.webp','Gluten'),dish('carr','Carrillera melosa al vino','Principales','17 €',AN+'carrillera-al-vino.webp','Apio, sulfitos'),
  dish('gamb','Gambas al ajillo','Entrantes','14 €',AN+'gambas-al-ajillo.webp','Crustáceos',{short:'Con guindilla: picante de verdad'}),dish('cevi','Ceviche de lubina','Entrantes','16 €',AN+'ceviche-de-lubina.webp',''),dish('pan','Hogaza de masa madre','Entrantes','4,50 €','','Gluten'),
  dish('chul','Chuleta a la brasa','Principales','24 €',AN+'chuleta-a-la-brasa.webp','Ninguno declarado'),dish('arro','Arroz caldoso de marisco','Principales','19 €','','Crustáceos, moluscos'),dish('vino','Tinto de la casa','Bebidas','3 €','assets/momentos/cenital-vino.webp','Sulfitos')];
const LATE=Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,[['13:00','16:30'],['20:30','24:00']]]));
const on=(...k)=>Object.fromEntries(k.map(x=>[x,{enabled:true}]));
const NEW=['sobremesa','invito','croqueta','mordisco','antojo','oye'];
const MENU={title:'Menú del día',primeros:[{name:'Lentejas'},{name:'Ensalada mixta'}],segundos:[{name:'Pollo asado'},{name:'Merluza'}],postres:[{name:'Flan'}],price:'14,50 €',note:'Pan y bebida incluidos'};
const WEEK=Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,[['00:00','24:00']]]));
const ALL={persiana:{enabled:true,tagline:'Tapas y vinos',paint:'amarillo'},vaho:{enabled:true},pizarra:{enabled:true,menu:MENU},cuenta:{enabled:true},schedule:{tz:'Europe/Madrid',week:WEEK}};

/* base en memoria con las mismas reglas que restaurant_board.sql (la SQL de verdad la prueba momentos-pizarra-pg.mjs) */
function memory(){let b=null;const at=()=>new Date().toISOString();return {get:()=>b,set:v=>{b=v},rpc:async(n,p)=>{
  if(n==='staff_actor')return p.p_user===OWNER?{'*':'owner'}:{};
  if(n==='restaurant_board_read')return {published:true,...(b||{menu:null,revision:0})};
  if(b&&b.day===p.p_day&&JSON.stringify(b.menu)===JSON.stringify(p.p_menu))return {result:'same',...b};
  if((b?.revision||0)!==p.p_expected)return {result:'conflict',...b};
  b={day:p.p_day,tz:p.p_tz,menu:p.p_menu,revision:(b?.revision||0)+1,updatedAt:at()};return {result:'saved',...b}}}}
async function open({w=1440,h=900,enabled=true,fail=false,reduced=false,db=memory()}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',isMobile:w<600,hasTouch:w<600,locale:'es-ES'});
  const page=await ctx.newPage(),errors=[],requests=[],asked=[],net={down:false,token:'bueno'};
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load|ERR_/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept().catch(()=>{}));page.on('request',r=>requests.push(new URL(r.url()).pathname.replace(/^\//,'')));
  const json=(route,o)=>route.fulfill({status:o.status||200,contentType:'application/json',body:JSON.stringify(o)});
  await ctx.route('**/api/quotes',async route=>{const b=JSON.parse(route.request().postData()||'{}');asked.push(b.action);if(net.down)return route.abort();if(fail)return route.fulfill({status:500,body:'x'});
    if(b.action==='pizarra')return json(route,await pizarraService({rpc:db.rpc,restaurantId:b.restaurantId}).today());
    return json(route,{ok:true,enabled:b.action==='heroes-status'?enabled:false})});
  await ctx.route('**/api/kitchen',async route=>{const b=JSON.parse(route.request().postData()||'{}'),a=route.request().headers().authorization;asked.push(b.action);if(net.down)return route.abort();
    if(a!=='Bearer '+net.token)return json(route,{status:401,ok:false,reason:'session'});const s=pizarraService({rpc:db.rpc,restaurantId:b.restaurantId}),u={id:OWNER};
    return json(route,b.action==='pizarra-leer'?await s.read(u):await s.save(u,b))});
  await ctx.route('**/api/restaurant-preview-config',r=>json(r,{url:BASE+'/sb',key:'publica'}));
  await ctx.route('**/sb/auth/v1/token**',r=>{const b=JSON.parse(r.request().postData()||'{}');return b.password==='ficticia'?json(r,{access_token:net.token,refresh_token:'r',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:OWNER}}):r.fulfill({status:400,body:'{}'})});
  await ctx.route('**/sb/rest/v1/restaurant_projects**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{id:ID,name:'Casa Prueba',momentos:{pizarra:{menu:MENU}}}])}));
  /* la previsión no sale a la red en las pruebas */
  await ctx.route(/met\.no|open-meteo/,r=>r.abort());
  return {ctx,page,errors,requests,asked,net,db};
}
const boot=async(page,q='')=>{await page.goto(`${BASE}/${q}`,{waitUntil:'load',timeout:60000});await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000})};
/* a la tercera llueven: se insiste hasta que pasa, sin contar con que la máquina sea rápida */
const rain=async page=>{await page.waitForFunction(()=>{const x=window.MomentosWeb.inst.croqueta;if(x.state().rained)return true;x.attempt(null);return false},null,{timeout:30000,polling:600});await page.waitForFunction(()=>window.MomentosWeb.inst.croqueta.state().rest,null,{timeout:30000});await page.locator('#mo-croqueta').getByText('Mejor pide').waitFor({timeout:15000})};
const lotes=(page,momentos,extra={})=>project(page,{schedule:{tz:'Europe/Madrid',week:LATE},...momentos},{dishes:DISHES2,...extra});
const project=(page,momentos=ALL,extra={})=>page.evaluate(([m,d,x,id])=>{document.documentElement.dataset.restaurantId=id;window.RestaurantStudioConfig.patch({'brand.name':'Casa Prueba',dishes:d,'modules.momentos':m,...x});document.dispatchEvent(new CustomEvent('restaurant:config-applied'))},[momentos,DISHES,extra,ID]);
const awake=page=>page.waitForFunction(()=>document.documentElement.dataset.momentosWeb==='awake',null,{timeout:45000});
const shot=(page,name)=>page.screenshot({path:path.join(SHOTS,name+'.png')});
const see=async(page,sel,ms=1200)=>{await page.evaluate(s=>document.querySelector(s).scrollIntoView({behavior:'instant',block:'start'}),sel);await page.waitForTimeout(ms)};
/* con la pieza a pantalla completa, nada importante queda bajo la cabecera ni bajo la barra del móvil, y el texto de tiza no pisa los botones */
const clear=(page,k)=>page.evaluate(k=>{const r=n=>n.getBoundingClientRect(),s=document.getElementById('mo-'+k);scrollTo({top:scrollY+r(s).top,behavior:'instant'});const b=document.querySelector('.mobile-actions'),low=b&&b.offsetHeight&&getComputedStyle(b).position==='fixed'?r(b).top:innerHeight;
  return [...s.querySelectorAll('.mo-cta button,.mo-lift,.mo-src')].filter(n=>n.getClientRects().length&&r(n).top<innerHeight&&getComputedStyle(n).visibility!=='hidden').filter(n=>r(n).bottom>low+1).map(n=>n.textContent)},k);
const lines=page=>page.evaluate(()=>window.MomentosWeb.inst.pizarra.menu());

const parts={
  async datos(){
    const base={brand:{name:'Casa Prueba'},dishes:DISHES,modules:{momentos:ALL}};
    await ok('datos · sin nada escrito, todo apagado y nada inventado',()=>{const p=L.plan({});assert.ok(L.PIECES.every(k=>!p[k].on&&!p[k].ready));assert.equal(p.schedule.value,null);assert.equal(p.place.lat,null);assert.equal(p.state.known,false)});
    await ok('datos · el horario de aquí manda; si no hay, el de la sede con sus días especiales y cierres',()=>{
      const loc={name:'Centro',timezone:'Atlantic/Canary',lat:28.1,lon:-15.4,hours:{fri:[['13:00','16:00'],['20:00','24:00']]},exceptions:[{date:'2027-01-01',closed:true},{date:'2027-01-08',hours:[['18:00','20:00']]}]},st={modules:{storefront:{locations:[loc]}}};
      const s=L.scheduleOf(st);assert.equal(s.from,'sedes');assert.equal(s.value.tz,'Atlantic/Canary');assert.deepEqual(s.value.week[5],[['13:00','16:00'],['20:00','24:00']]);
      const at=t=>D.openState(s.value,new Date(t));
      assert.equal(at('2027-01-01T14:00:00Z').open,false);assert.equal(at('2027-01-08T14:00:00Z').open,false);assert.equal(at('2027-01-08T19:00:00Z').open,true);assert.equal(at('2027-01-15T14:00:00Z').open,true);assert.equal(at('2027-01-15T23:59:00Z').open,true);
      assert.equal(L.plan(st).place.lat,28.1);st.modules.momentos={schedule:{week:{1:[['09:00','10:00']]}}};assert.equal(L.scheduleOf(st).from,'momentos')});
    await ok('datos · Vaho elige por lo escrito en su carta, respeta lo elegido y no pone un plato sin foto',()=>{
      const p=L.plan(base);assert.deepEqual([p.vaho.scenes.frio.id,p.vaho.scenes.calor.id],['t3','t2']);
      const q=L.plan({...base,modules:{momentos:{vaho:{frio:'t4',calor:'t6'}}}});assert.equal(q.vaho.scenes.frio.id,'t4');assert.notEqual(q.vaho.scenes.calor.id,'t6');
      assert.equal(L.plan({...base,dishes:DISHES.map(d=>({...d,image:''}))}).vaho.ready,false)});
    await ok('datos · La Cuenta: fuera lo oculto, lo agotado y lo desactivado; avisa de precios abiertos y alérgenos sin escribir',()=>{
      const p=L.plan({...base,dishes:[...DISHES,dish('t8','Oculto','Principales','10 €','','',{enabled:false})],modules:{momentos:{cuenta:{hidden:['t1']}},order:{unavailable:['t4']}}}),ids=p.cuenta.opts.dishes.map(d=>d.id);
      assert.deepEqual(ids,['t2','t3','t5','t6','t7']);const n=p.cuenta.notes.map(x=>x.text).join(' ');assert.match(n,/fuera de la suma: Marisco del día/);assert.match(n,/preguntar en sala: Tarta de queso y Agua/);
      assert.equal(L.plan({...base,dishes:DISHES.slice(0,2)}).cuenta.ready,false)});
    await ok('datos · foto propia, de la ficha o solo en este ordenador: se dice cuál es',()=>{
      const m=(media)=>L.plan({...base,media}).persiana;
      assert.equal(m({}).photo,'');assert.ok(m({}).notes.some(x=>!x.ok&&/no es la tuya/.test(x.text)));
      assert.equal(m({atmosphere:{url:'https://x/a.jpg',cloudPath:'a'}}).photo,'https://x/a.jpg');assert.equal(m({atmosphere:{url:'https://demo/x.jpg'}}).photo,'');
      assert.equal(L.plan({...base,dishes:[dish('z','Plato','','5 €','blob:x','',{localMedia:true})]}).vaho.ready,false)});
    await ok('datos · basura en lo guardado no rompe nada',()=>{for(const m of [null,5,'x',[],{persiana:7,vaho:[],pizarra:{menu:'x'},cuenta:{hidden:'x',perHead:'a'},schedule:{week:[],closedDates:3},place:{lat:'x'}}])assert.equal(L.plan({...base,modules:{momentos:m}}).cuenta.opts.perHead.start,35)});
  },
  async dormida(){
    await ok('sin ninguna pieza puesta no se descarga ni se pregunta nada',async()=>{const o=await open();await boot(o.page);await o.page.waitForTimeout(1500);assert.ok(!o.requests.some(r=>/momentos/.test(r)));await o.ctx.close()});
    for(const [name,opt] of [['apagada en el servidor',{enabled:false}],['con el servidor caído',{fail:true}]])
      await ok(`${name}: portada y carta de siempre, sin descargar las piezas`,async()=>{const o=await open(opt);await boot(o.page);await project(o.page);await o.page.waitForFunction(()=>document.documentElement.dataset.momentosWeb==='asleep',null,{timeout:20000});
        assert.equal(await o.page.locator('[data-momento]').count(),0);assert.ok(await o.page.locator('main .hero').isVisible());assert.ok(!o.requests.some(r=>/momentos(-mesa|-datos|-local|-studio|-cena|-antojo)?\.(js|css)/.test(r)));
        await o.page.evaluate(()=>document.querySelector('.studio-open').click());await o.page.waitForTimeout(900);assert.equal(await o.page.locator('[data-panel="momentos"]').count(),0);await o.ctx.close()});
    await ok('la página del móvil y la vista previa también duermen',async()=>{const o=await open({enabled:false});await o.page.goto(BASE+'/pizarra.html');await o.page.waitForFunction(()=>document.documentElement.dataset.pizarra==='dormida');assert.ok(await o.page.locator('#entrar').isHidden());
      await o.page.goto(BASE+'/momentos-vista.html');await o.page.waitForFunction(()=>document.documentElement.dataset.vista==='asleep');await o.ctx.close()});
  },
  async publica(){
    const o=await open(),{page}=o;await boot(page);await project(page);await awake(page);
    await ok('orden · persiana arriba, cristal y pizarra antes de la carta, la cuenta después',async()=>{const r=await page.evaluate(()=>[...document.querySelectorAll('main>*')].filter(n=>n.dataset.momento||n.matches('.hero,#signature')).map(n=>n.dataset.momento||(n.id==='signature'?'carta':'portada')));assert.deepEqual(r,['persiana','portada','vaho','pizarra','carta','cuenta'])});
    await ok('la portada de siempre queda oculta, no borrada, y hay un solo h1 a la vista con el nombre del local',async()=>{assert.ok(await page.locator('main .hero').isHidden());const h=await page.evaluate(()=>[...document.querySelectorAll('h1')].filter(n=>n.getClientRects().length).map(n=>n.textContent));assert.deepEqual(h,['Casa Prueba'])});
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(1500);await shot(page,'p-01-persiana');
    await ok('el rótulo y la tiza salen con su letra, no con la de repuesto',async()=>{const r=await page.evaluate(()=>[document.fonts.check('700 40px "Barlow Condensed"'),document.fonts.check('40px "Caveat Brush"'),[...document.fonts].some(f=>/Caveat Brush/.test(f.family)&&f.status==='loaded')]);assert.deepEqual(r,[true,true,true])});
    await ok('persiana · dice que está abierto con el horario del local',async()=>assert.match(await page.locator('#mo-persiana').innerText(),/Abierto hasta las/));
    await page.evaluate(()=>scrollTo({top:innerHeight*1.05,behavior:'instant'}));await page.waitForTimeout(2000);await shot(page,'p-01b-abierta');
    await see(page,'#mo-vaho');await shot(page,'p-02-vaho');
    await ok('vaho · platos de su carta con su precio, y estación declarada si no hay ubicación',async()=>{const t=await page.locator('#mo-vaho').innerText();assert.ok(DISHES.some(d=>t.includes(d.name)&&t.includes(d.price)),t)});
    await see(page,'#mo-pizarra',4500);await shot(page,'p-03-pizarra');
    await ok('pizarra · sin menú de hoy se enseña el de siempre y se manda preguntar los alérgenos',async()=>{assert.equal((await lines(page)).price,'14,50 €');assert.match(await page.locator('#mo-pizarra .mo-stamp').innerText(),/^Alérgenos: pregunta en sala$/)});
    await see(page,'#mo-cuenta',2500);await shot(page,'p-04-cuenta');
    await ok('cuenta · solo platos de su carta con precio cerrado; sin pedido activo no ofrece pedir',async()=>{const t=await page.locator('#mo-cuenta').innerText();assert.ok(/Cocido de la abuela|Merluza a la plancha/.test(t)&&!/× ?\n?Marisco/.test(t),t);assert.equal(await page.locator('#mo-cuenta').getByText('Añadir al pedido').count(),0)});
    await ok('los botones hacen lo de siempre: reserva y carta',async()=>{await page.evaluate(()=>{window.__r=0;document.querySelector('.topbar .reserve-open').addEventListener('click',()=>window.__r++)});
      await page.locator('#mo-cuenta').getByText('Reservar mesa').click();assert.equal(await page.evaluate(()=>window.__r),1);
      await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());scrollTo({top:0,behavior:'instant'})});await see(page,'#mo-pizarra',900);await page.locator('#mo-pizarra').getByText('Ver la carta').click();await page.waitForFunction(()=>location.hash==='#signature')});
    await ok('quitar una pieza la quita; quitarlas todas devuelve la portada',async()=>{await project(page,{...ALL,vaho:{enabled:false}});await page.waitForFunction(()=>!document.getElementById('mo-vaho'));assert.equal(await page.locator('[data-momento]').count(),3);
      await project(page,{});await page.waitForFunction(()=>!document.querySelector('[data-momento]'));assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('main .hero')).display!=='none'));assert.equal(await page.evaluate(()=>document.documentElement.dataset.momentosWeb),undefined)});
    await ok('con «dejar mi portada», se ven las dos y la persiana no repite el h1',async()=>{await project(page,{...ALL,persiana:{enabled:true,keepHero:true}});await awake(page);await page.waitForFunction(()=>document.querySelector('#mo-persiana .mo-h'));assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('main .hero')).display!=='none'));assert.equal(await page.locator('#mo-persiana h1').count(),0)});
    await ok('sin errores en la página',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
  },
  async movil(){
    const o=await open({w:390,h:844}),{page}=o;await boot(page);await project(page);await awake(page);
    for(const [k,ms] of [['persiana',1500],['vaho',1400],['pizarra',4500],['cuenta',2500]]){await see(page,'#mo-'+k,300);const under=await clear(page,k);await page.waitForTimeout(ms);await shot(page,'m-'+k);if(k!=='cuenta')await ok(`390 px · ${k}: la barra de la web no tapa sus botones`,()=>assert.deepEqual(under,[]))}
    await page.evaluate(()=>scrollTo({top:innerHeight*1.05,behavior:'instant'}));await page.waitForTimeout(2200);await shot(page,'m-persiana-abierta');
    await ok('390 px · nada se sale de ancho y los botones se tocan bien (44 px)',async()=>{const r=await page.evaluate(()=>({wide:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('[data-momento] button,[data-momento] a')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<43.5).map(b=>b.textContent+b.getBoundingClientRect().height)}));assert.ok(r.wide<=1,String(r.wide));assert.deepEqual(r.small,[])});
    await ok('390 px · sin errores',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
    const q=await open({w:390,h:844,reduced:true});await boot(q.page);await project(q.page);await awake(q.page);await see(q.page,'#mo-pizarra',900);
    await ok('movimiento reducido · la pizarra está escrita sin animación',async()=>{assert.equal((await lines(q.page)).primeros.length,2);assert.deepEqual(q.errors,[])});await q.ctx.close();
  },
  async viva(){
    const o=await open(),{page,db,net}=o,svc=pizarraService({rpc:db.rpc,restaurantId:ID});await boot(page);await project(page,{pizarra:{enabled:true,menu:MENU}});await awake(page);await see(page,'#mo-pizarra',3500);
    const quiet=()=>page.waitForFunction(()=>!window.MomentosWeb?.inst.pizarra?.state().busy,null,{timeout:15000}).catch(()=>{});
    await svc.save({id:OWNER},{menu:{...MENU,segundos:[{name:'Pollo asado',off:true},{name:'Bacalao al pil-pil'}]},expected:0});
    await ok('el cliente ve el cambio sin recargar: se tacha lo agotado y se escribe lo nuevo',async()=>{await page.evaluate(()=>window.MomentosWeb.pull());await page.waitForFunction(()=>{const m=window.MomentosWeb?.inst.pizarra.menu();return m.segundos[0].off&&m.segundos[1].name==='Bacalao al pil-pil'},null,{timeout:20000});await quiet();await page.waitForTimeout(3500);await shot(page,'v-01-cambio');assert.match(await page.locator('#mo-pizarra .mo-stamp').innerText(),/^Escrito hoy a las \d/)});
    await ok('mientras se mira, pregunta sola (15 s); fuera de la vista, no',async()=>{/* las dos esperas, a la vez, en dos visitas */
      const q=await open();await boot(q.page);await project(q.page,{pizarra:{enabled:true,menu:MENU}});await awake(q.page);await q.page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await q.page.waitForTimeout(1200);
      const n=x=>x.asked.filter(a=>a==='pizarra').length,a=n(o),b=n(q);await page.waitForTimeout(16500);assert.ok(n(o)>a);assert.equal(n(q),b);await q.ctx.close()});
    await ok('si se cae la red, se queda el último menú y no hay aviso roto',async()=>{net.down=true;await page.evaluate(()=>window.MomentosWeb.pull());assert.equal((await lines(page)).segundos[1].name,'Bacalao al pil-pil');net.down=false});
    await ok('un menú de ayer no se enseña hoy: vuelve el de siempre',async()=>{db.set({...db.get(),day:'2020-01-01'});await page.evaluate(()=>window.MomentosWeb.pull());await page.waitForFunction(()=>window.MomentosWeb?.inst.pizarra.menu().segundos[1].name==='Merluza',null,{timeout:20000})});
    await ok('sin menú de siempre y sin escribir hoy, no hay pizarra vacía',async()=>{await project(page,{pizarra:{enabled:true}});await page.waitForFunction(()=>!document.getElementById('mo-pizarra'),null,{timeout:15000})});
    await ok('sin errores',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
  },
  async estudio(){
    const o=await open(),{page}=o;await boot(page);await project(page,{});await page.evaluate(()=>document.querySelector('.studio-open').click());
    await page.waitForFunction(()=>document.documentElement.dataset.momentosStudio==='ready',null,{timeout:30000});await page.evaluate(()=>window.RestaurantMomentosStudio.show());
    const P=page.locator('#studio .mos'),get=k=>page.evaluate(k=>window.RestaurantStudioConfig.get('modules.momentos'+k),k),view=k=>page.waitForFunction(k=>document.querySelector('#studio .mos iframe').contentDocument?.documentElement.dataset.vista===k,k,{timeout:40000});
    await P.locator('[data-mos=on]').waitFor();await view('persiana');
    await ok('estudio · la pestaña enseña las once piezas, todas sin poner, y avisa de que está en ensayo',async()=>{assert.equal(await P.locator('.mos-tab').count(),11);assert.equal(await P.locator('.mos-tab small',{hasText:'Sin poner'}).count(),11);assert.match(await P.innerText(),/En ensayo: solo se ve en esta Preview/)});
    await ok('estudio · marcar la persiana y escribir el horario se guarda y cambia lo que dice',async()=>{await P.locator('[data-mos=on]').check();assert.equal(await get('.persiana.enabled'),true);
      const d=new Date(D.wall(new Date(),'Europe/Madrid').date+'T00:00:00Z').getUTCDay();await P.locator(`[data-mos="h-${d}-0-0"]`).fill('00:01');await P.locator(`[data-mos="h-${d}-0-0"]`).blur();await P.locator(`[data-mos="h-${d}-0-1"]`).fill('23:59');await P.locator(`[data-mos="h-${d}-0-1"]`).blur();
      assert.deepEqual((await get('.schedule.week'))[d],[['00:01','23:59']]);assert.match(await P.locator('.mos-notes').innerText(),/Horario escrito aquí\. Ahora mismo: (Abierto|Abrimos)/)});
    await page.waitForTimeout(2500);await shot(page,'s-01-persiana');
    for(const [k,name] of [['vaho','Vaho'],['pizarra','Pizarra Viva'],['cuenta','La Cuenta al Revés']]){
      await P.locator(`[data-mos="t-${k}"]`).click();await P.locator('[data-mos=on]').check();
      if(k==='pizarra'){for(const [f,v] of [['primeros.0','Lentejas'],['segundos.0','Merluza'],['price','14 €']]){await P.locator(`[data-mos="${f}"]`).fill(v);await P.locator(`[data-mos="${f}"]`).blur()}}
      await view(k);await page.waitForTimeout(2600);await P.locator('.mos-tabs').scrollIntoViewIfNeeded();await shot(page,'s-0'+(2+['vaho','pizarra','cuenta'].indexOf(k))+'-'+k);
      await ok(`estudio · ${name}: puesta, con vista previa y con lo que falta`,async()=>{assert.equal(await get(`.${k}.enabled`),true);assert.ok(await P.locator('.mos-notes li').count()>0)});
    }
    await ok('estudio · la pizarra escrita se guarda; sin sesión explica cómo cambiarla en vivo',async()=>{const m=await get('.pizarra.menu');assert.deepEqual([m.primeros,m.segundos,m.price],[['Lentejas'],['Merluza'],'14 €']);await P.locator('[data-mos="t-pizarra"]').click();assert.match(await P.locator('.mos-live').innerText(),/hay que entrar con tu cuenta/)});
    await ok('estudio · quitar un plato de la cuenta lo saca',async()=>{await P.locator('[data-mos="t-cuenta"]').click();await P.locator('[data-mos="d-t1"]').uncheck();assert.deepEqual(await get('.cuenta.hidden'),['t1'])});
    await ok('estudio · deshacer devuelve el plato',async()=>{await page.evaluate(()=>{document.activeElement?.blur();document.getElementById('undo-btn').click()});await page.waitForFunction(()=>!(window.RestaurantStudioConfig.get('modules.momentos.cuenta.hidden')||[]).length)});
    await ok('estudio · con sesión, la pizarra en vivo se escribe desde aquí y da el enlace del móvil',async()=>{
      await page.evaluate(id=>{const c=window.RestaurantCloudPreview||{};window.RestaurantCloudPreview={...c,projectId:()=>id,token:async()=>'bueno'}},ID);await P.locator('[data-mos="t-pizarra"]').click();
      const live=P.locator('.mos-live');await live.locator('.pz-go:not([disabled])').waitFor();assert.match(await live.locator('.mos-link').getAttribute('href'),new RegExp('/pizarra\\.html\\?local='+ID));
      await live.locator('.pz-go').click();await live.getByText('Hecho.').waitFor();assert.equal(o.db.get().revision,1);await live.getByText('Enseñar el código para tu móvil').click();await live.locator('.mos-qr svg').waitFor();await live.scrollIntoViewIfNeeded();await shot(page,'s-05-en-vivo')});
    await ok('estudio · nada se sale de ancho y sin errores',async()=>{assert.ok(await page.evaluate(()=>{const s=document.querySelector('#studio-scroll');return s.scrollWidth<=s.clientWidth+1}));assert.deepEqual(o.errors,[])});await o.ctx.close();
  },
  async dueno(){
    const o=await open({w:390,h:844}),{page,db,net}=o;await page.goto(`${BASE}/pizarra.html?local=${ID}`);await page.locator('#entrar').waitFor();await shot(page,'d-01-entrar');
    const live=page.locator('.pz-live'),first=page.getByLabel('Primeros, plato 1',{exact:true}),go=page.locator('.pz-go:visible');
    await ok('móvil · contraseña mala: lo dice y no entra',async()=>{await page.getByLabel('Correo').fill('dueno@example.invalid');await page.getByLabel('Contraseña').fill('mala');await go.click();await page.getByText('no coinciden').waitFor()});
    await page.getByLabel('Contraseña').fill('ficticia');await go.click();await page.waitForFunction(()=>document.documentElement.dataset.pizarra==='lista');
    await ok('móvil · propone el menú de siempre y dice que hoy no hay nada escrito',async()=>{assert.equal(await first.inputValue(),'Lentejas');assert.match(await page.locator('.pz .pz-state').innerText(),/todavía no has escrito/);assert.equal(await page.locator('#local').innerText(),'Casa Prueba')});
    await shot(page,'d-02-pizarra');
    await ok('móvil · marcar agotado y guardar: queda escrito para hoy',async()=>{await page.getByLabel('Se ha acabado: Segundos, plato 1').check();await go.click();await live.getByText('Hecho.').waitFor();assert.deepEqual([db.get().revision,db.get().day,db.get().menu.segundos[0].off],[1,today('Europe/Madrid'),true])});
    await shot(page,'d-03-hecho');
    await ok('móvil · sin cambios no se puede volver a guardar',async()=>assert.ok(await go.isDisabled()));
    await ok('móvil · si otra persona la ha cambiado, avisa y deja elegir; lo mío no se pierde',async()=>{const b=db.get();db.set({...b,revision:2,menu:{...b.menu,price:'99 €'}});await first.fill('Crema de calabaza');await go.click();await page.getByText('Alguien ha cambiado la pizarra').waitFor();assert.equal(db.get().menu.price,'99 €');assert.equal(await first.inputValue(),'Crema de calabaza');await shot(page,'d-04-conflicto');
      await page.getByText('Poner lo mío').click();await live.getByText('Hecho.').waitFor();assert.deepEqual([db.get().revision,db.get().menu.primeros[0].name,db.get().menu.price],[3,'Crema de calabaza','14,50 €'])});
    await ok('móvil · sin red: no se pierde lo escrito y se puede repetir',async()=>{net.down=true;await first.fill('Sopa de cocido');await go.click();await live.getByText('No se ha guardado').waitFor();assert.equal(await first.inputValue(),'Sopa de cocido');net.down=false;await go.click();await live.getByText('Hecho.').waitFor();assert.equal(db.get().revision,4)});
    await ok('móvil · sesión caducada en el servidor: lo dice y pide entrar, con lo escrito debajo',async()=>{net.token='otro';await first.fill('Puchero');await go.click();await live.getByText('La sesión ha caducado').waitFor();assert.equal(await first.inputValue(),'Puchero');await page.locator('#entrar').waitFor({state:'visible'});await page.getByLabel('Contraseña').fill('ficticia');await page.locator('#entrar .pz-go').click();await page.locator('#entrar').waitFor({state:'hidden'});await page.locator('#pizarra .pz-go').click();await live.getByText('Hecho.').waitFor();assert.equal(db.get().menu.primeros[0].name,'Puchero')});
    await ok('móvil · nada se sale, dedos de 44 px, sin errores',async()=>{const r=await page.evaluate(()=>({w:document.documentElement.scrollWidth-innerWidth,s:[...document.querySelectorAll('button,input[type=text],.pz-off')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<44).length}));assert.deepEqual(r,{w:0,s:0});assert.deepEqual(o.errors,[])});await o.ctx.close();
  },
  /* ───────── lotes 2 y 3 ───────── */
  async lotes(){
    const base=(momentos,x={})=>({brand:{name:'Casa Prueba'},dishes:DISHES2,modules:{momentos:{schedule:{week:LATE},...momentos}},...x}),say=x=>x.notes.map(n=>n.text).join(' ');
    await ok('lotes · cada pieza encuentra SU plato por lo escrito en la carta',()=>{const p=L.plan(base({}));
      assert.equal(p.croqueta.opts.dish.id,'croq');assert.equal(p.mordisco.opts.dish.id,'burg');assert.deepEqual(p.antojo.items.map(d=>[d.key,d.id]),[['crujiente','alca'],['meloso','carr'],['picante','gamb'],['fresco','cevi']]);
      assert.deepEqual(p.oye.items.map(d=>[d.key,d.id]),[['pan','pan'],['brasa','chul'],['arroz','arro']])});
    await ok('lotes · si no está en la carta, no se enseña; no se rellena con ejemplos',()=>{const p=L.plan({...base({}),dishes:[dish('x','Lentejas','Principales','10 €','a.webp')]});for(const k of ['croqueta','mordisco','antojo','oye'])assert.equal(p[k].ready,false,k);
      const v=L.plan({...base({}),dishes:[dish('v','Hamburguesa vegana','Principales','12 €','a.webp'),dish('q','Pollo burger','Principales','12 €','a.webp')]});assert.equal(v.mordisco.ready,false,'la foto es de carne');
      assert.equal(L.plan({...base({}),dishes:[dish('l','Arroz con leche','Postres','5 €','a.webp')]}).oye.ready,false);assert.equal(L.plan({...base({}),modules:{momentos:{},order:{unavailable:['croq']}}}).croqueta.ready,false,'agotado')});
    await ok('lotes · lo que elige el dueño manda, y «no enseñar» lo quita',()=>{const p=L.plan(base({antojo:{picante:'-',fresco:'merl'},oye:{pan:'-',brasa:'carr'}}));assert.deepEqual(p.antojo.items.map(d=>d.key+d.id),['crujientealca','melosocarr','frescomerl']);assert.deepEqual(p.oye.items.map(d=>d.id),['carr','arro'])});
    await ok('lotes · la foto que no es suya se dice al dueño y al cliente',()=>{const p=L.plan(base({}));for(const k of ['croqueta','mordisco'])assert.equal(p[k].opts.dish.sample,true);assert.match(say(p.croqueta)+say(p.mordisco),/son de la plataforma[\s\S]*es de la plataforma/);
      assert.deepEqual(p.oye.opts.items.map(i=>!!i.sample),[true,false,true]);assert.match(say(p.sobremesa),/de la plataforma, no la tuya/);assert.match(say(p.oye),/no de tu cocina/)});
    await ok('lotes · sin alérgenos escritos se avisa; no se inventan',()=>{const p=L.plan(base({}));assert.match(say(p.antojo),/preguntar en sala: Ceviche de lubina/);assert.equal(p.antojo.opts.menu.find(d=>d.id==='cevi').allergens,'')});
    await ok('lotes · la noche termina a la hora en que abre para cenar; de día no se enseña',()=>{const at=w=>L.plan(base({schedule:{week:w}})).sobremesa;assert.equal(at(LATE).opts.frames[4].time,'20:30');assert.deepEqual(at({5:[['21:00','24:00']]}).opts.frames.map(f=>f.time),['1:22','0:05','22:50','21:40','21:00']);
      assert.equal(at({1:[['08:00','16:00']]}).ready,false);assert.equal(L.plan({brand:{name:'X'}}).sobremesa.opts.timed,false,'sin horario, la hora no pasa a la reserva')});
    await ok('lotes · la vela pide la reserva del local y dice si es de demostración',()=>{const r=x=>L.plan({...base({}),modules:{momentos:{},reservations:x}}).vela;assert.equal(r({}).ready,false);assert.match(say(r({enabled:true})),/modo demostración/);assert.doesNotMatch(say(r({enabled:true,provider:{type:'server'}})),/modo demostración/)});
    await ok('lotes · te invito: sin horario no se enseña; bebidas fuera; principales delante',()=>{assert.equal(L.plan({...base({}),modules:{momentos:{}}}).invito.ready,false);const p=L.plan(base({invito:{hidden:['alca']}})).invito;assert.deepEqual(p.opts.dishes.map(d=>d.id),['merl','carr','chul','gamb','cevi']);assert.ok(p.opts.all.some(d=>d.id==='alca'),'una invitación ya enviada sigue valiendo');const r=L.plan({...base({}),modules:{momentos:{schedule:{week:LATE}},reservations:{enabled:true,service:{closed:[0,1]}}}}).invito;assert.deepEqual([r.opts.schedule.week[0],r.opts.schedule.week[1],r.opts.schedule.week[2].length],[[],[],2]);assert.match(say(r),/sin los días que tu reserva cierra/)});
    await ok('lotes · basura en lo guardado no rompe nada',()=>{for(const m of [{sobremesa:3,vela:[],invito:{hidden:5},croqueta:{units:'x',dish:{}},mordisco:null,antojo:'a',oye:{pan:7}}])assert.equal(L.plan(base(m)).croqueta.opts.units,0)});
  },
  async hambre(){
    const K=['croqueta','mordisco','antojo','oye'],o=await open(),{page}=o;await boot(page);await lotes(page,on(...K));await awake(page);const q=k=>page.locator('#mo-'+k),st=k=>page.evaluate(k=>window.MomentosWeb.inst[k].state(),k);
    await ok('hambre · los antojos antes de la carta; lo demás, detrás, en orden',async()=>assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('main>[data-momento],#signature')].map(n=>n.dataset.momento||'carta')),['antojo','carta','croqueta','mordisco','oye']));
    await see(page,'#mo-croqueta',700);await rain(page);await shot(page,'l-croqueta');
    await ok('hambre · sin pedido en la web no se ofrece pedir: se reserva. Precio, alérgenos e «imagen orientativa», a la vista',async()=>{const t=await q('croqueta').innerText();assert.match(t,/Croquetas de jamón · 9,50 €/);assert.match(t,/Imagen orientativa\. Alérgenos: Gluten, lácteos, huevo/);assert.doesNotMatch(t,/Pedir|doce/);assert.match(t,/Reservar mesa/)});
    await see(page,'#mo-mordisco',700);await page.waitForFunction(()=>{const x=window.MomentosWeb.inst.mordisco;if(x.state().bites>=3)return true;x.bite();return false},null,{timeout:30000,polling:600});await q('mordisco').getByText('Hamburguesa de la casa').waitFor({timeout:15000});await shot(page,'l-mordisco');
    await ok('hambre · mordisco: al tercero, su plato con su precio',async()=>assert.match(await q('mordisco').innerText(),/Hamburguesa de la casa · 14,50 €[\s\S]*Imagen orientativa/));
    await see(page,'#mo-antojo',700);await shot(page,'l-antojo');await q('antojo').getByText('Crujiente').click();await page.waitForFunction(()=>window.MomentosWeb?.inst.antojo?.state().k===1,null,{timeout:20000});await page.waitForTimeout(500);await shot(page,'l-antojo-plato');
    await ok('hambre · antojo: era un plato de su carta, con SU foto',async()=>{assert.match(await q('antojo').innerText(),/Alcachofas fritas[\s\S]*11 €[\s\S]*Alérgenos: Gluten/);assert.equal((await st('antojo')).loaded,4)});
    await see(page,'#mo-oye',700);await q('oye').getByText('Seguir sin sonido').click();await page.evaluate(()=>{const x=window.MomentosWeb.inst.oye;x.go(1);x.press(.5,.3)});await page.waitForFunction(()=>window.MomentosWeb?.inst.oye?.state().p>=1,null,{timeout:20000});await page.evaluate(()=>window.MomentosWeb.inst.oye.release());await page.waitForTimeout(1200);await shot(page,'l-oye');
    await ok('hambre · se oye rico: la brasa es su chuleta, con su foto y sin aviso de imagen ajena',async()=>{const t=await q('oye').innerText();assert.match(t,/Chuleta a la brasa[\s\S]*24 €[\s\S]*Ninguno declarado/);assert.doesNotMatch(t,/orientativa/)});
    await ok('hambre · al soltar, el sonido se para',async()=>assert.equal((await st('oye')).voice,false));
    /* con el pedido de la web encendido */
    await lotes(page,{...on(...K),croqueta:{enabled:true,units:5}},{'modules.order.enabled':true});await page.waitForFunction(()=>window.RestaurantOrder?.orderable?.('croq'),null,{timeout:30000});await page.evaluate(()=>window.MomentosWeb.sync());await see(page,'#mo-croqueta',500);
    await rain(page);
    await ok('hambre · con pedido: dos raciones son dos en SU pedido, y el número de croquetas es el que ha escrito',async()=>{assert.match(await q('croqueta').innerText(),/Dos raciones: 10 croquetas/);await q('croqueta').getByText('Pedir dos raciones · 19,00 €').click();await page.waitForFunction(()=>JSON.stringify(window.RestaurantOrder.state?.()||{}).includes('"qty":2')||/croq/.test(JSON.stringify(localStorage)),null,{timeout:10000});
      const s=await page.evaluate(()=>JSON.stringify(window.RestaurantOrder.state?.()||{}));assert.match(s,/croq/)});
    await ok('hambre · sin errores',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
  },
  async noche(){
    const o=await open(),{page}=o;await boot(page);await lotes(page,on('sobremesa'));await awake(page);
    await ok('noche · va antes de reservar y la portada de siempre sigue',async()=>{assert.equal(await page.evaluate(()=>document.getElementById('mo-sobremesa').nextElementSibling.id),'visit');assert.ok(await page.locator('main .hero').isVisible());assert.equal(await page.locator('#mo-sobremesa h1').count(),0)});
    const end=async()=>{await page.evaluate(()=>window.MomentosWeb.inst.sobremesa.jump(1));await page.waitForFunction(()=>window.MomentosWeb?.inst.sobremesa?.state().p>.99&&window.MomentosWeb?.inst.sobremesa?.state().loaded===5&&!document.querySelector('#mo-sobremesa form').inert,null,{timeout:30000})};
    await end();await page.locator('#mo-sobremesa input').fill('Marta');await page.waitForTimeout(900);await shot(page,'l-sobremesa');
    await ok('noche · sin la reserva con mesas, el nombre pasa al formulario de siempre',async()=>{await page.locator('#mo-sobremesa').getByText('Reservar esta mesa').click();await page.waitForFunction(()=>document.getElementById('reserve-dialog').open);assert.equal(await page.locator('#reserve-form [name=name]').inputValue(),'Marta');await page.evaluate(()=>document.getElementById('reserve-dialog').close())});
    await lotes(page,on('sobremesa'),{'modules.reservations.enabled':true});await page.waitForFunction(()=>window.RestaurantReservations?.state().mounted,null,{timeout:30000});await end();await page.locator('#mo-sobremesa input').fill('Marta');await page.locator('#mo-sobremesa').getByText('Reservar esta mesa').click();await page.waitForFunction(()=>window.RestaurantReservations.state().open);
    await ok('noche · con la reserva con mesas, pasa el nombre; el cliente elige y envía allí',async()=>{assert.equal(await page.locator('.rv-form [name=name]').inputValue(),'Marta');assert.equal((await page.evaluate(()=>window.RestaurantReservations.state().phase)),'idle')});await page.evaluate(()=>window.RestaurantReservations.close());
    await lotes(page,{sobremesa:{enabled:true,where:'portada'}});await page.waitForFunction(()=>document.querySelector('#mo-sobremesa[data-zona=top]')&&window.MomentosWeb?.inst.sobremesa,null,{timeout:30000});
    await ok('noche · de portada: abre la página, la de siempre se oculta sin borrarse y el h1 es el nombre del local',async()=>{assert.equal(await page.evaluate(()=>document.querySelector('main').firstElementChild.id),'mo-sobremesa');assert.ok(await page.locator('main .hero').isHidden());assert.equal(await page.locator('#mo-sobremesa h1').innerText(),'Casa Prueba')});
    await lotes(page,{sobremesa:{enabled:true,where:'portada'},persiana:{enabled:true}});await page.waitForFunction(()=>window.MomentosWeb?.inst.persiana&&document.querySelector('#mo-sobremesa[data-zona=end]'),null,{timeout:30000});
    await ok('noche · si La Persiana ya abre la web, la sobremesa se va al final: nunca dos portadas',async()=>{assert.equal(await page.evaluate(()=>document.querySelector('main').firstElementChild.id),'mo-persiana');assert.equal(await page.evaluate(()=>[...document.querySelectorAll('h1')].filter(n=>n.getClientRects().length).length),1)});
    await lotes(page,{});await page.waitForFunction(()=>!document.querySelector('[data-momento]'));await ok('noche · al quitarlo todo vuelve la portada',async()=>{assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('main .hero')).display!=='none'&&!document.documentElement.dataset.moPortada));assert.deepEqual(o.errors,[])});await o.ctx.close();
  },
  async cita(){
    const o=await open(),{page}=o,RES={'modules.reservations.enabled':true},set=()=>lotes(page,on('invito','vela'),RES),ready=()=>page.waitForFunction(()=>window.RestaurantReservations?.state().mounted&&window.MomentosWeb?.inst.invito,null,{timeout:45000});
    await boot(page);await set();await awake(page);await ready();
    await ok('cita · sin reserva no hay vela',async()=>assert.equal(await page.locator('#mo-vela').count(),0));
    await see(page,'#mo-invito',900);await page.locator('#mo-invito input[type=radio][aria-label="Carrillera melosa al vino"]').check({force:true});await page.locator('#mo-invito input[type=text]').fill('Marta');await page.waitForTimeout(500);await shot(page,'l-invito');
    await ok('cita · la foto del local sale redonda en un plato; el recorte, tal cual',async()=>{assert.equal(await page.locator('#mo-invito .mo-pl-ph').count(),2);assert.equal(await page.locator('#mo-invito .mo-th-ph').count(),5)});
    await page.locator('#mo-invito').getByText('Crear la invitación').click();const href=await page.locator('#mo-invito .mo-enlace a').getAttribute('href');
    await ok('cita · el enlace es el de su web y la invitación va detrás de la #',()=>{const u=new URL(href);assert.equal(u.origin,BASE);assert.match(u.hash,/^#i=/)});
    const asked=o.asked.length;await page.locator('#mo-invito .mo-enlace a').click();await page.waitForFunction(()=>window.MomentosWeb.inst.invito?.state().guest);await page.waitForTimeout(1500);await shot(page,'l-invitado');
    await ok('cita · quien la abre la ve la primera, sin precio, y nada ha ido al servidor',async()=>{assert.equal(await page.evaluate(()=>document.querySelector('main').firstElementChild.id),'mo-invito');assert.ok(await page.evaluate(()=>Math.abs(document.getElementById('mo-invito').getBoundingClientRect().top)<130));assert.equal(o.asked.length,asked);assert.doesNotMatch(await page.locator('#mo-invito').innerText(),/€/)});
    await ok('cita · la servilleta tapa el plato: la sorpresa no se ve antes de tiempo',async()=>{const b=await page.locator('#mo-invito .mo-pl').first().boundingBox(),clip={x:b.x+b.width*.3,y:b.y+b.height*.3,width:b.width*.4,height:b.height*.4},pic=(await page.screenshot({clip})).toString('base64');
      const light=await page.evaluate(async b=>{const i=new Image();i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(i,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let m=255;for(let k=0;k<256;k+=4)m=Math.min(m,(d[k]+d[k+1]+d[k+2])/3);return m},pic);assert.ok(light>95,'lino claro, sin plato: '+light)});
    await page.locator('#mo-invito').getByText('Levanta la servilleta').click();await page.locator('#mo-invito').getByText('Acepto').click({timeout:20000});await page.waitForTimeout(1800);await shot(page,'l-dos');const inv=await page.evaluate(()=>window.MomentosWeb.inst.invito.state().invitation);
    await page.locator('#mo-invito').getByText('Pedir mesa para dos').click();await page.waitForFunction(()=>window.RestaurantReservations.state().open);const s=await page.evaluate(()=>window.RestaurantReservations.state());
    await ok('cita · «mesa para dos» abre la reserva con ese día y dos personas; si la hora no está, lo dice',async()=>{assert.equal(s.date,inv.date);assert.equal(s.party,2);if(s.time!==inv.time.padStart(5,'0'))assert.match(await page.locator('.mo-toast').innerText(),/elige tú/)});
    /* una reserva de verdad en la reserva de demostración del local */
    const reserve=async name=>{const id=await page.evaluate(async()=>{const R=window.RestaurantReservations;let s=R.state();for(let i=0;i<40&&(s.loading||!Object.values(s.statuses).includes('free'));i++){await new Promise(r=>setTimeout(r,100));s=R.state()}const t=s.tables.find(t=>s.statuses[t.id]==='free'&&t.mode!=='request');R.select(t.id);return t.id});
      await page.locator('[data-rv-act=hold]').click();const f=page.locator('.rv-form');await f.locator('[name=name]').fill(name);await f.locator('[name=email]').fill('ficticia@example.invalid');await f.locator('.rv-submit').click();await page.waitForFunction(()=>window.RestaurantReservations.state().phase==='confirmed',null,{timeout:15000});return id};
    await reserve('Marta Ficticia');await page.waitForFunction(()=>window.MomentosWeb?.inst.vela,null,{timeout:20000});await page.evaluate(()=>window.RestaurantReservations.close());
    await ok('cita · al reservar se enciende la vela y se avisa al cerrar la reserva',async()=>{await page.locator('.mo-toast button',{hasText:'Ver la vela'}).click();await page.waitForTimeout(2500);assert.match(await page.locator('#mo-vela').innerText(),/La vela de Marta\n/)});await shot(page,'l-vela');
    await ok('cita · solo ofrece anular; lo que no llega al restaurante no se ofrece, y dice que la reserva es de demostración',async()=>{const t=await page.locator('#mo-vela').innerText();assert.match(t,/Reserva de demostración/);assert.match(t,/llama al restaurante/);assert.doesNotMatch(t,/Cambiar la hora\n|Llegamos tarde/);assert.equal(await page.locator('#mo-vela button').count(),1)});
    await ok('cita · en el navegador solo queda el nombre de pila y la cita: ni correo ni teléfono',async()=>{const v=await page.evaluate(()=>localStorage.getItem('momentos.vela.11111111-2222-4333-8444-555555555555'));assert.deepEqual(Object.keys(JSON.parse(v)).sort(),['created','date','demo','name','people','ref','status','time']);assert.doesNotMatch(v,/@|Ficticia/)});
    await page.goto(BASE+'/',{waitUntil:'load'});await boot(page);await set();await awake(page);await page.waitForFunction(()=>window.MomentosWeb?.inst.vela&&window.RestaurantReservations?.state().mounted,null,{timeout:45000});await see(page,'#mo-vela',1200);
    await ok('cita · al volver otro día la vela sigue ahí, y se anula de verdad en la reserva',async()=>{const ref=(await page.evaluate(()=>window.MomentosWeb.state().booking.ref));await page.locator('#mo-vela').getByText('Anular').click();await page.locator('#mo-vela').getByText('Sí, anular').click();await page.locator('#mo-vela').getByText('Vela apagada').waitFor({timeout:15000});
      const all=await page.evaluate(()=>JSON.stringify(localStorage));assert.match(all.replace(/\\/g,''),new RegExp(`"ref":"${ref}"[^}]*"status":"cancelled"`));assert.doesNotMatch(all,/momentos\.vela/)});await page.waitForTimeout(900);await shot(page,'l-vela-apagada');
    await ok('cita · si la reserva no acepta anular, la vela sigue encendida y lo dice',async()=>{await page.evaluate(()=>{localStorage.setItem('momentos.vela.11111111-2222-4333-8444-555555555555',JSON.stringify({ref:'NO-EXISTE',name:'Ana',people:2,date:new Date(Date.now()+3*864e5).toISOString().slice(0,10),time:'21:00',created:new Date().toISOString(),status:'confirmed'}))});
      await page.goto(BASE+'/',{waitUntil:'load'});await boot(page);await set();await page.waitForFunction(()=>window.MomentosWeb?.inst.vela&&window.RestaurantReservations?.state().mounted,null,{timeout:45000});await see(page,'#mo-vela',500);await page.locator('#mo-vela').getByText('Anular').click();await page.locator('#mo-vela').getByText('Sí, anular').click();await page.locator('#mo-vela').getByText('No se ha podido enviar').waitFor({timeout:15000});assert.equal(await page.evaluate(()=>window.MomentosWeb.inst.vela.state().cancelled),false)});
    await ok('cita · sin errores',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
  },
  async movil2(){
    const o=await open({w:390,h:844}),{page}=o;await boot(page);await page.evaluate(id=>localStorage.setItem('momentos.vela.'+id,JSON.stringify({ref:'DEMO-1',name:'Marta',people:2,date:new Date(Date.now()+4*864e5).toISOString().slice(0,10),time:'21:00',created:new Date(Date.now()-5*864e5).toISOString(),status:'confirmed',demo:true})),ID);
    await lotes(page,on(...NEW,'vela'),{'modules.reservations.enabled':true});await awake(page);await page.waitForFunction(()=>window.MomentosWeb?.inst.vela&&window.MomentosWeb?.inst.sobremesa,null,{timeout:45000});
    for(const k of ['vela',...NEW]){await see(page,'#mo-'+k,300);const under=await clear(page,k);await page.waitForTimeout(1100);await shot(page,'n-'+k);if(k!=='invito')await ok(`390 px · ${k}: la barra de la web no tapa sus botones`,()=>assert.deepEqual(under,[]))}
    await ok('390 px · nada se sale de ancho y los botones se tocan bien (44 px)',async()=>{const r=await page.evaluate(()=>({wide:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('[data-momento] button,[data-momento] a,[data-momento] select')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<43.5).map(b=>b.textContent+b.getBoundingClientRect().height)}));assert.ok(r.wide<=1,String(r.wide));assert.deepEqual(r.small,[])});
    await ok('390 px · sin errores',()=>assert.deepEqual(o.errors,[]));await o.ctx.close();
    const q=await open({w:390,h:844,reduced:true});await boot(q.page);await lotes(q.page,on(...NEW));await awake(q.page);await q.page.waitForFunction(()=>window.MomentosWeb?.inst.sobremesa,null,{timeout:45000});await see(q.page,'#mo-sobremesa',700);
    await ok('movimiento reducido · la mesa sale puesta y se puede reservar sin bajar la noche',async()=>{assert.equal(await q.page.locator('#mo-sobremesa .mo-nombre').evaluate(n=>getComputedStyle(n).opacity),'1');assert.deepEqual(q.errors,[])});await q.ctx.close();
  },
  async estudio2(){
    const o=await open(),{page}=o;await boot(page);await lotes(page,{});await page.evaluate(()=>document.querySelector('.studio-open').click());
    await page.waitForFunction(()=>document.documentElement.dataset.momentosStudio==='ready',null,{timeout:30000});await page.evaluate(()=>window.RestaurantMomentosStudio.show());
    const P=page.locator('#studio .mos'),get=k=>page.evaluate(k=>window.RestaurantStudioConfig.get('modules.momentos'+k),k),view=k=>page.waitForFunction(k=>document.querySelector('#studio .mos iframe').contentDocument?.documentElement.dataset.vista===k,k,{timeout:40000});
    await P.locator('[data-mos=on]').waitFor();await view('persiana');let n=0;
    for(const [k,name] of [['sobremesa','La Sobremesa al Revés'],['croqueta','La Última Croqueta'],['mordisco','Mordisco'],['antojo','Antojo'],['oye','Se Oye Rico'],['invito','Te Invito']]){
      await P.locator(`[data-mos="t-${k}"]`).click();await P.locator('[data-mos=on]').check();await view(k);await page.waitForTimeout(900);await P.locator('.mos-notes').evaluate(n=>n.scrollIntoView({block:'end'}));await shot(page,`t-0${++n}-${k}`);
      await ok(`estudio · ${name}: puesta, con vista previa y con lo que es suyo y lo que no`,async()=>{assert.equal(await get(`.${k}.enabled`),true);assert.match(await P.locator(`[data-mos="t-${k}"] small`).innerText(),/En tu web/);assert.ok(await P.locator('.mos-notes li').count()>1)});
    }
    await ok('estudio · la vela sin reserva con mesas dice qué falta; con ella, enseña un ejemplo',async()=>{await P.locator('[data-mos="t-vela"]').click();await P.locator('[data-mos=on]').check();await view('falta');assert.match(await P.locator('.mos-notes').innerText(),/enciéndela en Reservas/);
      await page.evaluate(()=>{document.activeElement?.blur();window.RestaurantStudioConfig.set('modules.reservations.enabled',true);window.RestaurantMomentosStudio.render();window.RestaurantMomentosStudio.pick('vela')});await view('vela');await page.waitForTimeout(1200);await shot(page,'t-07-vela');assert.match(await P.locator('[data-mos="t-vela"] small').innerText(),/Sale cuando alguien reserva/)});
    await ok('estudio · cambiar la textura de un plato se guarda y se ve',async()=>{await P.locator('[data-mos="t-antojo"]').click();await P.locator('[data-mos="fresco"]').selectOption('merl');assert.equal(await get('.antojo.fresco'),'merl');await P.locator('[data-mos="picante"]').selectOption('-');assert.match(await P.locator('.mos-notes').innerText(),/Fresco: Merluza en salsa verde/);assert.doesNotMatch(await P.locator('.mos-notes').innerText(),/Picante:/)});
    await ok('estudio · cuántas trae la ración: sin escribir no se dice; escrito, sí',async()=>{await P.locator('[data-mos="t-croqueta"]').click();assert.match(await P.locator('.mos-notes').innerText(),/no se dice ningún número/);await P.locator('[data-mos="units"]').fill('6');await P.locator('[data-mos="units"]').blur();assert.match(await P.locator('.mos-notes').innerText(),/Dos raciones son 12 croquetas/)});
    await ok('estudio · nada se sale de ancho y sin errores',async()=>{assert.ok(await page.evaluate(()=>{const s=document.querySelector('#studio-scroll');return s.scrollWidth<=s.clientWidth+1}));assert.deepEqual(o.errors,[])});await o.ctx.close();
  }
};
let bad=0;
for(const k of only.length?only:Object.keys(parts)){try{await parts[k]()}catch(e){bad++;console.error('FALLO',k,e)}}
await browser.close();server.close();console.log(`\n${pass} comprobaciones bien, ${bad} partes con fallo`);process.exit(bad?1:0);
