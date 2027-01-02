/* F23 · Mesa al llegar, en el servidor (1/1/2027, dormido con MESA_AL_LLEGAR_TEST). Dueño, encargado o atención, por POST /api/kitchen.
     {action:'llegada'}                                   → la sala ahora: mesas, quién falta por llegar y quién está sentado
     {action:'llegada-sentar', kind, id, table, party, guest, force}  → le da esa mesa
     {action:'llegada-libre', id}                         → la mesa queda libre
   El plano es el de «Reservas con elección de mesa»; las mesas con QR que no estén en él van aparte. No cobra ni avisa a nadie.
   Base: supabase/candidates/restaurant_table_arrival.sql. Ver docs/MESA-AL-LLEGAR.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {clave,pedido} from '../commerce/llegada.mjs';
import {conExtras} from './extras.mjs';
/* «require» con su nombre: así Vercel ve el archivo y lo mete en el paquete. Pedirlo de un tirón, sin nombre, tiró Producción el 1/1/2027 */
const require=createRequire(import.meta.url),plano=require('../class41-reservations-model.js');
export const llegadaEnabled=(env=process.env,id)=>moduleOn('MESA_AL_LLEGAR_TEST',id,env);
const off={status:503,ok:false,reason:'unavailable'};
/* las mesas de la sala: las del plano, y debajo las que solo tienen QR (sin saber cuántas sillas tienen) */
export function mesas(raw,qr=[]){
  const s=plano.normalize(raw),T=s.tables.map(t=>({id:t.id,name:t.name,zone:t.zone,min:t.seats.min,max:t.seats.max,shape:t.shape,x:t.x,y:t.y,w:t.w,h:t.h,rot:t.rot})),ya=new Set(T.map(t=>clave(t.name)));
  const P=T.length?{width:s.plan.width,height:s.plan.height,zones:s.plan.zones.map(({id,name,kind,x,y,w,h,shape})=>({id,name,kind,x,y,w,h,shape})),features:s.plan.features}:{width:36,height:0,zones:[],features:[]};
  const solas=[];for(const l of qr){const k=clave(l);if(!ya.has(k)){ya.add(k);solas.push(l)}}
  const paso=12,n=Math.max(1,Math.floor(P.width/paso)),y=P.height;
  solas.slice(0,80).forEach((l,i)=>T.push({id:'qr-'+i,name:l,zone:'',min:1,max:null,shape:'round',x:(i%n)*paso+3,y:y+Math.floor(i/n)*paso+4,w:6,h:6,rot:0}));
  if(solas.length)P.height=y+Math.ceil(Math.min(80,solas.length)/n)*paso+2;
  return {plan:P,tables:T};
}
export function llegadaService({rpc,restaurantId,sites=[],now=()=>Date.now()}){
  const tz=sites[0]?.timezone||'Europe/Madrid',ahora=()=>new Date(now()).toISOString();
  async function quien(user){
    if(!user?.id)return {status:401,ok:false,reason:'session'};
    const r=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{};
    return Object.values(r).some(x=>['owner','manager','attention'].includes(x))?null:{status:403,ok:false,reason:'role'};
  }
  const aqui=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now())).map(x=>[x.type,x.value]));return {day:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`}};
  async function sala(){
    const a=await rpc('floor_now',{p_restaurant:restaurantId,p_tz:tz,p_now:ahora()}).catch(()=>null);if(!a)return null;
    return {...mesas(a.plan,a.qr),day:a.day,tz,now:ahora(),aqui:aqui(),llegan:await conExtras(a.reserva.filter(r=>r.status!=='seated'),{rpc,restaurantId}),sentados:a.reserva.filter(r=>r.status==='seated'),espera:a.espera,avisos:a.aviso};
  }
  const con=async(r)=>{const s=await sala();return {...(s||{}),...r}};
  return {
    async lee(user){const e=await quien(user);if(e)return e;const s=await sala();return s?{status:200,ok:true,...s}:off},
    async sienta(user,b){
      const e=await quien(user);if(e)return e;const p=pedido(b);if(!p)return {status:422,ok:false,reason:'input'};
      const s=await sala();if(!s)return off;const t=s.tables.find(x=>clave(x.name)===clave(p.table));if(!t)return {...s,status:409,ok:false,reason:'table'};
      const r=await rpc('floor_seat',{p_restaurant:restaurantId,p_tz:tz,p_kind:p.kind,p_id:p.id??0,p_table:t.name,p_party:p.party??1,p_guest:p.guest,p_force:p.force,p_now:ahora()}).catch(()=>null);
      return r?con({...r,status:r.ok?200:409}):off;
    },
    async libera(user,id){
      const e=await quien(user);if(e)return e;if(!/^\d{1,18}$/.test(String(id??'')))return {status:422,ok:false,reason:'input'};
      const r=await rpc('floor_free',{p_restaurant:restaurantId,p_id:String(id)}).catch(()=>null);return r?con({...r,status:r.ok?200:409}):off;
    }
  };
}
