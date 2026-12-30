import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 for(const choice of ['Salado','Caliente','Contundente'])await press(choice);
 await shot('plato');
 await press('Ver en la carta');
 assert.deepEqual(await p.evaluate(()=>aviso.ids),['ramen-tonkotsu']);
 for(const choice of ['Empezar de nuevo','Dulce','Frío','Ligero'])await press(choice);
 assert.equal(await p.locator('h1').innerText(),'Sin coincidencias');
 await press('Empezar de nuevo');
});
