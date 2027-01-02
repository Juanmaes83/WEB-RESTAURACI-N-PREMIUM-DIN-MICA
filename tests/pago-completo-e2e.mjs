/* C10 · Pagar completo, de principio a fin: la ventana y «Mi cuenta» de verdad, las rutas de verdad y la base en memoria. Solo el banco es de mentira.
   node --import ./tests/support/local-resources.mjs tests/pago-completo-e2e.mjs [flujo] [casos] [aspecto] [bolsa] · MOTOR=webkit · FOTOS=<carpeta> */
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdir,readFile} from 'node:fs/promises';import {extname} from 'node:path';
import {abrePago,local,R} from './support/pago-base.mjs';import {textos} from './support/textos.mjs';
const pw=createRequire(import.meta.url)('playwright'),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS||'',want=process.argv.slice(2),parte=k=>!want.length||want.includes(k);if(FOTOS)await mkdir(FOTOS,{recursive:true});
process.env.PAGO_COMPLETO_TEST='1';const B=await abrePago(),br=await pw[MOTOR].launch(),HOST='https://casa.example',DOS=[{dishId:'arroz',qty:2},{dishId:'croquetas',qty:1}],sede=(o={})=>local({capacityPerSlot:9,...o}),pon=(...l)=>B.publica({locations:l.length?l:[sede()]});await pon();
let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)};
const TIPO={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const MARCA={name:'Casa Marea',accent:'#b5402a',ink:'#17140f',paper:'#f4ede1',fontDisplay:'Playfair Display'};
const PORTADA=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:"Playfair Display";font-weight:600;src:url(/assets/fuentes/playfair-display-600.woff2)}</style><body><button id="b">Pagar online</button>`;
async function abre({w=390,h=844,lines=DOS,sesion=null,lang='es',marca=MARCA,op={},abrir=true,...o}={}){
  const c=await br.newContext({viewport:{width:w,height:h},...o}),p=await c.newPage();p.mal=[];p.red=true;p.corta=null;p.on('pageerror',e=>p.mal.push(e.message));p.pide=[];p.setDefaultTimeout(15000);
  await c.route('**/*',async r=>{const u=new URL(r.request().url());
    if(u.pathname.startsWith('/api/')){if(!p.red)return r.abort();const b=r.request().postDataJSON()||{};p.pide.push(b);const x=await p.corta?.(b);if(x)return r.fulfill(x);const d=await B.llama(u.pathname.split('/')[2],b,{headers:r.request().headers()});return r.fulfill({status:d.status,json:d})}
    if(u.pathname==='/pago-ficticio')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Banco</title><p>Banco de mentira</p>'});
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:PORTADA});
    try{return r.fulfill({contentType:TIPO[extname(u.pathname)]||'application/octet-stream',body:await readFile(new URL('..'+u.pathname,import.meta.url))})}catch{return r.fulfill({status:404,body:''})}});
  await p.goto(HOST+'/');await p.evaluate(([k,l])=>{if(k)sessionStorage.setItem('rs-customer-session',k);document.documentElement.lang=l},[sesion,lang]);
  p.abrir=()=>p.evaluate(async([R,lines,marca,op])=>{await document.fonts.load('600 20px "Playfair Display"');document.querySelector('#b').focus();const m=await import('/pago-completo.mjs');await m.openCheckout({restaurantId:R,lines,brand:marca,...op})},[R,lines,marca,op]);
  if(abrir)await p.abrir();return p;
}
const fin=async p=>{assert.deepEqual(p.mal,[]);await p.context().close()},txt=async p=>{const s=await p.locator('dialog.pc').innerText();assert.doesNotMatch(s,/\b(null|undefined|NaN)\b|\[object|\{\w+\}/,'texto roto');return s};
const listo=p=>p.waitForSelector('[name=pc-hora]',{state:'attached'}),seguir=p=>p.click('[data-pc=seguir]'),foco=p=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.pc||document.activeElement.className);
/* de noche quedan pocas horas «hoy»: con el último día a la vista siempre hay de sobra */
const otroDia=async p=>{const d=p.locator('[name=pc-dia]');if(await d.count())await d.last().check()};
const datos=async p=>{await p.fill('#pc-name','Ana Ficticia');await p.fill('#pc-email','socia@example.invalid');await p.check('#pc-terms');await p.click('[data-pc=total]')},total=p=>p.locator('[data-oc-total]').innerText();
const hasta3=async p=>{await listo(p);await seguir(p);await datos(p);await p.waitForSelector('[data-oc-total]')};
const foto=async(p,k)=>{if(!FOTOS)return;await p.evaluate(async()=>{for(const i of document.images)await i.decode().catch(()=>{})});await p.waitForTimeout(600);await p.screenshot({path:`${FOTOS}/${k}.png`})};
const cocina=async()=>(await B.cocina({action:'list',locationId:'centro'},'dueno')).rows;
await B.dar(340);

if(parte('flujo')){
  await ok('a domicilio, a una hora elegida y con puntos: el banco cobra lo que se vio, y cocina recibe la hora y el código postal',async()=>{
    const p=await abre({sesion:'socia',deviceScaleFactor:2});await listo(p);assert.equal(await foco(p),'pc-t');await foto(p,'1-como');
    await p.check('[name=pc-modo][value=delivery]');await seguir(p);assert.match(await txt(p),/Escribe la calle/);assert.equal(await foco(p),'pc-street');
    await p.fill('#pc-street','Calle Falsa, 2');await p.fill('#pc-postcode','28001');await seguir(p);await p.getByText('no llegamos. Puedes recogerlo').waitFor();assert.equal(await foco(p),'pc-postcode');
    await p.fill('#pc-postcode','03001');await p.fill('#pc-floor','3.º B');await foto(p,'2-entrega');await otroDia(p);const h=p.locator('.pc-horas [name=pc-hora]').nth(3),iso=await h.getAttribute('value');await h.check();await seguir(p);
    await p.click('[data-pc=total]');assert.match(await txt(p),/Escribe tu nombre/);await foto(p,'3-nombre');await datos(p);await p.waitForSelector('[data-oc-total]');assert.match(await total(p),/48\s€/);
    await p.click('[data-pc=mas-puntos]');await p.getByText('Gastas 100 puntos').waitFor();assert.equal(await foco(p),'mas-puntos');await p.click('[data-pc=mas-puntos]');await p.getByText('Gastas 200 puntos').waitFor();assert.match(await total(p),/38\s€/);await foto(p,'4-total');
    assert.match(await txt(p),/Calle Falsa, 2, 3\.º B, 03001/);const antes=await B.saldo();await p.click('[data-pc=pagar]');await p.waitForURL('**/pago-ficticio*');
    const s=B.sesiones.at(-1).p,cobra=s.line_items.reduce((t,l)=>t+l.price_data.unit_amount*l.quantity,0);assert.equal(cobra,3800);assert.equal(await B.saldo(),antes-200);assert.equal((await cocina()).length,0);
    await B.cobra();const k=await cocina();assert.equal(k.length,1);assert.equal(Date.parse(k[0].slot??k[0].slotStart??k[0].promisedAt),Date.parse(iso));assert.equal(JSON.stringify(k[0]).includes('Calle Falsa')||JSON.stringify(k[0]).includes('03001'),true);
    /* de vuelta en la web: nada de lo escrito se quedó en el teléfono */
    await p.goto(HOST+'/');assert.equal(await p.evaluate(()=>/Falsa|Ficticia|socia@/.test(JSON.stringify({...localStorage})+JSON.stringify({...sessionStorage}))),false);await fin(p)});
  await ok('sin sesión: se entra en la cuenta y desde allí se vuelve al pedido; una vuelta a otra web no se enlaza',async()=>{
    const p=await abre();await listo(p);const a=p.locator('[data-pc=entrar]'),u=await a.getAttribute('href');assert.match(u,/^\/cuenta\.html\?r=[\w-]+&vuelve=%2F$/);await a.click();await p.waitForURL('**/cuenta.html*');await p.locator('[data-volver]').waitFor();
    await p.click('[data-volver]');await p.waitForURL(HOST+'/');
    for(const v of ['https://malo.example/','//malo.example/','/\\malo.example/','javascript:alert(1)']){await p.goto(`${HOST}/cuenta.html?r=${R}&vuelve=${encodeURIComponent(v)}`);await p.locator('#acc-email').waitFor();assert.equal(await p.locator('[data-volver]').count(),0,v)}await fin(p)});
  await ok('recoger lo antes posible, en dos pasos: sin dirección, sin cupón y sin puntos',async()=>{const p=await abre();await hasta3(p);assert.match(await txt(p),/Recogida[\s\S]*Calle Mayor, 1/);assert.match(await total(p),/45,50/);await p.click('[data-pc=pagar]');await p.waitForURL('**/pago-ficticio*');
    const c=p.pide.find(b=>b.action==='create');assert.equal('slot' in c||'address' in c||'points' in c,false);await fin(p)});
}
if(parte('casos')){
  for(const [w,lang] of [[390,'es'],[320,'en']])await ok(`la nota del cliente se ve antes de pagar y llega a cocina (${w} px, ${lang})`,async()=>{
    const p=await abre({w,lang,deviceScaleFactor:2,op:{nombre:'Ana Ficticia',nota:'Llegamos con un carrito de bebé'},lines:[{dishId:'arroz',qty:2,name:'Arroz del señoret',note:'sin cebolla y poco hecho, por favor'},{dishId:'croquetas',qty:1}]});await listo(p);await seguir(p);
    assert.equal(await p.inputValue('#pc-name'),'Ana Ficticia');await datos(p);await p.waitForSelector('[data-oc-total]');const nota='Arroz del señoret: sin cebolla y poco hecho, por favor · Llegamos con un carrito de bebé';
    assert.equal(await p.locator('[data-pc=nota]').innerText(),nota);assert.match(await txt(p),lang==='en'?/Note for the kitchen/:/Nota para cocina/);assert.equal(await p.evaluate(()=>document.querySelector('.pc-rollo').scrollWidth<=document.querySelector('.pc-rollo').clientWidth),true);await foto(p,'nota-'+w);
    await p.click('[data-pc=pagar]');await p.waitForURL('**/pago-ficticio*');await B.cobra();assert.ok((await cocina()).some(k=>k.kitchenNote===nota));await fin(p)});
  await ok('la hora se llena mientras tanto: se propone otra, se dice, y se puede cambiar',async()=>{await pon(sede({capacityPerSlot:1}));const p=await abre();await listo(p);await otroDia(p);const h=p.locator('.pc-horas [name=pc-hora]').nth(2),iso=await h.getAttribute('value');await h.check();await seguir(p);
    const r=await B.q('create',{mode:'pickup',slot:iso,lines:[{kind:'item',id:'tarta',qty:1}],contact:{name:'Otro',email:'o@example.invalid'}});await B.q('confirm',{quoteId:r.quote.id,accept:r.quote.digest});
    await datos(p);await p.getByText('se acaba de llenar').waitFor();await p.click('[data-pc=cambia-1]');await listo(p);await fin(p);await pon()});
  await ok('algo cambia al pagar, el presupuesto caduca o la sesión se acaba: se enseña el nuevo total y no se cobra solo',async()=>{const p=await abre({sesion:'socia'});await hasta3(p);
    p.corta=async b=>{if(b.action!=='confirm')return;p.corta=null;const d=await B.q('create',{mode:'pickup',lines:[{kind:'item',id:'tarta',qty:1}],contact:{name:'Ana',email:'socia@example.invalid'}});return {status:409,json:{ok:false,reason:'changed',quote:d.quote}}};
    const van=B.sesiones.length;await p.click('[data-pc=pagar]');await p.getByText('ha cambiado mientras lo mirabas').waitFor();assert.match(await total(p),/6\s€/);
    p.corta=b=>{if(b.action==='confirm'){p.corta=null;return {status:410,json:{ok:false,reason:'expired'}}}};await p.click('[data-pc=pagar]');await p.getByText('Ha pasado un rato').waitFor();assert.match(await total(p),/45,50/);
    await p.click('[data-pc=mas-puntos]');await p.getByText('Gastas 100 puntos').waitFor();await p.evaluate(()=>sessionStorage.removeItem('rs-customer-session'));await p.click('[data-pc=pagar]');await p.getByText('Tu sesión ha caducado').waitFor();assert.match(await total(p),/45,50/);assert.equal(await p.locator('[data-club=fuera]').count(),1);
    assert.equal(B.sesiones.length,van);await fin(p)});
  await ok('cupón: el que no existe se dice y el pedido sigue igual; uno guardado que ya no vale no corta el paso',async()=>{const p=await abre({op:{codes:['VIEJO']}});await hasta3(p);assert.match(await txt(p),/No conocemos ese código/);
    await p.fill('#pc-c','NADA');await p.click('[data-pc=cupon]');await p.locator('.pc-cupon .pc-mal',{hasText:'No conocemos'}).waitFor();assert.equal(await foco(p),'pc-c');assert.equal(await p.inputValue('#pc-c'),'NADA');assert.match(await total(p),/45,50/);assert.equal(await p.locator('[data-pc=pagar]').isEnabled(),true);await fin(p)});
  await ok('club: con pocos puntos dice cuántos faltan, y un pedido pequeño no los gasta',async()=>{await B.dar(40,(await import('./support/pago-base.mjs')).OTRO);let p=await abre({sesion:'otro'});await hasta3(p);assert.match(await txt(p),/Te faltan 60 para tener 5\s€/);await foto(p,'5-faltan');await fin(p);
    await B.publica({locations:[sede()],dishes:{tarta:{price:'3 €'}}});p=await abre({sesion:'socia',lines:[{dishId:'tarta',qty:1}]});await hasta3(p);assert.match(await txt(p),/pequeño para usar puntos/);await fin(p);await pon()});
  await ok('dos locales: se elige uno antes de ver las horas; solo recogida, solo entrega y sin horas se explican',async()=>{await pon(sede(),sede({id:'playa',name:'Playa',address:'Paseo, 9',delivery:{enabled:false}}));let p=await abre();await p.getByText('¿En qué local?').waitFor();assert.equal(await p.locator('[data-pc=seguir]').isDisabled(),true);assert.equal(await p.locator('[name=pc-hora]').count(),0);await foto(p,'6-locales');
    await p.check('[name=pc-sede][value=playa]');await listo(p);assert.equal(await p.locator('[name=pc-modo]').count(),0);assert.match(await txt(p),/Se recoge en el local\s+Paseo, 9/);await fin(p);
    await pon(sede({hours:{}}));p=await abre();await p.getByText('no quedan horas').waitFor();assert.equal(await p.locator('[data-pc=seguir]').isDisabled(),true);await fin(p);await pon()});
  await ok('sin conexión: se dice, se puede volver a intentar y no se pierde lo escrito',async()=>{const p=await abre({abrir:false});p.red=false;await p.abrir();await p.getByText('Mira tu conexión').waitFor();p.red=true;await p.click('[data-pc=otra]');await listo(p);await seguir(p);p.red=false;await datos(p);await p.getByText('No hay conexión').waitFor();assert.equal(await p.inputValue('#pc-name'),'Ana Ficticia');
    p.red=true;await p.click('[data-pc=total]');await p.waitForSelector('[data-oc-total]');await fin(p)});
}
if(parte('aspecto')){
  const mide=p=>p.evaluate(()=>{const d=document.querySelector('dialog.pc'),v=e=>e.checkVisibility();return {ancho:Math.max(d.scrollWidth-d.clientWidth,d.querySelector('.pc-rollo').scrollWidth-d.querySelector('.pc-rollo').clientWidth),bajos:[...d.querySelectorAll('button,a.pc-b,input:not([type=radio],[type=checkbox]),.pc-hora,.pc-v')].filter(v).filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.textContent||e.id),
    letra:Math.min(...[...d.querySelectorAll('*')].filter(e=>v(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).map(e=>parseFloat(getComputedStyle(e).fontSize)))}});
  const bien=async(p,k)=>{const m=await mide(p);assert.ok(m.ancho<=0,k+': se sale '+m.ancho);assert.deepEqual(m.bajos,[],k);assert.ok(m.letra>=14,k+': letra '+m.letra);assert.deepEqual(await textos(p,'dialog.pc'),[],k)};
  for(const [w,h] of [[320,640],[390,844],[768,1024],[1280,860]])for(const lang of w===390?['es']:['es','en'])await ok(`${w} px, ${lang}: en los tres pasos nada se sale ni se pisa, botones de 44 px y letra de 14 o más`,async()=>{const p=await abre({w,h,lang,sesion:'socia',reducedMotion:'reduce'});await listo(p);await bien(p,'1');await p.check('[name=pc-modo][value=delivery]');await bien(p,'1 con dirección');
    if(lang==='en'){assert.doesNotMatch(await txt(p),/Seguir|Recojo|Hoy|Mañana|Código/);assert.match(await txt(p),/How would you like it/)}await foto(p,`7-${w}-${lang}-1`);await p.check('[name=pc-modo][value=pickup]');await seguir(p);await bien(p,'2');await datos(p);await p.waitForSelector('[data-oc-total]');await p.click('[data-pc=mas-puntos]');await p.waitForSelector('.pc-l .menos');await bien(p,'3');await foto(p,`7-${w}-${lang}-3`);
    if(lang==='en')assert.deepEqual(await p.evaluate(()=>RestaurantIdiomas.missing()),[]);await fin(p)});
  await ok('marca oscura y marca clara: la letra se lee sobre el color de cada local',async()=>{for(const [i,m] of [{name:'Noche Larga',accent:'#0d1b2a',ink:'#f4efe6',paper:'#0b0b0a'},{name:'Limón',accent:'#ffe45c',ink:'#1b1a12',paper:'#fffef6'}].entries()){const p=await abre({w:1280,h:860,marca:m,sesion:'socia'});await hasta3(p);
    const r=await p.evaluate(()=>{const L=c=>{const [r,g,b]=c.match(/[\d.]+/g).map(x=>x/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},k=e=>{const s=getComputedStyle(e),a=L(s.color),b=L(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};return [...document.querySelectorAll('.pc-si,.pc-club,.pc-lado,dialog.pc')].map(k)});assert.ok(r.every(x=>x>=4.5),m.name+' '+r);if(!i)assert.equal(await p.locator('dialog.pc').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(11, 11, 10)','un papel oscuro se respeta');await foto(p,'8-marca-'+(i+1));await fin(p)}});
  await ok('con teclado: se elige, se avanza con Intro, Escape cierra y el foco vuelve al botón',async()=>{const p=await abre({reducedMotion:'reduce'});await listo(p);await p.focus('[name=pc-modo][value=pickup]');await p.keyboard.press('ArrowRight');assert.equal(await p.locator('[name=pc-modo][value=delivery]').isChecked(),true);assert.equal(await p.evaluate(()=>document.activeElement.value),'delivery');
    await p.fill('#pc-street','Calle Falsa, 2');await p.fill('#pc-postcode','03001');await p.press('#pc-postcode','Enter');await p.waitForSelector('#pc-name');assert.equal(await foco(p),'pc-t');await p.keyboard.press('Escape');await p.waitForSelector('dialog.pc',{state:'detached'});assert.equal(await foco(p),'b');await fin(p)});
}
if(parte('bolsa')){
  const {startServer}=await import('./static-server.mjs'),{server,url}=await startServer(0),port=new URL(url).port,b2=MOTOR==='chromium'?await pw.chromium.launch({args:['--no-sandbox','--host-resolver-rules=MAP casa.test 127.0.0.1']}):null;
  /* en este equipo la bolsa no pregunta (localhost): hace falta otro nombre, y solo Chromium deja ponerlo */
  if(b2)for(const on of [true,false])await ok(`la bolsa de la web, ${on?'encendida: abre el pago completo':'dormida: abre el de siempre y no descarga nada nuevo'}`,async()=>{const p=await b2.newPage({viewport:{width:390,height:844}}),pedidas=[];p.on('request',r=>pedidas.push(r.url()));
    await p.route('**/api/quotes',async r=>{const b=r.request().postDataJSON()||{};if(b.action==='pago-opciones'){if(!on)return r.fulfill({json:{ok:true,enabled:false}});const d=await B.llama('quotes',b);return r.fulfill({status:d.status,json:d})}return r.fulfill({json:{ok:true,enabled:false}})});
    await p.goto(`http://casa.test:${port}/`);await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&document.documentElement.dataset.class6Open==='ready',null,{timeout:45000});
    await p.evaluate(R=>{document.documentElement.dataset.restaurantId=R;RestaurantStudioConfig.patch({'modules.order.enabled':true,'modules.order.output.mode':'online'},{immediate:true})},R);await p.waitForFunction(()=>window.RestaurantOrder?.state().mounted);
    await p.evaluate(()=>{const o=RestaurantOrder;o.add(RestaurantStudioConfig.get('dishes')[0].id);o.open?.()});await p.waitForSelector('[data-order-checkout=online]:enabled');await p.click('[data-order-checkout=online]');
    await p.waitForSelector(on?'dialog.pc [name=pc-hora]':'dialog:not(.pc) #oc-name',{state:'attached'});assert.equal(pedidas.some(u=>/pago-completo\.(mjs|css)/.test(u)),on);if(on)await foto(p,'9-en-la-web');await p.close()});
  if(b2)await ok('la bolsa de verdad manda el tamaño y los extras elegidos, y nunca un precio',async()=>{const p=await b2.newPage({viewport:{width:390,height:844}}),pide=[];
    await p.route('**/api/quotes',async r=>{const b=r.request().postDataJSON()||{};if(b.action==='create'){pide.push(b);return r.fulfill({status:422,json:{ok:false,reason:'not-orderable'}})}return r.fulfill({json:{ok:true,enabled:false}})});
    await p.goto(`http://casa.test:${port}/`);await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&document.documentElement.dataset.class6Open==='ready',null,{timeout:45000});
    const id=await p.evaluate(R=>{const id=RestaurantStudioConfig.get('dishes')[0].id;document.documentElement.dataset.restaurantId=R;RestaurantStudioConfig.patch({'modules.order.enabled':true,'modules.order.output.mode':'online','modules.order.variants':{[id]:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'19 €'}]},'modules.order.commonExtras':[{id:'pan',label:'Con pan',price:'1,50 €'}]},{immediate:true});return id},R);await p.waitForFunction(()=>window.RestaurantOrder?.state().mounted);
    await p.evaluate(id=>{RestaurantOrder.add(id,{variant:'e',extras:['pan']});RestaurantOrder.open?.()},id);assert.equal(await p.evaluate(()=>RestaurantOrder.state().subtotal),20.5);await p.fill('[data-order-name]','Ana Ficticia');await p.fill('[data-order-note]','Sin cebolla, por favor');
    await p.waitForSelector('[data-order-checkout=online]:enabled');await p.click('[data-order-checkout=online]');await p.waitForSelector('#oc-name');assert.equal(await p.inputValue('#oc-name'),'Ana Ficticia','el nombre no se escribe dos veces');await p.fill('#oc-phone','600000000');await p.check('#oc-terms');await p.click('.oc-pay');
    await p.getByText('ya no se puede pedir').waitFor();assert.deepEqual(pide[0].lines,[{kind:'item',id,qty:1,variant:'e',extras:['pan']}]);assert.equal(pide[0].kitchenNote,'Sin cebolla, por favor');await p.close()});
  await b2?.close();server.close();
}
await br.close();console.log(`PASS pago-completo-e2e (${MOTOR}) · ${n}`);process.exit(0);
