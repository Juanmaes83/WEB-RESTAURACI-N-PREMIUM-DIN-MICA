// Cada operación pendiente conserva su clave si se pierde la respuesta.
export function accionesAPI({token,projectId,fetchImpl=fetch}){
  let pending;
  return async function request(op,fields={}){
    const body={restaurantId:projectId,action:'acciones-studio',op,...fields};
    const write=!['listar','ver','comprobarCupon','candidaturas','informe','fuentes','mensajes','publicaciones','atencion','obligaciones','limpieza'].includes(op);
    if(write){
      const fingerprint=JSON.stringify(body);
      if(pending?.fingerprint!==fingerprint)pending={fingerprint,clave:crypto.randomUUID()};
      body.clave=pending.clave;
    }
    try{
      const access=await token();
      if(!access)return {ok:false,status:401};
      const response=await fetchImpl('/api/orders',{method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+access},
        body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
      const result=await response.json();
      if(write&&response.ok&&result.ok)pending=null;
      return {...result,status:response.status,ok:response.ok&&result.ok===true};
    }catch{return {ok:false,status:503}}
  };
}
