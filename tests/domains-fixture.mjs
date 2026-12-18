import {randomUUID} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {supabaseUser} from '../server/billing-store-supabase.mjs';
import {domainDemo} from '../server/domains/persistent.mjs';

export async function fixture(){
  const {db,rpc}=await pgSandbox();
  const q=(sql,...args)=>db.query(sql,args);
  const owners=[];
  await db.exec('alter table public.restaurant_projects disable trigger user');
  for(let i=0;i<2;i++){
    const user=randomUUID(),restaurantId=randomUUID(),contactId=randomUUID();
    await q("insert into auth.users(id,email) values ($1,$2)",user,user+'@example.invalid');
    await q("insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ensayo','{}')",restaurantId,user);
    await q("insert into public.domain_contacts(id,project_id,holder,email) values ($1,$2,'Demo','demo@example.invalid')",contactId,restaurantId);
    owners.push({user,restaurantId,contactId,authorization:'Bearer '+randomUUID()});
  }
  await db.exec('alter table public.restaurant_projects enable trigger user; set role service_role');
  const userResolver=h=>supabaseUser(h,{url:'https://auth.invalid',apikey:'demo',fetchImpl:async(url,{headers})=>{
    const owner=owners.find(o=>o.authorization===headers.Authorization);
    return owner?Response.json({id:owner.user,email_confirmed_at:owner.unverified?null:'confirmed',is_anonymous:!!owner.anonymous}):new Response(null,{status:401});
  }});
  const run=(owner,body,failOnceAt,attachment,registrar)=>domainDemo({rpc,userResolver,failOnceAt,attachment,registrar},owner.authorization,
    {restaurantId:owner.restaurantId,contactId:owner.contactId,...body});
  return {owners,run,db,q,rpc,userResolver};
}
