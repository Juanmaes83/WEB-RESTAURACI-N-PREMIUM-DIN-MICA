/* M12 · «Probar respuestas»: motor de respuestas con la carta publicada y su puerta en /api/kitchen.
     node tests/m12-respuestas-unit.mjs
   Sin red, sin base de datos y sin navegador: rpc, sesión y dueño simulados; datos ficticios. */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {answerQuestion,matchDishes,publishedTexts,respuestasEnabled,respuestasService,norm} from '../server/respuestas-publicadas.mjs';
import {factsFromSnapshot} from '../server/facts.mjs';
import {kitchen,setOwnerLookup,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';
import {R,OWNER,BASE,SNAPSHOT,fakeRpc} from './support/m12-fixture.mjs';
import {createRequire} from 'node:module';
const projectModel=createRequire(import.meta.url)('../project-model.js');

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const facts=factsFromSnapshot(SNAPSHOT,{version:3,restaurantId:R,baseUrl:BASE});
const texts=publishedTexts(projectModel.toRuntime(SNAPSHOT).config);
const SAT=new Date('2026-12-26T12:00:00Z');   /* sábado en Madrid */
const ask=q=>answerQuestion(facts,q,{texts,now:SAT});
const derived=(a,reason)=>{assert.equal(a.kind,'derive',a.text);assert.equal(a.reason,reason,a.text);assert.match(a.text,/persona del equipo/)};

await ok('interruptor · solo ATENCION_RESPUESTAS_TEST=1 y nunca en Producción',()=>{
  assert.equal(respuestasEnabled({ATENCION_RESPUESTAS_TEST:'1',VERCEL_ENV:'preview'}),true);
  assert.equal(respuestasEnabled({ATENCION_RESPUESTAS_TEST:'1'}),true);
  assert.equal(respuestasEnabled({ATENCION_RESPUESTAS_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(respuestasEnabled({ATENCION_RESPUESTAS_TEST:'true',VERCEL_ENV:'preview'}),false);
  assert.equal(respuestasEnabled({}),false);
});

await ok('normaliza tildes y signos; busca platos por su nombre (solo activos)',()=>{
  assert.equal(norm('¿Abrís el SÁBADO?'),'abris el sabado');
  assert.deepEqual(matchDishes(facts.menu,'¿cuánto cuesta el arroz?').map(d=>d.name),['Arroz a banda']);
  assert.deepEqual(matchDishes(facts.menu,'¿tenéis croquetas?').map(d=>d.name),['Croquetas caseras']);
  assert.deepEqual(matchDishes(facts.menu,'¿hay paella?'),[]);   /* el plato retirado no existe para el cliente */
});

await ok('respuesta con fuente · horario de un día, de hoy y de la semana',()=>{
  let a=ask('¿A qué hora abrís el sábado?');
  assert.equal(a.kind,'answer');assert.equal(a.reason,'hours');
  assert.match(a.text,/sábado: 13:00–16:30 y 20:00–00:30/);
  assert.deepEqual(a.sources,['Carta publicada (versión 3) · horario de «MAREA Puerto»']);
  assert.match(ask('¿Abrís el lunes?').text,/lunes: cerrado/);
  assert.match(ask('¿abrís hoy?').text,/sábado/);
  assert.match(ask('¿abrís mañana?').text,/domingo: 13:00–16:00/);
  a=ask('¿Cuál es vuestro horario?');
  assert.match(a.text,/martes: 13:00–16:00 y 20:00–23:30/);assert.match(a.text,/domingo/);
});

await ok('respuesta con fuente · dirección, contacto, reparto, carta y reservar en general',()=>{
  let a=ask('¿Dónde estáis?');
  assert.equal(a.kind,'answer');assert.match(a.text,/Muelle Ficticio 1/);assert.match(a.sources[0],/dirección de «MAREA Puerto»/);
  a=ask('¿Qué teléfono o correo tenéis?');assert.equal(a.reason,'contact');assert.match(a.text,/hola@marea\.invalid/);
  a=ask('¿Hacéis reparto a domicilio?');assert.equal(a.reason,'delivery');assert.match(a.text,/hace reparto/);assert.match(a.text,/se comprueban al pedir/);
  a=ask('¿Me enseñas la carta?');assert.equal(a.reason,'menu');assert.match(a.text,/3 platos/);
  a=ask('¿Se puede reservar?');assert.equal(a.kind,'answer');assert.equal(a.reason,'reserve');assert.match(a.text,/reservas\.invalid/);
});

await ok('respuesta con fuente · si hay un plato y su precio',()=>{
  let a=ask('¿Cuánto cuesta el arroz a banda?');
  assert.equal(a.kind,'answer');assert.equal(a.reason,'dish');
  assert.match(a.text,/«Arroz a banda» cuesta 18 €/);
  assert.deepEqual(a.sources,['Carta publicada (versión 3) · «Arroz a banda»']);
  a=ask('¿Tenéis tarta de queso?');assert.equal(a.kind,'answer');assert.match(a.text,/7 €/);
});

await ok('terraza · solo si la web publicada la menciona, citándola',()=>{
  const a=ask('¿Tenéis terraza?');
  assert.equal(a.kind,'answer');assert.equal(a.reason,'terrace');
  assert.match(a.text,/«Terraza sobre el muelle»/);assert.deepEqual(a.sources,['Web publicada · Atmósfera']);
  const sin=answerQuestion(facts,'¿Tenéis terraza?',{texts:[],now:SAT});
  derived(sin,'missing');
});

await ok('alérgenos · siempre se derivan; como mucho se cita la ficha publicada',()=>{
  let a=ask('¿La tarta de queso lleva gluten?');
  derived(a,'allergen');
  assert.match(a.text,/La ficha publicada de «Tarta de queso» declara: Lácteos y Gluten\./);
  assert.match(a.text,/confírmalo con el personal/);
  assert.deepEqual(a.sources,['Carta publicada (versión 3) · alérgenos de «Tarta de queso»']);
  a=ask('Soy celíaco, ¿qué puedo comer?');derived(a,'allergen');assert.deepEqual(a.sources,[]);
  a=ask('¿Las croquetas tienen alérgenos?');derived(a,'allergen');assert.match(a.text,/no indica alérgenos; eso no garantiza/);
  a=ask('Tengo alergia al marisco, ¿el arroz a banda cuánto cuesta?');derived(a,'allergen');   /* gana la alergia */
});

await ok('quejas y petición de una persona · siempre se derivan',()=>{
  derived(ask('Quiero poner una queja'),'complaint');
  derived(ask('El arroz estaba frío y han tardado una hora'),'complaint');
  derived(ask('Quiero hablar con el encargado'),'complaint');
  assert.deepEqual(ask('Quiero poner una queja').sources,[]);
});

await ok('pagos · siempre se derivan',()=>{
  derived(ask('¿Se puede pagar con tarjeta?'),'payment');
  derived(ask('Me habéis cobrado dos veces'),'payment');
  derived(ask('¿Me podéis mandar la factura?'),'payment');
});

await ok('reservas concretas · siempre se derivan (con el enlace publicado)',()=>{
  let a=ask('Quiero reservar mesa para 4 el sábado a las 21:00');
  derived(a,'booking');assert.equal(a.link,'https://reservas.invalid/marea');
  derived(ask('¿Podéis cancelar mi reserva?'),'booking');
  derived(ask('Reserva para dos personas mañana'),'booking');
});

await ok('dato ausente → derivar, sin inventar',()=>{
  for(const q of ['¿Tenéis parking?','¿Hay wifi?','¿Cuánto cuesta la paella?','¿Abrís el 31 de diciembre?','¿Admitís perros?']){
    const a=ask(q);derived(a,'missing');
  }
  /* plato sin precio publicado: se dice que está, pero el precio no se inventa */
  const a=ask('¿Cuánto cuestan las croquetas?');derived(a,'missing');assert.match(a.text,/sin precio publicado/);
  derived(ask(''),'empty');derived(ask('x'.repeat(301)),'too-long');
});

await ok('servicio · solo la carta publicada; sin publicar → 404; pregunta inválida → 4xx',async()=>{
  const s=respuestasService({rpc:fakeRpc(),restaurantId:R,baseUrl:BASE,now:SAT});
  const r=await s.ask('¿Dónde estáis?');
  assert.equal(r.status,200);assert.equal(r.answer.kind,'answer');
  assert.equal((await respuestasService({rpc:fakeRpc({published:false}),restaurantId:R,baseUrl:BASE}).ask('¿Dónde estáis?')).status,404);
  assert.equal((await s.ask('')).status,422);assert.equal((await s.ask(42)).status,422);
  assert.equal((await s.ask('x'.repeat(301))).status,413);
  assert.throws(()=>respuestasService({rpc:fakeRpc(),restaurantId:'nope'}));
});

/* /api/kitchen real con sesión, dueño y rpc simulados */
Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',COMMERCE_ALLOW_PRODUCTION:'0',PUBLIC_BASE_URL:BASE});
delete process.env.ATENCION_RESPUESTAS_TEST;
let published=true;
setOwnerLookup(async id=>id===R?{id,ownerId:OWNER}:null);
setUserResolver(async auth=>auth?{id:auth.replace(/^Bearer /,'')}:null);
setRpcFactory(()=>(name,args)=>fakeRpc({published})(name,args));
async function post(user,body){
  const req=Readable.from([Buffer.from(JSON.stringify({restaurantId:R,...body}))]);
  Object.assign(req,{method:'POST',headers:user?{authorization:'Bearer '+user}:{}});
  let out;const res={setHeader(){},end(d){out=JSON.parse(d)}};
  await kitchen(req,res);return out;
}
await ok('/api/kitchen · apagado por defecto: estado false y probar → 404',async()=>{
  assert.deepEqual(await post(OWNER,{action:'respuestas-status'}),{status:200,ok:true,enabled:false});
  assert.equal((await post(OWNER,{action:'respuestas-probar',question:'¿Dónde estáis?'})).status,404);
});
await ok('/api/kitchen · solo el dueño (sin sesión 401, ajeno 404)',async()=>{
  process.env.ATENCION_RESPUESTAS_TEST='1';
  assert.equal((await post(null,{action:'respuestas-status'})).status,401);
  assert.equal((await post('otra-persona',{action:'respuestas-status'})).status,404);
  assert.equal((await post('otra-persona',{action:'respuestas-probar',question:'¿Dónde estáis?'})).status,404);
});
await ok('/api/kitchen · encendido en Preview responde con fuente y deriva lo sensible',async()=>{
  assert.deepEqual(await post(OWNER,{action:'respuestas-status'}),{status:200,ok:true,enabled:true});
  const a=await post(OWNER,{action:'respuestas-probar',question:'¿Cuánto cuesta el arroz a banda?'});
  assert.equal(a.status,200);assert.equal(a.answer.kind,'answer');assert.match(a.answer.sources[0],/Carta publicada/);
  const b=await post(OWNER,{action:'respuestas-probar',question:'¿La tarta de queso lleva gluten?'});
  assert.equal(b.answer.kind,'derive');assert.equal(b.answer.reason,'allergen');
  published=false;
  assert.equal((await post(OWNER,{action:'respuestas-probar',question:'¿Dónde estáis?'})).reason,'unpublished');
  published=true;
});
await ok('/api/kitchen · en Producción nunca se enciende, aunque esté la variable',async()=>{
  process.env.VERCEL_ENV='production';process.env.COMMERCE_ALLOW_PRODUCTION='1';process.env.COMMERCE_PRODUCTION_RESTAURANTS=R;   /* hasta con el local habilitado */
  assert.deepEqual(await post(OWNER,{action:'respuestas-status'}),{status:200,ok:true,enabled:false});
  assert.equal((await post(OWNER,{action:'respuestas-probar',question:'¿Dónde estáis?'})).status,404);
});
console.log(`PASS ${n}/${n} M12 respuestas publicadas (unitaria)`);
