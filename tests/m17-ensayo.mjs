/* M17 · el interruptor de las páginas de ensayo (reservas.html, prepago.html), corregido tras Muse:
   ?reservas=ensayo NO basta fuera de localhost: decide el servidor, que en Producción siempre dice que no.
     node tests/m17-ensayo.mjs
   Comprueba: la ruta del servidor; localhost; un sitio publicado con el servidor apagado, en Producción
   (503), con respuesta dudosa o sin red; encendido en Preview; y la respuesta diferida (oculta, sin arrancar). */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const require=createRequire(import.meta.url);
const S=require('../reservas-ensayo.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};

await ok('decide · sin ?reservas=ensayo, apagada sin preguntar; localhost basta; fuera, manda el servidor',async()=>{
  let asked=0;const f=reply=>async()=>{asked++;return reply};
  const yes={ok:true,json:async()=>({ok:true,enabled:true})},no={ok:true,json:async()=>({ok:true,enabled:false})};
  assert.equal(await S.decide({search:'',host:'restaurant-class20-review.vercel.app',fetchImpl:f(yes)}),false);assert.equal(asked,0);
  assert.equal(await S.decide({search:'?reservas=ensayo',host:'localhost',fetchImpl:f(no)}),true);assert.equal(asked,0);
  assert.equal(await S.decide({search:'?reservas=ensayo',host:'restaurant-class20-review.vercel.app',fetchImpl:f(no)}),false);
  assert.equal(await S.decide({search:'?reservas=ensayo',host:'x-juanma-espinosas-projects.vercel.app',fetchImpl:f(yes)}),true);
  assert.equal(await S.decide({search:'?reservas=ensayo',host:'casa-prueba.es',fetchImpl:async()=>{throw new Error('red')}}),false);
  assert.equal(await S.decide({search:'?reservas=ensayo',host:'casa-prueba.es',fetchImpl:f({ok:true,json:async()=>({ok:true,enabled:'1'})})}),false);
  assert.equal(S.asked('?reservas=Ensayo'),false);assert.equal(S.local('localhost.evil.com'),false);
});

await ok('ruta · reservas-ensayo-status apagada por defecto, encendida con RESERVAS_ENSAYO_TEST y nunca en Producción',async()=>{
  const H=await import('../server/commerce-http.mjs');H.setRpcFactory(()=>async()=>null);
  const ID='00000000-0000-4000-8000-000000000000';
  const call=async envs=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k]=v},end(b){r.body=b}};
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:ID,action:'reservas-ensayo-status'}))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return JSON.parse(r.body)};
  const pre={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'};
  assert.equal((await call(pre)).enabled,false);
  assert.equal((await call({...pre,RESERVAS_ENSAYO_TEST:'1'})).enabled,true);
  assert.notEqual((await call({COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:ID,VERCEL_ENV:'production',RESERVAS_ENSAYO_TEST:'1'})).enabled,true);
});

const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
/* un sitio publicado (no localhost) servido con los mismos archivos; /api/quotes contesta lo que diga la prueba */
const site=async(host,reply,{hold=false}={})=>{
  const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  let release=()=>{};const gate=hold?new Promise(r=>release=r):null;let asked=0;
  await p.route(`https://${host}/**`,async r=>{
    const u=new URL(r.request().url());
    if(u.pathname==='/api/quotes'){asked++;if(gate)await gate;return reply?r.fulfill({status:reply.status,contentType:'application/json',body:JSON.stringify(reply.body)}):r.abort()}
    return r.fulfill({response:await r.fetch({url:BASE+u.pathname+u.search})});
  });
  return {ctx,p,errs,release,asked:()=>asked};
};
const state=p=>p.evaluate(()=>({mode:document.documentElement.dataset.ensayo,text:document.body.innerText+' '+getComputedStyle(document.body,'::before').content,
  form:!!document.querySelector('form')&&document.querySelector('form').getClientRects().length>0,   /* visible de verdad */
  started:document.documentElement.dataset.ensayoStarted==='1'}));
try{
  for(const page of ['reservas.html','prepago.html']){
    await ok(`${page} · localhost: sin la dirección, apagada; con ?reservas=ensayo, encendida`,async()=>{
      const ctx=await b.newContext();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
      await p.goto(`${BASE}/${page}`);await p.waitForFunction(()=>document.documentElement.dataset.ensayo==='off');
      let s=await state(p);assert.equal(s.form,false);assert.equal(s.started,false);
      await p.goto(`${BASE}/${page}?reservas=ensayo`);await p.waitForFunction(()=>document.documentElement.dataset.ensayo==='on');
      await p.waitForFunction(()=>document.documentElement.dataset.ensayoStarted==='1');
      s=await state(p);assert.equal(s.form,true);assert.equal(s.started,true);assert.deepEqual(errs,[]);await ctx.close();
    });
    for(const [why,host,reply] of [
      ['Producción (su servidor dice 503)','restaurant-class20-review.vercel.app',{status:503,body:{ok:false,reason:'local no habilitado en producción'}}],
      ['Producción con dominio propio','casa-prueba.es',{status:200,body:{ok:true,enabled:false}}],
      ['respuesta dudosa','casa-prueba.es',{status:200,body:{ok:true,enabled:'1'}}],
      ['sin red','casa-prueba.es',null]]){
      await ok(`${page} · ${why}: con ?reservas=ensayo sigue apagada, sin formulario y sin arrancar`,async()=>{
        const {ctx,p,errs}=await site(host,reply);
        await p.goto(`https://${host}/${page}?reservas=ensayo`);await p.waitForFunction(()=>document.documentElement.dataset.ensayo==='off');
        await p.waitForTimeout(300);
        const s=await state(p);assert.equal(s.form,false);assert.equal(s.started,false);assert.match(s.text,/No disponible/);
        assert.deepEqual(errs,[]);await ctx.close();
      });
    }
    await ok(`${page} · Preview con el servidor encendido: se enciende`,async()=>{
      const {ctx,p,errs}=await site('restaurant-class20-review-git-x-juanma-espinosas-projects.vercel.app',{status:200,body:{ok:true,enabled:true}});
      await p.goto(`https://restaurant-class20-review-git-x-juanma-espinosas-projects.vercel.app/${page}?reservas=ensayo`);
      await p.waitForFunction(()=>document.documentElement.dataset.ensayo==='on');
      await p.waitForFunction(()=>document.documentElement.dataset.ensayoStarted==='1');
      const s=await state(p);assert.equal(s.form,true);assert.equal(s.started,true);assert.deepEqual(errs,[]);await ctx.close();
    });
    await ok(`${page} · respuesta diferida: mientras el servidor no contesta, oculta y sin arrancar`,async()=>{
      const {ctx,p,errs,release,asked}=await site('casa-prueba.es',{status:200,body:{ok:true,enabled:false}},{hold:true});
      await p.goto(`https://casa-prueba.es/${page}?reservas=ensayo`,{waitUntil:'load'});await p.waitForTimeout(500);
      const s=await state(p);assert.equal(s.mode,'checking');assert.equal(s.form,false);assert.equal(s.started,false);assert.equal(asked(),1);
      release();await p.waitForFunction(()=>document.documentElement.dataset.ensayo==='off');
      assert.equal((await state(p)).started,false);assert.deepEqual(errs,[]);await ctx.close();
    });
  }
}finally{await b.close();server.close()}
console.log(`M17_ENSAYO_PASS ${n}`);
