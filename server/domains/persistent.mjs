import {checkVercel} from './contracts.mjs';
import {sandbox} from './sandbox.mjs';

const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const invalid={status:422,reason:'invalid'};

const simulatedAttachment=async name=>({name,projectId:'demo',verified:true});

export async function domainDemo({rpc,userResolver,failOnceAt,attachment=simulatedAttachment},authorization,body){
  const user=await userResolver(authorization);
  if(!uuid(user?.id)||!user.emailVerified)return {status:401,reason:'session'};
  const {restaurantId,operation,contactId,requestId,id,host}=body;
  if(!uuid(restaurantId))return invalid;
  const args={p_project:restaurantId,p_user:user.id,p_action:operation};
  if(operation==='advance'){
    if(!uuid(id))return invalid;
    for(let i=0;i<6;i++){
      const result=await rpc('domain_demo',{...args,p_id:id,p_fail:failOnceAt||null});
      if(result.state==='check-attachment'){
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
    if(!uuid(contactId)||!uuid(requestId))return invalid;
    args.p_contact=contactId;
    args.p_request=requestId;
  }
  const result=await rpc('domain_demo',args);
  if(result.status!==200)return result;
  return {...offer,...result};
}
