import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
export const H='http://revision.test:4611/',SB='https://laboratorio.supabase.co',R='e5a13000-2312-4000-8000-00000000ca5a',MARINA='e5a13000-2712-4000-8000-00000000a11a',AURORA='e5a13000-2712-4000-8000-0000000005fa';
export const launch=()=>chromium.launch({args:['--host-resolver-rules=MAP revision.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://revision.test:4611','--no-proxy-server','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
export async function open(b,{w=390,h,user,ctx={},movil}={}){
  const c=await b.newContext({viewport:{width:w,height:h||(w<900?844:800)},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1,locale:'es-ES',timezoneId:'Europe/Madrid',...ctx}),p=await c.newPage(),e=[],f=[];
  await c.route(SB+'/**',async r=>{const q=r.request(),C={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:C});
    const x=await fetch('http://127.0.0.1:4611/__sb'+q.url().slice(SB.length),{method:q.method(),headers:q.headers(),body:['GET','HEAD'].includes(q.method())?undefined:q.postDataBuffer()});return r.fulfill({status:x.status,headers:{...C,'content-type':x.headers.get('content-type')||''},body:Buffer.from(await x.arrayBuffer())})});
  await c.route(/^https:\/\/(?!laboratorio)/,r=>/fonts\.googleapis/.test(r.request().url())?r.fulfill({status:200,contentType:'text/css',body:''}):r.abort());
  p.on('pageerror',x=>e.push('ERR '+String(x).slice(0,220)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED/.test(m.text()))e.push('CON '+m.text().slice(0,220))});
  p.on('response',r=>{if(r.status()>=400)f.push(r.status()+' '+r.url().replace(H,'/').slice(0,130)+' '+((r.request().postData()||'').match(/"action":"[^"]*"/)||[''])[0])});
  return {c,p,e,f};
}
export async function login(p,mail='dueno@example.invalid'){await p.fill('dialog[open] input[name=email]',mail);await p.fill('dialog[open] input[name=password]','ensayo-1');await p.click('dialog[open] form button')}
