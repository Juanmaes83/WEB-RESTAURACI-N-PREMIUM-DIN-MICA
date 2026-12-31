/* P8 · la ficha del plato no da saltos: mientras la foto vuela, su hueco está guardado, al abrir y al cerrar.
   node --import ./tests/support/local-resources.mjs tests/ficha-sin-salto-e2e.mjs   (MOTOR=webkit|firefox · FOTOS=<carpeta>) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS,HOST=`http://localhost:${new URL(url).port}`;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
const br=await pw[MOTOR].launch(MOTOR==='chromium'?{args:['--no-sandbox']}:{});let n=0,mal=0;
const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'\n',e.message)}};
/* apunta dónde está el título en cada fotograma mientras se abre o se cierra */
const mide=(p,que)=>p.evaluate(async que=>{const T=document.querySelector('#detail-title'),D=document.querySelector('#dish-detail'),V=document.querySelector('#detail-visual'),L=[],sitio=()=>Math.round(T.getBoundingClientRect().top+D.scrollTop+(T.closest('.detail-copy')?.scrollTop||0));
  const vuela=()=>{const x=V.querySelector('.orbit-dish');return x&&getComputedStyle(x).position==='absolute'};if(que==='abre')document.querySelector('#explore-dish').click();else{L.push(sitio());document.querySelector('#detail-close').click()}
  let vuelo=false;const t0=performance.now();while(performance.now()-t0<1600){await new Promise(requestAnimationFrame);if(!D.classList.contains('is-open'))break;vuelo||=vuela();L.push(sitio())}
  return {salto:Math.max(...L)-Math.min(...L),veces:L.length,vuelo,hueco:V.style.minHeight,alto:V.offsetHeight}},que);
const want=process.argv.slice(2);
for(const [w,h] of [[320,640],[390,844],[820,1180],[1280,800]].filter(x=>!want.length||want.includes(String(x[0]))))for(const calma of w===390?[false,true]:[false])await ok(`${w} px${calma?', con movimiento reducido':''}: el texto no se mueve al abrir ni al cerrar`,async()=>{
  const x=await br.newContext({viewport:{width:w,height:h},locale:'es-ES',reducedMotion:calma?'reduce':'no-preference'}),p=await x.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));
  await p.route('**/api/**',r=>r.fulfill({json:{ok:true,enabled:false}}));await p.goto(HOST+'/');await p.waitForFunction(()=>document.documentElement.dataset.class6Open==='ready'&&document.querySelector('#explore-dish')&&document.querySelector('#orbit-stage .orbit-dish'),null,{timeout:20000});
  /* con movimiento reducido todo lleva una transición de 0,001 ms: aquí se alarga para que, si el hueco la hereda, se vea siempre y no una vez de cada muchas */
  if(calma)await p.addStyleTag({content:'*{transition-duration:400ms!important}'});
  const a=await mide(p,'abre');if(FOTOS)await p.screenshot({path:`${FOTOS}/${MOTOR}-${w}${calma?'-calma':''}.png`});const c=await mide(p,'cierra'),b=await mide(p,'abre');console.log(`  ${w}: abrir ${a.salto} px · cerrar ${c.salto} px · otra vez ${b.salto} px (${a.veces} fotogramas)`);
  assert.ok(a.veces>5&&a.vuelo,'se ha visto volar la foto');for(const k of [a,c,b])assert.ok(k.salto<=2,`salta ${k.salto} px`);assert.equal(a.hueco,'','al aterrizar no queda ninguna medida puesta');assert.deepEqual(E,[]);await x.close()});
await ok('abrir y cerrar a toda prisa: se cierra bien y no deja medidas puestas',async()=>{
  const x=await br.newContext({viewport:{width:390,height:844}}),p=await x.newPage();await p.route('**/api/**',r=>r.fulfill({json:{ok:true,enabled:false}}));await p.goto(HOST+'/');await p.waitForFunction(()=>document.documentElement.dataset.class6Open==='ready'&&document.querySelector('#explore-dish')&&document.querySelector('#orbit-stage .orbit-dish'),null,{timeout:20000});
  await p.evaluate(async()=>{const s=t=>new Promise(r=>setTimeout(r,t));document.querySelector('#explore-dish').click();await s(150);document.querySelector('#detail-close').click();await s(150);document.querySelector('#detail-close').click()});
  await p.waitForFunction(()=>!document.querySelector('#dish-detail').classList.contains('is-open'),null,{timeout:8000});assert.deepEqual(await p.evaluate(()=>[document.querySelector('#detail-visual').style.minHeight,document.querySelectorAll('#detail-visual .orbit-dish').length]),['',0]);await x.close()});
await br.close();server.close();console.log(`ficha-sin-salto (${MOTOR}): ${n} PASS · ${mal} FAIL`);process.exitCode=mal?1:0;
