/* FS14 · contrato de perfil, guardados y clientes (adaptador en memoria). node tests/fs14-profile.mjs — datos ficticios */
import assert from 'node:assert/strict';
import {localSaved,repeatOrder,memoryCustomers,memorySession} from '../commerce/profile.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};
const T=Date.parse('2026-12-16T21:00:00+01:00');
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
const owner={kind:'staff',userId:'u-o',orgId:'org-a',roles:{'*':'owner'},mfaAt:T};
const editor={kind:'staff',userId:'u-e',orgId:'org-a',roles:{centro:'editor'}};
const attention={kind:'staff',userId:'u-a',orgId:'org-a',roles:{centro:'attention'}};
const mk=()=>{const c=memoryCustomers({orgId:'org-a',now:()=>T});c.create({id:'c1',name:'Cliente Uno',email:'uno@example.invalid',phone:'600000001'});return c};

ok('favoritos locales por sede y con opción de borrar (los mismos de FS01)',()=>{
  const s=mem();s.setItem('restaurant.fs01.fav.lumina',JSON.stringify(['dish-01','dish-02']));s.setItem('restaurant.fs01.fav.marea',JSON.stringify(['m1']));
  const l=localSaved(s,'lumina');assert.deepEqual(l.list(),['dish-01','dish-02']);
  l.clear();assert.deepEqual(l.list(),[]);assert.deepEqual(localSaved(s,'marea').list(),['m1']);
});

ok('vincular guardados a la cuenta solo con consentimiento para esa finalidad',()=>{
  const c=mk();
  assert.equal(c.linkSaved('c1',['dish-01']).reason,'consent');
  c.consent('c1','sync-saved',true);assert.deepEqual(c.linkSaved('c1',['dish-01']).saved,['dish-01']);
});

ok('repetir pedido: lo retirado no vuelve, el precio nuevo se enseña y se pide confirmación',()=>{
  const past={lines:[{id:'a',name:'Arroz',qty:2,unitMinor:1200},{id:'b',name:'Retirado',qty:1,unitMinor:500}]};
  const cat=new Map([['a',{orderable:true,priceMinor:1300,name:'Arroz'}],['b',{orderable:false,priceMinor:500}]]);
  const r=repeatOrder(past,cat);
  assert.deepEqual(r.lines,[{id:'a',qty:2,unitMinor:1300}]);assert.deepEqual(r.removed.map(x=>x.id),['b']);
  assert.deepEqual(r.changed,[{id:'a',name:'Arroz',fromMinor:1200,toMinor:1300}]);assert.equal(r.needsConfirmation,true);
  assert.equal(repeatOrder({lines:[{id:'a',qty:1,unitMinor:1300}]},cat).needsConfirmation,false);
});

ok('cerrar sesión no deja la dirección ni el perfil anterior',()=>{
  const s=memorySession();s.signIn({id:'c1',name:'Cliente Uno',addresses:[{street:'Calle Ficticia 1'}]});
  assert.equal(s.view().addresses.length,1);s.signOut();assert.equal(s.view(),null);
  s.signIn({id:'c2',name:'Otra'});assert.equal(JSON.stringify(s.view()).includes('Ficticia'),false);
});

ok('acceso, rectificación, retirada de consentimiento y borrado con conservación mínima',()=>{
  const c=mk();c.addAddress('c1',{street:'Calle Ficticia 1',postcode:'03001'});c.consent('c1','marketing-email',true);
  c.addOrder('c1',{ref:'R1',totalMinor:3880,lines:[{id:'a',qty:1,unitMinor:3880,name:'Menú'}],note:'sin gluten'});
  const e=c.export('c1');assert.equal(e.profile.email,'uno@example.invalid');assert.equal(e.orders[0].totalMinor,3880);
  c.rectify('c1',{name:'Cliente Uno Corregido'});assert.equal(c.export('c1').profile.name,'Cliente Uno Corregido');
  assert.deepEqual(c.audience('marketing'),['c1']);c.consent('c1','marketing-email',false);assert.deepEqual(c.audience('marketing'),[]);
  c.erase('c1');assert.equal(c.export('c1'),null);
  assert.equal(c.search(owner,'centro','').rows.length,0);
});

ok('operativo y marketing separados; las notas alimentarias no crean segmentos',()=>{
  const c=mk();c.create({id:'c2',name:'Dos'});
  for(let i=0;i<3;i++)c.addOrder('c1',{ref:'R'+i,totalMinor:1000,note:'alergia al marisco'});
  assert.deepEqual(c.audience('operational').sort(),['c1','c2']);assert.deepEqual(c.audience('marketing','whatsapp'),[]);
  const seg=c.segments();assert.deepEqual(Object.keys(seg),['frequent']);assert.equal(JSON.stringify(seg).includes('marisco'),false);
});

ok('Studio: buscar exige permiso de clientes y exportar exige permiso de exportación con segundo factor',()=>{
  const c=mk();
  assert.equal(c.search(editor,'centro','uno').status,403);
  assert.equal(c.search(attention,'centro','uno').rows[0].id,'c1');
  assert.equal(c.exportAll(attention,'centro').status,403);
  assert.equal(c.exportAll(owner,'centro').status,200);
  assert.equal(c.exportAll({...owner,mfaAt:T-3600e3},'centro').reason,'mfa-required');
});

console.log(`PASS FS14 · perfil, guardados y clientes (contrato en memoria) · ${n}/${n}`);
