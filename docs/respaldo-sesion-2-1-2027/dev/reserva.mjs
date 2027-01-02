import {createRequire} from 'node:module';import {chromium} from 'playwright';import {startServer} from '../cab-wt/tests/static-server.mjs';
const r=createRequire(process.cwd()+'/x.js'),model=r('./project-model.js'),A='11111111-2222-4333-8444-555555555555';
const {server,url}=await startServer(0),b=await chromium.launch();
for(const [n,cfg] of [['solo-nombre',{brand:{name:'Brasa Ficticia'}}],['con-url',{brand:{name:'Brasa Ficticia'},visit:{bookingUrl:'https://reservas.example/x',address:'Calle 1'}}],['con-telefono',{brand:{name:'Brasa Ficticia'},visit:{contact:'600 000 000'}}]]){
 const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('**/api/quotes',q=>q.fulfill({json:{ok:true,projectId:A,version:1,snapshot:model.normalize({config:cfg}),media:{}}}));
 await p.goto(url+'/?restaurantSite='+A);await p.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site');await p.waitForTimeout(2500);
 const vis=await p.evaluate(()=>[...document.querySelectorAll('.reserve-open')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()+'|'+e.className));
 await p.screenshot({path:`../dev/res-${n}-0.png`});
 const pop=p.waitForEvent('popup',{timeout:2500}).then(x=>x.url()).catch(()=>null);
 await p.evaluate(()=>[...document.querySelectorAll('.reserve-open')].find(e=>e.offsetParent)?.click());const u=await pop;await p.waitForTimeout(600);
 const d=await p.evaluate(()=>({open:[...document.querySelectorAll('dialog[open]')].map(x=>x.id+': '+x.innerText.slice(0,400)),url:location.href}));
 await p.screenshot({path:`../dev/res-${n}-1.png`});
 const heads=await p.evaluate(()=>[...document.querySelectorAll('main section')].filter(e=>e.offsetHeight).map(s=>(s.id||s.className)+' '+s.offsetHeight+' «'+s.innerText.replace(/\s+/g,' ').slice(0,110)+'»'));
 console.log('==',n,JSON.stringify(vis),'popup',u,JSON.stringify(d));console.log(heads.join('\n'));await p.close()}
await b.close();server.close();process.exit(0)
