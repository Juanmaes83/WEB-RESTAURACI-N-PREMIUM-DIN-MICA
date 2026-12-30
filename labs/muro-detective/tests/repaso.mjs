import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const engine=process.env.MOTOR==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
const dirs=['chef-mentalista','oraculo','numero-imposible','cuadrado-magico','plato-ideal','cartas-premios','muro-detective'];
try{
 for(const [i,dir] of dirs.entries()){
   const lab=await (await import('../../'+dir+'/tests/server.mjs')).server();
   const p=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'});
   p.setDefaultTimeout(5000);
   try{
     await p.goto(lab.url);
     await p.locator('h1').waitFor();
     for(const lang of ['es','en']){
       const report=await p.evaluate(async({i,dir,lang})=>{
         const host=document.querySelector('#lab');
         host.replaceChildren();
         const {revisarCarta}=await import('/labs/comun/conexion.mjs');
         const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
         const path=['chef','oracle','portal','square'][i]||'index';
         const mod=await import('/labs/'+dir+'/'+path+'.mjs');
         const mount=mod[['mountChef','mountOracle','mountPortal','mountSquare'][i]||'mount'];
         const long='Arroz '+('meloso '.repeat(12)).trimEnd()+'!';
         const menu=dishes.map((d,j)=>({...d,es:j?d.es:long,en:j?d.en:long,image:j===0?null:dishes[1].image,allergens:[{es:'leche',en:'milk'}]}));
         const bad=[{available:false},menu[1],{id:'y'},{id:'z',es:'z',en:'z',image:'javascript:1'}];
         const check=revisarCarta([...menu,...bad],{min:21});
         let failed=false;
         try{mount(host,i===5?null:{menu:[],modo:'menu'})}catch{failed=true}
         if(!failed||host.children.length)throw Error('Restos EX'+(i+1));
         const opts={lang,menu,restaurantId:'A',prediccion:menu[0].id,
           puzzle:{caso:'ajo',confirmado:true,dishId:menu[0].id},
           receipt:{authorized:true,id:'1',restaurantId:'A',prize:{es:long,en:long,dishId:menu[0].id}}};
         if(i===1||i===3){
           opts.modo='menu';
           const n=i===1?1:4;
           opts.grupos=Array.from({length:i===1?3:4},(_,j)=>({es:'Grupo',en:'Group',items:menu.slice(j*n,j*n+n)}));
         }
         const close=mount(host,opts);
         const root=host.firstChild.shadowRoot;
         while(!root.querySelector('link').sheet||root.querySelector('section').hidden||getComputedStyle(root.querySelector('section')).isolation!=='isolate')await new Promise(r=>requestAnimationFrame(r));
         await document.fonts.ready;
         const click=q=>root.querySelector(q).click();
         const verify=()=>{
           for(const b of root.querySelectorAll('button')){
             if(b.scrollWidth>b.clientWidth+1&&!b.closest('.foods'))throw Error('Desborde '+b.textContent);
             const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);
             for(let n=walker.nextNode();n;n=walker.nextNode()){
               for(const m of n.data.matchAll(/\S+/g)){
                 const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);
                 if(new Set([...r.getClientRects()].map(rect=>rect.top)).size>1)throw Error('Palabra partida '+m[0]);
               }
             }
           }
         };
         verify();
         if(i===0){
           click('[data-action=start]');click('[data-action=ready]');
           for(let k=0;k<4&&root.querySelector('.grid');k++)
             click('[data-action='+(root.querySelector('.grid').textContent.includes(long)?'yes':'no')+']');
         }
         if(i===1)for(let k=0;k<3;k++){click('[data-key=pick]');click('[data-key=reveal]')}
         if(i===2){root.querySelector('input').value='123';click('[data-key=start]');for(let k=0;k<4;k++)click('[data-key=next]')}
         if(i===4)for(let k=0;k<3;k++)root.querySelectorAll('.option')[2].click();
         if(i===5)click('.foil');
         if(i===6)[...root.querySelectorAll('button')].find(b=>b.textContent===(lang==='es'?'Ajo':'Garlic')).click();
         verify();
         const result=[check.platos.length,check.puedeMontar,check.apartados.map(d=>d.motivo),long.length,
           root.textContent.includes(long),root.textContent.includes(lang==='es'?'leche':'milk'),document.documentElement.scrollWidth];
         close();return result;
       },{i,dir,lang});
       assert.deepEqual(report,[21,true,['agotado','repetido','sin nombre','foto no válida'],90,true,true,320],dir+' '+lang+' '+JSON.stringify(report));
     }
     console.log(dir,'OK');
   }finally{await p.close();lab.close()}
 }
}finally{await browser.close()}
