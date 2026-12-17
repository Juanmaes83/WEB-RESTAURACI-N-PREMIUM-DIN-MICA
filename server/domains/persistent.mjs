import {checkVercel} from './contracts.mjs';
import {sandbox} from './sandbox.mjs';

const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
const invalid={status:422,reason:'invalid'};

const simulatedDNS=async host=>({host,target:'edge.example.invalid',propagated:true});
const simulatedTLS=async host=>({host,issuer:'demo',trusted:true,validFrom:Date.now()-60000,expires:Date.now()+86400000});
const simulatedAttachment=async name=>({name,projectId:'demo',verified:true});

// Respuesta normalizada de ensayo. No contactar al registrador.
const simulatedRegistrar=async ({host,holder,operation})=>({host,holder,operation,domainID:operation,status:'active'});

export async function domainDemo({rpc,userResolver,failOnceAt,stripe,interactive=false,dns=simulatedDNS,tls=simulatedTLS,attachment=simulatedAttachment,registrar=simulatedRegistrar},authorization,body){
  const user=await userResolver(authorization);
  if(!uuid(user?.id)||!user.emailVerified)return {status:401,reason:'session'};
  const {restaurantId,operation,contactId,requestId,id,host}=body;
  if(!uuid(restaurantId))return invalid;
  const args={p_project:restaurantId,p_user:user.id,p_action:operation};
  if(operation==='list')return {...await rpc('domain_demo',args),stripeEnabled:!!stripe};
  if(operation==='renewal'){
    if(!uuid(id)||typeof body.enable!=='boolean')return invalid;
    return rpc('domain_cycle',{p_project:restaurantId,p_user:user.id,p_id:id,p_enable:body.enable});
  }
  if(operation==='advance'){
    if(!uuid(id))return invalid;
    for(let i=0;i<14;i++){
      const result=await rpc('domain_demo',{...args,p_id:id,p_fail:failOnceAt||null});
      delete args.p_host;delete args.p_active;delete args.p_ref;
      if(interactive&&['register','dns','attach'].includes(result.completed))
        return {status:200,state:'provisioning'};
      if(['check-dns','check-ssl'].includes(result.state)){
        const step=result.state.slice(6);
        let report;
        try{report=await (step==='dns'?dns:tls)(result.host)}catch{return {status:200,state:'unknown',failed:step}}
        const now=Date.now();
        const ready=report?.host===result.host&&(step==='dns'
          ? report.target==='edge.example.invalid'&&report.propagated===true
          : report.issuer==='demo'&&report.trusted===true&&Number.isFinite(report.validFrom)&&report.validFrom<=now&&
            Number.isFinite(report.expires)&&report.expires>now);
        if(!ready)return {status:200,state:'waiting',failed:step};
        args.p_host=step+':'+result.host;
        continue;
      }
      if(['checkout','verify'].includes(result.state)){
        if(!stripe)return {status:503,reason:'disabled'};
        const session=await stripe.session({id,projectId:restaurantId,host:result.host,ref:result.session});
        if(result.state==='checkout'){
          const saved=await rpc('domain_demo',{...args,p_id:id,p_host:session.id});
          if(saved.state!=='saved')return {status:409,reason:'review'};
        }
        if(result.state==='verify' && session.expired && result.session===session.id){
          const closed=await rpc('domain_checkout_expired',{p_project:restaurantId,p_order:id,p_session:session.id});
          return {status:409,reason:closed.status===200?'closed':'review'};
        }
        if(session.url)return {status:200,state:'checkout',url:session.url};
        if(!session.subscription)return {status:409,reason:'review'};
        Object.assign(args,{p_host:session.id,p_ref:session.subscription,p_active:true});
        continue;
      }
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
    else{
      if(!['individual','company'].includes(body.profile)||body.confirmHolder!==true)return {status:422,reason:'holder'};
      args.p_profile=body.profile;
    }
    args.p_request=requestId;
    if(stripe)args.p_action='stripe-reserve';
  }
  const result=await rpc('domain_demo',args);
  if(result.status!==200)return result;
  return {...offer,...result};
}
