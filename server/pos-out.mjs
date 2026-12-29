/* Envío de pedidos web al TPV del local (29/12/2026). DORMIDO con TPV_ENVIO_TEST; en Producción, solo el local que nombre la lista (server/encendido.mjs).
   Cola en supabase/candidates/pos_outbound.sql; qué se manda, en integrations/pos-out.mjs. Ver docs/ENVIO-TPV.md

   Contrato de un adaptador (uno por TPV):
     send(job,{signal}) → {ok:true,externalId}                 el TPV lo tiene
                        → {ok:false,kind:'retry',reason}       seguro que NO lo tiene (no conectó, 429, 503 antes de crear)
                        → {ok:false,kind:'reject',reason}      lo rechazó y repetir no arregla nada
                        → {ok:false,kind:'doubt'} o excepción  no se sabe
     idempotent:true    repetir con el mismo job.key nunca crea dos tiques (garantizado por el TPV, no supuesto)
     find(key,{signal}) → externalId | null                    opcional: preguntar si ya lo tiene
   Sin `idempotent` y sin `find`, un envío dudoso NO se repite: lo decide una persona. */
import {createHash,timingSafeEqual} from 'node:crypto';
import {moduleOn,readModules} from './encendido.mjs';
import {build,jobKey,nextWait} from '../integrations/pos-out.mjs';

export const outEnabled=(env=process.env,id)=>moduleOn('TPV_ENVIO_TEST',id,env);
/* qué locales lo tienen: null = todos (ensayo); si no, los de la lista. Con ninguno, un cobro o una ronda no consultan nada */
const outLocals=env=>moduleOn('TPV_ENVIO_TEST',null,env)?null:[...readModules(env.MODULES_BY_RESTAURANT).on].filter(([,m])=>m.has('tpv-envio')).map(([id])=>id);
const outSomewhere=env=>outLocals(env)?.length!==0;

/* ensayo: no sale de aquí ni emite ningún tique. Mismo pedido, mismo número */
export const simulado={idempotent:true,test:true,async send(job){return {ok:true,externalId:'SIM-'+createHash('sha256').update(job.key).digest('hex').slice(0,8).toUpperCase()}}};
export const ADAPTERS={simulado};
/* en Producción el ensayo no existe: daría por enviados pedidos de verdad que no han ido a ningún TPV */
export const usable=(env=process.env,all=ADAPTERS)=>Object.fromEntries(Object.entries(all).filter(([,a])=>env.VERCEL_ENV!=='production'||a.test!==true));

const text=v=>String(v??'').trim();
async function timed(ms,fn){
  const c=new AbortController();let t;
  try{return await Promise.race([fn({signal:c.signal}),new Promise((_,no)=>{t=setTimeout(()=>{c.abort();no(new Error('timeout'))},ms)})])}finally{clearTimeout(t)}
}

export function posOutService({rpc,restaurantId,adapters=usable(),callMs=5000}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  const R={p_restaurant:restaurantId},connection=()=>rpc('pos_connection',R);
  const saveMapping=(c,mapping)=>rpc('pos_connect',{...R,p_source:c.source,p_secret:'',p_mapping:mapping});

  async function one(r,adapter,mapping){
    const done=(status,o={})=>rpc('pos_out_finish',{p_id:r.id,p_token:r.token,p_status:status,p_external:o.external??null,p_reason:o.reason??null,p_detail:o.detail||{},p_wait:o.wait||0});
    const later=(reason,uncertain)=>{const wait=nextWait(r.attempts,r.ageSeconds);
      /* un dudoso que se rinde sigue siendo dudoso: no puede acabar en «reenvíalo sin más» */
      return wait===null?done(uncertain?'doubt':'stopped',{reason}):done('retry',{reason,wait,detail:uncertain?{uncertain:true}:{}})};
    if(!adapter)return done('blocked',{reason:'adapter'});
    const b=build(r,mapping);
    if(!b.ok&&!r.uncertain)return done('blocked',{reason:b.reason,detail:b.missing?{missing:b.missing}:{}});
    if(r.uncertain&&!adapter.idempotent){
      if(!adapter.find)return done('doubt',{reason:'no-answer'});
      let hit;try{hit=await timed(callMs,o=>adapter.find(jobKey(r),o))}catch{return later('no-answer',true)}
      if(hit)return done('sent',{external:text(hit)});
    }
    if(!b.ok)return done('doubt',{reason:'no-answer'});
    let a;try{a=await timed(callMs,o=>adapter.send(b.job,o))}catch{a={ok:false,kind:'doubt'}}
    if(a?.ok===true&&text(a.externalId))return done('sent',{external:text(a.externalId).slice(0,80)});
    const reason=text(a?.reason).slice(0,120)||null;
    if(a?.kind==='reject'&&!r.uncertain)return done('blocked',{reason:'rejected',detail:reason?{said:reason}:{}});
    if(a?.kind==='retry')return later('unreachable',r.uncertain&&adapter.idempotent===true);
    return adapter.idempotent||adapter.find?later('no-answer',true):done('doubt',{reason:'no-answer'});
  }

  const S={
    /* cola → TPV, dentro de un tiempo. Lo que no quepa queda para la siguiente vuelta */
    async drain({budgetMs=8000,max=20}={}){
      const st=await rpc('pos_out_state',R);if(!st?.enabled)return {sent:0,tried:0};
      if(!Object.keys(adapters).length)return {sent:0,tried:0};   /* sin ningún TPV que lo reciba, la cola espera intacta */
      const c=await connection();if(!c)return {sent:0,tried:0};
      await rpc('pos_out_sync',R);
      const end=Date.now()+budgetMs;let tried=0;
      while(tried<max&&Date.now()+callMs/2<end){
        const r=await rpc('pos_out_claim',{...R,p_lease:Math.ceil(callMs*3/1000)+30});if(!r)break;
        tried++;await one(r,Object.hasOwn(adapters,st.adapter)?adapters[st.adapter]:null,c.mapping||{});
      }
      return {tried};
    },
    async view(){
      const [c,st]=await Promise.all([connection(),rpc('pos_out_state',R)]);
      if(!c)return {status:404,ok:false,reason:'not-connected'};
      const name=st?.adapter||Object.keys(adapters)[0]||'';
      return {status:200,ok:true,ready:Object.hasOwn(adapters,name),enabled:st?.enabled===true,source:c.source,adapter:name,test:adapters[name]?.test===true,...(st?await rpc('pos_out_list',R):{sent:0,queue:0,attentionTotal:0,attention:[],recent:[]})};
    },
    async configure({enabled,adapter}={}){
      const name=text(adapter)||Object.keys(adapters)[0];
      if(typeof enabled!=='boolean'||!Object.hasOwn(adapters,name))return {status:422,ok:false,reason:'adapter'};
      if(!await connection())return {status:404,ok:false,reason:'not-connected'};
      await rpc('pos_out_configure',{...R,p_enabled:enabled,p_adapter:name});return S.view();
    },
    async run(){await S.drain();return S.view()},
    async resolve({id,decision,externalId},actor){
      if(!Number.isSafeInteger(id)||!['again','done'].includes(decision))return {status:422,ok:false,reason:'resolve'};
      const ok=await rpc('pos_out_resolve',{...R,p_id:id,p_action:decision,p_external:text(externalId).slice(0,80)||null,p_actor:actor});
      if(!ok)return {status:409,ok:false,reason:'changed'};
      return S.run();
    },
    /* {clave de línea: código del TPV}. Desbloquea también los demás pedidos que esperaban por él */
    async codes(codes){
      const c=await connection();if(!c)return {status:404,ok:false,reason:'not-connected'};
      const list=codes&&typeof codes==='object'&&!Array.isArray(codes)?Object.entries(codes):[];
      if(!list.length||list.length>100||list.some(([k,v])=>!k||k.length>200||typeof v!=='string'||!text(v)||text(v).length>120))return {status:422,ok:false,reason:'codes'};
      const m=c.mapping||{};await saveMapping(c,{...m,sends:Object.fromEntries([...Object.entries(m.sends||{}),...list.map(([k,v])=>[k,text(v)])])});
      await S.unblock();return S.run();
    },
    unblock:()=>rpc('pos_out_unblock',R)
  };
  return S;
}
/* tras un cobro o una devolución: intenta enviarlo ya. Nunca hace fallar el aviso del banco */
export async function afterPayment(rpc,ref,opts={}){
  if(!outSomewhere(process.env))return null;
  const id=await rpc('pos_out_target',{p_ref:ref});return id&&outEnabled(process.env,id)?posOutService({rpc,restaurantId:id,callMs:3000,...opts}).drain({budgetMs:4000,max:2}):null;
}

/* La ronda: la llama un proceso programado (hoy, ninguno). Reintenta en cada local encendido y avisa al dueño por correo.
   Un local que falla no para a los demás. Solo devuelve cuentas: ni locales, ni pedidos, ni correos. */
export async function round({rpc,mail,env=process.env,now=()=>Date.now(),budgetMs=40000,service={}}){
  const out={ok:true,status:200,locals:0,tried:0,alerts:0,failed:0};
  if(!outSomewhere(env))return out;
  const end=now()+budgetMs;
  while(now()<end-8000){                          /* los que no quepan van los primeros en la siguiente */
    const id=await rpc('pos_out_round',{p_only:outLocals(env)});if(!id)break;
    out.locals++;
    try{out.tried+=(await posOutService({rpc,restaurantId:id,...service}).drain({budgetMs:6000,max:10})).tried}catch{out.failed++}
    try{const a=await rpc('pos_out_alert_claim',{p_restaurant:id});
      if(a){const r=await mail({...a,restaurantId:id}).catch(()=>({ok:false}));if(r?.ok)out.alerts++;else{out.failed++;await rpc('pos_out_alert_undo',{p_restaurant:id,p_stamp:a.stamp})}}
    }catch{out.failed++}
  }
  return out;
}

/* correo al dueño. Sin datos del cliente. No le dice que los pase a mano: los que esperan saldrán solos, y habría dos tiques */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export function alertMail({restaurantId,name,items},baseUrl){
  const n=items.length,wait=items.some(x=>x.waiting),look=items.some(x=>!x.waiting),euros=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
  const rows=items.slice(0,10).map(x=>[`${x.kind==='refund'?'Devolución del pedido':'Pedido'} ${x.ref} · ${euros(x.amountMinor)}`,x.waiting?'Sigue esperando al TPV':'Necesita que lo mires']);
  const more=n>10?`Y ${n-10} más.`:'',link=baseUrl?`${baseUrl}/?cloud=1&restaurant=${encodeURIComponent(restaurantId)}`:'';
  const say=['Son de tu web y no tenemos confirmado que estén en tu TPV.',...(wait?['Los que esperan se enviarán solos: no los pases a mano, o habrá dos tiques. Mira si tu TPV está encendido y con internet.']:[]),...(look?['Los que necesitan que los mires están en tu Studio, en «TPV del local».']:[])];
  const title=n===1?'Un pedido sin confirmar en tu TPV':`${n} pedidos sin confirmar en tu TPV`;
  return {subject:`${title} · ${String(name||'tu restaurante').replace(/[\r\n]+/g,' ').slice(0,80)}`,
    text:[title,...rows.map(r=>`- ${r[0]}. ${r[1]}.`),more,...say,link&&`Abrir mi Studio: ${link}`].filter(Boolean).join('\n\n'),
    html:`<div style="max-width:520px;margin:0 auto;padding:24px;background:#fffdf8;color:#1d1b17;font:16px/1.5 Arial,sans-serif"><h1 style="margin:0 0 16px;font:400 28px/1.2 Georgia,serif">${esc(title)}</h1><p style="margin:0 0 16px">${esc(say[0])}</p>`+
      rows.map(r=>`<p style="margin:0;padding:14px 0;border-top:1px solid #cfc7b7"><strong>${esc(r[0])}</strong><br><span style="color:#5f594e">${r[1]}</span></p>`).join('')+(more?`<p style="margin:0;padding:14px 0;border-top:1px solid #cfc7b7">${more}</p>`:'')+
      say.slice(1).map(x=>`<p style="margin:16px 0 0">${esc(x)}</p>`).join('')+(link?`<p style="margin:24px 0 0"><a href="${esc(link)}" style="display:inline-block;padding:13px 20px;background:#1d1b17;color:#fffdf8;text-decoration:none;font-weight:bold">Abrir mi Studio</a></p>`:'')+'</div>'};
}
/* clave del proceso programado, comparada sin dar pistas por el tiempo */
export function roundKey(header,secret){
  const h=x=>createHash('sha256').update(String(x)).digest();
  return String(secret||'').length>=32&&timingSafeEqual(h(header||''),h('Bearer '+secret));
}
