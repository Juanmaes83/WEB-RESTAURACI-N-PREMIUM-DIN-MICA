/* FS14 · «Mi cuenta» (cuenta.html) en Chrome con Supabase y /api/orders simulados. node tests/customer-account-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
const RID='11111111-2222-4333-8444-555555555555';
const ME={club:{balance:236,valueMinor:1000,redeem:{points:100,valueMinor:500},moves:[]},profile:{name:'Cliente',email:'cliente@example.invalid',phone:''},consents:{},saved:[],orders:[{ref:'R-7K2',totalMinor:2900,currency:'EUR',at:'2026-12-16T20:00:00Z'}]};
async function open(hash=''){
  const page=await browser.newPage({viewport:{width:390,height:844}});const calls=[];
  page.on('dialog',d=>d.accept('BORRAR'));
  await page.route('https://t/**',async r=>{
    const u=new URL(r.request().url());const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/api/quotes')return J({ok:true,enabled:false});
    if(u.pathname==='/api/restaurant-preview-config')return J({url:'https://t/sb',key:'sb_publishable_x'});
    if(u.pathname==='/sb/auth/v1/otp'){calls.push({otp:JSON.parse(r.request().postData())});return J({})}
    if(u.pathname==='/api/orders'){const b=JSON.parse(r.request().postData());calls.push({auth:r.request().headers().authorization,...b});
      if(b.action==='me-update'){Object.assign(ME.profile,b.patch.name!==undefined?{name:b.patch.name}:{});if(b.patch.consents)Object.assign(ME.consents,b.patch.consents);return J({ok:true,me:ME})}
      if(b.action==='me-export')return J({ok:true,export:ME});
      if(b.action==='me-erase')return J({ok:true});
      return J({ok:true,me:ME})}
    const f=await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f});
  });
  await page.goto('https://t/cuenta.html?r='+RID+hash);return {page,calls};
}
await ok('sin sesión: pide el correo y envía el enlace de Supabase de vuelta a esta página',async()=>{
  const {page,calls}=await open();
  await page.locator('#acc-email').fill('cliente@example.invalid');await page.getByRole('button',{name:'Enviarme el enlace'}).click();
  await page.getByText('Revisa tu correo').waitFor();
  assert.equal(calls[0].otp.email,'cliente@example.invalid');assert.equal(calls[0].otp.options.emailRedirectTo,'https://t/cuenta.html?r='+RID);
  await page.close();
});
await ok('vuelta del enlace: entra, enseña pedidos, guarda datos y permisos uno a uno; el token no queda en el URL',async()=>{
  const {page,calls}=await open('#access_token=tok-ficticio&type=magiclink');
  await page.getByText('R-7K2').waitFor();
  assert.match(await page.locator('[data-club]').innerText(),/236 puntos · equivalen a 10,00/);
  assert.equal(new URL(page.url()).hash,'');assert.equal(calls[0].action,'me-enter');assert.equal(calls[0].auth,'Bearer tok-ficticio');
  await page.locator('#acc-name').fill('Cliente Ficticio');await page.getByRole('button',{name:'Guardar cambios'}).click();
  await page.getByText('Datos guardados.').waitFor();
  await page.locator('[data-consent="marketing-email"]').check();await page.getByText('Permiso guardado.').waitFor();
  assert.deepEqual(calls.at(-1).patch,{consents:{'marketing-email':true}});
  assert.equal(await page.locator('[data-consent="marketing-whatsapp"]').isChecked(),false);
  await page.close();
});
await ok('descargar mis datos, borrar con confirmación y cerrar sesión sin dejar nada',async()=>{
  const {page,calls}=await open('#access_token=tok-ficticio');
  await page.getByText('R-7K2').waitFor();
  const [dl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Descargar mis datos'}).click()]);
  assert.equal(dl.suggestedFilename(),'mis-datos.json');
  await page.getByRole('button',{name:'Borrar mi cuenta'}).click();await page.getByText('Cuenta borrada.').waitFor();
  assert.equal(calls.find(c=>c.action==='me-erase').confirm,'BORRAR');
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('rs-customer-session')),null);
  await page.locator('#acc-email').waitFor();
  await page.close();
});
await browser.close();
console.log(`PASS FS14 · «Mi cuenta» en Chrome · ${n}/${n}`);
