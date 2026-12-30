/* FS15 en el servidor: club de puntos. Contrato: commerce/rewards.mjs (tests/fs15-rewards.mjs).
   sync(): ganar por pedidos terminados, compensar devoluciones (en proporción, una vez) y caducar FIFO; todo
   idempotente por evento. El canje va en SQL con bloqueo por cliente (rewards_redeem). */
import {normalizeRules,pointsFor} from '../commerce/rewards.mjs';

/* reglas básicas v1 aprobadas el 16/12 (se podrán versionar desde el Studio) */
export const CLUB_V1={program:'club',version:1,minorPerPoint:100,rounding:'floor',expiryDays:365,maxPerEvent:200,redeem:{points:100,valueMinor:500}};
const DAY=864e5;
export function rewardsService({rpc,restaurantId,rules=CLUB_V1,now=()=>Date.now()}){
  const r=normalizeRules(rules),tag=`${r.program}@${r.version}`;
  const view=moves=>{const balance=moves.reduce((s,m)=>s+m.points,0);
    return {program:r.program,balance,valueMinor:Math.floor(balance/rules.redeem.points)*rules.redeem.valueMinor,
      redeem:rules.redeem,moves:moves.map(m=>({kind:m.kind,points:m.points,at:m.at,expiresAt:m.expiresAt||null}))}};
  return {
    async sync(userId){
      let moves=await rpc('rewards_moves',{p_restaurant:restaurantId,p_user:userId,p_program:r.program})||[];
      /* C10: puntos gastados en un pedido que no se pagó, o que se devolvió entero: vuelven. Sin ninguno así, no se llama a nada;
         si no se puede (la candidata sin aplicar), la cuenta se ve igual y se vuelve a mirar la próxima vez */
      if(moves.some(m=>m.kind==='redeem'&&String(m.event).startsWith('quote:')&&!moves.some(x=>x.kind==='reverse'&&x.event===m.event))
        &&await rpc('rewards_release',{p_restaurant:restaurantId,p_user:userId,p_program:r.program,p_now:null}).catch(()=>false))moves=await rpc('rewards_moves',{p_restaurant:restaurantId,p_user:userId,p_program:r.program})||[];
      const has=(kind,event)=>moves.some(m=>m.kind===kind&&m.event===event);
      const put=async m=>{if(await rpc('rewards_put',{p_restaurant:restaurantId,p_user:userId,p_move:{program:r.program,...m}}))moves.push({...m,at:new Date(now()).toISOString()})};
      for(const o of await rpc('rewards_orders',{p_restaurant:restaurantId,p_user:userId})||[]){
        const ev='sale:'+o.ref,paid=Math.max(0,o.paidMinor-o.deliveryMinor);
        if(!has('earn',ev)){const {points,eligibleMinor}=pointsFor(r,{lines:[{id:'pedido',totalMinor:paid}]});
          await put({kind:'earn',event:ev,points,eligibleMinor,rules:tag,expiresAt:r.expiryDays?new Date(Date.parse(o.at)+r.expiryDays*DAY).toISOString():null})}
        if(o.refundedMinor>0){const e=moves.find(m=>m.kind==='earn'&&m.event===ev),rev=`${ev}#${o.refundedMinor}`;
          if(e&&!moves.some(m=>m.kind==='reverse'&&m.event.startsWith(ev+'#'))){
            const share=o.paidMinor?Math.min(1,o.refundedMinor/o.paidMinor):1;
            await put({kind:'reverse',event:rev,points:-Math.min(e.points,Math.round(e.points*share)),rules:e.rules})}}
      }
      /* caducidad FIFO: lo gastado consume primero las altas más antiguas */
      let spent=-moves.filter(m=>m.kind!=='earn').reduce((s,m)=>s+m.points,0);
      for(const e of moves.filter(m=>m.kind==='earn').sort((a,b)=>String(a.at).localeCompare(String(b.at)))){
        const use=Math.min(spent,e.points);spent-=use;const left=e.points-use;
        if(left>0&&e.expiresAt&&Date.parse(e.expiresAt)<=now()&&!has('expire',e.event))await put({kind:'expire',event:e.event,points:-left});
      }
      return view(moves);
    },
    /* canjear 100 puntos (= 5 €) para un pedido: event identifica el presupuesto, repetir no descuenta dos veces */
    async redeem(userId,{event,blocks=1}){
      const pts=Math.max(1,blocks|0)*rules.redeem.points;
      const out=await rpc('rewards_redeem',{p_restaurant:restaurantId,p_user:userId,p_program:r.program,p_event:String(event||'').slice(0,80),p_points:pts});
      return out.ok?{status:200,ok:true,...out,discountMinor:out.repeat?0:(blocks|0)*rules.redeem.valueMinor}:{status:409,ok:false,...out};
    },
    local(){return rpc('rewards_local',{p_restaurant:restaurantId,p_program:r.program})}
  };
}
