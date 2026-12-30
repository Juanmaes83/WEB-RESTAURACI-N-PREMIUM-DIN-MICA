/* C9 · Pedir desde la mesa, de principio a fin: las páginas de verdad, las rutas de verdad y la base en memoria. Solo el banco es de mentira.
   node --import ./tests/support/local-resources.mjs tests/mesa-pedir-e2e.mjs [flujo] [estados] [aspecto] [studio] · MOTOR=webkit · FOTOS=<carpeta> */
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdir,readFile} from 'node:fs/promises';import {extname} from 'node:path';
const pw=createRequire(import.meta.url)('playwright'),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS||'',want=process.argv.slice(2),parte=k=>!want.length||want.includes(k);if(FOTOS)await mkdir(FOTOS,{recursive:true});
import {abreBase,R,MESA,QUITADA,HOST} from './support/mesa-base.mjs';
const B=await abreBase(),br=await pw[MOTOR].launch();let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)};
const TIPO={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
async function abre(ruta,{w=390,h=844,antes,...o}={}){
  const c=await br.newContext({viewport:{width:w,height:h},...o}),p=await c.newPage();p.mal=[];p.red=true;p.corta=null;p.on('pageerror',e=>p.mal.push(e.message));p.pide=[];
  await c.route('**/*',async r=>{const u=new URL(r.request().url());
    if(!p.red&&u.pathname.startsWith('/api/'))return r.abort();
    if(u.pathname.startsWith('/api/')){const b=r.request().postDataJSON();p.pide.push(b.action||u.pathname);const x=p.corta?.(b);if(x)return r.fulfill(x);const d=await B.llama(u.pathname.split('/')[2],b,{headers:r.request().headers()});return r.fulfill({status:d.status,json:d})}
    if(u.pathname==='/pago-ficticio')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Banco</title><p>Banco de mentira</p>'});
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Carta</title><p>La carta del local</p>'});
    try{return r.fulfill({contentType:TIPO[extname(u.pathname)]||'application/octet-stream',body:await readFile(new URL('..'+u.pathname,import.meta.url))})}catch{return r.fulfill({status:404,body:''})}});
  await antes?.(p);await p.goto(HOST+ruta);return p;
}
const fin=async p=>{assert.deepEqual(p.mal,[]);await p.context().close()},txt=async p=>{const s=await p.locator('#app').innerText();assert.doesNotMatch(s,/\b(null|undefined|NaN)\b|\[object/,'texto roto en pantalla');return s},PEDIR=`/mesa-pedir.html?r=${R}&c=${MESA}`,lista=p=>p.waitForSelector('html[data-pedir=listo]'),ver=async p=>{await p.click('.mp-barra a');await p.waitForSelector('main.pedido')},mas=(p,id)=>p.click(`[data-mas=${id}]`);
const foto=async(p,k,full=true)=>{if(!FOTOS)return;if(full)await p.evaluate(async()=>{for(const i of document.images){i.loading='eager';await i.decode().catch(()=>{})}});await p.screenshot({path:`${FOTOS}/${k}.png`,fullPage:full})};
const cocina=async()=>(await B.cocina({action:'list',locationId:'centro'},'dueno')).rows;

if(parte('flujo')){
  await ok('de la pantalla de la mesa a cocina: elegir, pagar en el móvil y seguirlo, con el nombre de la mesa en todo el camino',async()=>{
    const p=await abre(`/mesa.html?r=${R}&c=${MESA}`,{deviceScaleFactor:2});await p.getByRole('heading',{name:'Mesa 4'}).waitFor();await foto(p,'1-mesa');
    await p.getByRole('link',{name:/Pedir y pagar aquí/}).click();await lista(p);assert.match(await txt(p),/te lo llevamos: Mesa 4/);
    assert.equal(await p.locator('.mp-barra').count(),0);await mas(p,'croquetas');await mas(p,'arroz');await mas(p,'arroz');assert.match(await p.locator('.mp-barra').innerText(),/Ver mi pedido \(3\)\s*45,50/);await foto(p,'2-carta');await foto(p,'2-carta-pantalla',false);
    await ver(p);await p.getByRole('heading',{name:'Tu pedido'}).waitFor();assert.match(await p.locator('[data-total]').innerText(),/45,50/);
    await p.click('.mp-pagar');assert.match(await p.locator('#mp-mal').innerText(),/Escribe tu nombre/);assert.equal(await p.evaluate(()=>document.activeElement.id),'mp-nombre');
    await p.fill('#mp-nombre','Ana');await foto(p,'3-pedido');await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');
    const s=B.sesiones.at(-1).p;assert.equal(s.line_items[0].price_data.unit_amount,4550);assert.equal((await cocina()).length,0,'sin pagar, cocina no ve nada');
    await B.cobra();await p.goto(s.success_url);await p.getByText('Te lo llevamos: Mesa 4').waitFor();assert.doesNotMatch(await txt(p),/Recog/);assert.match(await txt(p),/Servido/);await foto(p,'4-seguimiento');
    const k=await cocina();assert.equal(k.length,1);assert.equal(k[0].mesa,'Mesa 4');assert.equal(k[0].contact.name,'Ana');
    await p.click('[data-mesa-otra]');await lista(p);assert.equal(await p.locator('.mp-barra').count(),0,'pagado: la bolsa empieza vacía');assert.match(await txt(p),new RegExp('Tu pedido '+k[0].ref));
    /* otra ronda: el nombre ya está puesto */
    await mas(p,'vino');await ver(p);assert.equal(await p.inputValue('#mp-nombre'),'Ana');await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');await B.cobra();assert.equal((await cocina()).length,2);await fin(p)});
  await ok('cierra la página del pago: se le dice que no ha pagado y lo elegido sigue ahí',async()=>{
    const p=await abre(PEDIR);await lista(p);await mas(p,'tarta');await ver(p);await p.fill('#mp-nombre','Luis');await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');
    await p.goto(B.sesiones.at(-1).p.cancel_url);await p.getByText('No se ha cobrado nada').waitFor();assert.match(await txt(p),/Sin pagar/);assert.doesNotMatch(await txt(p),/confirmando el pago/);
    await p.getByRole('link',{name:'Volver a mi pedido'}).click();await lista(p);assert.match(await txt(p),/no se completó/);assert.match(await p.locator('.mp-barra').innerText(),/\(1\)/);await fin(p)});
  await ok('vuelve atrás desde el banco: avisa de que ese pedido aún no está pagado, sin borrar nada',async()=>{
    const p=await abre(PEDIR);await lista(p);await mas(p,'tarta');await ver(p);await p.fill('#mp-nombre','Luis');await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');await p.goto(HOST+PEDIR);await lista(p);
    assert.match(await txt(p),/aún no está pagado/);assert.match(await p.locator('.mp-barra').innerText(),/\(1\)/);await fin(p)});
}
if(parte('estados')){
  await ok('un precio que cambia mientras elige: se enseña el nuevo total y no se cobra hasta que vuelve a pulsar',async()=>{
    const p=await abre(PEDIR);await lista(p);await mas(p,'croquetas');await ver(p);await p.fill('#mp-nombre','Ana');const antes=B.sesiones.length;await B.publica({dishes:{croquetas:{price:'11 €'}}});
    await p.click('.mp-pagar');await p.getByText('Ha cambiado algo').waitFor();assert.match(await p.locator('[data-total]').innerText(),/11,00/);assert.equal(B.sesiones.length,antes);
    await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');assert.equal(B.sesiones.at(-1).p.line_items[0].price_data.unit_amount,1100);await B.publica();await fin(p)});
  await ok('un plato que se acaba mientras elige: se quita, se dice y no se cobra',async()=>{
    const p=await abre(PEDIR);await lista(p);await mas(p,'croquetas');await mas(p,'tarta');await ver(p);await p.fill('#mp-nombre','Ana');const antes=B.sesiones.length;await B.publica({order:{unavailable:['fuera','tarta']}});
    await p.click('.mp-pagar');await p.getByText('ya no se puede pedir').waitFor();assert.match(await p.locator('[data-total]').innerText(),/9,50/);assert.equal(B.sesiones.length,antes);await B.publica();await fin(p)});
  await ok('agotado y «se elige con el camarero» no tienen botón',async()=>{
    await B.publica({order:{variants:{tamanos:[{id:'m',label:'Media',price:'11 €'},{id:'e',label:'Entera',price:'19 €'}]}}});const p=await abre(PEDIR);await lista(p);
    assert.equal(await p.locator('[data-mas=fuera],[data-mas=tamanos]').count(),0);assert.match(await txt(p),/Agotado/);assert.match(await txt(p),/Desde 11,00[\s\S]*Pídelo al camarero/);await B.publica();await fin(p)});
  await ok('local cerrado: se mira la carta, sin botones',async()=>{const h=x=>new Date(Date.now()+x*3600e3).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'});
    await B.publica({hours:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[[h(5),h(6)]]]))});const p=await abre(PEDIR);await lista(p);assert.match(await txt(p),/cerrado ahora/);assert.equal(await p.locator('[data-mas]').count(),0);await B.publica();await fin(p)});
  await ok('el local no puede cobrar así: en la mesa no sale el botón, y la página lo explica',async()=>{await B.cuenta(false);
    const m=await abre(`/mesa.html?r=${R}&c=${MESA}`);await m.waitForSelector('html[data-mesa=ready]');assert.equal(await m.locator('[data-pedir]').count(),0);await fin(m);
    const p=await abre(PEDIR);await p.getByText('Llama al camarero').waitFor();await B.cuenta(true);await fin(p)});
  await ok('dormida: la mesa es la de siempre, sin preguntar nada más, y la página lleva a la carta',async()=>{delete process.env.PEDIR_MESA_TEST;
    const m=await abre(`/mesa.html?r=${R}&c=${MESA}`);await m.waitForSelector('html[data-mesa=ready]');await m.waitForTimeout(300);assert.equal(await m.locator('[data-pedir]').count(),0);assert.equal(m.pide.includes('mesa-carta'),false);await fin(m);
    const p=await abre(PEDIR);await p.getByText('La carta del local').waitFor();process.env.PEDIR_MESA_TEST='1';await fin(p)});
  await ok('mesa retirada, código roto y sin conexión: se explican, y se puede volver a intentar',async()=>{
    let p=await abre(`/mesa-pedir.html?r=${R}&c=${QUITADA}`);await p.getByText('no está activa').waitFor();await fin(p);p=await abre('/mesa-pedir.html?r=x&c=y');await p.getByText('no es válido').waitFor();await fin(p);
    p=await abre(PEDIR,{antes:x=>{x.red=false}});await p.getByText('Sin conexión').waitFor();p.red=true;await p.getByRole('button',{name:'Volver a intentarlo'}).click();await lista(p);
    await mas(p,'tarta');await ver(p);await p.fill('#mp-nombre','Ana');p.red=false;await p.click('.mp-pagar');await p.getByText('Sin conexión').waitFor();assert.match(await p.locator('.mp-pagar').innerText(),/Pagar 6,00/);await fin(p)});
}
if(parte('aspecto')){
  const mide=p=>p.evaluate(()=>({ancho:document.documentElement.scrollWidth-innerWidth,bajos:[...document.querySelectorAll('button,a,input')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent||e.id),letra:Math.min(...[...document.querySelectorAll('#app *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.offsetParent).map(e=>parseFloat(getComputedStyle(e).fontSize)))}));
  for(const w of [320,390,1280])await ok(`${w} px: nada se sale, botones de 44 px y letra de 14 o más, en la carta y en el pedido`,async()=>{const p=await abre(PEDIR,{w});await lista(p);await mas(p,'arroz');let m=await mide(p);assert.ok(m.ancho<=0,`se sale ${m.ancho}`);assert.deepEqual(m.bajos,[]);assert.ok(m.letra>=14,m.letra);if(w!==390)await foto(p,'5-carta-'+w);
    await ver(p);m=await mide(p);assert.ok(m.ancho<=0);assert.deepEqual(m.bajos,[]);if(w!==390)await foto(p,'6-pedido-'+w);await fin(p)});
  await ok('en inglés: la página entera, el plato traducido y el seguimiento',async()=>{const p=await abre(PEDIR+'&l=en');await lista(p);const s=await txt(p);assert.match(s,/Order from your table/);assert.match(s,/Seafood rice/);assert.doesNotMatch(s,/Añadir|Agotado|Volver/);assert.deepEqual(await p.evaluate(()=>RestaurantIdiomas.missing()),[]);
    await mas(p,'arroz');await ver(p);assert.match(await txt(p),/Your name[\s\S]*Pay €18\.00/);await p.fill('#mp-nombre','Ann');await p.click('.mp-pagar');await p.waitForURL('**/pago-ficticio*');await B.cobra();await p.goto(B.sesiones.at(-1).p.success_url);await p.getByText('We bring it to you: Mesa 4').waitFor();assert.match(await txt(p),/Served[\s\S]*Order something else/);await fin(p)});
  await ok('con teclado: se suma, se resta y el foco no se pierde; «Atrás» vuelve a la carta con lo elegido',async()=>{const p=await abre(PEDIR,{reducedMotion:'reduce'});await lista(p);await p.focus('[data-mas=tarta]');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.dataset.mas),'tarta');await p.keyboard.press('Enter');assert.equal(await p.locator('.mp-p output').innerText(),'2');
    await p.focus('[data-menos=tarta]');await p.keyboard.press('Enter');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.dataset.mas),'tarta');assert.equal(await p.locator('.mp-barra').count(),0);
    await mas(p,'tarta');await p.focus('.mp-barra a');await p.keyboard.press('Enter');await p.getByRole('heading',{name:'Tu pedido'}).waitFor();assert.equal(await p.evaluate(()=>document.activeElement.tagName),'H1');await p.goBack();await p.getByRole('heading',{name:'Pide desde la mesa'}).waitFor();assert.match(await p.locator('.mp-barra').innerText(),/\(1\)/);
    await ver(p);await p.click('[data-menos=tarta]');await p.getByText('Aún no has elegido nada').waitFor();await fin(p)});
}
if(parte('studio')){
  const monta=(p,mod,datos)=>p.evaluate(async([mod,d])=>{document.body.innerHTML='<div id="p"></div>';const m=await import(mod);await m.mount(document.querySelector('#p'),mod.includes('kitchen')?{token:async()=>'dueno',projectId:d.r,every:0}:{projectId:d.r,request:async u=>u.includes('settings')?[]:[]})},[mod,datos]);
  await ok('cocina ve la mesa en la tarjeta y el botón dice «Servido en la mesa»',async()=>{const q=(a,b)=>B.q(a,b),c=await q('create',{mesa:MESA,lines:[{kind:'item',id:'arroz',qty:1}],contact:{name:'Eva'}});await q('confirm',{quoteId:c.quote.id,accept:c.quote.digest});const o=await B.llama('orders',{restaurantId:R,quoteId:c.quote.id,lines:[],contact:{name:'Eva'}},{headers:{'idempotency-key':'web-'+c.quote.id}});await B.cobra();
    let x=(await cocina()).find(z=>z.ref===o.order.ref);for(const to of ['accepted','preparing','ready'])x=(await B.cocina({action:'transition',orderId:x.id,expectedVersion:x.version,to},'dueno')).order;
    const p=await abre('/mesa.html?r=x&c=y');await monta(p,'/studio-kitchen.mjs',{r:R});const t=p.locator('.rs-kitchen__card',{hasText:o.order.ref});await t.waitFor();assert.match(await t.innerText(),/Mesa 4 · \d\d:\d\d/);assert.match(await t.innerText(),/Servido en la mesa/);assert.doesNotMatch(await t.innerText(),/Recogida|mostrador/);await t.getByRole('button',{name:'Servido en la mesa'}).click();await p.getByText(o.order.ref+': Servido').waitFor();await fin(p)});
  await ok('«QR de mesa» dice si está listo o qué falta; dormida, no dice nada',async()=>{const p=await abre('/mesa.html?r=x&c=y');await monta(p,'/studio-qr.mjs',{r:R});await p.locator('[data-qr-pedir=listo]').waitFor();
    await B.publica({order:{output:{mode:'whatsapp'}}});await monta(p,'/studio-qr.mjs',{r:R});await p.locator('[data-qr-pedir=falta]').waitFor();assert.match(await p.locator('[data-qr-pedir]').innerText(),/En «Salida del pedido»/);await B.publica();
    delete process.env.PEDIR_MESA_TEST;await monta(p,'/studio-qr.mjs',{r:R});await p.getByText('QR de mesa',{exact:true}).waitFor();assert.equal(await p.locator('[data-qr-pedir]').count(),0);process.env.PEDIR_MESA_TEST='1';await fin(p)});
}
await br.close();console.log(`PASS pedir desde la mesa · páginas (${MOTOR}) · ${n}/${n}`);process.exit(0);
