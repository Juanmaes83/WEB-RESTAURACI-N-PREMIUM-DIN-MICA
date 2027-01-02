import {createRequire} from 'node:module';import {startServer} from '../sel-wt/tests/static-server.mjs';
const pw=createRequire('/tmp/claude-0/s/483935404854/scratchpad/sel-wt/tests/x.mjs')('playwright');const {url,server}=await startServer(0),B=url.replace(/\/$/,''),br=await pw.chromium.launch();
const c=await br.newContext({viewport:{width:700,height:900},deviceScaleFactor:2}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,enabled:true})}));await p.goto(B+'/sellos-ensayo.html?sellos=7&meta=8');await p.waitForSelector('html[data-sellos=awake]');await p.waitForTimeout(600);
await p.click('text=Enseñar mi código');await p.waitForSelector('.se-qr svg');await p.locator('.se').screenshot({path:'/tmp/claude-0/s/483935404854/scratchpad/dev/sel-zoom.png'});
await br.close();server.close();
