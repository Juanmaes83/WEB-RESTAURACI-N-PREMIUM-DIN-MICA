// HTTP → permisos → servicio → PostgreSQL efímero. Nunca usa una URL ni una clave de Supabase.
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {Readable} from 'node:stream';
import {createRequire} from 'node:module';
import {pgSandbox} from './pg-sandbox.mjs';
import * as H from '../../server/commerce-http.mjs';
const model=createRequire(import.meta.url)('../../project-model.js');
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const owner=randomUUID(),editor=randomUUID(),other=randomUUID(),manager=randomUUID();
export async function entornoAcciones(){
  const {db,rpc}=await pgSandbox();
const sql=async(q,args=[])=>(await db.query(q,args)).rows;
const env=process.env;
try{
  await db.exec(await readFile(new URL('../../supabase/candidates/acciones.sql',import.meta.url),'utf8'));
  for(const id of [owner,editor,other,manager])await sql('insert into auth.users(id) values ($1)',[id]);
  await db.exec('alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user');
  const locations=['local-a','local-b'].map(id=>({id,timezone:'Europe/Madrid'}));
  const snapshot=JSON.stringify(model.normalize({config:{modules:{storefront:{locations,checkout:{promos:[{code:'MESA10',kind:'percent',percent:10,maxUses:1}]}}}}}));
  for(const r of [R1,R2]){
    await sql("insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ensayo',$3)",[r,owner,snapshot]);
    await sql('insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,7,$2)',[r,snapshot]);
  }
  for(const [id,role] of [[editor,'editor'],[manager,'manager']]){
    await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a',$3)",[R1,id,role]);
  }
  process.env={PATH:env.PATH,HOME:env.HOME,PLAYWRIGHT_BROWSERS_PATH:env.PLAYWRIGHT_BROWSERS_PATH,COMMERCE_ENABLED:'1',PUBLICAR_REDES_TEST:'1',VERCEL_ENV:'preview'};
  H.setRpcFactory(()=>rpc);
  H.setUserResolver(async id=>id?{id}:null);
  const http=async(body,user,handler=H.orders)=>{
    const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{authorization:user}});
    const res={setHeader(){},end(s){this.body=JSON.parse(s)}};
    await handler(req,res);
    if(res.statusCode!==res.body.status)throw Error("HTTP status");
    return res.body;
  };
  const post=(op,fields={},user=owner,restaurantId=R1)=>http({action:'acciones-studio',restaurantId,op,clave:randomUUID(),...fields},user);
  return {R1,R2,owner,editor,other,manager,sql,post,http,quotes:body=>http(body,null,H.quotes),rpc,exec:q=>db.exec(q),close:async()=>{process.env=env;await db.close()}};
}catch(e){process.env=env;await db.close();throw e}
}
