/* C06 · prepago opcional con reglas del local: lógica (Node) y página prepago.html (Chromium). SIMULACIÓN: sin cobros.
     node tests/c06-prepago-reglas.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const require=createRequire(import.meta.url);
const R=require('../prepayment-rules.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const res={date:'2026-12-31',time:'21:30',party:8};

await ok('apagado por defecto: ninguna reserva pide señal',async()=>{
  assert.equal(R.isOff(R.normalizeRules(R.DEFAULT_RULES)),true);
  assert.deepEqual(R.requiresDeposit(R.DEFAULT_RULES,res),{required:false,reasons:[]});
});
await ok('reglas por caso: grupos, hora punta (también pasada la medianoche) y fechas señaladas',async()=>{
  assert.deepEqual(R.requiresDeposit({groupsFrom:8},res).reasons,['grupo de 8 (desde 8 personas)']);
  assert.equal(R.requiresDeposit({groupsFrom:8},{...res,party:7}).required,false);
  assert.equal(R.requiresDeposit({peakFrom:'21:00',peakTo:'22:30'},res).required,true);
  assert.equal(R.requiresDeposit({peakFrom:'21:00',peakTo:'22:30'},{...res,time:'22:30'}).required,false);
  assert.equal(R.requiresDeposit({peakFrom:'23:00',peakTo:'01:00'},{...res,time:'00:30'}).required,true);
  assert.deepEqual(R.requiresDeposit({dates:'2026-12-24, 2026-12-31'},{...res,party:2}).reasons,['fecha señalada']);
  assert.equal(R.requiresDeposit({groupsFrom:8,dates:['2026-12-31']},res).reasons.length,2);
});
await ok('entradas malas, rechazadas',async()=>{
  for(const bad of [{groupsFrom:1},{groupsFrom:2.5},{peakFrom:'21:00'},{peakFrom:'25:00',peakTo:'26:00'},{dates:'31/12/2026'}])assert.throws(()=>R.normalizeRules(bad));
  assert.throws(()=>R.requiresDeposit({},{date:'2026-12-31'}));
});
await ok('el panel desaconseja «todas las reservas» y reglas que lo abarcan casi todo',async()=>{
  assert.match(R.warnings({all:true})[0],/forma rápida de perder reservas/);
  assert.equal(R.warnings({groupsFrom:2}).length,1);
  assert.equal(R.warnings({peakFrom:'13:00',peakTo:'23:30'}).length,1);
  assert.deepEqual(R.warnings({groupsFrom:8}),[]);
});
await ok('política en lenguaje claro antes de pagar, sin comisión oculta',async()=>{
  const t=R.policyText({amountCents:8000,cancellationHours:24,reasons:['grupo de 8 (desde 8 personas)']}).join(' ').replace(/\s/g,' ');
  assert.match(t,/señal de 80,00 € porque es grupo de 8/);assert.match(t,/hasta 24 horas antes, te la devolvemos entera/);
  assert.match(t,/no vienes, el local se queda la señal/);assert.match(t,/se descuenta de tu cuenta/);assert.match(t,/no cobra comisión sobre la señal/);
  assert.throws(()=>R.policyText({amountCents:0,cancellationHours:24}));
});
await ok('resolución automática según la política: a tiempo devuelve; tarde o ausencia retiene; si viene, descuenta',async()=>{
  const q={amountCents:8000,cancellationHours:24,reservationAt:'2026-12-31T20:30:00.000Z'};
  assert.equal(R.settle(q,{type:'cancel',at:'2026-12-30T20:30:00.000Z'}).outcome,'refund');   /* justo en el plazo */
  assert.equal(R.settle(q,{type:'cancel',at:'2026-12-30T20:31:00.000Z'}).outcome,'retain');
  assert.equal(R.settle(q,{type:'no-show',at:q.reservationAt}).outcome,'retain');
  assert.equal(R.settle(q,{type:'completed',at:q.reservationAt}).outcome,'deduct');
  assert.throws(()=>R.settle(q,{type:'otro'}));
});
await ok('cada señal se resuelve una vez (reintentar no duplica) y el resumen cuenta huecos, no cobros',async()=>{
  const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  const ev={type:'no-show',at:'2026-12-31T20:30:00.000Z'},r={outcome:'retain',amountCents:8000};
  assert.equal(R.recordSettlement(st,'SIM-1',ev,r).duplicate,false);
  assert.equal(R.recordSettlement(st,'SIM-1',{type:'completed'},{outcome:'deduct',amountCents:8000}).duplicate,true);
  R.recordSettlement(st,'SIM-2',{type:'completed'},{outcome:'deduct',amountCents:8000});
  assert.deepEqual(R.summary(R.readSettlements(st)),{completed:1,noShowsCovered:1,lateCancels:0,refunds:0});
});
await ok('sin cobro real: ni fetch, ni proveedor, ni datos de tarjeta en el código',async()=>{
  const src=readFileSync(new URL('../prepayment-rules.js',import.meta.url),'utf8');
  assert.doesNotMatch(src,/\bfetch\s*\(|XMLHttpRequest|PaymentRequest|stripe|card/i);
});

const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · reglas apagadas, se activan grupos, la política se ve y la señal se resuelve una vez`,async()=>{
    const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(BASE+'/prepago.html?reservas=ensayo');
    assert.match(await p.locator('#rules-state').innerText(),/Apagado: ninguna reserva pide señal/);
    await p.getByRole('button',{name:'Ver lo que vería el cliente'}).click();
    assert.equal(await p.locator('#rules-check-result').innerText(),'Esta reserva no pide señal.');
    await p.locator('input[name=all]').check();
    assert.match(await p.locator('[data-rules-warnings]').innerText(),/forma rápida de perder reservas/);
    await p.locator('input[name=all]').uncheck();await p.locator('input[name=groupsOn]').check();
    await p.getByRole('button',{name:'Guardar reglas'}).click();
    assert.match(await p.locator('#rules-state').innerText(),/solo en los casos marcados/);
    await p.getByRole('button',{name:'Ver lo que vería el cliente'}).click();
    assert.match((await p.locator('#rules-check-result').innerText()).replace(/\s/g,' '),/señal de 80,00 € porque es grupo de 8[\s\S]*24 horas antes/);
    await p.locator('[data-settle]').getByRole('button',{name:'No viene'}).click();
    assert.match(await p.locator('#settle-feedback').innerText(),/el local se queda 80,00\s€.*simulación/);
    await p.locator('[data-settle]').getByRole('button',{name:'Viene',exact:true}).click();
    assert.match(await p.locator('#settle-feedback').innerText(),/ya se resolvió/);
    assert.match(await p.locator('[data-settle-summary]').innerText(),/ausencias cubiertas por la señal: 1/);
    await p.reload();assert.equal(await p.locator('input[name=groupsOn]').isChecked(),true);   /* reglas guardadas */
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    if(tag==='móvil')await p.locator('[data-c06-rules]').screenshot({path:process.env.SHOT||'/dev/null'}).catch(()=>{});
    assert.deepEqual(errs,[]);await p.close();
  });
}
await ok('dormida · sin ?reservas=ensayo la página se oculta y las reglas no arrancan ni guardan nada',async()=>{
  const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'/prepago.html');
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.ensayo),'off');
  assert.equal(await p.locator('main').isVisible(),false);
  assert.equal(await p.evaluate(()=>getComputedStyle(document.body,'::before').content),'"Página de ensayo. No disponible."');
  assert.equal(await p.locator('#rules-state').innerText().catch(()=>''),'');
  assert.equal(await p.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errs,[]);await p.close();
});
await b.close();server.close();
console.log(`c06-prepago-reglas: ${n}/${n} PASS`);
