import {createRequire} from 'node:module';const pw=createRequire(import.meta.url)('playwright');
const b=await pw.chromium.launch({args:['--host-resolver-rules=MAP revision.test 127.0.0.1']});
await Promise.all(['visit','seo-geo','motion'].map(async id=>{const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(`http://revision.test:4612/?abrir=studio&local=e5a13000-2712-4000-8000-00000000a11a&panel=${id}`,{waitUntil:'domcontentloaded',timeout:30000});
 await p.waitForFunction(()=>window.RestaurantStudioPalabras&&document.querySelector('#studio .studio-panel:not([hidden])'),null,{timeout:35000}).catch(()=>console.log(id,'NO CARGA'));await p.waitForTimeout(16000);
 console.log(id,'→',await p.evaluate(()=>[...document.querySelectorAll('#studio .studio-panel:not([hidden])')].map(x=>x.innerText.replace(/\n+/g,' | ').slice(0,240)).join(' || ')),err);await p.screenshot({path:`../f4/fotos/d18-${id}.png`})}));
await b.close()
