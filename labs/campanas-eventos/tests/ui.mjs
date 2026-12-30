import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 assert.match(await p.locator('time').innerText(),/21:00/);
 assert.ok(await p.locator('[data-key=menu]').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight));
 await press('Ver en la carta');
 assert.deepEqual(await p.evaluate(()=>aviso.ids),['burrata-tomate','tarta-queso']);
 assert.deepEqual(await p.evaluate(()=>aviso.ref),{tipo:'evento',id:'noche'});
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
 await p.evaluate(async()=>{
   const {mount}=await import('/labs/campanas-eventos/index.mjs');
   const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
   window.showEvent=estado=>{
     cerrar();
     window.cerrar=mount(document.querySelector('#lab'),{event:{id:'solo',es:'Jazz',en:'Jazz',image:dishes[0].image,zona:'Europe/Madrid',fecha:'2030-07-14T19:00Z',estado,ids:[],programa:[]},
       now:new Date('2030-07-14T22:30Z'),eventActions:[{id:'reserva',es:'Reservar',en:'Reserve'},{id:'espera',es:'Avisadme',en:'Notify me',siCompleto:true}],onAction:e=>window.aviso=e});
   };
   showEvent('proximo');
 });
 await p.getByText('Ahora').waitFor();
 await press('Reservar');
 assert.deepEqual(await p.evaluate(()=>aviso),{experience:'EX12',action:'reserva',ids:[],ref:{tipo:'evento',id:'solo'}});
 assert.ok(!(await p.locator('article').innerText()).includes('Europe/'));
 await shot('evento');
 await p.evaluate(()=>showEvent('completo'));
 await press('Avisadme');
 assert.equal(await p.locator('article button').count(),1);
 await p.evaluate(()=>showEvent('terminado'));
 await p.getByText('Terminado').waitFor();
 assert.equal(await p.locator('article button').count(),0);
});
