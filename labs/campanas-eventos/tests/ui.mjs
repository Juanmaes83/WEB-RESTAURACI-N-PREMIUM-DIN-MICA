import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 assert.match(await p.locator('time').innerText(),/21:00/);
 assert.ok(await p.locator('[data-key=menu]').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight));
 await press('Ver en la carta');
 assert.deepEqual(await p.evaluate(()=>aviso.ids),['burrata-tomate','tarta-queso']);
 await shot('carta');
 await p.evaluate(async()=>{
   cerrar();
   const {mount}=await import('/labs/campanas-eventos/index.mjs');
   const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
   window.cerrar=mount(document.querySelector('#lab'),{menu:dishes,event:{id:'b',es:'Jazz',en:'Jazz',zona:'UTC',fecha:'2030-07-14T19:00Z',estado:'completo',ids:[dishes[0].id],programa:[]},
    now:new Date('2030-07-01'),actions:[{id:'ver',es:'Ver',en:'View'}],onAction:()=>{}});
 });
 await p.getByText('Completo').waitFor();
 assert.equal(await p.locator('[data-key=menu]').count(),0);
});
