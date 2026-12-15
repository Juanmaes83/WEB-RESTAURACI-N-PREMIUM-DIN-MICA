// Un solo local y turno, siempre con referencias ficticias.
export function sala(tables){
  const visits=new Map(),history=[];
  const free=(booking)=>tables.filter(t=>t.seats>=booking.seats&&!t.busy&&
    ![...visits.values()].some(v=>v.table===t.id&&v.ref!==booking.bookingRef)).sort((a,b)=>a.seats-b.seats);
  function register(booking,{table,absent=false,manager=false}={}){
    const ref=booking.bookingRef;
    if(!ref||booking.status!=='confirmed'||!Number.isInteger(booking.seats)||booking.seats<1)throw Error('Reserva no confirmada');
    const before=visits.get(ref);
    if(before&&!table&&!absent)return before;
    if((table||absent)&&!manager)throw Error('Requiere encargado');
    const options=free(booking);
    const chosen=table?options.find(t=>t.id===table):options[0];
    if(!absent&&!chosen)throw Error('Sin mesa compatible');
    const visit=Object.freeze({ref,table:absent?null:chosen.id,status:absent?'ausente':'presente'});
    if(before?.table===visit.table&&before.status===visit.status)return before;
    history.push({before,visit,manual:Boolean(table||absent)});
    visits.set(ref,visit);
    return visit;
  }
  return {register,list:()=>[...visits.values()],log:()=>structuredClone(history)};
}
