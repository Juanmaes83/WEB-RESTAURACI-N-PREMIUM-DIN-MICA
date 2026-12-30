import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
const {MOTOR,FOTOS}=process.env;
const {R1,owner,post,http,quotes,close}=await entornoAcciones();
process.env.ACCIONES_TEST='1';
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
try{
  const datos={tipo:'sorteo',titulo:'Cena para dos',bases:'Una por persona',reglas:'Cena',premio:'Cena',unidades:1,
    suplentes:1,plazoHoras:48,inicio:'2025-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00',locationId:'local-a'};
  const {accionId}=await post('crear',{datos});
  assert.equal((await post('activar',{accionId,revision:1})).status,200);
  const ctx=await b.newContext({viewport:{width:320,height:820},reducedMotion:'reduce',
    ...(FOTOS?{recordVideo:{dir:FOTOS,size:{width:320,height:820}}}:{})});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/api/**',async route=>{
    const body=route.request().postDataJSON();
    const json=body.action==='acciones-status'?await quotes(body):await http(body,owner);
    await route.fulfill({status:json.status,json});
  });
  await p.route(url+'/panel',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><meta charset="utf-8">
    <body style="background:#faf7ed"><div id="studio"><div class="studio-nav"></div>
    <div id="studio-scroll"><div data-panel="publicar-redes"></div></div></div></body></html>`}));
  await p.goto(url+'/panel');
  await p.addScriptTag({url:url+'/dos-idiomas.js'});
  await p.evaluate(async id=>{
    window.RestaurantLocal={id:()=>id};
    await (await import('/studio-acciones.mjs')).mount({token:async()=>'ficticia',projectId:id});
  },R1);
  const click=name=>p.getByRole('button',{name}).first().click();
  await click('Acciones');await click('Cena para dos');await click('Revisar participantes');
  await p.getByText('Importar CSV autorizado').click();
  const csv='source,postId,commentId,authorId,occurredAt,text\n'+['Arroz','Cena','Cena','Cena'].map((t,i)=>
    'instagram,p,'+i+','+(i===3?'Luis':'Ana')+',2025-02-01T00:0'+i+':00Z,'+t).join('\n');
  await p.getByLabel('Archivo CSV',{exact:true}).setInputFiles({name:'cena.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
  await p.getByLabel('Palabra completa').fill('Cena');
  await click(/^Importar$/);
  const cards=p.locator('article');
  await cards.nth(3).waitFor();
  await cards.first().evaluate(e=>e.scrollIntoView({block:'center'}));
  for(const width of [320,390,1200]){
    await p.setViewportSize({width,height:820});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(FOTOS)await p.screenshot({path:FOTOS+'/entradas-'+width+'.png'});
  }
  await p.setViewportSize({width:320,height:820});
  await cards.nth(1).locator('select').selectOption('revision');
  await cards.nth(1).locator('input').fill('Comprobar requisito');
  await clickAt(cards.nth(1));
  async function clickAt(card){await card.getByRole('button').click()}
  await p.getByText('Resolución bloqueada').waitFor();
  await p.evaluate(()=>document.documentElement.dataset.locale='en');
  await p.getByText('Resolution blocked').waitFor();
  await cards.nth(1).getByText('Recent history').click();
  await cards.nth(1).getByText(/Comprobar requisito/).waitFor();
  await cards.nth(1).evaluate(e=>e.scrollIntoView({block:'center'}));
  if(FOTOS)await p.screenshot({path:FOTOS+'/historial.png'});
  assert.equal(await cards.count(),4);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS AR08 · Studio ES/EN, importar, moderar, historial, 320/390/1200');
}finally{await b.close();server.close();await close()}
