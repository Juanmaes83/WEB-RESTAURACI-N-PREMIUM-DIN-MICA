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
});
