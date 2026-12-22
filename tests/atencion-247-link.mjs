import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {createHmac,randomBytes} from 'node:crypto';
import {kitchen,setOwnerLookup,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';
const id='11111111-2222-4333-8444-555555555555';
const web='https://prueba.example';
const key=randomBytes(32).toString('hex');
Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',COMMERCE_ALLOW_PRODUCTION:'0',
  RESTAURANT_CONNECT_SECRET:'',RESTAURANT_CONNECT_ORIGIN:web});
setOwnerLookup(async()=>({id,ownerId:'dueno'}));
setUserResolver(async auth=>auth?{id:auth}:null);
setRpcFactory(()=>()=>{throw Error('RPC inesperada')});
async function post(authorization,action='atencion-link'){
  const req=Readable.from([Buffer.from(JSON.stringify({action,restaurantId:id,
    name:'Café & Sol',web:'https://otro.example',exp:'9999999999'}))]);
  Object.assign(req,{method:'POST',headers:{authorization}});
  let body;
  const res={setHeader(k,v){if(k==='Cache-Control')assert.equal(v,'no-store')},end(data){body=JSON.parse(data)}};
  await kitchen(req,res);
  return body;
}
assert.equal((await post()).status,401);
assert.equal((await post('otro')).status,404);
assert.equal((await post('dueno')).status,503);
/* Interruptor apagado por defecto: sin ATTENTION_APP_ORIGIN, el estado dice «apagado» y solo al dueño. */
assert.equal((await post(undefined,'atencion-status')).status,401);
assert.equal((await post('otro','atencion-status')).status,404);
assert.deepEqual(await post('dueno','atencion-status'),{status:200,ok:true,enabled:false});
process.env.RESTAURANT_CONNECT_SECRET=key;
for(const destination of ['','https://restaurant-atencion-247.vercel.app','http://test.invalid','https://test.invalid/path']){
  process.env.ATTENTION_APP_ORIGIN=destination;
  assert.equal((await post('dueno')).status,503);
}
process.env.ATTENTION_APP_ORIGIN='https://atencion.invalid';
process.env.ATTENTION_SYNC_TEST='1';
process.env.ATTENTION_RESTAURANT_ID='other';
assert.equal((await post('dueno')).status,503);
process.env.ATTENTION_RESTAURANT_ID=id;
assert.deepEqual(await post('dueno','atencion-status'),{status:200,ok:true,enabled:true});
const {link,destination}=await post('dueno');
assert.equal(destination,'https://atencion.invalid');
assert.equal(link.web,web);
assert.equal(link.restaurant,id);
const ttl=Number(link.exp)-Math.floor(Date.now()/1000);
assert.ok(ttl>=299&&ttl<=300);
assert.equal(link.sig,createHmac('sha256',key).update(JSON.stringify(['restaurant-connect-v1',id,web,'Café & Sol',link.exp])).digest('hex'));
process.env.RESTAURANT_CONNECT_ORIGIN='http://prueba.example';
assert.equal((await post('dueno')).status,503);
process.env.RESTAURANT_CONNECT_ORIGIN=web;
process.env.VERCEL_ENV='production';
assert.equal((await post('dueno')).status,503);
assert.notEqual((await post('dueno','atencion-status')).enabled,true);   /* en Producción, nunca encendida */
console.log('PASS firma de dueño, origen fijo, caducidad y producción cerrada');
