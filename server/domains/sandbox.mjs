// Laboratorio en memoria. No importa clientes externos ni lee credenciales.
import {checkDonDominio,checkVercel} from './contracts.mjs';
import {randomUUID} from 'node:crypto';
export function sandbox({failOnceAt=null}={}){
  const orders=new Map(),claimed=new Set(),done=new Set();
  function quote(input){
    const host=String(input).trim().toLowerCase();
    if(!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.](es|com)$/.test(host)||host.startsWith('xn--'))return {status:'invalid'};
    const domain={name:host,punycode:host,tld:host.split('.')[1],
      premium:host.startsWith('premium.'),available:!host.startsWith('ocupado.')&&!claimed.has(host)};
    const status=checkDonDominio(host,{action:'domain/check',success:true,errorCode:0,responseData:{domains:[domain]}});
    if(status!=='free')return {status};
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
      const failed=step==='attach'
        ? checkVercel(order.host,'demo',{name:order.host,projectId:'demo',verified:failOnceAt!=='attach'})!=='verified'
        : step===failOnceAt;
      if(failed){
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
