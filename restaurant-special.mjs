// Franja civil del local. En el cambio de hora, las dos ocurrencias de una
// misma hora local reciben el mismo estado. Nunca se cambia el pedido.
export function phase(plan, now=new Date()){
  const {start,end,zone,restock}=plan;
  if(!zone||!start||!end||start>=end)throw new RangeError('Revisa la zona, el inicio y el fin.');
  for(const field of [start,end,restock].filter(Boolean)){
    const date=new Date(field+'Z');
    if(!Number.isFinite(+date)||date.toISOString().slice(0,16)!==field)throw new RangeError('Fecha no válida');
  }
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const p=Object.fromEntries(fmt.formatToParts(now).map(({type,value})=>[type,value]));
  const local=p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute;
  return {period:local<start?'Antes':local>=end?'Finalizado':'En franja',restockDue:Boolean(restock&&local>=restock)};
}
export function describe(plan,unavailable,now){
  const {period,restockDue}=phase(plan,now);
  return period+(unavailable.includes(plan.id)?' · Agotado'+(restockDue?' · Revisar reposición':''):'');
}
