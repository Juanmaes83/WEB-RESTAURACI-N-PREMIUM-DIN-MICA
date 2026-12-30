/* C13 · Traducción pendiente (docs/TRADUCCION-PENDIENTE.md): la regla, el Studio de verdad y apagado.
   node --import ./tests/support/local-resources.mjs tests/traducciones-e2e.mjs   (MOTOR=webkit para el de Safari) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {moduleOn,FLAGS} from '../server/encendido.mjs';
const T=createRequire(import.meta.url)('../studio-traducciones.js');
const {server,url}=await startServer(0),MOTOR=process.env.MOTOR||'chromium',browser=await pw[MOTOR].launch();
const FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0,mal=0;const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'\n',e.stack)}};

/* ---- la regla, sin navegador ---- */
const base=()=>({hero:{body:'Hola'},dishes:[{id:'a',name:'Uno',allergens:'Gluten'}],i18n:{es:{hero:{body:'Hola'},dishes:{a:{name:'Uno',allergens:'Gluten'}}},en:{hero:{body:'Hello'},dishes:{a:{name:'One',allergens:'Gluten (en)'}}}}});
const rutas=(c,m)=>T.pendientes(c,m).map(x=>x.ruta+':'+x.motivo),es=(c,v)=>{c.hero.body=v;c.i18n.es.hero.body=v};
const sigue=(m,c)=>{const o=m.mira(c),s={...c.traducciones?.en};for(const [k,v] of Object.entries(o))if(v)s[k]=v;else delete s[k];if(Object.keys(o).length)c.traducciones={en:s};return Object.keys(o)};
await ok('regla · recién abierto no hay nada pendiente ni nada que guardar',()=>{const c=base(),m=T.memoria(c);assert.deepEqual(sigue(m,c),[]);assert.deepEqual(rutas(c),[])});
await ok('regla · cambiar el español lo deja pendiente; volver al de antes, no; escribir el inglés lo cierra',()=>{
  const c=base(),m=T.memoria(c);sigue(m,c);es(c,'Adiós');sigue(m,c);assert.deepEqual(rutas(c),['hero.body:cambio']);
  es(c,'Hola');sigue(m,c);assert.deepEqual(rutas(c),[]);es(c,'Adiós');sigue(m,c);c.i18n.en.hero.body='Goodbye';sigue(m,c);assert.deepEqual(rutas(c),[]);
  es(c,'Buenas');sigue(m,c);assert.deepEqual(rutas(c),['hero.body:cambio'])});
await ok('regla · deshacer devuelve el proyecto entero y no se queda nada marcado de más',()=>{
  const c=base(),m=T.memoria(c);sigue(m,c);es(c,'Adiós');sigue(m,c);const d=base();sigue(m,d);assert.deepEqual(rutas(d),[]);
  es(d,'Adiós');sigue(m,d);assert.deepEqual(rutas(d),['hero.body:cambio'])});
await ok('regla · se acuerda después de cerrar, y un proyecto con sus huellas se respeta',()=>{
  const c=base();let m=T.memoria(c);sigue(m,c);es(c,'Adiós');sigue(m,c);const otro=JSON.parse(JSON.stringify(c));m=T.memoria(otro);assert.deepEqual(sigue(m,otro),[]);assert.deepEqual(rutas(otro),['hero.body:cambio']);
  const b=base();m=T.memoria(b);sigue(m,b);const importado=JSON.parse(JSON.stringify(c));importado.i18n.en.hero.body='Hi there';assert.deepEqual(sigue(m,importado),[]);assert.deepEqual(rutas(importado),['hero.body:cambio'])});
await ok('regla · sin inglés falta; con el de la muestra, también; un nombre igual en los dos idiomas, no',()=>{
  const c=base();c.i18n.en.dishes.a.allergens='';assert.deepEqual(rutas(c),['dishes.a.allergens:falta']);c.visit={service:'19:30 — 00:30'};assert.equal(rutas(c).length,1,'un horario sin letras no se traduce');
  const m=base(),d=base();es(d,'Mío');assert.deepEqual(rutas(d,m),['hero.body:plantilla']);d.i18n.en.hero.body='Mío';assert.deepEqual(rutas(d,m),[]);
  const v=base(),me=T.memoria(v);sigue(me,v);v.i18n.en.hero.body='Hey';sigue(me,v);v.i18n.en.hero.body='';sigue(me,v);assert.deepEqual(rutas(v),['hero.body:falta'])});
await ok('servidor · tiene su interruptor, y sin él está apagado',()=>{assert.ok([...FLAGS].includes('TRADUCCIONES_TEST'));delete process.env.TRADUCCIONES_TEST;assert.equal(moduleOn('TRADUCCIONES_TEST','x'),false)});

/* ---- Studio de verdad ---- */
async function abre({on=true,ancho=1280,ctx}={}){
  const x=ctx||await browser.newContext({viewport:{width:ancho,height:900}}),p=await x.newPage();p.pedidas=[];p.fallos=[];
  p.on('request',r=>{if(/studio-traducciones/.test(r.url()))p.pedidas.push(r.url())});p.on('pageerror',e=>p.fallos.push(e.message));
  await p.goto(url+'/');await p.waitForFunction(()=>document.documentElement.dataset.class6==='product-final'&&window.RestaurantStudioConfig&&document.querySelector('.class6-panel'));await p.waitForTimeout(600);
  await p.evaluate(()=>window.RestaurantStudioShell?.open?.()||document.querySelector('.studio-open').click());await p.waitForTimeout(400);
  if(on){await p.addScriptTag({url:'/dos-idiomas.js'});await p.addScriptTag({url:'/studio-traducciones.js'});await p.waitForFunction(()=>document.documentElement.dataset.traducciones==='listo')}
  return p;
}
const pestana=(p,k)=>p.evaluate(k=>document.querySelector(`#studio .studio-nav [data-panel="${k}"]`).click(),k),cuenta=p=>p.locator('.trp-n').textContent();
const get=(p,k)=>p.evaluate(k=>window.RestaurantStudioConfig.get(k),k),foto=(p,q)=>FOTOS?p.screenshot({path:`${FOTOS}/${MOTOR}-${q}.png`}):null;
let ctx=await browser.newContext({viewport:{width:1280,height:900}});let p=await abre({ctx});const de0=await cuenta(p);
await ok('Studio · al cambiar un texto avisa ahí mismo, sin mover el foco ni cortar lo que se escribe',async()=>{
  assert.equal(await p.locator('.trp-aviso').count(),0);
  const sel=await p.evaluate(()=>{const i=document.querySelector('#studio .studio-panel:not(.class6-panel) [data-path="hero.body"]');document.querySelector(`#studio .studio-nav [data-panel="${i.closest('.studio-panel').dataset.panel}"]`).click();return '#studio .studio-panel:not(.class6-panel) [data-path="hero.body"]'});
  await p.locator(sel).fill('');await p.locator(sel).pressSequentially('Texto mío de prueba');await p.locator('.trp-aviso').waitFor();
  assert.equal(await p.locator('.trp-aviso').count(),1);assert.equal(await p.locator(sel).inputValue(),'Texto mío de prueba');assert.ok(await p.locator(sel).evaluate(e=>e===document.activeElement));await foto(p,'aviso')});
await ok('Studio · «Traducir ahora» lleva a la lista, con el español al lado; al guardar, la web en inglés lo dice',async()=>{
  await p.locator('.trp-aviso .trp-btn').click();const li=p.locator('.trp li',{hasText:'Texto mío de prueba'});await li.waitFor();assert.notEqual(await cuenta(p),de0);await foto(p,'lista');
  await li.locator('textarea').fill('My test text');await li.getByRole('button',{name:'Guardar el inglés'}).click();await p.waitForTimeout(300);
  assert.equal(await get(p,'i18n.en.hero.body'),'My test text');assert.equal(await cuenta(p),de0);assert.equal(await p.locator('.trp-aviso').count(),0);
  await p.evaluate(()=>window.dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));await p.waitForTimeout(400);
  assert.equal(await p.locator('#hero-body').textContent(),'My test text');await p.getByText('To translate',{exact:true}).waitFor();
  await p.evaluate(()=>window.dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'es'}})));await p.waitForTimeout(300)});
await ok('Studio · sigue pendiente al recargar, y «Este inglés me vale» lo cierra sin tocar el inglés',async()=>{
  await p.evaluate(()=>window.RestaurantStudioConfig.set('hero.body','Otro texto mío'));await p.waitForTimeout(1200);await p.close();p=await abre({ctx});await pestana(p,'class6');
  const li=p.locator('.trp li',{hasText:'Otro texto mío'});await li.waitFor();assert.equal(await li.locator('textarea').inputValue(),'My test text');
  await li.getByRole('button',{name:'Este inglés me vale'}).click();await p.waitForTimeout(300);assert.equal(await get(p,'i18n.en.hero.body'),'My test text');assert.equal(await cuenta(p),de0)});
await ok('Studio · lo que se escribe en una casilla no se pierde si cambia otra cosa, y sin texto no guarda',async()=>{
  await p.evaluate(()=>{window.RestaurantStudioConfig.set('hero.body','Uno más');window.RestaurantStudioConfig.set('chef.title','Dos más')});
  const a=p.locator('.trp li',{hasText:'Uno más'}).locator('textarea');await a.fill('Half a sent');await p.evaluate(()=>window.RestaurantStudioConfig.set('origin.title','Tres más'));await p.waitForTimeout(300);
  assert.equal(await a.inputValue(),'Half a sent');assert.ok(await a.evaluate(e=>e===document.activeElement));
  await a.fill('');await p.locator('.trp li',{hasText:'Uno más'}).getByRole('button',{name:'Guardar el inglés'}).click();assert.equal(await get(p,'i18n.en.hero.body'),'My test text')});
await ok('Studio · 320 px: nada se sale, y los botones miden 44 o más',async()=>{
  await p.setViewportSize({width:320,height:800});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const c=document.querySelector('.trp'),b=c.getBoundingClientRect();return {fuera:[...c.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>b.right+1||q.left<b.left-1)}).length,ancho:b.right,altos:[...c.querySelectorAll('button')].map(e=>e.getBoundingClientRect().height)}});
  assert.equal(r.fuera,0);assert.ok(r.ancho<=321,String(r.ancho));assert.ok(r.altos.length&&r.altos.every(h=>h>=43.9),String(r.altos));await p.locator('.trp').scrollIntoViewIfNeeded();await foto(p,'320');assert.deepEqual(p.fallos,[])});
await ctx.close();
await ok('apagada · ni una descarga, ni una caja, ni una huella guardada',async()=>{
  const q=await abre({on:false});await q.evaluate(()=>window.RestaurantStudioConfig.set('hero.body','Sin módulo'));await q.waitForTimeout(500);
  assert.deepEqual(q.pedidas,[]);assert.equal(await q.locator('.trp,.trp-aviso').count(),0);assert.equal(await get(q,'traducciones'),undefined);assert.deepEqual(q.fallos,[]);await q.context().close()});
await browser.close();server.close();
console.log(`traducciones (${MOTOR}): ${n} PASS${mal?` · ${mal} FAIL`:''}`);if(mal)process.exit(1);
