/* FS08 · Identidad y equipo — CONTRATO de permisos y ADAPTADOR EN MEMORIA (puro, sin red).
   La autorización real va en el servidor con permisos por fila (depende de la ficha 05, Codex).
   Este módulo fija qué debe permitir y denegar, para que la API y las políticas del servidor
   se prueben contra lo mismo. Ocultar un botón no basta: aquí todo pasa por `authorize()`.

   Tres tipos de cuenta separados: personal (staff), administración de plataforma (platform)
   y compradores (customer). Un visitante anónimo (aunque tenga identificador) no hereda nada. */
export const ROLES=['owner','manager','editor','kitchen','attention'];
const STAFF_PERMS={
  owner:['acciones.read','acciones.edit','acciones.manage','acciones.deliver','menu.read','menu.draft','menu.publish','media.write','orders.read','orders.status','customers.read','club.stamp','customers.export','payments.read','team.manage','roles.grant','approve'],
  manager:['acciones.read','acciones.edit','acciones.manage','acciones.deliver','menu.read','menu.draft','menu.publish','media.write','orders.read','orders.status','customers.read','club.stamp','team.manage','approve'],
  editor:['acciones.read','acciones.edit','menu.read','menu.draft','media.write'],
  kitchen:['menu.read','orders.read','orders.status'],
  attention:['acciones.deliver','menu.read','orders.read','customers.read','club.stamp']
};
/* estados que cocina puede poner (no puede cancelar ni reembolsar) */
export const KITCHEN_STATUS=['accepted','preparing','ready'];
/* acciones que exigen segundo factor reciente en servidor */
export const SENSITIVE=['roles.grant','team.manage','customers.export','payments.read','menu.publish'];
const MFA_MAX_AGE=10*60*1000;

const deny=reason=>({ok:false,reason});
const allow=()=>({ok:true});

/* actor: {kind:'anon'|'customer'|'staff'|'platform', userId, orgId, roles:{[locationId]:role}, sessionEpoch, mfaAt}
   resource: {orgId, locationId, ownerId?, published?, status?} */
export function authorize(actor,action,resource={},{now=Date.now(),epochs=new Map()}={}){
  const a=actor||{kind:'anon'};
  /* sesión revocada: el número de sesión del usuario subió */
  if(a.userId&&epochs.has(a.userId)&&(a.sessionEpoch??0)<epochs.get(a.userId))return deny('session-revoked');
  if(a.kind==='platform')return deny('platform-not-tenant');   /* la plataforma no opera tiendas por esta vía */
  if(a.kind==='anon'||!a.userId){
    if(action==='menu.read'&&resource.published===true)return allow();
    if(action==='quote.create'&&resource.published===true)return allow();
    return deny('anonymous');
  }
  if(a.kind==='customer'){
    if(action==='menu.read'&&resource.published===true)return allow();
    if(action==='quote.create'&&resource.published===true)return allow();
    if((action==='order.read'||action==='prefs.read'||action==='prefs.write')&&resource.ownerId===a.userId)return allow();
    return deny(resource.ownerId&&resource.ownerId!==a.userId?'not-owner':'customer');
  }
  if(a.kind!=='staff')return deny('unknown-actor');
  if(!resource.orgId||resource.orgId!==a.orgId)return deny('other-org');
  const role=a.roles?.[resource.locationId]||a.roles?.['*'];
  if(!role)return deny('other-location');
  if(!(STAFF_PERMS[role]||[]).includes(action))return deny('role');
  if(action==='orders.status'&&role==='kitchen'&&!KITCHEN_STATUS.includes(resource.status))return deny('status');
  if(SENSITIVE.includes(action)&&!(a.mfaAt&&now-a.mfaAt<=MFA_MAX_AGE))return deny('mfa-required');
  return allow();
}

/* ---------- equipo: invitaciones, revocación y auditoría (adaptador en memoria) ---------- */
const id=p=>`${p}_${Math.random().toString(36).slice(2,10)}`;
export function memoryTeam({now=()=>Date.now()}={}){
  const invites=new Map(),members=new Map(),epochs=new Map(),audit=[];
  const log=(subject,action,locationId,extra={})=>{audit.push({subject,action,locationId,at:new Date(now()).toISOString(),...extra});};
  const check=(actor,action,res)=>{const r=authorize(actor,action,res,{now:now(),epochs});if(!r.ok)log(actor?.userId||'anon',`denied:${action}`,res.locationId,{reason:r.reason});return r};
  return {
    epochs,audit,
    invite(actor,{orgId,locationId,role,email,ttlMs=72*3600e3}){
      if(!ROLES.includes(role))return deny('role-unknown');
      if(role==='owner')return deny('owner-not-invitable');
      const r=check(actor,'team.manage',{orgId,locationId});if(!r.ok)return r;
      /* nadie concede un rol con más permisos que el suyo */
      const mine=actor.roles?.[locationId]||actor.roles?.['*'];
      if(!(STAFF_PERMS[role]||[]).every(p=>(STAFF_PERMS[mine]||[]).includes(p)))return deny('escalation');
      const token=id('inv');invites.set(token,{orgId,locationId,role,email,expires:now()+ttlMs,used:false});
      log(actor.userId,'invite',locationId,{role});return {ok:true,token};
    },
    accept(token,userId){
      const inv=invites.get(token);
      if(!inv)return deny('invite-unknown');
      if(inv.used)return deny('invite-used');
      if(now()>inv.expires)return deny('invite-expired');
      inv.used=true;
      const m=members.get(userId)||{kind:'staff',userId,orgId:inv.orgId,roles:{},sessionEpoch:epochs.get(userId)||0};
      if(m.orgId!==inv.orgId)return deny('other-org');
      m.roles[inv.locationId]=inv.role;members.set(userId,m);
      log(userId,'accept',inv.locationId,{role:inv.role});return {ok:true,actor:{...m,roles:{...m.roles}}};
    },
    revoke(actor,{orgId,locationId,userId}){
      const r=check(actor,'team.manage',{orgId,locationId});if(!r.ok)return r;
      const m=members.get(userId);if(!m||m.orgId!==orgId)return deny('member-unknown');
      delete m.roles[locationId];
      epochs.set(userId,(epochs.get(userId)||0)+1);    /* corta las sesiones abiertas */
      log(actor.userId,'revoke',locationId,{target:userId});return {ok:true};
    },
    signOut(userId){epochs.set(userId,(epochs.get(userId)||0)+1);log(userId,'sign-out','');return {ok:true}},
    session(userId){const m=members.get(userId);return m?{...m,roles:{...m.roles},sessionEpoch:epochs.get(userId)||0}:null},
    can:(actor,action,res)=>check(actor,action,res)
  };
}
