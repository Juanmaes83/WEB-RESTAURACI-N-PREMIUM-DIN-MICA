import {readFileSync,writeFileSync} from 'node:fs';
const T='/tmp/claude-0/s/483935404854/scratchpad/pal-wt/tests/',s=readFileSync(T+'studio-palabras-e2e.mjs','utf8'),i=s.indexOf("for(const [w,h] of [[1440,900]");
writeFileSync(T+'zz-c.mjs',s.slice(0,i)+`
const LETRA=process.argv[2],p=await abre({w:320,h:800,ingles:true});if(LETRA!=='-')await p.addStyleTag({content:'#studio,#studio *{font-family:"'+LETRA+'"!important}'});
await p.evaluate(()=>RestaurantStudioOrden.va('casa'));await quieto(p);
for(const t of [0,1500,3000]){await p.waitForTimeout(t);console.log(LETRA,t,JSON.stringify(await p.evaluate(()=>{const s=document.querySelector('#studio-scroll'),R=s.getBoundingClientRect(),L=[...s.querySelectorAll('*')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().right>R.left+s.clientWidth+1).map(x=>x.tagName+'.'+x.className+' '+Math.round(x.getBoundingClientRect().right-R.left-s.clientWidth)+' «'+(x.innerText||'').slice(0,40)+'»');return {va:s.scrollWidth-s.clientWidth,L:L.slice(0,8)}})))}
if(LETRA==='-')await p.screenshot({path:'/tmp/claude-0/s/483935404854/scratchpad/dev/f4/fotos/casa.png'});process.exit(0)`);
