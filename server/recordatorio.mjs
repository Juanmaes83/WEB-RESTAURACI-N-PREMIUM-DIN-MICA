/* C7 · Recordatorio de reserva en el servidor (30/12/2026). Dormido salvo RECORDATORIO_TEST. Ver docs/RECORDATORIO-DE-RESERVA.md
   SIMULADO: este archivo no llama a nadie y la base no le da el teléfono ni el correo, así que no podría enviar aunque quisiera.
   El Studio pregunta con sesión y solo contesta al dueño. El cliente cancela con la clave con la que reservó. */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {KEY,reservasPublicasEnabled} from './reservas-publicas.mjs';
import {HOURS} from '../commerce/recordatorio.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
/* sin las reservas de la web no hay a quién recordar nada */
export const recordatorioEnabled=(e=process.env,id)=>moduleOn('RECORDATORIO_TEST',id,e)&&reservasPublicasEnabled(e,id);
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,fail=(status,reason)=>({status,ok:false,reason});
export function recordatorioService({rpc,restaurantId,env=process.env}){
  const open=()=>!recordatorioEnabled(env,restaurantId)?fail(404,'recordatorio'):!UUID.test(String(restaurantId||''))?fail(422,'restaurant'):null;
  const name=async()=>{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null}).catch(()=>null),b=c?.publication?projectModel.toRuntime(c.publication.snapshot).config?.brand:null;return String(b?.name||b?.logoText||'').trim().slice(0,60)};
  const answer=async r=>!r?fail(403,'role'):r.error?fail(422,r.error):{status:200,ok:true,simulated:true,name:await name(),...r};
  return {
    async panel(user){return open()||answer(await rpc('restaurant_reminder_panel',{p_restaurant:restaurantId,p_user:user.id}))},
    async save(user,b){
      const no=open();if(no)return no;
      if(typeof b.on!=='boolean'||!HOURS.includes(b.hours))return fail(422,'hours');
      return answer(await rpc('restaurant_reminder_save',{p_restaurant:restaurantId,p_user:user.id,p_on:b.on,p_hours:b.hours}));
    },
    async cancel(b){
      const no=open();if(no)return no;
      if(typeof b.key!=='string'||!KEY.test(b.key))return fail(422,'key');
      const r=await rpc('restaurant_reservation_cancel',{p_restaurant:restaurantId,p_key:b.key});
      return !r?fail(404,'unknown'):r.error?fail(409,r.error):{status:200,ok:true,reservation:{ref:r.ref,day:r.day,time:r.time,party:r.party,guest:r.guest,status:r.status}};
    }
  };
}
