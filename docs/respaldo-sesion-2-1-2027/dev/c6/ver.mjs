import {createRequire} from 'node:module';import {startServer} from '/tmp/claude-0/s/483935404854/scratchpad/jue-wt/tests/static-server.mjs';
const pw=createRequire('/tmp/claude-0/s/483935404854/scratchpad/jue-wt/tests/x.mjs')('playwright');const {url,server}=await startServer(0);const b=await pw.chromium.launch();
const O='/tmp/claude-0/s/483935404854/scratchpad/dev/c6/';
const go=async(q,name,f,w=390)=>{const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log(name,'ERR',e.message));await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{"ok":true,"enabled":true}'}));await p.goto(url+'/juegos-ensayo.html'+q);await p.waitForSelector('html[data-juegos=awake]',{timeout:15000});await p.waitForSelector('[data-ju=jugar],.ju-dice');await f?.(p);await p.waitForTimeout(400);await p.locator('.ju').screenshot({path:O+name+'-c.png'}).catch(e=>console.log(name,e.message));await p.locator('[data-juegos-local]').screenshot({path:O+name+'-l.png'});await p.close()};
const jug=async p=>{await p.check('[data-ju=acepto]');await p.click('[data-ju=jugar]')};
await Promise.all([go('?toca=p1','ruleta',async p=>{await jug(p);await p.waitForSelector('[data-ju=ya]');await p.click('[data-ju=ya]');await p.waitForSelector('[data-ju-mios]')}),
go('?juego=rasca&toca=p2','rasca',async p=>{await jug(p);await p.waitForSelector('[data-ju=ya]')}),
go('?juego=sorteo&hecho=1','sorteo'),]);
await b.close();server.close();process.exit(0)
