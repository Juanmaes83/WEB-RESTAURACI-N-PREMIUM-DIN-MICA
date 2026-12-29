/* Studio · «Tu carta y tu TPV» en Chrome con /api/pos simulada. node tests/tpv-parejas-ui.mjs — datos ficticios.
   Las cuentas las hace el módulo de verdad (integrations/pos-parejas.mjs), no una copia. SALIDA=carpeta guarda fotos. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {pairList,mergePairs} from '../integrations/pos-parejas.mjs';
import {EN} from '../tpv-parejas-en.mjs';
import {priceMinor} from '../studio-tpv-parejas.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const src='tpv:demo',CARD=[['p1','Arroz meloso de gamba','18 €','Arroces'],['p2','Croquetas de jamón','9 €','Para empezar'],['p3','Tomate y ventresca','14 €','Para empezar'],['p4','Tarta de queso','7 €','Postres'],['bodega:v1:copa','Viña Ficticia · Copa','4 €','bodega']].map(([id,name,price,group])=>({id,name,price,group}));
const SOLD=[['0143','ARROZ MELOSO DE GAMBA',62,111600],['0201','CROQUETAS JAMON',88,79200],['0310','Tomate y ventresca',40,52000],['0402','TARTA DE QUESO',35,24500],['0900','Copa tinto casa',70,28000],['BOLSA','Bolsa',21,210],['0777','',4,3200]];
const rows=(source=src)=>SOLD.map(([productId,name,qty,amount],i)=>({raw:{eventId:'V'+i,source,type:'sale',businessDate:'2026-12-27',lines:[{productId,qty,amount,name}],total:amount}}));
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
const TYPE={js:'text/javascript',mjs:'text/javascript',css:'text/css'};
async function open({width=390,lang='es',mapping={},list=rows(),pairs=true,fail=()=>null}={}){
  const page=await browser.newPage({viewport:{width,height:900}}),st={products:mapping,calls:[],errors:[],fail};
  page.on('pageerror',e=>st.errors.push(e.message));
  await page.route('http://t/**',async r=>{const u=new URL(r.request().url()),J=(o,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/api/pos'){const b=JSON.parse(r.request().postData());st.calls.push(b);const f=st.fail(b);if(f)return J({ok:false,reason:f},f==='retry'?502:409);
      const c=()=>({source:src,mapping:{products:st.products}}),out=()=>J({ok:true,source:src,catalog:CARD,...pairList(list,c(),CARD)});
      if(b.action==='status')return J({ok:true,connected:true,source:src,mapping:{products:st.products},...(pairs?{pairs:true}:{})});
      if(b.action==='pairs')return out();
      if(b.action==='pairs-save'){const m=mergePairs(st.products,b.products,CARD);if(!m.ok)return J({ok:false,reason:'pairs'},422);st.products=m.products;return out()}
      return J({ok:true,source:b.source})}
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><html lang=${lang}><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href=/styles-restaurant-cloud-preview.css><body style="margin:0;background:#efe9dd;font-family:system-ui"><div id=studio style="max-width:760px;margin:auto;padding:12px"><div id=p></div></div>`});
    const body=await readFile(new URL('..'+u.pathname,import.meta.url)).catch(()=>null);return body?r.fulfill({contentType:TYPE[u.pathname.split('.').pop()]||'text/plain',body}):r.fulfill({status:404,body:''})});
  await page.goto('http://t/');
  await page.evaluate(async l=>{const s=document.createElement('script');s.src='/dos-idiomas.js';await new Promise(k=>{s.onload=k;document.head.append(s)});document.documentElement.lang=l;
    await (await import('/studio-pos.mjs')).mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',origin:'https://demo.invalid'})},lang);
  await page.getByText('TPV del local').waitFor();
  return {page,st,li:c=>page.locator(`.tp li[data-code="${c}"]`)};
}
const shot=async(p,name)=>{if(process.env.SALIDA)await p.locator('.rs-pos').screenshot({path:`${process.env.SALIDA}/${name}.png`})};
const wide=p=>p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.tp *')].filter(n=>n.getBoundingClientRect().right>innerWidth+1&&n.tagName!=='OPTION'&&n.tagName!=='OPTGROUP').map(n=>n.className||n.tagName)]);

await ok('dormida: sin permiso del servidor no aparece nada nuevo',async()=>{
  const {page,st}=await open({pairs:false});await page.getByText('Conciliar el cierre del día').waitFor();
  assert.equal(await page.locator('.tp,[data-parejas]').count(),0);assert.ok(!st.calls.some(c=>c.action==='pairs'));await page.close();
});
await ok('móvil: acepta sugerencias, elige a mano, avisa del precio y guarda solo lo cambiado',async()=>{
  const {page,st,li}=await open();await page.getByText('0 de 7 códigos resueltos').waitFor();await shot(page,'movil-antes');
  assert.equal(await page.locator('.tp li').first().getAttribute('data-code'),'0143','primero lo que más se vende');
  assert.ok(await li('0310').getByText('El precio no coincide: 13,00 € en el TPV, 14,00 € en la carta.').isVisible());
  assert.equal(await li('0201').locator('.tp-h').count(),0,'«CROQUETAS JAMON» no es el mismo nombre: no se sugiere');
  await page.getByRole('button',{name:'Usar las 3 que se llaman igual'}).click();
  assert.ok(!st.calls.some(c=>c.action==='pairs-save'),'nada se guarda solo');
  await li('0201').locator('select').selectOption('p2');await li('0900').locator('select').selectOption('bodega:v1:copa');await li('BOLSA').locator('select').selectOption('tpv:fuera');
  await page.getByText('Cambios sin guardar: 6').waitFor();await shot(page,'movil-cambios');
  assert.ok(await page.getByText('6 de 7 códigos al guardar').isVisible(),'antes de guardar no dice que ya esté hecho');
  assert.equal(await page.locator('.tp-n').first().evaluate(n=>getComputedStyle(n).fontSize),'17px');
  assert.deepEqual(await wide(page),[0]);
  await page.getByRole('button',{name:'Guardar 6 cambios'}).click();await page.getByText('Guardado.').waitFor();
  assert.deepEqual(st.products,{'0143':'p1','0310':'p3','0402':'p4','0201':'p2','0900':'bodega:v1:copa',BOLSA:'tpv:fuera'});
  await page.getByText('6 de 7 códigos resueltos').waitFor();assert.equal(await page.locator('.tp li').count(),1);
  assert.ok(await page.getByText('Código 0777').isVisible());await shot(page,'movil-despues');assert.deepEqual(st.errors,[]);await page.close();
});
await ok('si falla al guardar, los cambios siguen ahí; y se pueden descartar',async()=>{
  const {page,st,li}=await open({fail:b=>b.action==='pairs-save'?'retry':null});await li('0201').locator('select').selectOption('p2');
  await page.getByRole('button',{name:'Guardar un cambio'}).click();await page.getByText('No se ha guardado. Tus cambios siguen aquí.').waitFor();
  assert.equal(await li('0201').locator('select').inputValue(),'p2');assert.deepEqual(st.products,{});
  await page.getByRole('button',{name:'Descartar'}).click();assert.equal(await li('0201').locator('select').inputValue(),'');assert.equal(await page.locator('.tp-end').count(),0);await page.close();
});
await ok('guardar el nombre del TPV no manda parejas viejas',async()=>{
  const {page,st}=await open();await page.getByRole('button',{name:'Guardar',exact:true}).click();await page.waitForFunction(()=>true);
  await page.getByText('Guardado.').first().waitFor();assert.equal('mapping' in st.calls.find(c=>c.action==='connect'),false);await page.close();
});
await ok('teclado: el foco no se pierde al elegir, al usar una sugerencia ni al guardar',async()=>{
  const {page,li}=await open(),at=()=>page.evaluate(()=>[document.activeElement.tagName,document.activeElement.closest('li')?.dataset.code||document.activeElement.className]);
  await li('0143').getByRole('button').focus();await page.keyboard.press('Enter');assert.deepEqual(await at(),['SELECT','0143']);
  await page.getByRole('button',{name:'Guardar un cambio'}).focus();await page.keyboard.press('Enter');await page.getByText('Guardado.').waitFor();assert.deepEqual(await at(),['P','tp-live']);
  const small=await page.evaluate(()=>[...document.querySelectorAll('.tp :is(button,select,input)')].filter(n=>n.getBoundingClientRect().height<44).length);assert.equal(small,0,'44 px');await page.close();
});
await ok('buscar, ver todos y plato retirado de la carta',async()=>{
  const {page,li}=await open({mapping:{'0143':'p1','0201':'retirado'}});
  await li('0201').getByText('Ya no está en la carta').last().waitFor();assert.equal(await li('0143').count(),0);
  await page.getByRole('button',{name:'Todos (7)'}).click();assert.equal(await li('0143').count(),1);
  await page.getByRole('searchbox').fill('arroz');assert.equal(await page.locator('.tp li').count(),1);
  await page.getByRole('searchbox').fill('zzz');assert.ok(await page.getByText('Nada con ese nombre.').isVisible());await page.close();
});
await ok('cada situación sin lista dice qué pasa',async()=>{
  const total=[{raw:{source:src,type:'sale',businessDate:'2026-12-27',lines:[{productId:'square:venta',qty:1,amount:900}]}}];
  for(const [o,say] of [[{list:[]},'aún no ha enviado ventas con productos'],[{list:total},'envía el total de cada venta'],[{list:rows('tpv:otro')},'También llegan ventas de «otro»'],[{fail:b=>b.action==='pairs'?'unpublished':null},'Publica tu carta primero']]){
    const {page}=await open(o);await page.getByText(say).waitFor();await page.close()}
  let down=true;const {page}=await open({fail:b=>b.action==='pairs'&&down?'retry':null});await page.getByText('No se ha podido leer').waitFor();
  down=false;await page.getByRole('button',{name:'Probar otra vez'}).click();await page.getByText('0 de 7 códigos resueltos').waitFor();await page.close();
});
await ok('inglés completo, y un nombre raro del TPV se lee como texto',async()=>{
  const list=rows();list[0].raw.lines[0].name='<img src=x onerror=window.mal=1>';const {page,st}=await open({lang:'en',width:1100,list});
  await page.getByText('0 of 7 codes settled').waitFor();assert.equal(await page.evaluate(()=>window.mal),undefined);assert.equal(await page.locator('.tp img').count(),0);
  assert.deepEqual(await page.evaluate(()=>window.RestaurantIdiomas.missing()),[]);await shot(page,'escritorio-en');assert.deepEqual(await wide(page),[0]);assert.deepEqual(st.errors,[]);await page.close();
  const used=[...(await readFile(new URL('../studio-tpv-parejas.mjs',import.meta.url),'utf8')).matchAll(/\bt\('((?:[^'\\]|\\.)+)'/g)].map(m=>m[1]);assert.ok(used.length>25);
  assert.deepEqual(used.filter(k=>!EN[k]),[]);
});
await ok('precios sueltos: se comparan solo si son un precio',()=>assert.deepEqual(['18 €','12,5','9.90€','desde 9 €','s/m',''].map(priceMinor),[1800,1250,990,null,null,null]));
await browser.close();console.log(`PASS parejas del TPV (pantalla) · ${n}/${n}`);
