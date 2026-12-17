import {checkVercel} from './contracts.mjs';
import {sandbox} from './sandbox.mjs';

const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const invalid={status:422,reason:'invalid'};

const simulatedAttachment=async name=>({name,projectId:'demo',verified:true});

// Respuesta normalizada de ensayo. No contactar al registrador.
const simulatedRegistrar=async ({host,holder,operation})=>({host,holder,operation,domainID:operation,status:'active'});

export async function domainDemo({rpc,userResolver,failOnceAt,attachment=simulatedAttachment,registrar=simulatedRegistrar},authorization,body){
  const user=await userResolver(authorization);
  if(!uuid(user?.id)||!user.emailVerified)return {status:401,reason:'session'};
  const {restaurantId,operation,contactId,requestId,id,host}=body;
  if(!uuid(restaurantId))return invalid;
  const args={p_project:restaurantId,p_user:user.id,p_action:operation};
  if(operation==='list')return rpc('domain_demo',args);
  if(operation==='advance'){
    if(!uuid(id))return invalid;
    for(let i=0;i<7;i++){
      const result=await rpc('domain_demo',{...args,p_id:id,p_fail:failOnceAt||null});
      if(['create','lookup'].includes(result.state)){
        const unknown={status:200,state:'unknown',failed:'register'};
        let reply;
        try{reply=await registrar({...result})}catch{return unknown}
        if(reply?.host!==result.host||reply.holder!==result.holder||reply.operation!==result.operation||
           typeof reply.domainID!=='string'||!reply.domainID.trim()||reply.domainID.length>100||
           (result.ref&&reply.domainID!==result.ref)||
           !['register-init','register-pending','active'].includes(reply.status))return unknown;
        args.p_ref=reply.domainID;
        args.p_active=reply.status==='active';
      }else if(result.state==='check-attachment'){
        const state=checkVercel(result.host,'demo',await attachment(result.host));
        if(state!=='verified')return {status:200,state,failed:'attach'};
        args.p_host=result.host;
      }else if(result.state!=='next')return result;
    }
    throw Error('Secuencia incompleta');
  }
  if(!['quote','reserve'].includes(operation)||typeof host!=='string')return invalid;
  const offer=sandbox().quote(host);
  if(offer.status!=='free')return {status:422,reason:offer.status};
  args.p_host=offer.host;
  if(operation==='reserve'){
    if((contactId!==undefined&&!uuid(contactId))||!uuid(requestId))return invalid;
    if(contactId)args.p_contact=contactId;
    args.p_request=requestId;
  }
  const result=await rpc('domain_demo',args);
  if(result.status!==200)return result;
  return {...offer,...result};
}
