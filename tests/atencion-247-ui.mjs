/* Atención 24/7 · fase 3: botón «Conectar WhatsApp e Instagram» de Studio (Chrome, página real).
   node tests/atencion-247-ui.mjs */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);let browser;
const R='4b62fea3-26d2-4e49-baaf-cfbb987b692f';
try{
  browser=await chromium.launch();const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/',{waitUntil:'load'});
  const r=await page.evaluate(async R=>{
    const m=await import('/studio-atencion.mjs');
    const panel=document.createElement('div');document.body.append(panel);
    m.mount(panel,{projectId:R,origin:'https://web.example.com',name:'MAREA <Puerto>'});
    m.mount(panel,{projectId:R,origin:'https://web.example.com',name:'x'});
    const bad=document.createElement('div');m.mount(bad,{projectId:'nope'});
    const a=panel.querySelector('[data-atencion] a');
    return {n:panel.querySelectorAll('[data-atencion]').length,href:a.href,text:a.textContent,target:a.target,rel:a.rel,bad:bad.children.length,
      dflt:new URL(m.connectUrl({projectId:R,origin:'https://w.es',name:''})).searchParams.get('name')};
  },R);
  assert.equal(r.n,1);assert.equal(r.bad,0);
  const u=new URL(r.href);
  assert.equal(u.origin+u.pathname,'https://restaurant-atencion-247.vercel.app/dashboard/conectar');
  assert.equal(u.searchParams.get('restaurant'),R);assert.equal(u.searchParams.get('web'),'https://web.example.com');
  assert.equal(u.searchParams.get('name'),'MAREA <Puerto>');assert.equal(r.dflt,'Mi restaurante');
  assert.equal(r.text,'Conectar WhatsApp e Instagram');assert.equal(r.target,'_blank');assert.match(r.rel,/noopener/);
  assert.deepEqual(errors,[]);
  console.log('PASS botón Conectar: enlace con restaurante, web y nombre; una sola vez; id raro no pinta nada');
  console.log('atencion-247-ui: OK');
}finally{await browser?.close();server.close();}
