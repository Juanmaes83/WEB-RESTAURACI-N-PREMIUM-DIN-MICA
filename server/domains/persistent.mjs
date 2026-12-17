import {sandbox} from './sandbox.mjs';

const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const invalid={status:422,reason:'invalid'};

export async function domainDemo({rpc,userResolver,failOnceAt},authorization,body){
  const user=await userResolver(authorization);
  if(!uuid(user?.id)||!user.emailVerified)return {status:401,reason:'session'};
  const {restaurantId,operation,contactId,requestId,id,host}=body;
  if(!uuid(restaurantId))return invalid;
  const args={p_project:restaurantId,p_user:user.id,p_action:operation};
  if(operation==='advance'){
    if(!uuid(id))return invalid;
    for(let i=0;i<5;i++){
      const result=await rpc('domain_demo',{...args,p_id:id,p_fail:failOnceAt||null});
      if(result.state!=='next')return result;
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
