/* Alta rápida de productores desde Google (server/places.mjs + /api/kitchen action places). Google simulado.
   node tests/places-google.mjs */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {placesClient} from '../server/places.mjs';
import * as H from '../server/commerce-http.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555';
const GOOGLE={places:[{id:'ChIJ1',displayName:{text:'Quesos La Granja'},formattedAddress:'Partida X, 46800 Xàtiva, Valencia',
  addressComponents:[{longText:'Xàtiva',types:['locality']}],websiteUri:'https://example.invalid',primaryTypeDisplayName:{text:'Quesería'}}]};
let seen;const fake=async(url,init)=>{seen={url,init};return {ok:true,json:async()=>GOOGLE}};

await ok('busca en Google con la clave solo en el servidor y devuelve nombre, zona y dirección',async()=>{
  const r=await placesClient({apiKey:'k',fetchImpl:fake}).search('quesos xativa');
  assert.equal(seen.init.headers['X-Goog-Api-Key'],'k');assert.match(seen.init.headers['X-Goog-FieldMask'],/displayName/);
  assert.equal(JSON.parse(seen.init.body).regionCode,'ES');
  assert.deepEqual([r.results[0].name,r.results[0].zone,r.results[0].kind],['Quesos La Granja','Xàtiva','Quesería']);
  assert.equal('photos' in r.results[0],false);
});
await ok('sin clave → places-off (el Studio ofrece alta manual); consulta corta → 422; Google falla → 502',async()=>{
  assert.equal((await placesClient({apiKey:'',fetchImpl:fake}).search('quesos')).reason,'places-off');
  assert.equal((await placesClient({apiKey:'k',fetchImpl:fake}).search('qu')).status,422);
  assert.equal((await placesClient({apiKey:'k',fetchImpl:async()=>({ok:false,status:403})}).search('quesos')).status,502);
});
await ok('ruta: solo dueño, encargado o editor; cocina no',async()=>{
  H.setRpcFactory(()=>async(fn,a)=>fn==='staff_actor'?({u1:{'*':'owner'},u2:{centro:'kitchen'}})[a.p_user]:null);
  H.setUserResolver(async h=>({'Bearer o':{id:'u1'},'Bearer k':{id:'u2'}})[h]||null);H.setPlacesFetch(fake);
  const call=async(auth)=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',GOOGLE_PLACES_API_KEY:'k'});
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.kitchen(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R,action:'places',q:'quesos xativa'}))]),{method:'POST',headers:{authorization:auth}}),r);
    for(const k of ['COMMERCE_ENABLED','VERCEL_ENV','GOOGLE_PLACES_API_KEY'])if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call('Bearer o')).results[0].name,'Quesos La Granja');
  assert.equal((await call('Bearer k')).status,403);
  assert.equal((await call('')).status,401);
});
console.log(`PASS alta de productores desde Google · ${n}/${n}`);
