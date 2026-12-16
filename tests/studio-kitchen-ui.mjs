/* Studio · bandeja y equipo (studio-kitchen.mjs) en Chrome con /api/kitchen simulada. Datos ficticios.
   node tests/studio-kitchen-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {NEXT} from '../studio-kitchen.mjs';

const board=await readFile(new URL('../commerce/kitchen-board.mjs',import.meta.url),'utf8');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};

await ok('el flujo de estados coincide con el contrato FS12',async()=>{
  const m=board.match(/const NEXT=(\{[\s\S]*?\});/)[1];
  assert.deepEqual(Function('return '+m)(),NEXT);
});

const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
async function open(role){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  const state={version:1,status:'pending',team:[],calls:[]};
  const order=()=>({id:'o1',ref:'A-101',status:state.status,version:state.version,mode:'pickup',promisedAt:'2026-12-16T20:00:00Z',late:false,lateMinutes:0,
    prep:[{name:'Arroz',qty:2}],...(role==='kitchen'?{}:{contact:{name:'Cliente ficticio',phone:'600000000'},totalMinor:2900,currency:'EUR'})});
  await page.route('http://t/**',async r=>{
    const u=new URL(r.request().url());
    if(u.pathname==='/api/kitchen'){
      const b=JSON.parse(r.request().postData());state.calls.push(b);
      const j=o=>r.fulfill({status:o.status||200,contentType:'application/json',body:JSON.stringify(o)});
      if(b.action==='locations')return j({ok:true,locations:[{id:'centro',name:'Centro',role}]});
      if(b.action==='list')return j({ok:true,rows:[order()],lastSeq:1});
      if(b.action==='transition'){
        if(b.expectedVersion!==state.version)return j({status:409,ok:false,reason:'version'});
        state.status=b.to;state.version++;return j({ok:true});
      }
      if(b.action==='team'){
        if(role!=='owner')return j({status:403,ok:false,reason:'owner-only'});
        if(b.op==='add'){if(b.email==='nadie@example.invalid')return j({status:404,ok:false,reason:'no-account'});
          state.team=[{userId:'u2',email:b.email,locationId:b.locationId,role:b.role}]}
        if(b.op==='remove')state.team=[];
        return j({ok:true,team:state.team});
      }
    }
    const f=u.pathname==='/'?'<!doctype html><meta charset=utf-8><div id=studio><div id=p></div></div>':await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:u.pathname.endsWith('.mjs')?'text/javascript':'text/html',body:f});
  });
  page.on('dialog',d=>d.accept());
  await page.goto('http://t/');
  await page.evaluate(()=>import('/studio-kitchen.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',every:0})));
  await page.getByText('A-101').waitFor();
  return {page,state};
}

await ok('la bandeja muestra el pedido y avanza: aceptar → empezar → listo → recogido',async()=>{
  const {page,state}=await open('manager');
  assert.ok(await page.getByText('Cliente ficticio').isVisible());
  for(const [btn,st] of [['Aceptar','accepted'],['Empezar','preparing'],['Marcar listo','ready'],['Entregado en mostrador','picked_up']]){
    await page.getByRole('button',{name:btn}).click();await page.getByRole('status').filter({hasText:'A-101'}).waitFor();
    assert.equal(state.status,st);
  }
  assert.equal(await page.getByRole('button',{name:'Sale a reparto'}).count(),0);
  await page.getByText('No hay pedidos en curso').waitFor();
  await page.getByRole('button',{name:'Todos'}).click();await page.getByText('Recogido').first().waitFor();
  assert.equal(await page.locator('[data-team]').count(),0);
  await page.close();
});

await ok('si otra persona lo cambió antes, avisa y recarga (409)',async()=>{
  const {page,state}=await open('manager');
  state.version=5;   /* otro cambio que esta pantalla aún no ve */
  await page.getByRole('button',{name:'Aceptar'}).click();
  await page.getByText('lo cambió otra persona').waitFor();
  await page.close();
});

await ok('cocina no ve datos del cliente',async()=>{
  const {page}=await open('kitchen');
  assert.equal(await page.getByText('Cliente ficticio').count(),0);
  await page.close();
});

await ok('equipo (dueño): sin cuenta explica qué hacer; añade y quita',async()=>{
  const {page}=await open('owner');
  await page.locator('[data-team] form').waitFor();
  await page.getByLabel('Email').fill('nadie@example.invalid');await page.getByRole('button',{name:'Añadir'}).click();
  await page.getByText('aún no tiene cuenta').waitFor();
  await page.getByLabel('Email').fill('cocina@example.invalid');
  await page.locator('[data-team] select[aria-label=Rol]').selectOption('kitchen');
  await page.getByRole('button',{name:'Añadir'}).click();
  await page.getByText('cocina@example.invalid').waitFor();
  assert.ok(await page.getByText('Cocina · Todas las sedes').isVisible());
  await page.getByRole('button',{name:'Quitar'}).click();
  await page.getByText('Acceso retirado').waitFor();
  await page.close();
});

await ok('TPV (dueño): enlaza, muestra el secreto una vez y concilia con diferencias en euros',async()=>{
  const page=await browser.newPage({viewport:{width:390,height:900}});
  const st={connected:false};let last;
  await page.route('http://t/**',async r=>{
    const u=new URL(r.request().url());
    if(u.pathname==='/api/pos'){const b=JSON.parse(r.request().postData());last=b;
      const j=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,...o})});
      if(b.action==='status')return j(st);
      if(b.action==='connect'){st.connected=true;st.source=b.source;return j({source:b.source,secret:'pos_ficticio'})}
      return j({match:false,totals:{sales:6500,refunds:0,tickets:2},differences:[{kind:'importe',field:'sales',tpv:9000,libro:6500,diff:2500}]});}
    const f=u.pathname==='/'?'<!doctype html><meta charset=utf-8><div id=studio><div id=p></div></div>':await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:u.pathname.endsWith('.mjs')?'text/javascript':'text/html',body:f});
  });
  await page.goto('http://t/');
  await page.evaluate(()=>import('/studio-pos.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',origin:'https://demo.invalid'})));
  await page.getByText('Sin enlazar').waitFor();
  await page.getByLabel('Proveedor del TPV').fill('Mi TPV');await page.getByRole('button',{name:'Enlazar TPV'}).click();
  await page.locator('[data-secret]').waitFor();
  assert.equal(last.source,'tpv:mi-tpv');
  assert.ok(await page.getByText('https://demo.invalid/api/pos?restaurant=r1').isVisible());
  await page.getByLabel('Ventas del cierre (€)').fill('90,00');await page.getByLabel('Tickets del cierre').fill('2');
  await page.getByRole('button',{name:'Conciliar'}).click();
  await page.getByText('1 diferencia(s).').waitFor();
  assert.equal(last.close.sales,9000);assert.equal(last.close.tickets,2);
  assert.ok(await page.getByText(/Ventas TPV 90,00/).isVisible());
  await page.close();
});

await browser.close();
console.log(`PASS Studio · bandeja y equipo en Chrome · ${n}/${n}`);
