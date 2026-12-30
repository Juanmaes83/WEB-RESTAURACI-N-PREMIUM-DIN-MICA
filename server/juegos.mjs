/* C6 · Ruleta, rasca y gana y sorteo en el servidor (29/12/2026). Dormido salvo JUEGOS_TEST. Contrato: commerce/juegos.mjs. Ver docs/JUEGOS-DEL-CLUB.md
   · El azar sale de aquí (crypto) y el resultado queda escrito en la base antes de contestar. El navegador solo lo dibuja.
   · El cliente enseña el MISMO código firmado que la tarjeta de sellos (server/sellos.mjs): el local lee uno solo.
   · Un premio se entrega una vez, y lo entrega una persona del local con permiso.
   · Un sorteo se hace una vez, cuando ha terminado. Su huella se ve antes de sortear y la semilla después: cualquiera puede repetir la cuenta. */
import {randomBytes,randomInt} from 'node:crypto';
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {makeCode,readCode,CODE_MS} from './sellos.mjs';
import {authorize} from '../commerce/access.mjs';
import {ROLLS,drawWinners,eventsFor,gameFrom,localDay,phase,sha,visitDays,worth} from '../commerce/juegos.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js');
export const juegosEnabled=(e=process.env,id)=>moduleOn('JUEGOS_TEST',id,e);
const DAY=864e5,A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,fail=(status,reason,x={})=>({status,ok:false,reason,...x});
export const newTicket=()=>[...randomBytes(8)].map(b=>A[b&31]).join('');
const published=async(rpc,restaurantId)=>{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});return c?.publication?projectModel.toRuntime(c.publication.snapshot).config||{}:null};

/* qué juego ofrece el local, sin datos de nadie */
export async function juegosStatus({rpc,restaurantId,env=process.env}){
  if(!juegosEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  const config=await published(rpc,restaurantId).catch(()=>null),b=config?.brand||{};
  return {status:200,ok:true,enabled:true,ready:!!gameFrom(config),name:String(b.name||b.logoText||'').trim().slice(0,60),accent:/^#[0-9a-f]{6}$/i.test(String(b.accent||''))?b.accent:null};
}
/* las reglas sin lo que es solo del local: el valor de los premios */
const publicRules=(g,taken)=>({kind:g.kind,when:g.when,from:g.from,until:g.until,days:g.days,terms:g.terms,termsEn:g.termsEn,prizes:g.prizes.map(({valueMinor,...p})=>({...p,left:Math.max(0,p.stock-(taken[p.id]||0))}))});

export function juegosService({rpc,restaurantId,secret,env=process.env,now=()=>Date.now(),dice=()=>randomInt(ROLLS),ticket=newTicket,seedOf=()=>randomBytes(32).toString('hex')}){
  const here={p_restaurant:restaurantId};
  const open=()=>!juegosEnabled(env,restaurantId)?fail(404,'juegos'):!UUID.test(String(restaurantId||''))?fail(422,'restaurant'):!secret?fail(503,'unavailable'):{ok:true};
  /* el juego de hoy: el publicado, con las reglas congeladas si ya ha jugado alguien */
  async function current(userId=null){
    const draft=gameFrom(await published(rpc,restaurantId));if(!draft)return null;
    const s=await rpc('restaurant_game_state',{...here,p_game:draft.id,p_user:userId});
    return {id:draft.id,draft,s,g:s.rules||draft};
  }
  async function rights(userId,g){
    if(g.when==='dia')return eventsFor(g,visitDays(g,{},now()));
    const key={p_restaurant:restaurantId,p_user:userId},[orders,stamps]=await Promise.all([rpc('rewards_orders',key),rpc('rewards_moves',{...key,p_program:'sellos'})]);
    return eventsFor(g,visitDays(g,{orders:orders||[],stamps:stamps||[]},now()));
  }
  async function view(userId){
    const c=await current(userId),prizes=(await rpc('restaurant_game_prizes',{...here,p_user:userId})||[]);let game=null;
    if(c){
      const done=new Set(c.s.plays.map(p=>p.event)),when=phase(c.g,now()),todo=when==='open'&&!c.s.drawnAt?(await rights(userId,c.g)).filter(e=>!done.has(e)):[];
      game={id:c.id,...publicRules(c.g,c.s.taken),phase:when,todo,plays:c.s.plays.map(p=>({event:p.event,ticket:p.ticket,prize:p.prize})),seal:c.s.seal||null,players:c.g.kind==='sorteo'?c.s.players:undefined,drawnAt:c.s.drawnAt||null,result:c.s.result||null};
    }
    const t=now(),live=prizes.filter(p=>!p.givenAt&&Date.parse(p.until)>t);
    return {status:200,ok:true,game,prizes:prizes.slice(0,20),...(live.length?{code:makeCode({secret,restaurantId,userId,now:t}),until:new Date(t+CODE_MS).toISOString()}:{})};
  }
  const known=u=>rpc('customer_view',{p_restaurant:restaurantId,p_user:u});
  const can=(actor,cap)=>Object.keys(actor?.roles||{}).some(loc=>authorize(actor,cap,{orgId:restaurantId,locationId:loc},{now:now()}).ok);
  async function reader(actor,code){
    const go=open();if(!go.ok)return go;if(!can(actor,'club.stamp'))return fail(403,'role');
    const c=readCode({secret,restaurantId,code,now:now()});if(!c.ok)return fail(422,c.reason);
    const me=await known(c.userId);if(!me)return fail(404,'no-profile');
    return {ok:true,userId:c.userId,name:String(me.profile?.name||'').trim().split(' ')[0].slice(0,30)};
  }
  const pending=async r=>{const t=now();return {status:200,ok:true,name:r.name,prizes:(await rpc('restaurant_game_prizes',{...here,p_user:r.userId})||[]).filter(p=>!p.givenAt&&Date.parse(p.until)>t).map(({ticket,name,nameEn,until})=>({ticket,name,nameEn,until}))}};
  return {
    async mine(user){if(!user?.id)return fail(401,'session');const go=open();if(!go.ok)return go;return await known(user.id)?view(user.id):fail(404,'no-profile')},
    /* una jugada. accept: mayor de edad y bases aceptadas. event: para qué día; repetirlo devuelve la misma jugada */
    async play(user,{event,accept}={}){
      if(!user?.id)return fail(401,'session');const go=open();if(!go.ok)return go;if(accept!==true)return fail(422,'accept');if(!await known(user.id))return fail(404,'no-profile');
      const c=await current(user.id);if(!c)return fail(404,'juegos');const had=c.s.plays.find(p=>p.event===event);
      if(!had){if(phase(c.g,now())!=='open'||c.s.drawnAt)return fail(409,'over');if(!(await rights(user.id,c.g)).includes(event))return fail(409,'visit')}
      let out=had?{ok:true,repeat:true,prize:had.prize}:null;
      if(!out){const seed=seedOf(),{enabled,...rules}=c.draft;out=await rpc('restaurant_game_play',{...here,p_game:c.id,p_user:user.id,p_event:event,p_ticket:ticket(),p_rules:rules,p_seed:seed,p_seal:await sha(seed),p_until:new Date(now()+c.g.days*DAY).toISOString(),p_roll:c.g.kind==='sorteo'?null:dice()});if(!out?.ok)return fail(409,out?.reason||'retry')}
      return {...await view(user.id),played:{event,prize:out.prize||null,repeat:out.repeat===true}};
    },
    async read(actor,code){const r=await reader(actor,code);return r.ok?pending(r):r},
    async give(actor,code,ticket){
      const r=await reader(actor,code);if(!r.ok)return r;
      const out=await rpc('restaurant_game_give',{...here,p_user:r.userId,p_ticket:String(ticket||''),p_by:actor.userId});
      return out?.ok?{...await pending(r),given:out.repeat!==true,repeat:out.repeat===true}:{...await pending(r),status:409,ok:false,reason:out?.reason||'prize'};
    },
    /* cómo va el juego: solo dueño y encargado, porque lleva el valor de los premios */
    async report(actor,id){
      const go=open();if(!go.ok)return go;if(!can(actor,'approve'))return fail(403,'role');if(!/^j-[a-z0-9]{8}$/.test(String(id||'')))return fail(422,'game');
      const s=await rpc('restaurant_game_state',{...here,p_game:id,p_user:null});if(!s.rules)return {status:200,ok:true,started:false};
      return {status:200,ok:true,started:true,rules:s.rules,phase:phase(s.rules,now()),plays:s.players,taken:s.taken,given:s.given,worth:worth(s.rules,s.given),drawnAt:s.drawnAt,winners:s.result?.winners||null};
    },
    async draw(actor,id){
      const go=open();if(!go.ok)return go;if(!can(actor,'approve'))return fail(403,'role');if(!/^j-[a-z0-9]{8}$/.test(String(id||'')))return fail(422,'game');
      const x=await rpc('restaurant_game_tickets',{...here,p_game:id});if(!x)return fail(409,'empty');if(x.rules.kind!=='sorteo')return fail(409,'kind');
      if(!x.drawnAt){
        if(phase(x.rules,now())!=='over')return fail(409,'soon');if(!x.tickets.length)return fail(409,'empty');
        const result={seed:x.seed,total:x.tickets.length,tickets:x.tickets,winners:await drawWinners(x.rules,x.seed,x.tickets)};
        const out=await rpc('restaurant_game_draw',{...here,p_game:id,p_result:result,p_until:new Date(now()+x.rules.days*DAY).toISOString()});if(!out?.ok)return fail(409,out?.reason||'retry');
      }
      return this.report(actor,id);
    }
  };
}
