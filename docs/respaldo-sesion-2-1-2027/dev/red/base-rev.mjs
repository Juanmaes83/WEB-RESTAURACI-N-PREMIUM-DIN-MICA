import {createRequire} from 'node:module';import {startServer} from '../../rev-wt/tests/static-server.mjs';
export const pw=createRequire('/tmp/claude-0/s/483935404854/scratchpad/tools-wt/tests/x.mjs')('playwright');
export const {url,server}=await startServer(0);const port=new URL(url).port;
export const br=await pw.chromium.launch({executablePath:process.env.CHROME?'/usr/bin/google-chrome':undefined,args:['--no-sandbox','--host-resolver-rules=MAP pr.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://pr.test:'+port,'--autoplay-policy=no-user-gesture-required']});
export async function abre({w=1440,h=900,off=[],lang='',...o}={}){
  const c=await br.newContext({viewport:{width:w,height:h},acceptDownloads:true,...o}),p=await c.newPage();p.bad=[];p.on('pageerror',e=>p.bad.push(e.stack));p.on('console',m=>{if(m.type()==='error'&&!/404|favicon|ERR_/.test(m.text()))p.bad.push(m.text())});
  await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:off.includes(a)?{ok:true,enabled:false}:a==='studio-orden-status'?{ok:true,enabled:true,menu:'zonas'}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:/-status$/.test(a)}})});
  await p.goto(`http://pr.test:${port}/`);await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});
  if(lang)await p.evaluate(l=>{document.documentElement.dataset.locale=l;document.documentElement.lang=l},lang);
  await p.evaluate(()=>document.querySelector('.studio-open').click());await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo'&&(document.documentElement.dataset.publicarRedes||window.__sin),null,{timeout:40000}).catch(e=>console.log('NO LISTO',p.bad));return p}
export const F='/tmp/claude-0/s/483935404854/scratchpad/dev/red/fotos/';
export const fin=async()=>{await br.close();server.close()};
