import {createHmac,timingSafeEqual} from 'node:crypto';

export function attentionEnabled(env=process.env){
  return env.VERCEL_ENV!=='production' && env.ATTENTION_SYNC_TEST==='1'
    && (env.ATTENTION_SYNC_SECRET?.trim().length||0)>=32
    && !!env.ATTENTION_RESTAURANT_ID && !!env.ATTENTION_WORKSPACE_ID;
}
export async function receiveAttention({body,rpc}, env=process.env){
  if(!attentionEnabled(env))return {status:503};
  const {restaurantId,stamp,event,signature}=body;
  if(restaurantId!==env.ATTENTION_RESTAURANT_ID || event?.workspace!==env.ATTENTION_WORKSPACE_ID
    || !Number.isSafeInteger(stamp) || Math.abs(Date.now()-stamp)>300000
    || typeof signature!=='string' || !/^[a-f0-9]{64}$/.test(signature))return {status:403};
  const expected=createHmac('sha256',env.ATTENTION_SYNC_SECRET)
    .update(JSON.stringify(['attention-v1',restaurantId,stamp,event])).digest();
  if(!timingSafeEqual(expected,Buffer.from(signature,'hex')))return {status:403};
  const result=await rpc('attention_receive',{p_restaurant:restaurantId,p_event:event});
  return {...result,ok:result.status===200};
}
