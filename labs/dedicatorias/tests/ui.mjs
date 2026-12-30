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
 assert.ok(await p.getByRole('button',{name:'Vista previa'}).isDisabled());
 await heart();await p.locator('textarea').fill('¡Por muchas sobremesas más!');
 await press('Vista previa');await shot('previa');
 assert.ok(await p.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,900,450).data.some(x=>x)));
 const boxConsent=p.getByRole('checkbox');
 assert.equal(await boxConsent.isChecked(),false);
 assert.ok(await p.getByText('Dejarla en el libro').isDisabled());
 const [download]=await Promise.all([p.waitForEvent('download'),press('Guardar imagen')]);
 assert.equal(download.suggestedFilename(),'dedicatoria.png');
 const bytes=await (await import('node:fs/promises')).readFile(await download.path());
 assert.equal(bytes.readUInt32BE(0),0x89504e47);
 assert.equal(bytes.readUInt32BE(16),960);
 assert.equal(await p.evaluate(()=>window.aviso),undefined);
 await p.evaluate(()=>window.fallo=true);
 await boxConsent.press('Space');await press('Dejarla en el libro');
 await p.getByText(/No se pudo compartir/).waitFor();
 assert.deepEqual(await p.evaluate(()=>[aviso.ref.id,aviso.image.type,aviso.image instanceof Blob]),['ensayo','image/png',true]);
 await p.evaluate(()=>window.fallo=false);await press('Dejarla en el libro');
 await p.getByText('Solicitud recibida.').waitFor();
 // Volver sin cambiar nada no permite mandar la misma dos veces.
 await press('Editar');await press('Vista previa');
 await p.getByText('Solicitud recibida.').waitFor();
 assert.ok(await p.getByText('Dejarla en el libro').isDisabled());assert.ok(await boxConsent.isDisabled());
 await press('Editar');await press('Borrar');
 assert.equal(await p.locator('textarea').inputValue(),'');
 await press('Deshacer');
 assert.equal(await p.locator('textarea').inputValue(),'¡Por muchas sobremesas más!');
 await press('Vista previa');
 assert.ok(await p.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,900,450).data.some(x=>x)));
 assert.equal(await boxConsent.isChecked(),false);
});
