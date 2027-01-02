import {chromium} from 'playwright';import {server} from '/tmp/claude-0/s/483935404854/scratchpad/codex-wt/labs/oraculo/tests/server.mjs';
const b=await chromium.launch(),B=await server();const p=await b.newPage();await p.route('**/oracle.css',async r=>{await new Promise(k=>setTimeout(k,600));r.continue()});await p.goto(B.url);await p.locator('[data-key=pick]').first().waitFor({state:'attached'});
await p.locator('[data-key=pick]').first().press('Enter');await p.waitForTimeout(900);console.log('tecla antes de cargar el estilo: elegida',await p.locator('[data-key=pick][aria-pressed=true]').count());
await p.locator('[data-key=pick]').first().press('Enter');console.log('después:',await p.locator('[data-key=pick][aria-pressed=true]').count());await b.close();process.exit()
