/* Studio legible (C16, 29/12/2026) · en TODO el Studio, nada por debajo de 12 px ni de 4,5 de contraste, y lo que se pulsa mide 44. Datos INVENTADOS, sin red.
     node --import ./tests/support/local-resources.mjs tests/studio-legible-e2e.mjs [reglas] [1440] [1440b] [390] [390b] [320] [320b] [ingles] [antiguo] · MOTOR=webkit · COMO_SAFARI=1 · FOTOS=<carpeta> · SOLO=<sección>
   · un ancho: abre cada sección, cada pestaña y cada desplegable, y mide. La «b» es la otra mitad, para ir a la vez.
   · ingles y antiguo: lo mismo en inglés, y con el menú de antes.
   · reglas: apagado no baja nada, la web del local no cambia, al quitarlo todo vuelve a ser igual, y una pieza que llegue mañana con letra de 9 px sale legible. */
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdir} from 'node:fs/promises';import {startServer} from '/tmp/claude-0/s/483935404854/scratchpad/pal-wt/tests/static-server.mjs';import {medir} from '/tmp/claude-0/s/483935404854/scratchpad/pal-wt/tests/support/medir-legible.mjs';
const pw=createRequire('/tmp/claude-0/s/483935404854/scratchpad/pal-wt/tests/x.js')('playwright'),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS||'',SOLO=process.env.SOLO,want=process.argv.slice(2),part=k=>!want.length||want.includes(k);if(FOTOS)await mkdir(FOTOS,{recursive:true});
const {url,server}=await startServer(0),port=new URL(url).port,SAFARI=MOTOR==='webkit'||!!process.env.COMO_SAFARI,HOST=SAFARI?`http://localhost:${port}`:`http://pr.test:${port}`;
const br=await (MOTOR==='webkit'?pw.webkit.launch():pw.chromium.launch({args:['--host-resolver-rules=MAP pr.test 127.0.0.1']}));let n=0;const ok=async(t,f)=>{const r=await f();n++;console.log('PASS',t,r||'')};

async function abre({legible=true,orden=true,w=1440,h=900,ingles=false}={}){
  const c=await br.newContext({viewport:{width:w,height:h},locale:ingles?'en-GB':'es-ES'}),p=await c.newPage();p.bad=[];p.got=[];p.on('pageerror',e=>p.bad.push(e.message));p.on('request',r=>p.got.push(r.url()));
  await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:orden,menu:orden?'zonas':'pestanas'}:a==='studio-palabras-status'?{ok:true,enabled:process.env.PAL!=='0',textos:'claros'}:a==='studio-legible-status'?{ok:true,enabled:legible}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:/-status$/.test(a)}})});
  await p.goto(HOST+'/');await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});
  await p.evaluate(()=>document.querySelector('.studio-open').click());
  /* en localhost el producto no pregunta: en el motor de Safari se cargan los mismos ficheros a mano */
  if(SAFARI)for(const f of ['dos-idiomas.js','accesos-datos.js','accesos-studio.js',...(orden?['studio-orden-datos.js','studio-orden.js']:[]),...(legible?['studio-legible.js']:[])])await p.addScriptTag({url:HOST+'/'+f});
  await p.waitForFunction(k=>document.documentElement.dataset[k[0]]===k[1],orden?['studioOrden','listo']:['accesosStudio','ready'],{timeout:30000});if(legible)await p.waitForFunction(()=>window.RestaurantStudioLegible,null,{timeout:30000});
  await p.waitForFunction(()=>{const n=document.querySelectorAll('#studio .studio-nav [data-panel]').length,w=window;if(w.__n!==n){w.__n=n;w.__t=Date.now()}return n>45&&Date.now()-w.__t>1200},null,{timeout:60000,polling:100});return p;
}
const end=async p=>{assert.deepEqual(p.bad,[]);await p.context().close()};
/* quieto: la sección ha terminado de pintarse y la hoja está al día */
const quieto=p=>p.evaluate(async()=>{let antes='',t=Date.now();for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,50));const k=document.querySelectorAll('#studio *').length+'|'+(window.RestaurantStudioLegible?.state().alDia??true);if(k!==antes||/false$/.test(k)){t=Date.now();antes=k}else if(Date.now()-t>280)return}});

import {writeFileSync} from 'node:fs';
const coge=()=>{const O=[],raiz=document.querySelector('#studio-scroll'),cam=e=>{const c=n=>n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+[...n.classList].slice(0,2).map(x=>'.'+x).join('');return (e.parentElement?c(e.parentElement)+'>':'')+c(e)},
 nombre=e=>{const l=[...(e.labels||[])].map(x=>x.innerText).join(' ').trim();return e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')||'').split(/\s+/).map(i=>document.getElementById(i)?.textContent||'').join(' ').trim()||l||e.title||''};
 const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const x=n.data.replace(/\s+/g,' ').trim(),e=n.parentElement;if(!x||/^(STYLE|SCRIPT|TEXTAREA)$/.test(e.tagName))continue;const op=e.tagName==='OPTION';if(!(op?e.closest('select')?.checkVisibility():e.checkVisibility()))continue;O.push([op?'opcion':'texto',x,cam(e)])}
 for(const e of raiz.querySelectorAll('*')){if(!e.checkVisibility())continue;for(const a of ['placeholder','aria-label','title','alt'])if(e.getAttribute(a)?.trim())O.push([a,e.getAttribute(a).trim(),cam(e)]);if(e.matches('input:not([type=hidden]),select,textarea')){if(!nombre(e))O.push(['SIN NOMBRE',e.type+' '+(e.name||e.dataset.path||e.id||''),cam(e)+' cerca:'+(e.closest('label,div,li')?.innerText||'').replace(/\s+/g,' ').slice(0,60)]);if(e.matches('input:not([type]),input[type=text],textarea')&&e.value)O.push(['valor',e.value.slice(0,120),cam(e)+' '+(e.dataset.path||'')])}}
 return O};
const ing=process.env.EN==='1',mitad=+process.argv[2],p=await abre({ingles:ing}),R={};
if(ing){await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='EN').click());await p.waitForFunction(()=>/Customers/.test(document.querySelector('.sto-zonas').textContent),null,{timeout:15000})}
const ids=(await p.evaluate(()=>[...[...document.querySelectorAll('.sto-zonas [data-zona]')].map(x=>x.dataset.zona),...RestaurantStudioOrden.state().hay])).filter((k,i,l)=>l.indexOf(k)===i&&i%4===mitad);
for(const id of ids){await p.evaluate(id=>RestaurantStudioOrden.va(id),id);const h=Math.max(1,await p.locator('.sto-hojas button').count());for(let k=0;k<h;k++){if(k)await p.evaluate(h=>document.querySelectorAll('.sto-hojas button')[h]?.click(),k);await quieto(p);await p.evaluate(()=>{document.querySelector('.sto-mas')?.click();for(const d of document.querySelectorAll('#studio-scroll details:not([open])'))if(d.checkVisibility())d.open=true});await quieto(p);R[id+(k?'~'+k:'')]=await p.evaluate(coge)}}
writeFileSync(`/tmp/claude-0/s/483935404854/scratchpad/dev/f4/despues-${ing?'en':'es'}-${mitad}.json`,JSON.stringify(R));console.log(Object.keys(R).length,Object.values(R).flat().length,p.bad);await br.close();server.close();process.exit(0);
