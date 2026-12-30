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
});
