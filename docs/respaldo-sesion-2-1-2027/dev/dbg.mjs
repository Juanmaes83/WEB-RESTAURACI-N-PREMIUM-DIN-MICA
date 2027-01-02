import {readFileSync} from 'node:fs';
let s=readFileSync('tests/carta-reacciona-e2e.mjs','utf8');
s=s.replace("await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo'&&document.documentElement.dataset.reaccionaStudio==='listo',null,{timeout:40000});","await p.waitForTimeout(12000);console.log(p.fallos,p.pedidas,await p.evaluate(()=>[document.documentElement.dataset.studioOrden,document.documentElement.dataset.reaccionaStudio,document.documentElement.dataset.cartaReacciona,!!document.querySelector('[data-ord-availability]'),!!document.querySelector('.rea-s'),document.querySelector('[data-ord-availability]')?.closest('#studio')?.id]));process.exit(0);");
(await import('node:fs')).writeFileSync('tests/_dbg.mjs',s);
