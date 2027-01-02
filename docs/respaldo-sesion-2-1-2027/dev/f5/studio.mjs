import {createRequire} from 'node:module';const {chromium}=createRequire('/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/x.js')('playwright');import fs from 'node:fs';
const H='http://revision.test:4613',b=await chromium.launch({args:['--host-resolver-rules=MAP revision.test 127.0.0.1']}),w=+(process.argv[2]||1440),k=process.argv[3]||'brasa',en=process.argv[4]==='en';
const L={marea:{name:'Marea Baja',accent:'#0f6e8c',ink:'#0b1d2a',paper:'#eef4f2',f:'Playfair Display',tone:'claro',logo:1},brasa:{name:'La Brasa de Tomás',accent:'#d1431f',ink:'#1a0f0a',paper:'#f3e6d3',f:'Bebas Neue',tone:'oscuro'},huerta:{name:'Huerta de Lola',accent:'#f2c230',ink:'#1f2a18',paper:'#f7f1df',f:'Caveat',tone:'claro'}}[k];
const c=await b.newContext({viewport:{width:w,height:1000}}),p=await c.newPage();p.on('pageerror',e=>console.log('ERROR',e.message));
await c.route('**/logo-a.svg',r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync('logo-a.svg')}));
await p.goto(H+'/',{waitUntil:'load'});await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick);
await p.evaluate(()=>document.querySelector('.studio-open').click());await p.waitForSelector('html[data-marca-studio=ready]',{state:'attached',timeout:20000});await p.waitForTimeout(2500);
if(en)await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='EN')?.click());
await p.evaluate(([L,H])=>{const C=RestaurantStudioConfig;for(const x of ['name','accent','ink','paper'])C.set('brand.'+x,L[x]);if(L.logo)C.set('media.logo',{type:'image',url:H+'/logo-a.svg'})},[L,H]);
await p.waitForFunction(()=>window.RestaurantStudioOrden);await p.evaluate(()=>RestaurantStudioOrden.va('marca'));p.setDefaultTimeout(9000);await p.waitForTimeout(700);
await p.evaluate(L=>{document.querySelector(`#marca-studio input[value="${L.f}"]`).click();document.querySelector(`#marca-studio input[value="${L.tone}"]`).click()},L);await p.waitForTimeout(900);
await p.evaluate(()=>document.getElementById('marca-studio').scrollIntoView());for(const i of [0,1]){await p.evaluate(i=>(i?document.querySelector('#marca-studio .mks-ver').closest('fieldset'):document.getElementById('marca-studio')).scrollIntoView(),i);await p.waitForTimeout(300);await p.screenshot({path:`fotos/st-${w}-${k}${en?'-en':''}-${i}.png`})}
const [m]=await Promise.all([c.waitForEvent('page'),p.click('[data-mks=manual]')]);await m.waitForLoadState();await m.waitForTimeout(600);
const html=await m.content();await m.setViewportSize({width:900,height:1250});await m.screenshot({path:`fotos/manual-${k}${en?'-en':''}.png`,fullPage:true});
await m.pdf({path:`fotos/manual-${k}.pdf`,preferCSSPageSize:true,printBackground:true});console.log(k,'cabe',await m.evaluate(()=>{const h=document.querySelector('.hoja'),r=h.getBoundingClientRect();return [h.scrollHeight,h.clientHeight,Math.max(...[...h.querySelectorAll('*')].map(e=>e.getBoundingClientRect().bottom-r.bottom)).toFixed(0)]}),await m.evaluate(()=>[...document.fonts].map(f=>f.family+' '+f.status)));
console.log(JSON.stringify(await p.evaluate(()=>[RestaurantStudioConfig.get('brand'),RestaurantStudioConfig.get('modules.brandKit')])));
await b.close();
