/* Hero en Studio (26/12/2026) · selector «Hero de portada» del Studio y montaje en la portada pública.
     node tests/hero-studio-e2e.mjs
   Sobre el producto real (index.html + Studio), con /api/quotes simulado y datos ficticios:
   1 · interruptor: heroesEnabled solo con HEROES_WOW_TEST=1 fuera de Producción;
   2 · catálogo: 19 heroes, cada uno con su script de lote, su miniatura y sus medios en el repo; miniaturas en la biblioteca;
   3 · apagado: con un hero guardado y heroes-status apagado (o con error), la portada es la de siempre, no se descarga el motor
       y el Studio no enseña la pestaña; sin hero elegido no se descarga nada ni se pregunta al servidor;
   4 · encendido: el selector lista 19 con miniatura, el Libro con sus 3 presets; elegir guarda y la previa monta el elegido;
   5 · guarda y recarga: tras recargar, la elección sigue y la portada pública monta ese hero con el scroll real;
   6 · rendimiento: solo se descargan el motor y el script del lote del hero elegido;
   7 · adaptación: con la carta de un DEMO de la biblioteca, el plato servido y el nombre son los del local; sin ellos, demo y se dice;
   8 · «Portada de siempre» lo quita y la portada vuelve;
   9 · 1440 y 390 sin desbordes ni errores; movimiento reducido = versión estática con su llamada a la acción.
   10 · convive con Carta Viva (#342): hero y carta a la vez, «Ver la carta» lleva a la carta puesta y cada pestaña enseña lo suyo.
   11 · personaliza tu portada: textos en directo, platos, fotos, botones y datos; los textos más largos caben en 360×640.
   Capturas en tests/screenshots/hero-studio/. Se navega por http://hero.test:<puerto> (resuelto a 127.0.0.1) porque en
   localhost el Studio no pregunta al servidor, igual que M04. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {heroesEnabled} from '../server/commerce-http.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SHOTS=path.join(ROOT,'tests','screenshots','hero-studio');fs.mkdirSync(SHOTS,{recursive:true});
/* sin argumentos, todo; con nombres, solo esos bloques: catalogo apagado encendido adaptacion movil reducido carta persiana personaliza */
const want=process.argv.slice(2),part=n=>!want.length||want.includes(n);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

await ok('interruptor · solo HEROES_WOW_TEST=1 fuera de Producción',()=>{
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'preview'}),true);
  assert.equal(heroesEnabled({HEROES_WOW_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(heroesEnabled({VERCEL_ENV:'preview'}),false);
});

const {server,url}=await startServer(0);
const PORT=new URL(url).port,BASE=`http://hero.test:${PORT}`;
const browser=await chromium.launch({args:['--host-resolver-rules=MAP hero.test 127.0.0.1']});
const LOTE_FILES=['heroes-wow.js','heroes-wow-lote2.js','heroes-wow-lote3.js','heroes-wow-lote4.js','heroes-wow-lote5.js','heroes-wow-lote6.js'];

async function open({viewport={width:1440,height:900},enabled=true,fail=false,reduced=false,carta=false}={}){
  const ctx=await browser.newContext({viewport,reducedMotion:reduced?'reduce':'no-preference',isMobile:viewport.width<600,hasTouch:viewport.width<600});
  const page=await ctx.newPage(),errors=[],requests=[],statusCalls=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept().catch(()=>{}));
  const vuelo=new Map();page.on('request',r=>vuelo.set(r,Date.now()));for(const x of ['requestfinished','requestfailed'])page.on(x,r=>vuelo.delete(r));page.enVuelo=()=>[...vuelo].map(([r,t])=>`${r.url().split('/').pop()} ${Math.round((Date.now()-t)/1000)} s`);
  page.on('request',r=>requests.push(new URL(r.url()).pathname.replace(/^\//,'')));
  await ctx.route('**/api/quotes',route=>{
    const body=JSON.parse(route.request().postData()||'{}');statusCalls.push(body.action);
    if(fail)return route.fulfill({status:500,body:'x'});
    /* las otras acciones dormidas (M04, M13, servicios) quedan apagadas */
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:body.action==='heroes-status'?enabled:body.action==='carta-pop-status'?carta:false})});
  });
  return {ctx,page,errors,requests,statusCalls};
}
async function boot(page){
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:60000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});
}
const cfg=(page,k)=>page.evaluate(k=>window.RestaurantStudioConfig.get(k),k);
const setHero=(page,v)=>page.evaluate(v=>window.RestaurantStudioConfig.set('modules.heroPortada',v),v);
async function openStudioTab(page){
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForFunction(()=>document.documentElement.dataset.heroStudio==='ready',null,{timeout:30000});
  await page.evaluate(()=>window.RestaurantHeroStudio.show());
  await page.waitForFunction(()=>!document.querySelector('.hs-panel').hidden,null,{timeout:10000});
  /* el cajón del Studio entra con una animación: se espera a que quede dentro de pantalla */
  await page.waitForFunction(()=>{const r=document.querySelector('#studio').getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1},null,{timeout:10000}).catch(()=>{});
  await sleep(400);
}
const publicHero=page=>page.evaluate(()=>{const s=document.querySelector('.hp-root .hw-hero');const h=document.querySelector('main .hero');
  return {hero:s?.dataset.hero||'',preset:s?.dataset.preset||'',ready:s?.dataset.ready==='1',classic:!!h&&h.getClientRects().length>0&&h.offsetHeight>0,h1:[...document.querySelectorAll('h1')].filter(n=>n.getClientRects().length).length,state:document.documentElement.dataset.heroPortada||''}});
const waitPublic=(page,key)=>page.waitForFunction(k=>{const s=document.querySelector('.hp-root .hw-hero');return s&&s.dataset.hero===k&&s.dataset.ready==='1'},key,{timeout:45000});
const noOverflow=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
/* lleva la portada a una fracción de su recorrido con el scroll real de la página y espera a que el progreso la siga
   (otros scripts de la web pueden mover el scroll al cargar: se reintenta) */
async function scrollHero(page,frac){
  return page.evaluate(async frac=>{const s=document.querySelector('.hp-root .hw-hero');
    for(let i=0;i<30;i++){scrollTo({top:s.getBoundingClientRect().top+scrollY+(s.offsetHeight-innerHeight)*frac,behavior:'instant'});
      await new Promise(r=>setTimeout(r,250));if(Math.abs(+s.dataset.progress-frac)<.04)break}
    await new Promise(r=>setTimeout(r,300));return +s.dataset.progress},frac);
}

/* 2 · catálogo */
if(part('catalogo')){
  const {ctx,page,errors}=await open();
  await page.goto(`${BASE}/hero-portada.html?hero=portal`);
  await page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:45000});
  const cat=await page.evaluate(()=>{const HP=window.HeroPortada;const walk=(o,out)=>{if(typeof o==='string'){if(o.startsWith('assets/'))out.push(o)}else if(o&&typeof o==='object')Object.values(o).forEach(v=>walk(v,out));return out};
    return HP.heroes.map(h=>({key:h.key,lote:h.lote,script:h.script,presets:(h.presets||[]).map(p=>p.id),thumbs:(h.presets||[{id:''}]).map(p=>h.thumb(p.id)),
      media:walk(HP.options(h.key,'',{}).opts.media,[])}))});
  await ok('catálogo · 19 heroes distintos, cada uno con su script de lote, miniatura y medios en el repo',()=>{
    assert.equal(cat.length,19);assert.equal(new Set(cat.map(h=>h.key)).size,19);
    for(const h of cat){
      assert.ok(fs.existsSync(path.join(ROOT,h.script)),h.script);
      for(const t of h.thumbs)assert.ok(fs.existsSync(path.join(ROOT,t)),t);
      for(const m of h.media)assert.ok(fs.existsSync(path.join(ROOT,m)),`${h.key}: ${m}`);
    }
    assert.deepEqual(cat.find(h=>h.key==='libro').presets,['milenario','abuela','grimorio']);
    assert.deepEqual([...new Set(cat.map(h=>h.lote))].sort(),[1,2,3,4,5,6]);
  });
  await ok('catálogo · las 21 miniaturas están en la biblioteca de la plataforma con su procedencia',()=>{
    const C=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','biblioteca','catalogo.json'),'utf8'));
    const files=(C.familias['motor-heroes-wow']||[]).map(x=>x.file).filter(f=>f.includes('/miniaturas/'));
    assert.equal(files.length,21);
    const P=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','heroes-wow','miniaturas','PROVENANCE.json'),'utf8'));
    assert.equal(Object.keys(P.piezas).length,21);
    assert.ok(cat.flatMap(h=>h.thumbs).every(t=>files.includes(t)));
  });
  assert.deepEqual(errors,[]);
  await ctx.close();
}

/* 3 · sin hero elegido no se pregunta ni se descarga nada */
if(part('apagado')){
  const {ctx,page,errors,requests,statusCalls}=await open();
  await boot(page);await sleep(1500);
  await ok('visitante sin hero elegido · no descarga hero-portada.js ni el motor, ni pregunta al servidor',async()=>{
    assert.ok(!requests.some(r=>/^hero-|^heroes-wow/.test(r)),requests.filter(r=>/hero/.test(r)).join(' '));
    assert.deepEqual(statusCalls,[]);
    assert.equal((await publicHero(page)).classic,true);
  });
  assert.deepEqual(errors,[]);
  await ctx.close();
}

/* 3 · apagado (enabled:false y error del servidor) con un hero guardado */
if(part('apagado'))for(const mode of ['apagado','error']){
  const {ctx,page,errors,requests}=await open({enabled:false,fail:mode==='error'});
  await boot(page);
  await setHero(page,{hero:'catedral',preset:''});
  await page.waitForFunction(()=>document.documentElement.dataset.heroPortada==='asleep',null,{timeout:20000});
  await page.evaluate(()=>document.querySelector('.studio-open').click());await sleep(2500);
  await ok(`${mode} · con hero guardado la portada es la de siempre, sin motor y sin pestaña en el Studio`,async()=>{
    const s=await publicHero(page);
    assert.equal(s.hero,'');assert.equal(s.classic,true);
    assert.ok(!requests.some(r=>LOTE_FILES.includes(r)||r==='hero-studio.js'),requests.filter(r=>/hero/.test(r)).join(' '));
    assert.equal(await page.locator('#studio .studio-nav [data-panel="hero-portada"]').count(),0);
  });
  if(mode==='apagado')await ok('apagado · sin errores de consola',()=>assert.deepEqual(errors,[]));
  await ctx.close();
}

/* 4–8 · encendido a 1440 */
if(part('encendido')){
  const {ctx,page,errors,requests}=await open();
  await boot(page);
  await openStudioTab(page);
  await page.waitForFunction(()=>[...document.querySelectorAll('.hs-card img')].slice(0,8).every(i=>i.complete&&i.naturalWidth>0),null,{timeout:20000}).catch(()=>{});
  const grid=await page.evaluate(()=>({n:document.querySelectorAll('.hs-panel [data-hs-hero]').length,
    keys:[...document.querySelectorAll('.hs-panel [data-hs-hero]')].map(c=>c.dataset.hsHero),
    names:[...document.querySelectorAll('.hs-panel .hs-name')].map(n=>n.textContent),
    thumbs:[...document.querySelectorAll('.hs-panel .hs-thumb')].map(i=>new URL(i.src).pathname),
    presets:[...document.querySelectorAll('[data-hs-hero="libro"] [data-hs-preset]')].map(b=>b.textContent),
    current:document.querySelector('[data-hs-current]')?.dataset.hsCurrent}));
  await ok('selector · lista los 19 heroes con miniatura y nombre; el Libro con Milenario, Abuela y Grimorio',()=>{
    assert.equal(grid.n,19);assert.equal(new Set(grid.keys).size,19);
    assert.ok(grid.names.includes('Fire Cathedral')&&grid.names.includes('Secret Recipe Book'));
    assert.ok(grid.thumbs.every(t=>t.startsWith('/assets/heroes-wow/miniaturas/')));
    assert.deepEqual(grid.presets,['Milenario','Abuela','Grimorio']);
    assert.equal(grid.current,'none');
  });
  const loaded=await page.evaluate(()=>[...document.querySelectorAll('.hs-panel .hs-thumb')].slice(0,8).every(i=>i.complete&&i.naturalWidth>0));
  await ok('selector · las miniaturas cargan',()=>assert.ok(loaded));
  await page.screenshot({path:path.join(SHOTS,'01-selector-1440.png')});
  await page.locator('#studio-scroll .hs-grid').screenshot({path:path.join(SHOTS,'01b-selector-rejilla.png')});

  /* elegir Fire Cathedral */
  await page.locator('[data-hs-hero="catedral"] .hs-pick').click();
  await ok('elegir · guarda modules.heroPortada en el proyecto',async()=>assert.deepEqual(await cfg(page,'modules.heroPortada'),{hero:'catedral',preset:''}));
  const frame=()=>page.frameLocator('.hs-stage iframe');
  await page.waitForFunction(()=>{const f=document.querySelector('.hs-stage iframe');const d=f?.contentDocument;return d?.documentElement?.dataset.heroesReady==='1'&&d.querySelector('.hw-hero')?.dataset.hero==='catedral'},null,{timeout:45000});
  await ok('previa · monta Fire Cathedral con el nombre del local',async()=>{
    const k=await frame().locator('.hw-beat .hw-kicker').allTextContents();
    assert.ok(k.includes(await cfg(page,'brand.name')),k.join(' | '));
  });
  await page.evaluate(()=>window.RestaurantHeroStudio.scrub(.85));await sleep(600);
  await page.locator('.hs-panel .hs-preview').screenshot({path:path.join(SHOTS,'02-previa-catedral.png')});
  const rep=await page.evaluate(()=>({demo:document.querySelector('.hs-report').dataset.demo,text:document.querySelector('.hs-report').textContent}));
  await ok('previa · con la carta de LÚMINA (sin fotos de la biblioteca) usa la demo y lo dice',()=>{
    assert.equal(rep.demo,'1');assert.match(rep.text,/no tiene fotos de la biblioteca/);
  });

  /* la portada pública lo monta en directo (servidor encendido) */
  await waitPublic(page,'catedral');
  await ok('pública · encendida, monta el hero elegido y oculta (sin borrar) la portada de siempre',async()=>{
    const s=await publicHero(page);assert.equal(s.hero,'catedral');assert.equal(s.classic,false);assert.equal(s.h1,1,'un solo h1');
    assert.equal(await page.locator('main .hero').count(),1);
  });

  /* Libro · Abuela */
  await page.locator('[data-hs-hero="libro"] [data-hs-preset="abuela"]').click();
  await ok('presets · el Libro guarda su piel',async()=>assert.deepEqual(await cfg(page,'modules.heroPortada'),{hero:'libro',preset:'abuela'}));
  await page.waitForFunction(()=>{const d=document.querySelector('.hs-stage iframe')?.contentDocument;const s=d?.querySelector('.hw-hero');return d?.documentElement?.dataset.heroesReady==='1'&&s?.dataset.hero==='libro'&&s.dataset.preset==='abuela'},null,{timeout:45000});
  await ok('previa · monta el Libro con la piel Abuela',async()=>assert.equal(await frame().locator('.hw-hero').getAttribute('data-preset'),'abuela'));
  await page.evaluate(()=>window.RestaurantHeroStudio.scrub(.6));await sleep(600);
  await page.locator('.hs-panel .hs-preview').screenshot({path:path.join(SHOTS,'03-previa-libro-abuela.png')});
  await page.evaluate(()=>{document.querySelector('#studio-scroll').scrollTop=0});await sleep(300);
  await page.screenshot({path:path.join(SHOTS,'03b-studio-libro-abuela-1440.png')});
  await page.locator('[data-hs-view="mobile"]').click();
  await page.waitForFunction(()=>document.querySelector('.hs-stage iframe')?.contentDocument?.documentElement?.dataset.heroesReady==='1',null,{timeout:45000});
  await page.evaluate(()=>window.RestaurantHeroStudio.scrub(.6));await sleep(600);
  await page.locator('.hs-panel .hs-preview').screenshot({path:path.join(SHOTS,'04-previa-libro-abuela-movil.png')});

  /* 5 · guarda y recarga */
  await page.evaluate(()=>window.RestaurantStudioConfig.flush());
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});
  await ok('recarga · la elección sigue guardada',async()=>assert.deepEqual(await cfg(page,'modules.heroPortada'),{hero:'libro',preset:'abuela'}));
  await waitPublic(page,'libro');
  await ok('recarga · la portada pública monta el Libro · Abuela',async()=>{const s=await publicHero(page);assert.equal(s.preset,'abuela');assert.equal(s.classic,false)});
  /* scroll real: el progreso sigue a la página */
  const p50=await scrollHero(page,.5);
  const sc=await page.evaluate(p=>({p,top:document.querySelector('.hp-root .hw-sticky').getBoundingClientRect().top}),p50);
  await ok('pública · avanza con el scroll real y la escena queda fija',()=>{assert.ok(sc.p>.35&&sc.p<.65,String(sc.p));assert.ok(Math.abs(sc.top)<2,String(sc.top))});
  await page.screenshot({path:path.join(SHOTS,'05-publica-libro-abuela-1440.png')});
  await page.evaluate(()=>scrollTo(0,0));

  /* 8 · Portada de siempre */
  await openStudioTab(page);
  await page.locator('[data-hs-off]').click();
  await page.waitForFunction(()=>!document.querySelector('.hp-root'),null,{timeout:15000});
  await ok('«Portada de siempre» · lo quita y la portada vuelve',async()=>{
    assert.deepEqual(await cfg(page,'modules.heroPortada'),{hero:null});
    assert.equal((await publicHero(page)).classic,true);
  });
  /* el proyecto llega (o se deshace) con el panel ya abierto */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.heroPortada',{hero:'oceano',preset:''}));
  await ok('panel abierto · si el proyecto cambia por otro lado, enseña el hero que de verdad está puesto',async()=>{
    await page.waitForFunction(()=>document.querySelector('[data-hs-current]')?.dataset.hsCurrent==='oceano'&&document.querySelectorAll('.hs-preview iframe').length===1,null,{timeout:8000});
    assert.equal(await page.locator('.hs-panel [data-selected="1"]').getAttribute('data-hs-hero'),'oceano');
  });
  await ok('1440 · sin desbordes ni errores de consola',async()=>{assert.ok(await noOverflow(page));assert.deepEqual(errors,[])});
  await ctx.close();
}

/* 6 · rendimiento: solo el motor y el script del lote elegido; 7 · adaptación con la carta de un DEMO */
if(part('adaptacion')){
  const {ctx,page,errors,requests}=await open();
  await boot(page);
  const brasa=JSON.parse(fs.readFileSync(path.join(ROOT,'presets','demo','DEMO-BRASA.json'),'utf8')).config;
  await page.evaluate(d=>{const C=window.RestaurantStudioConfig;C.patch({'brand.name':'Asador DEMO','dishes':d})},brasa.dishes);
  const meat=brasa.dishes.find(d=>/assets\/biblioteca\/carnes\//.test(d.image||''));
  await setHero(page,{hero:'catedral',preset:''});
  await waitPublic(page,'catedral');
  await ok('rendimiento · solo heroes-wow.js y heroes-wow-lote2.js, no los otros lotes',()=>{
    const got=LOTE_FILES.filter(f=>requests.includes(f));
    assert.deepEqual(got,['heroes-wow.js','heroes-wow-lote2.js']);
  });
  await ok('adaptación · el plato servido es una foto de la carta del local (carnes) y el nombre es el suyo',async()=>{
    assert.ok(meat,'DEMO-BRASA tiene una carne de la biblioteca');
    assert.ok(requests.includes(meat.image),meat.image);
    assert.ok(!requests.includes('assets/biblioteca/carnes/chuleton-brasa.webp')||meat.image==='assets/biblioteca/carnes/chuleton-brasa.webp');
    const k=await page.locator('.hp-root .hw-kicker').allTextContents();assert.ok(k.includes('Asador DEMO'),k.join(' | '));
    const r=await page.evaluate(()=>window.HeroPortada.options('catedral','',window.RestaurantStudioConfig.snapshot()).report);
    assert.ok(r.adapted.some(t=>t.includes(meat.name)),r.adapted.join(' | '));
  });
  await ok('Libro · la receta es la del plato que se sirve, con lo que dice la carta y nada inventado',async()=>{
    const r=await page.evaluate(d=>{
      const o=(p,dishes)=>window.HeroPortada.options('libro',p,{brand:{name:'Asador DEMO'},dishes});
      const own=o('milenario',[d]),off=o('milenario',[{...d,enabled:false}]),bare=o('abuela',[{id:'x',name:'Croquetas de la casa',short:'Croquetas de la casa.',image:'assets/biblioteca/tapas/croquetas-jamon.webp'}]);
      return {own:own.opts.media.libro,ownDemo:own.report.demo,off:off.opts.media.libro.recipe,offDemo:off.report.demo,bare:bare.opts.media.libro.recipe}},
      {...meat,short:'Asado a fuego lento.',ingredients:'Romero y ajo'});
    assert.equal(r.own.recipe.title,meat.name);assert.equal(r.own.presets.milenario.dish,meat.image);
    assert.deepEqual(r.own.recipe.body.slice(0,2),['Asado a fuego lento.','Romero y ajo']);assert.equal(r.own.recipe.note,undefined);
    assert.ok(!r.ownDemo.some(t=>/Receta de demo/.test(t)));
    assert.equal(r.off,undefined,'un plato apagado no se usa');assert.ok(r.offDemo.some(t=>/Receta de demo/.test(t)));
    assert.deepEqual(r.bare,{title:'Croquetas de la casa',body:[]},'sin descripción, solo el nombre');
  });
  await ok('adaptación · la escena que no se adapta lo dice (Burger Big Bang)',async()=>{
    const r=await page.evaluate(()=>window.HeroPortada.options('bigbang','',window.RestaurantStudioConfig.snapshot()).report);
    assert.equal(r.usesDemo,true);assert.ok(r.demo.some(t=>/no se adapta/.test(t)));
  });
  await scrollHero(page,.9);
  await page.screenshot({path:path.join(SHOTS,'06-publica-catedral-asador-1440.png')});
  /* cambia a Living Aquarium: se descarga además solo el lote 6 */
  await setHero(page,{hero:'acuario',preset:''});
  await waitPublic(page,'acuario');
  await ok('cambio de hero · se añade solo heroes-wow-lote6.js',()=>assert.deepEqual(LOTE_FILES.filter(f=>requests.includes(f)),['heroes-wow.js','heroes-wow-lote2.js','heroes-wow-lote6.js']));
  await ok('adaptación · el acuario sirve un pescado de la carta del local',async()=>{
    const r=await page.evaluate(()=>window.HeroPortada.options('acuario','',window.RestaurantStudioConfig.snapshot()).report);
    assert.ok(r.adapted.some(t=>/Plato servido/.test(t)),r.adapted.join(' | '));
  });
  assert.deepEqual(errors,[]);
  await ctx.close();
}

/* 11 · personaliza tu portada: reglas, textos en directo, platos, fotos, botones y datos */
if(part('personaliza')){
  const {default:HZ}=await import('../hero-personaliza.js');
  await ok('personaliza · lo guardado se sanea y los textos de partida no afirman nada que el local no haya dicho',()=>{
    const c=HZ.clean('acuario',{acuario:{texts:{0:{title:'  Hola   mar ',text:'x'.repeat(300)},9:{title:'no'},1:{title:7,otro:'z'}},cta:['reservar','reservar','javascript:1','llegar'],labels:{reservar:'x'.repeat(60),malo:'z'},dish:'a',photos:{sala:'propia'},origin:['Dorada','',null,{}],word:'MAR',recipe:{note:'n'}}});
    assert.equal(c.texts[0].title,'Hola mar');assert.equal(c.texts[0].text.length,110);assert.deepEqual(c.texts[1],{title:'7'});assert.equal(c.texts[9],undefined);
    assert.deepEqual(c.cta,['reservar','llegar']);assert.equal(c.labels.reservar.length,24);assert.equal(c.labels.malo,undefined);
    assert.deepEqual(c.origin,['Dorada','','','']);for(const k of ['photos','word','recipe'])assert.equal(c[k],undefined,k+' no es del acuario');
    assert.deepEqual(HZ.clean('portal',{portal:'x'}),{});assert.deepEqual(HZ.clean('portal',null),{});
    assert.equal(HZ.clean('liquido',{liquido:{word:'dos palabras'}}).word,undefined);assert.equal(HZ.clean('liquido',{liquido:{word:'tinto'}}).word,'TINTO');
  });
  await ok('personaliza · elegir o quitar la animación desde el Studio móvil no borra lo personalizado',async()=>{
    const {default:D}=await import('../studio-movil-datos.js'),custom={catedral:{texts:{0:{title:'Leña'}}}},s={modules:{heroPortada:{hero:'catedral',preset:'',custom}}};
    D.apply(s,{k:'hero',v:{hero:'libro',preset:'abuela'}});assert.deepEqual(s.modules.heroPortada,{hero:'libro',preset:'abuela',custom});
    D.apply(s,{k:'hero',v:{hero:'',preset:''}});assert.deepEqual(s.modules.heroPortada,{hero:null,custom});
    const plain={modules:{}};D.apply(plain,{k:'hero',v:{hero:'portal',preset:''}});assert.deepEqual(plain.modules.heroPortada,{hero:'portal',preset:''});
  });
  {
    const {ctx,page,errors}=await open({viewport:{width:360,height:640}});
    await page.goto(`${BASE}/hero-portada.html?hero=portal`);
    await page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:45000});
    const out=[],base=[];
    for(const key of await page.evaluate(()=>window.HeroPortada.heroes.map(h=>h.key))){
      const r=await page.evaluate(async key=>{
        const HP=window.HeroPortada,Z=window.HeroPersonaliza,main=document.getElementById('hw'),W=(n,a='Mesa ')=>a.repeat(40).slice(0,n-1)+'x';
        const go=async custom=>{window.heroPreview.instance.destroy();const m=await HP.mountInto(main,key,'',{brand:{name:'Casa Ensayo'},dishes:[],modules:{order:{enabled:true},heroPortada:{custom}}});window.heroPreview=m;return m};
        const m0=await go({}),plain=[...m0.section.querySelectorAll('.hw-beat')].map(b=>b.textContent).join(' | '),origin=m0.opts.media[key]?.origin;
        const t=Object.fromEntries([0,1,2,3].map(i=>[i,{kicker:W(Z.MAX.kicker),title:W(Z.MAX.title),text:W(Z.MAX.text)}]));
        const m=await go({[key]:{texts:t,cta:['carta','reservar','pedido'],labels:{carta:W(24),reservar:W(24),pedido:W(24)}}}),bad=[];
        const beats=[...m.section.querySelectorAll('.hw-beat')];
        for(let i=0;i<beats.length;i++){const b=m.instance.original[i];m.instance.paintAt(i===beats.length-1?1:(Math.max(0,b.from)+Math.min(1,b.to))/2,1);
          for(const n of beats[i].querySelectorAll('.hw-kicker,.hw-title,.hw-text,.hw-cta a')){const q=n.getBoundingClientRect();if(q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1)bad.push(`${i}:${n.className||'boton'} ${Math.round(q.top)}-${Math.round(q.bottom)}`)}}
        return {key,plain,origin,bad,wide:document.documentElement.scrollWidth};
      },key);
      base.push(r);if(r.bad.length||r.wide>361)out.push(`${r.key} ${r.wide} ${r.bad.join(', ')}`);
      if(['catedral','acuario','libro'].includes(key))await page.screenshot({path:path.join(SHOTS,`12-textos-largos-${key}-360.png`)});
    }
    await ok('personaliza · los 19 con los textos y botones más largos caben en 360×640',()=>assert.deepEqual(out,[]));
    await ok('personaliza · sin tocar nada, los 19 callan lo que el local no ha dicho y la etiqueta de origen no sale',()=>{
      assert.equal(base.length,19);
      for(const r of base)assert.ok(!/lonja|km\b|kilómetro|productor|obrador|terraza|esta mañana|de hoy al|06:40|sin vernos/i.test(r.plain),`${r.key}: ${r.plain}`);
      assert.deepEqual(base.find(r=>r.key==='acuario').origin,[]);assert.deepEqual(base.find(r=>r.key==='huerta').origin,[]);
      assert.deepEqual(errors,[]);
    });
    await ctx.close();
  }
  const {ctx,page,errors}=await open();
  await boot(page);
  const dishes=['DEMO-BRASA','DEMO-BODEGA'].flatMap(f=>JSON.parse(fs.readFileSync(path.join(ROOT,'presets','demo',f+'.json'),'utf8')).config.dishes).filter((d,i,l)=>l.findIndex(x=>x.id===d.id)===i&&/^assets\/biblioteca\//.test(d.image||'')).slice(0,12);
  await page.evaluate(d=>window.RestaurantStudioConfig.patch({'brand.name':'Asador DEMO','dishes':d}),dishes);
  await setHero(page,{hero:'catedral',preset:''});await waitPublic(page,'catedral');
  await openStudioTab(page);
  const F=k=>page.locator(`.hs-form [data-hs="${k}"]`),group=async id=>{const d=page.locator(`.hs-form [data-hs-group="${id}"]`);if(!await d.evaluate(n=>n.open))await d.locator('summary').click();return d};
  const custom=k=>cfg(page,'modules.heroPortada').then(v=>v.custom?.[k]);
  const framed=(fn,arg)=>page.waitForFunction(({fn,arg})=>{const w=document.querySelector('.hs-stage iframe')?.contentWindow;return !!w?.heroPreview?.instance&&new Function('w','arg','return ('+fn+')(w,arg)')(w,arg)},{fn:String(fn),arg},{timeout:45000}).catch(async e=>{   /* si no llega, que diga en qué estaba: un «Timeout» solo no enseña nada */
    const estado=await page.evaluate(()=>{const f=document.querySelector('.hs-stage iframe'),w=f?.contentWindow,b=f?.getBoundingClientRect(),m=w?.heroPreview;return {elegido:window.RestaurantStudioConfig.get('modules.heroPortada'),caja:b&&[b.x,b.y,b.width,b.height].map(Math.round),marcados:document.querySelectorAll('.hs-form [data-hs^="dish."]:checked').length,pagina:w?.document.readyState,html:{...w?.document.documentElement.dataset},hero:m?.section?.dataset?.hero,montado:!!m?.instance,platos:m?.opts?.media?.dishes?.length,recursos:w?.performance.getEntriesByType('resource').slice(-4).map(r=>r.name.split('/').pop()+' '+Math.round(r.duration))}}).catch(x=>String(x));
    throw new Error(`${e.message} · ${JSON.stringify(estado)} · en vuelo: ${JSON.stringify(page.enVuelo().slice(-12))} · ${JSON.stringify(errors)}`)});
  await F('t.0.title').waitFor({timeout:45000});
  await ok('textos · cada campo enseña el original y, al escribir, cambia en la vista previa sin guardar ni volver a cargar',async()=>{
    assert.match(await F('t.0.kicker').getAttribute('placeholder'),/Asador DEMO/);
    await page.evaluate(()=>{document.querySelector('.hs-stage iframe').contentWindow.sigue=1});
    await F('t.0.title').focus();await F('t.0.title').pressSequentially('Leña y tiempo');
    await framed(w=>w.sigue===1&&w.document.querySelector('.hw-beat[data-i="0"] .hw-title').textContent==='Leña y tiempo');
    assert.equal(await custom('catedral'),undefined);
  });
  await ok('textos · al salir del campo se guarda y la portada pública lo lleva sin volver a montarse',async()=>{
    await page.evaluate(()=>{document.querySelector('.hp-root .hw-hero').sigue=1});
    await F('t.0.title').press('Tab');
    assert.deepEqual(await custom('catedral'),{texts:{0:{title:'Leña y tiempo'}}});
    await page.waitForFunction(()=>{const s=document.querySelector('.hp-root .hw-hero');return s.sigue===1&&s.querySelector('.hw-title').textContent==='Leña y tiempo'},null,{timeout:10000});
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.hs),'t.0.text','el foco sigue su camino');
    /* al bajar por el formulario la vista previa sigue a la vista y el campo no queda debajo */
    await F('t.2.title').focus();await sleep(400);
    const v=await page.evaluate(()=>{const s=document.querySelector('.hs-stage').getBoundingClientRect(),i=document.activeElement.getBoundingClientRect(),b=document.querySelector('#studio-scroll').getBoundingClientRect();return [s.top>=b.top-1,i.top>=s.bottom-1,i.bottom<=b.bottom+1]});
    assert.deepEqual(v,[true,true,true]);
  });
  await ok('textos · llevan texto, no código',async()=>{
    await F('t.0.text').fill('<img src=x onerror=alert(1)>');await F('t.0.text').press('Tab');
    await page.waitForFunction(()=>document.querySelector('.hp-root .hw-beat .hw-text').textContent.startsWith('<img')&&!document.querySelector('.hp-root .hw-beat img'),null,{timeout:10000});
  });
  await page.locator('#studio-scroll').evaluate(n=>{n.scrollTop=n.querySelector('.hs-form').offsetTop-90});await sleep(300);
  await page.screenshot({path:path.join(SHOTS,'10-personaliza-1440.png')});
  await ok('textos · «Volver al original» los deja como estaban',async()=>{
    await page.locator('[data-hs-reset="textos"]').click();assert.equal(await custom('catedral'),undefined);assert.equal(await F('t.0.title').inputValue(),'');
    assert.deepEqual(await cfg(page,'modules.heroPortada'),{hero:'catedral',preset:''});
  });
  await ok('plato · el dueño elige el que se sirve',async()=>{
    await group('platos');const d=dishes.filter(x=>!/chuleton/.test(x.image)).at(-1);await F('dish').selectOption(d.id);
    assert.deepEqual(await custom('catedral'),{dish:d.id});
    await framed((w,src)=>w.heroPreview.opts.media.catedral.dish===src,d.image);
    assert.ok((await page.locator('.hs-report').textContent()).includes(d.name));
  });
  await ok('botones · de uno a tres, con su texto; el pedido, solo con los pedidos encendidos',async()=>{
    await group('botones');assert.equal(await F('cta.pedido').isDisabled(),true);
    await F('cta.carta').uncheck();await F('cta.llegar').check();await F('label.reservar').fill('Guardar mesa');await F('label.reservar').press('Tab');
    assert.deepEqual((await custom('catedral')).cta,['reservar','llegar']);
    await F('cta.llegar').uncheck();await F('cta.reservar').click();assert.equal(await F('cta.reservar').isChecked(),true,'el último no se quita');
    await page.waitForFunction(()=>{const a=[...document.querySelectorAll('.hp-root .hw-cta a')];return a.length===1&&a[0].textContent==='Guardar mesa'&&a[0].classList.contains('reserve-open')},null,{timeout:45000});
  });
  await ok('cambiar de hero no borra lo del otro, y deshacer vuelve a pintar el formulario',async()=>{
    await page.locator('[data-hs-hero="acuario"] .hs-pick').click();const v=await cfg(page,'modules.heroPortada');assert.equal(v.hero,'acuario');assert.deepEqual(v.custom.catedral.cta,['reservar']);
    await page.evaluate(()=>document.getElementById('undo-btn').click());
    await page.waitForFunction(()=>document.querySelector('[data-hs-current]')?.dataset.hsCurrent==='catedral'&&document.querySelector('.hs-form [data-hs="label.reservar"]')?.value==='Guardar mesa',null,{timeout:20000});
    await page.locator('[data-hs-hero="acuario"] .hs-pick').click();
  });
  await ok('origen · sale solo lo que el dueño escribe',async()=>{
    await framed(w=>w.heroPreview.section.dataset.hero==='acuario');await group('datos');
    await F('origin.0').fill('Lubina salvaje');await F('origin.0').press('Tab');await F('origin.2').fill('Lonja de Ensayo');await F('origin.2').press('Tab');
    assert.deepEqual((await custom('acuario')).origin,['Lubina salvaje','','Lonja de Ensayo','']);
    await framed(w=>w.heroPreview.opts.media.acuario.origin[0]==='Lubina salvaje');
    await page.evaluate(()=>window.RestaurantHeroStudio.scrub(1));await sleep(700);
    await page.locator('.hs-panel .hs-preview').screenshot({path:path.join(SHOTS,'11-origen-acuario.png')});
  });
  await ok('banquete · se marcan los platos; con menos de los que hacen falta se dice y sale la demo',async()=>{
    await page.locator('[data-hs-hero="banquete"] .hs-pick').click();await framed(w=>w.heroPreview.section.dataset.hero==='banquete');
    /* el formulario se vuelve a pintar cuando llegan los textos de la animación. Si pasa a mitad de un clic, Playwright no ve el cambio en la casilla vieja y quita otro plato (29/12): se espera a que esté entero */
    await F('t.0.title').waitFor({state:'attached',timeout:45000});await group('platos');
    const on=page.locator('.hs-form [data-hs^="dish."]:checked'),n=await on.count();assert.equal(n,8);
    for(let i=0;i<4;i++)await on.first().uncheck();
    assert.match(await page.locator('.hs-form [data-hs-group="platos"] [role=status]').textContent(),/Hacen falta 5/);
    assert.match(await page.locator('.hs-report').textContent(),/Platos de demo/);
    await page.locator('.hs-form [data-hs^="dish."]:not(:checked)').first().check();
    await framed(w=>w.heroPreview.opts.media.dishes.length===5);
  });
  await ok('vista previa · si una petición se queda colgada, se vuelve a pedir sola y sale con lo último',async()=>{
    let colgadas=0;const cuelga=r=>{if(colgadas)return r.fallback();colgadas++};
    await ctx.route('**/hero-portada.js',cuelga);
    await page.locator('.hs-form [data-hs^="dish."]:not(:checked)').first().check();
    await framed(w=>w.heroPreview.opts.media.dishes.length===6);assert.equal(colgadas,1,'la primera se quedó colgada');
    await ctx.unroute('**/hero-portada.js',cuelga);
    await page.locator('.hs-form [data-hs^="dish."]:checked').first().uncheck();await framed(w=>w.heroPreview.opts.media.dishes.length===5);
  });
  await ok('banquete · se monta aunque el navegador no llegue a preparar las fotos (marco que no se está pintando)',async()=>{
    const s=await ctx.addInitScript(()=>{if(window!==parent)HTMLImageElement.prototype.decode=()=>new Promise(()=>{})});
    await page.locator('.hs-form [data-hs^="dish."]:not(:checked)').first().check();await framed(w=>w.heroPreview.opts.media.dishes.length===6);
    assert.equal(await page.evaluate(()=>String(document.querySelector('.hs-stage iframe').contentWindow.HTMLImageElement.prototype.decode).includes('Promise')),true,'el decode() colgado estaba puesto');
    await page.locator('.hs-form [data-hs^="dish."]:checked').first().uncheck();await framed(w=>w.heroPreview.opts.media.dishes.length===5);
  });
  await ok('fotos · la sala del fondo puede ser la de Media, y se dice si es de la plantilla',async()=>{
    await group('fotos');await F('photo.sala').selectOption('atmosphere');
    const src=await page.evaluate(()=>window.HeroPersonaliza.photosOf(window.RestaurantStudioConfig.snapshot(),'sala').find(x=>x.id==='atmosphere'));
    assert.match(src.name,/de la plantilla/);await framed((w,s)=>w.heroPreview.opts.media.sala===s,src.src);
    assert.equal(await page.locator('.hs-form input[type=file]').count(),0,'sin sesión no se sube');
  });
  await ok('libro · la receta se puede escribir a mano sobre la de la carta',async()=>{
    await page.locator('[data-hs-hero="libro"] .hs-pick').click();await framed(w=>w.heroPreview.section.dataset.hero==='libro');await group('platos');
    await F('dish').selectOption(dishes[0].id);await F('recipe.body').fill('Sal gorda.\nMucha brasa.');await F('recipe.body').press('Tab');await F('recipe.note').fill('Sin prisa.');await F('recipe.note').press('Tab');
    await framed((w,n)=>{const r=w.heroPreview.opts.media.libro.recipe;return r.title===n&&r.body.join('|')==='Sal gorda.|Mucha brasa.'&&r.note==='Sin prisa.'},dishes[0].name.replace(/\s+/g,' ').trim());
  });
  await ok('«Portada de siempre» la quita y guarda lo personalizado; al recargar sigue ahí',async()=>{
    await page.locator('[data-hs-off]').click();const v=await cfg(page,'modules.heroPortada');assert.equal(v.hero,null);assert.deepEqual(Object.keys(v.custom).sort(),['acuario','banquete','catedral','libro']);
    assert.equal(await page.locator('.hs-form').isHidden(),true);
    await page.evaluate(()=>window.RestaurantStudioConfig.flush());await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:45000});assert.deepEqual((await cfg(page,'modules.heroPortada')).custom,v.custom);
  });
  await ok('personaliza · sin desbordes ni errores de consola',async()=>{assert.ok(await noOverflow(page));assert.deepEqual(errors,[])});
  await ctx.close();
}

/* 9 · móvil 390 */
if(part('movil')){
  const {ctx,page,errors}=await open({viewport:{width:390,height:844}});
  await boot(page);
  await setHero(page,{hero:'acuario',preset:''});
  await waitPublic(page,'acuario');
  await scrollHero(page,1);
  const m=await page.evaluate(async()=>{const s=document.querySelector('.hp-root .hw-hero');
    const beat=[...s.querySelectorAll('.hw-beat')].find(b=>+b.style.opacity>.9);const r=beat?.getBoundingClientRect();
    const cta=[...s.querySelectorAll('.hw-cta a')].map(a=>a.getBoundingClientRect()).filter(x=>x.width>0);
    return {beat:!!beat,inside:!!r&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight,cta:cta.length,ctaInside:cta.every(x=>x.right<=innerWidth+1&&x.bottom<=innerHeight)}});
  await ok('390 · la portada monta el acuario, sin desbordes y con el texto final dentro de pantalla',async()=>{
    assert.ok(await noOverflow(page));assert.ok(m.beat&&m.inside,JSON.stringify(m));assert.ok(m.cta>=2&&m.ctaInside,JSON.stringify(m));
  });
  await page.screenshot({path:path.join(SHOTS,'07-publica-acuario-390.png')});
  await page.evaluate(()=>scrollTo(0,0));
  await openStudioTab(page);
  await ok('390 · el selector del Studio enseña las 19 tarjetas',async()=>assert.equal(await page.locator('.hs-panel [data-hs-hero]').count(),19));
  await page.screenshot({path:path.join(SHOTS,'08-selector-390.png')});
  await page.locator('.hs-form [data-hs="t.1.title"]').waitFor({timeout:45000});await page.locator('.hs-form [data-hs="t.1.title"]').focus();await sleep(700);
  await ok('390 · el formulario cabe a lo ancho y la vista previa sigue a la vista al escribir',async()=>{
    const v=await page.evaluate(()=>{const s=document.querySelector('.hs-stage').getBoundingClientRect(),i=document.activeElement.getBoundingClientRect(),b=document.querySelector('#studio-scroll');return [s.top>=b.getBoundingClientRect().top-1,i.top>=s.bottom-1,b.scrollWidth<=b.clientWidth+1,i.height>=42]});
    assert.deepEqual(v,[true,true,true,true]);
  });
  await page.screenshot({path:path.join(SHOTS,'08b-personaliza-390.png')});
  await ok('390 · sin errores de consola',()=>assert.deepEqual(errors,[]));
  await ctx.close();
}

/* 9 · movimiento reducido */
if(part('reducido')){
  const {ctx,page,errors}=await open({reduced:true});
  await boot(page);
  await setHero(page,{hero:'huerta',preset:''});
  await waitPublic(page,'huerta');
  const r=await page.evaluate(()=>{const s=document.querySelector('.hp-root .hw-hero');const last=[...s.querySelectorAll('.hw-beat')].pop();
    return {h:s.offsetHeight,ih:innerHeight,p:s.dataset.progress,op:+last.style.opacity,cta:last.querySelectorAll('.hw-cta a').length}});
  await ok('movimiento reducido · versión estática: una pantalla, composición final y su llamada a la acción',()=>{
    assert.ok(Math.abs(r.h-r.ih)<=2,JSON.stringify(r));assert.equal(r.p,'1.000');assert.ok(r.op>.99&&r.cta>=2,JSON.stringify(r));
  });
  await page.screenshot({path:path.join(SHOTS,'09-publica-huerta-reducido.png')});
  assert.deepEqual(errors,[]);
  await ctx.close();
}

/* 10 · hero y Carta Viva a la vez, en móvil y escritorio: los dos módulos se cargan desde el mismo guard */
if(part('carta'))for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const w=viewport.width,{ctx,page,errors}=await open({viewport,carta:true});
  await boot(page);
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cartaPop',{enabled:true,skin:'gourmet'}));
  await setHero(page,{hero:'catedral',preset:''});
  await waitPublic(page,'catedral');
  await page.waitForFunction(()=>document.documentElement.dataset.cartaPop==='awake'&&!!document.querySelector('#carta-pop .cp-root'),null,{timeout:45000});
  await ok(`${w} · convive con Carta Viva: hero y carta montados, la portada y la carta de siempre ocultas, sin desbordes`,async()=>{
    const s=await page.evaluate(()=>({hero:document.querySelector('main .hero').getClientRects().length===0,carta:document.getElementById('signature').hidden,
      order:!!(document.querySelector('.hp-root').compareDocumentPosition(document.getElementById('carta-pop'))&Node.DOCUMENT_POSITION_FOLLOWING)}));
    assert.deepEqual(s,{hero:true,carta:true,order:true});assert.ok(await noOverflow(page));
  });
  await scrollHero(page,1);
  await page.locator('.hp-root .hw-cta a[href="#signature"]').last().click();
  await ok(`${w} · «Ver la carta» del hero lleva a Carta Viva`,async()=>{
    /* el desplazamiento es suave: se espera a que la página pare antes de medir dónde ha quedado la carta */
    const s=await page.evaluate(async()=>{let y=-1,quieta=0;for(let i=0;i<80&&quieta<5;i++){await new Promise(r=>setTimeout(r,100));quieta=scrollY===y?quieta+1:0;y=scrollY}
      return {quieta,top:document.getElementById('carta-pop').getBoundingClientRect().top,bar:document.querySelector('.topbar').getBoundingClientRect().top,hero:document.querySelector('.hp-root').getBoundingClientRect().bottom}});
    assert.ok(s.quieta>=5&&Math.abs(s.top)<viewport.height*.25,JSON.stringify(s));assert.ok(s.bar>=0&&s.bar<40&&s.hero<=1,JSON.stringify(s));
  });
  await page.screenshot({path:path.join(SHOTS,`10-hero-y-carta-${w}.png`)});
  await openStudioTab(page);
  await page.waitForFunction(()=>!!document.querySelector('#studio .cps'),null,{timeout:30000});
  await ok(`${w} · Studio: las dos pestañas, y cada una enseña solo su panel`,async()=>{
    const vis=()=>page.evaluate(()=>[...document.querySelectorAll('#studio .studio-panel')].filter(p=>!p.hidden).map(p=>p.classList.contains('hs-panel')?'hero':p.classList.contains('cps')?'carta':p.dataset.panel));
    assert.deepEqual(await vis(),['hero']);
    await page.evaluate(()=>window.RestaurantCartaPopStudio.show());assert.deepEqual(await vis(),['carta']);
    await page.evaluate(()=>window.RestaurantHeroStudio.show());assert.deepEqual(await vis(),['hero']);
  });
  await ok(`${w} · hero y Carta Viva juntos, sin errores de consola`,()=>assert.deepEqual(errors,[]));
  await ctx.close();
}

/* 11 · hero elegido y La Persiana (Momentos) a la vez: una sola portada, salvo que el local pida «dejar mi portada» */
if(part('persiana'))for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const w=viewport.width,{ctx,page,errors}=await open({viewport}),seen=()=>page.evaluate(()=>['#mo-persiana','.hp-root','main .hero'].map(q=>{const n=document.querySelector(q);return !!n&&n.getClientRects().length>0&&n.offsetHeight>0}));
  const momentos=v=>page.evaluate(v=>window.RestaurantStudioConfig.set('modules.momentos',v),v);
  await boot(page);
  await setHero(page,{hero:'catedral',preset:''});await waitPublic(page,'catedral');
  await momentos({persiana:{enabled:true}});
  await page.waitForFunction(()=>document.documentElement.dataset.momentosWeb==='awake'&&!!document.querySelector('#mo-persiana .mo-h'),null,{timeout:45000});
  await ok(`${w} · la persiana sustituye a la portada: ni el hero elegido ni la de siempre se ven`,async()=>{assert.deepEqual(await seen(),[true,false,false]);assert.ok(await noOverflow(page))});
  await momentos({persiana:{enabled:true,keepHero:true}});
  await page.waitForFunction(()=>!document.documentElement.dataset.moPortada,null,{timeout:20000});
  await ok(`${w} · con «dejar mi portada» se ven la persiana y, debajo, el hero elegido`,async()=>{assert.deepEqual(await seen(),[true,true,false]);
    assert.ok(await page.evaluate(()=>!!(document.getElementById('mo-persiana').compareDocumentPosition(document.querySelector('.hp-root'))&Node.DOCUMENT_POSITION_FOLLOWING)))});
  await scrollHero(page,.5);
  await ok(`${w} · el hero sigue avanzando con el scroll debajo de la persiana`,async()=>{const p=await page.evaluate(()=>+document.querySelector('.hp-root .hw-hero').dataset.progress);assert.ok(p>.3&&p<.7,String(p))});
  await page.screenshot({path:path.join(SHOTS,`11-persiana-y-hero-${w}.png`)});
  await momentos({});
  await page.waitForFunction(()=>!document.querySelector('#mo-persiana'),null,{timeout:20000});
  await ok(`${w} · al quitar la persiana queda el hero elegido, sin errores`,async()=>{assert.deepEqual(await seen(),[false,true,false]);assert.deepEqual(errors,[])});
  await ctx.close();
}

await browser.close();server.close();
console.log(`\nhero-studio-e2e: ${pass} comprobaciones en verde`);
