import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 assert.equal(await p.locator('.print').count(),4);
 assert.ok(await p.locator('.print').evaluateAll(cards=>cards.every(b=>b.scrollHeight<=b.clientHeight+1)));
 await press('Ampliar · Tortitas');await shot('foto');
 assert.equal(await p.locator('img').first().getAttribute('alt'),'Tortitas');
 await press('Ver en la carta');assert.equal(await p.evaluate(()=>aviso.experience),'EX08');
 await press('Volver al muro');
 assert.equal(await p.evaluate(()=>document.querySelector('#lab').firstElementChild.shadowRoot.activeElement?.getAttribute('aria-label')),'Ampliar · Tortitas','el foco vuelve a la foto');
 await p.evaluate(async()=>{
   cerrar();
   const {mount}=await import('/labs/muro-fotos/index.mjs');
   const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
   window.wall=n=>mount(document.querySelector('#lab'),{restaurantId:'A',title:{es:'Mi muro',en:'My wall'},
     photos:Array.from({length:n},(_,i)=>({...dishes[1],id:String(i),restaurantId:'A',status:'approved'}))});
   window.cerrar=wall(150);
 });
 assert.equal(await p.locator('.print img[loading=lazy]').count(),12);
 await press('Ver más');
 assert.equal(await p.locator('.print').count(),24);
 await p.evaluate(()=>{cerrar();window.cerrar=wall(2)});
 const fail=()=>p.locator('.print img').first().dispatchEvent('error');
 await fail();assert.equal(await p.locator('.print').count(),1);
 await fail();assert.equal(await p.locator('.print').count(),0);
 assert.equal(await p.locator('h1').innerText(),'Mi muro');
});
