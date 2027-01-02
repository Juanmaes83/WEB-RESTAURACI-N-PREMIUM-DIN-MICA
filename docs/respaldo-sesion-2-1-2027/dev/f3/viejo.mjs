import {createRequire} from 'node:module';const pw=createRequire('/tmp/claude-0/s/483935404854/scratchpad/tools-wt/')('playwright');
const b=await pw.chromium.launch({args:['--host-resolver-rules=MAP * 127.0.0.1']});
await Promise.all([['off',false],['on',true]].map(async([k,l])=>{const p=await b.newPage({viewport:{width:1440,height:900}});await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:false}:a==='studio-legible-status'?{ok:true,enabled:l}:{ok:true,enabled:/-status$/.test(a),services:[]}})});
await p.goto('http://pr.test:4600/');await p.waitForTimeout(2500);
if(k==='on')console.log(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(x=>/^(EN|ES)$/.test(x.textContent.trim())).map(x=>x.outerHTML.slice(0,140))));
await p.evaluate(()=>document.querySelector('.studio-open').click());await p.waitForTimeout(6000);
console.log(k,await p.evaluate(()=>{const n=document.querySelector('.studio-nav'),a=document.querySelector('.snav-all'),r=e=>{const q=e.getBoundingClientRect();return [q.left,q.right,q.top,q.bottom].map(Math.round)};return JSON.stringify({nav:r(n),padre:a.parentElement.className,all:r(a),pos:getComputedStyle(a).position,ov:getComputedStyle(n).overflowX,padr:getComputedStyle(n).paddingRight,sw:n.scrollWidth,cw:n.clientWidth})}));
await p.screenshot({path:`/tmp/claude-0/s/483935404854/scratchpad/dev/f3/v-${k}.png`,clip:{x:0,y:0,width:1440,height:300}})}));process.exit(0)
