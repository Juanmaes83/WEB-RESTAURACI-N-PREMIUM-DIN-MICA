/* Carta Viva (26/12/2026) · texto → plato vivo → texto, con pieles pop y premium.
     node tests/carta-pop-e2e.mjs            todas las partes
     node tests/carta-pop-e2e.mjs carta      una o varias: carta | accesible | studio | publica | gourmet | noir | premium | estudioPremium | publicaPremium
   Con /api/quotes simulado y datos FICTICIOS:
   · interruptor: cartaPopEnabled solo con CARTA_POP_TEST=1 fuera de Producción; apagado o con error no se ve ni se descarga nada;
   · carta: abre en texto sin fotos de platos; categorías, seis transformaciones, ficha siempre completa, pasar de plato, volver a su fila;
   · honestidad: sin precio «Consultar», sin alérgenos «pregunta en sala», foto que no es del local marcada, ingredientes solo si están escritos;
   · accesible: teclado, foco, Escape, lector (dialog + lista), modo calma y movimiento reducido;
   · Studio: pestaña, piel, transformación y color por categoría, plato firma, guardado; web pública: sustituye sin borrar y se quita.
   · gourmet y noir: sin nada pop a la vista, carta entera legible, de desenfoque a foco, vuelta a su fila, paso de plato, sin destellos;
   · premium: descarga por familia, solo texto por defecto, contraste de la tinta, calma, Studio y web pública.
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
const only=process.argv.slice(2);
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
async function demo(opts){const o=await open(opts);await o.page.goto(`${BASE}/carta-pop.html${opts?.piel?'?piel='+opts.piel:''}`);await o.page.waitForFunction(()=>document.documentElement.dataset.cartaPopReady==='1',null,{timeout:30000});return o}
/* la demo tiene foto en todos sus platos: «sin foto» se prueba quitándolas */
const photos=(page,on)=>page.evaluate(async on=>{document.getElementById('pics').value=on?'1':'0';await window.cartaPopRedraw()},on);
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

const POP=['.cp-star','.cp-pieces','.cp-slash','.cp-ono','.cp-inkc','.cp-fly-b','.cp-pat','.cp-cat-bg','.cp-cat-art'];
const popSeen=page=>page.evaluate(L=>L.filter(s=>[...document.querySelectorAll('.cp-root '+s)].some(n=>n.getClientRects().length)),POP);
/* luz media de la pantalla (0–1), para comprobar que no hay destellos */
async function glow(page){const b=(await page.screenshot({type:'jpeg',quality:60})).toString('base64');return page.evaluate(async b=>{const i=new Image();i.src='data:image/jpeg;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let s=0;for(let k=0;k<d.length;k+=4)s+=(d[k]*.3+d[k+1]*.59+d[k+2]*.11)/255;return s/576},b)}
const contrast=page=>page.evaluate(()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const rgb=v=>{c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data].slice(0,3)};
  const L=a=>{const [r,g,b]=a.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},R=document.querySelector('.cp-root'),P=L(rgb(getComputedStyle(R).getPropertyValue('--paper').trim()));
  return Object.fromEntries(['.cp-row-name','.cp-row-desc','.cp-row-price','.cp-row-all','.cp-row-tag','.cp-chip'].map(s=>{const n=L(rgb(getComputedStyle(document.querySelector('.cp-root '+s)).color));return [s,+((Math.max(n,P)+.05)/(Math.min(n,P)+.05)).toFixed(2)]}))});
async function skinPart(piel){
  const noir=piel==='noir';
  {
    const {ctx,page,errors,requests}=await demo({w:390,h:844,piel});await page.waitForFunction(()=>document.querySelector('.cp-hoy[data-on]'));await page.waitForTimeout(900);await shot(page,`p-${piel}-portada-390`);
    await ok(`${piel} · la carta se lee entera sin tocar nada: 5 categorías y 16 platos con precio y alérgenos`,async()=>{
      const r=await page.evaluate(()=>({cats:document.querySelectorAll('.cp-cat').length,rows:[...document.querySelectorAll('.cp-row')].filter(n=>n.offsetHeight>40&&n.querySelector('.cp-row-price').textContent&&/^Alérgenos: ./.test(n.querySelector('.cp-row-all').textContent)).length,wide:document.documentElement.scrollWidth<=innerWidth+1}));assert.deepEqual(r,{cats:5,rows:16,wide:true})});
    await ok(`${piel} · ningún elemento pop a la vista ni fotos pop descargadas`,async()=>{assert.deepEqual(await popSeen(page),[]);assert.deepEqual(requests.filter(r=>r.startsWith('assets/carta-pop/')),[])});
    await ok(`${piel} · abre en texto: solo baja la foto del plato firma`,()=>assert.deepEqual(requests.filter(r=>/assets\/carta-viva\//.test(r)),['assets/carta-viva/autor-gamba.webp']));
    await ok(`${piel} · contraste de nombre, precio, descripción, alérgenos y categoría ≥ 4,5`,async()=>{const c=await contrast(page);assert.ok(Object.values(c).every(v=>v>=4.5),JSON.stringify(c))});
    await page.locator('[data-chip="mar"]').tap();await page.waitForTimeout(1400);
    await ok(`${piel} · tocar una categoría lleva a ella y atenúa las demás, que siguen en la página`,async()=>{const r=await page.evaluate(()=>{const n=document.querySelector('.cp-nav').getBoundingClientRect(),h=document.querySelector('[data-cat="mar"] .cp-cat-h').getBoundingClientRect();return {cur:[...document.querySelectorAll('.cp-chip[aria-current=true]')].map(x=>x.textContent),below:h.top>=n.bottom-2&&h.top<innerHeight*.5,lists:document.querySelectorAll('.cp-list:not([hidden])').length,dim:+getComputedStyle(document.querySelector('[data-cat="fuego"]')).opacity<.6,on:+getComputedStyle(document.querySelector('[data-cat="mar"]')).opacity}});assert.deepEqual(r,{cur:['Mar'],below:true,lists:5,dim:true,on:1})});
    await shot(page,`p-${piel}-categoria-390`);
    await page.locator('[data-dish="l5"]').tap();await photo(page);await settled(page,'l5');await page.waitForTimeout(300);const c=await card(page);
    await ok(`${piel} · ficha a 390 completa y sin cortar: nombre, precio, descripción, alérgenos y dos acciones`,()=>{assert.equal(c.name,'Gamba roja');assert.equal(c.price,'28 €');assert.match(c.desc,/Almendra/);assert.match(c.all,/Crustáceos/);assert.match(c.generic,/no es la foto/);assert.deepEqual(c.cta,['Añadir al pedido','Reservar mesa']);assert.ok(c.op>.99&&c.nameOp>.99&&c.inX&&c.nameFits&&c.bottom<=c.h+1,JSON.stringify(c))});
    await shot(page,`p-${piel}-plato-390`);
    const f=[],lum=[];for(const p of [0,.1,.2,.3,.4,.5,.56,.62,.7,.8,.9,1]){f.push(await page.evaluate(p=>{window.cartaPop.at(p);const o=s=>+document.querySelector('.cp-stage '+s).style.opacity||0;return {p,photo:o('.cp-photo'),soft:Math.max(...[...document.querySelectorAll('.cp-stage .cv-soft')].map(n=>+n.style.opacity||0)),dish:o('.cp-dish'),name:o('.cp-name'),sheet:o('.cp-sheet')}},p));lum.push(await glow(page))}
    const at=p=>f.find(x=>x.p===p),end=at(1);
    await ok(`${piel} · de desenfoque a foco: primero la mancha de luz, después la foto nítida, y al final nombre y ficha`,()=>{assert.equal(at(.3).dish,0);assert.ok(f.some(x=>x.soft>.4&&x.photo<.6),JSON.stringify(f));for(let i=1;i<f.length;i++)assert.ok(f[i].photo>=f[i-1].photo);assert.deepEqual([end.photo,end.soft,end.dish,end.name,end.sheet],[1,0,1,1,1])});
    await ok(`${piel} · sin destellos: la luz de la pantalla cambia poco a poco${noir?' y nunca se va a blanco':''}`,()=>{const j=lum.slice(1).map((v,i)=>Math.abs(v-lum[i]));assert.ok(Math.max(...j)<.2,j.map(x=>x.toFixed(2)).join(' '));if(noir)assert.ok(Math.max(...lum)<.35,lum.map(x=>x.toFixed(2)).join(' '))});
    await ok(`${piel} · tampoco dentro de la escena hay nada pop`,async()=>assert.deepEqual(await popSeen(page),[]));
    /* pasar de plato */
    await page.evaluate(()=>{const w=window.__sw={ghost:0,dark:1};const D=document.querySelector('.cp-stage');const go=()=>{const s=window.cartaPop.state();w.ghost=Math.max(w.ghost,+D.querySelector('.cv-ghost').style.opacity||0);w.dark=Math.min(w.dark,+D.querySelector('.cp-dish').style.opacity||0);if(s.state!=='open'||s.dish==='l5')requestAnimationFrame(go)};window.cartaPop.next();go()});
    await settled(page,'l6');const sw=await page.evaluate(()=>window.__sw);
    await ok(noir?'noir · entre platos, fundido a negro':piel==='atelier'?'atelier · entre platos se camina: el anterior sale por un lado con su marco':'gourmet · entre platos, fundido cruzado con el anterior',()=>{if(noir){assert.ok(sw.dark<.05,JSON.stringify(sw));assert.equal(sw.ghost,0)}else assert.ok(sw.ghost>.9,JSON.stringify(sw))});
    await page.locator('.cp-close').tap();await closed(page);
    await ok(`${piel} · al volver, el plato se pliega en su nombre, en su fila y con el foco`,async()=>assert.deepEqual(await page.evaluate(()=>{const r=document.querySelector('[data-dish="l6"]'),b=r.getBoundingClientRect();return {d:document.activeElement?.dataset.dish,v:getComputedStyle(r.querySelector('.cp-row-t')).visibility,seen:b.top>=0&&b.bottom<=innerHeight,cat:window.cartaPop.state().open}}),{d:'l6',v:'visible',seen:true,cat:'mar'}));
    /* sin foto: solo texto, sin pedir nada */
    await photos(page,false);const before=requests.length;await page.evaluate(()=>window.cartaPop.openDish('l3'));await settled(page,'l3');await page.waitForTimeout(200);const t=await card(page);
    await ok(`${piel} · plato sin foto: solo texto, sin imagen genérica ni aviso de foto`,async()=>{assert.equal(await page.locator('.cp-stage').getAttribute('data-only'),'text');assert.deepEqual(requests.slice(before).filter(r=>/\.webp/.test(r)&&!/biblioteca\/atelier\/pared-/.test(r)),[]);assert.equal(t.generic,'');assert.equal(t.price,'5 €');assert.match(t.all,/Gluten/);assert.ok(t.op>.99&&t.nameOp>.99&&t.cta.length===2&&t.bottom<=t.h+1,JSON.stringify(t))});
    await shot(page,`p-${piel}-solo-texto-390`);await shut(page);await photos(page,true);
    await page.evaluate(()=>window.cartaPop.openDish('l9'));await settled(page,'l9');const w=await card(page);
    await ok(`${piel} · sin alérgenos escritos manda preguntar en sala`,()=>assert.match(w.all,/pregunta en sala/));await shut(page);
    assert.deepEqual(errors,[]);await ctx.close();
  }
  {
    const {ctx,page,errors}=await demo({piel});await page.waitForFunction(()=>document.querySelector('.cp-hoy[data-on]'));await page.waitForTimeout(900);await shot(page,`p-${piel}-portada-1440`);
    await page.evaluate(()=>window.cartaPop.openDish('l4'));await photo(page);await settled(page,'l4');await shut(page);
    const f=await page.evaluate(()=>new Promise(r=>{const t=[];let l=performance.now();window.cartaPop.openDish('l4');const go=n=>{t.push(n-l);l=n;if(window.cartaPop.state().state==='open')r(t.slice(2));else requestAnimationFrame(go)};requestAnimationFrame(go)}));
    f.sort((a,b)=>a-b);console.log(`   ${piel} apertura 1440: ${f.length} fotogramas · mediana ${f[f.length>>1].toFixed(1)} ms · p95 ${f[Math.floor(f.length*.95)].toFixed(1)} ms (este equipo, sin GPU)`);
    await page.waitForTimeout(300);await shot(page,`p-${piel}-plato-1440`);const c=await card(page);
    await ok(`${piel} · a 1440 la ficha cabe entera sin desplazarse`,()=>assert.ok(c.op>.99&&c.nameOp>.99&&c.inX&&c.nameFits&&c.bottom<=c.h+1,JSON.stringify(c)));
    await page.evaluate(()=>window.cartaPop.at(.5));await shot(page,`p-${piel}-revelado-1440`);await page.evaluate(()=>window.cartaPop.at(1));await shut(page);
    await page.evaluate(()=>window.cartaPop.openDish('l16'));await photo(page);await settled(page,'l16');await ok(`${piel} · sin precio dice «Consultar» y cabe en la ficha`,async()=>{const c=await card(page);assert.equal(c.price,'Consultar');assert.ok(c.inX)});
    await shot(page,`p-${piel}-copa-1440`);assert.deepEqual(errors,[]);await ctx.close();
  }
  for(const [w,h] of [[320,568],[740,360]]){const s=await demo({w,h,piel});for(const d of ['l4','l13']){await s.page.evaluate(d=>window.cartaPop.openDish(d),d);await settled(s.page,d);
    const z=await s.page.evaluate(()=>{const D=document.querySelector('.cp-stage');D.scrollTop=1e5;const b=[...D.querySelectorAll('.cp-cta')].pop().getBoundingClientRect();return {ok:b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&b.left>=0,ov:D.scrollWidth<=D.clientWidth+1}});
    await ok(`${piel} ${w}×${h} ${d} · se llega a la última acción sin desbordes a lo ancho`,()=>assert.deepEqual(z,{ok:true,ov:true}));await shut(s.page)}await s.ctx.close()}
}

const parts={
  gourmet:()=>skinPart('gourmet'),
  noir:()=>skinPart('noir'),
  atelier:()=>skinPart('atelier'),

  async premium(){
    {
      const {ctx,page,requests}=await demo();
      await ok('pop · no baja la hoja, el motor ni las fotos premium',()=>assert.ok(!requests.some(r=>/carta-viva/.test(r))));
      await page.selectOption('#skin','noir');await page.waitForFunction(()=>document.querySelector('.cp-root')?.dataset.skin==='noir');
      await ok('cambiar de piel en caliente · baja lo premium una sola vez',async()=>{await page.selectOption('#skin','gourmet');await page.waitForFunction(()=>document.querySelector('.cp-root')?.dataset.skin==='gourmet');assert.equal(requests.filter(r=>r==='carta-viva-premium.js').length,1);assert.equal(requests.filter(r=>r==='carta-viva-premium.css').length,1)});
      await page.selectOption('#nop','library');await photos(page,false);await page.evaluate(()=>window.cartaPop.openDish('l3'));await photo(page);await settled(page,'l3');
      await ok('platos sin foto · el local puede pedir la foto de biblioteca, y la ficha dice que es orientativa',async()=>assert.match((await card(page)).generic,/no es la foto/));await shut(page);await photos(page,true);
      const m=await page.evaluate(()=>{const S=window.CartaPop.settings,M=x=>window.CartaPop.model({dishes:[{id:'a',name:'Pan'},{id:'b',name:'Sopa',image:'https://x.test/a.jpg'}]},x).report;
        return {def:[S({skin:'noir'}).textOnly,S({skin:'clasico'}).textOnly,S({skin:'noir',noPhoto:'library'}).textOnly,S({skin:'clasico',noPhoto:'text'}).textOnly],accent:[S({accent:'rojo'}).accent,S({accent:'#AA3300'}).accent],text:M({skin:'gourmet'}).onlyText,miss:M({skin:'gourmet'}).missing,lib:M({skin:'gourmet',noPhoto:'library'}).missing}});
      await ok('modelo · en premium, sin foto = solo texto; en pop, foto orientativa; el local manda sobre las dos',()=>assert.deepEqual(m,{def:[true,false,false,true],accent:['','#AA3300'],text:['Pan'],miss:[],lib:['Pan']}));
      for(const [skin,color] of [['gourmet','#ffee00'],['noir','#101060'],['atelier','#ffee00']]){
        await page.evaluate(([skin,accent])=>{const h=document.createElement('div');h.id='t-'+skin;document.body.append(h);window.__m=window.CartaPop.mount(h,window.CARTA_VIVA_DEMO,{enabled:true,skin,accent,firma:'l5'},{covers:false})},[skin,color]);
        const v=await page.evaluate(id=>{const r=document.querySelector(id+' .cp-root'),L=h=>{const [a,b,c]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a+.7152*b+.0722*c},x=L(r.style.getPropertyValue('--accent')),y=L(r.style.getPropertyValue('--paper'));window.__m.destroy();return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},'#t-'+skin);
        await ok(`${skin} · una tinta ilegible (${color}) se ajusta hasta leerse`,()=>assert.ok(v>=4.5,String(v)));
      }
      await ctx.close();
    }
    {
      const {ctx,page,errors}=await demo({piel:'noir'});
      await page.locator('[data-cat="fuego"] .cp-cat-btn').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>window.cartaPop.state().open==='fuego');await page.keyboard.press('Tab');
      await ok('teclado · Enter en la categoría y Tab entra en su primer plato',async()=>assert.equal(await page.evaluate(()=>document.activeElement.dataset.dish),'l8'));
      await page.keyboard.press('Enter');await settled(page,'l8');
      await ok('lector · diálogo con el nombre del plato, foco en él, luz y humo decorativos, y lista real detrás',async()=>assert.deepEqual(await page.evaluate(()=>{const D=document.querySelector('.cp-stage');return {modal:D.matches(':modal'),label:document.getElementById(D.getAttribute('aria-labelledby')).querySelector('.cp-sr').textContent,focus:document.activeElement.id,out:[...D.querySelectorAll('canvas,[class*=cv-]')].filter(n=>!n.closest('[aria-hidden=true]')).length,items:document.querySelectorAll('.cp-list>li>button').length}}),{modal:true,label:'Presa ibérica',focus:'cp-name',out:0,items:16}));
      await page.keyboard.press('Escape');await closed(page);await ok('Escape vuelve a su fila',async()=>assert.equal(await page.evaluate(()=>document.activeElement.dataset.dish),'l8'));
      assert.deepEqual(errors,[]);await ctx.close();
    }
    for(const piel of ['gourmet','noir','atelier']){
      const {ctx,page,errors}=await demo({w:390,h:844,reduced:true,piel});await page.evaluate(()=>window.cartaPop.openDish('l5'));await photo(page);await settled(page,'l5');await page.waitForFunction(()=>+document.querySelector('.cp-dish').style.opacity>.99);
      /* la letra puede llegar tarde y hacer medir otra vez: eso no es movimiento */
      await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400);
      const S=()=>page.evaluate(()=>['.cp-dish','.cv-light','.cv-beam','.cp-front','.cp-frontc'].map(s=>document.querySelector('.cp-stage '+s)?.style.transform||'').join('|')),a=await S();await page.waitForTimeout(700);const b=await S(),c=await card(page);
      await ok(`${piel} · movimiento reducido: fundido simple, foco y luz quietos, ficha completa`,async()=>{assert.equal(a,b);assert.equal(await page.evaluate(()=>document.querySelector('.cp-fly-a').style.opacity),'0');assert.ok(c.op>.99&&c.nameOp>.99&&c.bottom<=c.h+1)});
      assert.deepEqual(errors,[]);await ctx.close();
    }
    await ok('imágenes · las 16 en la biblioteca y con procedencia',()=>{const C=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/biblioteca/catalogo.json'),'utf8')),lib=(C.familias['motor-carta-viva']||[]).map(x=>x.file),P=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/carta-viva/PROVENANCE.json'),'utf8')),mine=fs.readdirSync(path.join(ROOT,'assets/carta-viva')).filter(x=>x.endsWith('.webp'));assert.equal(mine.length,16);for(const x of mine){assert.ok(lib.includes('assets/carta-viva/'+x),x);assert.ok(P.piezas[x.slice(0,-5)]?.generacion?.job,x)}});
  },

  async estudioPremium(){
    const {ctx,page,errors}=await open();
    await boot(page);await page.evaluate(()=>document.querySelector('.studio-open').click());
    await page.waitForFunction(()=>document.documentElement.dataset.cartaPopStudio==='ready',null,{timeout:30000});await page.evaluate(()=>window.RestaurantCartaPopStudio.show());
    const get=()=>page.evaluate(()=>window.RestaurantStudioConfig.get('modules.cartaPop')),inner=()=>page.evaluate(()=>window.RestaurantCartaPopStudio.frame.contentDocument.querySelector('.cp-root')?.dataset.skin);
    await page.waitForFunction(()=>window.RestaurantCartaPopStudio.frame.contentDocument?.documentElement?.dataset.cartaPopReady==='1',null,{timeout:30000});
    await ok('Studio · dos familias de piel, pop y premium',async()=>assert.deepEqual([await page.locator('.cps-fam').count(),await page.locator('.cps-skin').count()],[2,5]));
    await page.locator('[data-cps="skin-noir"]').click();await page.waitForFunction(()=>window.RestaurantCartaPopStudio.frame.contentDocument.querySelector('.cp-root')?.dataset.skin==='noir',null,{timeout:15000});
    await ok('Studio premium · la previa cambia y desaparecen los controles pop',async()=>{assert.equal(await inner(),'noir');assert.equal(await page.locator('[data-cps="ono"],[data-cps^="tf-"],[data-cps^="color-"]').count(),0);assert.deepEqual(await page.locator('[data-cps="intensity"] option').allTextContents(),['Sutil','Media'])});
    await page.selectOption('[data-cps="intensity"]','0');await page.selectOption('[data-cps="noPhoto"]','library');await page.locator('[data-cps="accent"]').evaluate(i=>{i.value='#a05a3c';i.dispatchEvent(new Event('change'))});
    const v=await get();await ok('Studio premium · guarda piel, intensidad, qué hacer sin foto y tinta',()=>{assert.equal(v.skin,'noir');assert.equal(v.intensity,0);assert.equal(v.noPhoto,'library');assert.equal(v.accent,'#a05a3c');assert.equal(v.enabled,false);assert.ok(!('textOnly' in v))});
    await page.waitForTimeout(1200);await shot(page,'p-studio-noir-1440');
    await page.evaluate(()=>window.RestaurantStudioConfig.flush?.());await page.reload();await ready(page);await ok('Studio premium · tras recargar, lo elegido sigue',async()=>assert.deepEqual(await get(),v));
    assert.deepEqual(errors.filter(e=>!/404/.test(e)),[]);await ctx.close();
  },

  async publicaPremium(){
    for(const [w,skin] of [[1440,'gourmet'],[390,'noir'],[390,'gourmet'],[1440,'noir'],[1440,'atelier'],[390,'atelier']]){
      const {ctx,page,errors,requests}=await open({w,h:w===390?844:900});await boot(page);
      await page.evaluate(skin=>{const C=window.RestaurantStudioConfig,D=C.get('dishes');C.set('modules.cartaPop',{enabled:true,skin,firma:D[0].id});C.set('modules.order.enabled',true)},skin);
      await page.waitForFunction(()=>document.documentElement.dataset.cartaPop==='awake',null,{timeout:30000});await page.evaluate(()=>document.querySelector('#carta-pop').scrollIntoView({behavior:'instant'}));await page.waitForFunction(()=>document.querySelector('.cp-hoy[data-on]'),null,{timeout:20000});await page.waitForTimeout(2000);await shot(page,`p-web-${skin}-${w}`);
      await ok(`web ${w} ${skin} · sustituye a la carta de siempre sin nada pop ni desbordes`,async()=>{const r=await page.evaluate(()=>{const s=document.getElementById('signature');return [s.hidden,document.querySelector('#carta-pop').offsetHeight>300,document.documentElement.scrollWidth<=innerWidth+1,document.querySelector('#carta-pop .cp-root').dataset.skin]});assert.deepEqual(r,[true,true,true,skin]);assert.deepEqual(await popSeen(page),[]);assert.ok(!requests.some(x=>x.startsWith('assets/carta-pop/')))});
      const d=await page.evaluate(()=>{const x=window.cartaPop.model.flat.find(y=>!y.id.startsWith('bodega'));window.cartaPop.openDish(x.id);return x});if(!d.textOnly)await photo(page);await settled(page,d.id);await page.waitForTimeout(300);await shot(page,`p-web-plato-${skin}-${w}`);const c=await card(page);
      await ok(`web ${w} ${skin} · ficha con los datos del proyecto y las acciones de la web`,()=>{assert.equal(c.name,d.name);assert.equal(c.price,d.price);assert.ok(c.cta.length>=1&&c.inX&&c.nameFits,JSON.stringify(c))});
      await page.keyboard.press('Escape');await closed(page);await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cartaPop',{enabled:false}));await page.waitForFunction(()=>!document.querySelector('#carta-pop'));
      await ok(`web ${w} ${skin} · al desmarcarla vuelve la de siempre`,async()=>{assert.equal(await page.evaluate(()=>document.getElementById('signature').hidden),false);assert.deepEqual(errors.filter(e=>!/404/.test(e)),[])});await ctx.close();
    }
  },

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
      await page.waitForFunction(()=>document.querySelector('.cp-hoy[data-on]'));await page.waitForTimeout(900);await shot(page,'01-portada-390');
      /* las viñetas bajan su foto al acercarse; cuántas caben al abrir depende de la letra del sistema */
      await page.locator('[data-cat="entrantes"]').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.cp-cat-art[data-on]'));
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
      const own=await page.evaluate(()=>[window.CARTA_POP_DEMO,window.CARTA_VIVA_DEMO].flatMap(c=>c.dishes.map(d=>[d.name,d.image])));
      await ok('demo · los 35 platos de las dos cartas tienen su propia foto, y ninguna se repite',()=>{
        assert.equal(own.length,35);for(const [name,image] of own)assert.ok(image&&fs.existsSync(path.join(ROOT,image)),name+' → '+(image||'sin foto'));
        assert.equal(new Set(own.map(x=>x[1])).size,own.length);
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
    /* el proyecto llega (o se deshace) con el panel ya abierto */
    await page.evaluate(v=>window.RestaurantStudioConfig.set('modules.cartaPop',{...v,skin:'noir'}),v);
    await ok('Studio · si el proyecto cambia por otro lado, el panel y la previa enseñan la piel que de verdad está puesta',async()=>{assert.equal(await page.locator('[data-cps="skin-noir"]').getAttribute('aria-pressed'),'true');
      await page.waitForFunction(()=>window.RestaurantCartaPopStudio.frame.contentDocument.querySelector('.cp-root')?.dataset.skin==='noir',null,{timeout:10000})});
    await page.evaluate(v=>window.RestaurantStudioConfig.set('modules.cartaPop',v),v);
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
  for(const p of only.length?only:Object.keys(parts))await parts[p]();
  console.log(`\nCarta Viva: ${pass} comprobaciones en verde`);
}finally{await browser.close();server.close()}
