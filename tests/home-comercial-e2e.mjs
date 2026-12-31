/* Home comercial dormida (home-comercial.html).
     node tests/home-comercial-e2e.mjs [datos] [dormida] [escritorio] [movil] [ingles]     (sin nombres, todo)
   /api/quotes simulado: la única petición permitida es home-status. Capturas en tests/screenshots/home-comercial/. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {startServer} from './static-server.mjs';
import {homeEnabled} from '../server/commerce-http.mjs';
import {PRICES} from '../private/offer-prices.mjs';
const H=createRequire(import.meta.url)('../home-comercial.js');
const quiero=process.argv.slice(2),toca=n=>!quiero.length||quiero.includes(n);
let pass=0;const ok=async(n,f)=>{await f();pass++;console.log('PASS',n)};
const SHOTS='tests/screenshots/home-comercial';fs.mkdirSync(SHOTS,{recursive:true});
const html=fs.readFileSync('home-comercial.html','utf8'),js=fs.readFileSync('home-comercial.js','utf8'),css=fs.readFileSync('home-comercial.css','utf8');

if(toca('datos')){
  await ok('interruptor · solo con HOME_COMERCIAL_TEST y nunca en Producción',()=>{
    assert.equal(homeEnabled({HOME_COMERCIAL_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(homeEnabled({HOME_COMERCIAL_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(homeEnabled({}),false)});
  await ok('precios · 29, 49 y 79 salen del servidor; ningún archivo público los lleva',()=>{
    assert.deepEqual({...PRICES},{carta:29,pedidos:49,sala:79});for(const t of [html,js,css])assert.doesNotMatch(t,/\b(29|49|79)\s*€/)});
  await ok('verdad · sin porcentajes, testimonios, número de locales y la marca en un solo sitio',()=>{
    const texto=html.replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>/g,' ')+JSON.stringify(H.D);
    for(const x of [/\d\s*%/,/testimonio/i,/\d+\s+restaurantes/i,/garantiza/i,/inteligencia artificial/i])assert.doesNotMatch(texto,x);
    assert.match(html,/noindex,nofollow/);assert.match(html,/<body data-marca="[^"]+">/);assert.doesNotMatch(js,/Food Studio/);assert.match(html,/todavía no se puede contratar/)});
  await ok('servicios · ocho bloques, cada pieza con su estado, y lo que no existe no figura como hecho',()=>{
    assert.equal(H.D.servicios.length,8);const todas=H.D.servicios.flatMap(s=>s[2]);assert.ok(todas.length>=40);
    for(const [n,p,e] of todas){assert.ok(n&&p);assert.ok(H.D.estados[e],n)}assert.equal(new Set(todas.map(t=>t[0])).size,todas.length);
    const est=n=>todas.find(t=>t[0]===n)[2];for(const n of ['Recordatorios','Reservas desde Google o Instagram','Tu propio dominio','Etiqueta NFC en la mesa'])assert.equal(est(n),'desarrollo',n);
    assert.ok(H.D.servicios.at(-1)[0]==='Atención 24/7'&&H.D.servicios.at(-1)[2].every(t=>t[2]==='desarrollo'));
    for(const n of ['Cobro por internet','Señal opcional'])assert.match(todas.find(t=>t[0]===n)[1],/no cobra/)});
  await ok('cuentas · céntimos exactos; vacío o absurdo no da ninguna cuenta',()=>{
    assert.equal(H.comision('300','2,5'),75000);assert.equal(H.comision('1 200','0.35'),42000);assert.equal(H.eur(123456),'1.234,56 €');
    for(const [a,b] of [['',''],['10',''],['0','2'],['1,5','2'],['10','0'],['10','-1'],['abc','2'],['9999999','1'],['10','1e3']])assert.equal(H.comision(a,b),null,`${a}|${b}`)});
  await ok('repaso · como mucho tres mejoras, de más a menos urgente',()=>{
    assert.deepEqual(H.mejoras(Array(6).fill(true)),[]);assert.equal(H.mejoras(Array(6).fill(false)).length,3);assert.equal(H.mejoras([true,false,true,true,true,true])[0],H.D.repaso[1][1])});
  await ok('imágenes · todas existen, están en la biblioteca con procedencia y ninguna pesa de más',()=>{
    const cat=new Set(Object.values(JSON.parse(fs.readFileSync('assets/biblioteca/catalogo.json','utf8')).familias).flat().map(x=>x.file));
    const usa=new Set([...`${html}${css}`.matchAll(/\.\/(assets\/[\w./-]+\.webp)/g)].map(m=>m[1]));
    for(const l of H.D.locales)usa.add(`assets/biblioteca/home-comercial/escena-${l[1]}.webp`);for(const p of Object.values(H.D.platos))usa.add(`assets/biblioteca/${p[4]}`);
    for(const t of ['ancha','alta'])for(const k of ['desayuno','vermut','comida','merienda','cena'])usa.add(`assets/biblioteca/momentos-horas-grupos/horas-${t}-${k}.webp`);
    assert.ok(usa.size>=25);for(const f of usa){assert.ok(cat.has(f),f);assert.ok(fs.statSync(f).size<(/horas-/.test(f)?320:200)*1024,f)}});
}
if(!['dormida','escritorio','movil','ingles'].some(toca)){console.log(`${pass} comprobaciones superadas`);process.exit(0)}

const pw=await import('playwright'),motor=process.env.MOTOR||'chromium';
const {server,url}=await startServer(0),browser=await pw[motor].launch();
async function abre(viewport,{cuerpo={status:200,ok:true,enabled:true,prices:PRICES},estado=200,calma=false,movil=false}={}){
  const ctx=await browser.newContext({viewport,locale:'es-ES',reducedMotion:calma?'reduce':'no-preference',...(movil?{isMobile:true,hasTouch:true}:{})}),page=await ctx.newPage(),errors=[],pide=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load/.test(m.text()+m.location().url))errors.push(m.text())});
  page.on('request',r=>{if(r.method()!=='GET')pide.push(JSON.parse(r.postData()||'{}').action)});
  await page.route('**/api/quotes',r=>r.fulfill({status:estado,contentType:'application/json',body:typeof cuerpo==='string'?cuerpo:JSON.stringify(cuerpo)}));
  await page.goto(`${url}/home-comercial.html`);await page.waitForFunction(()=>document.documentElement.dataset.home);return {ctx,page,errors,pide};
}
const comanda=async(page,i)=>{await page.evaluate(i=>{const r=document.querySelectorAll('.hc-comanda')[i].getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*.45,behavior:'instant'})},i);await page.waitForTimeout(350)};

if(toca('dormida'))await ok('dormida · apagada, con error, respuesta rota o sin precios: no se enseña nada',async()=>{
  for(const o of [{cuerpo:{status:200,ok:true,enabled:false}},{estado:500,cuerpo:'x'},{cuerpo:'no es json'},{cuerpo:{status:200,ok:true,enabled:true}},{cuerpo:{status:200,ok:true,enabled:true,prices:{carta:29,pedidos:0,sala:79}}}]){
    const {ctx,page}=await abre({width:900,height:700},o);assert.equal(await page.evaluate(()=>document.documentElement.dataset.home),'asleep');assert.equal(await page.locator('#home').count(),0);
    assert.match(await page.locator('#gate').textContent(),/no disponible/);await ctx.close()}});

if(toca('escritorio')){
  const {ctx,page,errors,pide}=await abre({width:1440,height:900});
  await ok('primera pantalla · qué es, cuánto cuesta y dos botones, sin desplazarse',async()=>{
    const v=await page.evaluate(()=>['#t-hero','.hc-from','.hc-promise .hc-btn','.hc-promise .hc-btn-o','.hc-promise .hc-honest','#movil'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=60&&r.bottom<=innerHeight&&r.width>0}));
    assert.deepEqual(v,Array(6).fill(true));assert.match(await page.locator('.hc-from').textContent(),/Desde 29 € al mes\. Sin comisiones ni alta/);await page.screenshot({path:`${SHOTS}/h-01-portada.png`})});
  await ok('móvil de la portada · se toca un plato, se ve con precio y alérgenos, y Escape vuelve a la carta con el foco',async()=>{
    await page.locator('[data-plato=gambas]').click();await page.waitForTimeout(900);assert.match(await page.locator('.hc-plato').innerText(),/Gambas al ajillo[\s\S]*crustáceos[\s\S]*13,50 €/);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'plato-volver');await page.screenshot({path:`${SHOTS}/h-02-plato.png`});
    await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.dataset.plato),'gambas');assert.equal(await page.locator('#movil[data-abierto]').count(),0);
    await page.waitForTimeout(2200);assert.equal(await page.locator('#movil[data-abierto]').count(),0,'la demostración no vuelve si ya se ha tocado')});
  await ok('el día · cada comanda pone el reloj en su hora y su luz',async()=>{
    await comanda(page,0);await page.waitForFunction(()=>document.querySelectorAll('.hc-fotos img').length===5);
    for(const [i,h,f] of [[0,'9:30','desayuno'],[1,'12:45','vermut'],[2,'14:00','comida'],[3,'15:10','comida'],[4,'18:00','merienda'],[5,'21:30','cena']]){await comanda(page,i);
      const r=await page.evaluate(()=>[document.querySelector('#problemas').dataset.hora,document.querySelector('.hc-fotos img[data-on]').src]);assert.equal(r[0],h);assert.match(r[1],new RegExp(`ancha-${f}`))}
    const centro=await page.evaluate(()=>{const b=document.querySelector('.hc-dia-foto').getBoundingClientRect(),s=Math.max(b.width/1920,b.height/1086),x=(b.width-1920*s)*.6684+.6684*1920*s,n=document.querySelector('#aguja-h');return Math.abs(parseFloat(n.style.left)+parseFloat(n.style.width)/2-x)});assert.ok(centro<1);
    await page.waitForTimeout(900);await page.screenshot({path:`${SHOTS}/h-03-noche.png`})});
  await ok('escaparate · los cinco tipos de local cambian la escena',async()=>{
    const s=new Set();for(const [n] of H.D.locales){await page.locator('.hc-tipos button',{hasText:n}).click();s.add(await page.locator('#esc-foto').getAttribute('src'));assert.equal(await page.locator('.hc-tipos [aria-pressed=true]').textContent(),n)}
    assert.equal(s.size,5);await page.waitForFunction(()=>document.querySelector('#esc-foto').naturalWidth>0)});
  await ok('servicios · todas las piezas en la página con su estado escrito, no solo un color',async()=>{
    assert.equal(await page.locator('.hc-menu li').count(),H.D.servicios.flatMap(s=>s[2]).length);const e=await page.locator('.hc-menu li [data-e]').allTextContents();assert.ok(e.every(t=>Object.values(H.D.estados).includes(t)));
    await page.locator('#servicios').scrollIntoViewIfNeeded();await page.screenshot({path:`${SHOTS}/h-04-servicios.png`})});
  await ok('precio · solo el de 29 se podrá contratar primero; la cuenta usa los números del visitante',async()=>{
    assert.match(await page.locator('[data-plan=carta]').innerText(),/29 €[\s\S]*primero/);for(const k of ['pedidos','sala'])assert.match(await page.locator(`[data-plan=${k}]`).innerText(),/En preparación/);
    assert.equal(await page.locator('#precios a, #precios button').count(),0);assert.match(await page.locator('#c-res').textContent(),/Rellena/);
    await page.locator('#c-com').fill('300');await page.locator('#c-eur').fill('2,5');assert.match(await page.locator('#c-res').textContent(),/Hoy pagas 750 € al mes/);await page.locator('#c-eur').fill('x');assert.match(await page.locator('#c-res').textContent(),/Revisa/);await page.keyboard.press('Enter')});
  await ok('repaso de la carta · seis respuestas, tres mejoras y con teclado',async()=>{
    /* se pulsa como una persona: sin forzar, el clic espera a que acabe el desplazamiento suave */
    for(let i=0;i<6;i++){const n=i===5?1:0;await page.locator('#repaso-q fieldset').nth(i).locator('label').nth(n).click();assert.ok(await page.locator(`[name=q${i}]`).nth(n).isChecked())}assert.equal(await page.locator('#repaso-r li').count(),1);
    for(let i=0;i<6;i++){await page.locator(`[name=q${i}]`).nth(0).focus();await page.keyboard.press('ArrowRight')}assert.equal(await page.locator('#repaso-r li').count(),3);await page.screenshot({path:`${SHOTS}/h-05-repaso.png`})});
  await ok('enlaces · todos llevan a algún sitio, la demo se abre aparte y nada vende, da de alta ni envía',async()=>{
    const a=await page.evaluate(()=>[...document.querySelectorAll('#home a')].map(n=>n.getAttribute('href')));for(const h of a)if(h.startsWith('#'))assert.equal(await page.locator(h).count(),1,h);else assert.equal(h,'./');
    assert.equal(await page.locator('form[action],input[type=email],input[type=tel],input[type=password]').count(),0);assert.deepEqual(pide,['home-status']);assert.equal(await page.evaluate(()=>document.cookie+localStorage.length+sessionStorage.length),'00')});
  await ok('buscadores · los datos estructurados son las mismas preguntas que se leen',async()=>{
    const r=await page.evaluate(()=>{const d=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);return [d['@type'],d.mainEntity.map(q=>q.name),[...document.querySelectorAll('#preguntas summary')].map(n=>n.textContent),document.querySelectorAll('h1').length]});
    assert.equal(r[0],'FAQPage');assert.deepEqual(r[1],r[2]);assert.equal(r[2].length,10);assert.equal(r[3],1)});
  assert.deepEqual(errors,[]);await ctx.close();
}
if(toca('movil')){
  await ok('móvil 390 y 360 · nada se sale, los botones se pueden tocar y el reloj sigue la comanda',async()=>{
    for(const w of [390,360]){const {ctx,page,errors}=await abre({width:w,height:w===390?844:740},{movil:true});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
      const peq=await page.evaluate(()=>[...document.querySelectorAll('.hc-btn,.hc-tipos button,summary,.hc-sn label,#cuenta input,[data-plato]')].filter(n=>n.offsetParent&&n.getBoundingClientRect().height<44).map(n=>n.textContent.trim().slice(0,30)));assert.deepEqual(peq,[]);
      await page.screenshot({path:`${SHOTS}/m-${w}-01.png`});await comanda(page,5);await page.waitForFunction(()=>document.querySelector('.hc-fotos img[data-on]')?.src.includes('alta-cena'));assert.equal(await page.evaluate(()=>document.querySelector('#problemas').dataset.hora),'21:30');
      await page.locator('[data-plato=tarta]').tap();await page.waitForTimeout(700);assert.match(await page.locator('#plato-nombre').textContent(),/Tarta/);
      /* la ficha sube con una transición de medio segundo: se espera a que llegue, no un tiempo fijo (en una máquina lenta no bastaba) */
      await page.waitForFunction(()=>{const m=document.querySelector('#movil').getBoundingClientRect(),b=document.querySelector('#plato-volver').getBoundingClientRect();return b.bottom<=m.bottom+1&&b.top>m.top},null,{timeout:8000});
      await page.screenshot({path:`${SHOTS}/m-${w}-02.png`});assert.deepEqual(errors,[]);await ctx.close()}});
  await ok('movimiento reducido · sin demostración sola ni agujas a medio camino, con todo el contenido',async()=>{
    const {ctx,page,errors}=await abre({width:390,height:844},{movil:true,calma:true});await page.locator('#movil').scrollIntoViewIfNeeded();await page.waitForTimeout(2000);assert.equal(await page.locator('#movil[data-abierto]').count(),0);
    await comanda(page,1);await page.evaluate(()=>scrollBy({top:innerHeight*.3,behavior:'instant'}));await page.waitForTimeout(300);assert.ok(['9:30','12:45','14:00'].includes(await page.evaluate(()=>document.querySelector('#problemas').dataset.hora)));assert.equal(await page.locator('.hc-comanda').count(),6);assert.deepEqual(errors,[]);await ctx.close()});
}
if(toca('ingles')){
  const {textos}=await import('./support/textos.mjs'),EN=(await import('../home-comercial-en.mjs')).default;
  await ok('inglés · el diccionario tiene todo lo de los datos, sin promesas que el español no hace',()=>{
    const d=H.D;for(const x of [...d.servicios.flatMap(([t,b,l])=>[t,b,...l.flatMap(p=>p.slice(0,2))]),...d.locales.flatMap(l=>[l[0],l[2],l[3]]),...Object.values(d.platos).flatMap(p=>p.slice(0,3)),...d.repaso.flat(),...Object.values(d.estados)])assert.ok(EN[x],x);
    for(const v of Object.values(EN)){assert.doesNotMatch(v,/[ñ¿¡]|\d\s*%|guarantee/i);assert.doesNotMatch(v,/\b(29|49|79)\b/)}});
  await ok('inglés · todo cambia, no falta ninguna frase y se vuelve al español igual que estaba',async()=>{
    const {ctx,page,errors,pide}=await abre({width:1440,height:900},{calma:true}),dice=()=>page.evaluate(()=>document.querySelector('#home').innerText);await page.locator('.hc-tipos button').nth(2).click();const antes=await dice();
    await page.locator('[data-idioma=en]').click();await page.waitForFunction(()=>document.documentElement.lang==='en');assert.match(await page.locator('#t-hero').textContent(),/Your tables full/);assert.match(await page.locator('.hc-from').textContent(),/From 29 € a month\. No commission/);assert.match(page.url(),/lang=en/);assert.match(await page.title(),/^Food Studio: your tables full/);
    for(let i=0;i<5;i++)await page.locator('.hc-tipos button').nth(i).click();for(const k of Object.keys(H.D.platos)){await page.locator(`[data-plato=${k}]`).click();await page.locator('#plato-volver').click()}
    await page.locator('#c-com').fill('300');await page.locator('#c-eur').fill('2.5');assert.match(await page.locator('#c-res').textContent(),/€750 a month/);for(let i=0;i<6;i++)await page.locator(`[name=q${i}]`).nth(1).check({force:true});assert.match(await page.locator('#repaso-r').innerText(),/Start here, in this order/);
    assert.deepEqual(await page.evaluate(()=>[...HomeComercial.faltan]),[]);const en=await dice();assert.doesNotMatch(en,/[ñ¿¡]|\b(carta|mesa|los|para|una)\b/i);assert.equal(await page.evaluate(()=>JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).inLanguage),'en');
    await page.locator('#c-com').fill('');await page.locator('#c-eur').fill('');await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.home&&document.documentElement.lang==='en');await page.locator('[data-idioma=es]').click();await page.waitForFunction(()=>document.documentElement.lang==='es');await page.locator('.hc-tipos button').nth(2).click();assert.equal(await dice(),antes);assert.deepEqual(errors,[]);assert.deepEqual(pide,['home-status','home-status']);await ctx.close()});
  await ok('inglés y español · a 320, 390 y 1440 px no se sale ni se corta nada; el selector mide 44 px',async()=>{
    for(const w of [320,390,1440]){const {ctx,page}=await abre({width:w,height:800},{calma:true,movil:w<500});for(const l of ['es','en']){await page.locator(`[data-idioma=${l}]`).click();await page.waitForFunction(l=>document.documentElement.lang===l,l);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w} ${l}`);assert.deepEqual(await textos(page),[],`${w} ${l}`);
      assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.hc-idioma button,.hc-top a.hc-btn')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.height<43.5||r.width<43.5||r.left<0||r.right>innerWidth)}).map(b=>b.textContent)),[]);await page.screenshot({path:`${SHOTS}/i-${l}-${w}.png`});await page.locator('.hc-paneles').scrollIntoViewIfNeeded();await page.waitForTimeout(250);await page.screenshot({path:`${SHOTS}/p-${l}-${w}.png`})}await ctx.close()}});
}
await browser.close();server.close();console.log(`${pass} comprobaciones superadas`);
