// Hechos ficticios para el informe. Los pedidos pasan por las funciones reales de presupuesto, canje, cobro y devolución.
import {randomUUID} from 'node:crypto';
export const ejemplo=[['instagram',200,60,50],['whatsapp',80,40,32],['mesa',40,24,20]];
export function sembrarInforme({sql,rpc,R1}){
  const visitas=(id,origen,total,r=R1)=>sql(`insert into public.accion_visitas(restaurant_id,accion_id,revision,dia,origen,contenido,total)
    select restaurant_id,id,revision,'2025-02-01',$2,'anuncio',$3 from public.acciones where id=$1 and restaurant_id=$4`,[id,origen,total,r]);
  const entradas=(id,origen,total,estado='valida',motivo=null)=>sql(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido,estado,motivo)
    select restaurant_id,id,revision,gen_random_uuid(),'2025-02-01',gen_random_uuid()::text,'Arroz',$2,'anuncio',$4,$5 from public.acciones,generate_series(1,$3::int) where id=$1`,[id,origen,total,estado,motivo]);
  let franja=0;
  async function presupuesto({total=3200,sede='local-a',moneda='EUR',codigo='MESA10',r=R1,correo}={}){
    const id='q_'+randomUUID();
    await rpc('quotes_save',{p_restaurant:r,p_id:id,p_body:{locationId:sede,...(correo?{contact:{email:correo}}:{})},p_quote:{locationId:sede},p_expires:'2098-01-01T00:00:00Z'});
    const c=await rpc('quotes_confirm',{p_restaurant:r,p_id:id,p_location:sede,p_slot:new Date(Date.UTC(2097,0,1,0,franja++)).toISOString(),
      p_capacity:5,p_coupon:codigo,p_max_uses:0,p_total:total,p_currency:moneda,p_mode:'pickup'});
    if(!c.ok)throw Error(c.reason);
    return id;
  }
  async function pedido(quote,avisos=[],r=R1){
    const o=await rpc('orders_create',{p_restaurant:r,p_key:randomUUID(),p_digest:'x',p_quote:quote,p_lines:[]});
    if(!o.ok)throw Error(o.reason);
    // Repetir el mismo identificador reproduce un aviso duplicado del cobro.
    const aviso=async(type,amountMinor,id=randomUUID())=>{
      const e=await rpc('orders_apply_event',{p_account:'ensayo',p_event:{id,account:'ensayo',attemptId:o.attempt.id,currency:o.attempt.currency,type,amountMinor}});
      if(!e.ok)throw Error(e.reason);
    };
    for(const [type,amountMinor] of avisos)await aviso(type,amountMinor);
    return {...o,aviso};
  }
  return {visitas,entradas,presupuesto,pedido};
}
