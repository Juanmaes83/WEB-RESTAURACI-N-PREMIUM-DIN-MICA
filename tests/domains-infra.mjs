import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {fixture} from './domains-fixture.mjs';
import {domainDemo} from '../server/domains/persistent.mjs';
const {db,owners:[owner],run,rpc,userResolver,q}=await fixture();
try{
 const host='costa.es';
 const {id}=await run(owner,{operation:'reserve',host,requestId:randomUUID()});
 const resume=providers=>domainDemo({rpc,userResolver,...providers},owner.authorization,
   {restaurantId:owner.restaurantId,id,operation:'advance',verified:true,p_host:'ssl:'+host});
 const steps=async()=> (await q("select step from public.provisioning_logs where outcome='succeeded'")).rows.length;
 for(const patch of [{host:'otro.es'},{target:'other.invalid'},{propagated:'true'}]){
   assert.equal((await resume({dns:async()=>({host,target:'edge.example.invalid',propagated:true,...patch})})).failed,'dns');
   assert.equal(await steps(),2);
 }
 assert.equal((await resume({dns:async()=>{throw Error()}})).state,'unknown');
 assert.equal((await resume({attachment:async()=>({name:host,projectId:'otro',verified:true})})).failed,'attach');
 assert.equal(await steps(),3);
 const now=Date.now();
 for(const patch of [{host:'otro.es'},{expires:now-1},{validFrom:now+60000},{trusted:false},{issuer:'otro'}]){
   assert.equal((await resume({tls:async()=>({host,trusted:true,issuer:'demo',validFrom:now-1000,expires:now+60000,...patch})})).failed,'ssl');
   assert.equal(await steps(),4);
   assert.equal((await run(owner,{operation:'list'})).items[0].state,'certificate');
 }
 assert.equal((await resume({})).state,'simulated');
 assert.equal((await resume({})).state,'simulated');
 assert.equal(await steps(),5);
 assert.equal((await q("select public.site_for_host($1) as site",host)).rows[0].site,null);
 console.log('PASS DNS, asociación, vigencia SSL, reanudación sin duplicar y sin publicación');
}finally{await db.close()}
