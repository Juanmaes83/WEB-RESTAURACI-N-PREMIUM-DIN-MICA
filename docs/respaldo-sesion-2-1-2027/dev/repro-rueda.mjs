/* ¿un golpe que llega justo al encajar se guarda y pasa de plato? */
import {createRequire} from 'node:module';const R=process.argv[2];const {startServer}=await import(R+'/tests/static-server.mjs');
const pw=createRequire(import.meta.url)('playwright');const {url,server}=await startServer(0);const br=await pw.chromium.launch();
for(const extra of [false,true]){const p=await br.newPage({viewport:{width:1280,height:760}});await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:true}}));await p.goto(url.replace(/\/$/,'')+'/carta-pantalla-ensayo.html');await p.waitForFunction(()=>window.cartaPantalla);await p.mouse.move(500,400);
for(let k=0;k<12&&!(await p.evaluate(()=>cartaPantalla.state().alineada));k++){await p.mouse.wheel(0,160);await p.waitForFunction(()=>cartaPantalla.state().alineada,null,{timeout:1000,polling:'raf'}).catch(()=>{})}
if(extra)await p.mouse.wheel(0,160);const i0=await p.evaluate(()=>cartaPantalla.state().i);await p.waitForTimeout(1700);const i1=await p.evaluate(()=>cartaPantalla.state().i);await p.mouse.wheel(0,120);await p.waitForTimeout(1800);console.log({golpeTardio:extra,alEncajar:i0,trasEsperar:i1,trasUnGolpe:await p.evaluate(()=>cartaPantalla.state().i)});await p.close()}
await br.close();server.close();process.exit(0)
