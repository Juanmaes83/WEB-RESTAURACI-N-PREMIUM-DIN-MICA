// Laboratorio en memoria. No importa clientes externos ni lee credenciales.
import {randomUUID} from 'node:crypto';
export function sandbox({failOnceAt=null}={}){
  const orders=new Map(),claimed=new Set(),done=new Set();
  function quote(input){
    const host=String(input).trim().toLowerCase();
    if(!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.](es|com)$/.test(host)||host.startsWith('xn--'))return {status:'invalid'};
    if(host.startsWith('premium.'))return {status:'premium'};
    if(host.startsWith('ocupado.')||claimed.has(host))return {status:'taken'};
    return {status:'free',host,annualCents:2500,monthlyCents:1500,currency:'EUR'};
  }
  function begin(input){
    const offer=quote(input);
    if(offer.status!=='free')throw Error('Dominio no disponible');
    const id=randomUUID();
    claimed.add(offer.host);
    orders.set(id,{...offer,id,steps:[]});
    return id;
  }
  function advance(id){
    const order=orders.get(id);
    if(!order)throw Error('Operación desconocida');
    for(const step of ['payment','register','dns','attach','ssl']){
      const key=id+':'+step;
      if(done.has(key))continue;
      if(step===failOnceAt){
        failOnceAt=null;
        return {...structuredClone(order),status:'retry',failed:step};
      }
      done.add(key);
      order.steps.push(step);
    }
    return {...structuredClone(order),status:'simulated'};
  }
  return {quote,begin,advance};
}
