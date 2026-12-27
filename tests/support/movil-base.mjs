/* Studio móvil · base y servidor de las pruebas: Postgres en memoria con las migraciones de verdad y la candidata,
   el servicio real y personas FICTICIAS. Lo usan studio-movil-pg.mjs y studio-movil-e2e.mjs */
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './pg-sandbox.mjs';
import {movilService} from '../../server/movil.mjs';
import {kitchenService} from '../../server/kitchen.mjs';
export const U=k=>`${k.repeat(8)}-${k.repeat(4)}-4${k.repeat(3)}-8${k.repeat(3)}-${k.repeat(12)}`;
export const WHO={owner:U('a'),manager:U('b'),editor:U('c'),kitchen:U('d'),attention:U('e'),other:U('f'),nuevo:U('9')},R1=U('1'),R2=U('2');
/* token con la hora en que se escribió la contraseña; en la vida real lo firma y lo valida Supabase */
export const bearer=(who,ago=0,now=Date.now())=>`Bearer x.${Buffer.from(JSON.stringify({sub:WHO[who]||who,amr:[{method:'password',timestamp:Math.floor(now/1000)-ago}]})).toString('base64url')}.x`;
const dish=(id,name,price,image,allergens='',x={})=>({id,name,meta:'',short:'Ficticio.',price,image,ingredients:'',origin:'',technique:'',pairing:'',note:'',allergens,enabled:true,...x});
const A='assets/biblioteca/momentos-antojo/';
export const SNAPSHOT=()=>({schemaVersion:5,name:'Casa Prueba',status:'draft',brand:{name:'Casa Prueba',logoText:'Casa Prueba',accent:'#8f1d16'},
  content:{hero:{kicker:'Cocina de mercado',line1:'Casa Prueba',line2:'a fuego lento',body:'Cocina de temporada, sin prisa.',cta:'Ver la carta'},visit:{title:'Ven a comer',address:'Calle Ficticia, 1',service:'Martes a domingo',contact:'hola@example.invalid'}},
  media:{hero:{type:'image',url:A+'plato-con-migas.webp'}},
  menu:{dishes:[dish('croq','Croquetas de jamón','9,50 €',A+'croqueta-1.webp','Gluten, lácteos'),dish('gamb','Gambas al ajillo','14 €',A+'gambas-al-ajillo.webp','Crustáceos'),dish('chul','Chuleta a la brasa','24 €',A+'chuleta-a-la-brasa.webp','Ninguno declarado'),dish('alca','Alcachofas fritas','11 €',A+'alcachofas-fritas.webp','Gluten'),dish('carr','Carrillera melosa al vino','17 €',A+'carrillera-al-vino.webp','')]},
  modules:{momentos:{schedule:{tz:'Europe/Madrid',week:{2:[['13:00','16:00']]},closedDates:[]}}},
  id:'casa-prueba',motion:{},productDetail:{},experiences:{},seoGeo:{},publish:{},
  extensions:{i18n:{es:{hero:{line1:'Casa Prueba'},dishes:{croq:{name:'Croquetas de jamón',short:'Ficticio.'}}},en:{dishes:{croq:{name:'Ham croquettes',price:'9.50 €',allergens:'Gluten, dairy'}}}}}});
export async function base(){
  const {db,rpc:raw}=await pgSandbox();await db.exec(await readFile(new URL('../../supabase/candidates/restaurant_mobile_studio.sql',import.meta.url),'utf8'));
  for(const [k,id] of Object.entries(WHO))await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,k+'@example.invalid']);
  for(const [id,who] of [[R1,WHO.owner],[R2,WHO.other]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Casa Prueba',$3)`,[id,who,JSON.stringify(SNAPSHOT())]);
  for(const k of ['manager','editor','kitchen','attention'])await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'*',$3)`,[R1,WHO[k],k]);
  /* una consulta detrás de otra: el papel (role) es de la conexión */
  let tail=Promise.resolve();const lock=f=>{const p=tail.then(f);tail=p.catch(()=>{});return p};
  const admin=(sql,args)=>lock(async()=>{await db.exec('reset role');return (await db.query(sql,args)).rows});
  const as=(role,f)=>lock(async()=>{await db.exec(`reset role; set role ${role}`);try{return await f()}finally{await db.exec('reset role')}});
  const rpc=(n,a)=>as('service_role',()=>raw(n,a));
  const row=async(id=R1)=>(await admin(`select * from public.restaurant_projects where id=$1`,[id]))[0];
  const logs=()=>admin(`select * from public.restaurant_mobile_log order by created_at`);
  /* el Studio del ordenador guarda como siempre: su sesión y su número de versión */
  const desktop=async(change,who='owner')=>{const r=await row(),s=r.snapshot;change(s);return admin(`update public.restaurant_projects set snapshot=$2,version=version+1 where id=$1`,[R1,JSON.stringify(s)])};
  const publish=async(authorization,project,version)=>{const sub=JSON.parse(Buffer.from(authorization.split('.')[1],'base64url')).sub;
    try{return {id:await lock(async()=>{await db.exec(`reset role; set role authenticated`);await db.query(`select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)`,[sub,JSON.stringify({sub})]);
      try{return (await db.query(`select public.restaurant_publish_preview($1,$2) r`,[project,version])).rows[0].r}finally{await db.exec(`reset role; select set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false)`)}})}}catch(e){return {error:e.code||'500'}}};
  const service=(id=R1,x={})=>movilService({rpc,restaurantId:id,sign:async p=>Object.fromEntries(p.map(k=>[k,'https://fotos.invalid/'+k])),publish,signUpload:async p=>'https://subir.invalid/'+p,team:(u,b)=>kitchenService({rpc,restaurantId:id}).team(u,b),...x});
  const call=(who,action,body={},{ago=0,id=R1,now=Date.now()}={})=>service(id,{now:()=>now}).handle({id:WHO[who]},bearer(who,ago,now),{action,...body});
  return {db,rpc,raw,as,admin,row,logs,desktop,publish,service,call};
}
