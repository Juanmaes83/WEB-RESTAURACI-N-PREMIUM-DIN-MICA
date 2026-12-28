/* Tu bodega desde el móvil · la pantalla, con el servicio y la base de verdad en memoria, una cámara de mentira y personas y vinos FICTICIOS.
     node tests/bodega-movil-e2e.mjs            todas (MOTOR=webkit para Safari) · FOTOS=<carpeta> guarda capturas
     node tests/bodega-movil-e2e.mjs camara     una o varias: dormida | camara | conocida | etiqueta | mano | ficha | sinred | medidas
   El lector de códigos es el de verdad (zxing-wasm). El catálogo abierto y el lector de etiquetas son de mentira: así no dependen de la red.
   No sustituye a un móvil real con botellas reales: ver docs/TU-BODEGA-DESDE-EL-MOVIL.md */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {base,WHO,R1,bearer} from './support/movil-base.mjs';
import {ean13,check} from './support/ean13.mjs';
const ENGINE=process.env.MOTOR==='webkit'?'webkit':'chromium',FOTOS=process.env.FOTOS,only=process.argv.slice(2);let pass=0;const ok=async(n,f)=>{await f();pass++;console.log('PASS',n)};
const {server,url}=await startServer(0),BASE=new URL(url).origin,browser=await pw[ENGINE].launch(),SB='https://ficticio.supabase.co';
const A=check('841999900001'),C=check('841999900002'),svg=c=>'data:image/svg+xml;base64,'+Buffer.from(ean13(c)).toString('base64');
const OFF={[A]:{name:'Viña Clara Crianza',winery:'Bodegas Ficticias',type:'tinto',do:'Rioja',grape:'Tempranillo',vintage:'2018',format:75,drink:true}};
const WINE={id:'vino-1',name:'Verdejo de Prueba',type:'blanco',do:'Rueda',vintage:'2023',format:75,gtin:C,bottle:'18 €',glass:'3,50 €'},W2={id:'vino-2',name:'Tinto de Prueba',type:'tinto',vintage:'2020',bottle:'22 €'};
async function open({cellar=true,wines=[WINE,W2],who='owner',cam='codigo',code=A,w=390,h=844,scheme}={}){
  const B=await base();if(wines.length)await B.desktop(s=>{s.modules.cellar={enabled:false,wines}});
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:true,deviceScaleFactor:FOTOS?2:1,locale:'es-ES',colorScheme:scheme}),page=await ctx.newPage(),errors=[],net={down:false,off:true,asked:[],hosts:new Set()};
  page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());page.on('request',q=>net.hosts.add(new URL(q.url()).host));
  const json=(r,status,body)=>r.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(body)});
  await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await page.route(SB+'/**',r=>json(r,200,{access_token:bearer(who,0).slice(7),refresh_token:'r',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:WHO[who],email:who+'@example.invalid'}}));
  await page.route('**/api/**',async r=>{const q=r.request(),p=new URL(q.url()).pathname;if(net.down)return r.abort();if(p.endsWith('restaurant-preview-config'))return json(r,200,{url:SB,key:'publica'});
    const b=q.postDataJSON()||{};if(p.endsWith('/quotes'))return json(r,200,{ok:true,enabled:true});
    if(b.action==='movil-botella')net.asked.push(Object.keys(b).sort().join()+':'+b.code);
    const s=B.service(b.restaurantId,{cellar,lookup:async c=>{if(!net.off)throw new Error('x');return OFF[c]||null}}),x=await s.handle({id:WHO[who]},q.headers().authorization,b);return json(r,x.status,x)});
  /* cámara de mentira: enseña el código moviéndose un poco, como en la mano */
  await page.addInitScript(({cam,src})=>{
    window.__cam={starts:0,live:0};Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{
      __cam.starts++;if(cam==='permiso')throw new DOMException('no','NotAllowedError');const c=document.createElement('canvas');c.width=1280;c.height=960;const g=c.getContext('2d'),i=new Image();i.src=__cam.src||src;await i.decode();let n=0;
      const paint=()=>{n++;g.fillStyle='#4a2a20';g.fillRect(0,0,1280,960);g.save();g.translate(640+Math.sin(n/9)*24,480+Math.cos(n/7)*16);g.rotate(Math.sin(n/11)*.05);if(cam==='codigo')g.drawImage(i,-330,-170,660,340);else{g.fillStyle='#e9dcc0';g.fillRect(-300,-190,600,380)}g.restore();if(__cam.live)setTimeout(paint,40)};__cam.live=1;paint();
      const s=c.captureStream(25),t=s.getVideoTracks()[0],stop=t.stop.bind(t);t.stop=()=>{__cam.live=0;stop()};return s}}})},{cam,src:svg(code)});
  const P={B,page,errors,net,go:async x=>{await page.evaluate(y=>{location.hash=y},x);await page.waitForFunction(y=>document.documentElement.dataset.pantalla===y.split('/')[0],x)},saved:()=>page.waitForFunction(()=>document.documentElement.dataset.guardado==='guardado'),
    cellar:async()=>(await B.row()).snapshot.modules.cellar,shot:async(n,full=true)=>{if(FOTOS){fs.mkdirSync(FOTOS,{recursive:true});await page.screenshot({path:`${FOTOS}/${n}.png`,fullPage:full})}},end:async()=>{assert.deepEqual(errors,[]);await ctx.close()}};
  await page.goto(BASE+'/studio-movil.html');await page.getByLabel('Correo').fill('x@example.invalid');await page.getByLabel('Contraseña').fill('ficticia-1');await page.getByRole('button',{name:'Entrar'}).click();await page.waitForFunction(()=>document.documentElement.dataset.studioMovil==='lista');return P;
}
const say=(p,re)=>p.waitForFunction(x=>new RegExp(x).test(document.getElementById('lector-voz')?.textContent||''),re.source);
/* el lector de etiquetas, de mentira: devuelve estos renglones */
const TESS=lines=>`let y=0;const L=${JSON.stringify(lines)}.map(([text,h])=>{const b={x0:100,x1:900,y0:y,y1:y+=h};y+=20;return {text,confidence:88,bbox:b,words:text.split(' ').map(()=>({bbox:b}))}});export default {createWorker:async()=>({setParameters:async()=>{},recognize:async()=>({data:{blocks:[{paragraphs:[{lines:L}]}]}}),terminate:async()=>{}})}`;
const PARTS={
  async dormida(){
    const o=await open({cellar:false}),{page}=o;await ok('dormida · sin su interruptor no se ve ni se puede guardar',async()=>{await o.go('carta');assert.equal(await page.getByText('Tu bodega').count(),0);await o.go('escanear');await page.getByText('no está disponible en este entorno').waitFor();
      assert.equal((await o.B.call('owner','movil-botella',{code:A})).status,404);assert.equal((await o.B.call('owner','movil-guardar',{op:crypto.randomUUID(),changes:[{k:'bodega',v:true,was:false}]})).status,404)});await o.end();
  },
  async camara(){
    const o=await open(),{page}=o;await o.go('carta');await page.getByRole('button',{name:/Tu bodega/}).click();await o.shot('01-bodega');
    await ok('cámara · lee el código, no está en casa, lo encuentra el catálogo y propone la ficha',async()=>{await page.getByRole('button',{name:'Escanear una botella'}).click();await page.waitForSelector('#ficha-botella',{timeout:15000});
      assert.equal(await page.locator('[name=name]').inputValue(),'Viña Clara Crianza');assert.equal(await page.locator('[name=do]').inputValue(),'Rioja');assert.ok(await page.getByText('Sugerido. Compruébalo.').count()>=5);assert.equal(await page.evaluate(()=>__cam.live),0,'la cámara se apaga al leer')});
    await ok('cámara · la añada del catálogo no se copia: se avisa y la escribe la persona',async()=>{assert.equal(await page.locator('[name=vintage]').inputValue(),'');await page.getByText('El catálogo dice 2018. Mira la tuya.').waitFor();await o.shot('03-ficha')});
    await ok('cámara · hasta pulsar «Guardar» no hay nada guardado; después sí, con su código y su añada',async()=>{assert.equal((await o.cellar()).wines.length,2);await page.locator('[name=vintage]').fill('2021');await page.locator('[name=bottle]').fill('24 €');await page.getByRole('button',{name:'Guardar en mi bodega'}).click();await page.getByText('Guardada en tu bodega.').waitFor();await page.waitForTimeout(800);await o.saved();
      const w=(await o.cellar()).wines[2];assert.deepEqual([w.name,w.winery,w.type,w.vintage,w.format,w.gtin,w.bottle],['Viña Clara Crianza','Bodegas Ficticias','tinto','2021',75,A,'24 €']);await page.getByRole('button',{name:'Escanear otra botella'}).waitFor();await o.shot('04-guardada')});
    await ok('cámara · la segunda vez se abre la suya; otra añada es otra ficha y no pisa la primera',async()=>{await page.getByRole('button',{name:'Escanear otra botella'}).click();await say(page,/Ya está en tu bodega/);assert.equal(o.net.asked.length,1);await o.shot('05-ya-esta');await page.getByRole('button',{name:'Es otra añada u otro formato'}).click();
      await page.locator('[name=vintage]').fill('2021');await page.getByRole('button',{name:'Guardar en mi bodega'}).click();await page.getByText('Esa botella ya está en tu bodega.').waitFor();await page.locator('[name=vintage]').fill('2022');await page.getByRole('button',{name:'Guardar en mi bodega'}).click();await page.getByText('Guardada en tu bodega.').waitFor();await page.waitForTimeout(800);await o.saved();
      assert.deepEqual((await o.cellar()).wines.filter(w=>w.gtin===A).map(w=>w.vintage),['2021','2022'])});
    await ok('cámara · solo viaja el número; ninguna imagen sale del móvil',async()=>{assert.deepEqual(o.net.asked,['action,code,restaurantId:'+A]);assert.deepEqual([...o.net.hosts].filter(h=>h&&![new URL(BASE).host,'ficticio.supabase.co','fonts.googleapis.com','fonts.gstatic.com'].includes(h)),[])});await o.end();
  },
  async conocida(){
    const o=await open({code:C}),{page}=o;await ok('conocida · una botella de la casa se abre sin preguntar a nadie',async()=>{await o.go('escanear');await say(page,/Ya está en tu bodega/);assert.equal(o.net.asked.length,0);await page.getByRole('button',{name:/Verdejo de Prueba/}).click();await page.getByRole('heading',{name:'Verdejo de Prueba'}).waitFor()});
    if(FOTOS){const z=await open({cam:'vacia'});await z.go('escanear');await z.page.waitForSelector('.sm-cam[data-s=viva]');await z.page.waitForTimeout(500);await z.shot('02-camara',false);await z.end()}
    await ok('conocida · al salir de la pantalla la cámara se apaga',async()=>{await page.evaluate(()=>{__cam.live=0});await o.go('escanear');await page.waitForFunction(()=>__cam.starts>1);await o.go('carta');await page.waitForFunction(()=>__cam.live===0)});await o.end();
  },
  async etiqueta(){
    const o=await open({cam:'permiso'}),{page}=o;await page.route(/tesseract/,r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:TESS([['BODEGAS FICTICIAS',22],['MONTE ALEGRE',70],['Ribera del Duero',24],['Denominación de Origen',12],['Crianza 2019',26],['75 cl  14% vol',10]])}));
    await ok('etiqueta · sin permiso de cámara lo explica y ofrece otra salida',async()=>{await o.go('escanear');await say(page,/La cámara está bloqueada/);await o.shot('06-sin-permiso')});
    await ok('etiqueta · una foto del código también vale; si nadie lo conoce, pide la etiqueta y no pierde el código',async()=>{await page.getByText('La cámara no lo lee').click();const png=await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=1400;c.height=1000;const g=c.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,1400,1000);g.drawImage(i,340,300);return c.toDataURL('image/png').split(',')[1]},svg(check('841999900003')));
      await page.getByLabel('Foto del código').setInputFiles({name:'c.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await say(page,/El catálogo no conoce esta botella/);await page.getByLabel('Hacer una foto de la etiqueta').setInputFiles({name:'e.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.waitForSelector('#ficha-botella');
      const v=n=>page.locator(`[name=${n}]`).inputValue();assert.deepEqual([await v('name'),await v('winery'),await v('do'),await v('vintage'),await v('type')],['MONTE ALEGRE','BODEGAS FICTICIAS','Ribera del Duero','2019','tinto']);await page.getByText('Código de barras: '+check('841999900003')).waitFor()});await o.end();
  },
  async mano(){
    const o=await open({cam:'permiso',wines:[]}),{page}=o;await ok('mano · código mal escrito: lo dice; bien escrito, busca',async()=>{await o.go('escanear');await page.getByText('La cámara no lo lee').click();const i=page.getByLabel('Escribe los números del código');await i.fill('8419999000011');if(await page.evaluate(x=>MovilDatos.gtin(x),'8419999000011'))await i.fill('8419999000012');await page.getByRole('button',{name:'Buscar este código'}).click();await page.getByText('ese código no es correcto').waitFor();await i.fill(A);await page.getByRole('button',{name:'Buscar este código'}).click();await page.waitForSelector('#ficha-botella')});
    await ok('mano · sin nombre no guarda; con lo justo, sí',async()=>{await o.go('bodega');await page.getByRole('button',{name:'Escribir una a mano'}).click();await page.getByRole('button',{name:'Guardar en mi bodega'}).click();assert.equal(await page.locator('#ficha-botella').count(),1);await page.locator('[name=name]').fill('Vino de la casa');await page.getByRole('button',{name:'Guardar en mi bodega'}).click();await page.getByText('Guardada en tu bodega.').waitFor()});
    await ok('mano · con una sola botella la web no puede enseñarla, y se dice',async()=>{await o.go('bodega');await page.getByText('Hacen falta al menos 2 botellas').waitFor();assert.equal(await page.getByRole('switch').isDisabled(),true)});await o.end();
  },
  async ficha(){
    const o=await open(),{page}=o;await o.go('vino/vino-1');
    await ok('ficha · precio, copa agotada en la lista única del Pedido y bodega visible',async()=>{await page.getByLabel('Precio por botella').fill('19 €');await page.locator('[data-off=copa]').tap();await o.go('bodega');await page.getByRole('switch').tap();await page.waitForTimeout(900);await o.saved();const s=(await o.B.row()).snapshot;assert.equal(s.modules.cellar.wines[0].bottle,'19 €');assert.equal(s.modules.cellar.enabled,true);assert.deepEqual(s.modules.order.unavailable,['bodega:vino-1:copa'])});
    await ok('ficha · quitar una botella y recuperarla en Cambios, igual que estaba',async()=>{const antes=(await o.cellar()).wines[0];await o.go('vino/vino-1');await o.shot('07-vino');await page.getByRole('button',{name:'Quitar de la bodega'}).click();await page.waitForTimeout(900);await o.saved();assert.equal((await o.cellar()).wines.length,1);assert.equal((await o.cellar()).enabled,false);
      const log=await o.B.logs(),r=await o.B.service(R1,{cellar:true}).handle({id:WHO.owner},bearer('owner',0),{action:'movil-deshacer',op:crypto.randomUUID(),target:log.at(-1).op});assert.equal(r.status,200,r.reason);assert.deepEqual((await o.cellar()).wines[0],antes);assert.equal((await o.cellar()).enabled,true)});
    await ok('ficha · el editor no puede quitar, y el servidor tampoco le deja',async()=>{const r=await o.B.service(R1,{cellar:true}).handle({id:WHO.editor},bearer('editor',0),{action:'movil-guardar',op:crypto.randomUUID(),changes:[{k:'vino',id:'vino-2',v:null,was:{wine:W2}}]});assert.equal(r.status,403)});await o.end();
  },
  async sinred(){
    const o=await open(),{page,net}=o;await ok('sin red · escanear, escribir la ficha y guardarla en el móvil; entra al volver la conexión',async()=>{await o.go('bodega');net.down=true;await o.go('escanear');await say(page,/El catálogo no contesta/);await page.getByRole('button',{name:'Escribir la ficha'}).click();await page.locator('[name=name]').fill('Vino sin red');await page.getByRole('button',{name:'Guardar en mi bodega'}).click();await page.getByText('Guardada en tu bodega.').waitFor();await page.waitForFunction(()=>document.documentElement.dataset.guardado==='sin-conexion');
      net.down=false;await page.evaluate(()=>dispatchEvent(new Event('online')));await o.saved();const w=(await o.cellar()).wines.at(-1);assert.deepEqual([w.name,w.gtin],['Vino sin red',A])});await o.end();
  },
  async medidas(){
    for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])await ok(`medidas · ${w}×${h}: nada se sale y los botones llegan al dedo`,async()=>{const o=await open({w,h,cam:'permiso'}),{page}=o;for(const r of ['bodega','escanear','botella','vino/vino-1']){await o.go(r);await page.waitForTimeout(60);
      const m=await page.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,s:[...document.querySelectorAll('main button,main select,main summary,main input:not([type=file]):not([type=checkbox])')].filter(n=>n.offsetParent&&n.getBoundingClientRect().height<44).map(n=>n.textContent||n.name)}));assert.ok(m.x<=0,r+' se sale '+m.x);assert.deepEqual(m.s,[],r)}await o.end()});
  }
};
for(const n of only.length?only:Object.keys(PARTS)){assert.ok(PARTS[n],'no existe la parte '+n);await PARTS[n]()}
console.log(pass+' PASS · '+ENGINE);await browser.close();server.close();process.exit(0);
