import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 await press('Ver lista');await press('Limón');
 assert.equal(await p.getByRole('status').innerText(),'Sigue investigando');
 await press('Ajo');await shot('resuelto');
 await press('Ver en la carta');assert.equal(await p.evaluate(()=>aviso.experience),'EX07');
 await press('Reiniciar');assert.equal(await p.locator('.board li').count(),3);
});
