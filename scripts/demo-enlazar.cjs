/* Demo · SOLO rama demo/inversores-23-12: añade demo-volver.js a las páginas de la Preview al construirla.
   En Producción no hace nada, aunque llegara a ejecutarse. No cambia los archivos del repositorio. */
const fs=require('node:fs'),path=require('node:path');
if(process.env.VERCEL_ENV==='production')process.exit(0);
const root=process.argv[2]||'.',tag='<script src="./demo-volver.js" defer></script>';let n=0;
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='revision.html')){
  const p=path.join(root,f),s=fs.readFileSync(p,'utf8'),i=s.lastIndexOf('</body>');
  if(i<0||s.includes(tag))continue;
  fs.writeFileSync(p,s.slice(0,i)+tag+'\n'+s.slice(i));n++;
}
console.log(`demo: ${n} páginas con vuelta a la portada`);
