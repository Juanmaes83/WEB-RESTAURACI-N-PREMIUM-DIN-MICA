/* M07 · caritas opcionales en opinion.html (comida, servicio y espera), solo dentro del mensaje privado.
   Dormidas con M07_TEST, nunca en Producción. Mismo trato para todos: el botón de Google no depende de la nota.
   Datos ficticios, sin red. node tests/m07-caritas.mjs · QA_DIR=<carpeta para capturas, opcional> */
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {quickLine,QUICK,FACES} from '../opinion.mjs';
import {opinionRate,rateText,m07Enabled,OPINION_PREFIX,INBOX_LIMIT} from '../studio-qr.mjs';
const out=process.env.QA_DIR||'';if(out)await mkdir(out,{recursive:true});
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const RID='11111111-2222-4333-8444-555555555555';

await ok('modelo: tres preguntas, tres caritas; la línea solo lleva lo elegido',async()=>{
  assert.deepEqual(QUICK.map(q=>q[0]),['comida','servicio','espera']);
  assert.deepEqual(FACES.map(f=>f[0]),['mal','regular','bien']);
  assert.equal(quickLine({}),'');
  assert.equal(quickLine({comida:'bien',espera:'mal'}),'Valoración rápida · Comida: bien · Espera: mal');
  assert.equal(quickLine({comida:'genial',servicio:'<b>'}),'','valores fuera de la lista se ignoran');
});

await ok('servidor: interruptor M07_TEST, nunca en Producción',async()=>{
  const http=await readFile(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(http,/action==='m07-status'\)return send\(res,\{status:200,ok:true,enabled:env\('M07_TEST'\)==='1'&&env\('VERCEL_ENV'\)!=='production'\}\)/);
});

const NOW=Date.parse('2026-12-23T12:00:00Z'),D=864e5,iso=t=>new Date(t).toISOString();
const CODES=[{code:'a',destination:'opinion'},{code:'b',destination:null},{code:'c',destination:'carta'},{code:'d',destination:'opinion',retired_at:iso(NOW-D)}];
const SCANS=[...Array(40)].map(()=>({code:'a'})).concat([...Array(9)].map(()=>({code:'c'})),[{code:'d'}]);
const MSG=(m,days)=>({message:m,createdAt:iso(NOW-days*D)});
const MESSAGES=[MSG(OPINION_PREFIX+' Valoración rápida · Comida: bien',1),MSG(OPINION_PREFIX+' Muy bien todo, gracias.',3),MSG(OPINION_PREFIX+' Tardaron.',29),
  MSG(OPINION_PREFIX+' Antigua.',31),MSG('¿Tenéis mesa para 6 el sábado?',2)];

await ok('métrica: solo QR activos que llevan a «Dejar opinión» (también por el destino del local) y opiniones privadas de 30 días',async()=>{
  assert.deepEqual(opinionRate({codes:CODES,setting:{destination:'carta'},scans:SCANS,messages:MESSAGES,now:NOW}),{scans:40,opinions:3,per100:7.5,partial:false});
  const all=opinionRate({codes:CODES,setting:{destination:'opinion'},scans:SCANS.concat([{code:'b'},{code:'b'}]),messages:MESSAGES,now:NOW});
  assert.equal(all.scans,42,'«b» sin destino propio sigue al local');
  assert.match(rateText(opinionRate({codes:CODES,setting:null,scans:SCANS,messages:MESSAGES,now:NOW})),/^Opiniones desde el QR \(30 días\): 3 mensajes privados por 40 escaneos que llevan a «Dejar opinión», 7,5 por cada 100\. Las reseñas en Google no se pueden contar aquí\.$/);
  assert.match(rateText(opinionRate({codes:CODES,scans:[],messages:MESSAGES,now:NOW})),/aún no hay escaneos/);
  const full=opinionRate({codes:CODES,scans:SCANS,messages:Array(INBOX_LIMIT).fill(MSG(OPINION_PREFIX+' x',1)),now:NOW});
  assert.equal(full.partial,true);assert.match(rateText(full),/al menos 200 mensajes privados.*al menos 500 por cada 100/);
});

await ok('métrica: interruptor m07-status; apagado, error o Producción → no se pide el buzón',async()=>{
  const f=(status,body)=>async()=>({ok:status<300,json:async()=>body});
  assert.equal(await m07Enabled({projectId:'x',fetchImpl:f(200,{ok:true,enabled:true})}),true);
  assert.equal(await m07Enabled({projectId:'x',fetchImpl:f(200,{ok:true,enabled:false})}),false);
  assert.equal(await m07Enabled({projectId:'x',fetchImpl:f(503,{ok:false})}),false);
  assert.equal(await m07Enabled({projectId:'x',fetchImpl:async()=>{throw new Error('red')}}),false);
  const studio=await readFile(new URL('../restaurant-cloud-preview.js',import.meta.url),'utf8');
  assert.match(studio,/opinions: m07 \? \(\) => m\.inboxMessages\(\{token, projectId:draft\.id\}\) : null/);
});

const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
async function open({m07,viewport={width:390,height:844}}={}){
  const page=await browser.newPage({viewport});const calls=[],sent=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://t/**',async r=>{
    const u=new URL(r.request().url());const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
    if(u.pathname==='/api/quotes'){const b=JSON.parse(r.request().postData());calls.push(b.action);
      if(b.action==='m07-status')return m07==='503'?J({ok:false,error:'local no habilitado en producción'},503):J({status:200,ok:true,enabled:m07===true});
      return J({ok:false})}
    if(u.pathname==='/api/contact'){const b=JSON.parse(r.request().postData());sent.push(b);return J({ok:true,id:'x'},201)}
    try{const f=await readFile(new URL('..'+u.pathname,import.meta.url));
      return r.fulfill({status:200,contentType:u.pathname.endsWith('.html')?'text/html':'text/javascript',body:f})}
    catch{return r.fulfill({status:404,body:''})}
  });
  await page.goto('https://t/opinion.html?r='+RID+'&n=Casa%20Prueba&g=ChIJ_ficticio_123');
  await page.getByText('¿Qué tal en Casa Prueba?').waitFor();
  return {page,calls,sent,errors};
}

try{
  for(const [label,m07] of [['dormida (sin M07_TEST)',false],['Producción (503)','503']]){
    await ok(`${label}: sin caritas; el texto sigue pidiendo 10 caracteres`,async()=>{
      const {page,calls,sent,errors}=await open({m07});
      await page.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
      await page.waitForTimeout(250);
      assert.ok(calls.includes('m07-status'));
      assert.equal(await page.locator('[data-m07-quick]').count(),0);
      assert.equal(await page.locator('#op-msg').getAttribute('required'),'','el texto sigue obligatorio');
      await page.locator('#op-msg').fill('corto');await page.locator('#op-consent').check();
      await page.getByRole('button',{name:'Enviar al restaurante'}).click();
      await page.getByText('Escribe al menos 10 caracteres.').waitFor();
      assert.equal(sent.length,0);assert.deepEqual(errors,[]);
      await page.close();
    });
  }

  await ok('con M07_TEST: mismo trato para todos — Google visible antes y después de elegir «mal»',async()=>{
    const {page}=await open({m07:true});
    const g=page.locator('a[href*="writereview?placeid=ChIJ_ficticio_123"]');
    assert.equal(await g.count(),1);
    await page.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
    await page.locator('[data-m07-quick]').waitFor();
    await page.getByRole('radio',{name:'Comida: Mal'}).check();
    assert.equal(await g.count(),1);assert.ok(await g.isVisible());
    await page.close();
  });

  for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
    await ok(`con M07_TEST a ${viewport.width}px: solo caritas (sin texto) se envía; el mensaje lleva la valoración`,async()=>{
      const {page,sent,errors}=await open({m07:true,viewport});
      await page.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
      await page.locator('[data-m07-quick]').waitFor();
      await page.locator('#op-consent').check();
      await page.getByRole('button',{name:'Enviar al restaurante'}).click();
      await page.getByText('Elige una carita o escribe al menos 10 caracteres.').waitFor();
      await page.getByRole('radio',{name:'Comida: Bien'}).check();
      await page.getByRole('radio',{name:'Espera: Regular'}).check();
      if(out)await page.screenshot({path:`${out}/m07-caritas-${viewport.width}.png`,fullPage:true});
      await page.getByRole('button',{name:'Enviar al restaurante'}).click();
      await page.getByText('ha llegado al restaurante').waitFor();
      assert.equal(sent.length,1);
      assert.equal(sent[0].message,'[Opinión tras la visita] Valoración rápida · Comida: bien · Espera: regular');
      assert.equal(sent[0].consent,true);assert.equal(sent[0].subject,'otro');
      assert.equal(await page.locator('input[type=radio]:checked').count(),0,'el formulario se vacía');
      const box=await page.locator('.face').first().boundingBox();assert.ok(box.height>=44,'caritas de al menos 44 px');
      assert.deepEqual(errors,[]);
      await page.close();
    });
  }

  await ok('con M07_TEST: caritas y texto juntos, en ese orden',async()=>{
    const {page,sent}=await open({m07:true});
    await page.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
    await page.locator('[data-m07-quick]').waitFor();
    await page.getByRole('radio',{name:'Servicio: Mal'}).check();
    await page.locator('#op-msg').fill('Tardaron mucho en traer la cuenta.');
    await page.locator('#op-consent').check();
    await page.getByRole('button',{name:'Enviar al restaurante'}).click();
    await page.getByText('ha llegado al restaurante').waitFor();
    assert.equal(sent[0].message,'[Opinión tras la visita] Valoración rápida · Servicio: mal\nTardaron mucho en traer la cuenta.');
    await page.close();
  });
  for(const [label,opinions,expect] of [['dormida (sin M07_TEST)',null,0],['con M07_TEST',MESSAGES,1],['con M07_TEST y buzón sin permiso',false,0]]){
    await ok(`panel de QR del Studio, ${label}: ${expect?'enseña':'no enseña'} la métrica`,async()=>{
      const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://t/**',async r=>{const u=new URL(r.request().url());
        if(u.pathname==='/')return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><meta charset=utf-8><div id=p></div>'});
        try{return r.fulfill({status:200,contentType:'text/javascript',body:await readFile(new URL('..'+u.pathname,import.meta.url))})}catch{return r.fulfill({status:404,body:''})}});
      await page.goto('https://t/');
      await page.evaluate(async ({CODES,SCANS,opinions,NOW})=>{
        const m=await import('/studio-qr.mjs');
        const request=async p=>p.includes('restaurant_qr_codes')?CODES.map(c=>({label:'Mesa '+c.code,created_at:'2026-12-01T00:00:00Z',retired_at:null,...c}))
          :p.includes('restaurant_qr_settings')?[{destination:'carta'}]:SCANS;
        m.mount(document.getElementById('p'),{request,projectId:'p',now:()=>NOW,
          opinions:opinions===null?null:async()=>opinions===false?null:opinions});
      },{CODES,SCANS,opinions,NOW});
      await page.locator('[data-qr-tables] h3').waitFor();await page.waitForTimeout(150);
      assert.equal(await page.locator('[data-qr-opinion-rate]').count(),expect);
      if(expect){assert.match(await page.locator('[data-qr-opinion-rate]').innerText(),/7,5 por cada 100/);
        if(out)await page.screenshot({path:`${out}/m07-metrica-390.png`,fullPage:true})}
      assert.deepEqual(errors,[]);await page.close();
    });
  }
}finally{await browser.close()}
console.log(`m07-caritas: ${n}/${n}`);
