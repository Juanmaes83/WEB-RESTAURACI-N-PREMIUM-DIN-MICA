/* FS14 · Perfil, guardados y clientes — CONTRATO y ADAPTADOR EN MEMORIA (sin red).

   Las cuentas de cliente van en el servidor y dependen de la ficha 48 (clientes, tras 04 y 23)
   y de la 05. Hoy la tienda de ensayo ya guarda favoritos LOCALES por sede (FS01,
   `restaurant.fs01.fav.<local>` en este navegador) y no hay cuenta. Este módulo fija:

   · Favoritos locales opcionales, por sede, sin datos sensibles y con opción de borrar.
   · Vincular los guardados a la cuenta solo con consentimiento explícito para esa finalidad.
   · Repetir pedido construye una bolsa NUEVA desde el catálogo actual: lo retirado no vuelve,
     los cambios de precio se enseñan y se pide confirmación.
   · Cerrar sesión no deja la dirección ni los datos del perfil anterior.
   · Derechos: acceso (exportación propia), rectificación, retirada de consentimiento y
     borrado, conservando solo lo mínimo exigible (pedidos con importe para contabilidad,
     sin contacto).
   · Comunicaciones operativas (estado del pedido) separadas del marketing.
   · Las notas alimentarias de un pedido NO crean un perfil de salud ni segmentos.
   · En Studio, buscar y exportar clientes depende del permiso (FS08). */
import {authorize} from './access.mjs';

const text=v=>String(v??'').trim();
export const PURPOSES=['sync-saved','marketing-email','marketing-whatsapp'];

/* favoritos locales: storage = localStorage (o un sustituto en pruebas) */
export function localSaved(storage,locationId){
  const key=`restaurant.fs01.fav.${text(locationId)}`;
  const read=()=>{try{return new Set(JSON.parse(storage.getItem(key)||'[]').filter(x=>typeof x==='string'))}catch{return new Set()}};
  return {key,list:()=>[...read()],clear:()=>{try{storage.removeItem(key)}catch{}return true}};
}

/* repetir pedido: catalog = Map id → {orderable, priceMinor, name} (catálogo ACTUAL de la sede) */
export function repeatOrder(past,catalog){
  const lines=[],removed=[],changed=[];
  for(const l of past?.lines||[]){
    const now=catalog.get(l.id);
    if(!now?.orderable){removed.push({id:l.id,name:l.name});continue}
    if(now.priceMinor!==l.unitMinor)changed.push({id:l.id,name:now.name||l.name,fromMinor:l.unitMinor,toMinor:now.priceMinor});
    lines.push({id:l.id,qty:l.qty,unitMinor:now.priceMinor});
  }
  return {lines,removed,changed,needsConfirmation:removed.length>0||changed.length>0};
}

export function memoryCustomers({orgId,now=()=>Date.now()}){
  const customers=new Map(),orders=[];
  const at=()=>new Date(now()).toISOString();
  const get=id=>customers.get(id);
  return {
    create({id,name,email,phone}){customers.set(id,{id,name:text(name),email:text(email),phone:text(phone),addresses:[],consents:{},saved:[],createdAt:at(),log:[]});return true},
    /* el pedido guarda importe e ids; las notas alimentarias se quedan en el pedido, no en el perfil */
    addOrder(id,{ref,totalMinor,lines,note}){orders.push({customerId:id,ref,totalMinor,lines:structuredClone(lines||[]),note:text(note),at:at()});return true},
    consent(id,purpose,value){
      const c=get(id);if(!c||!PURPOSES.includes(purpose))return {ok:false};
      c.consents[purpose]=value===true;c.log.push({at:at(),purpose,value:value===true});return {ok:true}},
    /* vincular los favoritos locales solo con consentimiento para esa finalidad */
    linkSaved(id,localList){
      const c=get(id);if(!c)return {ok:false,reason:'unknown'};
      if(c.consents['sync-saved']!==true)return {ok:false,reason:'consent'};
      c.saved=[...new Set([...c.saved,...localList])];return {ok:true,saved:[...c.saved]}},
    addAddress(id,a){const c=get(id);if(!c)return false;c.addresses.push({street:text(a.street),postcode:text(a.postcode)});return true},
    rectify(id,patch){const c=get(id);if(!c)return {ok:false};for(const k of ['name','email','phone'])if(k in patch)c[k]=text(patch[k]);c.log.push({at:at(),rectified:Object.keys(patch)});return {ok:true}},
    /* acceso: lo que hay sobre la persona, sin datos de otros */
    export(id){const c=get(id);if(!c)return null;
      return {profile:{name:c.name,email:c.email,phone:c.phone},addresses:structuredClone(c.addresses),consents:{...c.consents},saved:[...c.saved],
        orders:orders.filter(o=>o.customerId===id).map(o=>({ref:o.ref,totalMinor:o.totalMinor,at:o.at}))}},
    /* borrado: fuera el perfil; los pedidos quedan sin contacto, solo importe y fecha (conservación mínima) */
    erase(id){if(!customers.delete(id))return {ok:false};
      orders.forEach(o=>{if(o.customerId===id){o.customerId=null;o.note='';o.lines=o.lines.map(l=>({id:l.id,qty:l.qty,unitMinor:l.unitMinor}))}});return {ok:true}},
    /* destinatarios: operativo = quien tiene pedido en curso; marketing = solo con consentimiento del canal */
    audience(kind,channel='email'){
      if(kind==='operational')return [...customers.values()].map(c=>c.id);
      return [...customers.values()].filter(c=>c.consents[`marketing-${channel}`]===true).map(c=>c.id)},
    /* segmentos: nunca por notas alimentarias ni salud */
    segments(){const out={frequent:[]};const count=new Map();orders.forEach(o=>o.customerId&&count.set(o.customerId,(count.get(o.customerId)||0)+1));
      count.forEach((n,id)=>{if(n>=3)out.frequent.push(id)});return out},
    /* Studio: búsqueda y exportación por permiso */
    search(actor,locationId,q){
      const a=authorize(actor,'customers.read',{orgId,locationId},{now:now()});if(!a.ok)return {status:403,reason:a.reason};
      const t=text(q).toLowerCase();return {status:200,rows:[...customers.values()].filter(c=>c.name.toLowerCase().includes(t)).map(c=>({id:c.id,name:c.name}))}},
    exportAll(actor,locationId){
      const a=authorize(actor,'customers.export',{orgId,locationId},{now:now()});if(!a.ok)return {status:403,reason:a.reason};
      return {status:200,rows:[...customers.values()].map(c=>({id:c.id,name:c.name,email:c.email}))}}
  };
}

/* sesión en el navegador: al cerrar no queda nada del perfil anterior */
export function memorySession(){
  let current=null;
  return {signIn(p){current={id:p.id,name:p.name,addresses:structuredClone(p.addresses||[])}},
    view:()=>current&&structuredClone(current),
    signOut(){current=null;return true}};
}
