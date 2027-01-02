/* C39 · la barra y la cocina, cada una con su parte (docs/BARRA-Y-COCINA.md). Base real en memoria, rutas reales, datos inventados y un banco de mentira. Sin red.
   node --import ./tests/support/local-resources.mjs tests/barra-cocina-e2e.mjs [servidor] [studio] [cliente]   (MOTOR=webkit para el de Safari · FOTOS=<carpeta>) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {textos} from './support/textos.mjs';
import {abreBase,R} from './support/mesa-base.mjs';
import {reparto,partes,conPuesto} from '../commerce/puestos.mjs';
const want=process.argv.slice(2),part=k=>!want.length||want.includes(k),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const SQL=await readFile(new URL('../supabase/candidates/kitchen_parts.sql',import.meta.url),'utf8');
const B=await abreBase();process.env.BARRA_COCINA_TEST='1';let clave=0;
/* un pedido de verdad: presupuesto → pedido → aviso firmado del banco → bandeja */
async function pide(lines=[{kind:'item',id:'arroz',qty:2},{kind:'item',id:'vino',qty:3}],mesa){
  const c=await B.q('create',{mesa:mesa||'a000000000000004',lines,contact:{name:'Eva'}});assert.ok(c.quote,JSON.stringify(c));await B.q('confirm',{quoteId:c.quote.id,accept:c.quote.digest});
  const o=await B.llama('orders',{restaurantId:R,quoteId:c.quote.id,lines:[],contact:{name:'Eva'}},{headers:{'idempotency-key':'bc-'+(++clave)}});await B.cobra();return {ref:o.order.ref,token:o.trackingToken,url:B.sesiones.at(-1).p.success_url+'#t='+o.trackingToken};
}
const lista=async(q='cocina')=>(await B.cocina({action:'list',locationId:'centro'},q)).rows,uno=async(ref,q)=>(await lista(q)).find(o=>o.ref===ref);
const mueve=async(ref,to)=>{const o=await uno(ref,'dueno');return B.cocina({action:'transition',orderId:o.id,expectedVersion:o.version,to},'dueno')};
const pon=async(ref,station,from,to,q)=>B.cocina({action:'part',orderId:(await uno(ref)).id,station,from,to},q);
const sigue=o=>B.llama('orders',{restaurantId:R,action:'track',ref:o.ref,token:o.token});

/* antes de la tabla: encendido sin ella, todo sigue como siempre */
await B.publica({barra:['beber']});
if(part('servidor')){
  await ok('servidor · encendido pero sin su tabla: el pedido entra, se mueve y el cliente lo sigue',async()=>{const o=await pide();assert.ok(o.token);await mueve(o.ref,'accepted');assert.equal((await sigue(o)).order.status,'accepted');assert.equal((await sigue(o)).order.parts,undefined);const x=await pon(o.ref,'bar','pending','ready');assert.equal(x.ok,false);assert.equal((await mueve(o.ref,'preparing')).ok,true)});
}
await B.db.exec(SQL);await B.db.exec(SQL);
if(part('servidor')){
  await ok('reparto · las bebidas de la bodega van solas; el dueño añade categorías; un menú se reparte por dentro',()=>{
    const r=reparto({menu:{dishes:[{id:'a',name:'Arroz',price:'18 €',category:'Arroces'},{id:'c',name:'Café',price:'2 €',category:'Cafés'}]},modules:{barra:{categories:['cafes']}}});assert.deepEqual([...r.bar],['c']);assert.deepEqual(r.categories.map(c=>[c.id,c.bar,c.fixed]),[['arroces',false,false],['cafes',true,false]]);
    const l=conPuesto([{kind:'combo',id:'m',name:'Menú',qty:2,choices:[{itemId:'a',name:'Arroz',qty:1},{itemId:'c',name:'Café',qty:1}]}],r.bar),p=partes({lines:l,parts:{bar:'ready'},status:'preparing'});
    assert.deepEqual(p.map(x=>[x.id,x.status,x.lines[0].name,x.lines[0].qty]),[['bar','ready','Café',2],['kitchen','pending','Arroz',2]]);
    assert.deepEqual(partes({lines:[{id:'a',name:'Arroz',qty:1}],parts:{},status:'accepted'}),[])});
  await ok('servidor · cada puesto marca lo suyo; el pedido está listo cuando lo están los dos, y solo entonces avisa al cliente',async()=>{
    const o=await pide();let x=await uno(o.ref);assert.deepEqual(x.puestos.map(p=>[p.id,p.status]),[['bar','pending'],['kitchen','pending']]);
    assert.equal((await pon(o.ref,'bar','pending','ready')).reason,'order');await mueve(o.ref,'accepted');
    await B.rpc('push_subscribe',{p_ref:o.ref,p_sub:{endpoint:'https://push.example/x',keys:{p256dh:'a',auth:'b'}}}).catch(()=>null);const antes=B.avisos.length;
    x=await pon(o.ref,'bar','pending','ready');assert.equal(x.order.status,'preparing');assert.equal(B.avisos.length,antes);
    assert.deepEqual((await sigue(o)).order.parts.map(p=>[p.id,p.status,p.lines[0]]),[['bar','ready',{name:'Copa de la casa',qty:3}],['kitchen','pending',{name:'Arroz del señoret',qty:2}]]);
    await pon(o.ref,'kitchen','pending','preparing');x=await pon(o.ref,'kitchen','preparing','ready');assert.equal(x.order.status,'ready');assert.ok(B.avisos.length>=antes);assert.equal((await sigue(o)).order.parts,undefined);assert.equal((await mueve(o.ref,'picked_up')).ok,true)});
  await ok('servidor · los dos a la vez no se pisan; el mismo botón dos veces, sí se avisa',async()=>{const o=await pide();await mueve(o.ref,'accepted');const id=(await uno(o.ref)).id,p=(s)=>B.cocina({action:'part',orderId:id,station:s,from:'pending',to:'ready'});
    const [a,b]=await Promise.all([p('bar'),p('kitchen')]);assert.deepEqual([a.ok,b.ok],[true,true]);assert.equal((await uno(o.ref)).status,'ready');
    const q=await pide();await mueve(q.ref,'accepted');await pon(q.ref,'bar','pending','preparing');assert.equal((await pon(q.ref,'bar','pending','preparing')).reason,'part')});
  await ok('servidor · nadie de fuera marca una parte; un pedido de un solo puesto no tiene partes; un salto raro no pasa',async()=>{const o=await pide();await mueve(o.ref,'accepted');assert.equal((await pon(o.ref,'bar','pending','ready','nadie')).status,401);assert.equal((await pon(o.ref,'bar','ready','preparing')).status,422);assert.equal((await pon(o.ref,'terraza','pending','ready')).status,422);
    const s=await pide([{kind:'item',id:'vino',qty:1}]);assert.equal((await uno(s.ref)).puestos,undefined);assert.equal((await uno(s.ref)).prep[0].st,'bar')});
  await ok('servidor · la base no deja tocar las partes desde fuera',async()=>{const r=(await B.db.query(`select has_function_privilege('authenticated','public.kitchen_part(uuid,uuid,text,text,text,jsonb,uuid)','execute') a, has_function_privilege('anon','public.tracking_parts(text)','execute') b`)).rows[0];assert.deepEqual([r.a,r.b],[false,false])});
  await ok('apagada · ni partes en la bandeja, ni en el seguimiento, ni acción',async()=>{const o=await pide();await mueve(o.ref,'accepted');delete process.env.BARRA_COCINA_TEST;assert.equal((await uno(o.ref)).puestos,undefined);assert.equal((await sigue(o)).order.parts,undefined);assert.equal((await pon(o.ref,'bar','pending','ready')).status,404);assert.equal((await B.cocina({action:'locations'})).puestos,undefined);process.env.BARRA_COCINA_TEST='1'});
}

if(part('studio')||part('cliente')){
  const {server,url}=await startServer(0),HOST=new URL(url).origin.replace('127.0.0.1','localhost'),br=await pw[MOTOR].launch();
  const abre=async(w=390,h=844,quien='dueno')=>{const x=await br.newContext({viewport:{width:w,height:h},locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'}),p=await x.newPage();p.fallos=[];p.on('pageerror',e=>p.fallos.push(e.message));
    await p.route('**/api/**',async r=>{const k=new URL(r.request().url()).pathname.split('/').pop(),b=r.request().postDataJSON()||{};if(!['kitchen','orders','quotes'].includes(k))return r.fulfill({json:{ok:false}});const a=await B.llama(k,b,{headers:k==='kitchen'?{authorization:'Bearer '+quien}:{}});return r.fulfill({status:a.status||200,json:a})});return p};
  const fin=async p=>{assert.deepEqual(p.fallos,[]);await p.context().close()},foto=async(p,k,sel)=>{if(FOTOS)await (sel?p.locator(sel):p).screenshot({path:`${FOTOS}/${MOTOR}-${k}.png`})};
  const mide=(p,sel)=>p.evaluate(sel=>({fuera:document.documentElement.scrollWidth-innerWidth,chicos:[...document.querySelectorAll(sel+' :is(button,summary,label)')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height<44).map(b=>b.textContent),letra:[...document.querySelectorAll(sel+' *')].filter(e=>e.getClientRects().length&&[...e.childNodes].some(t=>t.nodeType===3&&t.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).map(e=>e.className+':'+e.textContent.slice(0,30))}),sel);
  if(part('studio')){
    await B.db.exec('delete from public.kitchen_orders');
    const o=await pide(),solo=await pide([{kind:'item',id:'vino',qty:1}]),plato=await pide([{kind:'item',id:'croquetas',qty:2}]);for(const x of [o,solo,plato])await mueve(x.ref,'accepted');
    const monta=async(w,h,quien)=>{const p=await abre(w,h,quien);await p.goto(HOST+'/');await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});await p.evaluate(()=>document.querySelector('.studio-open').click());
      await p.evaluate(async r=>{if(![...document.styleSheets].some(s=>/restaurant-cloud-preview/.test(s.href||'')))await new Promise(ok=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'/styles-restaurant-cloud-preview.css',onload:ok})));
        const a=document.querySelector('#studio .studio-panel.active')||document.querySelector('#studio .studio-panel'),d=document.createElement('div');d.id='prueba';a.replaceChildren(d);await (await import('/studio-kitchen.mjs')).mount(d,{token:async()=>'x',projectId:r,every:0})},R);await p.locator('.rs-kitchen__card').first().waitFor();return p};
    const p=await monta(1360,1000),t=p.locator('.rs-kitchen__card',{hasText:o.ref});
    await ok('studio · un pedido con las dos cosas enseña dos partes; los de un solo puesto, como siempre',async()=>{assert.equal(await t.locator('.rs-puesto').count(),2);assert.equal(await p.locator('.rs-kitchen__card',{hasText:solo.ref}).locator('.rs-puesto').count(),0);assert.equal(await t.getByRole('button',{name:'Marcar listo'}).count(),0);assert.match(await p.locator('[data-ver=bar]').innerText(),/2/);await foto(p,'1-todo','#studio')});
    await ok('studio · la tableta de la barra solo ve lo suyo y lo recuerda',async()=>{await p.locator('[data-ver=bar]').click();assert.equal(await p.locator('.rs-kitchen__card').count(),2);assert.equal(await p.evaluate(()=>document.activeElement.dataset.ver),'bar');assert.equal(await t.locator('[data-puesto=kitchen] button').count(),0);assert.match(await t.locator('[data-puesto=kitchen]').innerText(),/En cola/);assert.equal(await p.evaluate(r=>localStorage.getItem('fs-puesto:'+r),R),'bar');await foto(p,'2-barra','#studio')});
    await ok('studio · «Listo» en la barra no cierra el pedido; en la cocina, sí',async()=>{await t.locator('[data-puesto=bar]').getByRole('button',{name:/^Listo/}).click();await p.getByText(`${o.ref}, barra: listo.`).waitFor();assert.equal((await uno(o.ref)).status,'preparing');await p.locator('[data-ver=kitchen]').click();await t.locator('[data-puesto=kitchen]').getByRole('button',{name:/^Empezar/}).click();await p.getByText(`${o.ref}, cocina: en preparación.`).waitFor();/* el aviso sale antes de repintar la bandeja: se espera al foco */await p.waitForFunction(()=>document.activeElement.closest('[data-puesto]')?.dataset.puesto==='kitchen');await foto(p,'3-cocina','#studio');await t.locator('[data-puesto=kitchen]').getByRole('button',{name:/^Listo/}).click();await p.getByText(`${o.ref}, cocina: listo.`).waitFor();assert.equal((await uno(o.ref)).status,'ready');await t.getByRole('button',{name:'Servido en la mesa'}).waitFor()});
    await ok('studio · el dueño elige qué hace la barra y se guarda en su web, con «deshacer» de siempre',async()=>{await p.locator('.rs-puestos__reparto summary').click();const c=p.locator('.rs-puestos__cats label',{hasText:'Postres'});await c.locator('input').check();assert.deepEqual(await p.evaluate(()=>RestaurantStudioConfig.get('modules.barra.categories')),['postres']);await p.getByText('Postres: la prepara la barra').waitFor();await foto(p,'4-reparto','#studio')});
    await ok('studio · letra, dedos y nada fuera, en ordenador',async()=>{const m=await mide(p,'.rs-puestos,.rs-puestos__tabs,.rs-puestos__reparto'.split(',')[0]);assert.deepEqual(m.chicos,[]);assert.deepEqual(m.letra,[])});await fin(p);
    await ok('studio · apagada, la bandeja es la de siempre: ni partes, ni reparto, ni una palabra suelta',async()=>{delete process.env.BARRA_COCINA_TEST;try{const m=await monta(1360,900);assert.equal(await m.locator('.rs-puesto,.rs-puestos__tabs,.rs-puestos__reparto').count(),0);assert.doesNotMatch(await m.locator('#prueba').innerText(),/\b(null|undefined|false)\b/);await fin(m)}finally{process.env.BARRA_COCINA_TEST='1'}});
    const q2=await pide();await mueve(q2.ref,'accepted');
    for(const w of [390,320])await ok(`studio · ${w} px: nada se sale, botones de 44 y letra de 14`,async()=>{const m=await monta(w,740);await m.locator('.rs-puestos__reparto summary').click();for(const s of ['.rs-puestos','.rs-puestos__tabs','.rs-puestos__reparto']){const x=await mide(m,s);assert.deepEqual([s,x.fuera<=0,x.chicos,x.letra],[s,true,[],[]])}const f=(await textos(m)).filter(x=>/rs-(puesto|kitchen)/.test(JSON.stringify(x)));assert.deepEqual(f,[]);await foto(m,`5-movil-${w}`,'#prueba');await fin(m)});
  }
  if(part('cliente')){
    await B.db.exec('delete from public.kitchen_orders');const o=await pide();await mueve(o.ref,'accepted');await pon(o.ref,'bar','pending','ready');await pon(o.ref,'kitchen','pending','preparing');
    const dir=u=>HOST+new URL(u).pathname+new URL(u).search+new URL(u).hash;
    for(const w of [390,320])await ok(`cliente · ${w} px: ve la barra lista y la cocina preparando, cada una con lo suyo`,async()=>{const p=await abre(w,844);await p.goto(dir(o.url));await p.locator('.parte').first().waitFor();const t=await p.locator('.partes').innerText();assert.match(t,/De la barra\s*Listo\s*3 × Copa de la casa[\s\S]*De la cocina\s*Preparando\s*2 × Arroz/);assert.equal((await mide(p,'.partes')).fuera<=0,true);assert.deepEqual((await mide(p,'.partes')).letra,[]);/* el número es al azar: según la letra del equipo, a 320 px se salía. Las W valen por la letra más ancha */await p.evaluate(()=>{const e=document.querySelector('.ref');e.dataset.era=e.textContent;e.textContent='WWWWWWWWWWW'});assert.equal((await mide(p,'.partes')).fuera<=0,true);await p.evaluate(()=>{const e=document.querySelector('.ref');e.textContent=e.dataset.era});assert.deepEqual(await textos(p),[]);await foto(p,`6-cliente-${w}`);await fin(p)});
    await ok('cliente · en inglés, si pidió en inglés',async()=>{const p=await abre();await p.addInitScript(([r,ref])=>localStorage.setItem('fs-mesa-pedidos:'+r,JSON.stringify([{ref,label:'Mesa 4',l:'en'}])),[R,o.ref]);await p.goto(dir(o.url));await p.getByText('From the bar').waitFor();assert.match(await p.locator('.partes').innerText(),/From the kitchen\s*Preparing/);await fin(p)});
    await ok('cliente · cuando todo está listo, las partes se van y queda el estado de siempre',async()=>{await pon(o.ref,'kitchen','preparing','ready');const p=await abre();await p.goto(dir(o.url));await p.locator('.state[data-s=ready]').waitFor();assert.equal(await p.locator('.parte').count(),0);await fin(p)});
  }
  await br.close();server.close();
}
console.log(`PASS barra y cocina (${MOTOR}) · ${n}/${n}`);process.exit(0);
