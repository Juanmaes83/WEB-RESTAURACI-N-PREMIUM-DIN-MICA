import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
const {db}=await pgSandbox();
const q=(sql,...args)=>db.query(sql,args);
const a=randomUUID(),b=randomUUID(),contact=randomUUID(),id=randomUUID(),request=randomUUID();
try{
 await db.exec('alter table public.restaurant_projects disable trigger user');
 for(const project of [a,b]){
   await q("insert into auth.users(id,email) values ($1,$2)",project,project+'@example.invalid');
   await q("insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$1,'Ensayo','{}')",project);
 }
 for(const table of ['domains','domain_contacts','provisioning_logs']){
   assert.equal((await q("select relrowsecurity from pg_class where oid=$1::regclass",'public.'+table)).rows[0].relrowsecurity,true);
   for(const role of ['anon','authenticated']){
     await db.exec('set role '+role);
     for(const op of ['select * from ','delete from '])await assert.rejects(q(op+'public.'+table),{code:'42501'});
     await db.exec('reset role');
   }
 }
 await db.exec('set role service_role');
 await q("insert into public.domain_contacts(id,project_id,holder,email) values ($1,$2,'Prueba','local@example.invalid')",contact,a);
 const add=(project,host,req=randomUUID(),key=randomUUID())=>q("insert into public.domains(id,project_id,contact_id,host,request_id,annual_cents,monthly_cents,status) values ($1,$2,$3,$4,$5,2500,1500,'paid')",key,project,contact,host,req);
 await add(a,'ejemplo.es',request,id);
 await assert.rejects(add(b,'otro.es'),{code:'23503'});
 for(const host of ['WWW.es','-mal.es','mal-.es','otro.es/path','www.otro.es','xn--abc.com'])await assert.rejects(add(a,host),{code:'23514'});
 await assert.rejects(add(a,'ejemplo.es'),{code:'23505'});
 await assert.rejects(add(a,'otro.es',request),{code:'23505'});
 const log=n=>q("insert into public.provisioning_logs(domain_id,step,operation_id,attempt,outcome) values ($1,'register',$2,$3,'succeeded')",id,request,n);
 await log(1);
 await assert.rejects(log(2),{code:'23505'});
 await assert.rejects(q('delete from public.provisioning_logs'),{code:'42501'});
 assert.equal((await q("select public.site_for_host('ejemplo.es') as site")).rows[0].site,null);
 console.log('PASS permisos, aislamiento, formato, duplicados, registro y ausencia de publicación');
}finally{await db.close()}
