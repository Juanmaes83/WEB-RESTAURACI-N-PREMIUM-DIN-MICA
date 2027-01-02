/* Encendido por local (29/12/2026). Locales INVENTADOS. Aquí VERCEL_ENV=production es de mentira: no se toca ningún servidor.
   node --import ./tests/support/local-resources.mjs tests/encendido-por-local.mjs [servidor] [web] */
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {FLAGS,CLOSED,moduleName,moduleOn,readModules} from '../server/encendido.mjs';
import * as H from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url),want=process.argv.slice(2),part=k=>!want.length||want.includes(k);
let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)};
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222',NIL='00000000-0000-4000-8000-000000000000',P={VERCEL_ENV:'production'},ALL=Object.fromEntries([...FLAGS,...Object.keys(CLOSED)].map(f=>[f,'1']));

/* los servidores de verdad, con una base de mentira */
const model=require('../project-model.js'),snapshot=model.normalize({config:{brand:{name:'Local de prueba',logoText:'LOCAL'},modules:{cartaPop:{enabled:true}}}});
const rpcs=[],fakeBase=()=>H.setRpcFactory(()=>async(fn,args)=>{rpcs.push(fn);return fn==='site_publication'?{projectId:args.p_restaurant,version:1,snapshot}:null});fakeBase();H.setSignerFactory(()=>async()=>({}));
const LIVE={COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:`${A},${B}`,VERCEL_ENV:'production'};
const run=async(body,fn='quotes')=>{const r={h:{},setHeader(){},end(b){this.body=b}};await H[fn](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{},socket:{}}),r);return JSON.parse(r.body)};
const withEnv=async(env,f)=>{const keep=process.env;process.env={...env};try{return await f()}finally{process.env=keep}};
/* cada pregunta de estado y el interruptor que la manda */
const STATUS={'higiene':'HIGIENE','locales':'LOCALES','prevision':'PREVISION','compras':'COMPRAS','terraza':'TERRAZA','recuerdo':'RECUERDO','guia':'GUIA_SERVICIO','accesos':'ACCESOS','archivo-etiquetas':'ARCHIVO_ETIQUETAS','bol':'BOL','carta-pantalla':'CARTA_PANTALLA','carta-pop':'CARTA_POP','casa-abierta':'CASA_ABIERTA','celebraciones':'CELEBRACIONES','configurador':'CONFIGURADOR','cupones':'CUPONES','experiencias':'EXPERIENCIAS','reacciona':'CARTA_REACCIONA','caja':'CAJA','carne':'CARNE','disco':'TOCADISCOS',
  'entrada':'ENTRADA_CUERDA','entrega':'ENTREGA','equipo':'EQUIPO','espera':'WAITLIST','fotos-nube':'FOTOS_NUBE','hamburguesa':'HAMBURGUESA','heroes':'HEROES_WOW','insights':'INSIGHTS','juegos':'JUEGOS','katana':'KATANA','m04':'M04','m07':'M07','m09':'M09','movil':'STUDIO_MOVIL','noches':'NOCHES','pasillo':'PASILLO','qr':'RESTAURANT_QR','redes':'PUBLICAR_REDES',
  'reserva':'RESERVAS_PUBLICAS','rueda':'RUEDA','sala':'SALA','sellos':'SELLOS','studio-legible':'STUDIO_LEGIBLE','studio-orden':'STUDIO_ORDEN','studio-palabras':'STUDIO_PALABRAS','tienda':'TIENDA','cocina':'RESTAURANT_KITCHEN_REVIEW','video':'VIDEO_PLATOS'};
const NEVER=['home','legal','reservas-ensayo','servicios','taller','visita'];

if(part('servidor')){
  await ok('Acciones exige ambos módulos en el mismo local y reserva el prefijo',async()=>{
    for(const flags of ['', 'acciones', 'publicar-redes', 'acciones,publicar-redes']){
      await withEnv({...ALL,...LIVE,MODULES_BY_RESTAURANT:A+':'+flags},async()=>{
        for(const restaurantId of [A,B]){
          const on=restaurantId===A&&flags.includes(',');
          assert.deepEqual(await run({restaurantId,action:'acciones-status'}),{status:200,ok:true,enabled:on,tipos:on?['promo','sorteo','concurso']:[]});
          const n=rpcs.length;
          for(const fn of ['quotes','orders'])assert.equal((await run({restaurantId,action:'acciones-inventada'},fn)).status,422);
          assert.equal(rpcs.length,n);
        }
      });
    }
  });
  await ok('el catálogo tiene los interruptores que usa el servidor, ni uno más ni uno menos',()=>{
    const dir=new URL('../server/',import.meta.url),used=new Set();for(const f of readdirSync(dir))if(f.endsWith('.mjs'))for(const m of readFileSync(new URL(f,dir),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/\b[A-Z][A-Z0-9_]*_TEST\b/g))used.add(m[0]);
    assert.deepEqual([...used].sort(),[...FLAGS,...Object.keys(CLOSED)].sort());assert.equal(new Set(FLAGS.map(moduleName)).size,FLAGS.length)});
  await ok('Producción sin lista: todos apagados, aunque su X_TEST esté puesto',()=>{for(const list of [undefined,'',' ',';',',',':'])for(const f of FLAGS)assert.equal(moduleOn(f,A,{...ALL,...P,MODULES_BY_RESTAURANT:list}),false,f)});
  await ok('Producción con lista: ese local y ese módulo, y nada más',()=>{const e={...P,MODULES_BY_RESTAURANT:`${A}:caja, bol ;${B.toUpperCase()}:SALA`},on=id=>FLAGS.filter(f=>moduleOn(f,id,e));
    assert.deepEqual([on(A),on(A.toUpperCase()),on(B),on(NIL),on(''),on(undefined)],[['BOL_TEST','CAJA_TEST'],['BOL_TEST','CAJA_TEST'],['SALA_TEST'],[],[],[]])});
  await ok('no hay comodines, y lo mal escrito no enciende nada y se explica',()=>{
    for(const t of ['*','*:*','*:caja',`${A}`,`${A}:`,`${A}:*`,`${A}:todo`,`${A}:cajas`,`${A}:caja_test`,`${A} caja`,`${A}=caja`,`${A.slice(1)}:caja`,`x${A}:caja`,`${A}:taller,visita,home-comercial,servicios,reservas-ensayo,attention-sync`]){
      const r=readModules(t);assert.equal(r.on.size,0,t);assert.ok(r.problems.length,t);for(const f of FLAGS)assert.equal(moduleOn(f,A,{...P,MODULES_BY_RESTAURANT:t}),false,t)}
    const r=readModules(`${A}:caja,caha;${A}:sala;malo:bol`);assert.deepEqual([...r.on.get(A)],['caja','sala']);assert.deepEqual(r.problems,['módulo desconocido o cerrado: «caha»','local no válido: «malo»']);assert.throws(()=>moduleOn('TALLER_TEST',A,{}))});
  await ok('en ensayo todo sigue como estaba, y la lista enciende además a un solo local',()=>{for(const VERCEL_ENV of ['preview','development',undefined])for(const f of FLAGS){
    assert.equal(moduleOn(f,A,{VERCEL_ENV}),false);assert.equal(moduleOn(f,undefined,{VERCEL_ENV,[f]:'1'}),true);assert.equal(moduleOn(f,A,{VERCEL_ENV,[f]:'0'}),false);
    const e={VERCEL_ENV,MODULES_BY_RESTAURANT:`${A}:${moduleName(f)}`};assert.deepEqual([moduleOn(f,A,e),moduleOn(f,B,e)],[true,false])}});

  await ok('rutas en Producción sin lista: ningún módulo responde encendido, con todos los X_TEST puestos',()=>withEnv({...ALL,...LIVE},async()=>{for(const k of [...Object.keys(STATUS),...NEVER])for(const restaurantId of [A,B])assert.equal((await run({restaurantId,action:k+'-status'})).enabled,false,k)}));
  await ok('rutas en Producción: cada módulo se enciende solo en su local y sin arrastrar a otro módulo',async()=>{for(const [k,f] of Object.entries(STATUS))await withEnv({...LIVE,MODULES_BY_RESTAURANT:`${A}:${moduleName(f)}`},async()=>{
    for(const q of Object.keys(STATUS))assert.equal((await run({restaurantId:A,action:q+'-status'})).enabled,q===k,`${k} → ${q}`);
    assert.equal((await run({restaurantId:B,action:k+'-status'})).enabled,false,k)})});
  await ok('rutas en Producción: los cerrados no se abren ni nombrándolos',()=>withEnv({...ALL,...LIVE,MODULES_BY_RESTAURANT:`${A}:${Object.keys(CLOSED).map(moduleName).join(',')},caja`},async()=>{for(const k of NEVER)assert.equal((await run({restaurantId:A,action:k+'-status'})).enabled,false,k)}));
  const doors=[['salaCarta','sala','sala'],['wait','waitlist','espera'],['waitStatus','waitlist','espera'],['reservaSlots','reservas-publicas','reservas'],['qr','restaurant-qr','qr'],['call','restaurant-qr','qr'],['table','restaurant-qr','qr'],['pizarra','heroes-wow','pizarra'],['fiestaCarta','celebraciones','celebraciones']];
  await ok('no es solo el cartel: las acciones de un módulo apagado están cerradas para el otro local, sin tocar la base',async()=>{for(const [action,mod,reason] of doors)await withEnv({...LIVE,MODULES_BY_RESTAURANT:`${A}:${mod}`},async()=>{
    rpcs.length=0;const b=await run({restaurantId:B,action});assert.deepEqual([b.status,b.reason],[404,reason],action);assert.deepEqual(rpcs,[],action);const a=await run({restaurantId:A,action}).catch(()=>({}));assert.notDeepEqual([a.status,a.reason],[404,reason],action)})});
  await ok('ninguna llamada se deja el local por el camino',()=>{const dir=new URL('../server/',import.meta.url),bad=[];for(const f of readdirSync(dir))if(f.endsWith('.mjs'))for(const m of readFileSync(new URL(f,dir),'utf8').matchAll(/(\w+Enabled)\((?:e|env|process\.env)?\)(?!=>)/g))if(!['homeEnabled','legalEnabled','tallerEnabled','attentionEnabled','serviciosEnabled'].includes(m[1]))bad.push(f+' · '+m[0]);assert.deepEqual(bad,[])});
  await ok('las rutas del equipo, con sesión: reservas, Studio móvil, resumen de la semana y pizarra, cada una en su local',async()=>{H.setUserResolver(async()=>({id:'dueño',email:'x@example.invalid'}));H.setRpcFactory(()=>async fn=>fn==='staff_actor'?{'*':'owner'}:fn==='restaurant_mobile_places'?[{id:A,name:'A'},{id:B,name:'B'}]:null);
    const token='x.'+Buffer.from(JSON.stringify({amr:[{timestamp:Math.floor(Date.now()/1000)}]})).toString('base64url')+'.x',staff=async(fn,body)=>{const r={setHeader(){},end(b){this.body=b}};await H[fn](Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{authorization:'Bearer '+token},socket:{}}),r);return JSON.parse(r.body)};
    await withEnv({...ALL,...LIVE,MODULES_BY_RESTAURANT:`${A}:reservations-book,studio-movil,week-summary,heroes-wow,tpv-parejas,tpv-envio`},async()=>{
      assert.deepEqual([(await staff('kitchen',{restaurantId:A,action:'reservations-status'})).enabled,(await staff('kitchen',{restaurantId:B,action:'reservations-status'})).enabled],[true,false]);
      assert.deepEqual((await staff('kitchen',{restaurantId:A,action:'movil-locales'})).places?.map(x=>x.id),[A],'solo se ofrecen los locales encendidos');
      for(const [fn,action,reason] of [['kitchen','movil-abrir','movil'],['kitchen','pizarra-leer','pizarra'],['pos','week','week'],['pos','pairs','pairs'],['pos','pairs-save','pairs'],...['out','out-set','out-run','out-resolve','out-codes'].map(a=>['pos',a,'out'])]){const [a,b]=[await staff(fn,{restaurantId:A,action}),await staff(fn,{restaurantId:B,action})];assert.deepEqual([b.status,b.reason],[404,reason],action);assert.notEqual(a.reason,reason,action)}})});
  await ok('la lista no salta la otra puerta: un local que no puede vender en Producción sigue en 503',()=>withEnv({...LIVE,COMMERCE_PRODUCTION_RESTAURANTS:B,MODULES_BY_RESTAURANT:`${A}:caja`},async()=>assert.equal((await run({restaurantId:A,action:'caja-status'})).status,503)));
}

if(part('web')){
  fakeBase(); /* la parte «servidor» deja otra base puesta */
  const {chromium}=await import('playwright'),{startServer}=await import('./static-server.mjs'),{url,server}=await startServer(0),port=new URL(url).port,br=await chromium.launch({args:['--host-resolver-rules=MAP pr.test 127.0.0.1']}),base=`http://pr.test:${port}`;
  const open=async path=>{const p=await(await br.newContext()).newPage();p.asked=[];await p.route('**/api/quotes',async r=>{const b=JSON.parse(r.request().postData()||'{}'),a=await run(b);p.asked.push([b.action,b.restaurantId,a.enabled]);await r.fulfill({status:a.status,json:a})});await p.route('**/api/restaurant-preview-config',r=>r.fulfill({status:404,json:{}}));await p.goto(base+path);return p};
  Object.assign(process.env,LIVE,{MODULES_BY_RESTAURANT:`${A}:carta-pop,sala,celebraciones,heroes-wow,studio-movil,configurador`});
  try{
    await ok('dos webs publicadas iguales: la del local encendido enseña la Carta Pop y la otra se queda con la suya',async()=>{for(const [id,state] of [[A,'awake'],[B,'asleep']]){
      const p=await open('/?restaurantSite='+id);await p.waitForFunction(()=>document.documentElement.dataset.cartaPop,null,{timeout:20000});await p.waitForFunction(s=>document.documentElement.dataset.cartaPop===s,state,{timeout:20000});
      assert.deepEqual(p.asked.filter(x=>x[0]==='carta-pop-status'),[['carta-pop-status',id,id===A]]);assert.equal(await p.locator('#signature').evaluate(x=>x.hidden),id===A);await p.context().close()}});
    await ok('la portada de Food Studio no es ningún local: no pregunta por ninguno',async()=>{const p=await open('/');await p.waitForFunction(()=>window.RestaurantLocal);assert.equal(await p.evaluate(()=>RestaurantLocal.id()),NIL);
      /* la vista previa del Studio es un marco: su local es el del Studio que la contiene */
      assert.equal(await p.evaluate(async A=>{window.RestaurantCloudPreview={projectId:()=>A};const f=document.createElement('iframe');f.src='/?studioPreview=1';document.body.append(f);await new Promise(r=>f.onload=r);for(let i=0;i<100&&!f.contentWindow.RestaurantLocal;i++)await new Promise(r=>setTimeout(r,50));return f.contentWindow.RestaurantLocal.id()},A),A);await p.context().close()});
    for(const [path,action] of [['pantalla.html?r=','sala'],['tu-fiesta.html?r=','celebraciones'],['libro.html?r=','celebraciones'],['pizarra.html?local=','heroes'],['studio-movil.html?local=','movil'],['configurador.html?configurador=ensayo&restaurantSite=','configurador']])
      await ok(`${path.split('?')[0]} pregunta por su local`,async()=>{for(const id of [A,B]){const p=await open('/'+path+id);for(let i=0;i<100&&!p.asked.some(x=>x[0]===action+'-status');i++)await p.waitForTimeout(50);assert.deepEqual(p.asked.find(x=>x[0]===action+'-status'),[action+'-status',id,id===A]);await p.context().close()}});
  }finally{await br.close();server.close()}
}
console.log(`encendido-por-local: ${n} OK`);
