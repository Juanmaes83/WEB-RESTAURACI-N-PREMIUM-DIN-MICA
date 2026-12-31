/* PRUEBAS CON RECURSOS LOCALES — sustituto reproducible de los CDN, SOLO para pruebas.

   Desde el 29/12/2026 la web lleva GSAP 3.13.0 en casa (vendor/gsap); lo de jsdelivr de
   aquí abajo queda por si se prueba una versión anterior. Sigue pidiendo fuera las fotos
   de LÚMINA y MAREA (d8j0ntlcm91z4.cloudfront.net) y las letras de Google. Si el entorno no llega a
   esos hosts, la prueba no mide el motor, mide la red. Este módulo, cargado ANTES de la
   prueba, intercepta esas peticiones en cada contexto de Playwright y responde con:

     · GSAP 3.13.0 del paquete npm `gsap` (se comprueba la versión exacta);
     · las fotos de `tests/fixtures/remote-media/`: las MISMAS fotos, recomprimidas a WebP
       con las MISMAS dimensiones (encuadre, proporción y tamaño natural idénticos, así que
       las medidas de píxeles y posiciones valen igual); manifiesto en `manifest.json`;
     · Google Fonts: una hoja vacía, para que la tipografía (la de reserva) sea la misma
       en cualquier máquina; con red, el navegador usaría DM Sans e Italiana.

   Una foto de cloudfront que no está en el manifiesto NO se sustituye por otra: responde
   404 y se cuenta, para que la prueba falle de forma visible y se añada al manifiesto.
   Nada de esto toca la web publicada: vive en `tests/` y sólo actúa si se carga.

   Uso (desde la raíz del repositorio):
     npm install --no-save playwright@1.55.0 gsap@3.13.0
     node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs

   Al terminar escribe en stderr qué se sirvió en local: «[recursos locales] …».
*/
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const ROOT=path.resolve(HERE,'..','..');
const FIX=path.join(ROOT,'tests','fixtures','remote-media');
const req=createRequire(path.join(ROOT,'package.json'));
const GSAP_VERSION='3.13.0';

function resolveOrExplain(name){
  try{return req.resolve(`${name}/package.json`)}
  catch{throw new Error(`[recursos locales] falta el paquete «${name}». Desde la raíz: npm install --no-save playwright@1.55.0 gsap@${GSAP_VERSION}`)}
}
const gsapPkg=resolveOrExplain('gsap');
const gsapVersion=JSON.parse(fs.readFileSync(gsapPkg,'utf8')).version;
if(gsapVersion!==GSAP_VERSION)throw new Error(`[recursos locales] gsap ${gsapVersion} instalado; la web usa ${GSAP_VERSION}: npm install --no-save gsap@${GSAP_VERSION}`);
const GSAP_DIST=path.join(path.dirname(gsapPkg),'dist');

const manifest=JSON.parse(fs.readFileSync(path.join(FIX,'manifest.json'),'utf8'));
const byName=new Map(manifest.files.map(f=>[f.original,f]));
const count={gsap:0,media:0,fonts:0,missing:new Set()};
/* para que una prueba pueda decir con qué recursos se ejecutó */
globalThis.__RESTAURANT_LOCAL_RESOURCES=Object.freeze({gsap:GSAP_VERSION,fixtures:manifest.files.length,count});

const GSAP_RX=/^https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@3\.13\.0\/dist\/([A-Za-z]+\.min\.js)(?:\?.*)?$/;
const CF_RX=/^https:\/\/d8j0ntlcm91z4\.cloudfront\.net\//;
/* las letras están en casa desde el 30/12/2026 (assets/fuentes/css): misma hoja vacía, para que las medidas no cambien de una máquina a otra. LETRAS=1 deja las de verdad */
const FONTS_RX=process.env.LETRAS==='1'?/^https:\/\/fonts\.(googleapis|gstatic)\.com\//:/^https:\/\/fonts\.(googleapis|gstatic)\.com\/|\/assets\/fuentes\/css\/[a-z-]+\.css$/;

async function wire(ctx){
  if(!ctx||ctx.__localResources)return;ctx.__localResources=true;
  await ctx.route(GSAP_RX,route=>{
    const file=path.join(GSAP_DIST,route.request().url().match(GSAP_RX)[1]);
    if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
    count.gsap++;
    return route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:fs.readFileSync(file)});
  });
  await ctx.route(CF_RX,route=>{
    const url=route.request().url().split('?')[0];
    const f=byName.get(path.basename(url));
    if(!f){count.missing.add(url);return route.fulfill({status:404,body:''})}
    count.media++;
    return route.fulfill({status:200,contentType:'image/webp',body:fs.readFileSync(path.join(FIX,f.file))});
  });
  await ctx.route(FONTS_RX,route=>{
    count.fonts++;
    const css=route.request().resourceType()==='stylesheet'||/googleapis|\.css$/.test(route.request().url());
    return route.fulfill({status:200,contentType:css?'text/css':'font/woff2',body:css?'/* recursos locales: sin fuentes remotas */':''});
  });
}

resolveOrExplain('playwright');
const pw=req('playwright');
for(const type of ['chromium','firefox','webkit']){
  const bt=pw[type];if(!bt||bt.__localResources)continue;bt.__localResources=true;
  const launch=bt.launch.bind(bt);
  bt.launch=async(...a)=>{
    const b=await launch(...a);
    /* El Firefox de Playwright no recarga con reload(): navega de nuevo, y se pierde history.state. Se recarga desde la página, como hace una persona (31/12) */
    const recarga=c=>{if(type==='firefox')c.on('page',p=>{p.reload=async()=>{await p.evaluate(()=>{window.__antes=1;setTimeout(()=>location.reload(),0)});await p.waitForFunction(()=>!window.__antes&&document.readyState==='complete')}});return c};
    const nc=b.newContext.bind(b);b.newContext=async(...x)=>{const c=recarga(await nc(...x));await wire(c);return c};
    const np=b.newPage.bind(b);b.newPage=async(...x)=>{const p=await np(...x);await wire(p.context());return p};
    return b;
  };
  const persistent=bt.launchPersistentContext?.bind(bt);
  if(persistent)bt.launchPersistentContext=async(...a)=>{const c=await persistent(...a);await wire(c);return c};
}

process.on('exit',()=>{
  const miss=[...count.missing];
  process.stderr.write(`[recursos locales] GSAP ${GSAP_VERSION} de npm: ${count.gsap} · fotos locales: ${count.media} · fuentes vacías: ${count.fonts} · fotos sin fixture: ${miss.length}${miss.length?`\n  ${miss.join('\n  ')}`:''}\n`);
});
