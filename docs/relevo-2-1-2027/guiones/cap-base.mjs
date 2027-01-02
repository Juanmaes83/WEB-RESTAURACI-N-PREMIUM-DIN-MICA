/* uso: PIEZA=carpeta node … tests/zz-v.mjs ; la lista viene de $LISTA (mjs con export default [[nombre,ruta,{w,h,...},async p=>{}]]) */
import {mkdir} from 'node:fs/promises';import * as pw from 'playwright';import {startServer} from './static-server.mjs';
const {lista}=await import(process.env.LISTA),{server,url}=await startServer(0),B=new URL(url).origin,D=`docs/capturas/${process.env.PIEZA}`;await mkdir(D,{recursive:true});
const br=await pw.chromium.launch();let mal=0;
await Promise.all([0,1,2].map(async k=>{for(let i=k;i<lista.length;i+=3){const [n,ruta,o={},f]=lista[i];const c=await br.newContext({viewport:{width:o.w||390,height:o.h||844},deviceScaleFactor:2,locale:'es-ES',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>{mal++;console.log('ERR',n,e.message)});
try{await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:true}}));await p.goto(B+ruta);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);if(f)await f(p);await p.waitForTimeout(400);await p.screenshot({path:`${D}/${n}.jpg`,type:'jpeg',quality:90,fullPage:!!o.full});console.log('ok',n)}catch(e){mal++;console.log('MAL',n,e.message.slice(0,300))}await c.close()}}));
await br.close();server.close();process.exit(mal?1:0);
