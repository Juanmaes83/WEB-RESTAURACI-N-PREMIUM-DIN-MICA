// Ensayo 22/12/2026 · lo dormido encendido en una Preview conectada al sandbox (no es un check de CI).
// Uso: node tests/ensayo-dormidas-preview.mjs <url de la Preview con ?_vercel_share=…> <id del local> <código mesa> <código opinión>
// Recorre las páginas públicas en 390 y 1280 px, guarda capturas en output/ensayo-dormidas/ y escribe un resumen JSON.
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';

const [share,rest,mesaCode,opinionCode]=process.argv.slice(2);
if(!share||!rest||!mesaCode)throw new Error('faltan argumentos');
const base=new URL(share).origin;
const out='output/ensayo-dormidas';mkdirSync(out,{recursive:true});
const log={base,at:new Date().toISOString(),checks:[]};
const ok=(name,pass,detail)=>{log.checks.push({name,pass:!!pass,detail});console.log(pass?'OK  ':'FAIL',name,detail??'')};

const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:390,height:844}});
const page=await ctx.newPage();
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto(share,{waitUntil:'load'}); // fija la cookie de acceso de Vercel
const api=body=>page.evaluate(async b=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return{status:r.status,json:await r.json().catch(()=>null)}},body);

// 1 · interruptores
for(const action of ['qr-status','espera-status','visita-status','reservas-ensayo-status']){
  const r=await api({restaurantId:rest,action});ok(`${action} encendido`,r.json?.enabled===true,r.status);
}
// 2 · M03: el QR impreso resuelve el destino actual y registra el escaneo
const qr=await api({restaurantId:rest,action:'qr',code:mesaCode});ok('M03 qr resuelve',qr.status===200&&qr.json?.destination==='mesa',JSON.stringify(qr.json));
const bad=await api({restaurantId:'00000000-0000-0000-0000-000000000000',action:'qr',code:mesaCode});ok('M03 otro local no resuelve',bad.status!==200||!bad.json?.destination,bad.status);
// 3 · M08: llamar dos veces no duplica
const c1=await api({restaurantId:rest,action:'call',code:mesaCode,kind:'camarero'});
const c2=await api({restaurantId:rest,action:'call',code:mesaCode,kind:'camarero'});
ok('M08 primera llamada crea',c1.status===201&&c1.json?.call?.fresh===true,JSON.stringify(c1.json));
ok('M08 segunda llamada no duplica',c2.status===200&&c2.json?.call?.fresh===false,JSON.stringify(c2.json));
const t=await api({restaurantId:rest,action:'table',code:mesaCode});ok('M08 la mesa ve su aviso',(t.json?.calls||[]).length===1,JSON.stringify(t.json));
// 4 · C05: apuntarse dos veces con la misma clave no duplica
const key='ensayo2212'+Math.random().toString(36).slice(2,12);
const w1=await api({restaurantId:rest,action:'wait',key,guest:'Ensayo ficticio',party:2});
const w2=await api({restaurantId:rest,action:'wait',key,guest:'Ensayo ficticio',party:2});
ok('C05 apuntarse',w1.status===201&&!!w1.json?.entry?.ticket,JSON.stringify(w1.json));
ok('C05 reintento no duplica',w2.status===200&&w2.json?.entry?.ticket===w1.json?.entry?.ticket,JSON.stringify(w2.json));
log.waitTicket=w1.json?.entry?.ticket;

// 5 · páginas públicas en móvil y escritorio
const pages=[
  ['q-mesa',`/q.html?c=${mesaCode}&r=${rest}`],
  ['q-opinion',opinionCode?`/q.html?c=${opinionCode}&r=${rest}`:null],
  ['espera',`/espera.html?r=${rest}`],
  ['visita',`/visita.html`],
  ['reservas',`/reservas.html?reservas=ensayo&r=${rest}`],
  ['prepago',`/prepago.html?reservas=ensayo&r=${rest}`],
].filter(p=>p[1]);
for(const w of [390,1280]){
  await page.setViewportSize({width:w,height:w<500?844:900});
  for(const [name,path] of pages){
    errors.length=0;
    await page.goto(base+path,{waitUntil:'networkidle'}).catch(()=>{});
    await page.waitForTimeout(1500);
    const text=(await page.locator('body').innerText().catch(()=>'')).replace(/\s+/g,' ').slice(0,240);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    await page.screenshot({path:`${out}/${name}-${w}.png`,fullPage:false});
    ok(`${name} ${w}px sin errores ni desborde`,!errors.length&&!overflow,`${page.url().replace(base,'')} · ${text}${errors.length?' · '+errors.join(' | '):''}`);
  }
}
writeFileSync(`${out}/resumen.json`,JSON.stringify(log,null,2));
await browser.close();
const fails=log.checks.filter(c=>!c.pass).length;
console.log(`${log.checks.length-fails}/${log.checks.length}`);
process.exit(fails?1:0);
