export function turno(bookings,visits){
  if(!Array.isArray(bookings))return null;
  const byRef=new Map();
  for(const b of bookings){
    if(!b.bookingRef||byRef.has(b.bookingRef))throw Error('Referencia ausente o repetida');
    byRef.set(b.bookingRef,b);
  }
  const confirmed=bookings.filter(b=>b.status==='confirmed');
  const covers=rows=>rows.every(b=>Number.isSafeInteger(b.seats)&&b.seats>0)?rows.reduce((n,b)=>n+b.seats,0):null;
  const attendance=new Map(visits?.map(v=>[v.ref,v.status]));
  const slots=[...new Set(confirmed.map(b=>b.time||null))].sort();
  return {confirmed:confirmed.length,covers:covers(confirmed),
    pending:bookings.filter(b=>b.status==='pending').length,
    cancelled:bookings.filter(b=>b.status==='cancelled').length,
    present:visits?covers(confirmed.filter(b=>attendance.get(b.bookingRef)==='presente')):null,
    absent:visits?covers(confirmed.filter(b=>attendance.get(b.bookingRef)==='ausente')):null,
    slots:slots.map(time=>({time,covers:covers(confirmed.filter(b=>(b.time||null)===time))}))};
}
