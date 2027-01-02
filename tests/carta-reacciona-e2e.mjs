/* C31 · la carta que reacciona (docs/CARTA-QUE-REACCIONA.md): reglas, servidor, web abierta, Studio y apagada. Datos inventados, sin red.
   node --import ./tests/support/local-resources.mjs tests/carta-reacciona-e2e.mjs [reglas] [web] [studio] [dormida]   (MOTOR=webkit · FOTOS=<carpeta>) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {moduleOn} from '../server/encendido.mjs';
import {siteService} from '../server/site.mjs';
import {sustituto,conSustituto,limpia} from '../carta-reacciona.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
const {server,url}=await startServer(0),port=new URL(url).port,MOTOR=process.env.MOTOR||'chromium',WK=MOTOR==='webkit',HOST=WK?`http://localhost:${port}`:`http://re.test:${port}`;
const br=await pw[MOTOR].launch(WK?{}:{args:['--no-sandbox','--host-resolver-rules=MAP re.test 127.0.0.1']});
const want=process.argv.slice(2),part=k=>!want.length||want.includes(k),FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0,mal=0;const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'\n',e.stack)}};
const R='11111111-1111-4111-8111-111111111111',F='CARTA_REACCIONA_TEST';

async function boot({on=true,web=true,ancho=390,alto=844,en=false}={}){
  const x=await br.newContext({viewport:{width:ancho,height:alto},locale:'es-ES'}),p=await x.newPage();p.fallos=[];p.pedidas=[];p.preguntas=0;p.agotados=[];p.falla=0;
  p.on('pageerror',e=>p.fallos.push(e.message));p.on('request',r=>{if(/carta-reacciona/.test(r.url()))p.pedidas.push(r.url())});
  await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';
    if(a==='agotados'){p.preguntas++;return p.falla?r.fulfill({status:p.falla,json:{ok:false}}):r.fulfill({json:{ok:true,version:2,agotados:p.agotados}})}
    return r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:true,menu:'zonas'}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:a==='reacciona-status'&&on}})});
  await p.goto(HOST+'/');await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail&&document.documentElement.dataset.class6Open==='ready'&&document.querySelectorAll('#orbit-stage .orbit-dish').length>2,null,{timeout:45000});
  if(on&&web)await p.evaluate(R=>Object.assign(document.documentElement.dataset,{reacciona:'on',restaurantId:R}),R);
  await p.evaluate(()=>{const C=RestaurantStudioConfig,cat=['Mar','Mar','Huerta','Mar','Carne','Postre'];C.patch({'modules.order.enabled':true,dishes:C.get('dishes').map((d,i)=>({...d,category:cat[i],price:['28 €','24 €','18 €','27 €','30 €','9 €'][i],...(i===1?{allergens:''}:{})}))},{immediate:true})});
  await p.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:20000});
  if(en){await p.evaluate(()=>dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));await p.waitForFunction(()=>document.documentElement.dataset.locale==='en')}
  if(on&&web)await p.waitForFunction(()=>document.documentElement.dataset.cartaReacciona==='lista',null,{timeout:20000});return p;
}
const ids=p=>p.evaluate(()=>RestaurantStudioConfig.get('dishes').map(d=>d.id)),llega=async(p,l)=>{p.agotados=l;await p.evaluate(()=>RestaurantReacciona.pregunta())},ficha=async(p,id)=>{await p.evaluate(id=>RestaurantProductDetail.open(id),id);await p.waitForFunction(id=>document.querySelector('[data-order-block]')?.dataset.dish===id,id,{timeout:20000})},foto=(p,k)=>FOTOS?p.screenshot({path:`${FOTOS}/${MOTOR}-${k}.png`}):null;

if(part('reglas')){
  const L=[{id:'a',category:'Pescados',p:20},{id:'b',category:'pescados ',p:30},{id:'c',category:'Pescádos',p:19},{id:'d',category:'Postres',p:20},{id:'e',p:20}],o=(x={})=>({platos:L,precio:id=>L.find(d=>d.id===id)?.p??null,...x});
  await ok('reglas · de la misma categoría, el de precio más cercano',()=>assert.equal(sustituto('a',o()).id,'c'));
  await ok('reglas · si ese también se ha acabado o está oculto, el siguiente; y si no queda ninguno, nada',()=>{assert.equal(sustituto('a',o({sePide:x=>x!=='c'})).id,'b');assert.equal(sustituto('a',o({platos:L.map(d=>d.id==='c'?{...d,enabled:false}:d)})).id,'b');assert.equal(sustituto('d',o()),null)});
  await ok('reglas · sin categoría escrita no se adivina',()=>assert.equal(sustituto('e',o()),null));
  await ok('reglas · manda lo que elige el local, también «ninguno»; si lo elegido se acaba, vuelve lo parecido',()=>{const e=[{dishId:'a',por:'d'}];assert.equal(sustituto('a',o({elegidos:e})).id,'d');assert.equal(sustituto('a',o({elegidos:[{dishId:'a',por:''}]})),null);assert.equal(sustituto('a',o({elegidos:e,sePide:x=>x!=='d'})).id,'c')});
  await ok('reglas · guardar la elección no toca las demás ni repite',()=>{const l=[{dishId:'a',por:'b'},{dishId:'d',por:''}];assert.deepEqual(conSustituto(l,'a','c'),[{dishId:'d',por:''},{dishId:'a',por:'c'}]);assert.deepEqual(conSustituto(l,'a',null),[{dishId:'d',por:''}]);assert.deepEqual(limpia(['a','a',3,null,'']),['a'])});
  await ok('servidor · solo la lista de la última publicación; sin publicar o con un local mal escrito, nada',async()=>{const snapshot=projectModel.normalize({config:{dishes:[{id:'a',name:'X',price:'5 €'}],modules:{order:{enabled:true,unavailable:['a',7],sustitutos:[{dishId:'a',por:''}]}}}});
    const s=v=>siteService({reviews:false,rpc:async()=>v});assert.deepEqual(await s({snapshot,version:4,projectId:R}).agotados(R),{status:200,ok:true,version:4,agotados:['a']});assert.equal((await s(null).agotados(R)).status,404);assert.equal((await s({snapshot}).agotados('x')).status,422);assert.deepEqual(projectModel.toRuntime(snapshot).config.modules.order.sustitutos,[{dishId:'a',por:''}])});
  await ok('interruptor · apagado sin variable; en Producción, solo por la lista; y la publicación lo dice solo encendido',async()=>{assert.equal(moduleOn(F,R,{}),false);assert.equal(moduleOn(F,R,{[F]:'1',VERCEL_ENV:'production'}),false);assert.equal(moduleOn(F,R,{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R+':carta-reacciona'}),true);
    const s=siteService({reviews:false,rpc:async()=>({snapshot:{config:{}},projectId:R,version:1})}),antes=process.env[F];delete process.env[F];assert.equal('reacciona' in await s.site(R),false);process.env[F]='1';assert.equal((await s.site(R)).reacciona,true);if(antes===undefined)delete process.env[F];else process.env[F]=antes});
}

if(part('web')){
  const p=await boot(),[a,b,c,d]=await ids(p);
  await ok('web · se acaba un plato y la ficha abierta lo dice sin recargar, con otro de su familia, su precio y sus alérgenos',async()=>{
    await ficha(p,a);assert.equal(await p.locator('.rea').count(),0);await p.evaluate(()=>{window.__orbita=document.querySelector('#orbit-stage .orbit-dish')});await llega(p,[a]);
    const r=p.locator('[data-order-block] .rea');await r.waitFor();assert.equal(await r.getAttribute('data-por'),d);const x=await r.innerText();assert.match(x,/Se ha acabado por hoy/);assert.match(x,/27,00\s€/);assert.equal(await p.locator('[data-order-block] .ord-reason').isVisible(),false,'no se dice dos veces');const al=await p.evaluate(d=>{const x=RestaurantStudioConfig.get('dishes').find(q=>q.id===d);return RestaurantStudioConfig.get('i18n')?.es?.dishes?.[d]?.allergens||x.allergens},d);assert.ok(al&&x.includes('Alérgenos: '+al),x);
    assert.equal(await p.locator('[data-order-block] [data-order-add]').count(),0);assert.equal(await p.evaluate(()=>window.__orbita.isConnected),true,'la portada no se vuelve a pintar');await p.locator('.rea').scrollIntoViewIfNeeded();await foto(p,'ficha')});
  await ok('web · «Añadir» mete el de recambio en el pedido, y nada más',async()=>{
    /* la foto del plato vuela 0,8 s al abrir la ficha y al aterrizar empuja el texto (fallo aparte, apuntado en el documento único): aquí se mide el repintado, con la foto ya quieta */
    await p.waitForFunction(()=>{const f=document.querySelector('#detail-visual .orbit-dish');return f&&getComputedStyle(f).position!=='absolute'&&!window.gsap?.isTweening(f)},null,{timeout:15000});
    await p.locator('.rea [data-rea=anadir]').click();await p.locator('.rea-di',{hasText:'Añadido a tu pedido.'}).waitFor();assert.deepEqual(await p.evaluate(()=>RestaurantOrder.state().lines.map(l=>[l.dishId,l.qty])),[[d,1]])});
  await ok('web · si el pedido se repinta mientras se pulsa «Añadir», el toque no se pierde ni se borra el aviso',async()=>{
    await p.evaluate(()=>RestaurantOrder.clear());const b=p.locator('.rea [data-rea=anadir]');
    await b.hover();await p.mouse.down();
    await p.evaluate(()=>{RestaurantOrder.refresh();return new Promise(r=>setTimeout(r,120))});await p.mouse.up();
    await p.waitForFunction(()=>RestaurantOrder.state().lines.length===1,null,{timeout:5000});await p.evaluate(()=>{RestaurantOrder.refresh();return new Promise(r=>setTimeout(r,120))});assert.equal(await p.locator('.rea-di').innerText(),'Añadido a tu pedido.');
    assert.equal(await p.evaluate(()=>{RestaurantOrder.refresh();return Promise.resolve().then(()=>!!document.querySelector('.rea'))}),true,'vuelve antes de pintar')});
  await ok('web · si se acaba algo que ya estaba en el pedido, sale y se avisa por su nombre',async()=>{await llega(p,[a,d]);const v=p.locator('.rea-av');await v.locator('p',{hasText:'se acaba de agotar. Ya no está en tu pedido.'}).waitFor();const nom=await p.evaluate(d=>RestaurantOrder.dishes().find(x=>x.id===d).name,d);assert.ok((await v.innerText()).includes(nom));assert.equal(await p.evaluate(()=>RestaurantOrder.state().lines.length),0);await foto(p,'aviso');
    const r=p.locator('.rea');assert.equal(await r.getAttribute('data-por'),b);assert.match(await r.innerText(),/Alérgenos: pregúntanos/);const caja=await v.boundingBox();assert.ok(caja.x>=0&&caja.x+caja.width<=390);await v.locator('button').click();assert.equal(await v.isVisible(),false)});
  await ok('web · «Ver el plato» lleva a su ficha, y se puede pedir',async()=>{await p.locator('.rea [data-rea=ver]').click();await p.waitForFunction(b=>document.querySelector('[data-order-block]')?.dataset.dish===b&&!!document.querySelector('[data-order-add]'),b,{timeout:15000});assert.equal(await p.locator('.rea').count(),0)});
  await ok('web · vuelve a haber y la ficha vuelve a su sitio',async()=>{await p.evaluate(()=>RestaurantProductDetail.close());await p.waitForTimeout(500);await ficha(p,a);await p.locator('.rea').waitFor();await llega(p,[]);await p.locator('[data-order-block] [data-order-add]').waitFor();assert.equal(await p.locator('.rea').count(),0)});
  await ok('web · un plato con tamaños no se añade a ciegas: se va a su ficha',async()=>{await p.evaluate(d=>RestaurantStudioConfig.patch({'modules.order.variants':[{dishId:d,options:[{id:'m',label:'Media',price:15},{id:'e',label:'Entera',price:27}]}]},{immediate:true}),d);await llega(p,[a]);const r=p.locator('.rea');await r.waitFor();assert.match(await r.innerText(),/Media 15,00\s€ · Entera 27,00\s€/);assert.equal(await r.locator('[data-rea=anadir]').count(),0)});
  await ok('web · un tropiezo suelto se repite a los 10 s; si sigue fallando, cada vez más despacio',async()=>{
    const esperas=await p.evaluate(async()=>{const de=window.setTimeout,L=[];window.setTimeout=(f,ms,...x)=>{if(ms>=5000){L.push(ms);return 0}return de(f,ms,...x)};window.__vuelve=()=>{window.setTimeout=de};await RestaurantReacciona.pregunta();return L});assert.deepEqual(esperas,[45000]);p.falla=503;
    assert.deepEqual(await p.evaluate(async()=>{const de=window.setTimeout,L=[];window.setTimeout=(f,ms,...x)=>{if(ms>=5000){L.push(ms);return 0}return de(f,ms,...x)};for(let i=0;i<5;i++)await RestaurantReacciona.pregunta();return L}),[10000,90000,180000,360000,360000]);p.falla=0;
    assert.deepEqual(await p.evaluate(async()=>{const de=window.setTimeout,L=[];window.setTimeout=(f,ms,...x)=>{if(ms>=5000){L.push(ms);return 0}return de(f,ms,...x)};await RestaurantReacciona.pregunta();window.__vuelve();return L}),[45000])});
  await ok('web · si el servidor falla no se toca nada; si está apagado, deja de preguntar',async()=>{p.falla=503;await p.evaluate(()=>RestaurantReacciona.pregunta());assert.deepEqual(await p.evaluate(()=>RestaurantStudioConfig.get('modules.order.unavailable')),[a]);p.falla=404;await p.evaluate(()=>RestaurantReacciona.pregunta());const k=p.preguntas;await p.evaluate(()=>RestaurantReacciona.pregunta());assert.equal(p.preguntas,k)});
  await ok('web · no hay errores',()=>assert.deepEqual(p.fallos,[]));await p.context().close();
  const q=await boot({ancho:320,alto:700,en:true});
  await ok('web · en inglés y a 320 px: sin una palabra por traducir, nada se sale y todo se puede tocar',async()=>{const [a]=await ids(q);await ficha(q,a);await llega(q,[a]);const r=q.locator('.rea');await r.waitFor();const x=await r.innerText();assert.match(x,/Sold out for today/);assert.match(x,/Allergens/);assert.doesNotMatch(x,/Añadir|Alérgenos|acabado/);await r.scrollIntoViewIfNeeded();await foto(q,'320-en');
    const m=await r.evaluate(r=>{const b=r.getBoundingClientRect();return {b:[b.left,b.right],alto:[...r.querySelectorAll('button')].map(x=>x.getBoundingClientRect().height),letra:[...r.querySelectorAll('p,button')].map(x=>parseFloat(getComputedStyle(x).fontSize)),fuera:[...r.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>b.right+1).length}});assert.ok(m.b[0]>=0&&m.b[1]<=320,String(m.b));assert.ok(Math.min(...m.alto)>=44&&Math.min(...m.letra)>=16,JSON.stringify(m));assert.equal(m.fuera,0);
    await r.locator('[data-rea=anadir]').focus();await q.keyboard.press('Enter');await q.waitForFunction(()=>RestaurantOrder.state().lines.length===1);assert.deepEqual(q.fallos,[])});
  await q.context().close();
}

if(part('studio')){
  const p=await boot({web:false,ancho:1280,alto:1000});
  await p.evaluate(()=>document.querySelector('.studio-open').click());
  if(WK){for(const f of ['dos-idiomas.js','accesos-datos.js','accesos-studio.js','studio-orden-datos.js','studio-orden.js'])await p.addScriptTag({url:HOST+'/'+f});await p.evaluate(()=>import('/carta-reacciona-studio.mjs'))}
  await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo'&&document.documentElement.dataset.reaccionaStudio==='listo',null,{timeout:40000});await p.evaluate(()=>RestaurantStudioOrden.va('extras'));
  const [a,b,c,d]=await ids(p),Q='#studio .rea-s',eleg=()=>p.evaluate(()=>RestaurantStudioConfig.get('modules.order.sustitutos'));
  await ok('Studio · debajo de los agotados, y sin agotados explica qué hacer',async()=>{await p.locator(Q).waitFor();assert.match(await p.locator(Q).innerText(),/Marca arriba un plato como agotado/);assert.equal(await p.locator(Q+' select').count(),0)});
  await ok('Studio · se marca un agotado y sale quién lo sustituye; elegir otro, ninguno o volver al automático se guarda',async()=>{await p.locator(`#studio [data-ord-availability="${a}"]`).click();const s=p.locator(`${Q} select[data-por="${a}"]`);await s.waitFor();assert.match(await s.locator('option').first().innerText(),/^El más parecido: /);await s.scrollIntoViewIfNeeded();await foto(p,'studio');
    await s.selectOption('p:'+c);await p.locator(Q+' .rea-dice',{hasText:'Guardado. Se ve al publicar tu web.'}).waitFor();assert.deepEqual(await eleg(),[{dishId:a,por:c}]);await p.locator(`${Q} select[data-por="${a}"]`).selectOption('no');assert.deepEqual(await eleg(),[{dishId:a,por:''}]);await p.locator(`${Q} select[data-por="${a}"]`).selectOption('auto');assert.deepEqual(await eleg(),[])});
  await ok('Studio · en inglés',async()=>{await p.evaluate(()=>dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));await p.locator(Q,{hasText:'When a dish runs out, offer another'}).waitFor();assert.doesNotMatch(await p.locator(Q).innerText(),/En lugar|Ninguno|parecido/);assert.deepEqual(p.fallos,[])});
  await p.setViewportSize({width:320,height:700});await ok('Studio · 320 px: nada se sale',async()=>{const m=await p.locator(Q).evaluate(r=>[...r.querySelectorAll('*')].map(e=>e.getBoundingClientRect()).filter(b=>b.width&&(b.right>321||b.left<0)).length);assert.equal(m,0)});
  await p.context().close();
}

if(part('dormida'))await ok('apagada · ni una descarga, ni una pregunta, y el agotado se ve como siempre',async()=>{const p=await boot({on:false}),[a]=await ids(p);await p.evaluate(a=>RestaurantStudioConfig.set('modules.order.unavailable',[a]),a);await ficha(p,a);await p.locator('[data-order-block] [data-order-reason=unavailable]').waitFor();await p.evaluate(()=>document.querySelector('.studio-open').click());await p.waitForTimeout(800);assert.deepEqual(p.pedidas,[]);assert.equal(p.preguntas,0);assert.equal(await p.locator('.rea,.rea-s').count(),0);assert.deepEqual(p.fallos,[]);await p.context().close()});
await br.close();server.close();
console.log(`carta-reacciona (${MOTOR}): ${n} PASS${mal?` · ${mal} FAIL`:''}`);if(mal)process.exit(1);
