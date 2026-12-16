/* FS08 · contrato de permisos y equipo (sin red, copia desechable en memoria). node tests/fs08-access.mjs
   Dos organizaciones, dos sedes por organización, perfiles propietario, responsable, editor,
   cocina, atención y cliente, más visitante anónimo. Datos ficticios. */
import assert from 'node:assert/strict';
import {authorize,memoryTeam,SENSITIVE} from '../commerce/access.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
let clock=Date.parse('2026-12-16T10:00:00Z');const now=()=>clock;
const T=now();
const A={orgId:'org-a'},B={orgId:'org-b'};
const res=(org,loc,extra={})=>({orgId:org.orgId,locationId:loc,...extra});
const owner={kind:'staff',userId:'u-owner',orgId:'org-a',roles:{'*':'owner'},mfaAt:T};
const manager={kind:'staff',userId:'u-man',orgId:'org-a',roles:{centro:'manager'},mfaAt:T};
const editor={kind:'staff',userId:'u-ed',orgId:'org-a',roles:{centro:'editor'}};
const kitchen={kind:'staff',userId:'u-k',orgId:'org-a',roles:{centro:'kitchen'}};
const attention={kind:'staff',userId:'u-at',orgId:'org-a',roles:{centro:'attention'}};
const buyer={kind:'customer',userId:'c-1'};
const anon={kind:'anon'};
const can=(a,act,r)=>authorize(a,act,r,{now:T});

ok('visitante: lee lo publicado y pide presupuesto; no ve borradores, clientes ni pedidos',()=>{
  assert.equal(can(anon,'menu.read',res(A,'centro',{published:true})).ok,true);
  assert.equal(can(anon,'quote.create',res(A,'centro',{published:true})).ok,true);
  assert.equal(can(anon,'menu.read',res(A,'centro',{published:false})).ok,false);
  assert.equal(can(anon,'customers.read',res(A,'centro')).ok,false);
  assert.equal(can(anon,'orders.read',res(A,'centro')).ok,false);
});
ok('anónimo con identificador no hereda privilegios',()=>{
  assert.equal(can({kind:'anon',userId:'u-owner',roles:{'*':'owner'},orgId:'org-a'},'orders.read',res(A,'centro')).reason,'anonymous');
});
ok('comprador: sus pedidos y preferencias; no otro pedido cambiando el identificador',()=>{
  assert.equal(can(buyer,'order.read',{ownerId:'c-1'}).ok,true);
  assert.equal(can(buyer,'prefs.write',{ownerId:'c-1'}).ok,true);
  assert.equal(can(buyer,'order.read',{ownerId:'c-2'}).reason,'not-owner');
  assert.equal(can(buyer,'orders.read',res(A,'centro')).ok,false);
});
ok('cocina: lee y cambia estados permitidos de su sede; no exporta clientes, cobros ni roles',()=>{
  assert.equal(can(kitchen,'orders.read',res(A,'centro')).ok,true);
  assert.equal(can(kitchen,'orders.status',res(A,'centro',{status:'preparing'})).ok,true);
  assert.equal(can(kitchen,'orders.status',res(A,'centro',{status:'refunded'})).reason,'status');
  for(const act of ['customers.export','payments.read','roles.grant'])assert.equal(can(kitchen,act,res(A,'centro')).ok,false,act);
  assert.equal(can(kitchen,'orders.read',res(A,'playa')).reason,'other-location');
});
ok('editor: prepara carta y medios; no se concede permisos ni publica sin aprobación',()=>{
  assert.equal(can(editor,'menu.draft',res(A,'centro')).ok,true);
  assert.equal(can(editor,'media.write',res(A,'centro')).ok,true);
  assert.equal(can(editor,'menu.publish',res(A,'centro')).ok,false);
  assert.equal(can(editor,'roles.grant',res(A,'centro')).ok,false);
  assert.equal(can(editor,'team.manage',res(A,'centro')).ok,false);
});
ok('responsable: aprueba en su sede; no entra en otra organización por URL manipulada',()=>{
  assert.equal(can(manager,'approve',res(A,'centro')).ok,true);
  assert.equal(can(manager,'orders.read',res(B,'centro')).reason,'other-org');
  assert.equal(can(manager,'orders.read',res(A,'playa')).reason,'other-location');
  assert.equal(can(attention,'customers.export',res(A,'centro')).ok,false);
});
ok('segundo factor obligatorio en operaciones sensibles (y caduca)',()=>{
  const noMfa={...manager,mfaAt:0};
  assert.equal(authorize(noMfa,'team.manage',res(A,'centro'),{now:T}).reason,'mfa-required');
  assert.equal(authorize(manager,'team.manage',res(A,'centro'),{now:T+11*60e3}).reason,'mfa-required');
  assert.ok(SENSITIVE.includes('customers.export')&&SENSITIVE.includes('roles.grant'));
});
ok('plataforma separada: no opera tiendas por la vía de equipo',()=>{
  assert.equal(can({kind:'platform',userId:'p-1'},'orders.read',res(A,'centro')).reason,'platform-not-tenant');
});
ok('invitación caducable, de un solo uso y sin escalar permisos',()=>{
  clock=T;const team=memoryTeam({now});
  const inv=team.invite(manager,{orgId:'org-a',locationId:'centro',role:'kitchen',email:'cocina@ejemplo.test',ttlMs:3600e3});
  assert.equal(inv.ok,true);
  assert.equal(team.invite(editor,{orgId:'org-a',locationId:'centro',role:'kitchen'}).ok,false,'editor no invita');
  assert.equal(team.invite(manager,{orgId:'org-a',locationId:'centro',role:'owner'}).reason,'owner-not-invitable');
  assert.equal(team.invite(manager,{orgId:'org-b',locationId:'centro',role:'kitchen'}).reason,'other-org');
  const k=team.accept(inv.token,'u-new');assert.equal(k.ok,true);
  assert.equal(team.accept(inv.token,'u-otro').reason,'invite-used');
  const late=team.invite(manager,{orgId:'org-a',locationId:'centro',role:'editor',ttlMs:1000});
  clock=T+5000;assert.equal(team.accept(late.token,'u-tarde').reason,'invite-expired');
});
ok('la revocación corta lectura y escritura con la sesión anterior; cerrar sesión también',()=>{
  clock=T;const team=memoryTeam({now});
  const inv=team.invite(manager,{orgId:'org-a',locationId:'centro',role:'kitchen'});
  const k=team.accept(inv.token,'u-k2').actor;
  assert.equal(team.can(k,'orders.read',res(A,'centro')).ok,true);
  assert.equal(team.revoke(manager,{orgId:'org-a',locationId:'centro',userId:'u-k2'}).ok,true);
  assert.equal(team.can(k,'orders.read',res(A,'centro')).reason,'session-revoked','la sesión vieja ya no lee');
  assert.equal(team.can(k,'orders.status',res(A,'centro',{status:'ready'})).reason,'session-revoked','ni escribe');
  const fresh=team.session('u-k2');assert.equal(team.can(fresh,'orders.read',res(A,'centro')).reason,'other-location','sin rol tras revocar');
  const inv2=team.invite(manager,{orgId:'org-a',locationId:'centro',role:'attention'});const at=team.accept(inv2.token,'u-at2').actor;
  team.signOut('u-at2');assert.equal(team.can(at,'orders.read',res(A,'centro')).reason,'session-revoked');
});
ok('auditoría con sujeto, acción, sede y fecha (también lo denegado)',()=>{
  clock=T;const team=memoryTeam({now});
  team.invite(manager,{orgId:'org-a',locationId:'centro',role:'editor'});
  team.can(kitchen,'customers.export',res(A,'centro'));
  const [a,b]=team.audit;
  assert.deepEqual([a.subject,a.action,a.locationId,a.at],['u-man','invite','centro','2026-12-16T10:00:00.000Z']);
  assert.deepEqual([b.subject,b.action,b.reason],['u-k','denied:customers.export','role']);
});
console.log(`PASS FS08 · permisos y equipo (contrato en memoria) · ${n}/${n}`);
