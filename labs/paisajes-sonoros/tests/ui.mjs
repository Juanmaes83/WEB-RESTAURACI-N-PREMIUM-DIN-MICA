import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 const audio=p.locator('audio');
 assert.ok(await audio.evaluate(a=>a.paused));
 await press('Escuchar');
 await p.getByText('Pausar').waitFor();
 await shot('sonando');
 await audio.evaluate(a=>{window.previous=a});
 /* «Pausar» sale al pedir el sonido; en un equipo lento tarda un poco en avanzar */
 await p.waitForFunction(()=>previous.currentTime>0,null,{timeout:15000});
 await press('English');assert.ok(await audio.evaluate(a=>a===previous&&a.loop&&!a.paused));
 assert.equal(await p.locator('.disc span').innerText(),'Terrace');await press('Español');
 await press('Salón');
 assert.ok(await p.evaluate(()=>previous.paused&&!previous.hasAttribute('src')));
 assert.ok(await audio.evaluate(a=>a.paused));
 await press('Escuchar');await press('Pausar');
});
