import {createRequire} from 'node:module';const pw=createRequire(import.meta.url)('playwright');
const {startServer}=await import(process.argv[2]+'/tests/static-server.mjs');
const {url,server}=await startServer(0),port=new URL(url).port;const b=await pw.chromium.launch({args:['--host-resolver-rules=MAP pr.test 127.0.0.1']});
await Promise.all(['visit','seo-geo','motion'].map(async id=>{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();
 await p.route('**/api/**',r=>{const a=JSON.parse(r.request().postData()||'{}').action||'';r.fulfill({json:{ok:true,enabled:/^studio-(orden|legible|palabras)-status$/.test(a),menu:'zonas',textos:'claros'}})});
 await p.goto(`http://pr.test:${port}/?abrir=studio&local=e5a13000-2712-4000-8000-00000000a11a&panel=${id}`,{waitUntil:'domcontentloaded',timeout:30000});
 await p.waitForFunction(()=>window.RestaurantStudioPalabras&&window.RestaurantStudioOrden,null,{timeout:30000}).catch(()=>console.log(id,'NO CARGA'));await p.waitForTimeout(4000);
 console.log(id,'→',(await p.evaluate(()=>(document.querySelector('#studio')?.innerText||'').split('\n').filter(Boolean).slice(8,20).join(' | '))).slice(0,260));}));
await b.close();server.close();process.exit(0)
