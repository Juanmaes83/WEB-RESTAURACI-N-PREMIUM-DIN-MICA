import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const {chromium}=createRequire(process.cwd()+'/x.js')('playwright');
const lab=await (await import(pathToFileURL(process.cwd()+'/labs/dedicatorias/tests/server.mjs'))).server();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:320,height:640}});p.setDefaultTimeout(5000);
await p.goto(lab.url);const ta=p.locator('textarea');await ta.waitFor();
await ta.fill('a'.repeat(180));await p.getByText('Vista previa').click();await p.waitForTimeout(400);
console.log('ancho palabra larga',await p.evaluate(()=>document.documentElement.scrollWidth),await p.locator('.message').evaluate(e=>[e.scrollWidth,e.clientWidth]));
await p.getByText('Editar').click();await p.waitForTimeout(400);
const c=await p.locator('canvas').boundingBox();await p.mouse.move(c.x+20,c.y+20);await p.mouse.down();await p.mouse.move(c.x+90,c.y+60);await p.mouse.up();
await p.getByText('English').click();await p.waitForTimeout(400);
console.log('cambio idioma conserva',(await ta.inputValue()).length,await p.getByText('Undo').isEnabled());
await p.getByText('Clear').click();await p.waitForTimeout(300);console.log('tras borrar, deshacer activo',await p.getByText('Undo').isEnabled(),(await ta.inputValue()).length);
await b.close();lab.close();process.exit(0)
