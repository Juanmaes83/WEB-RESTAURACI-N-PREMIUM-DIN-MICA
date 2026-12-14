/* CLASS 43 — VISITA INMERSIVA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: recorrido = zonas activas con foto o capas (una zona sin medios se omite),
        paquete de capas sólo con dos planos o más, ids únicos, enlaces saneados, máscara
        del portal, y que los planos cercanos se desplazan más que los lejanos;
     2. OFF es OFF: sin sección, sin motor, sin estilos, sin fotos;
     3. ESCRITORIO: la sección va antes de «Visita»; las fotos sólo se piden al acercarse
        (sólo la portada); al entrar, la zona actual y como máximo la siguiente;
        fachada → sala POR EL PORTAL (la sala aparece recortada al hueco de la puerta y se
        abre); terraza EN CAPAS: con el puntero, el primer plano se mueve más que el
        intermedio y éste más que el fondo; índice, anterior/siguiente, contador; teclado
        (flechas, Inicio/Fin, Escape sale y devuelve el foco); «Reservar» abre la reserva;
     4. una capa que no carga deja la escena en su foto original;
     5. MÓVIL: escena vertical, la interfaz debajo, sin desbordes; tocar «Siguiente»;
     6. movimiento reducido: sin animaciones ni desplazamientos;
     7. la terraza quieta reproduce su foto original; peso transferido y fluidez de la escena en
        capas frente a la fija (medidas en report.json);
     8. Studio → página → Preview real → recarga tras «Guardado»; MAREA con SU recorrido
        (libre, barra → cocina por la puerta, fotos propias) y nada de LÚMINA; LÚMINA
        reimportada intacta.

   9. PERCEPTIBLE (corte M): avance de cámara por profundidad (el primer plano crece más),
      deriva sin puntero (y apagable), profundidad de campo en los planos lejanos, portal en dos
      tiempos con velo, en móvil la cámara se desplaza hasta una puerta fuera del encuadre antes
      de cruzarla, el bucle se para fuera de la vista; Studio: interruptores de deriva y
      desenfoque, y una foto propia nueva deja la zona en foto fija.

  10. ABERTURAS VIVAS (corte M2): la pared lleva máscara y por sus huecos se ve la zona de
      destino, que los cubre; con el puntero, la vista se queda atrás frente a la pared; el
      cruce por un hueco termina exactamente en la escena siguiente (píxeles justo antes y justo
      después del relevo); botones de hueco con ratón y con teclado (y ocultos si apenas
      asoman); movimiento reducido: cambio instantáneo y vista quieta; «Aberturas vivas»
      apagado devuelve el portal clásico; MAREA en escritorio y en móvil; precarga de lo que
      se ve por las aberturas; encuadre propio por hueco (la puerta enseña la sala); plano sujeto (personas en su propio plano); editor de aberturas en el Studio.

   Ningún texto ni id está escrito aquí: todo se lee de la configuración.

   Uso:  node tests/class43-immersive-visit-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class43-immersive-visit-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class43-immersive-visit');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MENU-WALL.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class43-immersive-visit-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.immersiveVisit';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file=u=>String(u||'').split('?')[0].split('/').pop();

/* ------------------------------------------------------------------ 1 · modelo */
{
  const s=M.normalize({enabled:true,start:'nada',scenes:[
    {id:'a',zone:'fachada',photo:'a.webp',portal:{x:.5,y:.5,w:.2,h:.4},link:{label:'Ir',href:'javascript:alert(1)'}},
    {id:'a',zone:'sala',photo:{ref:'project/x'},cta:{action:'url',href:'https://ejemplo.es'}},
    {id:'c',zone:'cocina'},
    {id:'d',zone:'terraza',photo:'d.webp',layers:[{role:'fondo',media:'f.webp',depth:0},{role:'primer',media:'p.webp',depth:1}]},
    {id:'e',zone:'barra',layers:[{role:'medio',media:'m.webp'}]},
    {id:'f',zone:'nada',photo:'f.webp',enabled:false}]});
  const t=M.tour(s);
  check('modelo · recorrido: sólo zonas activas con foto o paquete de capas; una zona sin medios (o con una sola capa) se omite',
    t.map(x=>x.id).join()==='a,a-2,d'&&s.scenes.find(x=>x.id==='e').layered===false&&s.scenes.find(x=>x.id==='f').zone==='otra',t.map(x=>x.id).join());
  check('modelo · capas sólo con dos planos o más; ids repetidos se renombran; zona inicial inexistente → la primera',
    t[2].layered&&!t[0].layered&&s.start==='a'&&M.indexOf(s,'d')===2&&M.ready(s)&&!M.ready({...s,enabled:false}));
  check('modelo · enlaces: javascript: se descarta; https y #id se aceptan sólo en «sección» o «enlace»',
    t[0].link===null&&t[1].cta.href==='https://ejemplo.es'&&M.safeHref('#visit')==='#visit'&&M.normalize({scenes:[{photo:'x',cta:{action:'next',href:'#a'}}]}).scenes[0].cta.href==='');
  check('modelo · máscara del portal (inset en % del marco)',M.portalClip({x:.5,y:.5,w:.2,h:.4})==='inset(30% 40% 30% 40%)'&&M.portalClip(null)==='');
  const far=M.layerMotion({depth:0,px:1,py:0,intensity:.6}),mid=M.layerMotion({depth:.45,px:1,py:0,intensity:.6}),near=M.layerMotion({depth:1,px:1,py:0,intensity:.6});
  const z=M.layerMotion({depth:1,px:0,py:0,dolly:0,intensity:.6});
  check('modelo · paralaje: el primer plano se desplaza más que el intermedio y éste más que el fondo; en reposo no se desplaza; siempre sobreescalado',
    Math.abs(near.x)>Math.abs(mid.x)&&Math.abs(mid.x)>Math.abs(far.x)&&z.x===0&&z.y===0&&far.scale>1&&near.scale>far.scale,`${far.x} / ${mid.x} / ${near.x}`);
  const dz=(d,t)=>M.layerMotion({depth:d,dolly:t,intensity:.6}).scale;
  check('modelo · avance de cámara: el primer plano crece mucho más que el fondo (profundidad, no un zoom plano)',
    dz(1,1)-dz(1,0)>2*(dz(0,1)-dz(0,0))&&dz(0,1)>dz(0,0),`fondo +${(dz(0,1)-dz(0,0)).toFixed(3)} · primer +${(dz(1,1)-dz(1,0)).toFixed(3)}`);
  const d1=M.drift(0),d2=M.drift(1500);
  check('modelo · deriva sin puntero: cambia con el tiempo y queda dentro de ±1',(d1.x!==d2.x||d1.y!==d2.y)&&[d1,d2,M.drift(9e5)].every(p=>Math.abs(p.x)<=1&&Math.abs(p.y)<=1));
  check('modelo · profundidad de campo: el fondo se desenfoca y más al avanzar; el primer plano nunca',
    M.blurOf({depth:0,dolly:0})>0&&M.blurOf({depth:0,dolly:1})>M.blurOf({depth:0,dolly:0})&&M.blurOf({depth:1,dolly:1})===0);
  const PP=M.portalPlan({x:.5,y:.5,w:.135,h:.51});
  check('modelo · portal en dos tiempos: acercarse al hueco y cruzarlo hasta llenar el marco',PP.approach>1&&PP.through>PP.approach&&PP.split>0&&PP.split<1,JSON.stringify(PP));
  const pm={x:.859,y:.45,w:.163,h:.533},g45={imageRatio:1920/1072,frameRatio:4/5,focus:{x:.42,y:.55}};
  const pOff=M.toFrame(pm,g45),pf=M.portalFocus(pm,g45),pOn=pf&&M.toFrame(pm,{...g45,focus:pf});
  check('modelo · portal en móvil (4:5): una puerta fuera del encuadre pide desplazar la cámara hasta ella; en 16:9 no cambia',
    pOff.x>1&&!!pf&&pOn.x>.1&&pOn.x<.9&&M.toFrame(pm,{...g45,frameRatio:1920/1072}).x===pm.x&&M.portalFocus({x:.5,y:.5,w:.1,h:.4},g45)===null,JSON.stringify({fuera:pOff.x,foco:pf,dentro:pOn?.x}));
  check('modelo · deriva y profundidad de campo activas por defecto y apagables',M.normalize({}).drift&&M.normalize({}).depthOfField&&!M.normalize({drift:false}).drift&&!M.normalize({depthOfField:false}).depthOfField);
  check('modelo · como mucho 12 zonas y 4 capas',M.normalize({scenes:Array.from({length:20},(_,i)=>({id:`z${i}`,photo:'x'}))}).scenes.length===M.MAX_SCENES&&M.MAX_LAYERS===4);
}

/* ------------------------------------------------------------------ utilidades */
function track(page){
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  page.on('request',r=>requests.push(r.url()));
  return {errors,requests};
}
async function boot(page,{enable=true}={}){
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.immersiveVisit==='ready'&&window.RestaurantImmersiveVisit?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantImmersiveVisit.state());
const settled=page=>page.waitForFunction(()=>{const s=window.RestaurantImmersiveVisit.state();return !s.busy},null,{timeout:8000}).catch(()=>{});
const cfgOf=page=>page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY).then(r=>M.normalize(r));
const visitFiles=reqs=>[...new Set(reqs.filter(u=>u.includes('/assets/immersive-visit/')).map(file))];
async function toVisit(page){
  await page.evaluate(()=>{const s=document.querySelector('#immersive-visit');scrollTo({top:scrollY+s.getBoundingClientRect().top-80,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().cover.src,null,{timeout:10000}).catch(()=>{});
  await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-cover-img')?.decode?.().catch(()=>{}));
}
/* diferencia media (0–255) entre dos capturas PNG, en todo el marco o sólo en unos rectángulos (px CSS) */
const pxDiff=(page,a,b,rects=null,dpr=1)=>page.evaluate(async([a,b,rects,dpr])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});
  const [A,B]=await Promise.all([load(a),load(b)]),w=A.width,h=A.height,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(A,0,0);const da=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(B,0,0);const db=g.getImageData(0,0,w,h).data;
  const inR=(x,y)=>!rects||rects.some(r=>x>=r.left*dpr&&x<(r.left+r.width)*dpr&&y>=r.top*dpr&&y<(r.top+r.height)*dpr);
  let sum=0,big=0,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!inR(x,y))continue;const i=(y*w+x)*4;const d=(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2]))/3;sum+=d;n++;if(d>40)big++}
  return {mean:+(sum/Math.max(1,n)).toFixed(2),over40:+(100*big/Math.max(1,n)).toFixed(2),px:n}},[a,b,rects,dpr]);
/* alineación: desplazamiento (px CSS, ±8) que mejor casa dos capturas en gris a media escala */
const alignDiff=(page,a,b)=>page.evaluate(async([a,b])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});
  const [A,B]=await Promise.all([load(a),load(b)]),w=A.width>>1,h=A.height>>1,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
  const gray=I=>{g.clearRect(0,0,w,h);g.drawImage(I,0,0,w,h);const d=g.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<w*h;i++)o[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;return o};
  const ga=gray(A),gb=gray(B),m=8;let best={mean:1e9,dx:0,dy:0};
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let s=0,n=0;for(let y=m;y<h-m;y+=2)for(let x=m;x<w-m;x+=2){s+=Math.abs(ga[y*w+x]-gb[(y+dy)*w+x+dx]);n++}
    const v=s/n;if(v<best.mean)best={mean:+v.toFixed(2),dx:dx*2,dy:dy*2}}
  return best},[a,b]);
const shot=async(page,clip)=>(await page.screenshot({clip})).toString('base64');
// Chromium serializa desplazamientos cercanos a cero en notación científica.
const layerShift=t=>{
  const m=/translate3d\(\s*([^,\s]+)px,\s*([^,\s]+)px,/.exec(t||'');
  return m?{x:Number(m[1]),y:Number(m[2])}:{x:NaN,y:NaN};
};
const tiny=layerShift('translate3d(-9.31856e-05px, 1.2e-6px, 0px) scale(1.10889)');
if(tiny.x!==-9.31856e-05||tiny.y!==1.2e-6)throw new Error('No se leyó el desplazamiento subpíxel');
async function frame(page){await page.evaluate(()=>{const v=document.querySelector('#immersive-visit .ivs-viewer');scrollTo({top:scrollY+v.getBoundingClientRect().top-90,behavior:'instant'})});await sleep(150)}

/* ------------------------------------------------------------------ 2 · OFF */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors,requests}=track(page);
  await boot(page,{enable:false});
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await sleep(800);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#immersive-visit'),api:!!window.RestaurantImmersiveVisit,
    css:!!document.querySelector('link[href*="styles-v43"]'),flag:document.documentElement.dataset.immersiveVisit||''}));
  check('OFF · sin sección, sin motor, sin estilos y ninguna foto de la visita descargada',
    !off.sec&&!off.api&&!off.css&&!off.flag&&!requests.some(u=>/class43-|styles-v43|assets\/immersive-visit\//.test(u)),JSON.stringify(off));
  check('OFF · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors,requests}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S);
  /* corte O: LÚMINA tiene cocina (fachada → sala → cocina → terraza); la terraza es la última */
  const TZ=T.find(x=>x.id==='terraza'),TI=T.indexOf(TZ);
  const order=await page.evaluate(()=>{const v=document.querySelector('#immersive-visit'),n=document.querySelector('#visit');return !!(v&&n&&v.nextElementSibling===n)});
  check('escritorio · una sección justo antes de «Visita»',order&&await page.evaluate(()=>document.querySelectorAll('#immersive-visit').length===1));
  check('configuración · el recorrido sólo lleva zonas con medios (la cocina, con los suyos desde el corte O) y la terraza va en capas',
    T.length===S.scenes.filter(x=>x.enabled&&(x.photo||x.layered)).length&&!T.some(x=>!x.photo&&!x.layered)&&T.some(x=>x.id==='cocina'&&x.layered)&&TZ?.layered&&TI===T.length-1,T.map(x=>`${x.id}:${x.layered?'capas':'foto'}`).join(' '));
  const before=visitFiles(requests);
  await toVisit(page);
  let s=await st(page);
  const cover=visitFiles(requests);
  check('carga · ninguna foto lejos de la sección; al acercarse sólo la portada (la primera zona)',
    before.length===0&&cover.length===1&&cover[0]===file(T[0].photo.src)&&s.cover.visible&&!s.open,`antes ${before.join()||'—'} · cerca ${cover.join()}`);
  check('portada · titular, entradilla y aviso «demostración» desde la configuración',
    await page.evaluate(([t,l,d])=>document.querySelector('#immersive-visit .ivs-title').textContent===t&&document.querySelector('#immersive-visit .ivs-lead').textContent===l&&!document.querySelector('#immersive-visit .ivs-demo').hidden===d,[S.title,S.lead,S.demoMedia]));
  await frame(page);
  await page.screenshot({path:path.join(OUT,'d-01-portada.png')});

  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open&&window.RestaurantImmersiveVisit.state().layers.length,null,{timeout:10000});
  await sleep(300);
  /* lo que se ve por las aberturas se pide en cadena (la sala desde la fachada y, ya pintada la sala,
     la terraza que se ve desde ella): se espera a que llegue en lugar de suponer 300 ms (en la CI de
     la integración, #92, la terraza aún no se había pedido); el límite sigue siendo «nada más» */
  {const need=M.throughMedia(S,T[0]).map(m=>file(m.src)),t0=Date.now();
   while(Date.now()-t0<10000&&!need.every(f=>visitFiles(requests).includes(f)))await sleep(100)}
  s=await st(page);
  const inside=visitFiles(requests);
  const wantNext=M.mediaFor(T[1]).map(m=>file(m.src));
  check('explorar · empieza en la zona inicial (en capas si tiene paquete), el foco en la escena',s.scene===S.start&&s.mode===(T[0].layered?'layers':'photo')&&s.index===0&&
    await page.evaluate(()=>document.activeElement?.classList.contains('ivs-stage')),`${s.scene} · ${s.mode}`);
  /* corte M2: lo que se ve por las aberturas de la zona actual también se carga (la terraza se
     ve desde la sala, que se ve desde la fachada); nada fuera de eso y de la siguiente */
  const wantThrough=[...M.throughMedia(S,T[0]),...M.throughMedia(S,T[1])].map(m=>file(m.src));
  check('carga · al entrar: la zona actual, lo que se ve por sus aberturas y como máximo la siguiente; nada más',
    inside.every(f=>[file(T[0].photo.src),...M.mediaFor(T[0]).map(m=>file(m.src)),...wantNext,...wantThrough].includes(f))&&
    (S.liveOpenings===false||M.throughMedia(S,T[0]).every(m=>inside.includes(file(m.src)))),inside.join());
  check('tarjeta · antetítulo, nombre, texto, botón y enlace secundario de la zona; índice con la actual marcada',
    s.card.name===T[0].name&&s.card.text===T[0].text&&s.card.cta===T[0].cta.label&&s.index_buttons.join()===T.map(x=>x.zone).join()&&
    await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-zone[aria-current="step"]')?.dataset.ivsGo==='0')&&
    await page.evaluate(h=>{const a=document.querySelector('#immersive-visit .ivs-link');return !a.hidden&&a.getAttribute('href')===h},T[0].link?.href),JSON.stringify(s.card));
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  /* el plano sigue al puntero con suavizado: en la CI a veces aún no se había movido a los 120 ms (0 px);
     se espera hasta 2 s a que se mueva hacia el lado esperado. Los umbrales no cambian */
  const shiftTo=async ok=>{let p;for(let i=0;i<20;i++){p=layerShift((await st(page)).layers[0].transform);if(ok(p))break;await sleep(100)}return p};
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5,{steps:4});await sleep(120);
  const p1=await shiftTo(p=>p.x<0);
  await page.mouse.move(box.x+box.width*.1,box.y+box.height*.5,{steps:4});await sleep(120);
  const p2=await shiftTo(p=>p.x>0);
  check('puntero · el plano del fondo responde con un desplazamiento leve',p1.x<0&&p2.x>0&&Math.abs(p1.x)<20,`${p1.x} → ${p2.x}`);
  /* profundidad de campo: el fondo, algo desenfocado; el primer plano, nítido */
  s=await st(page);
  check('profundidad de campo · en capas, el fondo lleva desenfoque y el primer plano no',s.mode!=='layers'||(/blur/.test(s.blur[0])&&s.blur.at(-1)===''),s.blur.join(' | '));
  /* deriva: sin puntero, la cámara sigue viva; con la deriva apagada, se queda quieta */
  await page.mouse.move(2,2);await sleep(2600);
  const dA=(await st(page)).motion;await sleep(500);const dB=(await st(page)).motion;
  check('deriva · sin puntero (pasados 2,2 s) la escena deriva despacio y el bucle sigue',dA.led==='drift'&&dB.looping&&(dA.x!==dB.x||dA.y!==dB.y),JSON.stringify({a:[dA.x,dA.y],b:[dB.x,dB.y],led:dA.led}));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.drift`,false),KEY);await sleep(1200);
  /* la vuelta al centro dura más en una máquina lenta (en la CI llegó a ir por x≈0,1 a los 1,6 s):
     se espera a que el bucle se pare, que es justo lo que se promete, y luego se comprueba que está quieto */
  await page.waitForFunction(()=>!window.RestaurantImmersiveVisit.state().motion.looping,null,{timeout:8000}).catch(()=>{});
  const dC=(await st(page)).motion;await sleep(400);const dD=(await st(page)).motion;
  check('deriva apagada · sin puntero la escena vuelve al centro y el bucle se para',!dC.drift&&dD.led==='none'&&!dD.looping&&Math.abs(dD.x)<.05&&dC.x===dD.x,JSON.stringify(dD));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.drift`,true),KEY);await sleep(300);
  /* avance de cámara con el desplazamiento de la página, y bucle parado fuera de la vista */
  const dollyAt=async off=>{await page.evaluate(o=>{const v=document.querySelector('#immersive-visit .ivs-viewer');scrollTo({top:scrollY+v.getBoundingClientRect().top-o,behavior:'instant'})},off);await sleep(700);return (await st(page)).dolly};
  const dLow=await dollyAt(760),dHigh=await dollyAt(0);
  check('avance de cámara · al desplazar la página hacia la escena, la cámara avanza',dHigh>dLow,`${dLow} → ${dHigh}`);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await sleep(900);
  const away=(await st(page)).motion;
  check('rendimiento · con la escena fuera de la vista el bucle de movimiento se para',!away.inView&&!away.looping,JSON.stringify(away));
  await frame(page);await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await sleep(200);
  await page.screenshot({path:path.join(OUT,'d-02-fachada.png')});

  /* fachada → sala por el portal */
  await page.locator('#immersive-visit .ivs-cta').click();
  /* el cruce empieza cuando la zona siguiente está lista; en una máquina lenta eso tarda más que los
     260 ms fijos de antes. Se espera a que empiece y se toma la muestra en el mismo punto del cruce */
  await page.waitForFunction(()=>!!document.querySelector('#immersive-visit .ivs-scene.is-incoming'),null,{timeout:8000}).catch(()=>{});
  await sleep(120);
  const mid=await page.evaluate(()=>{const inc=document.querySelector('#immersive-visit .ivs-scene.is-incoming');
    return {incoming:inc?.dataset.scene||'',clip:inc?getComputedStyle(inc).clipPath:'',via:document.querySelector('#immersive-visit').dataset.ivsVia,
      origin:document.querySelector('#immersive-visit .ivs-scene.is-on')?.style.transformOrigin||'',
      veil:document.querySelector('#immersive-visit .ivs-veil')?.getAnimations().length||0,portal:document.querySelector('#immersive-visit').dataset.ivsPortal||''}});
  await page.screenshot({path:path.join(OUT,'d-03-portal.png')});
  await settled(page);
  s=await st(page);
  /* corte M2: con aberturas vivas, «Entrar» cruza POR EL HUECO (la fachada crece hacia la
     puerta y la sala, que ya se veía detrás, toma el relevo); el portal clásico se prueba abajo
     con «Aberturas vivas» apagado */
  const OP=M.openingTo(S,T[0],T[1].id),mp=mid.portal?JSON.parse(mid.portal):{};
  check('abertura · «Entrar» cruza por el hueco de la puerta: la fachada crece hacia él y la sala, detrás, toma el relevo',
    !!OP&&mid.via==='opening'&&mp.to===T[1].id&&mp.hole===OP.cross&&mp.scale>1.5&&Math.abs(parseFloat(mid.origin)-mp.x*100)<.5,JSON.stringify(mid));
  check('abertura · un velo ilumina el hueco mientras se cruza; el hueco, medido sobre el marco',mid.veil>0&&/"x":/.test(mid.portal),`${mid.veil} · ${mid.portal}`);
  check('portal · al terminar: la sala, entera, una sola escena visible',s.scene===T[1].id&&!s.busy&&
    await page.evaluate(()=>document.querySelectorAll('#immersive-visit .ivs-scene.is-on').length===1&&!document.querySelector('#immersive-visit .ivs-scene.is-incoming')),s.scene);
  await page.screenshot({path:path.join(OUT,'d-04-sala.png')});

  /* índice → terraza en capas */
  await page.locator(`#immersive-visit .ivs-zone[data-ivs-go="${TI}"]`).click();
  await settled(page);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  s=await st(page);
  const viaIdx=M.openingTo(S,T[1],TZ.id)?'opening':'index';
  check('índice · salta a la terraza (cruzando la abertura si se ve desde la sala; si no, fundido); escena en capas con sus planos y profundidades',
    s.scene===TZ.id&&s.via===viaIdx&&s.mode==='layers'&&s.layers.map(l=>`${l.role}:${l.depth}`).join()===TZ.layers.map(l=>`${l.role}:${l.depth}`).join(),s.layers.map(l=>`${l.role}:${l.depth}`).join());
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  const R=(await st(page)).layers.map(l=>layerShift(l.transform).x);
  await page.mouse.move(box.x+box.width*.05,box.y+box.height*.5,{steps:4});await sleep(150);
  const L=(await st(page)).layers.map(l=>layerShift(l.transform).x);
  const span=R.map((x,i)=>Math.abs(x-L[i]));
  check('capas · con el puntero, el primer plano se desplaza más que el intermedio y éste más que el fondo',span[2]>span[1]&&span[1]>span[0]&&span[0]>0,span.map(v=>v.toFixed(1)).join(' < '));
  await page.screenshot({path:path.join(OUT,'d-05-terraza-izquierda.png')});
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  await page.screenshot({path:path.join(OUT,'d-06-terraza-derecha.png')});
  /* las capas cubren el marco: ninguna deja ver el borde */
  const cover2=await page.evaluate(()=>{const st=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();
    return [...document.querySelectorAll('#immersive-visit .ivs-scene.is-on .ivs-layer')].map(i=>{const r=i.getBoundingClientRect();return r.left<=st.left+.5&&r.right>=st.right-.5&&r.top<=st.top+.5&&r.bottom>=st.bottom-.5})});
  check('capas · cada plano cubre el marco aun desplazado (no asoman bordes)',cover2.length===3&&cover2.every(Boolean));
  check('terraza · su botón es «Reservar en la terraza» y el contador dice la última',s.card.ctaAction==='reserve'&&s.card.cta===TZ.cta.label&&
    await page.evaluate(([n])=>document.querySelector('#immersive-visit .ivs-count').textContent.startsWith(`${n} `)&&document.querySelector('#immersive-visit [data-ivs-act="next"]').disabled,[T.length]));

  /* anterior / siguiente */
  await page.locator('#immersive-visit [data-ivs-act="prev"]').click();await settled(page);
  const a=(await st(page)).scene;
  await page.locator('#immersive-visit [data-ivs-act="next"]').click();await settled(page);
  const b=(await st(page)).scene;
  check('anterior / siguiente',a===T[TI-1].id&&b===TZ.id,`${a} → ${b}`);

  /* teclado */
  await page.locator('#immersive-visit .ivs-stage').focus();
  await page.keyboard.press('Home');await settled(page);const k1=(await st(page)).scene;
  await page.keyboard.press('ArrowRight');await settled(page);const k2=(await st(page)).scene;
  await page.keyboard.press('End');await settled(page);const k3=(await st(page)).scene;
  await page.keyboard.press('ArrowLeft');await settled(page);const k4=(await st(page)).scene;
  check('teclado · Inicio, →, Fin, ←',k1===T[0].id&&k2===T[1].id&&k3===T.at(-1).id&&k4===T.at(-2).id,[k1,k2,k3,k4].join(' → '));
  await page.locator('#immersive-visit .ivs-zone[data-ivs-go="0"]').focus();
  await page.keyboard.press('ArrowRight');
  const fz=await page.evaluate(()=>document.activeElement?.dataset.ivsGo);
  check('teclado · en el índice las flechas mueven el foco entre zonas sin cambiar de escena',fz==='1'&&(await st(page)).scene===k4,fz);
  await page.keyboard.press('Escape');
  s=await st(page);
  check('teclado · Escape sale: vuelve la portada y el foco a «Explorar»',!s.open&&s.cover.visible&&await page.evaluate(()=>document.activeElement?.classList.contains('ivs-explore')));

  /* Reservar */
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:5000});
  await page.locator('#immersive-visit [data-ivs-act="reserve"]').click();
  await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open||document.documentElement.dataset.reservationsOpen==='true'||document.querySelector('.rv-dialog[open]'),null,{timeout:5000}).catch(()=>{});
  const opened=await page.evaluate(()=>({base:!!document.querySelector('#reserve-dialog')?.open,module:!!document.querySelector('.rv-dialog[open],[data-reservations-open="true"]')}));
  check('«Reservar» (siempre a mano) abre la reserva de la web',opened.base||opened.module,JSON.stringify(opened));
  await page.screenshot({path:path.join(OUT,'d-07-reservar.png')});
  await page.keyboard.press('Escape');await sleep(200);
  await page.evaluate(()=>document.querySelector('#reserve-dialog')?.open&&document.querySelector('#reserve-dialog').close());
  await page.evaluate(i=>window.RestaurantImmersiveVisit.go(i),TI);await settled(page);
  await page.locator('#immersive-visit .ivs-cta').click();
  await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open||document.querySelector('.rv-dialog[open]'),null,{timeout:5000}).catch(()=>{});
  check('terraza · «Reservar en la terraza» abre la reserva',await page.evaluate(()=>!!(document.querySelector('#reserve-dialog')?.open||document.querySelector('.rv-dialog[open]'))));
  await page.evaluate(()=>document.querySelector('#reserve-dialog')?.open&&document.querySelector('#reserve-dialog').close());
  const ov=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  check('escritorio · sin desbordes horizontales',ov);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4 · una capa que no carga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await page.route('**/assets/immersive-visit/terraza*-medio.webp',r=>r.abort());
  await boot(page);
  const T=M.tour(await cfgOf(page)),TZ=T.find(x=>x.id==='terraza');
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),TZ.id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().failed.length,null,{timeout:10000}).catch(()=>{});
  const s=await st(page);
  check('capa rota · la terraza queda en su foto original, sin huecos',s.scene===TZ.id&&s.mode==='photo'&&s.failed.includes(TZ.id)&&s.layers.length===1&&file(s.layers[0].src)===file(TZ.photo.src),JSON.stringify({mode:s.mode,failed:s.failed}));
  check('capa rota · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.locator('#immersive-visit .ivs-explore').tap();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  await frame(page);
  const g=await page.evaluate(()=>{const q=s=>document.querySelector('#immersive-visit '+s).getBoundingClientRect();const st=q('.ivs-stage'),ui=q('.ivs-card');
    return {w:st.width,h:st.height,uiTop:ui.top,stBottom:st.bottom,over:document.documentElement.scrollWidth>innerWidth+1}});
  check('móvil · escena vertical (4:5), la tarjeta debajo de la escena, sin desbordes',g.h>g.w&&Math.abs(g.h/g.w-1.25)<.05&&g.uiTop>=g.stBottom-1&&!g.over,JSON.stringify(g));
  await page.screenshot({path:path.join(OUT,'m-01-fachada.png')});
  await page.locator('#immersive-visit [data-ivs-act="next"]').scrollIntoViewIfNeeded();
  await page.evaluate(()=>{const b=document.querySelector('#immersive-visit [data-ivs-act="next"]').getBoundingClientRect();scrollBy({top:b.top-innerHeight/2,behavior:'instant'})});
  await page.locator('#immersive-visit [data-ivs-act="next"]').tap();await settled(page);
  const s=await st(page);await sleep(500);
  const seen=await page.evaluate(()=>{const r=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom)}});
  check('móvil · tocar «Siguiente» pasa a la sala y la escena nueva queda a la vista (no por encima del borde)',s.scene===T[1].id&&seen.top>=0&&seen.top<200,`${s.scene} · escena ${seen.top}–${seen.bottom}`);
  await page.screenshot({path:path.join(OUT,'m-02-sala.png')});
  const btn=await page.evaluate(()=>[...document.querySelectorAll('#immersive-visit .ivs-controls .ivs-btn')].every(b=>{const r=b.getBoundingClientRect();return r.height>=40}));
  check('móvil · los botones de control miden al menos 40 px de alto',btn);
  /* MAREA en móvil: sin puntero la escena deriva; la puerta de la barra cae fuera del encuadre
     4:5, así que la cámara se desplaza hasta ella antes de cruzarla */
  const MIV=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit,MMT=M.tour(M.normalize(MIV));
  await page.evaluate(([k,v])=>window.RestaurantStudioConfig.set(k,{...v,enabled:true}),[KEY,MIV]);
  await page.waitForFunction(id=>window.RestaurantImmersiveVisit?.state().mounted&&window.RestaurantImmersiveVisit.state().tour[0]===id,MMT[0].id,{timeout:15000}).catch(()=>{});
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),MMT[0].id);await settled(page);await frame(page);
  await sleep(2600);
  const mA=(await st(page)).motion;await sleep(500);const mB=(await st(page)).motion;
  check('móvil · sin puntero, la escena deriva despacio (cámara viva)',mA.led==='drift'&&(mA.x!==mB.x||mA.y!==mB.y),JSON.stringify({a:[mA.x,mA.y],b:[mB.x,mB.y]}));
  await page.screenshot({path:path.join(OUT,'m-03-marea-barra.png')});
  await page.locator('#immersive-visit .ivs-cta').tap();await sleep(700);
  await page.screenshot({path:path.join(OUT,'m-04-marea-portal.png')});
  await settled(page);
  const pan=await page.evaluate(()=>{const d=document.querySelector('#immersive-visit').dataset;return {via:d.ivsVia||'',pan:d.ivsPan||'',portal:d.ivsPortal?JSON.parse(d.ivsPortal):null}});
  const mEnd=await st(page);
  check('móvil · MAREA: la puerta del fondo de la barra queda fuera del encuadre; la cámara se desplaza hasta ella y la cruza',
    pan.via===(M.openingTo(M.normalize(MIV),MMT[0],MMT[1].id)?'opening':'portal')&&!!pan.pan&&pan.portal&&pan.portal.x>0&&pan.portal.x<1&&mEnd.scene===MMT[1].id,JSON.stringify({...pan,scene:mEnd.scene}));
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6 · movimiento reducido */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  await page.locator('#immersive-visit .ivs-cta').click();
  await settled(page);
  const r=await page.evaluate(()=>({anims:document.querySelector('#immersive-visit').getAnimations({subtree:true}).length,s:window.RestaurantImmersiveVisit.state()}));
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),T[2].id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  const L=(await st(page)).layers.map(l=>layerShift(l.transform));
  check('movimiento reducido · el cambio de zona es inmediato (sin animaciones) y las capas no se desplazan',
    r.s.reduced&&r.anims===0&&!r.s.busy&&r.s.scene===T[1].id&&L.length===3&&L.every(p=>p.x===0&&p.y===0),JSON.stringify({anims:r.anims,L}));
  const rs=await st(page);
  check('movimiento reducido · sin deriva, sin bucle y sin desenfoque',rs.motion.led==='none'&&!rs.motion.looping&&rs.blur.every(b=>!b),JSON.stringify({m:rs.motion,b:rs.blur}));
  await page.screenshot({path:path.join(OUT,'r-01-terraza.png')});
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------- 6b · reposo frente a la foto original; peso y fluidez */
const metrics={};
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S),ti=S.scenes.findIndex(x=>x.id===T[2].id);
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[2].id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  await frame(page);await page.mouse.move(2,2);await sleep(300);
  const clip=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  const layered=(await page.screenshot({clip})).toString('base64');
  await page.evaluate(([k,i])=>{const l=structuredClone(window.RestaurantStudioConfig.get(`${k}.scenes`));l[i].useLayers=false;window.RestaurantStudioConfig.set(`${k}.scenes`,l)},[KEY,ti]);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='photo',null,{timeout:10000}).catch(()=>{});
  await sleep(400);
  const photo=(await page.screenshot({clip})).toString('base64');
  const diff=await page.evaluate(async([a,b])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});
    const [A,B]=await Promise.all([load(a),load(b)]),w=A.width,h=A.height,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(A,0,0);const da=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(B,0,0);const db=g.getImageData(0,0,w,h).data;
    let sum=0,big=0;for(let i=0;i<da.length;i+=4){const d=(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2]))/3;sum+=d;if(d>40)big++}
    return {mean:+(sum/(da.length/4)).toFixed(2),over40:+(100*big/(da.length/4)).toFixed(2)}},[layered,photo]);
  metrics.restVsOriginal=diff;
  check('reposo · la terraza en capas, quieta, reproduce su foto original (diferencia media < 6/255 y < 3 % de píxeles muy distintos)',diff.mean<6&&diff.over40<3,JSON.stringify(diff));
  fs.writeFileSync(path.join(OUT,'r-02-reposo-capas.png'),Buffer.from(layered,'base64'));fs.writeFileSync(path.join(OUT,'r-03-reposo-foto.png'),Buffer.from(photo,'base64'));
  await ctx.close();
}
{
  /* peso transferido y fluidez: escena fija (fachada) frente a escena en capas (terraza) */
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  const bytes=list=>page.evaluate(names=>performance.getEntriesByType('resource').filter(e=>names.some(n=>e.name.endsWith('/'+n))).reduce((a,e)=>a+(e.encodedBodySize||e.transferSize||0),0),list);
  const fluid=async()=>{const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
    await page.evaluate(()=>{window.__ft=[];let p=performance.now();const f=t=>{window.__ft.push(t-p);p=t;if(window.__ft.length<240)requestAnimationFrame(f)};requestAnimationFrame(f)});
    for(let k=0;k<3;k++){await page.mouse.move(box.x+box.width*.05,box.y+box.height*.4,{steps:30});await page.mouse.move(box.x+box.width*.95,box.y+box.height*.6,{steps:30})}
    return page.evaluate(()=>{const a=window.__ft.slice(5).sort((x,y)=>x-y),q=p=>+a[Math.floor(p*(a.length-1))].toFixed(1);return {frames:a.length,p50:q(.5),p95:q(.95),over50:a.filter(x=>x>50).length}})};
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await frame(page);
  const staticF=await fluid();
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),T[2].id);await settled(page);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  const layerF=await fluid();
  metrics.weight={staticScene:await bytes([file(T[0].photo.src)]),layeredScene:await bytes(T[2].layers.map(l=>file(l.media.src))),layeredScenePhotoFile:fs.statSync(path.join(ROOT,T[2].photo.src)).size};
  metrics.fluidity={static:staticF,layered:layerF};
  console.log('MEDIDAS',JSON.stringify(metrics));
  check('medidas · peso y fluidez registrados (escena fija frente a escena en capas)',metrics.weight.staticScene>0&&metrics.weight.layeredScene>0&&staticF.frames>100&&layerF.frames>100,JSON.stringify(metrics));
  await ctx.close();
}

/* ------------------------------------------- 10 · aberturas vivas (corte M2) */
{
  const holeTarget=M.holeTarget;
  check('modelo · botón de hueco: oculto si el marco lo corta y asoma < 24 px; entero pero estrecho → área táctil de 24 px; recortado pero visible → se queda',
    holeTarget({left:-94.4,top:79,width:94.8,height:109},{W:390,H:488}).hidden&&!holeTarget({left:178,top:167,width:16,height:196},{W:390,H:488}).hidden&&
    holeTarget({left:178,top:167,width:16,height:196},{W:390,H:488}).width===24&&!holeTarget({left:-23,top:102,width:67.5,height:147},{W:390,H:488}).hidden&&M.HOLE_MIN===24);
  const L=M.normalize({enabled:true,scenes:[
    {id:'a',photo:'a.webp',openingMask:'am.webp',openings:[{to:'b',holes:[{x:.5,y:.5,w:.1,h:.3}]}]},
    {id:'b',photo:'b.webp',openingMask:'bm.webp',openings:[{to:'c',holes:[{x:.5,y:.4,w:.2,h:.4}]},{to:'a',holes:[{x:.2,y:.4,w:.1,h:.2}]}]},
    {id:'c',layers:[{role:'fondo',media:'cf.webp',depth:0},{role:'primer',media:'cp.webp',depth:1}]},
    {id:'d',photo:'d.webp',useOpeningMask:false,openingMask:'dm.webp',openings:[{to:'a',holes:[{x:.5,y:.5,w:.1,h:.2}]}]}]});
  const tm=M.throughMedia(L,L.scenes[0]).map(m=>m.src);
  check('modelo · precarga de lo que se ve: máscara, zona de detrás y la de detrás de ésta (un nivel), sin repetir; useOpeningMask:false quita la máscara',
    tm.join()==='am.webp,b.webp,bm.webp,cf.webp,cp.webp,a.webp'&&L.scenes[3].openingMask===null&&M.throughMedia({...L,liveOpenings:false},L.scenes[0]).length===0,tm.join());
  const V=M.normalize({scenes:[{id:'a',photo:'a',openings:[{to:'b',zoom:.68,view:{x:.5,y:.5},holes:[{x:.51,y:.59,w:.02,h:.4,view:{x:.2,y:.6}},{x:.22,y:.49,w:.1,h:.38},{x:.78,y:.49,w:.1,h:.38,view:{x:'x',y:.2}}]}]},{id:'b',photo:'b'}]}).scenes[0].openings[0];
  const vs=M.viewsOf(V),pd=M.throughPlan(M.viewOpening(V,vs[0])),pw=M.throughPlan(M.viewOpening(V,vs[1]));
  check('modelo · encuadre propio por hueco: la puerta tiene su vista (su punto de destino, recortada a ella); los demás huecos comparten la de la abertura; un encuadre inválido se ignora',
    vs.length===2&&vs[0].holes.join()==='0'&&vs[0].clip&&vs[0].view.x===.2&&vs[1].holes.join()==='1,2'&&vs[1].clip&&!V.holes[2].view&&
    M.viewsOf({...V,holes:V.holes.map(({view,...h})=>h)}).length===1&&!M.viewsOf({...V,holes:V.holes.map(({view,...h})=>h)})[0].clip&&
    Math.abs((.51-pd.x)/pd.scale-.2)<.02&&pw.x!==pd.x,JSON.stringify({vs,pd:[pd.x,pd.y,pd.scale],pw:[pw.x,pw.y,pw.scale]}));
}
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S);
  /* plano sujeto: las personas en su propio plano (sala de LÚMINA; barra y cocina de MAREA) */
  {
    const MP=M.normalize(JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit);
    const roles=x=>x?x.layers.map(l=>`${l.role}:${l.depth}`):[],dOf=(x,r)=>x?.layers.find(l=>l.role===r)?.depth;
    const sala=S.scenes.find(x=>x.id==='sala'),barra=MP.scenes.find(x=>x.id==='barra'),cocina=MP.scenes.find(x=>x.id==='cocina');
    const between=x=>dOf(x,'medio')<dOf(x,'sujeto')&&dOf(x,'sujeto')<dOf(x,'primer');
    check('sujeto · personas en su propio plano: sala y barra con fondo, mueble, sujeto y primer (el sujeto, entre el mueble y el primer plano); en la cocina, los cocineros DETRÁS de la parrilla',
      sala?.layered&&sala.layers.length===4&&between(sala)&&barra?.layered&&barra.layers.length===4&&between(barra)&&
      cocina?.layered&&cocina.layers.map(l=>l.role).join()==='fondo,sujeto,medio,primer'&&dOf(cocina,'sujeto')<dOf(cocina,'medio'),
      JSON.stringify({sala:roles(sala),barra:roles(barra),cocina:roles(cocina)}));
    await toVisit(page);
    await page.evaluate(()=>window.RestaurantImmersiveVisit.open('sala'));await settled(page);await frame(page);
    const sl=(await st(page)).layers.map(l=>l.role);
    check('sujeto · la sala se pinta con sus cuatro planos (fondo, medio, sujeto, primer)',sl.join()==='fondo,medio,sujeto,primer',sl.join());
  }
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await frame(page);
  const clip=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  await page.mouse.move(clip.x+clip.width*.5,clip.y+clip.height*.98);await sleep(900);
  let s=await st(page);
  const ops0=M.openingsOf(S,T[0]);
  check('M2 · la pared lleva su máscara de huecos y detrás va la zona de destino (anidada un nivel)',
    ops0.length>0&&s.holed.length===1&&s.holed[0].mask===(T[0].openingMask?'image':'shapes')&&s.openings.map(o=>o.to).sort().join()===ops0.flatMap(o=>M.viewsOf(o).map(()=>o.to)).sort().join()&&
    s.openings.every(o=>o.layers.length===M.mediaFor(T.find(t=>t.id===o.to)).length),JSON.stringify({holed:s.holed,openings:s.openings.map(o=>[o.to,o.layers.length,o.nested.join('+')])}));
  /* la vista a través cubre cada hueco visible (con su margen) */
  const cover=await page.evaluate(()=>{const st=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();
    const on=document.querySelector('#immersive-visit .ivs-scene.is-on');
    const U=[...on.querySelectorAll(':scope > .ivs-through > .ivs-tlayer')].map(i=>i.getBoundingClientRect()).reduce((a,r)=>({l:Math.min(a.l,r.left),t:Math.min(a.t,r.top),r:Math.max(a.r,r.right),b:Math.max(a.b,r.bottom)}),{l:1e9,t:1e9,r:-1e9,b:-1e9});
    return [...document.querySelectorAll('#immersive-visit .ivs-hole:not([hidden])')].map(h=>{const r=h.getBoundingClientRect();
      return {ok:r.left>=U.l-1&&r.right<=U.r+1&&r.top>=U.t-1&&r.bottom<=U.b+1,hole:[r.left,r.top,r.right,r.bottom].map(Math.round),view:[U.l,U.t,U.r,U.b].map(Math.round)}})});
  check('M2 · la vista a través cubre todos los huecos visibles (nunca se ve el vacío)',cover.length>0&&cover.every(c=>c.ok),JSON.stringify(cover));
  /* encuadre propio: por la puerta se ve la sala por dentro (otra vista, recortada a la puerta), no lo mismo que por las ventanas */
  const own=ops0.flatMap(o=>M.viewsOf(o).filter(v=>v.holes.length===1&&o.holes[v.holes[0]].view).map(v=>({to:o.to,hole:v.holes[0]})));
  if(own.length){
    const ov=s.openings.find(o=>o.to===own[0].to&&o.holes.join()===String(own[0].hole)),rest=s.openings.find(o=>o.to===own[0].to&&o!==ov);
    check('M2 · encuadre propio: la puerta tiene su vista de la sala, recortada a la puerta; las ventanas, la suya',
      !!ov&&/^inset\(/.test(ov.clip)&&!!rest&&rest.transform!==ov.transform,JSON.stringify({ov:ov&&[ov.holes,ov.clip],rest:rest&&[rest.holes,rest.clip]}));
  }
  /* pintada en reposo: con y sin la vista a través, los huecos cambian (antes salían oscuros) */
  const holeRects=s.holes.map(h=>h.rect);
  const withThrough=await shot(page,clip);
  await page.evaluate(()=>document.querySelectorAll('#immersive-visit .ivs-scene.is-on > .ivs-through').forEach(b=>b.style.visibility='hidden'));await sleep(150);
  const noThrough=await shot(page,clip);
  await page.evaluate(()=>document.querySelectorAll('#immersive-visit .ivs-scene.is-on > .ivs-through').forEach(b=>b.style.visibility=''));await sleep(150);
  const dh=await pxDiff(page,withThrough,noThrough,holeRects);
  check('M2 · en reposo los huecos muestran la zona de detrás (se pinta sin esperar a ninguna invalidación)',dh.mean>12,JSON.stringify(dh));
  fs.writeFileSync(path.join(OUT,'a-01-fachada-aberturas.png'),Buffer.from(withThrough,'base64'));
  /* paralaje: la vista a través sigue al puntero menos que la pared (está más lejos) */
  await page.mouse.move(clip.x+clip.width*.92,clip.y+clip.height*.5,{steps:5});await sleep(900);
  const a=await st(page);
  await page.mouse.move(clip.x+clip.width*.08,clip.y+clip.height*.5,{steps:5});await sleep(900);
  const c=await st(page);
  const wallSpan=Math.abs(layerShift(a.layers.find(l=>l.role===a.holed[0].role).transform).x-layerShift(c.layers.find(l=>l.role===c.holed[0].role).transform).x);
  const viewSpan=Math.abs(layerShift(a.openings[0].transform).x-layerShift(c.openings[0].transform).x);
  check('M2 · paralaje: con el puntero, la vista a través se queda atrás frente a la pared',wallSpan>2&&viewSpan>0&&viewSpan<wallSpan*.8,`pared ${wallSpan.toFixed(1)} px · vista ${viewSpan.toFixed(1)} px`);
  /* relevo sin salto: el último fotograma del cruce y el primero de la escena siguiente */
  /* sin puntero ni deriva (lo que se mide es el relevo, no la cámara viva) y con teclado */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.drift`,false),KEY);
  await page.mouse.move(2,2);await sleep(1500);
  await page.locator('#immersive-visit .ivs-cta').focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.getAnimations().some(a=>a.effect?.target?.classList?.contains('ivs-through')),null,{timeout:8000});
  /* 1) al final del cruce, SÓLO la vista a través (la escena siguiente aún transparente) */
  const pauseAt=fadeAtStart=>page.evaluate(f=>document.getAnimations().filter(a=>a.effect?.target?.closest?.('#immersive-visit')).forEach(a=>{a.pause();
    const incoming=a.effect.target.classList.contains('is-incoming');a.currentTime=incoming&&f?0:a.effect.getComputedTiming().endTime-1}),fadeAtStart);
  await pauseAt(true);await sleep(200);
  const through=await shot(page,clip);
  /* 2) el último fotograma real del cruce (con el fundido final de la escena siguiente) */
  await pauseAt(false);await sleep(200);
  const before=await shot(page,clip);
  await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='paused'&&a.effect?.target?.closest?.('#immersive-visit')).forEach(a=>a.play()));
  await settled(page);
  const after=await shot(page,clip);
  s=await st(page);
  const al=await alignDiff(page,through,after),dj=await pxDiff(page,before,after);
  check('M2 · el cruce llega alineado: la vista a través termina donde está la escena siguiente (desfase ≤ 2 px)',
    s.scene===T[1].id&&Math.abs(al.dx)<=2&&Math.abs(al.dy)<=2&&al.mean<14,JSON.stringify(al));
  check('M2 · el relevo no salta: último fotograma del cruce frente al primero de la escena siguiente (diferencia media < 3/255)',
    dj.mean<3&&dj.over40<1,JSON.stringify(dj));
  fs.writeFileSync(path.join(OUT,'a-02-relevo-vista.png'),Buffer.from(through,'base64'));fs.writeFileSync(path.join(OUT,'a-03-relevo-despues.png'),Buffer.from(after,'base64'));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.drift`,true),KEY);await sleep(300);
  /* botones de hueco: con ratón (una ventana) y con teclado */
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await sleep(300);
  s=await st(page);
  const win=s.holes.find(h=>h.hole!==M.openingTo(S,T[0],T[1].id)?.cross)||s.holes[0];
  check('M2 · un botón por hueco, con su texto para el lector',s.holes.length===ops0.reduce((n,o)=>n+o.holes.length,0)&&s.holes.every(h=>h.label.length>3),s.holes.map(h=>h.label).join(' | '));
  await page.locator(`#immersive-visit .ivs-hole[data-ivs-to="${win.to}"][data-ivs-hole="${win.hole}"]`).click();
  await page.waitForFunction(()=>!!document.querySelector('#immersive-visit').dataset.ivsPortal,null,{timeout:4000}).catch(()=>{});
  const viaHole=await page.evaluate(()=>({via:document.querySelector('#immersive-visit').dataset.ivsVia,p:JSON.parse(document.querySelector('#immersive-visit').dataset.ivsPortal||'{}')}));
  await settled(page);s=await st(page);
  check('M2 · ratón: pulsar una ventana cruza por ESA ventana hasta su zona',viaHole.via==='opening'&&viaHole.p.hole===win.hole&&s.scene===win.to,JSON.stringify({...viaHole,scene:s.scene}));
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await sleep(300);
  await page.locator('#immersive-visit .ivs-hole').first().focus();
  const fh=await page.evaluate(()=>({tag:document.activeElement?.className,to:document.activeElement?.dataset.ivsTo,hole:Number(document.activeElement?.dataset.ivsHole)}));
  await page.keyboard.press('Enter');await sleep(250);
  await settled(page);s=await st(page);
  check('M2 · teclado: un hueco recibe el foco y con Intro se cruza por él',/ivs-hole/.test(fh.tag)&&s.scene===fh.to&&s.via==='opening',JSON.stringify({...fh,scene:s.scene,via:s.via}));
  /* «Aberturas vivas» apagado: vuelve el portal clásico */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.liveOpenings`,false),KEY);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().liveOpenings===false,null,{timeout:5000}).catch(()=>{});
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await sleep(300);
  s=await st(page);
  const off0=!s.holed.length&&!s.openings.length&&!s.holes.length;
  /* el recorte del portal dura poco: una sola muestra (aunque sea tras empezar el cruce) podía caer cuando
     ya había acabado (clip «none» en la CI). Se mira cada fotograma desde el clic y se guarda el primero
     en que la sala entrante está recortada; si ninguno lo está, el último visto. La comprobación no cambia */
  await page.evaluate(()=>{window.__ivsMid=null;const t0=performance.now();const look=()=>{const inc=document.querySelector('#immersive-visit .ivs-scene.is-incoming');
    if(inc){const m={incoming:inc.dataset.scene||'',clip:getComputedStyle(inc).clipPath,via:document.querySelector('#immersive-visit').dataset.ivsVia,origin:document.querySelector('#immersive-visit .ivs-scene.is-on')?.style.transformOrigin||''};
      if(!window.__ivsMid||!/^inset\(/.test(window.__ivsMid.clip))window.__ivsMid=m}
    if(performance.now()-t0<6000&&!(window.__ivsMid&&/^inset\(/.test(window.__ivsMid.clip)))requestAnimationFrame(look)};requestAnimationFrame(look)});
  await page.locator('#immersive-visit .ivs-cta').click();
  await page.waitForFunction(()=>!!window.__ivsMid&&/^inset\(/.test(window.__ivsMid.clip),null,{timeout:6000}).catch(()=>{});
  const mid=await page.evaluate(()=>window.__ivsMid||{incoming:'',clip:'',via:'',origin:''});
  await settled(page);s=await st(page);
  const P=T[0].portal;
  check('M2 · «Aberturas vivas» apagado: pared sin huecos y vuelve el portal clásico (la sala recortada al hueco de la puerta)',
    off0&&(!P||(mid.via==='portal'&&mid.incoming===T[1].id&&/^inset\(/.test(mid.clip)&&mid.origin.startsWith(`${P.x*100}%`)))&&s.scene===T[1].id,JSON.stringify({off0,...mid}));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.liveOpenings`,true),KEY);await sleep(300);
  /* MAREA en escritorio: dos destinos desde la barra; por la ventana azul, a la terraza */
  const MIV=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit,MS=M.normalize({...MIV,enabled:true}),MT=M.tour(MS);
  await page.evaluate(([k,v])=>window.RestaurantStudioConfig.set(k,{...v,enabled:true}),[KEY,MIV]);
  await page.waitForFunction(id=>window.RestaurantImmersiveVisit?.state().mounted&&window.RestaurantImmersiveVisit.state().tour[0]===id,MT[0].id,{timeout:15000}).catch(()=>{});
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),MT[0].id);await settled(page);await frame(page);await sleep(500);
  s=await st(page);
  const mops=M.openingsOf(MS,MT[0]);
  check('M2 · MAREA escritorio: la barra deja ver sus dos destinos (cocina y terraza) con sus máscaras',
    mops.length>1&&s.holed.length===1&&s.openings.map(o=>o.to).sort().join()===mops.map(o=>o.to).sort().join()&&s.holes.length===mops.reduce((n,o)=>n+o.holes.length,0),JSON.stringify({openings:s.openings.map(o=>o.to),holes:s.holes.length}));
  const far=mops.find(o=>o.to!==MT[1].id)||mops[0];
  await page.locator(`#immersive-visit .ivs-hole[data-ivs-to="${far.to}"]`).first().click();
  await settled(page);s=await st(page);
  check('M2 · MAREA escritorio: pulsar la ventana lleva directamente a la terraza, cruzándola',s.scene===far.to&&s.via==='opening',`${s.scene} · ${s.via}`);
  await page.screenshot({path:path.join(OUT,'a-04-marea-terraza.png'),clip});
  check('M2 · escritorio sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}
{
  /* móvil: MAREA, botones de hueco que apenas asoman, ocultos; LÚMINA, la puerta estrecha con área táctil de 24 px */
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S);
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await frame(page);await sleep(600);
  let s=await st(page);
  const W=await page.evaluate(()=>{const r=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();return {W:r.width,H:r.height}});
  const vis=r=>({w:Math.min(r.left+r.width,W.W)-Math.max(r.left,0),h:Math.min(r.top+r.height,W.H)-Math.max(r.top,0)});
  check('M2 · móvil LÚMINA: cada botón de hueco visible mide al menos 24 px a la vista',s.holes.length>0&&s.holes.every(h=>{const v=vis(h.rect);return v.w>=23.9&&v.h>=23.9}),JSON.stringify(s.holes.map(h=>[h.label.slice(0,20),Math.round(vis(h.rect).w),Math.round(vis(h.rect).h)])));
  const MIV=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit,MS=M.normalize({...MIV,enabled:true}),MT=M.tour(MS);
  await page.evaluate(([k,v])=>window.RestaurantStudioConfig.set(k,{...v,enabled:true}),[KEY,MIV]);
  await page.waitForFunction(id=>window.RestaurantImmersiveVisit?.state().mounted&&window.RestaurantImmersiveVisit.state().tour[0]===id,MT[0].id,{timeout:15000}).catch(()=>{});
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),MT[0].id);await settled(page);await frame(page);await sleep(600);
  s=await st(page);
  const all=await page.evaluate(()=>[...document.querySelectorAll('#immersive-visit .ivs-hole')].map(b=>({hidden:b.hidden,l:parseFloat(b.style.left),w:parseFloat(b.style.width)})));
  check('M2 · móvil MAREA: el botón de la ventana que apenas asoma por el borde se oculta; ningún botón visible mide menos de 24 px a la vista',
    all.some(b=>b.hidden)&&s.holes.every(h=>{const v=vis(h.rect);return v.w>=23.9&&v.h>=23.9}),JSON.stringify(all));
  const cover=await page.evaluate(()=>{const on=document.querySelector('#immersive-visit .ivs-scene.is-on');
    const U=[...on.querySelectorAll(':scope > .ivs-through > .ivs-tlayer')].map(i=>i.getBoundingClientRect()).reduce((a,r)=>({l:Math.min(a.l,r.left),t:Math.min(a.t,r.top),r:Math.max(a.r,r.right),b:Math.max(a.b,r.bottom)}),{l:1e9,t:1e9,r:-1e9,b:-1e9});
    return [...document.querySelectorAll('#immersive-visit .ivs-hole:not([hidden])')].every(h=>{const r=h.getBoundingClientRect();return r.left>=U.l-1&&r.right<=U.r+1&&r.top>=U.t-1&&r.bottom<=U.b+1})});
  check('M2 · móvil MAREA: la vista a través cubre los huecos visibles',cover);
  await page.screenshot({path:path.join(OUT,'a-05-marea-movil.png')});
  check('M2 · móvil sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}
{
  /* movimiento reducido: la vista a través, quieta; el cambio, instantáneo */
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await frame(page);
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5,{steps:4});await sleep(300);
  const a=(await st(page)).openings.map(o=>o.transform+o.layers.map(l=>l.transform).join());
  await page.mouse.move(box.x+box.width*.1,box.y+box.height*.5,{steps:4});await sleep(300);
  const b=(await st(page)).openings.map(o=>o.transform+o.layers.map(l=>l.transform).join());
  const t0=Date.now();
  await page.locator('#immersive-visit .ivs-cta').click();
  await page.waitForFunction(id=>window.RestaurantImmersiveVisit.state().scene===id&&!window.RestaurantImmersiveVisit.state().busy,T[1].id,{timeout:4000}).catch(()=>{});
  const dt=Date.now()-t0,s=await st(page);
  const anims=await page.evaluate(()=>document.getAnimations().filter(x=>x.effect?.target?.closest?.('#immersive-visit')).length);
  check('M2 · movimiento reducido: la vista a través no se mueve con el puntero y el cruce es instantáneo (sin animaciones)',
    a.length>0&&a.join()===b.join()&&s.scene===T[1].id&&anims===0&&dt<1500,JSON.stringify({still:a.join()===b.join(),ms:dt,anims}));
  check('M2 · movimiento reducido sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------- 11 · clip en reposo (corte O) */
/* Quieto en una zona con clip, los planos se asientan en la foto y el clip (registrado a ella)
   aparece encima: la escena respira. Nunca se precarga; el puntero lo quita; fuera de la vista se
   pausa; sin movimiento reducido ni ahorro de datos. */
{
  const clipFiles=reqs=>[...new Set(reqs.filter(u=>/-clip\.(webm|mp4)(\?|$)/.test(u)).map(file))];
  const playing=(page,ms=12000)=>page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().clip.playing,null,{timeout:ms}).then(()=>true).catch(()=>false);
  /* modelo */
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors,requests}=track(page);
  await boot(page);
  const RAW=await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY);
  const S=M.normalize(RAW),T=M.tour(S),SA=T[1];
  const MAREA=M.normalize(JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit);
  const noUse=M.normalize({...RAW,scenes:RAW.scenes.map(x=>x.id===SA.id?{...x,useClip:false}:x)});
  check('modelo · clipFor: el clip de la zona; nada con movimiento reducido, ahorro de datos, clips apagados o «Usar el clip» desmarcado',
    M.clipFor(S,SA)?.src===SA.clip.src&&!M.clipFor(S,SA,{reduced:true})&&!M.clipFor(S,SA,{saveData:true})&&!M.clipFor({...S,clips:false},SA)&&
    !M.clipFor(noUse,noUse.scenes.find(x=>x.id===SA.id))&&M.CLIP_DEPTH>0&&M.CLIP_DEPTH<1,SA.clip?.src);
  /* corte O · día y noche: la terraza de LÚMINA es de noche y tiene su clip nocturno (aprobado el 12/12/2026);
     el de atardecer vive en su variante «tarde» */
  const TT=M.tour(M.normalize({...RAW,hour:'tarde'})).find(x=>x.id==='terraza');
  const all=[...T,TT,...M.tour(MAREA)];
  const onDisk=all.flatMap(x=>[x?.clip,x?.clipAlt]).filter(Boolean).map(m=>path.join(ROOT,m.src));
  check('configuración · LÚMINA (4 zonas, la terraza de noche y su variante de tarde) y MAREA (3) llevan clip WebM y alternativa MP4, en disco y ligeros (< 700 KB); el de la terraza de noche es el nocturno',
    all.length===8&&all.every(x=>/\.webm$/.test(x?.clip?.src||'')&&/\.mp4$/.test(x?.clipAlt?.src||''))&&onDisk.every(f=>fs.existsSync(f)&&fs.statSync(f).size<700*1024)&&
    /terraza-noche-clip\.webm$/.test(T.find(x=>x.id==='terraza').clip?.src||'')&&/terraza-clip\.webm$/.test(TT.clip?.src||''),
    all.map(x=>`${x?.id}:${x?.clip?file(x.clip.src):'—'}`).join(' '));
  /* perezoso: ni la portada ni la entrada piden el clip */
  await toVisit(page);
  await page.mouse.move(2,2);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),SA.id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open&&!window.RestaurantImmersiveVisit.state().busy,null,{timeout:10000}).catch(()=>{});
  await frame(page);
  await sleep(1500);
  let s=await st(page);
  check('carga · al entrar en la zona el clip existe pero no se pide (ni WebM ni MP4); la cámara deriva enseñando la profundidad',
    s.clip.has&&!s.clip.playing&&clipFiles(requests).length===0&&s.clip.sources.length===0,JSON.stringify({has:s.clip.has,req:clipFiles(requests)}));
  const ok1=await playing(page);
  s=await st(page);
  const t1=s.clip.time;await sleep(700);const t2=(await st(page)).clip.time;
  check('reposo · quieto, el clip arranca: sólo pide el WebM, se reproduce y avanza, con los planos asentados en la foto',
    ok1&&s.clip.state==='playing'&&s.motion.settled>=.985&&clipFiles(requests).join()===file(SA.clip.src)&&t2!==t1,
    JSON.stringify({ok1,state:s.clip.state,settled:s.motion.settled,req:clipFiles(requests),t:[t1,t2]}));
  const same=s.layers.every(l=>{const a=layerShift(l.transform),b=layerShift(s.clip.transform);return Math.abs(a.x-b.x)<.6&&Math.abs(a.y-b.y)<.6});
  check('reposo · todos los planos y el clip comparten la misma transformación (la composición es la foto)',same,`${s.clip.transform} · ${s.layers.map(l=>l.transform).join(' | ')}`);
  /* sin salto: el clip frente a los planos asentados debajo (el clip, oculto un instante) */
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  const A=await shot(page,box);
  await page.evaluate(()=>{const v=document.querySelector('#immersive-visit .ivs-scene.is-on > .ivs-clip');v.style.transition='none';v.style.opacity='0'});
  await sleep(120);
  const B=await shot(page,box);
  await page.evaluate(()=>{const v=document.querySelector('#immersive-visit .ivs-scene.is-on > .ivs-clip');v.style.opacity='';v.style.transition=''});
  const dAB=await pxDiff(page,A,B);
  check('reposo · el clip casa con la foto que tapa (diferencia media < 12 de 255: la luz que se mueve)',dAB.mean<12,JSON.stringify(dAB));
  await page.screenshot({path:path.join(OUT,'c-01-sala-clip.png')});
  /* el puntero lo quita y vuelve la profundidad; al pararse, vuelve el clip */
  await page.mouse.move(box.x+box.width*.8,box.y+box.height*.5,{steps:5});await sleep(250);
  const p1=await st(page);
  await page.mouse.move(box.x+box.width*.2,box.y+box.height*.5,{steps:5});await sleep(500);
  const p2=await st(page);
  check('puntero · al moverlo, el clip se va al momento y los planos recuperan su paralaje',!p1.clip.playing&&p1.clip.state===''&&p2.motion.settled<.5&&
    Math.abs(layerShift(p2.layers.at(-1).transform).x-layerShift(p2.layers[0].transform).x)>1,JSON.stringify({a:p1.clip,settled:p2.motion.settled}));
  const back=await playing(page,9000);
  check('puntero · quieto de nuevo (2,2 s + 1,4 s), el clip vuelve',back);
  /* fuera de la vista se pausa; al volver, sigue */
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await sleep(900);
  const away=await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-scene.is-on > .ivs-clip')?.paused);
  await frame(page);
  const again=await playing(page,6000);
  check('rendimiento · con la escena fuera de la vista el clip se pausa y al volver sigue',away===true&&again,JSON.stringify({away,again}));
  /* con aberturas: el clip lleva la máscara de la pared, y por los huecos se sigue viendo la zona de destino */
  await page.mouse.move(2,2);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),T[0].id);await settled(page);
  const gone=await st(page);
  check('cambio de zona · el clip de la anterior desaparece al instante',!gone.clip.playing&&gone.clip.state===''&&
    await page.evaluate(()=>!document.querySelector('#immersive-visit .ivs-clip.is-playing')),JSON.stringify(gone.clip));
  const okF=await playing(page);
  const mk=await page.evaluate(()=>{const on=document.querySelector('#immersive-visit .ivs-scene.is-on'),w=on.querySelector(':scope > .ivs-layer.is-holed'),v=on.querySelector(':scope > .ivs-clip');
    const m=e=>e?(e.style.maskImage||e.style.webkitMaskImage||''):'';return {wall:m(w).slice(0,60),clip:m(v).slice(0,60),holed:!!w,through:on.querySelectorAll(':scope > .ivs-through').length,
      thr:getComputedStyle(on.querySelector(':scope > .ivs-through')||on).zIndex,cz:getComputedStyle(v).zIndex}});
  check('aberturas · en la fachada el clip copia la máscara de la pared: por la puerta se sigue viendo la sala viva',
    okF&&(!mk.holed||(mk.clip!==''&&mk.clip===mk.wall))&&(!(S.liveOpenings!==false)||mk.through>0),JSON.stringify(mk));
  await page.screenshot({path:path.join(OUT,'c-02-fachada-clip.png')});
  /* una zona con el clip desmarcado no lo crea */
  await page.evaluate(([k,id])=>{const sc=window.RestaurantStudioConfig.get(`${k}.scenes`).map(x=>x.id===id?{...x,useClip:false}:x);window.RestaurantStudioConfig.set(`${k}.scenes`,sc)},[KEY,SA.id]);
  await sleep(400);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),SA.id);await settled(page);await sleep(400);
  const nu=await st(page);
  check('«Usar el clip» desmarcado · la zona no lleva clip (se queda en sus capas)',nu.scene===SA.id&&!nu.clip.has,JSON.stringify(nu.clip));
  check('clip · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
  /* movimiento reducido y ahorro de datos: nunca hay clip ni se pide */
  for(const [label,opts,init] of [['movimiento reducido',{reducedMotion:'reduce'},null],
    ['ahorro de datos (Save-Data)',{},()=>Object.defineProperty(Navigator.prototype,'connection',{configurable:true,get:()=>({saveData:true,addEventListener(){},removeEventListener(){}})})]]){
    const c2=await browser.newContext({viewport:{width:1440,height:900},...opts});
    if(init)await c2.addInitScript(init);
    const p2=await c2.newPage(),t2=track(p2);
    await boot(p2);await toVisit(p2);await p2.mouse.move(2,2);
    await p2.evaluate(id=>window.RestaurantImmersiveVisit.open(id),SA.id);
    await sleep(7000);
    const r=await st(p2);
    check(`${label} · la zona se queda quieta en su foto o sus capas: ningún clip suena ni se pide`,!r.clip.playing&&clipFiles(t2.requests).length===0&&t2.errors.length===0,
      JSON.stringify({clip:r.clip.state,has:r.clip.has,req:clipFiles(t2.requests),err:t2.errors}));
    await c2.close();
  }
}

/* ------------------------------------------- 12 · día y noche (corte O) */
/* La sala es de noche: por su arco se ve la terraza de noche (antes, al atardecer). La terraza
   guarda su versión de tarde como variante; la hora de la visita la elige. */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const RAW=await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY);
  const S=M.normalize(RAW),tz=S.scenes.find(x=>x.id==='terraza'),sala=S.scenes.find(x=>x.id==='sala');
  const ST=M.normalize({...RAW,hour:'tarde'}),tzT=ST.scenes.find(x=>x.id==='terraza');
  const SD=M.normalize({...RAW,hour:'dia'}),tzD=SD.scenes.find(x=>x.id==='terraza');
  check('modelo · cada zona a su hora: la terraza es de noche (foto, planos y clip de noche) y tiene variante de tarde; la sala, de noche',
    S.hour===''&&tz.hour==='noche'&&tz.hours.join()==='noche,tarde'&&/terraza-noche\.webp$/.test(tz.photo.src)&&tz.layers.length===3&&tz.layers.every(l=>/terraza-noche-/.test(l.media.src))&&/terraza-noche-clip\.webm$/.test(tz.clip?.src||'')&&
    sala.hour==='noche'&&S.hours.join()==='tarde,noche',JSON.stringify({hour:tz.hour,hours:tz.hours,photo:tz.photo.src,all:S.hours}));
  check('modelo · «tarde» devuelve la terraza de atardecer con sus planos y su clip; una hora que la zona no tiene la deja en la suya',
    tzT.hour==='tarde'&&/terraza\.webp$/.test(tzT.photo.src)&&tzT.layers.every(l=>/terraza-nb3-/.test(l.media.src))&&/terraza-clip\.webm$/.test(tzT.clip?.src||'')&&/caer la tarde/.test(tzT.text)&&
    tzD.hour==='noche'&&/terraza-noche\.webp$/.test(tzD.photo.src),JSON.stringify({t:tzT.photo.src,d:tzD.photo.src}));
  const v1=M.atHour({hour:'noche',photo:{src:'a'},layers:[1],clip:{src:'c'},variants:[{hour:'tarde',photo:{src:'b'}}]},'tarde').x;
  check('modelo · una variante con foto propia no hereda los planos ni el clip de la otra hora',v1.photo.src==='b'&&v1.layers.length===0&&v1.clip===null);
  check('coherencia · por las aberturas de la sala se cargan los planos de la terraza de noche',
    M.throughMedia(S,sala).some(m=>/terraza-noche-fondo/.test(m.src))&&!M.throughMedia(S,sala).some(m=>/terraza-nb3-/.test(m.src)));
  await toVisit(page);
  await page.evaluate(()=>window.RestaurantImmersiveVisit.open('sala'));await settled(page);await frame(page);await sleep(600);
  let s=await st(page);
  const nightThrough=s.openings.length>0&&s.openings.every(o=>o.layers.length&&o.layers.every(l=>/terraza-noche-/.test(l.src)));
  check('página · en la sala, por el arco se ve la terraza de noche',s.scene==='sala'&&s.hour===''&&nightThrough,JSON.stringify(s.openings.map(o=>o.layers.map(l=>file(l.src)))));
  await page.screenshot({path:path.join(OUT,'n-01-sala-noche.png')});
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.hour`,'tarde'),KEY);await sleep(800);
  await page.evaluate(()=>window.RestaurantImmersiveVisit.open('sala'));await settled(page);await frame(page);await sleep(600);
  s=await st(page);
  check('página · con la visita «al atardecer», el arco enseña la terraza de tarde',s.hour==='tarde'&&s.openings.some(o=>o.layers.some(l=>/terraza-nb3-/.test(l.src))),
    JSON.stringify({hour:s.hour,o:s.openings.map(o=>o.layers.map(l=>file(l.src)))}));
  check('día y noche · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const TITLE='Titular de la visita escrito en el Studio',NAME='Sala renombrada en el Studio';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="immersive-visit"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="immersive-visit"]').click();
    await page.waitForSelector('#studio section.ivss-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  await openPanel();
  check('Studio · la pestaña «Visita 2.5D» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="immersive-visit"]').length===1));
  const S0=await cfgOf(page),T0=M.tour(S0);
  const sala=S0.scenes.findIndex(x=>x.id===T0[1].id);
  const badges=await page.evaluate(()=>[...document.querySelectorAll('#studio details[data-ivss-scene] > summary')].map(s=>s.textContent));
  check('Studio · cada zona dice si va en capas, foto fija o «sin foto: no se muestra»; las fotos de demo llevan «DEMO»',
    badges.length===S0.scenes.length&&badges.every((t,i)=>{const x=S0.scenes[i];return t.includes(!M.usable(x)?'sin foto':x.layered?`${x.layers.length} capas`:'foto fija')})&&
    badges.some(t=>/capas/.test(t))&&(S0.scenes.every(x=>M.usable(x))||badges.some(t=>/sin foto/.test(t)))&&await page.locator('#studio .ivss-panel .ivss-demo').count()>0,badges.join(' | '));
  check('Studio · interruptores «Cámara viva» y «Profundidad de campo»',await page.locator(`#studio [data-ivss-path="${KEY}.drift"]`).count()===1&&await page.locator(`#studio [data-ivss-path="${KEY}.depthOfField"]`).count()===1);
  await page.locator(`#studio [data-ivss-path="${KEY}.depthOfField"]`).uncheck();
  await page.waitForFunction(k=>window.RestaurantStudioConfig.get(`${k}.depthOfField`)===false,KEY,{timeout:5000}).catch(()=>{});
  check('Studio → página · apagar la profundidad de campo llega al motor',await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.depthOfField`)===false,KEY)&&(await st(page).catch(()=>({motion:{}}))).motion?.depthOfField!==true);
  await page.locator(`#studio [data-ivss-path="${KEY}.depthOfField"]`).check();
  await page.locator(`#studio [data-ivss-path="${KEY}.enabled"]`).check();
  await ready(page);
  await page.locator(`#studio [data-ivss-path="${KEY}.title"]`).fill(TITLE);
  const card=page.locator(`#studio details[data-ivss-scene="${T0[1].id}"]`);
  if(!await card.evaluate(d=>d.open))await card.locator(':scope > summary').click();
  const nameIn=card.locator(`[data-ivss-scene-field="${sala}:name"]`);
  await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  /* la visita está cerrada (portada): el nombre de la zona se lee abriéndola en esa zona */
  const zoneName=(f,id)=>f.evaluate(async id=>{const V=window.RestaurantImmersiveVisit;await V.open(id);const n=V.state().name;
    const zones=[...document.querySelectorAll('#immersive-visit .ivs-zone')].map(b=>b.textContent);V.exit();return {name:n,zones}},id);
  await page.waitForFunction(([t,n])=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,[TITLE,NAME],{timeout:8000}).catch(()=>{});
  await page.waitForFunction(([k,i,n])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i]?.name===n,[KEY,sala,NAME],{timeout:8000}).catch(()=>{});
  await sleep(200);
  const pg={title:await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-title')?.textContent),...await zoneName(page,T0[1].id)};
  check('Studio → página · publicar, el titular y el nombre de una zona llegan a la visita (tarjeta e índice)',pg.title===TITLE&&pg.name===NAME&&pg.zones.includes(NAME),JSON.stringify(pg));
  /* foto propia subida para la sala (generada en la página a partir de la de demo, invertida) */
  const png=await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();
    const c=document.createElement('canvas');c.width=960;c.height=536;const g=c.getContext('2d');g.translate(960,0);g.scale(-1,1);g.drawImage(i,0,0,960,536);
    return c.toDataURL('image/png').split(',')[1]},T0[1].photo.src);
  await card.locator(`[data-ivss-upload="${T0[1].id}:photo"]`).setInputFiles({name:'sala.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(([k,i])=>String(window.RestaurantStudioConfig.get(`${k}.scenes`)[i].photo?.ref||'').startsWith('project/immersive-visit/'),[KEY,sala],{timeout:10000}).catch(()=>{});
  const ref=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].photo?.ref||'',[KEY,sala]);
  check('Studio · foto de una zona subida a la Media Library del proyecto',ref.startsWith('project/immersive-visit/'),ref);
  const ul=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].useLayers,[KEY,sala]);
  check('Studio · una foto propia nueva deja la zona en foto fija (las capas eran de la foto anterior)',!T0[1].layered||ul===false,String(ul));
  const um=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].useOpeningMask,[KEY,sala]);
  check('Studio · y desactiva su máscara de huecos (registrada a la foto anterior): los huecos se recortan con sus rectángulos',!T0[1].openingMask||um===false,String(um));
  /* corte O · clip en reposo: control en cada zona, «Usar el clip», y una foto nueva lo desactiva (el clip empieza en la anterior) */
  const uc=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].useClip,[KEY,sala]);
  const cc=await page.evaluate(ids=>ids.map(id=>!!document.querySelector(`#studio [data-ivss-media="${id}:clip"]`)),S0.scenes.map(x=>x.id));
  check('Studio · cada zona tiene su «Clip en reposo»; una foto propia nueva lo desactiva (el clip empezaba en la foto anterior)',cc.every(Boolean)&&(!T0[1].clip||uc===false),JSON.stringify({cc,uc}));
  const ci=S0.scenes.findIndex(x=>x.id===T0[0].id);
  await page.evaluate(id=>{const d=document.querySelector(`#studio details[data-ivss-scene="${id}"]`);if(d)d.open=true},T0[0].id);
  const ucb=page.locator(`#studio [data-ivss-scene-field="${ci}:useClip"]`);
  const hasCb=await ucb.count()===1;if(hasCb){await ucb.uncheck();await sleep(300)}
  const uc0=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].useClip,[KEY,ci]);
  if(hasCb){await page.locator(`#studio [data-ivss-scene-field="${ci}:useClip"]`).check();await sleep(300)}
  const uc1=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].useClip,[KEY,ci]);
  check('Studio · «Usar el clip» escribe en el Project State',hasCb&&uc0===false&&uc1===true,JSON.stringify({hasCb,uc0,uc1}));
  /* corte O · día y noche: «Hora de la visita» ofrece cada zona a su hora y las horas que existen, y escribe */
  const hsel=page.locator(`#studio [data-ivss-path="${KEY}.hour"]`);
  const hopts=await hsel.evaluate(e=>[...e.options].map(o=>o.value)).catch(()=>[]);
  if(hopts.includes('tarde'))await hsel.selectOption('tarde');await sleep(300);
  const h1=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.hour`),KEY);
  if(hopts.length)await hsel.selectOption('');await sleep(300);
  const h0=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.hour`),KEY);
  check('Studio · «Hora de la visita»: cada zona a su hora, al atardecer o de noche; escribe en el Project State',hopts.join()===',tarde,noche'&&h1==='tarde'&&!h0,JSON.stringify({hopts,h1,h0}));
  /* corte M2 · editor de aberturas de la fachada e interruptor «Aberturas vivas» */
  const fi=S0.scenes.findIndex(x=>x.id===T0[0].id),fOps=S0.scenes[fi].openings;
  await page.evaluate(id=>{const d=document.querySelector(`#studio details[data-ivss-scene="${id}"]`);d.open=true;d.querySelector('details.ivss-adv').open=true},T0[0].id);
  const ed=await page.evaluate(id=>{const e=document.querySelector(`#studio [data-ivss-openings="${id}"]`);return e?{ops:e.querySelectorAll('.ivss-opening').length,holes:e.querySelectorAll('.ivss-hole-row').length,mask:!!e.querySelector('[data-ivss-scene-field$=":useOpeningMask"]')}:null},T0[0].id);
  const vf=page.locator(`#studio [data-ivss-openings="${T0[0].id}"] [data-ivss-scene-field="${fi}:openings.0.Hueco 2 · punto de destino propio (x,y; vacío = el de la abertura)"]`);
  await vf.fill('0.8, 0.4');await vf.dispatchEvent('change');await sleep(300);
  const hv=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].openings[0].holes[1].view,[KEY,fi]);
  check('Studio · cada hueco admite un punto de destino propio (la puerta, la sala; las ventanas, sus mesas)',hv?.x===.8&&hv?.y===.4,JSON.stringify(hv));
  const zf=page.locator(`#studio [data-ivss-openings="${T0[0].id}"] [data-ivss-scene-field^="${fi}:openings.0.Tamaño"]`);
  await zf.fill('0.9');await zf.dispatchEvent('change');await sleep(300);
  const zoom=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].openings[0].zoom,[KEY,fi]);
  await page.locator(`#studio [data-ivss-path="${KEY}.liveOpenings"]`).uncheck();await sleep(400);
  const liveOff=await page.evaluate(()=>window.RestaurantImmersiveVisit.state().liveOpenings);
  await page.locator(`#studio [data-ivss-path="${KEY}.liveOpenings"]`).check();await sleep(400);
  check('Studio · editor de aberturas: muestra las de cada zona (huecos y máscara), escribe en el Project State y el interruptor «Aberturas vivas» llega al motor',
    !!ed&&ed.ops===fOps.length&&ed.holes===fOps.reduce((n,o)=>n+o.holes.length,0)&&ed.mask===!!S0.scenes[fi].openingMask&&zoom===0.9&&liveOff===false&&
    await page.evaluate(()=>window.RestaurantImmersiveVisit.state().liveOpenings)===true,JSON.stringify({ed,zoom,liveOff}));
  /* sólo las zonas con medios están en «Zona inicial» */
  const starts=await page.evaluate(k=>[...document.querySelectorAll(`#studio [data-ivss-path="${k}.start"] option`)].map(o=>o.value),KEY);
  check('Studio · «Zona inicial» sólo ofrece zonas del recorrido',starts.join()===T0.map(x=>x.id).join(),starts.join());
  await page.locator('#studio .ivss-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});
  /* «Ver en la visita ↗» */
  await card.locator(`[data-ivss-show="${T0[1].id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantImmersiveVisit.state().open&&window.RestaurantImmersiveVisit.state().scene===id,T0[1].id,{timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantImmersiveVisit.state().layers[0]?.src||''),null,{timeout:10000}).catch(()=>{});
  let s=await st(page);
  check('Studio → página · «Ver en la visita» cierra el Studio y abre esa zona, con la foto subida',s.open&&s.scene===T0[1].id&&s.name===NAME&&/^blob:|^data:/.test(s.layers[0]?.src||''),`${s.scene} · ${s.layers[0]?.src.slice(0,16)}`);
  await page.screenshot({path:path.join(OUT,'s-02-ver-en-la-visita.png')});
  /* Preview real */
  await openPanel();
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(t=>window.RestaurantImmersiveVisit?.state().mounted&&document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv={...await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',title:document.querySelector('#immersive-visit .ivs-title')?.textContent||''})),
      ...await zoneName(fr,T0[1].id)};
    check('Studio → Preview real · el iframe hijo enseña la visita con el titular y la zona renombrada',pv.child==='child'&&pv.title===TITLE&&pv.name===NAME&&pv.zones.includes(NAME),JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();

  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T0[1].id);
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantImmersiveVisit.state().layers[0]?.src||''),null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('recarga tras «Guardado» · publicada, titular, zona renombrada y su foto subida siguen ahí',
    await page.evaluate(t=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE)&&s.name===NAME&&/^blob:|^data:/.test(s.layers[0]?.src||''),`${s.name} · ${s.layers[0]?.src.slice(0,12)}`);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class43-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await page.waitForFunction(()=>!window.RestaurantImmersiveVisit?.state().open,null,{timeout:10000}).catch(()=>{});
  check('cambio de marca · la visita abierta en una zona que la nueva marca no tiene vuelve a la portada',!(await st(page)).open);
  const MS=M.normalize(JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit),MT=M.tour(MS);
  await page.waitForFunction(t=>window.RestaurantImmersiveVisit?.state().mounted&&document.querySelector('#immersive-visit .ivs-title')?.textContent===t,MS.title,{timeout:15000}).catch(()=>{});
  const mv=await page.evaluate(k=>({cfg:JSON.stringify(window.RestaurantStudioConfig.get(k)||{})}),KEY);
  check('MAREA · su propia visita (otro titular, otras zonas, otro orden) y nada de LÚMINA (titular, zona renombrada, foto subida, fotos de LÚMINA)',
    !mv.cfg.includes(TITLE)&&!mv.cfg.includes(NAME)&&!mv.cfg.includes(ref)&&!/\/(fachada|sala|terraza)(-[a-z]+)?\.webp/.test(mv.cfg)&&MT.map(x=>x.zone).join()==='barra,cocina,terraza',MT.map(x=>x.id).join());
  await toVisit(page);
  const mcov=(await st(page)).cover.src;
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  let ms=await st(page);
  const mfoc=await page.evaluate(()=>document.activeElement?.classList.contains('ivs-zone')?document.activeElement.dataset.ivsZone:'');
  check('MAREA · recorrido libre: al entrar, el foco va al índice de zonas; empieza en la barra con foto fija; portada con su foto',
    MS.mode==='free'&&mfoc===MT[0].zone&&ms.scene===MT[0].id&&ms.mode===(MT[0].layered?'layers':'photo')&&file(mcov)===file(MT[0].photo.src),`${mfoc} · ${ms.scene} · ${ms.mode} · ${file(mcov)}`);
  await frame(page);
  await page.screenshot({path:path.join(OUT,'s-03-marea-barra.png')});
  await page.locator('#immersive-visit .ivs-cta').click();
  /* como en los otros cruces: se lee la vía cuando el cruce ha empezado, no a los 300 ms fijos */
  await page.waitForFunction(()=>!!document.querySelector('#immersive-visit .ivs-scene.is-incoming'),null,{timeout:8000}).catch(()=>{});await sleep(120);
  const mvia=await page.evaluate(()=>document.querySelector('#immersive-visit').dataset.ivsVia);
  await settled(page);ms=await st(page);
  check('MAREA · «Pasar a la cocina» cruza la puerta del fondo de la barra (por la abertura) y llega a la brasa (con sus planos)',mvia===(M.openingTo(MS,MT[0],MT[1].id)?'opening':'portal')&&ms.scene===MT[1].id&&file(ms.layers[0].src)===file(M.mediaFor(MT[1])[0].src),`${mvia} · ${ms.scene} · ${file(ms.layers[0].src)}`);
  await page.screenshot({path:path.join(OUT,'s-04-marea-cocina.png')});
  await page.evaluate(()=>window.RestaurantImmersiveVisit.exit());
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page).catch(()=>{});
  await page.waitForFunction(t=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE,{timeout:15000}).catch(()=>{});
  const back=await page.evaluate(k=>({title:document.querySelector('#immersive-visit .ivs-title')?.textContent,cfg:window.RestaurantStudioConfig.get(k)}),KEY);
  check('LÚMINA reimportada · vuelve la visita con su titular, su zona renombrada y su foto subida',back.title===TITLE&&back.cfg.scenes[sala].name===NAME&&back.cfg.scenes[sala].photo?.ref===ref);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',metrics,checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS43_IMMERSIVE_VISIT_PASS':'CLASS43_IMMERSIVE_VISIT_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;
