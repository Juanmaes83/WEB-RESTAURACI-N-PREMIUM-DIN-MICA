/* Katana Viva (28/12/2026) · portada «El Corte del Samurái» y «Carta Ninja», con sus dos pieles.
     node tests/katana-viva-e2e.mjs            todas las partes
     node tests/katana-viva-e2e.mjs datos      una o varias: datos | portada | carta | movil | estudio | web      (MOTOR=webkit para el motor de Safari)
   Con /api/quotes simulado y datos FICTICIOS. Comprueba: apagado y sin descargas; solo se corta lo escrito en el plato; nada de proceso
   inventado ni kanji; se reproduce sola una vez, se salta, se repite y se corta con el dedo sin atrapar el scroll; botones siempre a mano;
   nombre, precio y alérgenos legibles antes, durante y después; silencio hasta que el cliente lo enciende; teclado, calma y movimiento
   reducido; pestaña del Studio; y web pública que sustituye sin borrar. Capturas en tests/screenshots/katana-viva/ (sin versionar). */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {katanaEnabled} from '../server/commerce-http.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),SHOTS=path.join(ROOT,'tests','screenshots','katana-viva');fs.mkdirSync(SHOTS,{recursive:true});
const only=process.argv.slice(2),MOTOR=process.env.MOTOR==='webkit'?'webkit':'chromium';
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const {server,url}=await startServer(0),port=new URL(url).port;
/* el Studio se navega por http://katana.test (→127.0.0.1): en localhost no pregunta al servidor */
const BASE=MOTOR==='webkit'?`http://127.0.0.1:${port}`:`http://katana.test:${port}`;
const browser=await (pw.default?.[MOTOR]||pw[MOTOR]).launch(MOTOR==='webkit'?{}:{args:['--host-resolver-rules=MAP katana.test 127.0.0.1']});
const shot=(page,name)=>page.screenshot({path:path.join(SHOTS,`${MOTOR==='webkit'?'wk-':''}${name}.png`)});
async function open({w=1440,h=900,enabled=true,fail=false,reduced=false}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',isMobile:w<600,hasTouch:w<600}),page=await ctx.newPage(),errors=[],requests=[],asked=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/favicon|404|fonts\.g/.test(m.text()))errors.push(m.text())});
  page.on('response',r=>{if(r.status()===404&&!/favicon/.test(r.url()))errors.push('404 '+r.url())});page.on('dialog',d=>d.accept().catch(()=>{}));
  page.on('request',r=>requests.push(new URL(r.url()).pathname.replace(/^\//,'')));
  await ctx.route('**/api/quotes',route=>{const b=JSON.parse(route.request().postData()||'{}');asked.push(b.action);if(fail)return route.fulfill({status:500,body:'x'});
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,enabled:b.action==='katana-status'?enabled:false})})});
  await ctx.addInitScript(()=>{window.__kv=[];document.addEventListener('restaurant:katana',e=>window.__kv.push(e.detail));const P=window.HTMLMediaElement&&HTMLMediaElement.prototype;window.__play=[];if(P)P.play=function(){window.__play.push(this.src.split('/').pop());return Promise.resolve()}});
  return {ctx,page,errors,requests,asked};
}
async function demo(q='',opts){const o=await open(opts);await o.page.goto(`${BASE}/katana-viva.html?${q}`);await o.page.waitForFunction(()=>document.documentElement.dataset.katanaReady==='1',null,{timeout:30000});return o}
const hero=(page,p)=>page.evaluate(p=>window.katanaViva.hero.at(p),p);
const heroState=(page,s)=>page.waitForFunction(s=>window.katanaViva.hero.state().state===s,s,{timeout:15000});
const opened=(page,id)=>page.waitForFunction(id=>{const s=window.katanaViva.carta.state();return s.dish===id&&s.p===1},id,{timeout:15000});
const noX=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
async function ready(page){await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000})}
const boot=async page=>{await page.goto(`${BASE}/`,{waitUntil:'load',timeout:60000});await ready(page)};
/* luz real en pantalla entre dos momentos: la escena cambia de verdad */
const diff=(page,a,b)=>page.evaluate(async([a,b])=>{const g=async s=>{const i=new Image();i.src='data:image/jpeg;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=64;c.height=40;const x=c.getContext('2d');x.drawImage(i,0,0,64,40);return x.getImageData(0,0,64,40).data};const A=await g(a),B=await g(b);let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>60)n++;return n/(A.length/4)},[a,b]);
const snap=async page=>(await page.screenshot({type:'jpeg',quality:60})).toString('base64');

const parts={
  async datos(){
    await ok('interruptor · solo con KATANA_TEST=1 y nunca en Producción',()=>{assert.equal(katanaEnabled({}),false);assert.equal(katanaEnabled({KATANA_TEST:'1'}),true);assert.equal(katanaEnabled({KATANA_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(katanaEnabled({KATANA_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(katanaEnabled({KATANA_TEST:'true'}),false)});
    const src=['katana-viva.js','katana-viva-studio.js','katana-viva.html','katana-viva.css'].map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n');
    await ok('respeto · ni una letra japonesa, china ni coreana en textos o estilos',()=>assert.doesNotMatch(src,/[\u3000-\u30ff\u3400-\u9fff\uac00-\ud7af]/));
    await ok('respeto · sin sangre ni violencia, y sin procesos u orígenes inventados en lo que lee el cliente',()=>{const demo=fs.readFileSync(path.join(ROOT,'katana-viva.html'),'utf8');assert.doesNotMatch(demo,/sangre(?! )|matar|guerrer|ataque|caldo \d+ ?h|corte al momento|traíd[oa] de|auténtic/i)});
    const prov=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/katana-viva/PROVENANCE.json'),'utf8')),cat=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/catalogo.json'),'utf8'));
    await ok('biblioteca · todo lo que usa el motor existe, con procedencia y en el catálogo; ninguna foto pesa de más',()=>{
      const files=fs.readdirSync(path.join(ROOT,'assets/biblioteca/katana-viva')).filter(f=>f.endsWith('.webp')).sort();assert.deepEqual(Object.values(prov.piezas).map(z=>z.archivo).sort(),files);
      for(const z of Object.values(prov.piezas)){const b=fs.readFileSync(path.join(ROOT,'assets/biblioteca/katana-viva',z.archivo));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),z.sha256);assert.ok(b.length<260*1024,z.archivo);assert.ok(z.generacion.prompt.length>40&&z.es&&z.en)}
      assert.equal(cat.familias['katana-viva'].length,files.length);for(const s of ['corte-katana-suave','vapor-ramen','sello-estrella'])assert.ok(cat.sonidos.some(x=>x.file.endsWith(s+'.mp3')),s)});
    const {ctx,page,errors}=await demo();
    const r=await page.evaluate(()=>{const V=window.KatanaViva,D=window.KATANA_DEMO,m=(l,raw)=>V.model(D[l],{enabled:true,local:l,...raw}),d=(id,name,short,category='',image='')=>({id,name,short,category,image,price:'9 €',allergens:'',enabled:true});
      const files=V.PHOTOS.map(p=>'assets/biblioteca/'+p[1]+'.webp').concat(V.PIECES.map(p=>p.src),Object.values(V.SKINS).flatMap(s=>[s.scene,s.person]),Object.values(V.SOUNDS));
      return {files,cut:{sushi:m('sushi',{firma:'s1'}).pieces.map(p=>p.id),ramen:m('ramen',{firma:'r1'}).pieces.map(p=>p.id),atun:m('sushi',{firma:'s2'}).pieces.map(p=>p.id)},auto:m('ramen',{}).firma.id,
        gest:['Nigiri de atún','Ramen de miso','Yakisoba de pollo','Gyozas','Mochi de té','Ensalada de algas'].map(n=>V.gestureOf(n,'')),porCategoria:V.gestureOf('El de la casa','Ramen'),
        calm:V.settings({skin:'samurai',armas:'completo',intensity:2}),neon:V.settings({skin:'ninja',armas:'completo',intensity:2}),bad:V.settings({skin:'__proto__',local:'x',armas:'constructor',intensity:9,surface:'y'}),
        sin:V.model(D.sushi,{armas:'sin'}).person,nada:V.model({brand:{name:'X'},dishes:[]},{}).firma,beats:V.model(D.ramen,{firma:'r5',golpes:['','Llama fuerte','']}).beats,beats2:m('ramen',{firma:'r5'}).beats,
        foto:V.model({dishes:[d('a','Guiso de la abuela','Con patata'),d('b','Nigiri de atún rojo',''),d('c','Nigiri de anguila','')]},{}).flat.map(x=>x.image)}});
    await ok('activos · cada foto, pieza y sonido del motor está en el disco',()=>r.files.forEach(f=>assert.ok(fs.existsSync(path.join(ROOT,f)),f)));
    await ok('verdad · solo se corta lo que el plato firma lleva escrito',()=>assert.deepEqual(r.cut,{sushi:['salmon'],ramen:['chashu','cebolleta'],atun:[]}));
    await ok('verdad · sin foto propia, foto orientativa solo si es ese mismo plato; si no, ninguna',()=>assert.deepEqual(r.foto,['','assets/biblioteca/sushi/nigiri-atun.webp','']));
    await ok('gestos · por el nombre del plato y, si no dice nada, por su categoría',()=>{assert.deepEqual(r.gest,['sushi','ramen','wok','vapor','postre','corte']);assert.equal(r.porCategoria,'ramen');assert.equal(r.auto,'r1')});
    await ok('ajustes · la piel serena nunca lleva katana completa ni intensidad alta; lo desconocido vuelve a lo seguro',()=>{assert.equal(r.calm.armas,'metafora');assert.equal(r.calm.intensity,1);assert.equal(r.neon.armas,'completo');assert.equal(r.neon.intensity,2);assert.deepEqual([r.bad.skin,r.bad.local,r.bad.armas,r.bad.intensity,r.bad.surface,r.bad.sonido],['samurai','sushi','metafora',1,'ambas',false]);assert.equal(r.sin,false);assert.equal(r.nada,null)});
    await ok('golpes · palabras neutras, o las que escriba el local',()=>{assert.deepEqual(r.beats2,['Corte','Fuego','Plato']);assert.deepEqual(r.beats,['Corte','Llama fuerte','Plato'])});
    assert.deepEqual(errors,[]);await ctx.close();
    for(const o of [{enabled:false},{fail:true}]){const z=await open(o);await z.page.goto(`${BASE}/katana-viva.html`);await z.page.waitForFunction(()=>document.documentElement.dataset.katana==='asleep');
      await ok(`página de ensayo ${o.fail?'con error del servidor':'apagada'} · no enseña ni descarga nada`,async()=>{assert.match(await z.page.locator('#gate').textContent(),/no disponible/);assert.equal(await z.page.locator('.kv').count(),0);assert.ok(!z.requests.some(x=>/katana-viva\.css|biblioteca/.test(x)))});await z.ctx.close()}
  },

  async portada(){
    const {ctx,page,errors,requests}=await demo('piel=samurai&local=sushi');
    await ok('primer fotograma · nombre, reserva y carta ya se leen y se pulsan',async()=>{const r=await page.evaluate(()=>{const b=s=>document.querySelector(s).getBoundingClientRect(),h=innerHeight;return [document.querySelector('.kv-marca').textContent,scrollY,...['.kv-marca','[data-kv=reserve]','[data-kv=menu]'].map(s=>b(s).bottom<h&&b(s).height>=44)]});assert.deepEqual(r,['Barra Nueve',0,true,true,true])});
    await ok('se reproduce sola una vez y termina en el plato firma, con precio',async()=>{await heroState(page,'done');await page.waitForTimeout(300);const r=await page.evaluate(()=>({n:window.__kv.filter(e=>e.type==='hero-play').length,o:getComputedStyle(document.querySelector('.kv-firma')).opacity,t:document.querySelector('.kv-firma-n').textContent,go:document.querySelector('[data-kv=play]').textContent}));assert.equal(r.n,1);assert.equal(r.o,'1');assert.match(r.t,/Nigiri de salmón\s+7,50 €/);assert.equal(r.go,'Repetir el corte')});
    await shot(page,'portada-samurai-final');const end=await snap(page);await hero(page,.45);await shot(page,'portada-samurai-corte');const cut=await snap(page);await hero(page,0);await shot(page,'portada-samurai-reposo');const rest=await snap(page);
    await ok('reposo, corte y plato son tres escenas distintas',async()=>{const a=await diff(page,rest,cut),b=await diff(page,cut,end);assert.ok(a>.12&&b>.08,`${a} ${b}`)});
    await ok('repetir y saltar · el botón manda y salta al final al instante',async()=>{await page.click('[data-kv=play]');await heroState(page,'playing');assert.equal(await page.locator('[data-kv=play]').textContent(),'Saltar');await page.click('[data-kv=play]');assert.deepEqual(await page.evaluate(()=>{const s=window.katanaViva.hero.state();return [s.p,s.state]}),[1,'done'])});
    await ok('cortar con el ratón · arrastrar corta; soltar pronto lo deja como estaba',async()=>{await hero(page,0);/* pulsar un botón puede haber desplazado la página: el gesto empieza con la portada a la vista */const y=await page.evaluate(()=>{document.querySelector('.kv-hero').scrollIntoView({behavior:'instant'});const r=document.querySelector('.kv-hero').getBoundingClientRect();return r.top+r.height*.4});
      await page.mouse.move(800,y);await page.mouse.down();await page.mouse.move(830,y,{steps:3});await page.mouse.up();/* espera a que vuelva de verdad, no un tiempo fijo: si no vuelve a cero, falla igual */await page.waitForFunction(()=>window.katanaViva.hero.state().p===0,null,{timeout:8000});
      await page.mouse.move(700,y);await page.mouse.down();await page.mouse.move(1250,y-60,{steps:8});assert.ok(await page.evaluate(()=>window.katanaViva.hero.state().p)>.24);await page.mouse.up();await heroState(page,'done')});
    await ok('no atrapa el scroll · la rueda baja la página durante el corte',async()=>{await page.click('[data-kv=play]');const y0=await page.evaluate(()=>scrollY);await page.mouse.move(900,400);await page.mouse.wheel(0,500);await page.waitForTimeout(600);assert.ok(await page.evaluate(()=>scrollY)-y0>200);assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.kv-art')).touchAction),'pan-y');await page.evaluate(()=>scrollTo(0,0))});
    await ok('los botones funcionan a mitad del corte',async()=>{await hero(page,.3);await page.click('[data-kv=reserve]');assert.match(await page.locator('#toast').textContent(),/No se envía nada/)});
    await ok('silencio · sin sonido activado no hay botón ni se descarga audio',async()=>{assert.equal(await page.locator('[data-kv=sound]').count(),0);assert.ok(!requests.some(r=>/\.mp3/.test(r)))});
    await ok('honestidad · dice que la foto es orientativa',async()=>assert.match(await page.locator('.kv-firma').textContent(),/Imagen orientativa/));
    assert.equal(await noX(page),0);assert.deepEqual(errors,[]);await ctx.close();
    const n=await demo('piel=ninja&local=ramen&armas=completo&sonido=1');
    await ok('neón · se cortan el cerdo y la cebolleta que lleva escritos, con la katana entera en escena',async()=>{await hero(n.page,.27);const r=await n.page.evaluate(()=>[[...document.querySelectorAll('.kv-pieza')].map(x=>x.dataset.pieza),getComputedStyle(document.querySelector('.kv-hoja')).opacity,document.querySelectorAll('.kv-pieza:first-of-type i').length]);assert.deepEqual(r[0],['chashu','cebolleta']);assert.equal(r[1],'1');await shot(n.page,'portada-ninja-corte')});
    await ok('sonido · nada suena solo; suena cuando el cliente lo enciende y corta',async()=>{assert.deepEqual(await n.page.evaluate(()=>window.__play),[]);await n.page.click('.kv-hero [data-kv=play]');assert.deepEqual(await n.page.evaluate(()=>window.__play),[]);await n.page.click('.kv-hero [data-kv=sound]');await hero(n.page,0);await n.page.click('.kv-hero [data-kv=play]');assert.deepEqual(await n.page.evaluate(()=>window.__play),['corte-katana-suave.mp3'])});
    await hero(n.page,1);await shot(n.page,'portada-ninja-final');assert.deepEqual(n.errors,[]);await n.ctx.close();
    const s=await demo('piel=samurai&local=sushi&armas=sin');
    await ok('sin armas · cuchillo de cocina, la barra sin katana y ninguna estrella',async()=>{const r=await s.page.evaluate(()=>[document.querySelector('.kv-bg').src.split('/').pop(),!!document.querySelector('.kv-hoja.kv-cuchillo'),[...document.images].some(i=>/katana-acero|estrella/.test(i.src))]);assert.deepEqual(r,['barra-omakase-noche.webp',true,false]);await hero(s.page,.27);await shot(s.page,'portada-sin-armas')});await s.ctx.close();
    const q=await demo('piel=ninja&local=izakaya',{reduced:true});
    await ok('movimiento reducido · directa al plato, sin reproducirse',async()=>{assert.deepEqual(await q.page.evaluate(()=>{const s=window.katanaViva.hero.state();return [s.p,s.calm]}),[1,true]);assert.equal(await q.page.evaluate(()=>window.__kv.filter(e=>e.type==='hero-play').length),0)});await q.ctx.close();
  },

  async carta(){
    const {ctx,page,errors,requests}=await demo('piel=ninja&local=ramen&armas=completo&sonido=1');
    await page.evaluate(()=>{window.katanaViva.hero.skip();document.querySelector('.kv-carta').scrollIntoView({behavior:'instant'})});
    const row=id=>page.locator(`[data-dish="${id}"]`);
    await ok('abre como lista de texto: nombre, precio, descripción y alérgenos, sin fotos de platos',async()=>{const r=await page.evaluate(()=>[...document.querySelectorAll('.kv-lista:not([hidden]) .kv-fila')].map(l=>[l.querySelector('.kv-nom').textContent,l.querySelector('.kv-precio').textContent,/Alérgenos: /.test(l.textContent),!!l.querySelector('img')]));assert.deepEqual(r,[['Ramen de cerdo','14,50 €',true,false],['Pho de ternera','13,50 €',true,false]])});
    for(const [cat,id,g,extra] of [['ramen','r1','ramen','.kv-palillos'],['para-picar','r3','vapor','.kv-luz'],['wok','r5','wok','.kv-luz'],['postres','r7','postre','.kv-comida']]){
      await page.click(`[data-cat="${cat}"]`);const b=row(id).locator('.kv-nombre');await b.click();await opened(page,id);
      await ok(`gesto ${g} · el plato sale y el texto sigue entero`,async()=>{const r=await page.evaluate(([id,x])=>{const l=document.querySelector(`[data-dish="${id}"]`),q=s=>l.querySelector(s);return {g:l.dataset.gesture,cut:l.dataset.cut,ex:q('.kv-nombre').getAttribute('aria-expanded'),h:q('.kv-cuadro').offsetHeight,x:!!q(x),o:getComputedStyle(q('.kv-comida')).opacity,op:getComputedStyle(q('.kv-nom')).color,cta:l.querySelectorAll('.kv-escena .kv-boton').length,al:q('.kv-alergenos').getBoundingClientRect().height>0}},[id,extra]);
        assert.equal(r.g,g);assert.equal(r.cut,'0');assert.equal(r.ex,'true');assert.ok(r.h>200&&r.x&&r.al);assert.equal(r.o,'1');assert.notEqual(r.op,'rgba(0, 0, 0, 0)');assert.equal(r.cta,2)});await shot(page,'carta-'+g);
      await b.click();await page.waitForFunction(id=>document.querySelector(`[data-dish="${id}"] .kv-escena`).hidden,id);await ok(`gesto ${g} · al cerrar vuelve a ser texto`,async()=>assert.equal(await b.getAttribute('aria-expanded'),'false'))}
    await ok('corte · el nombre se parte en dos mitades y vuelve a cerrarse',async()=>{await page.click('[data-cat="ramen"]');await page.evaluate(()=>window.katanaViva.carta.at('r2',.2));assert.equal(await row('r2').getAttribute('data-cut'),'1');assert.ok(parseFloat(await row('r2').evaluate(n=>n.style.getPropertyValue('--c')))>4);await shot(page,'carta-corte');await page.evaluate(()=>window.katanaViva.carta.at('r2',1));assert.equal(await row('r2').getAttribute('data-cut'),'0')});
    await ok('la estrella marca la categoría activa, y solo esa',async()=>{await page.waitForTimeout(600);assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.kv-cat')].map(b=>[b.getAttribute('aria-pressed'),getComputedStyle(b.querySelector('.kv-estrella')).opacity]).filter(([a,o])=>(a==='true')!==(o==='1'))),[])});
    await ok('Escape cierra y devuelve el foco a su plato',async()=>{await row('r1').locator('.kv-nombre').click();await opened(page,'r1');await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.katanaViva.carta.state().dish);assert.equal(await page.evaluate(()=>document.activeElement.closest('[data-dish]')?.dataset.dish),'r1')});
    await ok('teclado · flechas entre categorías y Enter abre el plato',async()=>{await page.focus('[data-cat="ramen"]');await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>document.activeElement.dataset.cat),'para-picar');await page.keyboard.press('Enter');await row('r4').locator('.kv-nombre').focus();await page.keyboard.press('Enter');await opened(page,'r4')});
    await ok('solo un plato abierto a la vez',async()=>{await row('r3').locator('.kv-nombre').click();await opened(page,'r3');assert.equal(await page.locator('[data-dish][data-open="1"]').count(),1)});
    await ok('pulsar deprisa no deja nada a medias',async()=>{for(const id of ['r4','r3','r4','r3','r4'])await row(id).locator('.kv-nombre').click({delay:0,noWaitAfter:true});await opened(page,'r4');await page.waitForTimeout(600);assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('[data-dish] .kv-escena:not([hidden])')].map(n=>n.closest('[data-dish]').dataset.dish)),['r4'])});
    await ok('sonido · callado en toda la carta mientras el cliente no lo enciende',async()=>{assert.deepEqual(await page.evaluate(()=>window.__play),[]);assert.ok(!requests.some(r=>/\.mp3/.test(r)))});
    assert.equal(await noX(page),0);assert.deepEqual(errors,[]);await ctx.close();
    const s=await demo('piel=samurai&local=sushi&calma=1');
    await ok('sin precio «Consultar», sin alérgenos «pregunta en sala», y sin foto fiable solo texto',async()=>{await s.page.click('[data-cat="postres"]');const t=await s.page.locator('[data-dish="s10"]').textContent();assert.match(t,/Consultar/);assert.match(t,/pregunta en sala/);await s.page.click('[data-dish="s10"] .kv-nombre');await s.page.waitForTimeout(200);assert.equal(await s.page.locator('[data-dish="s10"] img').count(),0)});
    await ok('modo tranquilo · el plato aparece sin animación y la carta sigue entera',async()=>{await s.page.click('[data-dish="s9"] .kv-nombre');await opened(s.page,'s9');assert.equal(await s.page.locator('[data-dish="s9"]').getAttribute('data-cut'),'0')});
    await ok('contraste · texto, precio y alérgenos por encima de 4,5:1 en las dos pieles',async()=>{for(const piel of ['samurai','ninja']){await s.page.selectOption('#piel',piel).catch(()=>{});await s.page.waitForFunction(p=>document.querySelector('.kv-carta')?.dataset.skin===p,piel);const m=await s.page.evaluate(()=>{const L=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},R=document.querySelector('.kv-carta'),bg=L(getComputedStyle(R).backgroundColor);return Math.min(...['.kv-nom','.kv-precio','.kv-alergenos','.kv-cat'].map(s=>(L(getComputedStyle(R.querySelector(s)).color)+.05)/(bg+.05)))});assert.ok(m>=4.5,piel+' '+m)}});
    assert.deepEqual(s.errors,[]);await s.ctx.close();
  },

  async movil(){
    for(const [w,h] of [[390,844],[360,640]])for(const q of ['piel=samurai&local=sushi','piel=ninja&local=ramen&armas=completo']){
      const {ctx,page,errors}=await demo(q,{w,h}),tag=`${w}-${q.includes('ninja')?'ninja':'samurai'}`;
      await ok(`${tag} · nombre, plato, precio y botones sin pisarse ni salirse`,async()=>{await hero(page,1);const r=await page.evaluate(()=>{scrollTo(0,0);const b=s=>document.querySelector(s).getBoundingClientRect(),H=b('.kv-hero'),L=['.kv-marca','.kv-plato img','.kv-firma','.kv-hero .kv-acciones','.kv-mandos'].map(b),x=(a,c)=>a.bottom>c.top+1&&c.bottom>a.top+1;return {ov:document.documentElement.scrollWidth-innerWidth,in:L.every(r=>r.top>=H.top&&r.bottom<=H.bottom+1&&r.left>=0&&r.right<=innerWidth+1),hit:[x(L[0],L[1]),x(L[1],L[2]),x(L[2],L[3]),x(L[3],L[4])],tap:[...document.querySelectorAll('.kv button,.kv a')].filter(n=>n.offsetParent&&n.getBoundingClientRect().height<44).length}});assert.deepEqual(r,{ov:0,in:true,hit:[false,false,false,false],tap:0});await shot(page,`movil-${tag}-final`);await hero(page,0);await shot(page,`movil-${tag}-reposo`)});
      const id=q.includes('ninja')?'r1':'s1';await ok(`${tag} · la carta se toca y el plato cabe`,async()=>{await page.locator(`[data-dish="${id}"] .kv-nombre`).tap();await opened(page,id);await page.waitForTimeout(500);const r=await page.evaluate(id=>{const c=document.querySelector(`[data-dish="${id}"] .kv-cuadro`).getBoundingClientRect();return [c.left>=0&&c.right<=innerWidth,c.height<innerHeight*.6,document.documentElement.scrollWidth-innerWidth]},id);assert.deepEqual(r,[true,true,0]);await shot(page,`movil-${tag}-carta`)});
      assert.deepEqual(errors,[]);await ctx.close()}
  },

  async estudio(){
    const {ctx,page,errors}=await open();await boot(page);await page.evaluate(()=>document.querySelector('.studio-open').click());
    await page.waitForFunction(()=>document.documentElement.dataset.katanaStudio==='ready',null,{timeout:30000});
    await ok('Studio · la pestaña se ve al abrir, entre los efectos de la web',async()=>{await page.waitForFunction(()=>[...document.querySelectorAll('#studio .studio-nav>button[data-panel]')].slice(0,6).some(b=>b.dataset.panel==='katana'),null,{timeout:15000})});
    await page.evaluate(()=>window.RestaurantKatanaStudio.show());const doc=f=>page.waitForFunction(f,null,{timeout:20000}),get=()=>page.evaluate(()=>window.RestaurantStudioConfig.get('modules.katana'));
    await doc(()=>window.RestaurantKatanaStudio.frame.contentDocument?.documentElement?.dataset.katanaReady==='1');
    await ok('Studio · la vista previa usa la carta y el nombre del proyecto abierto',async()=>assert.ok(await page.evaluate(()=>{const p=window.RestaurantStudioConfig.snapshot(),d=window.RestaurantKatanaStudio.frame.contentDocument;return d.querySelector('.kv-marca').textContent.trim()===p.brand.name.replace(/\s+/g,' ').trim()&&d.querySelectorAll('.kv-fila').length>=p.dishes.filter(x=>x.enabled!==false&&!x.hidden).length})));
    const dish=await page.locator('[data-kvs=firma] option').nth(1).getAttribute('value');
    await page.click('[data-kvs=skin-ninja]');await page.selectOption('[data-kvs=armas]','completo');await page.selectOption('[data-kvs=intensity]','2');await page.selectOption('[data-kvs=local]','ramen');await page.selectOption('[data-kvs=firma]',dish);await page.locator('[data-kvs=sonido]').check();await page.locator('[data-kvs=personaje]').uncheck();await page.fill('[data-kvs=golpe-0]','Al corte');await page.locator('[data-kvs=golpe-0]').blur();
    const v=await get();await ok('Studio · guarda piel, armas, intensidad, local, plato firma, sonido, personaje y golpes',()=>{assert.deepEqual([v.skin,v.armas,v.intensity,v.local,v.firma,v.sonido,v.personaje,v.golpes[0]],['ninja','completo',2,'ramen',dish,true,false,'Al corte']);assert.notEqual(v.enabled,true)});
    await doc(()=>{const d=window.RestaurantKatanaStudio.frame.contentDocument;return d.querySelector('.kv-hero')?.dataset.skin==='ninja'&&/Al corte/.test(d.querySelector('.kv-golpes').textContent)});
    await ok('Studio · dice qué pone la plataforma y qué falta',async()=>assert.match(await page.locator('.kvs-notes').textContent(),/Plato firma: /));
    await page.waitForTimeout(1200);await shot(page,'studio-1440');
    await page.click('[data-kvs=skin-samurai]');await ok('Studio · en la piel serena no se ofrece la katana completa',async()=>assert.equal(await page.locator('[data-kvs=armas] option[value=completo]').count(),0));
    await page.evaluate(()=>window.RestaurantStudioConfig.flush?.());const w=await get();await page.reload();await ready(page);await ok('Studio · tras recargar, lo elegido sigue',async()=>assert.deepEqual(await get(),w));
    assert.deepEqual(errors.filter(e=>!/404/.test(e)),[]);await ctx.close();
    const off=await open({enabled:false});await boot(off.page);await off.page.evaluate(()=>document.querySelector('.studio-open').click());await off.page.waitForTimeout(2500);
    await ok('Studio apagado · sin pestaña y sin descargar nada de Katana',async()=>{assert.equal(await off.page.locator('[data-panel=katana]').count(),0);assert.ok(!off.requests.some(r=>/katana/.test(r)))});await off.ctx.close();
  },

  async web(){
    {const {ctx,page,requests,asked}=await open();await boot(page);await page.waitForTimeout(1200);await ok('web sin activar · ni descarga ni pregunta',()=>{assert.ok(!requests.some(r=>/katana/.test(r)));assert.ok(!asked.includes('katana-status'))});await ctx.close()}
    {const {ctx,page,requests}=await open({enabled:false});await boot(page);await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.katana',{enabled:true}));await page.waitForFunction(()=>document.documentElement.dataset.katana==='asleep',null,{timeout:20000});
      await ok('web con el servidor apagado (Producción) · portada y carta de siempre',async()=>{assert.equal(await page.locator('.kv').count(),0);assert.deepEqual(await page.evaluate(()=>[document.querySelector('main .hero').hidden,document.getElementById('signature').hidden]),[false,false]);assert.ok(!requests.some(r=>/katana-viva\.css|biblioteca\/katana/.test(r)))});await ctx.close()}
    for(const w of [1440,390]){
      const {ctx,page,errors}=await open({w,h:w===390?844:900});await boot(page);await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('modules.order.enabled',true);C.set('modules.katana',{enabled:true,skin:'samurai'})});
      await page.waitForFunction(()=>document.documentElement.dataset.katana==='awake',null,{timeout:30000});
      await ok(`web ${w} · portada y carta ocupan su sitio; las de siempre quedan ocultas, no borradas, y hay un solo h1`,async()=>{const r=await page.evaluate(()=>{const v=s=>{const n=document.querySelector(s);return n&&n.offsetHeight>0};return [v('main .hero'),v('#signature'),v('#katana-hero'),v('#katana-carta'),[...document.querySelectorAll('h1')].filter(n=>n.offsetHeight>0).length,document.documentElement.scrollWidth-innerWidth]});assert.deepEqual(r,[false,false,true,true,1,0])});
      await page.evaluate(()=>{scrollTo(0,0);window.katanaViva.hero.at(1)});await page.waitForFunction(()=>document.querySelector('.kv-hero').dataset.ready==='1',null,{timeout:20000});await page.waitForTimeout(400);await shot(page,`web-${w}-portada`);
      await ok(`web ${w} · la foto del local, con su fondo, sale enmarcada y entera`,async()=>assert.deepEqual(await page.evaluate(()=>{const b=document.querySelector('.kv-hero .kv-plato'),i=b.querySelector('img'),r=i.getBoundingClientRect();return [b.dataset.framed,i.naturalWidth>0,Math.abs(r.width-r.height)<3]}),['1',true,true]));
      await ok(`web ${w} · «Ver carta» lleva a la carta y un plato enseña sus datos reales`,async()=>{await page.evaluate(()=>window.katanaViva.hero.root.querySelector('[data-kv=menu]').click());await page.waitForFunction(()=>Math.abs(document.getElementById('katana-carta').getBoundingClientRect().top)<160,null,{timeout:8000});const d=await page.evaluate(()=>{const M=window.katanaViva.carta.model,x=M.flat.find(y=>y.image&&!y.id.startsWith('bodega'));window.katanaViva.carta.openDish(x.id);return x});await page.waitForFunction(id=>window.katanaViva.carta.state().dish===id&&window.katanaViva.carta.state().p===1,d.id,{timeout:15000});const t=await page.locator(`#katana-carta [data-dish="${d.id}"]`).textContent();assert.ok(t.includes(d.name)&&t.includes(d.price));await page.waitForTimeout(500);await shot(page,`web-${w}-carta`)});
      await page.evaluate(()=>window.katanaViva.carta.close());await page.waitForFunction(()=>!window.katanaViva.carta.state().dish);
      await ok(`web ${w} · solo la carta: vuelve la portada de siempre`,async()=>{await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.katana',{enabled:true,surface:'carta'}));await page.waitForFunction(()=>!document.getElementById('katana-hero')&&document.getElementById('katana-carta')&&document.documentElement.dataset.katana==='awake',null,{timeout:15000});assert.equal(await page.evaluate(()=>document.querySelector('main .hero').hidden),false)});
      await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.katana',{enabled:false}));await page.waitForFunction(()=>!document.querySelector('.kv'));
      await ok(`web ${w} · al quitarla vuelve todo lo de siempre`,async()=>{assert.deepEqual(await page.evaluate(()=>[document.querySelector('main .hero').hidden,document.getElementById('signature').hidden]),[false,false]);assert.deepEqual(errors.filter(e=>!/404/.test(e)),[])});await ctx.close();
    }
  }
};
try{for(const p of only.length?only:Object.keys(parts))await parts[p]();console.log(`\nKatana Viva: ${pass} comprobaciones en verde`)}finally{await browser.close();server.close()}
