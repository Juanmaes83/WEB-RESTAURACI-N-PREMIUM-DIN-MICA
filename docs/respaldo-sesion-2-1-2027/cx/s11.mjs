import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const {chromium}=createRequire(process.cwd()+'/x.js')('playwright');
const lab=await (await import(pathToFileURL(process.cwd()+'/labs/dedicatorias/tests/server.mjs'))).server();
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(5000);
await p.goto(lab.url);const ta=p.locator('textarea');await ta.waitFor();
await ta.fill('Gracias por una noche inolvidable en vuestra terraza, con toda la familia reunida por primera vez en mucho tiempo. Volveremos en primavera.');await p.getByRole('button',{name:'Vista previa'}).click();await p.waitForTimeout(400);
const [d]=await Promise.all([p.waitForEvent('download'),p.getByText('Guardar imagen').click()]);await d.saveAs(process.argv[2]);
await b.close();lab.close();process.exit(0)
