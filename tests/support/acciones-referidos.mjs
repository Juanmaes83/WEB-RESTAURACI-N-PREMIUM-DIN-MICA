// Sorteo activo con invitaciones y cuentas ficticias. Compra y vínculo con la cuenta usan las funciones reales de pedidos y clientes.
import {randomUUID} from 'node:crypto';
import {datosSorteo} from './acciones-sorteo.mjs';
import {sembrarInforme} from './acciones-informe.mjs';
import {setUserResolver} from '../../server/commerce-http.mjs';
export const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo',reclamacion:'En persona'};
export async function prepararReferidos({R1,sql,http,post,rpc}){
  const {presupuesto,pedido}=sembrarInforme({sql,rpc,R1});
  await sql(`update public.restaurant_preview_publications set snapshot=replace(snapshot::text,'"maxUses": 1','"maxUses": 99')::jsonb`);
  const correo=id=>id+'@example.invalid';
  setUserResolver(async id=>id?{id,email:correo(id),emailVerified:!String(id).startsWith('0')}:null);
  const persona=async()=>{
    const id=randomUUID().replace(/^./,'a');
    await sql('insert into auth.users(id) values ($1)',[id]);
    return id;
  };
  const crear=async(cambios={})=>{
    const {accionId}=await post('crear',{datos:{...datosSorteo,suplentes:0,ficha,referidos:{maximo:3},...cambios}});
    const r=await post('activar',{accionId,revision:1});
    if(r.status!==200)throw Error('activar '+r.reason);
    return {accionId,revision:2,slug:r.resultado.slug};
  };
  const participar=(a,quien,origen={source:'web',content:'qr'})=>http({action:'acciones-participar',restaurantId:R1,slug:a.slug,version:a.revision,aceptaBases:true,respuesta:'Cena',clave:randomUUID(),origen},quien);
  const invitar=(a,quien,paso='mia',codigo,extra={})=>http({action:'acciones-referido',restaurantId:R1,slug:a.slug,paso,...(codigo?{codigo}:{}),...extra},quien);
  // El pedido nace sin cuenta y se vincula después con el correo verificado.
  const comprar=async(quien,{cobrado=3200,...q}={})=>{
    const o=await pedido(await presupuesto({correo:correo(quien),...q}),cobrado?[['payment.captured',cobrado]]:[]);
    await rpc('customer_enter',{p_restaurant:q.r||R1,p_user:quien,p_email:correo(quien)});
    return o;
  };
  return {persona,crear,participar,invitar,comprar};
}
