/* Vídeo de tus platos (M14) y La Reseña en Escena (28/12/2026, lote A).
     node tests/video-platos-e2e.mjs                 todo lo que puede hacer el motor elegido
     node tests/video-platos-e2e.mjs datos           una o varias partes: datos | pagina | movimientos | resena | movil | estudio | idiomas | archivo
     MOTOR=chrome   Chrome instalado: es el único que crea el H.264 real (parte «archivo»). MOTOR=webkit: motor de Safari.
   El Chromium de Playwright no trae H.264: ahí se comprueba que se dice con claridad y que no se entrega otra cosa.
   Con /api/quotes simulado y datos FICTICIOS. Capturas y vídeos en tests/screenshots/video-platos/ (sin versionar). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {videoPlatosEnabled} from '../server/commerce-http.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),SHOTS=path.join(ROOT,'tests','screenshots','video-platos');fs.mkdirSync(SHOTS,{recursive:true});
const MOTOR=process.env.MOTOR||'chromium',type=MOTOR==='webkit'?'webkit':'chromium';let only=process.argv.slice(2);
let pass=0;const ok=async(name,fn)=>{await fn();pass++;console.log('PASS',name)};
const {server,url}=await startServer(0),port=new URL(url).port,BASE=`http://127.0.0.1:${port}`,STUDIO=`http://video.test:${port}`;
const browser=await (pw.default?.[type]||pw[type]).launch(type==='webkit'?{}:{...(MOTOR==='chrome'?{channel:'chrome'}:{}),args:['--host-resolver-rules=MAP video.test 127.0.0.1']});
const shot=(p,n)=>p.screenshot({path:path.join(SHOTS,`${MOTOR}-${n}.png`)});
async function open({w=1280,h=860,enabled=true,fail=false,down=false,reduced=false}={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference',isMobile:w<600,hasTouch:w<600,acceptDownloads:true}),page=await ctx.newPage(),errors=[],requests=[],sent=[];
  /* el motor de Safari para Linux cierra la página con solo preguntarle por H.264 (comprobado el 28/12, sin nada nuestro cargado). No es Safari: allí se prueba sin codificador */
  if(type==='webkit'&&process.platform==='linux')await ctx.addInitScript(()=>{Object.defineProperty(window,'VideoEncoder',{value:undefined})});
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/favicon|404|fonts\.g/.test(m.text()))errors.push(m.text())});page.on('dialog',d=>d.accept().catch(()=>{}));
  page.on('request',r=>{requests.push(new URL(r.url()).pathname.replace(/^\//,''));if(r.method()!=='GET')sent.push(r.url())});
  await ctx.route('**/api/quotes',route=>{const b=JSON.parse(route.request().postData()||'{}');if(down)return route.abort();if(fail)return route.fulfill({status:500,body:'x'});return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,enabled:b.action==='video-status'?enabled:false})})});
  return {ctx,page,errors,requests,sent};
}
async function demo(o){const z=await open(o);await z.page.goto(`${BASE}/video-platos.html`);await z.page.waitForFunction(()=>document.documentElement.dataset.video==='awake',null,{timeout:40000});return z}
const set=(p,s)=>p.evaluate(s=>window.videoUI.set(s),s),text=(p,s)=>p.locator(s).first().textContent();
const L='assets/biblioteca/',dish=(name,src,own=true,price='9 €')=>({name,price,src:L+src+'.webp',own});
const MERLUZA=dish('Merluza en salsa verde','pescados/merluza-verde'),RABO=dish('Rabo de toro','carnes/rabo-toro'),BURRATA=dish('Burrata','ensaladas/burrata-tomate'),TARTA=dish('Tarta de queso','postres/tarta-queso'),FOTO=dish('Hamburguesa','momentos-antojo/hamburguesa-entera'),FOTO2=dish('Otra','momentos-antojo/hamburguesa-ultimo-trozo');
/* pinta fotogramas pequeños y los mide dentro de la página */
const paint=(p,o,times)=>p.evaluate(async([o,times])=>{const S=await VideoPlatos.prepare({scale:.25,brand:'Casa',dishes:[],...o}),c=document.createElement('canvas');c.width=S.W;c.height=S.H;const x=c.getContext('2d',{willReadFrequently:true}),out=[];
  for(const t of times){VideoPlatos.paint(x,S,t<0?S.duration+t:t);const d=x.getImageData(0,0,S.W,S.H).data;let h=0,dark=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]*7+d[i+1]*3+d[i+2])>>>0;
    /* huecos: columnas enteras casi negras en la franja central */
    for(let i=0;i<S.W;i++){let m=0;for(let j=Math.round(S.H*.2);j<S.H*.55;j+=3){const k=(j*S.W+i)*4;m=Math.max(m,d[k]+d[k+1]+d[k+2])}if(m<48)dark++}
    const at=(fx,fy)=>{const k=(Math.round(fy*S.H)*S.W+Math.round(fx*S.W))*4;return [d[k],d[k+1],d[k+2]]};out.push({h,dark,mid:at(S.center[0],S.center[1])})}
  c.width=0;const free=S.dishes.map(d=>({top:d.top,cut:d.cut,front:d.front,low:d.low}));VideoPlatos.free(S);
  return {out,duration:S.duration,frames:S.frames,W:S.W,H:S.H,dishes:free,pages:S.review?.pages.map(g=>({text:g.items.map(i=>i.w).join(' '),right:Math.max(...g.items.map(i=>i.x)),bottom:Math.max(...g.items.map(i=>i.y))}))}},[o,times]);

/* el mismo segundo, pintado en otro orden: mayor diferencia de un canal y cuántos puntos cambian de verdad */
const again=(p,o,times)=>p.evaluate(async([o,times])=>{const run=async ts=>{const S=await VideoPlatos.prepare({scale:.25,brand:'Casa',dishes:[],...o}),c=document.createElement('canvas');c.width=S.W;c.height=S.H;const x=c.getContext('2d',{willReadFrequently:true}),m=new Map();for(const t of ts){VideoPlatos.paint(x,S,t<0?S.duration+t:t);m.set(t,x.getImageData(0,0,S.W,S.H).data)}VideoPlatos.free(S);c.width=0;return m};
  const a=await run(times),b=await run([...times].reverse());return times.map(t=>{const A=a.get(t),B=b.get(t);let max=0,n=0;for(let i=0;i<A.length;i++){const d=Math.abs(A[i]-B[i]);if(d>max)max=d;if(d>2)n++}return {t,max,n}})},[o,times]);

const parts={
  async datos(){
    await ok('interruptor · solo con VIDEO_PLATOS_TEST=1 y nunca en Producción',()=>{assert.equal(videoPlatosEnabled({}),false);assert.equal(videoPlatosEnabled({VIDEO_PLATOS_TEST:'1'}),true);assert.equal(videoPlatosEnabled({VIDEO_PLATOS_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(videoPlatosEnabled({VIDEO_PLATOS_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(videoPlatosEnabled({VIDEO_PLATOS_TEST:'true'}),false)});
    const {mp4}=createRequire(import.meta.url)('../video-platos-mp4.js'),avcC=new Uint8Array([1,100,0,40,255,225,0,1,103,1,0,1,104]),ch=(pts,key,n)=>({data:new Uint8Array(n).fill(7),pts,dur:33333,key});
    const boxes=(b,a=0,z=b.length,out={},pre='')=>{const v=new DataView(b.buffer,b.byteOffset);while(a+8<=z){const n=v.getUint32(a),t=String.fromCharCode(...b.subarray(a+4,a+8));assert.ok(n>=8&&a+n<=z,'caja '+t);out[pre+t]=[a,n];if(['moov','trak','mdia','minf','stbl'].includes(t))boxes(b,a+8,a+n,out,pre+t+'/');a+=n}return out};
    await ok('empaquetador · cajas bien cerradas, índice delante de los datos y tamaño exacto',()=>{const f=mp4({width:1080,height:1920,avcC,chunks:[ch(0,true,500),ch(33333,false,90),ch(66667,false,80)]}),b=boxes(f),v=new DataView(f.buffer),st='moov/trak/mdia/minf/stbl/';
      assert.deepEqual(Object.keys(b).filter(k=>!k.includes('/')),['ftyp','moov','mdat']);assert.equal(b.mdat[1],8+670);assert.equal(v.getUint32(b[st+'stco'][0]+16),b.mdat[0]+8);assert.equal(v.getUint32(b[st+'stsz'][0]+16),3);assert.equal(v.getUint32(b[st+'stss'][0]+12),1);assert.ok(!b[st+'ctts']);assert.equal(v.getUint32(b['moov/mvhd'][0]+24),9000)});
    await ok('empaquetador · con fotogramas reordenados escribe la diferencia; sin fotograma clave o sin configuración no entrega nada',()=>{assert.ok(boxes(mp4({width:2,height:2,avcC,chunks:[ch(0,true,9),ch(66667,false,9),ch(33333,false,9)]}))['moov/trak/mdia/minf/stbl/ctts']);assert.throws(()=>mp4({width:2,height:2,avcC,chunks:[]}));assert.throws(()=>mp4({width:2,height:2,avcC,chunks:[ch(0,false,9)]}));assert.throws(()=>mp4({width:2,height:2,avcC:null,chunks:[ch(0,true,9)]}))});
    const src=['video-platos.js','video-platos-studio.js','video-platos-mp4.js'].map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n');
    await ok('verdad · ni un filtro de color sobre la comida, y ni una subida de datos en el código',()=>{assert.doesNotMatch(src,/\.filter\s*=|saturate|globalCompositeOperation='(?!source-over|destination-in)/);assert.equal((src.match(/fetch\(/g)||[]).length,1);assert.doesNotMatch(src,/sendBeacon|XMLHttpRequest|WebSocket/)});
  },
  async pagina(){
    for(const o of [{enabled:false},{fail:true},{down:true}]){const z=await open(o);await z.page.goto(`${BASE}/video-platos.html`);await z.page.waitForFunction(()=>document.documentElement.dataset.video==='asleep');
      await ok(`página de ensayo ${o.down?'sin servidor':o.fail?'con error del servidor':'apagada'} · no enseña ni descarga fotos`,async()=>{assert.match(await text(z.page,'#gate'),/no disponible/);assert.equal(await z.page.locator('.vps').count(),0);assert.ok(!z.requests.some(r=>/biblioteca|momentos\//.test(r)))});await z.ctx.close()}
    const {ctx,page,errors,sent}=await demo();
    await ok('ensayo · sale con tres platos elegidos y la vista previa pintada',async()=>{await page.waitForFunction(()=>window.videoUI.state().scene);assert.deepEqual(await page.evaluate(()=>videoUI.state().ids),['v1','v2','v3']);assert.equal(await page.locator('.vps canvas').isVisible(),true);assert.match(await text(page,'.vps ul'),/1080 × 1920/)});
    await ok('verdad · avisa de cada foto que no es del local y de los platos sin foto',async()=>{assert.match(await text(page,'.vps ul'),/Imagen orientativa.*Merluza/);assert.match(await text(page,'.vps-form'),/Sin foto en tu carta: Fruta de la semana/);assert.equal(await page.locator('[data-vps="plato-v9"]').count(),0)});
    await ok('permiso · sin confirmar las fotos no se puede crear',async()=>{assert.equal(await page.locator('.vps-end .vps-main').isDisabled(),true);assert.match(await text(page,'.vps-say'),MOTOR==='chrome'?/Confirma que puedes usar las fotos/:/Confirma|no sabe crear/)});
    await ok('elegir · «Tráiler» deja un plato, «Antes y después» dos, y el orden es el de pulsación',async()=>{
      await page.click('[data-vps=plantilla-trailer]');assert.deepEqual(await page.evaluate(()=>videoUI.state().ids),['v1']);await page.click('[data-vps=plantilla-cambio]');await page.click('[data-vps="plato-v7"]');await page.click('[data-vps="plato-v8"]');assert.deepEqual(await page.evaluate(()=>videoUI.state().ids),['v7','v8']);assert.equal(await page.locator('[data-vps="plato-v8"] i').textContent(),'2');
      assert.equal(await page.locator('[data-vps=antes]').inputValue(),'Antes');assert.equal(await page.locator('[data-vps=precios]').count(),0)});
    await ok('«Golpe de cine» · con un plato visto de frente explica por qué no y no enseña nada falso',async()=>{await page.click('[data-vps=plantilla-golpe]');await page.click('[data-vps="plato-v4"]');await page.waitForFunction(()=>/hecha desde arriba/.test(document.querySelector('.vps-why').textContent));assert.equal(await page.locator('.vps canvas').isHidden(),true)});
    await ok('foto suelta · entra en el vídeo desde el dispositivo y no se envía',async()=>{const n=sent.length;await page.click('[data-vps=plantilla-paseo]');await page.setInputFiles('[data-vps=archivo]',path.join(ROOT,L,'tapas/tortilla-patatas.webp'));await page.waitForFunction(()=>videoUI.state().ids.some(i=>i.startsWith('suelta-'))&&videoUI.state().scene);assert.equal(sent.length,n)});
    await ok('memoria · cambiar de vista previa muchas veces no deja lienzos ocupados',async()=>{const n=await page.evaluate(async()=>{const all=[],make=document.createElement;document.createElement=function(t,...a){const e=make.call(this,t,...a);if(t==='canvas')all.push(e);return e};
      const wait=async()=>{const t=Date.now();while(!videoUI.state().scene&&Date.now()-t<9000)await new Promise(r=>setTimeout(r,20));await new Promise(r=>setTimeout(r,120))};for(const template of ['turno','paseo','dentro','cambio','turno','dentro']){videoUI.set({mode:'platos',template,ids:['v2','v4']});await new Promise(r=>setTimeout(r,60));await wait()}
      document.createElement=make;return [all.length,all.filter(c=>c.width*c.height>2e4).length]});assert.ok(n[0]>20,'no ha medido nada '+n);assert.ok(n[1]<=8,'lienzos vivos: '+n)});
    await ok('teclado · el foco no se pierde al elegir',async()=>{await page.focus('[data-vps=formato-cuadrado]');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.dataset.vps),'formato-cuadrado');assert.equal(await page.evaluate(()=>videoUI.state().format),'cuadrado')});
    if(MOTOR!=='chrome')await ok('sin H.264 · se dice, y el botón queda apagado en vez de dar otro formato',async()=>{await set(page,{photos:true});await page.waitForTimeout(400);const s=await page.evaluate(()=>VideoPlatos.support());if(s)return;assert.match(await text(page,'.vps-say'),/no sabe crear vídeos MP4/);assert.equal(await page.locator('.vps-end .vps-main').isDisabled(),true);assert.equal(await page.evaluate(()=>VideoPlatos.make({format:'vertical',template:'trailer',dishes:[{name:'x',src:'assets/biblioteca/carnes/rabo-toro.webp'}]}).then(()=>'ok',e=>e.code)),'h264')});
    await shot(page,'pagina');assert.deepEqual(errors,[]);await ctx.close();
  },
  async movimientos(){
    const {ctx,page,errors}=await demo(),J={turno:[MERLUZA,RABO,TARTA],paseo:[MERLUZA,FOTO],trailer:[TARTA],golpe:[BURRATA],dentro:[MERLUZA,RABO],cambio:[FOTO,FOTO2]};
    for(const [tpl,dishes] of Object.entries(J))await ok(`${tpl} · se mueve, termina en el nombre del local y sale igual cada vez`,async()=>{for(const format of ['vertical','horizontal']){const o={template:tpl,format,dishes},a=await paint(page,o,[.2,1.2,2.4,-.1]),same=await again(page,o,[.2,1.2,2.4,-.1]);
      assert.equal(new Set(a.out.map(x=>x.h)).size,4);assert.ok(same.every(d=>d.max<=2),`${format} ${JSON.stringify(same)}`);assert.equal(a.frames,Math.round(a.duration*30));assert.ok(a.duration<20)}});
    await ok('tamaño real · 1080 × 1920, 1080 × 1350, 1080 × 1080 y 1920 × 1080',async()=>{for(const [f,w,h] of [['vertical',1080,1920],['retrato',1080,1350],['cuadrado',1080,1080],['horizontal',1920,1080]]){const r=await paint(page,{template:'trailer',format:f,dishes:[RABO],scale:1},[1]);assert.deepEqual([r.W,r.H],[w,h])}});
    await ok('la mesa no deja huecos mientras la cámara pasa de un plato a otro',async()=>{for(const format of ['vertical','horizontal','cuadrado']){const r=await paint(page,{template:'turno',format,dishes:[BURRATA,RABO,MERLUZA]},[2.2,2.35,2.5,2.65,4.9,5.05,5.2,5.35]);assert.ok(r.out.every(x=>x.dark<3),format+' '+r.out.map(x=>x.dark))}});
    await ok('fotos · distingue recorte desde arriba, plato de frente y foto con fondo',async()=>{const r=await paint(page,{template:'turno',format:'vertical',dishes:[MERLUZA,TARTA,FOTO]},[0]);assert.deepEqual(r.dishes.map(d=>[d.cut,d.top,d.front]),[[true,true,false],[true,false,true],[false,false,false]]);assert.ok(r.dishes.every(d=>!d.low))});
    await ok('la comida no cambia de color · un plato de color conocido sale con ese mismo color, en cada mesa',async()=>{for(const color of [[200,80,30],[60,120,40],[240,230,214]]){
      const src=await page.evaluate(c=>{const k=document.createElement('canvas');k.width=k.height=900;const x=k.getContext('2d');x.fillStyle=`rgb(${c})`;x.beginPath();x.arc(450,450,440,0,7);x.fill();return k.toDataURL()},color);
      for(const table of ['madera','mantel','noche','pizarra']){const r=await paint(page,{template:'golpe',format:'cuadrado',brand:'',table,dishes:[{name:'',price:'',src,own:true}]},[1,4]);for(const o of r.out)color.forEach((v,j)=>assert.ok(Math.abs(v-o.mid[j])<=2,`${table} ${color} / ${o.mid}`))}}});
    await ok('elecciones raras · vuelven a lo seguro',async()=>{const r=await paint(page,{template:'trailer',format:'__proto__',table:'constructor',font:'toString',accent:'url(x)',dishes:[RABO]},[1]);assert.ok(r.H>r.W)});
    assert.deepEqual(errors,[]);await ctx.close();
  },
  async resena(){
    const {ctx,page,errors}=await demo(),T='Vinimos por el rabo de toro y repetimos el sábado siguiente. La carne se deshace sola. Nos trataron como si fuéramos de la familia, y eso no se olvida 😊',flat=r=>r.pages.map(p=>p.text).join(' ');
    await ok('reseña · sale entera, palabra por palabra, en todos los formatos y sin salirse del cuadro',async()=>{for(const format of ['vertical','retrato','cuadrado','horizontal'])for(const text of [T,'Otorrinolaringológicamente '.repeat(11).trim(),'¡Bien!']){const r=await paint(page,{template:'trailer',format,dishes:[RABO],review:{text,author:'Marta G.',source:'Google'}},[1]);assert.equal(flat(r),'“'+text+'”');assert.ok(r.pages.every(p=>p.right<r.W&&p.bottom<r.H*.86),format);assert.ok(r.duration<60)}});
    await ok('reseña · las páginas no acaban en una palabra suelta',async()=>{const r=await page.evaluate(t=>VideoPlatos.pagesOf(t).map(p=>p[p.length-1]),T+' La próxima vez volveremos con todos los primos y con la abuela que vive en el pueblo de al lado');assert.ok(r.slice(0,-1).every(w=>w.length>3||/[.,;:!?]$/.test(w)),r.join('|'))});
    await ok('reseña · pide que sea real, permiso y que quepa; nunca la recorta',async()=>{const f=r=>page.evaluate(r=>VideoPlatos.reviewProblem(r),r),b={text:T,real:true,permission:true};assert.equal(await f(b),'');assert.match(await f({...b,real:false}),/real/);assert.match(await f({...b,permission:false}),/permiso/);assert.match(await f({...b,text:'a '.repeat(200)}),/no la recortamos/);assert.match(await f({...b,text:'  '}),/Pega/)});
    await ok('panel · sin las dos casillas de la reseña no se puede crear',async()=>{await page.click('[data-vps=modo-resena]');await page.fill('[data-vps=texto]',T);await page.fill('[data-vps=autor]','Marta G.');await set(page,{photos:true});const say=()=>text(page,'.vps-say'),b=page.locator('.vps-end .vps-main');if(await page.evaluate(()=>VideoPlatos.support()))assert.match(await say(),/real/);await page.check('[data-vps=real]');assert.equal(await b.isDisabled(),true);await page.check('[data-vps=permiso]');await page.waitForFunction(()=>videoUI.state().scene);assert.equal(await b.isDisabled(),!(await page.evaluate(()=>VideoPlatos.support())));assert.equal(await page.locator('[data-vps^=plantilla]').count(),0)});
    await page.evaluate(()=>videoUI.seek(2.2));await page.evaluate(()=>scrollTo(0,0));await shot(page,'resena');assert.deepEqual(errors,[]);await ctx.close();
  },
  async movil(){
    const {ctx,page,errors}=await demo({w:390,h:844});
    await ok('móvil 390 · nada se sale a lo ancho y la vista previa se ve al entrar',async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const b=await page.locator('.vps canvas').boundingBox();assert.ok(b.y<300&&b.y+b.height<844)});
    await ok('móvil · todo lo que se toca mide 44 px o más',async()=>{const bad=await page.evaluate(()=>[...document.querySelectorAll('.vps button,.vps select,.vps input:not([type=checkbox]):not([hidden]),.vps label')].filter(n=>n.offsetParent&&n.getBoundingClientRect().height<43.5).map(n=>n.outerHTML.slice(0,80)));assert.deepEqual(bad,[])});
    await shot(page,'movil');assert.deepEqual(errors,[]);await ctx.close();
    const r=await demo({w:390,h:844,reduced:true});await ok('movimiento reducido · la vista previa espera quieta a que se pulse «Ver»',async()=>{await r.page.waitForFunction(()=>videoUI.state().scene);const a=await r.page.evaluate(()=>videoUI.state());await r.page.waitForTimeout(500);assert.equal(a.playing,false);assert.equal(await r.page.evaluate(()=>videoUI.state().at),a.at);await r.page.locator('.vps-play button').click();await r.page.waitForFunction(at=>videoUI.state().at!==at,a.at)});await r.ctx.close();
  },
  async estudio(){
    const boot=async o=>{const z=await open(o);await z.page.goto(`${STUDIO}/`,{waitUntil:'load',timeout:60000});await z.page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});return z};
    const a=await boot();await ok('web pública · no descarga nada del vídeo aunque esté encendido',()=>assert.ok(!a.requests.some(r=>/video-platos/.test(r))));
    await a.page.evaluate(()=>document.querySelector('.studio-open').click());await a.page.waitForFunction(()=>document.documentElement.dataset.videoStudio==='ready',null,{timeout:30000});
    await ok('Studio · una sola pestaña, en «Tu restaurante», y abre con los platos del proyecto',async()=>{const t='#studio .studio-nav button[data-panel=video-platos]';assert.equal(await a.page.locator(t).count(),1);await a.page.evaluate(t=>document.querySelector(t).click(),t);await a.page.waitForFunction(()=>window.RestaurantVideoStudio.ui?.state().scene,null,{timeout:30000});
      const n=await a.page.evaluate(()=>[RestaurantVideoStudio.ui.state().ids.length,document.querySelectorAll('#studio .vps-dish').length,RestaurantStudioConfig.snapshot().dishes.length]);assert.ok(n[0]>0&&n[1]>0&&n[1]<=n[2],String(n));assert.equal(await a.page.locator('#studio .studio-panel:visible').count(),1)});
    await ok('Studio · los nombres salen en el idioma de la web, y una foto que el local no ha subido sale como orientativa',async()=>{assert.match(await text(a.page,'#studio .vps-dish span'),/Gamba roja salvaje/);assert.match(await text(a.page,'#studio .vps-end ul'),/Imagen orientativa.*Gamba roja/)});
    await ok('Studio · usarlo no cambia el proyecto ni envía nada',async()=>{const before=await a.page.evaluate(()=>JSON.stringify(RestaurantStudioConfig.snapshot())),n=a.sent.length;await a.page.evaluate(()=>{const u=RestaurantVideoStudio.ui;u.set({mode:'resena',closing:'Hola',review:{text:'Muy rico todo.',author:'A',source:'Google',real:true,permission:true}})});await a.page.waitForTimeout(700);assert.equal(await a.page.evaluate(()=>JSON.stringify(RestaurantStudioConfig.snapshot())),before);assert.equal(a.sent.length,n)});
    await a.page.evaluate(()=>RestaurantVideoStudio.ui.set({mode:'platos'}));await a.page.waitForTimeout(500);await shot(a.page,'estudio');assert.deepEqual(a.errors,[]);await a.ctx.close();
    const b=await boot({enabled:false});await b.page.evaluate(()=>document.querySelector('.studio-open').click());await b.page.waitForTimeout(2500);await ok('dormido · el Studio no descarga el vídeo ni enseña su pestaña',async()=>{assert.ok(!b.requests.some(r=>/video-platos/.test(r)));assert.equal(await b.page.locator('[data-panel=video-platos]').count(),0)});await b.ctx.close();
  },
  async archivo(){
    assert.equal(MOTOR,'chrome','la parte «archivo» necesita MOTOR=chrome');const {ctx,page,errors,sent}=await demo();const probe=spawnSync('ffprobe',['-version']).status===0,n0=sent.length;
    const RES={mode:'resena',ids:['v3'],review:{text:'Vinimos por el rabo de toro y repetimos. La carne se deshace sola.',author:'Marta G.',source:'Google',real:true,permission:true}};
    for(const [name,s,w,h] of [['vertical',{mode:'platos',template:'turno',ids:['v1','v2','v4'],format:'vertical'},1080,1920],['horizontal',{mode:'platos',template:'trailer',ids:['v7'],format:'horizontal'},1920,1080],['retrato',{mode:'platos',template:'dentro',ids:['v2','v3'],format:'retrato'},1080,1350],['resena-cuadrado',{...RES,format:'cuadrado'},1080,1080]]){
      await set(page,{photos:true,closing:'Reserva en casaficticia.es',...s});await page.waitForFunction(()=>videoUI.state().scene&&!document.querySelector('.vps-end .vps-main').disabled);await page.waitForTimeout(400);await page.click('.vps-end .vps-main');await page.waitForSelector('.vps video',{timeout:180000});
      const file=path.join(SHOTS,name+'.mp4'),[d]=await Promise.all([page.waitForEvent('download'),page.click('.vps a[download]')]);await d.saveAs(file);
      await ok(`archivo ${name} · MP4 H.264 a tamaño real, que se abre y dura lo dicho`,async()=>{const v=await page.evaluate(async()=>{const v=document.querySelector('.vps video');if(v.readyState<1)await new Promise((ok,ko)=>{v.onloadedmetadata=ok;v.onerror=()=>ko(new Error('no se abre'))});v.currentTime=1;await new Promise(r=>v.onseeked=r);return {w:v.videoWidth,h:v.videoHeight,d:v.duration,s:videoUI.state().duration}});
        assert.deepEqual([v.w,v.h],[w,h]);assert.ok(Math.abs(v.d-v.s)<.1);const b=fs.readFileSync(file);assert.ok(b.includes('avc1')&&b.includes('avcC')&&!b.includes('vp09'));assert.ok(b.indexOf('moov')<b.indexOf('mdat'));assert.ok(b.length>3e5&&b.length<4e7);assert.match(d.suggestedFilename(),/^casa-ficticia-[a-z0-9-]+\.mp4$/);
        if(probe){const j=JSON.parse(spawnSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',file],{encoding:'utf8'}).stdout).streams;assert.equal(j.length,1);assert.equal(j[0].codec_name,'h264');assert.match(j[0].pix_fmt,/^yuvj?420p$/);assert.equal(j[0].avg_frame_rate,'30/1');assert.equal(+j[0].nb_read_frames,Math.round(v.s*30));assert.equal(j[0].color_primaries,'bt709')}});
    }
    if(probe)console.log('     (comprobado también con ffprobe)');
    await ok('cambiar algo retira el vídeo anterior: nunca se descarga uno que ya no es el de la vista previa',async()=>{await set(page,{format:'vertical'});assert.equal(await page.locator('.vps video, .vps a[download]').count(),0)});
    await ok('cancelar · para, lo dice y deja crear otra vez',async()=>{await set(page,{mode:'platos',template:'turno',ids:['v1','v2','v3','v4','v5']});await page.waitForFunction(()=>videoUI.state().scene&&!document.querySelector('.vps-end .vps-main').disabled);await page.waitForTimeout(400);await page.evaluate(()=>{document.querySelector('.vps-end .vps-main').click();document.querySelector('[data-vps=cancelar]').click()});await page.waitForFunction(()=>/Cancelado/.test(document.querySelector('.vps-say').textContent));assert.equal(await page.locator('.vps video').count(),0);assert.equal(await page.locator('.vps-end .vps-main').isDisabled(),false)});
    await ok('privado · crear cinco vídeos no ha enviado nada a ningún sitio',()=>assert.equal(sent.length,n0));
    assert.deepEqual(errors,[]);await ctx.close();
  },
  /* español e inglés, y los colores de la plataforma y del local (orden de Juan, 28/12) */
  async idiomas(){
    const {ctx,page,errors}=await demo({w:1280,h:900}),ES=/[áéíóúñ¿¡«»]|\b(vídeo|platos?|foto|mesa|elige|reseña|sube|precio|puedes|tienes|segundos|sin|para)\b/i;
    /* lo que se escribe dentro del vídeo se recoge al pintarlo */
    const drawn=()=>page.evaluate(async()=>{const got=[],P=CanvasRenderingContext2D.prototype,f=P.fillText;P.fillText=function(t,...a){got.push(t);return f.call(this,t,...a)};const d=videoUI.state().duration;for(let i=0;i<=40;i++)videoUI.seek(d*i/40);P.fillText=f;return [...new Set(got)].join(' | ')});
    const ready=()=>page.waitForFunction(()=>videoUI.state().scene).then(()=>page.waitForTimeout(500)),panel=()=>page.evaluate(()=>{const n=document.querySelector('main').cloneNode(true);n.querySelectorAll('.idiomas,[data-vps=idioma]').forEach(x=>x.remove());return n.innerText+' '+[...n.querySelectorAll('[aria-label]')].map(x=>x.getAttribute('aria-label')).join(' ')});
    await ok('idiomas · en inglés no queda ni una frase en español, en ningún movimiento',async()=>{
      await page.click('[data-idioma=en]');await ready();
      for(const s of [{template:'turno'},{template:'cambio',ids:['v7','v8']},{template:'golpe',ids:['v1']},{template:'dentro',ids:['v1']}]){await set(page,s);await page.waitForTimeout(700);assert.doesNotMatch(await panel(),ES)}
      await page.click('[data-vps=modo-resena]');await page.waitForTimeout(500);assert.match(await text(page,'main'),/The review/);await page.fill('[data-vps=texto]','x'.repeat(330));await page.waitForTimeout(500);assert.match(await page.evaluate(()=>VideoPlatos.reviewProblem({text:document.querySelector('[data-vps=texto]').value,real:true,permission:true})),/330 characters/);const say=await text(page,'.vps-say');assert.ok(say);assert.doesNotMatch(say,ES);
      assert.deepEqual(await page.evaluate(()=>RestaurantIdiomas.missing()),[]);assert.equal(await page.title(),'Video of your dishes')});
    await ok('idiomas · lo escrito dentro del vídeo sigue al idioma del vídeo, y la reseña no se traduce',async()=>{
      await set(page,{mode:'platos',template:'turno',ids:['v1']});await ready();{const d=await drawn();assert.match(d,/Illustrative image/);assert.match(d,/Hake/)}
      await page.selectOption('[data-vps=idioma]','es');await ready();const d=await drawn();assert.match(d,/Imagen orientativa/);assert.match(d,/Merluza/);assert.doesNotMatch(d,/Illustrative/);assert.match(await text(page,'main'),/Movement/);
      await set(page,{lang:'en',mode:'resena',ids:['v1'],review:{text:'El arroz estaba increíble',author:'Marta',source:'Libro de visitas',real:true,permission:true}});await ready();const r=await drawn();for(const w of ['increíble','From our guest book','Marta'])assert.ok(r.includes(w),w)});
    await ok('idiomas · volver a español lo deja como estaba',async()=>{await set(page,{lang:'',mode:'platos',template:'turno',ids:['v1']});await page.click('[data-idioma=es]');await ready();assert.match(await text(page,'main'),/Movimiento/);assert.match(await drawn(),/Imagen orientativa/)});
    await ok('marca · el precio toma el color del local si se lee, y si no se lee no; el panel usa los colores del Studio',async()=>{
      const price=()=>page.evaluate(()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;let c='';P.fillText=function(t,...a){if(/€/.test(t))c=this.fillStyle;return f.call(this,t,...a)};videoUI.seek(1.6);P.fillText=f;return c});
      await page.evaluate(()=>{VIDEO_DEMO.brand.accent='#7fd6c2'});await set(page,{});await ready();assert.equal(await price(),'#7fd6c2');await page.evaluate(()=>{VIDEO_DEMO.brand.accent='#1c1a40'});await set(page,{});await ready();assert.equal(await price(),'#ffce7a');
      await page.evaluate(()=>document.documentElement.style.setProperty('--studio-ink','#0a3355'));assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.vps .vps-main')).backgroundColor),'rgb(10, 51, 85)')});
    await page.evaluate(()=>document.documentElement.style.removeProperty('--studio-ink'));await page.click('[data-idioma=en]');await ready();await page.evaluate(()=>scrollTo(0,0));await shot(page,'idioma-en');assert.deepEqual(errors,[]);await ctx.close();
  }};
if(!only.length)only=Object.keys(parts).filter(k=>k!=='archivo'||MOTOR==='chrome');
try{for(const k of only){if(!parts[k])throw new Error('parte desconocida: '+k);await parts[k]()}console.log(`OK ${pass} comprobaciones · ${MOTOR} · ${only.join(' ')}`)}
finally{await browser.close();server.close()}
