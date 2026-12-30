/* C5 · Tarjeta de sellos en el servidor (29/12/2026). Dormida salvo SELLOS_TEST. Contrato: commerce/sellos.mjs. Ver docs/TARJETA-DE-SELLOS.md
   Usa las funciones que ya existen del libro de puntos (rewards_moves, rewards_put, rewards_redeem, rewards_orders): ni tablas ni funciones nuevas para quien tiene cuenta. Los socios del QR, sin cuenta, usan club_qr_visits.sql.
   · El cliente pide un código firmado que dura 5 minutos. No lleva su nombre ni su correo.
   · El local lo lee. El servidor comprueba la firma, que es de ESTE local, que no ha caducado y que quien lo lee tiene permiso.
   · Un sello por día: lo impide la clave única del libro, aunque dos personas lo pongan a la vez.
   · Un código entrega un premio como mucho: su número es el evento del canje. El saldo lo comprueba la base con el cliente bloqueado. */
import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {authorize} from '../commerce/access.mjs';
import {PROGRAM,EXPIRY_DAYS,cardFrom,cardView,visitDays,fromOrders,left,localDay,stampEvent,stampRules} from '../commerce/sellos.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
export const sellosEnabled=(e=process.env,id)=>moduleOn('SELLOS_TEST',id,e);
/* C38 · los socios del QR, sin cuenta, tienen la misma tarjeta (30/12): hacen falta las dos llaves. Ver docs/SOCIOS-DEL-QR.md */
export const sociosEnabled=(e=process.env,id)=>sellosEnabled(e,id)&&moduleOn('CLUB_ALTA_QR_TEST',id,e);
export const CODE_MS=5*60e3;
const DAY=864e5,A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,LEN=36;
const fail=(status,reason,x={})=>({status,ok:false,reason,...x});

/* solo mayúsculas y cifras: lo lee igual una cámara que un lector de mostrador, con cualquier teclado */
const b32=buf=>{let bits=0,v=0,out='';for(const b of buf){v=(v<<8)|b;bits+=8;while(bits>=5){out+=A[(v>>>(bits-=5))&31];v&=(1<<bits)-1}}return bits?out+A[(v<<(5-bits))&31]:out};
const unb32=s=>{let bits=0,v=0;const out=[];for(const c of s){const i=A.indexOf(c);if(i<0)return null;v=(v<<5)|i;bits+=5;if(bits>=8){out.push((v>>>(bits-=8))&255);v&=(1<<bits)-1}}return Buffer.from(out)};
/* S: cliente con cuenta · M: socio del QR. La firma es distinta: un código no puede hacerse pasar por el otro */
const mac=(secret,restaurantId,body,kind='S')=>createHmac('sha256',secret).update((kind==='M'?'socio|':'sellos|')+String(restaurantId).toLowerCase()+'|').update(body).digest().subarray(0,10);
export function makeCode({secret,restaurantId,userId,kind='S',now=Date.now(),nonce=randomBytes(6)}){
  const exp=Buffer.alloc(4);exp.writeUInt32BE(Math.floor((now+CODE_MS)/1000));
  const body=Buffer.concat([Buffer.from(userId.replaceAll('-',''),'hex'),exp,nonce]);
  return kind+b32(Buffer.concat([body,mac(secret,restaurantId,body,kind)]));
}
/* los socios hay que pedirlos: los juegos del club leen este mismo código y solo valen con cuenta */
export function readCode({secret,restaurantId,code,socios=false,now=Date.now()}){
  const s=String(code||'').toUpperCase().replace(/[^A-Z2-7]/g,'');
  const kind=s[0];if(kind!=='S'&&!(socios&&kind==='M')||s.length!==1+Math.ceil(LEN*8/5))return {ok:false,reason:'code'};
  const all=unb32(s.slice(1));if(!all||all.length!==LEN||b32(all)!==s.slice(1))return {ok:false,reason:'code'};
  const body=all.subarray(0,26);if(!timingSafeEqual(all.subarray(26),mac(secret,restaurantId,body,kind)))return {ok:false,reason:'code'};
  if(body.readUInt32BE(16)*1000<=now)return {ok:false,reason:'expired'};
  const x=body.subarray(0,16).toString('hex');
  return {ok:true,kind,userId:`${x.slice(0,8)}-${x.slice(8,12)}-${x.slice(12,16)}-${x.slice(16,20)}-${x.slice(20)}`,nonce:body.subarray(20).toString('hex')};
}

const published=async(rpc,restaurantId)=>{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});return c?.publication?projectModel.toRuntime(c.publication.snapshot).config||{}:null};
/* qué tarjeta ofrece el local, sin datos de nadie: lo pregunta «Mi cuenta» antes de pintar nada */
export async function sellosStatus({rpc,restaurantId,env=process.env}){
  if(!sellosEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  const config=await published(rpc,restaurantId).catch(()=>null),card=cardFrom(config),b=config?.brand||{};
  return {status:200,ok:true,enabled:true,ready:!!card,...(sociosEnabled(env,restaurantId)?{socios:true}:{}),name:String(b.name||b.logoText||'').trim().slice(0,60),accent:/^#[0-9a-f]{6}$/i.test(String(b.accent||''))?b.accent:null};
}
const CODE=/^[0-9A-F]{12}$/;
export function sellosService({rpc,restaurantId,secret,env=process.env,now=()=>Date.now()}){
  const R={p_restaurant:restaurantId};
  /* dos libros con la misma forma: el de las cuentas y el de los socios sin cuenta. Todo lo demás es común */
  const account=id=>({kind:'S',id,read:()=>rpc('rewards_moves',{...R,p_program:PROGRAM,p_user:id}),put:m=>rpc('rewards_put',{...R,p_user:id,p_move:{program:PROGRAM,...m}}),
    redeem:(event,points)=>rpc('rewards_redeem',{...R,p_program:PROGRAM,p_user:id,p_event:event,p_points:points}),orders:()=>rpc('rewards_orders',{...R,p_user:id})});
  const socio=id=>({kind:'M',id,read:()=>rpc('club_qr_moves',{...R,p_member:id}),put:m=>rpc('club_qr_put',{...R,p_member:id,p_move:m}),
    redeem:(event,points)=>rpc('club_qr_redeem',{...R,p_member:id,p_event:event,p_points:points}),orders:async()=>[]});
  async function sync(who,card){
    const read=()=>who.read().then(m=>m||[]),put=who.put;
    let moves=await read(),n=0;
    const {add,drop}=fromOrders(await who.orders(),moves,card);
    for(const s of add){await put({kind:'earn',event:stampEvent(s.day),points:1,rules:stampRules(card.goal,'web'),expiresAt:new Date(s.at+EXPIRY_DAYS*DAY).toISOString()});n++}
    for(const event of drop){await put({kind:'reverse',event,points:-1,rules:'sellos'});n++}
    if(n)moves=await read();n=0;
    for(const m of left(moves))if(m.left>0&&m.expiresAt&&Date.parse(m.expiresAt)<=now()){await put({kind:'expire',event:m.event,points:-m.left,rules:'sellos'});n++}
    return n?read():moves;
  }
  const ready=async()=>{if(!sellosEnabled(env,restaurantId))return fail(404,'sellos');if(!UUID.test(String(restaurantId||'')))return fail(422,'restaurant');if(!secret)return fail(503,'unavailable');
    const card=cardFrom(await published(rpc,restaurantId));return card?{ok:true,card}:fail(404,'sellos')};
  const mineOf=async(who,card,x={})=>{const moves=await sync(who,card),t=now();
    return {status:200,ok:true,card:cardView(moves,card,t),visits:visitDays(moves),code:makeCode({secret,restaurantId,userId:who.id,kind:who.kind,now:t}),until:new Date(t+CODE_MS).toISOString(),...x}};
  async function member(code){
    const go=await ready();if(!go.ok)return go;if(!sociosEnabled(env,restaurantId))return fail(404,'socios');
    const c=String(code||'').toUpperCase();if(!CODE.test(c))return fail(422,'member');
    const m=await rpc('club_qr_member',{...R,p_code:c,p_member:null});return m?{ok:true,card:go.card,m,code:c}:fail(404,'no-member');
  }
  async function reader(actor,code){
    const go=await ready();if(!go.ok)return go;
    const tries=Object.keys(actor?.roles||{}).map(loc=>authorize(actor,'club.stamp',{orgId:restaurantId,locationId:loc},{now:now()}));
    if(!tries.some(t=>t.ok))return fail(403,'role');
    const c=readCode({secret,restaurantId,code,socios:sociosEnabled(env,restaurantId),now:now()});if(!c.ok)return fail(422,c.reason);
    let userId=c.userId,m=null;
    if(c.kind==='M'){m=await rpc('club_qr_member',{...R,p_code:null,p_member:c.userId});if(!m)return fail(404,'no-member');userId=m.user}
    /* si el socio ya pasó sus visitas a su cuenta, el sello va a la cuenta */
    const me=userId?await rpc('customer_view',{...R,p_user:userId}):null;if(userId&&!me)return fail(404,'no-profile');
    return {ok:true,card:go.card,nonce:c.nonce,who:userId?account(userId):socio(m.id),name:String(me?.profile?.name||m?.name||'').trim().split(' ')[0].slice(0,30)};
  }
  const answer=(r,moves,x={})=>({status:200,ok:true,name:r.name,card:cardView(moves,r.card,now()),...x});
  return {
    /* el cliente, con su sesión: su tarjeta y un código nuevo */
    async mine(user){
      if(!user?.id)return fail(401,'session');
      const go=await ready();if(!go.ok)return go;
      if(!await rpc('customer_view',{...R,p_user:user.id}))return fail(404,'no-profile');
      return mineOf(account(user.id),go.card);
    },
    /* el socio del QR, con el código que guarda su móvil. Si ya está en una cuenta, aquí no se enseña nada de ella */
    async socio(code){const s=await member(code);return !s.ok?s:s.m.user?{status:200,ok:true,linked:true}:mineOf(socio(s.m.id),s.card,{name:s.m.name})},
    /* pasar las visitas de este móvil a la cuenta con la que se ha entrado */
    async link(user,code){
      if(!user?.id)return fail(401,'session');const s=await member(code);if(!s.ok)return s;
      const r=await rpc('club_qr_link',{...R,p_code:s.code,p_user:user.id});
      return r?.ok?{status:200,ok:true,visits:r.visits||0,repeat:r.repeat===true}:fail(r?.reason==='linked'?409:404,r?.reason||'no-member');
    },
    /* el local: mirar no cambia nada */
    async read(actor,code){const r=await reader(actor,code);return r.ok?answer(r,await sync(r.who,r.card)):r},
    async stamp(actor,code){
      const r=await reader(actor,code);if(!r.ok)return r;
      await sync(r.who,r.card);const t=now(),day=localDay(t,r.card.timezone);
      /* rules deja escrito quién lo puso: si un empleado regala sellos, se ve en el libro */
      const added=await r.who.put({kind:'earn',event:stampEvent(day),points:1,rules:stampRules(r.card.goal,'local:'+actor.userId),expiresAt:new Date(t+EXPIRY_DAYS*DAY).toISOString()});
      return answer(r,await sync(r.who,r.card),{added:added===true});
    },
    async redeem(actor,code){
      const r=await reader(actor,code);if(!r.ok)return r;
      const v=cardView(await sync(r.who,r.card),r.card,now());
      const out=await r.who.redeem('canje:'+r.nonce,v.goal);
      const moves=await sync(r.who,r.card);
      if(!out?.ok)return {...answer(r,moves),status:409,ok:false,reason:out?.reason||'balance'};
      return answer(r,moves,{redeemed:out.repeat!==true,repeat:out.repeat===true});
    }
  };
}
/* salir del club: borra la ficha del socio, sus visitas y su permiso. No necesita la tarjeta encendida, solo el alta por QR */
export async function sociosForget({rpc,restaurantId,code,env=process.env}){
  if(!moduleOn('CLUB_ALTA_QR_TEST',restaurantId,env))return fail(404,'socios');
  const c=String(code||'').toUpperCase();if(!UUID.test(String(restaurantId||''))||!CODE.test(c))return fail(422,'member');
  try{return {status:200,ok:true,gone:await rpc('club_qr_forget',{p_restaurant:restaurantId,p_member_code:c})===true}}catch{return fail(503,'unavailable')}
}
