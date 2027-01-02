import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const {chromium}=createRequire(process.cwd()+'/x.js')('playwright');const W=pathToFileURL(process.cwd()).href;
const {poster}=await import(W+'/labs/campanas-eventos/engine.mjs');
const fiesta={id:'f',es:'a',en:'a',zona:'Europe/Madrid',fecha:'2030-07-13T20:00:00Z',programa:[],ids:[],estado:'proximo'};
console.log('fiesta 22:00, a las 00:30:',poster(fiesta,new Date('2030-07-13T22:30:00Z')).state,'| a las 20:00 del dia anterior, estado hoy:',poster({...fiesta,estado:'hoy'},new Date('2030-07-12T18:00:00Z')).state);
const b=await chromium.launch();
async function con(lab,f){const l=await (await import(W+'/labs/'+lab+'/tests/server.mjs')).server();const p=await b.newPage({viewport:{width:320,height:640}});p.setDefaultTimeout(5000);await p.goto(l.url);await p.locator('h1').first().waitFor();try{console.log(lab,JSON.stringify(await p.evaluate(f)))}finally{await p.close();l.close()}}
await con('campanas-eventos',async()=>{const {mount}=await import('/labs/campanas-eventos/index.mjs');const {dishes}=await import('/labs/chef-mentalista/menu.mjs');const o={};
 const ev={id:'f',es:'Fiesta',en:'Party',zona:'Europe/Madrid',fecha:'2030-07-13T20:00:00Z',programa:[],ids:[],estado:'proximo'};
 for(const [k,e] of [['sinPlatos',ev],['conPlato',{...ev,ids:[dishes[0].id]}]]){const h=document.createElement('div');document.body.append(h);let av;mount(h,{menu:dishes,event:e,now:new Date('2030-07-01'),actions:[{id:'reservar',es:'Reservar',en:'Book'}],onAction:x=>{av=x}});const bt=[...h.firstElementChild.shadowRoot.querySelectorAll('button')];const r=bt.find(x=>x.textContent==='Reservar');r?.click();await new Promise(r=>setTimeout(r,50));o[k]={botones:bt.map(x=>x.textContent),aviso:av??null}}
 return o});
await con('muro-fotos',async()=>{const {mount}=await import('/labs/muro-fotos/index.mjs');const h=document.createElement('div');document.body.append(h);
 mount(h,{menu:[],restaurantId:'A',photos:Array.from({length:150},(_,i)=>({restaurantId:'A',status:'approved',es:'f'+i,en:'f'+i,image:i?location.origin+'/x'+i+'.webp':location.origin+'/rota.webp'}))});
 const r=h.firstElementChild.shadowRoot;const n=r.querySelectorAll('.print').length,imgs=r.querySelectorAll('img'),lazy=imgs[0]?.loading;await new Promise(r=>setTimeout(r,1500));return {fotos:n,lazy,quedanImg:r.querySelectorAll('img').length,marcos:r.querySelectorAll('.print').length}});
await con('cartas-premios',async()=>{const {mount}=await import('/labs/cartas-premios/index.mjs');const o={};for(const m of [null,undefined,[]]){const h=document.createElement('div');document.body.append(h);try{mount(h,{menu:m,restaurantId:'A',receipt:{id:'x',authorized:true,restaurantId:'A',prize:{es:'Café gratis',en:'Free coffee',dishId:'q'}}});o[String(m)]='ok'}catch(e){o[String(m)]=e.message}}return o});
await b.close();process.exit(0)
