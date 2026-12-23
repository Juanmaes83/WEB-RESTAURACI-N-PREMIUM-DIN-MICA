/* Servicios en desarrollo (23/12/2026): demanda medida solo con clic o contacto consentido.
   Dormido salvo SERVICIOS_TEST=1 y nunca en Producción. Guarda en la candidata food_studio_service_demand.sql:
   · clic: servicio y hora; ni usuario, ni local, ni IP, ni huella;
   · contacto: el usuario de la sesión (el equipo le escribe al correo de su cuenta), el local solo si es suyo,
     la nota opcional y la hora del consentimiento. Se borra a los 180 días. */
import {validateInterest} from '../commerce/servicios-catalogo.mjs';

export const serviciosEnabled=(env=k=>process.env[k])=>env('SERVICIOS_TEST')==='1'&&env('VERCEL_ENV')!=='production';

export function serviceDemand({rpc,userResolver}){
  return {
    async handle(body,{authorization}={}){
      const v=validateInterest(body);
      if(!v.ok)return {status:422,ok:false,reason:'invalid',errors:v.errors};
      const {service,kind,note}=v.value;
      if(kind==='clic')return rpc('service_demand_add',{p_service:service,p_kind:'clic'});
      const user=await userResolver(authorization);
      if(!user?.id||user.is_anonymous)return {status:401,ok:false,reason:'session'};
      const roles=await rpc('staff_actor',{p_restaurant:body.restaurantId,p_user:user.id}).catch(()=>null)||{};
      const project=Object.values(roles).includes('owner')?body.restaurantId:null;
      return rpc('service_demand_add',{p_service:service,p_kind:'contacto',p_user:user.id,p_project:project,p_note:note});
    }
  };
}
