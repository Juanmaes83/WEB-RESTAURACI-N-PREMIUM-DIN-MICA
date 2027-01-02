import {createRequire} from 'node:module';const {chromium}=createRequire('/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/x.js')('playwright');import fs from 'node:fs';
const [,,w='390',tag='a',...solo]=process.argv,H='http://revision.test:4613',R='e5a13000-2712-4000-8000-00000000a11a',svg='data:image/svg+xml;base64,'+fs.readFileSync(new URL('logo-a.svg',import.meta.url)).toString('base64');
export const L={marea:{name:'Marea Baja',accent:'#0f6e8c',ink:'#0b1d2a',paper:'#eef4f2',font:'Playfair Display',tone:'claro',logo:H+'/logo-a.svg'},brasa:{name:'La Brasa de Tomás',accent:'#d1431f',ink:'#1a0f0a',paper:'#f3e6d3',font:'Bebas Neue',tone:'oscuro',logo:null},huerta:{name:'Huerta de Lola',accent:'#f2c230',ink:'#1f2a18',paper:'#f7f1df',font:'Caveat',tone:'claro',logo:null}};
const P={reservar:'n=Casa',espera:'n=Casa',cuenta:'',opinion:'n=Casa',seguimiento:'pedido=AAAA',sumiller:'','tu-fiesta':''};
const b=await chromium.launch({args:['--host-resolver-rules=MAP revision.test 127.0.0.1']});
const out=process.env.OUT||'fotos';fs.mkdirSync(out,{recursive:true});
await Promise.all(Object.entries(L).map(async([k,m])=>{const c=await b.newContext({viewport:{width:+w,height:844}}),p=await c.newPage();p.on('pageerror',e=>console.log(k,'ERROR',e.message));
  await p.route('**/logo-a.svg',r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(new URL('logo-a.svg',import.meta.url))}));
  await p.route('**/api/quotes',r=>(r.request().postDataJSON()||{}).action==='marca-status'?r.fulfill({json:{ok:true,enabled:true,brand:m}}):r.continue());
  for(const [f,q] of Object.entries(P)){if(solo.length&&!solo.includes(f))continue;await p.goto(`${H}/${f}.html?r=${R}&${q}`,{waitUntil:'load'});await p.waitForSelector('html[data-marca=on]',{state:'attached',timeout:8000}).catch(()=>console.log(k,f,'sin marca'));await p.waitForTimeout(1500);
    await p.screenshot({path:`${out}/${tag}-${f}-${k}.png`})}
  await c.close()}));await b.close();
