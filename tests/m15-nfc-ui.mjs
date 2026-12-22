/* M15 · etiqueta NFC de mesa: graba la MISMA dirección fija que el QR (studio-qr.mjs).
     node tests/m15-nfc-ui.mjs
   Web NFC no existe en Chromium de escritorio: se simula NDEFReader para comprobar qué se graba y los
   mensajes; sin NDEFReader, el panel ofrece copiar la dirección. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {nfcWrite,printedUrl} from '../studio-qr.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',C='a1b2c3d4e5f60718',ORIGIN='https://casa.example';
const URL_=printedUrl(ORIGIN,C,R);

/* contrato en Node */
await ok('nfcWrite · sin Web NFC: unsupported, sin lanzar',async()=>assert.deepEqual(await nfcWrite(URL_,{NDEF:undefined}),{ok:false,reason:'unsupported'}));
await ok('nfcWrite · graba un único registro url con la dirección del QR',async()=>{
  const seen=[];class F{async write(m,o){seen.push([m,!!o.signal])}}
  assert.deepEqual(await nfcWrite(URL_,{NDEF:F}),{ok:true});
  assert.deepEqual(seen,[[{records:[{recordType:'url',data:URL_}]},true]]);
  assert.match(URL_,/^https:\/\/casa\.example\/q\.html\?c=a1b2c3d4e5f60718&r=11111111-/);
});
await ok('nfcWrite · permiso denegado, tiempo agotado y fallo se distinguen',async()=>{
  const mk=name=>class{async write(){const e=new Error(name);e.name=name;throw e}};
  assert.equal((await nfcWrite(URL_,{NDEF:mk('NotAllowedError')})).reason,'permission');
  assert.equal((await nfcWrite(URL_,{NDEF:mk('NetworkError')})).reason,'failed');
  class Slow{write(m,{signal}){return new Promise((_,no)=>signal.addEventListener('abort',()=>{const e=new Error('a');e.name='AbortError';no(e)}))}}
  assert.equal((await nfcWrite(URL_,{NDEF:Slow,timeoutMs:20})).reason,'timeout');
});

const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  async function panel({nfc}){
    const ctx=await browser.newContext({viewport:{width:390,height:844}});const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    if(nfc)await page.addInitScript(()=>{window.__nfc=[];window.NDEFReader=class{async write(m){
      if(window.__nfcFail){const e=new Error('x');e.name=window.__nfcFail;throw e}window.__nfc.push(m)}}});
    await page.goto(`${BASE}/q.html?c=bad&r=nope`);
    await page.evaluate(async ({R,C,ORIGIN})=>{
      const codes=[{code:C,label:'Mesa 4',destination:null,created_at:'2026-12-21T00:00:00Z'}];
      const request=async(path)=>{
        if(path.startsWith('/rest/v1/restaurant_qr_codes'))return codes;
        if(path.startsWith('/rest/v1/restaurant_qr_settings'))return [];
        if(path.startsWith('/rest/v1/restaurant_qr_scans'))return [];
        throw new Error('ruta '+path)};
      const p=document.createElement('div');document.body.replaceChildren(p);
      const m=await import('/studio-qr.mjs');m.mount(p,{request,projectId:R,origin:ORIGIN});
    },{R,C,ORIGIN});
    const box=page.locator('[data-qr-tables]');await box.locator('[data-qr-code]').waitFor();
    return {ctx,page,box,errors};
  }
  {
    const {ctx,page,box,errors}=await panel({nfc:true});
    await ok('panel con Web NFC · botón por mesa y aviso de que el destino vale para QR y NFC',async()=>{
      await box.getByRole('button',{name:'Grabar etiqueta NFC'}).waitFor();
      assert.match(await box.locator('[data-qr-nfc-note]').innerText(),/misma dirección/);
    });
    await ok('panel con Web NFC · graba la dirección fija de esa mesa y lo confirma',async()=>{
      await box.getByRole('button',{name:'Grabar etiqueta NFC'}).click();
      await box.getByText('Etiqueta de «Mesa 4» grabada: lleva al mismo sitio que su QR.').waitFor();
      assert.deepEqual(await page.evaluate(()=>window.__nfc),[{records:[{recordType:'url',data:URL_}]}]);
    });
    await ok('panel con Web NFC · sin permiso lo dice en claro',async()=>{
      await page.evaluate(()=>{window.__nfcFail='NotAllowedError'});
      await box.getByRole('button',{name:'Grabar etiqueta NFC'}).click();
      await box.getByText('Sin permiso para usar NFC en este móvil.').waitFor();
      assert.deepEqual(errors,[]);
    });
    await ctx.close();
  }
  {
    const {ctx,box,errors}=await panel({nfc:false});
    await ok('panel sin Web NFC · ofrece copiar la dirección y explica que hace falta Chrome en Android',async()=>{
      assert.match(await box.locator('[data-qr-nfc-note]').innerText(),/Chrome en Android/);
      await box.getByRole('button',{name:'Copiar dirección para NFC'}).click();
      /* sin portapapeles en este origen: enseña la dirección para copiarla a mano */
      await box.getByText(/copiada: grábala con tu app de NFC|q\.html\?c=a1b2c3d4e5/).waitFor();
      assert.deepEqual(errors,[]);
    });
    await ctx.close();
  }
}finally{await browser.close();server.close()}
console.log(`M15_NFC_UI_PASS ${n}`);
