import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 for(let i=0;i<2;i++){
   await press('Descubrir resultado');await shot('premio');await press('Enseñar mi código');
   assert.deepEqual(await p.evaluate(()=>aviso.ids),['ensayo']);
   if(!i)await press('Volver a ver');
 }
});
