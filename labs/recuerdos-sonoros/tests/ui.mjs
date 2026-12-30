import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 await press('Escuchar');await p.getByText('Pausar').waitFor();
 await p.locator('audio').evaluate(a=>window.prev=a);
 await press('Otro recuerdo');await shot('silencio');
 assert.equal(await p.locator('audio').count(),0);
 assert.ok(await p.evaluate(()=>prev.paused));
 await p.evaluate(()=>{cerrar.remove('tortitas');cerrar.remove('ramen-tonkotsu')});
 assert.equal(await p.locator('figure').count(),0);
 await p.evaluate(async()=>{
   cerrar();
   const {mount}=await import('/labs/recuerdos-sonoros/index.mjs');
   const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
   const memories=dishes.slice(0,3).map((d,i)=>({...d,id:String(i+1),restaurantId:'A',consent:true,place:'Sevilla',capturedAt:'2026-03-0'+(3-i)+'T18:00:00Z',track:'terraza'}));
   window.cerrar=mount(document.querySelector('#lab'),{restaurantId:'A',memories,title:{es:'Mis noches',en:'My nights'}});
 });
 await press('Otro recuerdo');await press('Escuchar');await p.getByText('Pausar').waitFor();
 await p.locator('audio').evaluate(a=>{window.prev=a;cerrar.remove('3')});
 assert.ok(await p.locator('audio').evaluate(a=>a===prev&&!a.paused));
 assert.equal(await p.locator('figcaption').innerText(),'Tortitas');
 await p.evaluate(()=>cerrar.remove('2'));
 assert.ok(await p.evaluate(()=>prev.paused));
 assert.equal(await p.locator('figcaption').innerText(),'Ramen');
 await p.evaluate(()=>cerrar.remove('1'));
 assert.equal(await p.locator('figure').count(),0);
 assert.equal(await p.locator('h1').innerText(),'Mis noches');
});
