import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 for(let i=0;i<2;i++){
   await press('Descubrir premio');await shot('premio');await press('Ver en la carta');
   assert.deepEqual(await p.evaluate(()=>aviso.ids),['tarta-queso']);
   if(!i)await press('Volver a ver');
 }
});
