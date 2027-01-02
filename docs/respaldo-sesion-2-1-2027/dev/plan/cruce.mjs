import fs from 'node:fs';import {execSync} from 'node:child_process';
const s=fs.readFileSync('../dev/plan/datos.js','utf8'),{S}=new Function(s+';return {S}')();
const inv=JSON.parse(fs.readFileSync('../dev/aud/inventario.json')),k58=new Set(inv.map(i=>i.k));
const src=fs.readdirSync('.').filter(f=>/\.(js|mjs|html)$/.test(f));const pos={};
for(const f of src){const t=fs.readFileSync(f,'utf8');for(const m of t.matchAll(/dataset\.panel\s*=\s*['"]([\w-]+)['"]|data-panel=\\?["']?([\w-]+)|\bTAB\s*=\s*['"]([\w-]+)['"]/g)){const k=m[1]||m[2]||m[3];(pos[k]??=new Set()).add(f)}}
console.log('58?',k58.size,'mapa',S.length);
console.log('EN CÓDIGO Y NO EN LAS 58:');for(const k in pos)if(!k58.has(k))console.log('  ',k,[...pos[k]].join(' '));
console.log('EN LAS 58 Y NO HALLADAS POR TEXTO:',[...k58].filter(k=>!pos[k]).join(' '));
const studio=src.filter(f=>/studio|class4-runtime|index|app-v4/.test(f)&&!/^studio-movil/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n')+fs.readFileSync('restaurant-operations.js','utf8');
console.log('PÁGINAS sin enlace desde el Studio:',fs.readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='index.html'&&!studio.includes(f)&&!studio.includes(f.replace('.html','')+"'")).join(' '));
