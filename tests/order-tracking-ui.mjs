/* FS13 · pantalla de seguimiento del cliente (seguimiento.html) en Chrome con /api/orders simulada. node tests/order-tracking-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
const STEPS=['received','accepted','preparing','ready','picked_up'],L={received:'Recibido',accepted:'Aceptado',preparing:'Preparando',ready:'Listo',picked_up:'Recogido'};
const view=s=>({ok:true,order:{ref:'R-7K2',mode:'pickup',slot:'2026-12-16T20:30:00Z',status:s,label:L[s],createdAt:'2026-12-16T19:50:00Z',updatedAt:'2026-12-16T20:00:00Z',
  progress:{steps:STEPS.map(x=>({id:x,label:L[x],done:STEPS.indexOf(x)<=STEPS.indexOf(s)}))},lines:[{name:'Arroz',qty:2,unitMinor:1200}],totalMinor:2400,currency:'EUR'}});
async function open(handler,hash='#t=tok123'){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const seen=[];
  await page.route('https://t/**',async r=>{
    const u=new URL(r.request().url());
    if(u.pathname==='/api/quotes')return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true,"enabled":false}'});
    if(u.pathname==='/api/orders'){seen.push({url:u.href,body:JSON.parse(r.request().postData())});return handler(r,seen)}
    const f=await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:u.pathname.endsWith('.html')?'text/html':'text/javascript',body:f});
  });
  await page.goto('https://t/seguimiento.html?r=11111111-2222-4333-8444-555555555555&pedido=R-7K2'+hash);
  return {page,seen};
}
const json=(r,o,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(o)});

await ok('muestra referencia, estado, pasos y total; el token no queda en el URL ni viaja en la dirección',async()=>{
  const {page,seen}=await open(r=>json(r,view('preparing')));
  await page.getByText('R-7K2').waitFor();
  assert.ok(await page.locator('.state').getByText('Preparando').isVisible());
  assert.equal(await page.locator('[aria-current=step]').textContent(),'Preparando');
  assert.ok(await page.getByText('24,00').first().isVisible());
  assert.equal(new URL(page.url()).hash,'');
  assert.equal(seen[0].body.token,'tok123');assert.equal(seen[0].url.includes('tok123'),false);
  await page.reload();await page.getByText('R-7K2').waitFor();
  assert.equal(seen.at(-1).body.token,'tok123');   /* sigue en la sesión tras recargar */
  await page.close();
});

await ok('enlace inválido o caducado: mensaje claro, sin revelar nada',async()=>{
  const {page}=await open(r=>json(r,{status:404,ok:false,reason:'not-found'},404));
  await page.getByText('ha caducado').waitFor();
  await page.close();
  const p2=await open(r=>json(r,view('ready')),'');await p2.page.getByText('ha caducado').waitFor();await p2.page.close();
});

await ok('sin conexión: última vista con su hora y botón Reintentar que recupera',async()=>{
  let fail=false;
  const {page}=await open(r=>fail?r.abort():json(r,view('accepted')));
  await page.getByText('R-7K2').waitFor();
  fail=true;await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.getByText('Sin conexión. Última actualización').waitFor();
  fail=false;await page.getByRole('button',{name:'Reintentar'}).click();
  await page.getByText('Esta página se actualiza sola').waitFor();
  await page.close();
});

await ok('estados finales y de pago: recogido, pago fallido',async()=>{
  const {page}=await open(r=>json(r,view('picked_up')));
  assert.equal(await page.locator('ol.steps li.done').count(),5);await page.close();
  const p2=await open(r=>json(r,{ok:true,order:{...view('received').order,status:'payment_failed',label:'Pago no completado',progress:null}}));
  await p2.page.getByText('No se ha cobrado nada').waitFor();await p2.page.close();
});

await ok('Web Push: con clave del servidor aparece «Avisarme en este móvil»; en estado final no',async()=>{
  const {page}=await open(r=>json(r,{...view('preparing'),pushKey:'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'}));
  await page.getByRole('button',{name:'Avisarme en este móvil'}).waitFor();
  await page.close();
  const p2=await open(r=>json(r,{...view('picked_up'),pushKey:'x'}));
  assert.equal(await p2.page.getByRole('button',{name:'Avisarme en este móvil'}).count(),0);await p2.page.close();
});

await browser.close();
console.log(`PASS FS13 · pantalla de seguimiento en Chrome · ${n}/${n}`);
