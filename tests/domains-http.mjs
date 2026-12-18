import {Readable} from 'node:stream';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixture} from './domains-fixture.mjs';
import {quotes,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';

const {db,owners:[a,b],rpc,userResolver}=await fixture();
setRpcFactory(()=>rpc);
setUserResolver(userResolver);
const body={action:'domain-demo',operation:'reserve',restaurantId:a.restaurantId,
  host:'marea.es',profile:'company',confirmHolder:true,requestId:randomUUID()};
async function post(authorization,patch={}){
 const req=Readable.from([Buffer.from(JSON.stringify({...body,...patch}))]);
 req.method='POST';
 req.headers={authorization};
 let result;
 await quotes(req,{setHeader(){},end(s){result=JSON.parse(s)}});
 return result;
}
try{
 process.env.COMMERCE_ENABLED='1';
 process.env.VERCEL_ENV='preview';
 delete process.env.ENABLE_DOMAIN_PROVISIONING;
 assert.equal((await post(a.authorization)).status,503);
 process.env.ENABLE_DOMAIN_PROVISIONING='1';
 process.env.VERCEL_ENV='production';
 process.env.COMMERCE_ALLOW_PRODUCTION='1';
 assert.equal((await post(a.authorization)).status,503);
 process.env.VERCEL_ENV='preview';
 assert.equal((await post()).status,401);
 assert.equal((await post(b.authorization,{userId:a.user})).status,403);
 for(const patch of [{confirmHolder:false},{profile:'unknown'},{contactId:a.contactId}]){
   assert.equal((await post(a.authorization,patch)).status,422);
 }
 const r=await post(a.authorization);
 assert.equal((await post(a.authorization)).id,r.id);
 assert.equal((await post(a.authorization,{profile:'individual'})).status,409);
 assert.equal((await db.query("select demo_tax_id from public.domain_contacts where demo_profile='company'")).rows[0].demo_tax_id,'DEMO-SL');
 assert.equal(r.status,200);
 assert.equal((await post(a.authorization,{operation:'advance',id:r.id})).state,'registration-pending');
 assert.equal((await post(a.authorization,{operation:'list'})).items[0].id,r.id);
 assert.deepEqual((await post(b.authorization,{operation:'list',restaurantId:b.restaurantId})).items,[]);
 for(const state of ['registered','configured','certificate']){
   assert.equal((await post(a.authorization,{operation:'advance',id:r.id})).state,'provisioning');
   assert.equal((await post(a.authorization,{operation:'list'})).items[0].state,state);
 }
 assert.equal((await post(a.authorization,{operation:'advance',id:r.id})).state,'simulated');
 delete process.env.ENABLE_DOMAIN_PROVISIONING;
 assert.equal((await post(a.authorization)).status,503);
 console.log('PASS /api/quotes acceso de dueño, producción bloqueada y apagado inmediato');
}finally{await db.close()}
