/* Las reglas de la casa que se pueden mirar leyendo los archivos (C18, 29/12/2026). Las usa tests/reglas.mjs y las explica .claude/skills/pieza-food-studio/SKILL.md.
   revisa(archivos) recibe un Map(ruta → texto; '' si es una imagen) y devuelve {regla:{sitio:casos}}. No toca el disco: así se le puede dar una pieza mala y ver que la ve. */
import vm from 'node:vm';
export const REGLAS=Object.freeze({
  zona:'Toda sección del Studio tiene un sitio, un nombre, una frase, su inglés y su foto. Colócala en studio-orden-datos.js',
  jerga:'El nombre o la frase de una sección lleva una palabra de programador. Dilo como lo diría quien lleva un restaurante',
  vigilada:'Este archivo toca el Studio y no despierta sus tres pruebas. Añádelo a «paths» en studio-orden.yml, studio-legible.yml y studio-palabras.yml',
  letra:'Letra por debajo de 12 px. Súbela',
  'letra-de-casa':'La letra se pide a Google y Google recibe la dirección de cada cliente. Usa las de assets/fuentes',
  'letra-licencia':'Una letra sin su licencia al lado. Guarda el archivo -OFL.txt',
  'de-fuera':'Código que se baja de otra casa. Tráelo a vendor/ con su licencia',
  movimiento:'Se mueve y no mira si la persona ha pedido menos movimiento. Añade prefers-reduced-motion',
  pagina:'Página sin idioma, sin título, sin ajuste al móvil o que impide ampliar',
  apuntada:'Página que no está en la tabla de docs/PLAN-STUDIO.md: nadie sabe desde dónde se abre',
  ingles:'Página que no habla inglés',
  estrecho:'Página que ninguna prueba abre a 320 px',
  modulo:'Interruptor sin apuntar en server/encendido.mjs, sin documento o sin prueba',
  'prueba-suelta':'Prueba que ningún flujo de GitHub ejecuta: nadie se enterará si falla',
  safari:'Flujo con pruebas de pantalla que no pasa por el motor de Safari',
  espera:'Flujo que instala las bibliotecas de Ubuntu sin límite de tiempo. Usa «timeout 150 npx playwright install-deps … || echo aviso»',
  imagen:'Imagen, vídeo o sonido que no consta por su nombre. Apunta su origen en assets/biblioteca/catalogo.json o en el documento de la pieza',
  captura:'Captura de una prueba, dentro del repositorio. Las sube GitHub como adjunto; aquí no se guardan',
  paquete:'Vercel no ve este archivo y no lo sube: la función se cae en Producción. Escribe «const require=createRequire(import.meta.url)» y luego «require(…)»',
  publico:'El repositorio es público: aquí hay una clave, un enlace privado, un correo personal o una carpeta que no va'
});
/* estas no admiten ni un caso, tampoco viejo */
export const CERO=Object.freeze(['zona','jerga','vigilada','letra-licencia','apuntada','modulo','paquete','publico']);

/* lo que un hostelero no tiene por qué saber */
export const JERGA=/\b(presets?|project state|media library|media|assets?|CTA|hero|copy|composer|engine|frame|runtime|schema|slug|endpoint|draft|fallback|overlay|wipe|scroll|hover|class ?\d+|motion|JSON|IndexedDB|slot|tilt|parallax|loop|preview|release|query|issues?|canonical|OAuth|webhooks?|UUID|HMAC|backend|embed|override|render|token|MiB|sandbox|noindex|robots|wordmark|kicker|eyebrow|headline|layout|landing|footer|header|widget|slider|carousel|sticky|snippet|sitemap|cache|staging|deploy|build|commit|guards|adapter|payload|snapshot|debug|theme|template|theater|canvas|WebGL|GSAP|easing|stagger|marquee|pipeline|workflow|dashboard|bucket|opacity|transparent|slices|layers)\b|#id\b/i;
/* «media» y «frame» también son palabras normales según dónde: media órbita, media ración */
export const VALE=/\bmedia (órbita|rueda|ración|hora|mitad|docena|botella|entera)\b|\(media,|\ba media tabla|\bde media\b|^media$|robots\.txt que has visto|etiqueta robots que has visto|\bTikTok|WhatsApp|YouTube|OpenTable|TheFork|PedidosYa|GitHub|McDonald|iPhone|iPad|eBay/gi;
/* español corriente que no tiene motivo para salir en la pantalla en inglés */
export const ESPANOL=/[¿¡]|\b(el|los|las|del|que|con|sin|para|por|una|tu|tus|más|foto|fotos|platos?|mesa|precio|desde|hasta|guardar|elige|elegir|añadir|quitar|subir|cambiar|abrir|cerrar|cada|según|también|todavía|aún|está|están|móvil|imagen|página|sección)\b/i;

/* toda pestaña del Studio que crea el código, esté donde esté */
export function pestanas(archivos){
  const k=new Map(),pon=(p,f)=>{if(!k.has(p))k.set(p,f)};
  for(const [f,s] of archivos){if(!/^[^/]+\.(m?js|html)$/.test(f)||f.startsWith('studio-orden'))continue;
    if(f==='index.html')for(const m of s.slice(s.indexOf('studio-nav'),s.indexOf('studio-scroll')).matchAll(/data-panel="([\w-]+)"/g))pon(m[1],f);
    else if(/studio-nav/.test(s))for(const m of s.matchAll(/(?:\bb|btn|tab|button|\w*Btn|\w*Button)\.dataset\.panel\s*=\s*['"]([\w-]+)['"]/g))pon(m[1],f)}
  return k;
}
export function ordenDe(texto){const g={};g.window=g;g.globalThis=g;vm.runInNewContext(texto,g);return g.RestaurantStudioOrdenDatos}
const MEDIO=/\.(webp|png|jpe?g|avif|gif|mp4|webm|mov|mp3|m4a|ogg|wav|glb|hdr)$/i,RAIZ=/^[^/]+\.(m?js|css|html)$/,quita=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const glob=s=>new RegExp('^'+s.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*\*/g,'\0').replace(/\*/g,'[^/]*').replace(/\0/g,'.*')+'$');
const caminos=y=>(y.match(/paths:\n([\s\S]*?)\n {2}\w/)?.[1].match(/^ +- .+$/gm)||[]).map(x=>glob(x.replace(/^ +- /,'').replace(/^['"]|['"]$/g,'')));
const TRES=['studio-orden','studio-legible','studio-palabras'].map(x=>`.github/workflows/${x}.yml`);

export function revisa(A,{FLAGS,CLOSED}){
  const T={},pon=(r,sitio,n=1)=>{if(n)(T[r]??={})[sitio]=(T[r][sitio]||0)+n},lee=f=>A.get(f)||'',F=[...A.keys()];
  /* zona y jerga */
  const D=ordenDe(lee('studio-orden-datos.js')),duena=new Set(D.SECCIONES.filter(s=>!s.en).map(s=>s.panel));
  for(const [k,f] of pestanas(A))if(!duena.has(k))pon('zona',`${k} (${f})`);
  for(const s of D.SECCIONES){const T4=[s.nombre,s.frase,s.tab,s.va].filter(Boolean);
    if(!D.ZONAS.some(z=>z[0]===s.zona)||!s.nombre||!s.frase||T4.some(x=>!D.EN[x])||(!s.ico&&!A.has(`assets/platform/studio-orden/${s.foto||s.id}.webp`)))pon('zona',s.id);
    if(T4.some(x=>JERGA.test(x.replace(VALE,''))))pon('jerga',s.id)}
  /* vigilada */
  const V=TRES.map(f=>[f,caminos(lee(f))]);
  for(const f of F)if(RAIZ.test(f)&&/studio-nav|studio-panel|studio-scroll|#studio\b|getElementById\(['"]studio['"]\)/.test(lee(f)))for(const [y,g] of V)if(!g.some(r=>r.test(f)))pon('vigilada',`${f} en ${y.slice(18)}`);
  /* lo que se ve */
  for(const f of F.filter(f=>RAIZ.test(f)||/^commerce\/.*\.m?js$/.test(f))){const s=quita(lee(f));
    pon('letra',f,[...s.matchAll(/font(?:-size)?\s*:[^;{}"'`]*?(\d*\.?\d+)(px|rem)\b/g)].filter(m=>+m[1]*(m[2]==='px'?1:16)<12).length);
    pon('letra-de-casa',f,(s.match(/fonts\.(googleapis|gstatic)\.com/g)||[]).length);
    pon('de-fuera',f,(s.match(/https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|cdn\.skypack\.dev|ga\.jspm\.io)/g)||[]).length);
    if(/@keyframes|\.animate\(|requestAnimationFrame|\bgsap\b/.test(s)&&!/reduced-motion/.test(s))pon('movimiento',f)}
  for(const f of F)if(/^assets\/fuentes\/.*\.woff2$/.test(f)&&!A.has(f.replace(/-\d+\.woff2$/,'-OFL.txt'))&&!A.has(f.replace(/[^/]+$/,'OFL.txt')))pon('letra-licencia',f);
  /* páginas */
  const plan=lee('docs/PLAN-STUDIO.md'),pruebas=F.filter(f=>/^tests\/[^/]+\.mjs$/.test(f)&&f!=='tests/reglas.mjs'),P=pruebas.map(lee);
  for(const f of F.filter(f=>/^[^/]+\.html$/.test(f))){const s=lee(f);
    pon('pagina',f,+!/<html[^>]*\blang=/.test(s)+ +!/name=["']?viewport/.test(s)+ +!/<title[^>]*>[^<]{3,}/.test(s)+ +/user-scalable=no|maximum-scale=1\b/.test(s));
    if(!plan.includes('`'+f+'`'))pon('apuntada',f);
    const vistos=new Set(),sigue=(x,h)=>{if(vistos.has(x)||h>3||!A.has(x))return'';vistos.add(x);const t=lee(x);return t+[...t.matchAll(/["'`]\.?\/?((?:[\w-]+\/)*[\w.-]+\.m?js)\b/g)].map(m=>sigue(m[1],h+1)).join('\n')},todo=sigue(f,0);if(!/['"]en['"]|\ben\s*:|data-en\b|dos-idiomas/.test(todo))pon('ingles',f);
    const nombre=f==='index.html'?null:f.replace('.html','');if(nombre&&!P.some(p=>p.includes(nombre)&&/\b320\b/.test(p)))pon('estrecho',f)}
  /* módulos */
  const usa=new Map();for(const f of F)if(/^(server|api)\/.*\.m?js$|^middleware\./.test(f))for(const m of quita(lee(f)).matchAll(/\b[A-Z][A-Z0-9_]+_TEST\b/g))usa.set(m[0],f);
  const docs=F.filter(f=>/^docs\/.*\.md$/.test(f)).map(lee).join('\n'),flujos=F.filter(f=>/^\.github\/workflows\//.test(f)),W=flujos.map(lee).join('\n'),todas=P.join('\n');
  for(const x of new Set([...FLAGS,...usa.keys()]))if(!(FLAGS.includes(x)||x in CLOSED)||!docs.includes(x)||!(todas.includes(x)||W.includes(x)||usa.has(x)&&todas.includes(usa.get(x).split('/').pop())))pon('modulo',x);
  /* pruebas y flujos */
  const una=x=>new RegExp('(^|[^\\w-])'+x.replace(/[.]/g,'\\.')+'(?![\\w-])','m');
  for(const f of pruebas){const x=f.slice(6);if(x!=='static-server.mjs'&&!una(x).test(W)&&!una(x.replace('.mjs','')).test(W)&&!pruebas.some((g,i)=>g!==f&&P[i].includes(x)))pon('prueba-suelta',f)}
  for(const f of flujos){const s=lee(f);if(/tests\/[\w-]*-(e2e|ui)\b/.test(s)&&!/webkit|macos/.test(s))pon('safari',f);
    pon('espera',f,s.split('\n').filter(l=>/playwright install --with-deps|playwright install-deps/.test(l)&&!/\btimeout (-k \d+ )?\d+/.test(l)&&!/^\s*#/.test(l)).length)}
  /* imágenes: cada una por su nombre. Las series que solo constan por su carpeta se cuentan por carpeta: una más ya se nota */
  const dicho=docs+F.filter(f=>/^assets\/.*\.(md|json)$/.test(f)).map(lee).join('\n');
  for(const f of F)if(MEDIO.test(f)&&f.startsWith('assets/')){const t=f.split('/');const sin=f.replace(/\.\w+$/,'.');let hay=dicho.includes(sin)||dicho.includes(sin.replace('assets/biblioteca/',''));if(t[2]==='studio-orden')hay=lee('docs/STUDIO-ORDEN.md').includes('`'+t[3].replace(/\.\w+$/,'')+'`');if(!hay)pon('imagen',t.slice(0,-1).join('/'))}
  /* lo que el servidor pide con createRequire de un tirón, o con otro nombre, no viaja en el paquete de Vercel */
  for(const f of F)if(/^(server|commerce|api)\/.*\.m?js$/.test(f)){const s=quita(lee(f));pon('paquete',f,(s.match(/createRequire\s*\([^)]*\)\s*\(/g)||[]).length+[...s.matchAll(/([\w$]+)\s*=\s*createRequire\s*\([^)]*\)(?!\s*\()/g)].filter(m=>m[1]!=='require').length)}
  /* público */
  for(const f of F){if(/^tests\/screenshots\/|^output\//.test(f))pon('captura',f.split('/').slice(0,-1).join('/'));if(/(^|\/)node_modules(\/|$)|^\.env(?!\.example)|\.pem$/.test(f))pon('publico',f);
    pon('publico',f,(lee(f).match(/_vercel_share=[A-Za-z0-9]{12,}|\bsk_(live|test)_[A-Za-z0-9]{16,}|\brk_live_[A-Za-z0-9]{12,}|\bsb_secret_[A-Za-z0-9]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bwhsec_[A-Za-z0-9+/]{20,}|\bre_[A-Za-z0-9]{8}_[A-Za-z0-9]{16,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\b[\w.+-]+@(gmail|hotmail|outlook|yahoo|icloud)\.(com|es)\b/g)||[]).length)}
  return T;
}
/* lo que hay hoy: si mañana falta algo de aquí, se ha perdido por el camino */
export const inventario=(A,{FLAGS})=>({paginas:[...A.keys()].filter(f=>/^[^/]+\.html$/.test(f)).sort(),secciones:Array.from(ordenDe(A.get('studio-orden-datos.js')).SECCIONES,s=>s.id).sort(),modulos:[...FLAGS].sort()});
