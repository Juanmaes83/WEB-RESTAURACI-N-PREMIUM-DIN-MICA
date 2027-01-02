import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';
const R='/tmp/claude-0/s/483935404854/scratchpad/ex13-wt',T={mjs:'text/javascript',js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'};
const s=createServer(async(q,r)=>{const p=q.url.split('?')[0];try{let d=await readFile(R+p);
 if(p==='/commerce/experiencias.mjs')d=d.toString().replace("['chef','EX01'","['portada','EX13','La portada de tu noche','Tu foto en portada.',0,Infinity,0],\n  ['chef','EX01'");
 if(p==='/experiencias.mjs')d=d.toString().replace("MODULO={","MODULO={EX13:['portada-noche/index','mount'],").replace('m[fn](sitio,{...opciones(id,D,{lang:I.lang(),brand:D.name||\'\'})',"m[fn](sitio,{...(id==='portada'?{lang:I.lang(),brand:D.name,marca:D.marca}:opciones(id,D,{lang:I.lang(),brand:D.name||''}))");
 r.setHeader('content-type',T[p.split('.').pop()]||'application/octet-stream');r.end(d)}catch{r.writeHead(404);r.end()}});await new Promise(o=>s.listen(0,o));
const U='http://127.0.0.1:'+s.address().port,A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const L={[A]:{name:'Casa Uno',marca:{name:'Casa Uno',accent:'#ffee00',ink:'#101010',paper:'#ffffff',font:'Caveat'}},[B]:{name:'',marca:{name:''}}};
const b=await chromium.launch();let mal=0;const ok=(t,v,x='')=>{if(!v)mal++;console.log(v?'PASS':'FAIL',t,x)};
async function caso(w,r,lang){const c=await b.newContext({viewport:{width:w,height:w<500?640:900},reducedMotion:'reduce',locale:lang}),p=await c.newPage();const Q=[],E=[];p.on('request',q=>Q.push([q.method(),q.url(),q.postDataBuffer()?.length||0]));p.on('pageerror',e=>E.push(e.message));
 await p.route('**/api/**',q=>q.fulfill({json:{ok:true,enabled:true,juegos:['portada','numero'],menu:[{id:'a',es:'Pan',en:'Bread',image:null,price:'1 €',allergens:null}],ajustes:{},...L[r]}}));
 await p.goto(`${U}/experiencias.html?r=${r}&juego=portada`);return {c,p,Q,E}}
await Promise.all([[320,'es-ES'],[1200,'en-GB']].map(async([w,l])=>{const {c,p,Q,E}=await caso(w,A,l);await p.locator('[data-k=elegir]').waitFor();const n0=Q.length,t0=Date.now();
 await p.screenshot({path:`ex13-host-${w}.png`});
 await p.locator('input[type=file]').setInputFiles('gps.jpg');await p.locator('[role=tablist]').waitFor({timeout:40000});ok(w+' foto de 48 Mpx abierta',1,Date.now()-t0+' ms');
 const mide=()=>p.evaluate(()=>{const r=document.querySelector('.ex-sitio').firstElementChild.shadowRoot;return {ancho:document.documentElement.scrollWidth-innerWidth,peq:[...r.querySelectorAll('button,input:not([type=file]):not([type=checkbox])')].filter(e=>e.offsetParent).map(e=>[e.textContent||e.id,e.getBoundingClientRect()]).filter(([,b])=>b.height<44||b.width<44).map(x=>x[0]),letra:[...r.querySelectorAll('*')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length}});
 for(const t of ['foto','texto','estilo']){await p.locator('#t-'+t).click();const m=await mide();ok(`${w} ${t}: sin desborde, 44 px, letra 14`,m.ancho<=0&&!m.peq.length&&!m.letra,JSON.stringify(m))}
 await p.screenshot({path:`ex13-edit-${w}.png`,fullPage:true});
 for(const [i,x] of [['casa','historia'],['papel','mensaje'],['cartel','historia']].entries()){await p.locator(`[data-v=${x[0]}]`).click();await p.locator('[data-k=hacer]').click();await p.locator('[data-imagen=lista]').waitFor({timeout:20000});await p.locator(`.formas [data-v=${x[1]}]`).click();await p.locator('[data-imagen=lista]').waitFor();
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator('[data-k=guardar]').click()]);const f=`ex13-${w}-${i}.jpg`;await d.saveAs(f);const z=await readFile(f);ok(`${w} ${x} sin EXIF`,!z.includes('Exif')&&!z.includes('MARCAMOVIL')&&!z.includes('GPS'),d.suggestedFilename());await p.locator('[data-k=volver]').click();await p.locator('#t-estilo').click()}
 const g=await p.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length,document.cookie,(await caches.keys()).length]);console.log(w,'almacén',JSON.stringify(g),await p.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage})));
 const N=Q.slice(n0).filter(q=>!q[1].startsWith('blob:'));ok(w+' sin red tras elegir la foto',!N.length,JSON.stringify(N));
 await p.locator('[data-mas]').first().click();await p.locator('button[data-juego=portada]').waitFor();ok(w+' vuelve a los juegos y desmonta',await p.locator('.ex-sitio').count()===0);
 await p.goForward().catch(()=>{});ok(w+' sin errores',!E.length,E.join());await c.close()}));
{const {c,p,E}=await caso(390,B,'es-ES');await p.waitForTimeout(1500);console.log('SIN NOMBRE →',await p.locator('#app').innerText(),'| estado',await p.evaluate(()=>document.documentElement.dataset.experiencias),'| errores sueltos',E.length);const x=p.getByRole('button',{name:'Más juegos'});ok('sin nombre hay salida',await x.count());await x.click();ok('sin nombre: vuelve a la lista',await p.locator('button[data-juego=numero]').count());await c.close()}
await b.close();s.close();console.log('fallos',mal);
