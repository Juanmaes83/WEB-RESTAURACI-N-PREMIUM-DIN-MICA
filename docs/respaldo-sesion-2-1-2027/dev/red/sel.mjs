import {readFile} from 'node:fs/promises';import {pathToFileURL} from 'node:url';
const R='/tmp/claude-0/s/483935404854/scratchpad/red-wt/tests/';let s=await readFile(R+'publicar-redes-e2e.mjs','utf8');
const i=s.indexOf("if(part('datos')");const {writeFile,unlink}=await import('node:fs/promises');
await writeFile(R+'zz-sel.mjs',s.slice(0,i)+`
${s.match(/const subir=.*|const pintado=.*|const nueva=async.*/g).filter(l=>!s.slice(0,i).includes(l)).join('\n')}
const p=await abre({w:390,h:844});await nueva(p);await pintado(p);const l=q(p,'sitio');await l.scrollIntoViewIfNeeded();console.log(await p.locator(Q+' select').evaluateAll(L=>L.map(x=>[x.dataset.prs,x.offsetHeight,getComputedStyle(x).appearance])));await p.screenshot({path:'/tmp/claude-0/s/483935404854/scratchpad/dev/red/sel.png'});await br.close();server.close();`);
try{await import(pathToFileURL(R+'zz-sel.mjs').href)}finally{await unlink(R+'zz-sel.mjs')}
