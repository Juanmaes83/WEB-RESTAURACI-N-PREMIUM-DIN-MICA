/* V16 · Lo que el dueño escribe en el Studio del ordenador es lo que se ve en la web (docs/DOCUMENTO-UNICO.md).
   node --import ./tests/support/local-resources.mjs tests/textos-studio-e2e.mjs   (MOTOR=webkit para el de Safari) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
const require=createRequire(import.meta.url),model=require('../project-model.js');
const {server,url}=await startServer(0),MOTOR=process.env.MOTOR||'chromium',browser=await pw[MOTOR].launch();
const FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0,mal=0;const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'\n',e.message)}};

/* ---- la regla, sin navegador ---- */
const base=()=>({hero:{body:'Hola',kicker:'K'},dishes:[{id:'a',name:'Uno',price:'5 €',allergens:'Gluten',ingredients:'Pan'}],
  i18n:{es:{hero:{body:'Hola',kicker:'K'},dishes:{a:{name:'Uno',allergens:'Gluten',ingredients:'Pan',story:'Demo es'}}},
    en:{hero:{body:'Hello',kicker:'Demo K'},dishes:{a:{name:'One',allergens:'Gluten (en)',ingredients:'Bread',story:'My story'}}}}});
const plantilla={i18n:{es:{dishes:{a:{story:'Demo es'}}},en:{hero:{kicker:'Demo K'},dishes:{a:{story:'Demo en'}}}}};
const cambia=f=>{const c=base(),antes=model.copiesOf(c);f(c);return {c,n:model.syncCopies(c,antes,plantilla)}};
await ok('regla · el español se pone al día y la traducción del dueño se conserva',()=>{
  const {c}=cambia(c=>{c.hero.body='Nuevo';c.dishes[0].name='Dos'});
  assert.deepEqual([c.i18n.es.hero.body,c.i18n.en.hero.body,c.i18n.es.dishes.a.name,c.i18n.en.dishes.a.name],['Nuevo','Hello','Dos','One'])});
await ok('regla · alérgenos e ingredientes viejos no sobreviven en otro idioma',()=>{
  const {c}=cambia(c=>{c.dishes[0].allergens='Leche';c.dishes[0].ingredients='Queso'}),a=c.i18n;
  assert.deepEqual([a.es.dishes.a.allergens,a.en.dishes.a.allergens,a.es.dishes.a.ingredients,a.en.dishes.a.ingredients],['Leche','','Queso',''])});
await ok('regla · lo que es de la plantilla se vacía; la historia del dueño, no',()=>{
  const {c}=cambia(c=>{c.hero.kicker='Mío';c.dishes[0].name='Dos'}),a=c.i18n;
  assert.deepEqual([a.en.hero.kicker,a.es.dishes.a.story,a.en.dishes.a.story],['','','My story'])});
await ok('regla · una traducción cambiada a la vez se respeta, y sin cambios no se toca nada',()=>{
  const {c}=cambia(c=>{c.dishes[0].allergens='Leche';c.i18n.en.dishes.a.allergens='Milk'});
  assert.equal(c.i18n.en.dishes.a.allergens,'Milk');assert.equal(cambia(()=>{}).n,0);
  assert.equal(model.syncCopies({},model.copiesOf({})),0)});

/* ---- Studio de verdad ---- */
const RUTAS=['hero.kicker','hero.line1','hero.line2','hero.body','hero.cta','philosophy.title','philosophy.body1','philosophy.body2','origin.title','origin.body','origin.caption',
  'atmosphere.title','atmosphere.body','atmosphere.caption','atmosphere.cta','chef.title','chef.quote','visit.kicker','visit.title','visit.cta','visit.address','visit.service','visit.contact'];
const PLATO={'dish-name':'Croqueta ficticia','dish-short-edit':'Corta ficticia','dish-price':'9 €','dish-ingredients':'Leche, jamón','dish-allergens':'Lácteos y gluten','dish-origin-edit':'Origen ficticio'};
const ctx=await browser.newContext({viewport:{width:1280,height:850}}),p=await ctx.newPage();
const abre=async()=>{await p.goto(url+'/');await p.waitForFunction(()=>document.documentElement.dataset.class6==='product-final'&&window.RestaurantStudioConfig);await p.waitForTimeout(700)};
const pon=(sel,v)=>p.evaluate(([sel,v])=>{const e=document.querySelector(sel);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[sel,v]);
const nodo=r=>({'visit.address':'address-text','visit.service':'service-text','visit.contact':'contact-text'}[r]||r.replace('.','-'));
const vistos=()=>p.evaluate(ids=>Object.fromEntries(ids.map(([r,i])=>[r,document.getElementById(i)?.textContent])),RUTAS.map(r=>[r,nodo(r)]));
const ficha=async()=>{await p.evaluate(()=>document.getElementById('explore-dish').click());await p.waitForFunction(()=>document.getElementById('dish-detail').getAttribute('aria-hidden')==='false');await p.waitForTimeout(400);
  return p.evaluate(()=>document.getElementById('dish-detail').innerText)};
const espera=Object.fromEntries(RUTAS.map(r=>[r,'Mío '+r]));
await abre();
await ok('Studio · los 23 textos principales se ven en la web al escribirlos',async()=>{
  for(const r of RUTAS)await pon(`#studio [data-path="${r}"]`,'Mío '+r);
  await p.waitForTimeout(900);assert.deepEqual(await vistos(),espera)});
await ok('Studio · la ficha del plato enseña lo guardado, alérgenos incluidos, y nada del plato anterior',async()=>{
  for(const [id,v] of Object.entries(PLATO))await pon('#'+id,v);
  await p.evaluate(()=>document.getElementById('dish-save').click());await p.waitForTimeout(700);
  const t=await ficha();for(const v of Object.values(PLATO))assert.ok(t.includes(v),v);
  assert.doesNotMatch(t,/Santa Pola[\s\S]*lonja|Crustáceos|gamba/i);if(FOTOS)await p.screenshot({path:`${FOTOS}/ficha-${MOTOR}.png`})});
await ok('Studio · sigue igual después de recargar',async()=>{
  await p.waitForTimeout(700);await abre();assert.deepEqual(await vistos(),espera);assert.ok((await ficha()).includes('Lácteos y gluten'))});
await ok('Studio · en inglés tampoco queda nada de la muestra en lo que se ha cambiado',async()=>{
  await abre();await p.evaluate(()=>document.querySelector('#class6-language [data-lang="en"]').click());await p.waitForTimeout(500);
  const v=await vistos();for(const r of RUTAS)assert.equal(v[r],espera[r],r);
  const t=await ficha();assert.ok(t.includes('Lácteos y gluten'));assert.doesNotMatch(t,/Shellfish|prawn/i)});
await ok('Studio · deshacer devuelve el texto y su copia',async()=>{
  await abre();await pon('#studio [data-path="hero.body"]','Un error');await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById('undo-btn').click());await p.waitForTimeout(500);assert.equal((await vistos())['hero.body'],espera['hero.body'])});
await ok('Studio · un plato nuevo no nace con datos inventados',async()=>{
  const d=await p.evaluate(()=>{document.getElementById('dish-add').click();return RestaurantStudioConfig.get('dishes').at(-1)});
  assert.match(d.name,/^Plato nuevo/);for(const k of ['price','allergens','ingredients','origin','short','note'])assert.equal(d[k],'',k)});
await ctx.close();

/* ---- web publicada ---- */
const A='11111111-2222-4333-8444-555555555555';
const publica=async config=>{const c=await browser.newContext({viewport:{width:390,height:844}}),q=await c.newPage();
  await q.route('**/api/quotes',r=>r.fulfill({json:{ok:true,projectId:A,version:1,snapshot:model.normalize({config}),media:{}}}));
  await q.goto(`${url}/?restaurantSite=${A}`);await q.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site'&&document.documentElement.dataset.class6==='product-final');await q.waitForTimeout(900);
  await q.evaluate(()=>document.getElementById('explore-dish').click());await q.waitForFunction(()=>document.getElementById('dish-detail').getAttribute('aria-hidden')==='false');await q.waitForTimeout(400);
  const r=await q.evaluate(()=>({ficha:document.getElementById('dish-detail').innerText,hero:document.getElementById('hero-body').textContent,ancho:document.documentElement.scrollWidth}));
  if(FOTOS)await q.screenshot({path:`${FOTOS}/publicada-${MOTOR}.png`});await c.close();return r};
await ok('publicada · un plato a medias no hereda la historia ni los alérgenos de la muestra, y lo dice',async()=>{
  const r=await publica({brand:{name:'Brasa Ficticia'},hero:{body:'Texto del local'},dishes:[{id:'dish-01',name:'Arroz ficticio',price:'18 €'}]});
  assert.equal(r.hero,'Texto del local');assert.ok(r.ficha.includes('Arroz ficticio')&&r.ficha.includes('18 €'));
  assert.match(r.ficha,/pregunta en sala antes de pedir/i);assert.doesNotMatch(r.ficha,/gamba|crustáceos|santa pola|la historia|elaboración|nota del chef|“”/i);assert.ok(r.ancho<=390)});
await ok('publicada · una copia vacía no tapa el texto del dueño (locales guardados antes del arreglo)',async()=>{
  const r=await publica({brand:{name:'Brasa Ficticia'},hero:{body:'Del dueño'},dishes:[{id:'x1',name:'Arroz',price:'18 €',allergens:'Pescado'}],i18n:{es:{hero:{body:''},dishes:{x1:{name:'',allergens:''}}}}});
  assert.equal(r.hero,'Del dueño');assert.ok(r.ficha.includes('Pescado'))});

await ok('publicada · quien ya editó antes del arreglo ve lo suyo, no la copia de la plantilla',async()=>{
  const p0=await (await browser.newContext()).newPage();await p0.goto(url+'/');await p0.waitForFunction(()=>window.RestaurantDefaults);
  const c=await p0.evaluate(()=>structuredClone(window.RestaurantDefaults));await p0.context().close();
  c.hero.body='Lo mío';Object.assign(c.dishes[0],{name:'Arroz negro',allergens:'Moluscos',ingredients:'Arroz y sepia'});
  const r=await publica(c);assert.equal(r.hero,'Lo mío');assert.ok(r.ficha.includes('Arroz negro')&&r.ficha.includes('Moluscos')&&r.ficha.includes('Arroz y sepia'));
  assert.doesNotMatch(r.ficha,/crustáceos|frutos secos|de madrugada|carbón de olivo\. la cabeza/i)});

await browser.close();server.close();
console.log(`\n${n} bien, ${mal} mal (${MOTOR})`);process.exit(mal?1:0);
