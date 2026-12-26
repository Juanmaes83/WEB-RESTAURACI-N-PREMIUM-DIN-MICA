/* Carta Pop Art Viva (26/12/2026) · texto → plato vivo → texto.
     node tests/carta-pop-e2e.mjs            todas las partes
     node tests/carta-pop-e2e.mjs carta      solo una: carta | accesible | studio | publica
   Con /api/quotes simulado y datos FICTICIOS:
   · interruptor: cartaPopEnabled solo con CARTA_POP_TEST=1 fuera de Producción; apagado o con error no se ve ni se descarga nada;
   · carta: abre en texto sin fotos de platos; categorías, seis transformaciones, ficha siempre completa, pasar de plato, volver a su fila;
   · honestidad: sin precio «Consultar», sin alérgenos «pregunta en sala», foto que no es del local marcada, ingredientes solo si están escritos;
   · accesible: teclado, foco, Escape, lector (dialog + lista), modo calma y movimiento reducido;
   · Studio: pestaña, piel, transformación y color por categoría, plato firma, guardado; web pública: sustituye sin borrar y se quita.
   Capturas en tests/screenshots/carta-pop/. El Studio se navega por http://carta.test (→127.0.0.1): en localhost no pregunta al servidor. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {cartaPopEnabled} from '../server/commerce-http.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SHOTS=path.join(ROOT,'tests','screenshots','carta-pop');fs.mkdirSync(SHOTS,{recursive:true});
const only=process.argv[2]||'';
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const {server,url}=await startServer(0);
const BASE=`http://carta.test:${new URL(url).port}`;
const browser=await chromium.launch({args:['--host-resolver-rules=MAP carta.test 127.0.0.1']});
const shot=(page,name)=>page.screenshot({path:path.join(SHOTS,name+'.png')});

async function open({w=1440,h=900,enabled=true,fail=false,reduced=false}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',isMobile:w<600,hasTouch:w<600});
  const page=await ctx.newPage(),errors=[],requests=[],asked=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errors.push(m.text())});
  page.on('response',r=>{if(r.status()===404&&!/favicon/.test(r.url()))errors.push('404 '+r.url())});
  page.on('dialog',d=>d.accept().catch(()=>{}));
  page.on('request',r=>requests.push(new URL(r.url()).pathname.replace(/^\//,'')));
  await ctx.route('**/api/quotes',route=>{const b=JSON.parse(route.request().postData()||'{}');asked.push(b.action);
    if(fail)return route.fulfill({status:500,body:'x'});
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,enabled:b.action==='carta-pop-status'?enabled:false})})});
  return {ctx,page,errors,requests,asked};
}
async function demo(opts){const o=await open(opts);await o.page.goto(`${BASE}/carta-pop.html`);await o.page.waitForFunction(()=>document.documentElement.dataset.cartaPopReady==='1',null,{timeout:30000});return o}
const state=page=>page.evaluate(()=>window.cartaPop.state());
const settled=(page,dish)=>page.waitForFunction(d=>{const s=window.cartaPop.state();return s.dish===d&&s.state==='open'},dish,{timeout:15000});
const photo=page=>page.waitForFunction(()=>document.querySelector('.cp-stage').dataset.photo==='1',null,{timeout:20000});
const closed=page=>page.waitForFunction(()=>window.cartaPop.state().state==='closed',null,{timeout:15000});
const shut=async page=>{await page.evaluate(()=>window.cartaPop.close());await closed(page)};
/* la ficha: nombre, precio, descripción, alérgenos y acción, visibles y dentro del alcance */
const card=page=>page.evaluate(()=>{const D=document.querySelector('.cp-stage'),t=s=>D.querySelector(s)?.textContent.trim()||'',S=D.querySelector('.cp-sheet'),r=S.getBoundingClientRect(),n=D.querySelector('.cp-name');
  return {name:D.querySelector('.cp-name .cp-sr').textContent,price:t('.cp-price'),desc:t('.cp-desc'),all:t('.cp-all'),generic:D.querySelector('.cp-generic').hidden?'':t('.cp-generic'),cta:[...D.querySelectorAll('.cp-cta')].map(b=>b.textContent),
    op:+getComputedStyle(S).opacity,nameOp:+getComputedStyle(n).opacity,inX:r.left>=0&&r.right<=innerWidth+1,bottom:r.bottom,h:D.clientHeight,nameFits:n.scrollWidth<=n.clientWidth+2}});
async function ready(page){await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000})}
async function boot(page){await page.goto(`${BASE}/`,{waitUntil:'load',timeout:60000});await ready(page)}

const parts={
  async carta(){
    await ok('interruptor · solo CARTA_POP_TEST=1 fuera de Producción',()=>{
      assert.equal(cartaPopEnabled({CARTA_POP_TEST:'1',VERCEL_ENV:'preview'}),true);
      assert.equal(cartaPopEnabled({CARTA_POP_TEST:'1',VERCEL_ENV:'production'}),false);
      assert.equal(cartaPopEnabled({VERCEL_ENV:'preview'}),false);
    });
    for(const mode of ['apagado','error']){
      const {ctx,page,requests}=await open({enabled:false,fail:mode==='error'});await page.goto(`${BASE}/carta-pop.html`);
      await page.waitForFunction(()=>document.documentElement.dataset.cartaPop==='asleep');
      await ok(`${mode} · la página de ensayo no enseña la carta ni descarga fotos`,async()=>{assert.equal(await page.locator('.cp-root').count(),0);assert.ok(!requests.some(r=>/carta-pop\/|carta-pop\.css/.test(r)))});
      await ctx.close();
    }
    {
      const {ctx,page,errors,requests}=await demo({w:390,h:844});
      await ok('abre en texto · nombre, 6 categorías y 19 platos ya escritos',async()=>{
        assert.equal(await page.locator('.cp-cat').count(),6);assert.equal(await page.locator('.cp-row').count(),19);
        assert.match(await page.locator('.cp-brand').textContent(),/Casa Rayo/);
      });
      await page.waitForFunction(()=>document.querySelectorAll('.cp-hoy[data-on],.cp-cat-art[data-on]').length>1);await page.waitForTimeout(900);await shot(page,'01-portada-390');
      await ok('las fotos de cada plato bajan al tocarlo · antes solo las de los carteles',()=>{const g=requests.filter(r=>/plato-/.test(r));assert.ok(!g.includes('assets/carta-pop/plato-ramen.webp')&&!g.includes('assets/carta-pop/plato-jamon.webp'),g.join(' '))});
      await page.locator('[data-cat="entrantes"] .cp-cat-btn').tap();
      await ok('categoría · se expande, las otras pasan a la barra y su nombre queda a la vista',async()=>{
        assert.equal(await page.locator('.cp-cat:not(.cp-ghost):visible').count(),1);assert.equal(await page.locator('[data-chip="entrantes"]').getAttribute('aria-current'),'true');
        await page.waitForTimeout(700);
        const b=await page.locator('[data-cat="entrantes"] .cp-cat-name').boundingBox(),n=await page.locator('.cp-nav').boundingBox();assert.ok(b.y>=n.y+n.height-2,JSON.stringify([b,n]));
      });
      await shot(page,'02-categoria-390');
      await page.locator('[data-dish="e1"]').tap();
      await settled(page,'e1');await photo(page);await page.waitForTimeout(500);
      const c=await card(page);
      await ok('plato vivo a 390 · nombre, precio, descripción, alérgenos y acción completos y sin cortar',()=>{
        assert.equal(c.name,'Croquetas de jamón');assert.equal(c.price,'9,50 €');assert.match(c.desc,/bechamel/);assert.match(c.all,/Gluten, lácteos, huevo/);assert.deepEqual(c.cta,['Añadir al pedido','Reservar mesa']);
        assert.ok(c.op>.99&&c.nameOp>.99&&c.inX&&c.nameFits&&c.bottom<=c.h+1,JSON.stringify(c));
      });
      await ok('honesta · una foto de la biblioteca se dice que es orientativa',()=>assert.match(c.generic,/no es la foto de este plato/));
      await shot(page,'03-croquetas-390');
      /* la letra de Google llega con la ficha abierta y es más ancha: se simula ensanchándola */
      await page.evaluate(()=>{const s=document.createElement('style');s.id='wide';s.textContent='.cp-name,.cp-fly{letter-spacing:.3em!important}';document.head.append(s)});
      const word=()=>page.evaluate(()=>{const n=document.querySelector('.cp-name');return Math.max(...[...n.querySelectorAll('.cp-w')].map(w=>w.offsetWidth))-n.clientWidth});
      const before=await word();await page.evaluate(()=>document.fonts.dispatchEvent(new Event('loadingdone')));const after=await word();
      await ok('letra tardía · el nombre se vuelve a ajustar y no se sale de la pantalla',()=>assert.ok(before>0&&after<=1,JSON.stringify([before,after])));
      await page.evaluate(()=>{document.getElementById('wide').remove();document.fonts.dispatchEvent(new Event('loadingdone'))});
      /* deslizar pasa de plato */
      const a=await page.locator('.cp-art').boundingBox();
      await page.mouse.move(a.x+a.width*.75,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width*.2,a.y+a.height/2,{steps:6});await page.mouse.up();
      await settled(page,'e2');await ok('deslizar · Croquetas se transforma en Jamón ibérico',async()=>assert.equal((await card(page)).name,'Jamón ibérico'));
      await page.locator('.cp-close').tap();await closed(page);
      await ok('cerrar · vuelve a ser texto en la fila del plato que se veía, con el foco en ella',async()=>{
        const r=await page.evaluate(()=>({d:document.activeElement?.dataset.dish,v:getComputedStyle(document.querySelector('[data-dish="e2"] .cp-row-t')).visibility,open:document.querySelector('.cp-stage').open,lock:document.documentElement.style.overflow}));
        assert.deepEqual(r,{d:'e2',v:'visible',open:false,lock:''});
      });
      const m=await page.evaluate(()=>window.cartaPop.metrics());
      await ok('métrica · primer plato abierto y número de aperturas, solo en memoria',()=>{assert.ok(m.firstDishMs>0);assert.equal(m.opens,2)});
      await ok('390 · sin desbordes ni errores',async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[])});
      await ctx.close();
    }
    {
      const {ctx,page,errors}=await demo();
      await page.waitForFunction(()=>document.querySelectorAll('.cp-hoy[data-on],.cp-cat-art[data-on]').length>1);await page.waitForTimeout(900);await shot(page,'04-portada-1440');
      const seen=new Set();
      for(const [d,tf] of [['e1','rasga'],['b2','estalla'],['m2','corta'],['a1','orbita'],['c1','burbuja'],['p2','derrite']]){
        await page.evaluate(d=>window.cartaPop.openDish(d),d);await photo(page);await settled(page,d);
        const r=await page.evaluate(()=>{const D=document.querySelector('.cp-stage'),cs=()=>[...D.querySelectorAll('.cp-fly-a .cp-c')].map(c=>c.style.transform).join('|')+D.querySelector('.cp-fly-a').style.transform;
          window.cartaPop.at(.5);const mid=cs(),nameHidden=D.querySelector('.cp-name').style.opacity;window.cartaPop.at(1);
          return {tf:D.dataset.tf,mid,nameHidden,name:+D.querySelector('.cp-name').style.opacity,dish:+D.querySelector('.cp-dish').style.opacity,photo:+D.querySelector('.cp-photo').style.opacity,ink:+D.querySelector('.cp-inkc').style.opacity}});
        assert.equal(r.tf,tf);assert.equal(r.nameHidden,'0');assert.deepEqual([r.name,r.dish,r.photo,r.ink],[1,1,1,0]);seen.add(r.mid);
        await page.evaluate(()=>window.cartaPop.at(.46));await shot(page,`05-${tf}-1440`);await page.evaluate(()=>window.cartaPop.at(1));if(d==='b2')await shot(page,'06-burger-1440');
        await page.keyboard.press('Escape');await closed(page);
      }
      await ok('seis transformaciones distintas, cada una según el tipo de plato, y todas acaban en foto + nombre',()=>assert.equal(seen.size,6));
      await page.selectOption('#tf','orbita');await page.evaluate(()=>window.cartaPop.openDish('p1'));await settled(page,'p1');
      await ok('la transformación se puede fijar por categoría',async()=>assert.equal(await page.locator('.cp-stage').getAttribute('data-tf'),'orbita'));
      await shut(page);await page.selectOption('#tf','');
      /* sin fotos propias */
      await page.selectOption('#pics','0');await page.evaluate(()=>window.cartaPop.openDish('p1'));await photo(page);await settled(page,'p1');
      const n=await card(page);
      await ok('sin foto propia · foto orientativa por tipo de plato, dicha, y la ficha entera',()=>{assert.match(n.generic,/no es la foto/);assert.equal(n.price,'7,50 €');assert.equal(n.cta.length,2)});
      await shut(page);
      await page.selectOption('#skin','editorial');await page.waitForTimeout(1500);await shot(page,'07-editorial-portada-1440');
      await page.evaluate(()=>window.cartaPop.openDish('b1'));await photo(page);await settled(page,'b1');await page.waitForTimeout(300);
      const k=await card(page);
      await ok('editorial · sin alérgenos escritos manda preguntar en sala, nunca «sin alérgenos»',()=>{assert.match(k.all,/pregunta en sala/);assert.doesNotMatch(k.all,/sin alérgenos/i)});
      await shot(page,'08-editorial-chuleton-1440');
      await shut(page);await page.evaluate(()=>window.cartaPop.openDish('c2'));await settled(page,'c2');
      await ok('sin precio · dice «Consultar», nunca 0',async()=>assert.equal((await card(page)).price,'Consultar'));
      /* fluidez medida sobre la animación real, con la foto ya preparada */
      await shut(page);await page.selectOption('#skin','clasico');await page.evaluate(()=>window.cartaPop.openDish('b2'));await photo(page);await settled(page,'b2');await shut(page);
      const f=await page.evaluate(()=>new Promise(r=>{const t=[];let l=performance.now();window.cartaPop.openDish('b2');const go=n=>{t.push(n-l);l=n;if(window.cartaPop.state().state==='open')r(t.slice(2));else requestAnimationFrame(go)};requestAnimationFrame(go)}));
      f.sort((a,b)=>a-b);console.log(`   apertura: ${f.length} fotogramas · mediana ${f[f.length>>1].toFixed(1)} ms · p95 ${f[Math.floor(f.length*.95)].toFixed(1)} ms (este equipo, sin GPU)`);
      await ok('1440 · sin errores ni archivos perdidos',()=>assert.deepEqual(errors,[]));
      await ctx.close();
    }
    {
      const {ctx,page}=await open();await page.goto(`${BASE}/carta-pop.html`);await page.waitForFunction(()=>window.CARTA_POP_DEMO);
      const r=await page.evaluate(()=>{const M=(d,x)=>window.CartaPop.model({brand:{name:'X'},...x,dishes:d}),one=d=>M([{id:'a',...d}]).flat[0],all=window.CARTA_POP_DEMO.dishes;
        return {types:['Croquetas','Entrecot','Risotto de setas','Pan con tomate','Cerveza','Tataki de atún','Helado','Cosa rara'].map(name=>one({name}).type),
          pieces:one({name:'Pasta',ingredients:'tomate y albahaca'}).pieces,none:one({name:'Pasta'}).pieces,
          hidden:M([{id:'a',name:'A'},{id:'b',name:'B',enabled:false}]).flat.length,sold:one({name:'A'}).sold,sold2:M([{id:'a',name:'A'}],{modules:{order:{unavailable:['a']}}}).flat[0].sold,
          from:M([{id:'a',name:'A',price:'12 €'},{id:'b',name:'B',price:'9,50 €'}]).cats[0].from,noPrice:M([{id:'a',name:'A'}]).cats[0].from,
          guess:M([{id:'a',name:'A',image:'assets/biblioteca/postres/flan.webp'},{id:'b',name:'B',image:'assets/biblioteca/carnes/secreto-plancha.webp'}]).cats.map(c=>c.name),
          bad:window.CartaPop.settings({skin:'x',intensity:9,transforms:3}),wine:M([],{modules:{cellar:{enabled:true,wines:[{name:'Tinto',glass:'5 €',bottle:'22 €'}]}}}).flat[0],
          files:[...new Set([...window.CartaPop.TYPES.map(t=>t.img),...Object.keys(window.CartaPop.PIECES).map(k=>`assets/carta-pop/pieza-${k}.webp`),...all.map(d=>d.image).filter(Boolean)])]}});
      await ok('modelo · tipo por palabra, ingredientes solo si están escritos, apagados fuera, agotado y «desde» reales',()=>{
        assert.deepEqual(r.types,['croquetas','carne','paella','pan','cerveza','sushi','helado','plato']);assert.deepEqual(r.pieces,['tomate','albahaca']);assert.deepEqual(r.none,[]);
        assert.equal(r.hidden,1);assert.equal(r.sold,false);assert.equal(r.sold2,true);assert.equal(r.from,'9,50 €');assert.equal(r.noPrice,'');assert.deepEqual(r.guess,['Postres','Principales']);
        assert.equal(r.bad.skin,'clasico');assert.equal(r.bad.intensity,1);assert.equal(r.wine.price,'Copa 5 € · Botella 22 €');
      });
      await ok('imágenes · todas en el repo, en la biblioteca y con procedencia',()=>{
        const C=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/catalogo.json'),'utf8')),lib=(C.familias['motor-carta-pop']||[]).map(x=>x.file),P=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/carta-pop/PROVENANCE.json'),'utf8'));
        for(const x of r.files)assert.ok(fs.existsSync(path.join(ROOT,x)),x);
        const mine=fs.readdirSync(path.join(ROOT,'assets/carta-pop')).filter(x=>x.endsWith('.webp'));
        for(const x of mine){assert.ok(lib.includes('assets/carta-pop/'+x),x);assert.ok(P.piezas[x.slice(0,-5)]?.generacion?.job,x)}
      });
      await ctx.close();
    }
  },

  async accesible(){
    const {ctx,page,errors}=await demo();
    await page.locator('[data-cat="postres"] .cp-cat-btn').focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>window.cartaPop.state().open==='postres');await page.keyboard.press('Tab');
    await ok('teclado · Enter abre la categoría y Tab entra en su primer plato',async()=>assert.equal(await page.evaluate(()=>document.activeElement.dataset.dish),'p1'));
    await page.keyboard.press('Enter');await settled(page,'p1');
    const a=await page.evaluate(()=>{const D=document.querySelector('.cp-stage');return {modal:D.matches(':modal'),label:document.getElementById(D.getAttribute('aria-labelledby')).querySelector('.cp-sr').textContent,focus:document.activeElement.id,scene:D.querySelector('.cp-scene').getAttribute('aria-hidden'),
      lists:document.querySelectorAll('.cp-list').length,items:document.querySelectorAll('.cp-list>li>button').length,exp:document.querySelector('[data-cat="postres"] .cp-cat-btn').getAttribute('aria-expanded')}});
    await ok('lector · diálogo modal con el nombre del plato, foco en él, escena decorativa y lista real detrás',()=>assert.deepEqual(a,{modal:true,label:'Tarta de queso',focus:'cp-name',scene:'true',lists:6,items:19,exp:'true'}));
    await page.keyboard.press('ArrowRight');await settled(page,'p2');await page.keyboard.press('ArrowLeft');await settled(page,'p1');
    await page.keyboard.press('Escape');await closed(page);
    await ok('flechas pasan de plato y Escape vuelve al suyo',async()=>assert.equal(await page.evaluate(()=>document.activeElement.dataset.dish),'p1'));
    await page.locator('.cp-calm').click();await page.evaluate(()=>window.cartaPop.openDish('b2'));await settled(page,'b2');
    const q=await page.evaluate(()=>({pieces:document.querySelectorAll('.cp-pieces img').length,fly:document.querySelector('.cp-fly-a').style.opacity,calm:window.cartaPop.state().calm}));
    await ok('modo calma · sin letras ni ingredientes volando, ficha entera',async()=>{assert.deepEqual(q,{pieces:0,fly:'0',calm:true});const c=await card(page);assert.ok(c.op>.99&&c.nameOp>.99&&c.cta.length===2)});
    assert.deepEqual(errors,[]);await ctx.close();
    const r=await demo({w:390,h:844,reduced:true});
    await r.page.evaluate(()=>window.cartaPop.openCat('del-mar'));await r.page.evaluate(()=>window.cartaPop.openDish('m2'));await settled(r.page,'m2');await r.page.waitForFunction(()=>+document.querySelector('.cp-dish').style.opacity>.99);
    const c=await card(r.page);await ok('movimiento reducido a 390 · fundido, plato y ficha completos',()=>assert.ok(c.op>.99&&c.nameOp>.99&&c.price==='26 €'&&c.bottom<=c.h+1,JSON.stringify(c)));
    await shot(r.page,'09-reducido-390');assert.deepEqual(r.errors,[]);await r.ctx.close();
    /* móvil pequeño y horizontal: la ficha puede desplazarse, nunca perderse */
    for(const [w,h] of [[320,568],[740,360]]){const s=await demo({w,h});await s.page.evaluate(()=>window.cartaPop.openDish('b2'));await settled(s.page,'b2');
      const z=await s.page.evaluate(()=>{const D=document.querySelector('.cp-stage');D.scrollTop=1e5;const b=[...D.querySelectorAll('.cp-cta')].pop().getBoundingClientRect();return {ok:b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&b.left>=0,ov:D.scrollWidth<=D.clientWidth+1}});
      await ok(`${w}×${h} · se llega a la última acción sin desbordes a lo ancho`,()=>assert.deepEqual(z,{ok:true,ov:true}));await s.ctx.close()}
  },

  async studio(){
    const {ctx,page,errors}=await open();
    await boot(page);await page.evaluate(()=>document.querySelector('.studio-open').click());
    await page.waitForFunction(()=>document.documentElement.dataset.cartaPopStudio==='ready',null,{timeout:30000});await page.evaluate(()=>window.RestaurantCartaPopStudio.show());
    const get=()=>page.evaluate(()=>window.RestaurantStudioConfig.get('modules.cartaPop'));
    await page.waitForFunction(()=>window.RestaurantCartaPopStudio.frame.contentDocument?.documentElement?.dataset.cartaPopReady==='1',null,{timeout:30000});
    await ok('Studio · la vista previa enseña la carta real del proyecto',async()=>{const r=await page.evaluate(()=>{const p=window.RestaurantStudioConfig.snapshot(),d=window.RestaurantCartaPopStudio.frame.contentDocument;return [p.dishes.filter(x=>x.enabled!==false&&!x.hidden).length,d.querySelectorAll('.cp-row:not([data-dish^="bodega:"])').length,d.querySelector('#bar').hidden]});assert.equal(r[0],r[1]);assert.equal(r[2],true)});
    await page.locator('[data-cps="skin-editorial"]').click();await page.selectOption('[data-cps="intensity"]','2');
    const cat=await page.locator('[data-cps-cat]').first().getAttribute('data-cps-cat'),dish=await page.locator('[data-cps="firma"] option').nth(1).getAttribute('value');
    await page.selectOption(`[data-cps="tf-${cat}"]`,'derrite');await page.selectOption('[data-cps="firma"]',dish);await page.locator('[data-cps="ono"]').uncheck();
    await page.locator(`[data-cps="color-${cat}"]`).evaluate(i=>{i.value='#00aa88';i.dispatchEvent(new Event('change'))});
    const v=await get();
    await ok('Studio · guarda piel, intensidad, transformación y color por categoría, plato firma y onomatopeyas',()=>{assert.equal(v.skin,'editorial');assert.equal(v.intensity,2);assert.equal(v.transforms[cat],'derrite');assert.equal(v.colors[cat],'#00aa88');assert.equal(v.firma,dish);assert.equal(v.ono,false);assert.equal(v.enabled,false)});
    await page.waitForFunction(c=>window.RestaurantCartaPopStudio.frame.contentDocument.querySelector(`[data-cat="${c}"]`)?.style.getPropertyValue('--c')==='#00aa88',cat,{timeout:10000});
    await ok('Studio · la previa cambia con cada ajuste',async()=>assert.equal(await page.evaluate(()=>window.RestaurantCartaPopStudio.frame.contentDocument.querySelector('.cp-root').dataset.skin),'editorial'));
    await ok('Studio · dice cuántos platos tienen foto propia',async()=>assert.match(await page.locator('.cps-report').textContent(),/de \d+ platos tienen foto propia/));
    await ok('Studio · la web sigue con la carta de siempre hasta que se marca',async()=>assert.equal(await page.locator('#carta-pop').count(),0));
    await page.waitForTimeout(900);await shot(page,'10-studio-1440');
    await page.evaluate(()=>window.RestaurantStudioConfig.flush?.());await page.reload();await ready(page);
    await ok('Studio · tras recargar, lo elegido sigue',async()=>assert.deepEqual(await get(),v));
    assert.deepEqual(errors.filter(e=>!/404/.test(e)),[]);await ctx.close();
    const off=await open({enabled:false});await boot(off.page);await off.page.evaluate(()=>document.querySelector('.studio-open').click());await off.page.waitForTimeout(2500);
    await ok('Studio apagado · sin pestaña y sin descargar nada de la carta pop',async()=>{assert.equal(await off.page.locator('[data-panel="carta-pop"]').count(),0);assert.ok(!off.requests.some(r=>/carta-pop/.test(r)))});await off.ctx.close();
  },

  async publica(){
    {
      const {ctx,page,requests,asked}=await open();await boot(page);await page.waitForTimeout(1200);
      await ok('web sin activar · no descarga la carta pop ni pregunta al servidor',()=>{assert.ok(!requests.some(r=>/carta-pop/.test(r)));assert.deepEqual(asked,[])});await ctx.close();
    }
    {
      const {ctx,page,requests}=await open({enabled:false});await boot(page);await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cartaPop',{enabled:true}));
      await page.waitForFunction(()=>document.documentElement.dataset.cartaPop==='asleep',null,{timeout:20000});
      await ok('web con el servidor apagado (Producción) · la carta de siempre, sin estilos ni fotos nuevas',async()=>{assert.equal(await page.locator('#carta-pop').count(),0);assert.equal(await page.evaluate(()=>document.getElementById('signature').hidden),false);assert.ok(!requests.some(r=>/carta-pop\.css|assets\/carta-pop/.test(r)))});await ctx.close();
    }
    for(const w of [1440,390]){
      const {ctx,page,errors}=await open({w,h:w===390?844:900});await boot(page);
      await page.evaluate(()=>{const C=window.RestaurantStudioConfig,D=C.get('dishes');C.set('modules.cartaPop',{enabled:true,firma:D[0].id});C.set('modules.order.enabled',true)});
      await page.waitForFunction(()=>document.documentElement.dataset.cartaPop==='awake',null,{timeout:30000});
      await page.evaluate(()=>document.querySelector('#carta-pop').scrollIntoView({behavior:'instant'}));await page.waitForTimeout(1500);await shot(page,`11-publica-${w}`);
      await ok(`web ${w} · ocupa el sitio de la carta de siempre, que queda oculta y sin borrar`,async()=>{const r=await page.evaluate(()=>{const s=document.getElementById('signature');return [s.hidden,s.offsetHeight,document.querySelector('#carta-pop').offsetHeight>300,document.documentElement.scrollWidth<=innerWidth+1]});assert.deepEqual(r,[true,0,true,true])});
      const d=await page.evaluate(()=>{const M=window.cartaPop.model;const x=M.flat.find(y=>!y.id.startsWith('bodega'));window.cartaPop.openCat(x.cat);window.cartaPop.openDish(x.id);return x});
      await photo(page);await settled(page,d.id);await page.waitForTimeout(400);
      const c=await card(page);await ok(`web ${w} · ficha con los datos reales del proyecto y acciones de la web`,()=>{assert.equal(c.name,d.name);assert.equal(c.price,d.price);assert.ok(c.cta.length>=1&&c.inX&&c.nameFits,JSON.stringify(c))});
      await shot(page,`12-publica-plato-${w}`);
      await page.keyboard.press('Escape');await closed(page);
      await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cartaPop',{enabled:false}));await page.waitForFunction(()=>!document.querySelector('#carta-pop'));
      await ok(`web ${w} · al desmarcarla vuelve la carta de siempre`,async()=>{assert.equal(await page.evaluate(()=>document.getElementById('signature').hidden),false);assert.deepEqual(errors.filter(e=>!/404/.test(e)),[])});
      await ctx.close();
    }
  }
};
try{
  if(only)await parts[only]();else for(const p of Object.values(parts))await p();
  console.log(`\nCarta Pop Art Viva: ${pass} comprobaciones en verde`);
}finally{await browser.close();server.close()}
