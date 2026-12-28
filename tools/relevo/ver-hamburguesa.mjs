/* node tools/relevo/ver-hamburguesa.mjs "<?consulta>" <nombre> <ancho> <alto> "0,.5,1" · fotos de la página en esos puntos del scroll, en fotos/ */
import {startServer} from '../../tests/static-server.mjs';import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
const [,,q='',tag='a',w='1440',h='810',ps='0,.1,.17,.22,.3,.45,.62,.74,.8,.88,1']=process.argv;const {url,server}=await startServer(0),b=await chromium.launch();
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('ERR',e.message));await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:true}}));await p.goto(url.replace(/\/$/,'')+'/hamburguesa-ensayo.html'+q);
await p.waitForFunction(()=>window.hamburguesa?.state().entera,null,{timeout:40000}).catch(()=>console.log('no entera'));await p.waitForTimeout(3500);
for(const x of ps.split(',')){await p.evaluate(x=>hamburguesa.ir(+x,false),x);await p.waitForTimeout(700);await p.screenshot({path:`fotos/${tag}-${x}.jpg`,type:'jpeg',quality:80})}
const s=await p.evaluate(()=>hamburguesa.state());console.log(JSON.stringify([s.capas,s.falla,s.acto,s.simple,s.guion.largo]));await b.close();server.close()
