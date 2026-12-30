import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 await p.locator('section').evaluate(async app=>{
   const tap=()=>app.querySelector('.option').dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}));
   tap();await new Promise(r=>setTimeout(r,80));tap();
 });
 assert.ok(await p.getByText('Caliente',{exact:true}).isVisible());
 await press('Caliente');await press('Contundente');
 await shot('plato');
 assert.match(await p.locator('main').innerText(),/Justo lo que pedías/);
 await p.locator('[data-key=menu]').first().press('Enter');
 assert.deepEqual(await p.evaluate(()=>aviso.ids),['ramen-tonkotsu']);
 for(const choice of ['Empezar de nuevo','Dulce','Frío','Ligero'])await press(choice);
 assert.equal(await p.locator('.resultado').count(),3);assert.match(await p.locator('main').innerText(),/No es /);
 await press('Empezar de nuevo');
});
