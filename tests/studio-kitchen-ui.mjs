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
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f});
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
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f});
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

async function stage(routes,script){
  const page=await browser.newPage({viewport:{width:390,height:900}});
  page.on('dialog',d=>d.accept());
  await page.route('http://t/**',async r=>{
    const u=new URL(r.request().url());
    /* piezas dormidas (tarjeta de sellos): el panel pregunta si están encendidas y aquí no lo están */
    if(u.pathname==='/api/quotes'&&!routes[u.pathname])return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,enabled:false})});
    if(routes[u.pathname])return routes[u.pathname](r,JSON.parse(r.request().postData()||'{}'));
    const f=u.pathname==='/'?'<!doctype html><meta charset=utf-8><div id=studio><div id=p></div></div><div id=fs-tienda><div class=fs-head></div></div>':await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f});
  });
  await page.goto('http://t/');await page.evaluate(script);return page;
}
const J=(r,o,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(o)});

await ok('buzón: muestra mensajes como texto, marca leído y borra',async()=>{
  const msgs=[{id:'m1',subject:'alergenos',message:'<b>¿Lleva marisco?</b>',name:'Cliente ficticio',reply:'ficticio@example.invalid',createdAt:'2026-12-16T19:00:00Z',read:false}];
  const page=await stage({'/api/contact':(r,b)=>b.action==='inbox'?J(r,{ok:true,messages:msgs}):J(r,{ok:true})},
    ()=>import('/studio-inbox.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1'})));
  await page.getByText('1 sin leer').waitFor();
  assert.ok(await page.getByText('<b>¿Lleva marisco?</b>').isVisible());   /* literal, no HTML */
  assert.equal(await page.locator('.rs-inbox__msg b').count(),0);
  assert.equal(await page.locator('a[href^="mailto:"]').count(),1);
  await page.getByRole('button',{name:'Marcar leído'}).click();await page.getByText('Al día').waitFor();
  await page.getByRole('button',{name:'Borrar'}).click();await page.getByText('Todavía no has recibido mensajes').waitFor();
  await page.close();
});

await ok('formulario de la web: en carta publicada envía y solo dice «enviado» si el servidor lo confirma',async()=>{
  let mode='ok',last;
  const page=await stage({'/api/contact':(r,b)=>{last=b;return mode==='ok'?J(r,{ok:true,id:'x'},201):mode==='limit'?J(r,{ok:false,reason:'limited'},429):r.abort()}},
    ()=>{document.documentElement.dataset.restaurantId='11111111-2222-4333-8444-555555555555';
      window.RestaurantStudioConfig={get:k=>k==='modules.storefront.contact'?{enabled:true}:undefined};
      return import('/commerce/contact-form.mjs').then(m=>m.start())});
  assert.equal(await page.getByText('Ensayo: este formulario no envía nada').isVisible(),false);
  const fill=async()=>{await page.locator('#fs-contact-subject').selectOption('reserva');await page.locator('#fs-contact-msg').fill('Quería reservar para seis personas el viernes.');
    await page.locator('#fs-contact-consent').check()};
  await fill();await page.getByRole('button',{name:'Enviar mensaje'}).click();
  await page.getByText('Mensaje enviado al restaurante').waitFor();
  assert.equal(last.action,'send');assert.equal(last.consent,true);assert.equal(last.website,'');
  assert.equal(await page.locator('#fs-contact-msg').inputValue(),'');
  mode='limit';await fill();await page.getByRole('button',{name:'Enviar mensaje'}).click();
  await page.getByText('varios mensajes seguidos').waitFor();
  mode='down';await page.getByRole('button',{name:'Enviar mensaje'}).click();
  await page.getByText('No se ha podido enviar').waitFor();
  assert.ok((await page.locator('#fs-contact-msg').inputValue()).length>10);   /* no se pierde el texto */
  await page.close();
});

await ok('resumen del día: tabla accesible y «sin datos» sin 0 €',async()=>{
  let empty=false;
  const page=await stage({'/api/pos':(r,b)=>J(r,empty?{ok:true,state:'no-data',interactions:{quotes:2},inPreparation:0}:{ok:true,state:'ok',businessDate:b.businessDate,inPreparation:2,interactions:{quotes:3},
    sources:['online:pedidos','tpv:demo'],table:{head:['Concepto','Importe'],rows:[['Ventas cobradas','58,00 €'],['Neto','53,00 €']]}})},
    ()=>import('/studio-summary.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',date:'2026-12-16'})));
  await page.getByRole('table').waitFor();
  assert.equal(await page.locator('th[scope=row]').first().textContent(),'Ventas cobradas');
  assert.ok(await page.getByText('Fuentes: Pedidos online, TPV demo').isVisible());
  empty=true;await page.locator('[data-summary] input[type=date]').fill('2026-12-01');await page.getByText('Sin ventas registradas').waitFor();
  assert.equal(await page.getByText('0,00').count(),0);
  await page.close();
});

await ok('M20 · tu semana: frente a la anterior, cada fila con su origen; sin actividad no pinta ceros; sin la función lo dice',async()=>{
  const W=(o={})=>({orders:0,netMinor:0,refunded:0,pickup:0,delivery:0,identified:0,repeat:0,redeems:0,quotes:0,...o});
  let mode='ok';const asked=[];
  const page=await stage({'/api/pos':(r,b)=>{
    if(b.action!=='week')return J(r,{ok:true,state:'no-data',interactions:{quotes:0},inPreparation:0});
    asked.push(b.endDate);
    if(mode==='missing')return J(r,{ok:false,reason:'unavailable'},503);
    if(mode==='asleep')return J(r,{ok:false,reason:'week'},404);
    return J(r,{ok:true,end:b.endDate,currency:'EUR',
      current:mode==='empty'?W({from:'2026-11-25',to:'2026-12-01'}):W({from:'2026-12-10',to:'2026-12-16',orders:5,netMinor:6150,refunded:1,pickup:3,delivery:2,identified:3,repeat:2,redeems:1,quotes:9}),
      previous:mode==='empty'?W({from:'2026-11-18',to:'2026-11-24'}):W({from:'2026-12-03',to:'2026-12-09',orders:2,netMinor:2400,pickup:2,identified:1,quotes:4})})}},
    ()=>import('/studio-summary.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',date:'2026-12-16'})));
  const week=page.locator('[data-summary-week]');
  await week.getByRole('table').waitFor();
  assert.equal(await week.locator('caption').innerText(),'Del 2026-12-10 al 2026-12-16, frente a la semana anterior');
  const rows=await week.locator('tbody tr').evaluateAll(t=>t.map(r=>[...r.children].map(c=>c.textContent.replace(/\s/g,' '))));
  assert.deepEqual(rows[1],['Neto cobrado','61,50 €','24,00 €','Pedidos, menos devoluciones']);
  assert.deepEqual(rows[5],['De ellos, repiten','2','0','Ya habían pedido antes']);
  assert.ok(rows.every(r=>r[3].length>0));
  assert.deepEqual(asked,['2026-12-16']);
  mode='empty';await page.locator('[data-summary] input[type=date]').fill('2026-12-01');
  await week.getByText('Sin actividad registrada en estas dos semanas.').waitFor();
  assert.equal(await week.getByRole('table').count(),0);assert.equal(asked.at(-1),'2026-12-01');
  mode='missing';await page.locator('[data-summary] input[type=date]').fill('2026-12-02');
  await week.getByText('aún no está disponible en este entorno').waitFor();
  /* dormida (lo normal, y siempre en Producción): la ruta no existe y no se pinta nada */
  mode='asleep';await page.locator('[data-summary] input[type=date]').fill('2026-12-03');
  await page.waitForFunction(()=>!document.querySelector('[data-summary-week]').textContent);
  assert.equal(asked.at(-1),'2026-12-03');
  await page.close();
});

await ok('reseñas: QR que abre opinion.html con el restaurante y la ficha de Google; búsqueda enlaza la ficha',async()=>{
  const page=await stage({'/api/kitchen':(r,b)=>J(r,{ok:true,results:[{placeId:'ChIJ_ficticio_123',name:'Lúmina',address:'Alicante'}]})},
    ()=>{const st={'brand.name':'Lúmina'};window.RestaurantStudioConfig={get:k=>st[k],set:(k,v)=>{st[k]=v}};
      return import('/studio-reviews.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'11111111-2222-4333-8444-555555555555',origin:'https://demo.invalid'}))});
  await page.locator('[data-reviews-qr-canvas]').waitFor();
  await page.getByRole('button',{name:'Buscar en Google'}).click();
  await page.locator('[data-reviews-pick]').click();
  await page.getByText('Google enlazado').waitFor();
  const href=await page.locator('[data-reviews-link]').getAttribute('href');
  const u=new URL(href);assert.equal(u.pathname,'/opinion.html');assert.equal(u.searchParams.get('g'),'ChIJ_ficticio_123');assert.equal(u.searchParams.get('n'),'Lúmina');
  assert.match(await page.locator('[data-reviews-download]').getAttribute('href'),/^data:image\/png/);
  await page.close();
});

await ok('opinion.html: mismo trato para todos (Google y privado), el privado llega al buzón',async()=>{
  let last;
  const page=await stage({'/api/contact':(r,b)=>{last=b;return J(r,{ok:true,id:'x'},201)},'/api/quotes':(r,b)=>J(r,{ok:true,enabled:false})},()=>0);
  await page.goto('http://t/opinion.html?r=11111111-2222-4333-8444-555555555555&n=L%C3%BAmina&g=ChIJ_ficticio_123');
  await page.getByText('¿Qué tal en Lúmina?').waitFor();
  assert.equal(await page.locator('a[href*="writereview?placeid=ChIJ_ficticio_123"]').count(),1);
  await page.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
  await page.locator('#op-msg').fill('La comida muy bien pero tardaron en traer la cuenta.');
  await page.getByRole('button',{name:'Enviar al restaurante'}).click();
  await page.getByText('Marca la casilla').waitFor();
  await page.locator('#op-consent').check();await page.getByRole('button',{name:'Enviar al restaurante'}).click();
  await page.getByText('ha llegado al restaurante').waitFor();
  assert.equal(last.subject,'otro');assert.match(last.message,/^\[Opinión tras la visita\]/);assert.equal(last.consent,true);
  assert.equal(await page.getByText(/descuento|premio/).count(),1);   /* solo el aviso de que NO hay premios */
  await page.close();
});

await ok('clientes: buscar y exportar CSV; sin segundo factor lo explica; el CSV neutraliza fórmulas',async()=>{
  let mfa=false;
  const page=await stage({'/api/orders':(r,b)=>b.full?(mfa?J(r,{ok:true,rows:[{name:'=HYPERLINK("x")',email:'c@example.invalid',phone:'',orders:2,marketingEmail:true,since:'2026-12-16T00:00:00Z'}]}):J(r,{ok:false,reason:'mfa-required'},403))
      :J(r,{ok:true,rows:[{name:'Cliente',email:'c@example.invalid',orders:2}]})},
    ()=>import('/studio-customers.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1'})));
  await page.getByText('2 pedidos').waitFor();
  await page.locator('[data-customers-export]').click();await page.getByText('verificación en dos pasos').waitFor();
  const csv=await page.evaluate(()=>import('/studio-customers.mjs').then(m=>m.toCsv([{name:'=1+1',email:'a@b.c',orders:1}])));
  assert.match(csv.split('\n')[1],/^'=1\+1;/);
  mfa=true;const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('[data-customers-export]').click()]);
  assert.equal(dl.suggestedFilename(),'clientes.csv');
  await page.close();
});

await ok('M18 · volver a invitar: la propuesta se pide a mano, copia el texto con el nombre y no envía nada',async()=>{
  const seen=[];
  const page=await stage({'/api/orders':(r,b)=>{seen.push(b);return b.reactivation?J(r,{ok:true,days:60,rows:[{name:'Ana',email:'ana@example.invalid',visits:3,daysAway:90}]})
      :J(r,{ok:true,rows:[],...(b.club?{reactivation:true}:{})})}},
    ()=>import('/studio-customers.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1'})));
  await page.locator('[data-reactivation]').waitFor();
  assert.equal(seen.some(b=>b.reactivation),false);                    /* no se carga sola */
  await page.locator('[data-reactivation-draft]').fill('Hola {nombre}: te echamos de menos.');
  await page.locator('[data-reactivation-load]').click();
  await page.getByText('3 visitas · hace 90 días').waitFor();
  await page.getByRole('button',{name:'Copiar texto'}).click();
  /* con portapapeles lo copia; sin él (origen no seguro, como aquí) enseña el texto para copiarlo a mano */
  const secure=await page.evaluate(()=>!!navigator.clipboard);
  await page.getByText(secure?'Copiado el texto para Ana.':'Hola Ana: te echamos de menos.',{exact:true}).waitFor();
  assert.deepEqual(seen.filter(b=>b.reactivation).map(b=>[b.action,b.days]),[['customers',60]]);
  assert.equal(seen.filter(b=>!b.reactivation&&!b.club&&b.q===undefined).length,0);     /* ninguna llamada de envío */
  await page.close();
});

await ok('M18 · dormida: si el servidor no la ofrece (lo normal, y siempre en Producción), no aparece ni se pide',async()=>{
  const seen=[];
  const page=await stage({'/api/orders':(r,b)=>{seen.push(b);return J(r,{ok:true,rows:[],...(b.club?{reactivation:false}:{})})}},
    ()=>import('/studio-customers.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1'})));
  await page.locator('[data-customers]').waitFor();
  for(let i=0;i<60&&!seen.some(x=>x.club);i++)await page.waitForTimeout(50);
  await page.waitForTimeout(200);                                   /* deja pintar la respuesta del club */
  assert.ok(seen.some(b=>b.club));assert.equal(await page.locator('[data-reactivation]').count(),0);
  assert.equal(await page.getByText('Volver a invitar').count(),0);assert.equal(seen.some(b=>b.reactivation),false);
  await page.close();
});

await ok('M06 · el panel de clientes enseña los que vuelven (no las altas) y calla si no hay dato',async()=>{
  for(const [repeat,want] of [[{members:5,withVisit:4,returning:2,r30:{eligible:3,back:1},r60:{eligible:0,back:0}},
      'Clientes que vuelven: 2 de 4 con visita han repetido · 1 de 3 (33 %) volvieron en 30 días · a 60 días, aún sin datos.'],[null,'']]){
    const page=await stage({'/api/orders':(r,b)=>b.club?J(r,{ok:true,club:{customers:2,points:40,earned:60,redeemed:20},repeat})
        :J(r,{ok:true,rows:[]})},
      ()=>import('/studio-customers.mjs').then(m=>m.mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1'})));
    await page.locator('[data-club-local]').filter({hasText:'Club de puntos'}).waitFor();
    assert.equal(await page.locator('[data-club-repeat]').innerText(),want);
    await page.close();
  }
});

await browser.close();
console.log(`PASS Studio · bandeja y equipo en Chrome · ${n}/${n}`);
