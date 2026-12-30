/* Studio · bloque «Cobros de pedidos» (studio-connect.mjs) en Chrome con /api/connect y Supabase simulados. Datos ficticios.
   Reproduce lo ocurrido en Producción el 21/12/2026: el dueño vuelve del alta de Stripe, el servidor pregunta a Stripe
   y los cobros aún no están activos; Stripe los activa 11 s después y nada vuelve a preguntar → «Alta pendiente» para siempre.
   node tests/studio-connect-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});

/* stripeActiveAfter: cuántas consultas de estado necesita Stripe para dar los cobros por activos (null = nunca) */
async function open({query='',row,stripeActiveAfter}){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  const state={row:row&&{...row},status:0};
  await page.route('http://t/**',async r=>{
    const u=new URL(r.request().url());
    const j=(o,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/rest/v1/connect_accounts')return j(state.row?[state.row]:[]);
    if(u.pathname==='/api/connect'){
      const b=JSON.parse(r.request().postData());
      if(b.action==='status'){
        state.status++;
        if(state.row&&stripeActiveAfter!=null&&state.status>=stripeActiveAfter)state.row.charges_enabled=true;
        return j({ok:true,connected:!!state.row,ready:!!state.row?.charges_enabled});
      }
      return j({ok:true,url:'http://t/stripe'});
    }
    const f=u.pathname==='/'?'<!doctype html><meta charset=utf-8><div id=p></div>':await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f});
  });
  await page.goto('http://t/'+query);
  await page.evaluate(()=>import('/studio-connect.mjs').then(m=>m.mount(document.getElementById('p'),{
    request:p=>fetch(p).then(r=>r.json()),token:async()=>'tk',projectId:'r1',retryMs:30})));
  return {page,state};
}
const badge=page=>page.locator('.rs-bill__badge').textContent();
const settle=page=>page.waitForFunction(()=>!/Comprobando/.test(document.querySelector('.rs-bill__live')?.textContent||''));

await ok('vuelta del alta: Stripe activa los cobros segundos después → se vuelve a preguntar y queda «Activos»',async()=>{
  const {page,state}=await open({query:'?cloud=1&restaurant=r1&cobros=vuelta',row:{charges_enabled:false},stripeActiveAfter:2});
  await page.getByText('Activos').waitFor({timeout:5000});
  assert.equal(state.status,2);
  assert.equal(new URL(page.url()).searchParams.get('cobros'),null);      /* la URL se limpia */
  await page.close();
});

await ok('vuelta del alta: si Stripe sigue pendiente, como mucho 4 consultas y se queda en «Alta pendiente» sin bucle',async()=>{
  const {page,state}=await open({query:'?cloud=1&restaurant=r1&cobros=vuelta',row:{charges_enabled:false},stripeActiveAfter:null});
  for(let i=0;i<200&&state.status<4;i++)await page.waitForTimeout(25);   /* espera a las 4, no un tiempo fijo: una máquina lenta tardaba más de 200 ms */
  await settle(page);await page.waitForTimeout(400);                          /* y aquí se vería una quinta */
  assert.equal(await badge(page),'Alta pendiente');
  assert.equal(state.status,4);                                               /* 1 al volver + 3 reintentos */
  await page.close();
});

await ok('al abrir el bloque otro día con la cuenta pendiente: una consulta a Stripe y se actualiza',async()=>{
  const {page,state}=await open({row:{charges_enabled:false},stripeActiveAfter:1});
  await page.getByText('Activos').waitFor({timeout:5000});
  assert.equal(state.status,1);
  await page.close();
});

await ok('al abrir con Stripe aún pendiente: una sola consulta, sin esperas ni bucle',async()=>{
  const {page,state}=await open({row:{charges_enabled:false},stripeActiveAfter:null});
  await page.getByText('Alta pendiente').waitFor();await page.waitForTimeout(200);
  assert.equal(state.status,1);
  await page.close();
});

await ok('cuenta ya activa o sin cuenta: no se pregunta a Stripe',async()=>{
  const a=await open({row:{charges_enabled:true}});
  await a.page.getByText('Activos').waitFor();await a.page.waitForTimeout(150);assert.equal(a.state.status,0);await a.page.close();
  const b=await open({row:null});
  await b.page.getByText('Sin conectar').waitFor();await b.page.waitForTimeout(150);assert.equal(b.state.status,0);await b.page.close();
});

await browser.close();
console.log(`PASS Studio · Cobros de pedidos se actualiza tras el alta (Chrome, servidor simulado) · ${n}/5`);
