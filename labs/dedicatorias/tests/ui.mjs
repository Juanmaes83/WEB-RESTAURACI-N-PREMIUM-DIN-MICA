import assert from 'node:assert/strict';
import {recorrer} from '../../comun/tests/ui.mjs';
import {server} from './server.mjs';
await recorrer(server,async(p,press,shot)=>{
 const box=await p.locator('canvas').boundingBox();
 async function heart(){
   for(let i=0;i<=60;i++){
     const a=i*Math.PI/30;
     await p.mouse.move(box.x+box.width*(.5+.18*Math.sin(a)**3),box.y+box.height*(.5-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/45));
     if(!i)await p.mouse.down();
   }
   await p.mouse.up();
 }
 await heart();await press('Deshacer');
 assert.ok(await p.getByText('Vista previa').isDisabled());
 await heart();await p.locator('textarea').fill('¡Por muchas sobremesas más!');
 await press('Vista previa');await shot('previa');
 assert.ok(await p.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,900,450).data.some(x=>x)));
 await press('Editar');await press('Borrar');
 assert.equal(await p.locator('textarea').inputValue(),'');
});
