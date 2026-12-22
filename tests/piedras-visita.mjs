/* Piedras C01–C03 · hoja de visita (visita.html), informe de 3 mejoras (menu-audit.js) y oferta
   provisional (offer-model.js).
     node tests/piedras-visita.mjs
   Comprueba:
     1 · el informe no inventa: cuenta platos reales, alérgenos nunca deducidos, como mucho 3 mejoras, borrador;
     2 · la oferta es honesta: nada «incluido» sin evidencia, un solo recomendado, precio provisional,
         planes sin nada nuevo en Producción marcados «Aún no se vende»;
     3 · en Producción la hoja no se enseña; en local sí, con la carta del local cargada desde /api/quotes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {readFileSync} from 'node:fs';

const require=createRequire(import.meta.url);
const A=require('../menu-audit.js');
const O=require('../offer-model.js');
let pass=0;const ok=(n,f)=>{f();pass++;console.log('PASS',n)};

/* 1 · informe */
const config={brand:{name:'Casa Ensayo'},visit:{service:'13:00 — 16:00',address:'Calle de prueba 1',contact:'600 000 000'},dishes:[
  {id:'a',name:'Arroz',price:'12,00 €',short:'Arroz meloso',image:'x.webp',allergens:'Pescado'},
  {id:'b',name:'Ensalada',price:'',short:'',allergens:''},
  {id:'c',name:'Tarta',price:6,short:'',allergens:''},
  {id:'d',name:'Oculto',price:'',enabled:false},
  {id:'e',name:'',price:''}
]};
const r=A.audit(config);
ok('informe · solo platos visibles con nombre',()=>assert.equal(r.dishes,3));
ok('informe · orden precio → alérgenos → foto y como mucho 3',()=>{
  assert.deepEqual(r.improvements.map(m=>m.id),['precio','alergenos','foto']);
  assert.equal(r.pendingMore,1);
});
ok('informe · cuenta y nombra los platos reales',()=>{
  assert.equal(r.improvements[0].count,1);assert.deepEqual(r.improvements[0].dishes,['Ensalada']);
  assert.deepEqual(r.improvements[1].dishes,['Ensalada','Tarta']);
});
ok('informe · alérgenos: pide confirmar con cocina, no los deduce',()=>{
  assert.match(r.improvements[1].action,/Confirmar con cocina/);
  assert.ok(!JSON.stringify(r).match(/Gluten|Leche|Huevo/));
});
ok('informe · sin cifras de resultado inventadas',()=>assert.ok(!JSON.stringify(r).match(/%|€\s*más|más ventas/i)));
ok('informe · siempre borrador',()=>{assert.equal(r.draft,true);assert.match(r.review,/revisa una persona/)});
ok('informe · horario, dirección y contacto: faltan o son de ejemplo → mejora antes que las fotos',()=>{
  const full={visit:{service:'13:00 — 16:00',address:'Calle Mayor 1',contact:'600 000 000'},dishes:[{name:'A',price:9,short:'x',allergens:'Gluten',image:'a.webp'}]};
  assert.deepEqual(A.audit(full).improvements,[]);
  const demo={...full,visit:{...full.visit,contact:'hello@lumina.demo',service:''}};
  const m=A.audit(demo).improvements;
  assert.equal(m.length,1);assert.equal(m[0].id,'visita');assert.match(m[0].title,/horario, contacto/);
  const both=A.audit({visit:{},dishes:[{name:'B',price:'',short:'',allergens:''}]}).improvements.map(x=>x.id);
  assert.deepEqual(both,['precio','alergenos','visita']);
});
ok('informe · alérgenos «sin confirmar» (M04) o «pendiente de revisión» cuentan como sin confirmar; los confirmados no',()=>{
  const v={service:'13:00',address:'Calle Mayor 1',contact:'600 000 000'};
  const dish=(name,extra)=>({name,price:9,short:'x',image:'a.webp',...extra});
  const m=A.audit({visit:v,dishes:[
    dish('Croquetas',{allergens:'Alérgenos sin confirmar: pregunta al equipo',allergensStatus:'sin-confirmar-visible'}),
    dish('Pulpo',{allergens:'Moluscos',allergensStatus:'confirmado'}),
    dish('Arroz',{allergens:'Pendiente de revisión de cocina'}),
    dish('Tarta',{allergens:'Gluten, Huevos, Lácteos'})]}).improvements;
  assert.equal(m.length,1);assert.equal(m[0].id,'alergenos');assert.deepEqual(m[0].dishes,['Croquetas','Arroz']);
  assert.match(m[0].title,/^2 platos no tienen los alérgenos confirmados$/);
});
ok('informe · carta vacía no rompe',()=>assert.deepEqual(A.audit({visit:{service:'x',address:'y',contact:'z'}}).improvements,[]));

/* 2 · oferta */
ok('oferta · comprobación de honestidad sin problemas',()=>assert.deepEqual(O.check(),[]));
ok('oferta · el archivo público no lleva precio; 29/49/79 provisional solo en private/ (Muse)',()=>{
  assert.deepEqual(O.PLANS.map(p=>p.price),[undefined,undefined,undefined]);
  for(const f of ['offer-model.js','visita.html','menu-audit.js'])
    assert.doesNotMatch(readFileSync(new URL('../'+f,import.meta.url),'utf8'),/\b(29|49|79)\s*€|price\s*:\s*\d/,f);
  assert.match(readFileSync(new URL('../private/offer-prices.mjs',import.meta.url),'utf8'),/carta:29,pedidos:49,sala:79/);
  const v=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  assert.deepEqual(v.redirects.find(r=>r.source==='/private/:path*'),{source:'/private/:path*',destination:'/',permanent:false});
  assert.doesNotMatch(readFileSync(new URL('../.vercelignore',import.meta.url),'utf8'),/^private/m);
  /* precio del servidor: o completo y válido, o nada */
  assert.deepEqual(O.priced({carta:29,pedidos:49,sala:79}),{carta:29,pedidos:49,sala:79});
  for(const bad of [null,{},{carta:29,pedidos:49},{carta:'29',pedidos:49,sala:79},{carta:0,pedidos:49,sala:79}])assert.equal(O.priced(bad),null);
  assert.equal(O.TERMS.provisional,true);
  assert.match(O.TERMS.commissions,/Sin comisiones/);assert.match(O.TERMS.setup,/Sin alta/);
});
ok('oferta · solo lo verificado en Producción figura como «Funciona hoy»',()=>{
  const live=Object.entries(O.ITEMS).filter(([,i])=>i.state==='produccion').map(([k])=>k).sort();
  assert.deepEqual(live,['carta','studio','web']);
  assert.equal(O.ITEMS.pedido.state,'prueba');
  for(const k of ['atencion','club','resenas','reservas','dominio','alergenos'])assert.equal(O.ITEMS[k].state,'proximamente');
});
ok('oferta · solo el plan de 29 € se vende hoy: 49 € depende de cobros reales y 79 € de módulos sin hacer',()=>{
  assert.deepEqual(O.PLANS.map(O.sellable),[true,false,false]);
});
ok('oferta · la cifra del rival no se usa hasta aclarar la contradicción',()=>assert.equal(O.COMMISSIONS.rivals[0].usable,false));
ok('oferta · datos del cliente: pendiente, no se promete',()=>assert.equal(O.COMMISSIONS.data.state,'pendiente'));
ok('C10 · solo se responde lo ganado en Producción; lo demás dice qué falta',()=>{
  const won=O.OBJECTIONS.filter(o=>o.state==='ganada').map(o=>o.id);
  assert.deepEqual(won,['descargar']);
  for(const o of O.OBJECTIONS.filter(o=>o.state!=='ganada'))assert.ok(o.missing,o.id);
});
ok('C11 · convivir con el TPV sin anunciar integraciones',()=>{
  assert.equal(O.COEXISTENCE.integrations.length,0);
  assert.match(O.COEXISTENCE.note,/No hay integración/);
  assert.ok(!JSON.stringify(O.COEXISTENCE).match(/el TPV no hace/i));
});
ok('oferta · la hoja no se enseña en Producción',()=>{
  assert.equal(O.allowedHost('restaurant-class20-review.vercel.app'),false);
  assert.equal(O.allowedHost('casa-prueba.es'),false);
  assert.equal(O.allowedHost('restaurant-class20-review-git-abc-juanma-espinosas-projects.vercel.app'),true);
  assert.equal(O.allowedHost('localhost'),true);
});

/* 3 · página */
const ID='25800000-0000-4000-8000-0000000000aa';
const snapshot={brand:{name:'Casa Ensayo'},visit:config.visit,dishes:config.dishes};
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
try{
  for(const [label,opts] of [['escritorio',{viewport:{width:1280,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const ctx=await browser.newContext(opts);const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let calls=0;
    await page.route('**/api/quotes',async route=>{
      const body=JSON.parse(route.request().postData()||'{}');if(body.action==='site')calls++;
      if(body.action==='visita-status')return route.fulfill({status:200,contentType:'application/json',body:'{"status":200,"ok":true,"enabled":true,"prices":{"carta":29,"pedidos":49,"sala":79}}'});
      if(body.action!=='site'||body.restaurantId!==ID)return route.fulfill({status:404,contentType:'application/json',body:'{"ok":false,"reason":"unpublished"}'});
      route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,projectId:ID,version:1,snapshot,media:{}})});
    });
    await page.goto(`${BASE}/visita.html?restaurantSite=${ID}`,{waitUntil:'load'});
    await page.waitForFunction(()=>document.documentElement.dataset.visit==='loaded',null,{timeout:15000});
    const t=await page.evaluate(()=>document.body.innerText);
    ok(`página ${label} · banner provisional y sin errores`,()=>{assert.match(t,/PRECIO PROVISIONAL/);assert.deepEqual(errors,[])});
    ok(`página ${label} · muestra del local y sus 3 mejoras`,()=>{
      assert.equal(calls,1);assert.match(t,/Casa Ensayo/);
      assert.equal(t.match(/Qué haríamos:/g)?.length,3);assert.match(t,/Borrador · revisar antes de entregar/i);
    });
    const href=await page.getAttribute('#sample-link','href');
    ok(`página ${label} · enlace a la carta del propio local`,()=>assert.equal(href,`/?restaurantSite=${ID}&carta=lectura`));
    ok(`página ${label} · tres planes, un recomendado, 49 € y 79 € «Aún no se vende»`,()=>{
      assert.match(t,/29 €/);assert.match(t,/49 €/);assert.match(t,/79 €/);
      assert.equal(t.match(/Recomendado/g)?.length,1);assert.equal(t.match(/Aún no se vende/g)?.length,2);
    });
    ok(`página ${label} · lo no validado se dice en voz alta`,()=>assert.match(t,/Próximamente · no incluido todavía/));
    ok(`página ${label} · sin comisiones y coste externo de Stripe declarado`,()=>{
      assert.match(t,/Sin comisiones: el cubierto es tuyo/);assert.match(t,/Stripe/);assert.match(t,/no usar aún/);
    });
    ok(`página ${label} · C11 y C10: convivencia y objeciones sin respuestas por ganar`,()=>{
      assert.match(t,/Sin cambiar lo que ya tienes/);assert.match(t,/No hay integración/);
      assert.match(t,/¿Hay que descargar algo\?/);assert.match(t,/Por ganar/i);
      assert.ok(!t.includes('Convivimos: tu TPV sigue'),'la respuesta del TPV aún no se da');
    });
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    ok(`página ${label} · sin desbordamiento horizontal`,()=>assert.equal(overflow,false));
    await ctx.close();
    /* dormida: apagada, con error o con respuesta dudosa, no se pinta precio ni nada de la hoja */
    /* Muse: respuesta diferida. Mientras el servidor no contesta, la hoja no se ve */
    {
      const c3=await browser.newContext(opts);const p3=await c3.newPage();const errs=[];p3.on('pageerror',e=>errs.push(e.message));
      let release;const gate=new Promise(r=>release=r);
      await p3.route('**/api/quotes',async route=>{await gate;route.fulfill({status:200,contentType:'application/json',body:'{"ok":true,"enabled":false}'})});
      await p3.goto(`${BASE}/visita.html`,{waitUntil:'load'});
      await p3.waitForTimeout(500);
      const before=await p3.evaluate(()=>({sheet:getComputedStyle(document.getElementById('sheet')).display,text:document.body.innerText}));
      release();
      await p3.waitForFunction(()=>document.documentElement.dataset.visit==='asleep',null,{timeout:15000});
      ok(`oculta ${label} · antes de confirmar no se ve la hoja ni su contenido`,()=>{
        assert.equal(before.sheet,'none');assert.match(before.text,/Comprobando/);
        assert.doesNotMatch(before.text,/Enseñar antes de cobrar|Cuánto cuesta|€|PRECIO/);assert.deepEqual(errs,[]);
      });
      await c3.close();
    }
    for(const [why,reply] of [['apagada',{status:200,body:'{"ok":true,"enabled":false}'}],['encendida sin precio',{status:200,body:'{"ok":true,"enabled":true}'}],['Producción (503)',{status:503,body:'{"ok":false,"reason":"local no habilitado en producción"}'}],
      ['respuesta dudosa',{status:200,body:'{"ok":true,"enabled":"1"}'}],['sin red',null]]){
      const c2=await browser.newContext(opts);const p2=await c2.newPage();const errs=[];p2.on('pageerror',e=>errs.push(e.message));
      let sites=0;
      await p2.route('**/api/quotes',route=>{const b=JSON.parse(route.request().postData()||'{}');if(b.action==='site')sites++;
        return reply?route.fulfill({...reply,contentType:'application/json'}):route.abort()});
      await p2.goto(`${BASE}/visita.html?restaurantSite=${ID}`,{waitUntil:'load'});
      await p2.waitForFunction(()=>document.documentElement.dataset.visit==='asleep',null,{timeout:15000});
      const tx=await p2.evaluate(()=>document.body.innerText);
      ok(`dormida ${label} · ${why}: sin precio, sin hoja y sin cargar la carta`,()=>{
        assert.match(tx,/no disponible en este entorno/);assert.doesNotMatch(tx,/€|PRECIO PROVISIONAL|Recomendado/);
        assert.equal(sites,0);assert.deepEqual(errs,[]);
      });
      await c2.close();
    }
  }
  /* la ruta: encendida solo con VISITA_TEST y fuera de Producción */
  const H=await import('../server/commerce-http.mjs');const {Readable}=await import('node:stream');
  H.setRpcFactory(()=>async()=>null);
  const call=async envs=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k]=v},end(b){r.body=b}};
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:ID,action:'visita-status'}))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return JSON.parse(r.body)};
  const pre={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'};
  const off=await call(pre),on=await call({...pre,VISITA_TEST:'1'});
  const prod=await call({COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:ID,VERCEL_ENV:'production',VISITA_TEST:'1'});
  ok('ruta · visita-status apagada por defecto, encendida con VISITA_TEST y nunca en Producción',()=>{
    assert.equal(off.enabled,false);assert.equal(on.enabled,true);assert.notEqual(prod.enabled,true);
  });
  ok('ruta · el precio solo sale con la hoja encendida (apagada y Producción: sin precio)',()=>{
    assert.deepEqual(on.prices,{carta:29,pedidos:49,sala:79});
    assert.equal('prices' in off,false);assert.equal('prices' in prod,false);
  });
}finally{await browser.close();server.close()}
console.log(`PIEDRAS_VISITA_PASS ${pass}`);
