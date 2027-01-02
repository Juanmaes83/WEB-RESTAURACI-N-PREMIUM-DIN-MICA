/* C47 · Rondas de mesa, en el servidor (2/1/2027, dormido con RONDAS_MESA_TEST; además hace falta PEDIR_MESA_TEST). Por POST /api/quotes, sin sesión:
   {action:'ronda-ver'|'ronda-abre'|'ronda-pon'|'ronda-sale'|'ronda-saca'|'ronda-paga'|'ronda-sigue', code, llave, id?, nombre?, lineas?, quien?}
   · La llave la inventa cada móvil y dice quién es en la ronda. A la base solo llega su huella.
   · Del móvil llegan platos y cantidades, nunca precios. El cobro es el de siempre: un presupuesto de C9 (server/quotes.mjs).
   · Base: supabase/candidates/restaurant_table_rounds.sql. Ver docs/RONDAS-DE-MESA.md */
import {createHash} from 'node:crypto';
import {moduleOn} from './encendido.mjs';
import {pedirMesaEnabled,publicada,cartaDe} from './pedir-mesa.mjs';
import {reparto} from '../commerce/puestos.mjs';
import {ABIERTAS,PERSONAS,TOPE_PERSONA,TOPE_RONDA,deBarra,lineas,nombreLimpio,pedido,topeBarra,unidades} from '../commerce/ronda.mjs';
export const rondasEnabled=(env=process.env,id)=>moduleOn('RONDAS_MESA_TEST',id,env)&&pedirMesaEnabled(env,id);
const off={status:404,ok:false,reason:'ronda'},CODE=/^[0-9a-f]{16}$/,LLAVE=/^[0-9a-f-]{32,36}$/i,NUM=/^\d{1,15}$/;
const ESTADO={gone:404,mesa:404,manda:403,fuera:403};

export async function ronda({rpc,restaurantId,body:b,crea,env=process.env}){
  if(!rondasEnabled(env,restaurantId))return off;
  if(!CODE.test(String(b.code||''))||!LLAVE.test(String(b.llave||'')))return {status:400,ok:false,reason:'datos'};
  const key=createHash('sha256').update(`${restaurantId}:${b.code}:${String(b.llave).toLowerCase()}`).digest('hex'),yo={p_restaurant:restaurantId,p_code:b.code,p_key:key};
  const ver=async(x={})=>{const v=await rpc('round_view',yo);return {status:200,ok:true,...v,...x}};
  const dice=async r=>r.ok?ver():{...await ver(),...r,status:ESTADO[r.reason]||409};
  if(b.action==='ronda-ver')return ver();
  if(b.action==='ronda-abre'){const n=nombreLimpio(b.nombre);return n?dice(await rpc('round_open',{...yo,p_name:n,p_max:ABIERTAS})):{status:400,ok:false,reason:'nombre'}}
  if(!NUM.test(String(b.id||'')))return {status:400,ok:false,reason:'datos'};const esta={...yo,p_id:b.id};
  if(b.action==='ronda-pon'){
    const n=nombreLimpio(b.nombre),L=lineas(b.lineas);if(!n)return {status:400,ok:false,reason:'nombre'};if(!L)return {status:400,ok:false,reason:'datos'};
    const u=unidades(L);if(u>TOPE_PERSONA)return dice({ok:false,reason:'tope-persona',max:TOPE_PERSONA});
    const p=await publicada({rpc,restaurantId}),max=topeBarra(p?.config.modules?.barra?.rondaMax);
    if(p&&deBarra(L,reparto(p.snapshot).bar)>max)return dice({ok:false,reason:'barra',max});
    return dice(await rpc('round_put',{...esta,p_name:n,p_lines:L,p_units:u,p_people:PERSONAS,p_max:TOPE_RONDA}));
  }
  if(b.action==='ronda-sale')return dice(await rpc('round_leave',esta));
  if(b.action==='ronda-saca')return NUM.test(String(b.quien||''))?dice(await rpc('round_leave',{...esta,p_guest:b.quien})):{status:400,ok:false,reason:'datos'};
  if(b.action==='ronda-sigue')return dice(await rpc('round_set',esta));
  if(b.action==='ronda-paga'){
    const r=await rpc('round_pay',esta);if(!r.ok)return dice(r);
    const abre=async x=>{await rpc('round_set',esta);return {...await ver(),...x}},p=await publicada({rpc,restaurantId});if(!p)return abre({status:422,ok:false,reason:'not-published'});
    const d=pedido(r,(await cartaDe(p)).items);if(!d.lines.length)return abre({status:422,ok:false,reason:'vacia'});
    const q=await crea({mesa:b.code,lines:d.lines,contact:{name:r.host},kitchenNote:d.nota});if(q.status!==201)return abre({...q,ok:false});
    const g=await rpc('round_set',{...esta,p_quote:q.quote.id});return g.ok?{status:201,ok:true,quote:q.quote}:dice(g);
  }
  return {status:400,ok:false,reason:'datos'};
}
