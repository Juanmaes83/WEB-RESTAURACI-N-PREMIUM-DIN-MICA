import {chromium} from 'playwright';import {server} from '/tmp/claude-0/s/483935404854/scratchpad/codex-wt/labs/cuadrado-magico/tests/server.mjs';
const b=await chromium.launch(),A=await server();
for(const [w,h] of [[320,640],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(A.url);await p.fill('#num','1985');await p.press('#num','Enter');
const R=s=>p.evaluate(s=>{const r=[...document.querySelectorAll('*')].find(e=>e.shadowRoot).shadowRoot;return [...r.querySelectorAll(s)].map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.width),Math.round(q.height),Math.round(q.bottom),getComputedStyle(e).fontSize].join('/')})},s);
console.log(w,'lineas',(await R('.lines button')).slice(0,2),'sig',await R('[data-key=next]'),'marca',await R('.brand'));
const q=await p.locator('[data-key=next]').boundingBox();for(let i=0;i<3;i++){await p.mouse.click(q.x+q.width/2,q.y+10,{clickCount:i+1});await p.waitForTimeout(100)}console.log(await p.locator('.which').textContent());await p.close()}
await b.close();A.close()
// cuadrado latino
const L=['ABCD','CDAB','DCBA','BADC'].map(s=>[...s]);const li=[...L,...[0,1,2,3].map(c=>L.map(r=>r[c])),L.map((r,i)=>r[i]),L.map((r,i)=>r[3-i])];console.log('diez líneas completas',li.every(l=>new Set(l).size===4),li.length);
