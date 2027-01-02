import {readFileSync as R,readdirSync} from 'node:fs';
const F=readdirSync('.').filter(f=>/\.(m?js|css|html)$/.test(f));
const g=s=>new RegExp('^'+s.replace(/[.]/g,'\\.').replace(/\*\*/g,'\0').replace(/\*/g,'[^/]*').replace(/\0/g,'.*')+'$');
const toca=F.filter(f=>/studio-nav|studio-panel|studio-scroll|#studio\b|getElementById\(['"]studio['"]\)/.test(R(f,'utf8')));console.log('tocan el Studio',toca.length);
for(const w of ['studio-orden','studio-legible','studio-palabras']){const y=R('.github/workflows/'+w+'.yml','utf8').match(/paths:\n([\s\S]*?)\n  workflow_dispatch/)[1].match(/'([^']+)'/g).map(x=>g(x.slice(1,-1)));const no=toca.filter(f=>!y.some(r=>r.test(f)));console.log(w,no.length,no.join(' '))}
