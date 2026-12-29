/* Studio legible (C16, 29/12/2026) · en TODO el Studio, nada por debajo de 12 px ni de 4,5 de contraste, y lo que se pulsa mide 44. Datos INVENTADOS, sin red.
     node --import ./tests/support/local-resources.mjs tests/studio-legible-e2e.mjs [reglas] [1440] [1440b] [390] [390b] [320] [320b] [ingles] [antiguo] · MOTOR=webkit · COMO_SAFARI=1 · FOTOS=<carpeta> · SOLO=<sección>
   · un ancho: abre cada sección, cada pestaña y cada desplegable, y mide. La «b» es la otra mitad, para ir a la vez.
   · ingles y antiguo: lo mismo en inglés, y con el menú de antes.
   · reglas: apagado no baja nada, la web del local no cambia, al quitarlo todo vuelve a ser igual, y una pieza que llegue mañana con letra de 9 px sale legible. */
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdir} from 'node:fs/promises';import {startServer} from './static-server.mjs';import {medir} from './support/medir-legible.mjs';
const pw=createRequire(import.meta.url)('playwright'),MOTOR=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS||'',SOLO=process.env.SOLO,want=process.argv.slice(2),part=k=>!want.length||want.includes(k);if(FOTOS)await mkdir(FOTOS,{recursive:true});
const {url,server}=await startServer(0),port=new URL(url).port,SAFARI=MOTOR==='webkit'||!!process.env.COMO_SAFARI,HOST=SAFARI?`http://localhost:${port}`:`http://pr.test:${port}`;
const br=await (MOTOR==='webkit'?pw.webkit.launch():pw.chromium.launch({args:['--host-resolver-rules=MAP pr.test 127.0.0.1']}));let n=0;const ok=async(t,f)=>{const r=await f();n++;console.log('PASS',t,r||'')};

async function abre({legible=true,orden=true,w=1440,h=900,ingles=false}={}){
  const c=await br.newContext({viewport:{width:w,height:h},locale:ingles?'en-GB':'es-ES'}),p=await c.newPage();p.bad=[];p.got=[];p.on('pageerror',e=>p.bad.push(e.message));p.on('request',r=>p.got.push(r.url()));
  await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:orden,menu:orden?'zonas':'pestanas'}:a==='studio-legible-status'?{ok:true,enabled:legible}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:/-status$/.test(a)}})});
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
const FALLOS=['min','low','btn','corta','pisa','campo','fuga'];
async function mira(p,k){
  const lee=async()=>{const o=await p.evaluate(medir),mal=[];if(process.env.SOBRE)for(const x of o.sobre)console.log('sobre foto ·',k,'·',x);o.campo=o.campo.filter(x=>!/>select$/.test(x)); /* un desplegable con una opción larga la recorta, como en cualquier página; un número cortado engaña */
    for(const f of FALLOS)for(const x of o[f])mal.push(`${k} · ${f} · ${x}`);const sale=await p.evaluate(()=>{const s=document.querySelector('#studio-scroll');return s.scrollWidth-s.clientWidth});if(sale>1)mal.push(`${k} · se sale ${sale} px`);return [o.n,mal]};
  await quieto(p);await p.evaluate(()=>{for(const d of document.querySelectorAll('#studio-scroll details:not([open])'))if(d.checkVisibility())d.open=true});await quieto(p);
  let r=await lee();if(r[1].length){await p.waitForTimeout(900);r=await lee()} /* a mitad de una transición un color aún no es el suyo */
  if(FOTOS){await p.evaluate(()=>{document.querySelector('#studio-scroll').scrollTop=0});await p.screenshot({path:`${FOTOS}/${MOTOR}-${p.viewportSize().width}-${k.replace(/\W/g,'_')}.png`})}return r;
}
async function todo(o,mitad){
  const p=await abre(o),mal=[];let textos=0,sitios=0;
  const ids=(o.orden===false?await p.evaluate(()=>[...document.querySelectorAll('#studio .studio-nav [data-panel]')].filter(b=>!b.hidden).map(b=>b.dataset.panel)):await p.evaluate(()=>['inicio',...[...document.querySelectorAll('.sto-zonas [data-zona]')].map(x=>x.dataset.zona),...RestaurantStudioOrden.state().hay])).filter((k,i,l)=>l.indexOf(k)===i).filter((k,i)=>SOLO?k===SOLO:mitad===undefined||i%2===mitad);
  assert.ok(SOLO||ids.length>20,ids.join());
  if(o.ingles)await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='EN').click()),await p.waitForFunction(()=>/Customers/.test(document.querySelector('.sto-zonas').textContent),null,{timeout:15000});
  for(const id of ids){await p.evaluate(([id,viejo])=>viejo?document.querySelector(`#studio .studio-nav [data-panel="${id}"]`).click():RestaurantStudioOrden.va(id),[id,o.orden===false]);
    const hojas=o.orden===false?1:Math.max(1,await p.locator('.sto-hojas button').count());
    for(let h=0;h<hojas;h++){if(h)await p.evaluate(h=>document.querySelectorAll('.sto-hojas button')[h]?.click(),h);const [n,m]=await mira(p,id+(h?'~'+h:''));textos+=n;sitios++;mal.push(...m)}}
  assert.deepEqual(mal.slice(0,40),[],`${mal.length} fallos`);await end(p);return `· ${sitios} pantallas, ${textos} textos`;
}
for(const [w,h] of [[1440,900],[390,800],[320,700]])for(const [m,s] of [[0,''],[1,'b']])if(part(w+s))await ok(`${w} px · todo se lee y se pulsa (${m+1} de 2)`,()=>todo({w,h},m));
if(part('ingles'))await ok('320 px en inglés · los textos más largos también caben',()=>todo({w:320,h:700,ingles:true},0));
if(part('antiguo'))await ok('con el menú de antes también',()=>todo({orden:false},0));

if(part('reglas')){
  const huella=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].map(e=>{const s=getComputedStyle(e);return [e.tagName,s.fontSize,s.color,s.letterSpacing,s.textTransform,s.minHeight,s.lineHeight,s.opacity,s.display].join()}),sel);
  if(!SAFARI)await ok('apagado · no se descarga nada y el Studio sale como siempre',async()=>{const p=await abre({legible:false});assert.equal(p.got.some(u=>/studio-legible\.js/.test(u)),false);assert.equal(await p.locator('#studio-legible').count(),0);await end(p)});
  await ok('la web del local no cambia, y se quita entero y se vuelve a poner igual',async()=>{const p=await abre();await p.evaluate(()=>RestaurantStudioOrden.va('platos'));await quieto(p);
    await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});await quieto(p);const web=(await huella(p,'main *, footer *')),dentro=await huella(p,'#studio *');await p.evaluate(()=>RestaurantStudioLegible.off());const web2=await huella(p,'main *, footer *'),sin=await huella(p,'#studio *');
    assert.ok(web.length>50,web.length);assert.deepEqual(web.filter((x,i)=>x!==web2[i]).slice(0,3),[]);assert.notDeepEqual(dentro,sin);assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#studio-legible').length,document.documentElement.dataset.studioLegible??null]),[0,null]);await p.evaluate(()=>RestaurantStudioLegible.on());await quieto(p);const otra=await huella(p,'#studio *');assert.equal(otra.length,dentro.length);assert.deepEqual(otra.map((x,i)=>x===dentro[i]?'':dentro[i]+' → '+x).filter(Boolean).slice(0,6),[]);await end(p)});
  await ok('la muestra de «La entrada» se ve igual que la verá el cliente',async()=>{const p=await abre();await p.evaluate(()=>{RestaurantStudioOrden.va('entrada');for(const d of document.querySelectorAll('#studio-scroll details'))d.open=true});await p.waitForSelector('#studio .le-ticket',{timeout:20000});await quieto(p);await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});await quieto(p);const con=await huella(p,'#studio .le, #studio .le *');await p.evaluate(()=>RestaurantStudioLegible.off());const sin=await huella(p,'#studio .le, #studio .le *');assert.ok(con.length>15,con.length);assert.deepEqual(con.map((x,i)=>x===sin[i]?'':sin[i]+' → '+x).filter(Boolean).slice(0,6),[]);await end(p)});
  await ok('una pieza que llegue mañana con letra de 9 px, gris claro y botón de 30 sale legible; la jerarquía y los colores de verdad se respetan',async()=>{const p=await abre();await p.evaluate(()=>{RestaurantStudioOrden.va('marca');const s=document.createElement('style');s.textContent='.nueva b{font-size:9px;color:#aaa49a;letter-spacing:.2em;text-transform:uppercase}.nueva button{min-height:30px;font:600 11px/13px system-ui}.nueva h4{font-size:26px}.nueva p{font-size:11px;color:#b3261e}.nueva small{font-size:10px;opacity:.6}.nueva b::after{content:"x";font-size:8px}';document.head.append(s);const d=document.createElement('div');d.className='nueva';d.innerHTML='<h4>Uno</h4><b>Dos</b><p>Tres</p><small>Cuatro</small><button>Cinco</button>';document.querySelector('#studio .studio-panel:not([hidden])').append(d)});await quieto(p);
    const r=await p.evaluate(()=>{const f=q=>{const s=getComputedStyle(document.querySelector('.nueva '+q));return [s.fontSize,s.color,s.letterSpacing,s.textTransform,s.opacity]},b=document.querySelector('.nueva button');return {h4:f('h4')[0],b:f('b'),p:f('p').slice(0,2),small:[f('small')[0],f('small')[4]],btn:b.getBoundingClientRect().height,lh:parseFloat(getComputedStyle(b).lineHeight)/parseFloat(getComputedStyle(b).fontSize),tras:getComputedStyle(document.querySelector('.nueva b'),'::after').fontSize}});
    assert.deepEqual(r,{h4:'28px',b:['13px','rgb(95, 90, 82)','normal','none','1'],p:['16px','rgb(179, 38, 30)'],small:['13px','1'],btn:44,lh:r.lh,tras:'13px'});assert.ok(r.lh>=1.19,r.lh);await end(p)});
  await ok('lo que estás escribiendo no se toca: ni el texto ni el cursor, aunque llegue otra pieza',async()=>{const p=await abre();await p.evaluate(()=>RestaurantStudioOrden.va('marca'));const c=p.locator('#studio .studio-panel:not([hidden]) input[type=text],#studio .studio-panel:not([hidden]) [data-path="brand.name"]').first();await c.click();await c.fill('Casa fict');await p.evaluate(()=>{const s=document.createElement('style');s.textContent='.otra{font-size:8px}';document.head.append(s)});await quieto(p);await p.keyboard.type('icia');assert.equal(await c.inputValue(),'Casa ficticia');await end(p)});
  await ok('no trabaja de más: en reposo no se vuelve a escribir, y cada vuelta es corta',async()=>{const p=await abre();await quieto(p);const a=await p.evaluate(()=>RestaurantStudioLegible.state().veces);await p.waitForTimeout(1500);const s=await p.evaluate(()=>RestaurantStudioLegible.state());assert.equal(s.veces,a);assert.ok(s.veces<80,s.veces);await end(p);return `· ${s.rules} reglas, ${s.veces} vueltas, la última ${s.ms} ms`});
}
console.log(`studio-legible-e2e (${MOTOR}): ${n} en verde`);await br.close();server.close();process.exit(0);
