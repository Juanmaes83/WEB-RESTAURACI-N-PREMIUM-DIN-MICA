import {br,url,server} from './base.mjs';const port=new URL(url).port,e=[];
for(const [w,h] of [[1440,1000],[390,844]]){const p=await br.newPage({viewport:{width:w,height:h}});p.on('pageerror',x=>e.push(x.message));
await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:true,menu:'zonas'}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:/-status$/.test(a)}})});
await p.goto(`http://pr.test:${port}/?abrir=studio&local=e5a13000-2712-4000-8000-00000000a11a&panel=publicar-redes`);
await p.waitForSelector('#studio .prs table',{state:'visible',timeout:35000}).catch(()=>console.log('NO'));console.log(w,await p.evaluate(()=>[location.hash,document.querySelector('.sto-quien h2')?.textContent,RestaurantLocal?.id?.()]))}
console.log(e);await br.close();server.close();process.exit()
