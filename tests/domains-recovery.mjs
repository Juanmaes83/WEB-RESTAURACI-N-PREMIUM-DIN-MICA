import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixture} from './domains-fixture.mjs';
const {db,owners:[a,b],run,q}=await fixture();
try{
 const {id}=await run(a,{operation:'reserve',host:'costa.es',requestId:randomUUID()});
 const calls=[];
 const advance=patch=>run(a,{operation:'advance',id,p_active:true},null,undefined,async r=>{
   calls.push(r.state);
   if(r.state==='create')throw Error('Respuesta perdida');
   return {...r,domainID:'123',status:'active',...patch};
 });
 assert.equal((await advance()).state,'unknown');
 for(const patch of [{host:'otro.es'},{holder:b.contactId},{operation:b.user},{status:'error'}]){
   assert.equal((await advance(patch)).state,'unknown');
 }
 for(const status of ['register-init','register-pending']){
   assert.equal((await advance({status})).state,'registration-pending');
 }
 assert.equal((await advance({domainID:'456'})).state,'unknown');
 assert.equal((await q("select * from public.provisioning_logs where step='dns'")).rows.length,0);
 for(const r of await Promise.all([advance(),advance()]))assert.equal(r.state,'simulated');
 assert.equal(calls.filter(s=>s==='create').length,1);
 assert.equal((await q("select * from public.provisioning_logs where outcome='succeeded'")).rows.length,5);
 console.log('PASS respuesta perdida, titular, operación, referencia, pendientes, reintento concurrente');
 await db.exec('set role authenticated');
 const publish=version=>q('select public.restaurant_publish_preview($1,$2) as id',a.restaurantId,version);
 const login=actor=>q("select set_config('request.jwt.claim.sub',$1,false)",actor.user);
 await login(b);
 await assert.rejects(publish(1),{code:'42501'});
 await login(a);
 await db.exec(`set request.jwt.claims='{"is_anonymous":true}'`);
 await assert.rejects(publish(1),{code:'42501'});
 await db.exec(`set request.jwt.claims='{}'`);
 await assert.rejects(publish(2),{code:'40001'});
 assert.equal((await publish(1)).rows[0].id,(await publish(1)).rows[0].id);
 console.log('PASS publicación de prueba, propietario, anónimo, versión, repetición');
}finally{await db.close()}
