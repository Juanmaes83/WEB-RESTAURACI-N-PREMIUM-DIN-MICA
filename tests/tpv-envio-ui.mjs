/* Studio · «Pedidos de la web en tu TPV» en Chrome con /api/pos simulada. node tests/tpv-envio-ui.mjs — datos ficticios. SALIDA=carpeta guarda fotos. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {EN} from '../tpv-envio-en.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const it=(id,ref,status,reason,o={})=>({id,ref,kind:'sale',amountMinor:2900,status,reason,detail:{},externalId:null,...o});
const DOUBT=it(1,'R7F3K2','doubt','no-answer'),CODES=it(2,'R8M1QD','blocked','codes',{amountMinor:3450,detail:{missing:[{key:'p1',name:'Arroz meloso de gamba',options:['0143','T143']},{key:'envio:reparto',name:'Reparto',options:[]}]}}),
  REJ=it(3,'R2WX90','blocked','rejected',{amountMinor:1800,detail:{said:'Artículo 0201 dado de baja'}}),REF=it(4,'R5TT01','blocked','sale-by-hand',{kind:'refund',amountMinor:500});
const RECENT=[it(9,'R1AA11','sent',null,{externalId:'SIM-3F9A01BC'}),it(8,'R1AA10','manual',null,{amountMinor:1200})];
const base=(o={})=>({ok:true,enabled:true,source:'tpv:demo',adapter:'simulado',test:true,sent:12,queue:0,oldestSeconds:null,attentionTotal:o.attention?.length||0,attention:[],recent:RECENT,...o});
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
const TYPE={js:'text/javascript',mjs:'text/javascript',css:'text/css'};
async function open({width=390,lang='es',view=base(),out=true,reply=()=>null}={}){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:process.env.SALIDA?2:1}),st={view,calls:[],errors:[]};page.on('pageerror',e=>st.errors.push(e.message));
  await page.route('http://t/**',async r=>{const u=new URL(r.request().url()),J=o=>r.fulfill({status:o.ok===false?409:200,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/api/pos'){const b=JSON.parse(r.request().postData());st.calls.push(b);if(b.action==='status')return J({ok:true,connected:true,source:'tpv:demo',mapping:{},...(out?{out:true}:{})});
      const f=reply(b,st);if(f)return J(f);
      if(b.action==='out-set')st.view={...st.view,enabled:b.enabled};if(b.action==='out-run')st.view={...st.view,queue:0,sent:st.view.sent+st.view.queue};
      const gone=b.action==='out-resolve'?b.id:b.action==='out-codes'?2:null;if(gone){const attention=st.view.attention.filter(x=>x.id!==gone);st.view={...st.view,attention,attentionTotal:attention.length,sent:st.view.sent+1}}
      return J(st.view)}
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><html lang=${lang}><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href=/styles-restaurant-cloud-preview.css><body style="margin:0;background:#fffdf8"><div id=studio style="padding:16px"><div id=p class=rs-pos></div></div>`});
    const body=await readFile(new URL('..'+u.pathname,import.meta.url)).catch(()=>null);return body?r.fulfill({contentType:TYPE[u.pathname.split('.').pop()]||'text/plain',body}):r.fulfill({status:404,body:''})});
  await page.goto('http://t/');
  await page.evaluate(async l=>{const s=document.createElement('script');s.src='/dos-idiomas.js';await new Promise(k=>{s.onload=k;document.head.append(s)});document.documentElement.lang=l;
    await (await import('/studio-pos.mjs')).mount(document.getElementById('p'),{token:async()=>'tk',projectId:'r1',origin:'https://demo.invalid'})},lang);
  await page.getByText('Conciliar el cierre del día').waitFor();if(out)await page.locator('.te h5').waitFor();
  return {page,st,li:id=>page.locator(`.te li[data-id="${id}"]`),B:name=>page.locator('.te').getByRole('button',{name,exact:true}),sent:a=>st.calls.filter(c=>c.action===a)};
}
const shot=async(p,name)=>{if(process.env.SALIDA)await p.locator('section.rs-bill').screenshot({path:`${process.env.SALIDA}/${name}.png`})};
const wide=p=>p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.te *')].filter(n=>n.getBoundingClientRect().right>innerWidth+1).map(n=>n.className||n.tagName)]);
const small=p=>p.evaluate(()=>[...document.querySelectorAll('.te :is(button,input,summary)')].filter(n=>n.getBoundingClientRect().height<44).map(n=>n.textContent));

await ok('dormida: sin permiso del servidor no aparece ni se pide',async()=>{const {page,sent}=await open({out:false});assert.equal(await page.locator('.te,[data-envio]').count(),0);assert.equal(sent('out').length,0);await page.close()});
await ok('apagada: explica qué se mandará; encender y pausar',async()=>{
  const {page,st,B}=await open({view:base({enabled:false,sent:0,recent:[]})});await page.getByText('Ensayo: todavía no hay conexión con un TPV real').waitFor();await shot(page,'1-apagado');
  await B('Encender el ensayo').click();await page.getByText('Aún no ha entrado ningún pedido.').waitFor();await B('Pausar').click();await B('Encender el ensayo').waitFor();assert.deepEqual(st.calls.filter(c=>c.action==='out-set').map(c=>c.enabled),[true,false]);assert.deepEqual(st.errors,[]);await page.close();
});
await ok('sin TPV real conectado: lo dice y no deja encender',async()=>{const {page}=await open({view:base({ready:false,enabled:false,test:false,adapter:'',sent:0,recent:[]})});await page.getByText('Tu TPV todavía no está conectado.').waitFor();assert.equal(await page.locator('.te button').count(),0);await page.close()});
await ok('todo enviado: se ve cada pedido con su tique',async()=>{
  const {page}=await open();await page.getByText('Todo enviado: 12.').waitFor();await page.getByText('Últimos enviados').click();assert.ok(await page.getByText('Tique SIM-3F9A01BC').isVisible());assert.ok(await page.getByText('Pasado a mano').isVisible());await shot(page,'2-todo-enviado');await page.close();
});
await ok('cola atascada: dice cuánto espera y deja enviar ahora',async()=>{
  const {page,B}=await open({view:base({queue:3,oldestSeconds:1500})});await page.getByText('Enviados: 12. Esperan: 3.').waitFor();await page.getByText('desde hace 25 minutos').waitFor();await shot(page,'3-esperando');await B('Enviar ahora').click();await page.getByText('Todo enviado: 15.').waitFor();await page.close();
});
await ok('en duda: no reenvía sin confirmar; con «ya está» guarda el tique',async()=>{
  const {page,li,sent}=await open({view:base({attention:[DOUBT,CODES,REJ,REF]})});await page.getByText('Necesitan que los mires (4)').waitFor();assert.ok(await page.getByText('Enviados: 12. Sin resolver: 4.').isVisible());assert.equal(await page.getByText('Todo enviado').count(),0,'con pedidos sin resolver no dice que esté todo');assert.equal(await page.locator('.te h6').evaluate(n=>getComputedStyle(n).fontSize),'20px');await shot(page,'4-por-mirar');assert.deepEqual(await wide(page),[0]);assert.deepEqual(await small(page),[]);
  const air=await page.evaluate(()=>{const b=document.querySelector('section.rs-bill').getBoundingClientRect();return Math.min(...[...document.querySelectorAll('.te *')].filter(n=>n.getClientRects().length&&n.tagName!=='DATALIST').flatMap(n=>{const r=n.getBoundingClientRect();return [r.left-b.left,b.right-r.right]}))});assert.ok(air>=16,'margen con el borde del panel: '+air);
  await li(1).getByRole('button',{name:'No está: enviar otra vez'}).click();assert.equal(sent('out-resolve').length,0,'un toque no reenvía');assert.ok(await page.getByText('Si está, saldrán dos tiques.').isVisible());await shot(page,'5-confirmar');
  await li(1).getByRole('button',{name:'Volver'}).click();assert.equal(await page.evaluate(()=>document.activeElement.closest('li')?.dataset.id),'1','el foco vuelve a su sitio');
  await li(1).getByRole('button',{name:'Ya está en el TPV'}).click();await page.keyboard.type('T-4471');await li(1).getByRole('button',{name:'Confirmar'}).click();await page.locator('.te-live').getByText('Hecho.').waitFor();
  assert.deepEqual(sent('out-resolve').map(({id,decision,externalId})=>[id,decision,externalId]),[[1,'done','T-4471']]);assert.equal(await li(1).count(),0);await page.close();
});
await ok('en duda, confirmado dos veces: reenvía',async()=>{const {page,li,sent}=await open({view:base({attention:[DOUBT]})});await li(1).getByRole('button',{name:'No está: enviar otra vez'}).click();await page.keyboard.press('Enter');await page.locator('.te-live').getByText('Hecho.').waitFor();assert.equal(sent('out-resolve')[0].decision,'again');await page.close()});
await ok('faltan códigos: no guarda a medias y manda todos juntos',async()=>{
  const {page,li,sent}=await open({view:base({attention:[CODES]})}),i=li(2).locator('input');await i.nth(0).fill('T143');await li(2).getByRole('button',{name:'Guardar y enviar'}).click();await page.getByText('Escribe todos los códigos.').waitFor();assert.equal(sent('out-codes').length,0);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.key),'envio:reparto');await page.keyboard.type('99');await li(2).getByRole('button',{name:'Guardar y enviar'}).click();await page.locator('.te-live').getByText('Hecho.').waitFor();assert.deepEqual(sent('out-codes')[0].codes,{p1:'T143','envio:reparto':'99'});await page.close();
});
await ok('si falla, lo escrito sigue ahí; si otro lo cambió, se dice',async()=>{
  const a=await open({view:base({attention:[CODES]}),reply:b=>b.action==='out-codes'?{ok:false,reason:'retry'}:null});for(const [k,v] of [[0,'T143'],[1,'99']])await a.li(2).locator('input').nth(k).fill(v);await a.li(2).getByRole('button',{name:'Guardar y enviar'}).click();
  await a.page.getByText('No se ha podido. Prueba otra vez.').waitFor();assert.equal(await a.li(2).locator('input').first().inputValue(),'T143');await a.page.close();
  const b=await open({view:base({attention:[REJ]}),reply:(q,st)=>q.action==='out-resolve'?(st.view=base(),{ok:false,reason:'changed'}):null});await b.li(3).getByRole('button',{name:'Enviar otra vez'}).click();await b.page.getByText('Alguien lo ha cambiado antes.').waitFor();assert.equal(await b.li(3).count(),0);await b.page.close();
});
await ok('lectura fallida: se puede probar otra vez',async()=>{let down=true;const {page,B}=await open({reply:b=>b.action==='out'&&down?{ok:false,reason:'retry'}:null});await page.getByText('No se ha podido leer.').waitFor();down=false;await B('Probar otra vez').click();await page.getByText('Todo enviado: 12.').waitFor();await page.close()});
await ok('inglés completo, y lo que dice el TPV se lee como texto',async()=>{
  const {page,st}=await open({lang:'en',width:1100,view:base({queue:2,oldestSeconds:1500,attention:[DOUBT,CODES,{...REJ,detail:{said:'<img src=x onerror=window.mal=1>'}},REF]})});await page.getByText('Need your attention (4)').waitFor();assert.equal(await page.evaluate(()=>window.mal),undefined);assert.equal(await page.locator('.te img').count(),0);
  assert.deepEqual(await page.evaluate(()=>window.RestaurantIdiomas.missing()),[]);assert.deepEqual(await wide(page),[0]);assert.deepEqual(st.errors,[]);await shot(page,'6-escritorio-en');await page.close();
  const src=await readFile(new URL('../studio-tpv-envio.mjs',import.meta.url),'utf8'),used=[...src.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1]).filter(s=>/^[A-Z¿][a-záéíóú]+ .*[a-zñáéíóú.?})»]$/u.test(s)&&!s.includes('</'));assert.ok(used.length>25,String(used.length));assert.deepEqual(used.filter(k=>!EN[k]),[]);
});
await browser.close();console.log(`PASS envío al TPV (pantalla) · ${n}/${n}`);
