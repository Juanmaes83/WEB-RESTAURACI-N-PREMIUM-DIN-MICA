/* C10 · el local ficticio de C9 con entrega, horas y dos clientes con puntos. Sin red. */
import {readFile} from 'node:fs/promises';
import {abreBase,R,SIEMPRE} from './mesa-base.mjs';
export {R,SIEMPRE};
export const SOCIA='cccccccc-0000-4000-8000-000000000001',OTRO='cccccccc-0000-4000-8000-000000000002';
export const local=(o={})=>({id:'centro',name:'Centro',address:'Calle Mayor, 1',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:1,preorderDays:1,hours:SIEMPRE,delivery:{enabled:true,postcodes:['03001'],feeMinor:250},...o});
export async function abrePago({tabla=true}={}){
  const B=await abreBase(),{db,H}=B;
  for(const [id,m] of [[SOCIA,'socia'],[OTRO,'otro']])await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,m+'@example.invalid']);
  const quienes={'Bearer socia':{id:SOCIA,email:'socia@example.invalid',emailVerified:true},'Bearer otro':{id:OTRO,email:'otro@example.invalid',emailVerified:true}};
  const de=H.userResolver;H.setUserResolver(async h=>quienes[h]||de(h));
  const candidata=async()=>db.exec(await readFile(new URL('../../supabase/candidates/checkout_points.sql',import.meta.url),'utf8'));if(tabla)await candidata();
  await B.publica({locations:[local()]});
  const dar=(p,id=SOCIA,ev='sale:regalo'+Math.random())=>db.query(`insert into public.reward_moves(restaurant_id,user_id,program,kind,event,points) values ($1,$2,'club','earn',$3,$4)`,[R,id,ev,p]);
  const saldo=async(id=SOCIA)=>(await db.query(`select coalesce(sum(points),0)::int s from public.reward_moves where restaurant_id=$1 and user_id=$2`,[R,id])).rows[0].s;
  return {...B,candidata,dar,saldo,quienes};
}
