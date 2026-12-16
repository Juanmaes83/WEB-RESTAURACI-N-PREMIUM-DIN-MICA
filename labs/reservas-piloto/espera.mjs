// Una cancelación y una mesa por instancia. Solo ensayo en memoria.
export function espera(groups,seats,ttl){
  if(![ttl,seats].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('Plazo o capacidad inválidos');
  const ids=new Set();
  for(const g of groups){
    if(!g.id||ids.has(g.id)||!Number.isInteger(g.seats)||g.seats<1)throw Error('Grupo inválido');
    ids.add(g.id);
  }
  const queue=groups.filter(g=>g.seats<=seats).map(g=>g.id);
  let current,winner,last=-Infinity;
  function offer(now){
    if(!Number.isSafeInteger(now)||now<last)throw Error('Hora inválida');
    last=now;
    if(winner)return null;
    if(!current||current.until<=now)current=queue.length?Object.freeze({id:queue.shift(),until:now+ttl}):null;
    return current;
  }
  return {offer,accept(id,now){
    const active=offer(now);
    if(!active||active.id!==id)return false;
    winner=id;
    return true;
  },reassigned:()=>Number(Boolean(winner))};
}
