import assert from 'node:assert/strict';
import {randomBytes,randomUUID,createHmac} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {contact,setRpcFactory} from '../server/commerce-http.mjs';
import {contactService} from '../server/contact.mjs';
import {customersService} from '../server/customers.mjs';

const restaurantId=randomUUID(), workspace=randomUUID(), owner=randomUUID(), id=randomUUID();
const key=randomBytes(32).toString('hex');
Object.assign(process.env,{VERCEL_ENV:'preview',COMMERCE_ENABLED:'1',ATTENTION_SYNC_TEST:'1',
  ATTENTION_WORKSPACE_ID:workspace,ATTENTION_RESTAURANT_ID:restaurantId,ATTENTION_SYNC_SECRET:key});
const {db,rpc}=await pgSandbox();
/* La proyección de Atención es candidata (no está en supabase/migrations): se carga solo en esta prueba. */
await db.exec(await readFile(new URL('../supabase/candidates/attention_sync.sql',import.meta.url),'utf8'));
setRpcFactory(()=>rpc);
const base={workspace,contact:id,id:randomUUID(),at:new Date(Date.now()-10000).toISOString()};
const grant={...base,kind:'grant',consent:'studio-profile-v1',name:'Ana',email:'ana@example.invalid'};
const issue={...base,id:randomUUID(),kind:'complaint',message:'El pedido llegó tarde'};
function signed(event,stamp=Date.now()){
  const signature=createHmac('sha256',key).update(JSON.stringify(['attention-v1',restaurantId,stamp,event])).digest('hex');
  return {action:'attention-sync',restaurantId,event,stamp,signature};
}
async function post(body){
  const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}});
  let result;
  await contact(req,{setHeader(){},end(s){result=JSON.parse(s)}});
  return result;
}
try{
  await db.query('insert into auth.users(id) values ($1)',[owner]);
  await db.exec('alter table public.restaurant_projects disable trigger user');
  await db.query("insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Demo','{}')",[restaurantId,owner]);
  const inbox=contactService({rpc,restaurantId});
  const customers=customersService({rpc,restaurantId});
  const actor={kind:'staff',orgId:restaurantId,userId:owner,roles:{'*':'owner'}};
  const search=()=>customers.staffSearch(actor,'Ana');
  assert.equal((await post({...signed(grant),event:issue})).status,403);
  assert.equal((await post(signed(grant,Date.now()-400000))).status,403);
  assert.equal((await post(signed({...grant,workspace:randomUUID()}))).status,403);
  assert.equal((await post({...signed(grant),restaurantId:randomUUID()})).status,403);
  assert.equal((await post(signed({...grant,consent:null}))).status,422);
  assert.equal((await post(signed(grant))).applied,true);
  assert.equal((await post(signed(grant))).unchanged,true);
  assert.equal((await search()).rows.length,1);
  assert.equal((await customers.staffSearch({...actor,roles:{}},'')).status,403);
  const revoke={...base,id:randomUUID(),at:new Date().toISOString(),kind:'revoke'};
  assert.equal((await post(signed(revoke))).applied,true);
  assert.equal((await post(signed(grant))).unchanged,true);
  assert.deepEqual((await search()).rows,[]);
  assert.equal((await db.query('select email from public.attention_people')).rows[0].email,null);
  const results=await Promise.all([post(signed(issue)),post(signed(issue))]);
  assert.equal(results.filter(r=>r.applied).length,1);
  assert.equal(results.filter(r=>r.duplicate).length,1);
  const messages=await inbox.list();
  assert.equal(messages.length,1);
  assert.match(messages[0].message,/Queja .*El pedido llegó tarde/);
  await inbox.remove(messages[0].id);
  assert.equal((await post(signed(issue))).duplicate,true);
  assert.equal((await inbox.list()).length,0);
  process.env.VERCEL_ENV='production';
  process.env.COMMERCE_ALLOW_PRODUCTION='1';
  assert.equal((await post(signed(grant))).status,503);
  console.log('PASS firma, ámbito, consentimiento, retirada, duplicados, borrado y producción');
} finally {await db.close()}
