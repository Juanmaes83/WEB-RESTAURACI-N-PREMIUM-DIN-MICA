import {PGlite} from '@electric-sql/pglite';
import {fixture} from './domains-fixture.mjs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const {db,owners:[a,b],run,q,rpc}=await fixture();
try{
 const order={operation:'reserve',host:' Demo.COM ',requestId:randomUUID(),annualCents:1,mode:'live'};
 for(const authorization of [undefined,'Bearer '+randomUUID()]){
   assert.equal((await run({...a,authorization},order)).status,401);
 }
 for(const flag of ['anonymous','unverified']){
   a[flag]=true;
   assert.equal((await run(a,order)).status,401);
   delete a[flag];
 }
 assert.equal((await run(b,{...order,restaurantId:a.restaurantId,contactId:a.contactId,user:a.user})).status,403);
 assert.equal((await run(a,{...order,contactId:b.contactId})).status,403);
 for(const role of ['anon','authenticated']){
   await db.exec('set role '+role);
   await assert.rejects(rpc('domain_demo',{p_project:a.restaurantId,p_user:a.user,p_action:'quote'}),{code:'42501'});
 }
 await db.exec('set role service_role');
 const results=await Promise.all( [run(a,order),run(b,{...order,host:'demo.com'})] );
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
 const i=results.findIndex(x=>x.id),winner=[a,b][i],other=[b,a][i],id=results[i].id;
 assert.equal((await run(winner,order)).id,id);
 assert.equal((await run(winner,{...order,host:'distinto.es'})).status,409);
 assert.equal((await run(other,{operation:'quote',host:'demo.com'})).reason,'taken');
 assert.deepEqual((await q('select mode,annual_cents,monthly_cents from public.domains')).rows,
   [{mode:'test',annual_cents:2500,monthly_cents:1500}]);
 const advance={operation:'advance',id};
 assert.equal((await run(other,advance)).status,404);
 assert.equal((await run(winner,advance,'dns')).failed,'dns');
 // Restaurar la base en otra instancia, sin conservar el servicio original.
 const restored=new PGlite({loadDataDir:await db.dumpDataDir()});
 try{
   await restored.exec('set role service_role');
   const resume=(proof=null)=>restored.query("select public.domain_demo($1,$2,'advance',p_id=>$3,p_host=>$4) as r",[winner.restaurantId,winner.user,id,proof]);
   for(const [stage,proof] of [['dns','dns:demo.com'],['attachment','demo.com'],['ssl','ssl:demo.com']]){
     assert.equal((await resume()).rows[0].r.state,'check-'+stage);
     await resume(proof);
   }
   assert.equal((await resume()).rows[0].r.state,'simulated');
   assert.equal((await restored.query("select count(*)::int n from public.provisioning_logs where outcome='succeeded'")).rows[0].n,5);
 }finally{await restored.close()}
 for(const [projectId,state] of [['demo','verification-required'],['wrong','unknown']]){
   const r=await run(winner,{...advance,host:'demo.com',verified:true},null,async name=>({name,projectId,verified:false}));
   assert.equal(r.state,state);
   assert.equal((await q("select count(*)::int n from public.provisioning_logs where step in ('attach','ssl')")).rows[0].n,0);
 }
 const saved=winner.authorization;
 winner.authorization=null;
 assert.equal((await run(winner,advance)).status,401);
 winner.authorization=saved;
 for(const r of await Promise.all([run(winner,advance),run(winner,advance)]))assert.equal(r.state,'simulated');
 assert.equal((await q("select count(*)::int n from public.provisioning_logs where outcome='succeeded'")).rows[0].n,5);
 assert.equal((await run(other,order)).status,409);
 const pending={...order,requestId:randomUUID(),host:'libre.es'};
 const hold=await run(a,pending);
 await q("update public.domains set expires_at=now()-interval '1 second' where id=$1",hold.id);
 assert.equal((await run(b,pending)).status,200);
 assert.equal((await run(a,{...advance,id:hold.id})).reason,'closed');
 assert.equal((await run(a,pending)).reason,'closed');
 console.log('PASS Auth simulado, propietario, dos solicitudes, caducidad, recuperación y cinco pasos únicos');
}finally{await db.close()}
